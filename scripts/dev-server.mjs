import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const FUNCTIONS_DIR = path.join(ROOT_DIR, 'netlify', 'functions');
const require = createRequire(import.meta.url);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

async function loadDotEnv() {
  for (const envName of ['.env', '.env.local']) {
    const envPath = path.join(ROOT_DIR, envName);
    try {
      const content = await fs.readFile(envPath, 'utf8');
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx === -1) continue;
        const key = line.slice(0, eqIdx).trim();
        let val = line.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (key && !(key in process.env)) {
          process.env[key] = val;
        }
      }
    } catch {
      // Optional .env file may not exist
    }
  }
}

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    const MAX_BYTES = 12 * 1024 * 1024;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BYTES) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleFunctionRequest(req, res, urlObj) {
  const match = urlObj.pathname.match(/^\/(?:\.netlify\/functions|api)\/([a-zA-Z0-9_-]+)\/?$/);
  if (!match) return false;

  const fnName = match[1];
  const fnPath = path.join(FUNCTIONS_DIR, `${fnName}.js`);

  try {
    await fs.access(fnPath);
  } catch {
    res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: `Function '${fnName}' not found` }));
    return true;
  }

  try {
    delete require.cache[require.resolve(fnPath)];
    const fnModule = require(fnPath);
    const handler = fnModule.handler || fnModule.default;

    if (typeof handler !== 'function') {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: `Function '${fnName}' does not export a handler` }));
      return true;
    }

    const queryStringParameters = {};
    for (const [key, value] of urlObj.searchParams.entries()) {
      queryStringParameters[key] = value;
    }

    const body = req.method === 'GET' || req.method === 'HEAD' ? '' : await readRequestBody(req);

    const event = {
      httpMethod: req.method,
      path: urlObj.pathname,
      rawUrl: req.url,
      headers: req.headers,
      queryStringParameters,
      body,
      isBase64Encoded: false
    };

    const result = await handler(event, {});
    const statusCode = result?.statusCode || 200;
    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      ...(result?.headers || {})
    };
    res.writeHead(statusCode, headers);
    res.end(result?.body || '');
  } catch (error) {
    console.error(`[dev-server] Error running function '${fnName}':`, error);
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'Internal server error', detail: error.message }));
  }
  return true;
}

async function handleStaticRequest(req, res, urlObj) {
  let relPath = decodeURIComponent(urlObj.pathname);
  if (relPath === '/') relPath = '/index.html';

  const normalized = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, '');
  let targetPath = path.join(ROOT_DIR, normalized);

  if (!targetPath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  // Block direct access to env files or server internals
  const baseName = path.basename(targetPath);
  if (baseName.startsWith('.env')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  try {
    const stat = await fs.stat(targetPath);
    if (stat.isDirectory()) {
      targetPath = path.join(targetPath, 'index.html');
    }
    const content = await fs.readFile(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(content);
  } catch {
    // SPA fallback only for extensionless client routes
    if (!path.extname(relPath)) {
      try {
        const indexHtml = await fs.readFile(path.join(ROOT_DIR, 'index.html'));
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(indexHtml);
        return;
      } catch {
        // ignore
      }
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
}

async function main() {
  await loadDotEnv();
  const port = Number(process.env.PORT || 8888);
  const host = process.env.HOST || '127.0.0.1';

  const server = http.createServer(async (req, res) => {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || `${host}:${port}`}`);
    const handledFn = await handleFunctionRequest(req, res, urlObj);
    if (handledFn) return;
    await handleStaticRequest(req, res, urlObj);
  });

  server.listen(port, host, () => {
    console.log(`\n  IELTS PRO local server running at http://${host}:${port}`);
    console.log(`  Functions mapped at /api/* and /.netlify/functions/*\n`);
  });
}

main();
