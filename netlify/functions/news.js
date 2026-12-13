// Netlify Function: Official RSS / Authorized News Integration Layer
// Handles CORS, XML/Atom parsing, caching, timeouts, safe excerpts, and graceful fallbacks.
// Never scrapes HTML pages, never bypasses paywalls, never invents fake articles.

const CACHE_TTL_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 8000;
const feedCache = new Map();
// Request deduplication: prevent multiple simultaneous fetches for the same publisher/category
const pendingFetches = new Map();

const SOURCE_CONFIG = {
  'the-business-standard': {
    name: 'The Business Standard',
    websiteUrl: 'https://www.tbsnews.net',
    feeds: {
      All: ['https://www.tbsnews.net/bangladesh/rss.xml'],
      Business: ['https://www.tbsnews.net/economy/rss.xml'],
      World: ['https://www.tbsnews.net/world/rss.xml'],
      Technology: ['https://www.tbsnews.net/tech/rss.xml'],
      Sports: ['https://www.tbsnews.net/sports/rss.xml']
    }
  },
  'the-daily-star': {
    name: 'The Daily Star',
    websiteUrl: 'https://www.thedailystar.net',
    feeds: {
      All: ['https://www.thedailystar.net/news/rss.xml'],
      Business: ['https://www.thedailystar.net/business/rss.xml'],
      World: ['https://www.thedailystar.net/world/rss.xml'],
      Technology: ['https://www.thedailystar.net/tech-startup/rss.xml'],
      Environment: ['https://www.thedailystar.net/environment/rss.xml'],
      Sports: ['https://www.thedailystar.net/sports/rss.xml']
    }
  },
  'dhaka-tribune': {
    name: 'Dhaka Tribune',
    websiteUrl: 'https://www.dhakatribune.com',
    feeds: {
      All: ['https://www.dhakatribune.com/feed/']
    }
  },
  'prothom-alo-english': {
    name: 'Prothom Alo English',
    websiteUrl: 'https://en.prothomalo.com',
    feeds: {
      All: ['https://en.prothomalo.com/feed', 'https://en.prothomalo.com/stories.rss']
    }
  },
  'bbc-news': {
    name: 'BBC News',
    websiteUrl: 'https://www.bbc.com/news',
    feeds: {
      All: ['https://feeds.bbci.co.uk/news/rss.xml'],
      World: ['https://feeds.bbci.co.uk/news/world/rss.xml'],
      Politics: ['https://feeds.bbci.co.uk/news/politics/rss.xml'],
      Business: ['https://feeds.bbci.co.uk/news/business/rss.xml'],
      Technology: ['https://feeds.bbci.co.uk/news/technology/rss.xml'],
      Science: ['https://feeds.bbci.co.uk/news/science_and_environment/rss.xml'],
      Environment: ['https://feeds.bbci.co.uk/news/science_and_environment/rss.xml'],
      Education: ['https://feeds.bbci.co.uk/news/education/rss.xml'],
      Health: ['https://feeds.bbci.co.uk/news/health/rss.xml'],
      Culture: ['https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml'],
      Sports: ['https://feeds.bbci.co.uk/sport/rss.xml']
    }
  },
  'the-guardian': {
    name: 'The Guardian',
    websiteUrl: 'https://www.theguardian.com',
    feeds: {
      All: ['https://www.theguardian.com/world/rss'],
      World: ['https://www.theguardian.com/world/rss'],
      Politics: ['https://www.theguardian.com/politics/rss'],
      Business: ['https://www.theguardian.com/business/rss'],
      Technology: ['https://www.theguardian.com/technology/rss'],
      Science: ['https://www.theguardian.com/science/rss'],
      Education: ['https://www.theguardian.com/education/rss'],
      Environment: ['https://www.theguardian.com/environment/rss'],
      Health: ['https://www.theguardian.com/society/health/rss'],
      Culture: ['https://www.theguardian.com/culture/rss'],
      Sports: ['https://www.theguardian.com/sport/rss']
    }
  },
  'al-jazeera': {
    name: 'Al Jazeera',
    websiteUrl: 'https://www.aljazeera.com',
    feeds: {
      All: ['https://www.aljazeera.com/xml/rss/all.xml']
    }
  },
  nyt: {
    name: 'The New York Times',
    websiteUrl: 'https://www.nytimes.com',
    feeds: {
      All: ['https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml'],
      World: ['https://rss.nytimes.com/services/xml/rss/nyt/World.xml'],
      Politics: ['https://rss.nytimes.com/services/xml/rss/nyt/Politics.xml'],
      Business: ['https://rss.nytimes.com/services/xml/rss/nyt/Business.xml'],
      Technology: ['https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml'],
      Science: ['https://rss.nytimes.com/services/xml/rss/nyt/Science.xml'],
      Education: ['https://rss.nytimes.com/services/xml/rss/nyt/Education.xml'],
      Environment: ['https://rss.nytimes.com/services/xml/rss/nyt/Climate.xml'],
      Health: ['https://rss.nytimes.com/services/xml/rss/nyt/Health.xml'],
      Culture: ['https://rss.nytimes.com/services/xml/rss/nyt/Arts.xml'],
      Sports: ['https://rss.nytimes.com/services/xml/rss/nyt/Sports.xml']
    }
  },
  cnn: {
    name: 'CNN',
    websiteUrl: 'https://edition.cnn.com',
    feeds: {
      All: ['http://rss.cnn.com/rss/edition.rss'],
      World: ['http://rss.cnn.com/rss/edition_world.rss'],
      Business: ['http://rss.cnn.com/rss/money_news_international.rss'],
      Technology: ['http://rss.cnn.com/rss/edition_technology.rss'],
      Sports: ['http://rss.cnn.com/rss/edition_sport.rss']
    }
  },
  'washington-post': {
    name: 'The Washington Post',
    websiteUrl: 'https://www.washingtonpost.com',
    feeds: {
      All: ['https://feeds.washingtonpost.com/rss/world'],
      World: ['https://feeds.washingtonpost.com/rss/world'],
      Politics: ['https://feeds.washingtonpost.com/rss/politics'],
      Business: ['https://feeds.washingtonpost.com/rss/business'],
      Technology: ['https://feeds.washingtonpost.com/rss/business/technology']
    }
  },
  reuters: {
    name: 'Reuters',
    websiteUrl: 'https://www.reuters.com',
    externalOnlyReason:
      'Reuters discontinued public RSS feeds and forbids automated scraping. Open reuters.com directly or configure NEWSAPI_KEY in Netlify for licensed metadata.'
  },
  'financial-times': {
    name: 'Financial Times',
    websiteUrl: 'https://www.ft.com',
    externalOnlyReason:
      'Financial Times content is subscription-protected and does not provide an open full-feed API without an enterprise license. Open ft.com directly.'
  },
  'the-economist': {
    name: 'The Economist',
    websiteUrl: 'https://www.economist.com',
    externalOnlyReason:
      'The Economist restricts automated RSS/API access to subscribers. Please visit economist.com directly.'
  }
};

function decodeXmlEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripHtmlTags(str) {
  if (!str) return '';
  return decodeXmlEntities(str)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tagNames) {
  for (const tag of tagNames) {
    const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
    const match = block.match(regex);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  return '';
}

function extractAtomLink(block) {
  const linkHref = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*>/i);
  if (linkHref && linkHref[1]) return decodeXmlEntities(linkHref[1]);
  return stripHtmlTags(extractTag(block, ['link', 'guid']));
}

function isValidHttpUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function truncateExcerpt(text, maxLen = 320) {
  if (!text) return '';
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen).replace(/\s+\S*$/, '')}...`;
}

function inferCategory(rawCat, fallbackCategory) {
  const txt = `${rawCat || ''} ${fallbackCategory || ''}`.toLowerCase();
  if (txt.includes('politic') || txt.includes('election') || txt.includes('gov')) return 'Politics';
  if (txt.includes('business') || txt.includes('econ') || txt.includes('market') || txt.includes('financ')) return 'Business';
  if (txt.includes('tech') || txt.includes('ai') || txt.includes('digital') || txt.includes('cyber')) return 'Technology';
  if (txt.includes('sci')) return 'Science';
  if (txt.includes('edu') || txt.includes('school') || txt.includes('universit')) return 'Education';
  if (txt.includes('env') || txt.includes('climate') || txt.includes('green')) return 'Environment';
  if (txt.includes('health') || txt.includes('med')) return 'Health';
  if (txt.includes('cultur') || txt.includes('art') || txt.includes('book')) return 'Culture';
  if (txt.includes('sport') || txt.includes('cricket') || txt.includes('football')) return 'Sports';
  return fallbackCategory && fallbackCategory !== 'All' ? fallbackCategory : 'World';
}

function parseRssOrAtomXml(xml, publisherId, publisherName, requestedCategory = 'All') {
  if (!xml || typeof xml !== 'string' || (!xml.includes('<item') && !xml.includes('<entry'))) {
    throw new Error('Malformed or empty RSS/Atom response.');
  }

  const isAtom = !xml.includes('<item') && xml.includes('<entry');
  const itemRegex = isAtom ? /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi : /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  const items = [];
  let match;

  while ((match = itemRegex.exec(xml)) !== null && items.length < 25) {
    const block = match[1];
    const title = stripHtmlTags(extractTag(block, ['title']));
    const link = isAtom ? extractAtomLink(block) : stripHtmlTags(extractTag(block, ['link', 'guid']));
    const rawDesc = extractTag(block, ['description', 'summary', 'subtitle']);
    const excerpt = truncateExcerpt(stripHtmlTags(rawDesc), 320);
    const pubDateRaw = stripHtmlTags(extractTag(block, ['pubDate', 'published', 'updated', 'dc:date']));
    const rawCat = stripHtmlTags(extractTag(block, ['category', 'dc:subject']));

    if (!title || !isValidHttpUrl(link)) continue;

    let publishedAt = null;
    if (pubDateRaw) {
      const d = new Date(pubDateRaw);
      if (!Number.isNaN(d.getTime())) publishedAt = d.toISOString();
    }

    items.push({
      id: `${publisherId}-${Buffer.from(link).toString('base64url').slice(0, 20)}`,
      title,
      link,
      publisherId,
      publisherName,
      publishedAt,
      excerpt: excerpt || 'Summary unavailable in feed; open original article to read on publisher site.',
      category: inferCategory(rawCat, requestedCategory),
      readingTimeNote: excerpt.length > 160 ? '1–2 min summary (full text on site)' : 'Headline & brief link'
    });
  }

  return items;
}

async function fetchWithTimeout(url, headers = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'IELTS-PRO-Educational-Reader/1.0 (+https://ielts-pro.netlify.app)',
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, application/json',
        ...headers
      }
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchNytApi(category) {
  const key = process.env.NYT_API_KEY;
  if (!key) return null;
  const sectionMap = {
    All: 'home',
    World: 'world',
    Politics: 'politics',
    Business: 'business',
    Technology: 'technology',
    Science: 'science',
    Environment: 'climate',
    Health: 'health',
    Culture: 'arts',
    Sports: 'sports'
  };
  const section = sectionMap[category] || 'home';
  const res = await fetchWithTimeout(
    `https://api.nytimes.com/svc/topstories/v2/${section}.json?api-key=${encodeURIComponent(key)}`
  );
  if (!res.ok) return null;
  const data = await res.json();
  if (!Array.isArray(data?.results)) return null;
  return data.results
    .filter((r) => r.title && isValidHttpUrl(r.url))
    .slice(0, 20)
    .map((r) => ({
      id: `nyt-${Buffer.from(r.url).toString('base64url').slice(0, 20)}`,
      title: String(r.title).trim(),
      link: r.url,
      publisherId: 'nyt',
      publisherName: 'The New York Times',
      publishedAt: r.published_date || null,
      excerpt: truncateExcerpt(r.abstract || '', 320),
      category: inferCategory(r.section, category),
      readingTimeNote: 'NYT metadata abstract (open nytimes.com for full text)'
    }));
}

async function fetchGuardianApi(category) {
  const key = process.env.GUARDIAN_API_KEY;
  if (!key) return null;
  const section = category && category !== 'All' ? `&section=${encodeURIComponent(category.toLowerCase())}` : '';
  const res = await fetchWithTimeout(
    `https://content.guardianapis.com/search?page-size=20&show-fields=trailText&api-key=${encodeURIComponent(key)}${section}`
  );
  if (!res.ok) return null;
  const data = await res.json();
  const results = data?.response?.results;
  if (!Array.isArray(results)) return null;
  return results
    .filter((r) => r.webTitle && isValidHttpUrl(r.webUrl))
    .map((r) => ({
      id: `gdn-${Buffer.from(r.webUrl).toString('base64url').slice(0, 20)}`,
      title: String(r.webTitle).trim(),
      link: r.webUrl,
      publisherId: 'the-guardian',
      publisherName: 'The Guardian',
      publishedAt: r.webPublicationDate || null,
      excerpt: truncateExcerpt(stripHtmlTags(r.fields?.trailText || ''), 320),
      category: inferCategory(r.sectionName, category),
      readingTimeNote: 'Guardian API summary'
    }));
}

exports.handler = async (event) => {
  const corsHeaders = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders, body: '' };
  }

  // Health check endpoint for verifying all feeds
  if (event.queryStringParameters?.health === '1') {
    return await handleHealthCheck(corsHeaders);
  }

  const publisherId = event.queryStringParameters?.publisher || 'bbc-news';
  const category = event.queryStringParameters?.category || 'All';
  const forceRefresh = event.queryStringParameters?.refresh === '1';

  const source = SOURCE_CONFIG[publisherId];
  if (!source) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({
        status: 'error',
        reason: `Unknown publisher ID: ${publisherId}`
      })
    };
  }

  if (source.externalOnlyReason) {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        status: 'unavailable',
        publisherId,
        publisherName: source.name,
        officialUrl: source.websiteUrl,
        reason: source.externalOnlyReason,
        articles: []
      })
    };
  }

  const cacheKey = `${publisherId}:${category}`;
  const cached = feedCache.get(cacheKey);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return {
      statusCode: 200,
      headers: { ...corsHeaders, 'Cache-Control': 'public, max-age=300' },
      body: JSON.stringify({ ...cached.payload, cached: true })
    };
  }

  try {
    let articles = null;

    const fetchKey = `${publisherId}:${category}`;
    const fetchFn = async () => {
      let result = null;

      if (publisherId === 'nyt' && process.env.NYT_API_KEY) {
        result = await fetchNytApi(category);
      } else if (publisherId === 'the-guardian' && process.env.GUARDIAN_API_KEY) {
        result = await fetchGuardianApi(category);
      }

      if (!result) {
        const categoryFeedUrls = source.feeds?.[category] || [];
        const candidateUrls = [
          ...new Set([
            ...categoryFeedUrls,
            ...(category !== 'All' ? source.feeds?.All || [] : [])
          ])
        ];
        let lastError = 'No official RSS URL succeeded.';

        for (const feedUrl of candidateUrls) {
          try {
            const res = await fetchWithTimeout(feedUrl);
            if (!res.ok) {
              lastError = `Upstream publisher returned HTTP ${res.status}.`;
              continue;
            }
            const xmlText = await res.text();
            const feedCategory = categoryFeedUrls.includes(feedUrl) ? category : 'All';
            const parsed = parseRssOrAtomXml(xmlText, publisherId, source.name, feedCategory);
            if (parsed.length > 0) {
              result = parsed;
              break;
            }
            lastError = 'Feed contained no readable articles.';
          } catch (err) {
            lastError = err.name === 'AbortError' ? 'Publisher feed timed out.' : err.message;
          }
        }

        if (!result) {
          throw new Error(`Live feed is currently unavailable (${lastError}). Visit ${source.name} directly on its official website.`);
        }
      }

      return result;
    };

    // Request deduplication: if a fetch is already in progress for this key, wait for it
    if (pendingFetches.has(fetchKey)) {
      articles = await pendingFetches.get(fetchKey);
    } else {
      const fetchPromise = fetchFn().finally(() => {
        pendingFetches.delete(fetchKey);
      });
      pendingFetches.set(fetchKey, fetchPromise);
      articles = await fetchPromise;
    }

    if (!articles) {
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
          status: 'unavailable',
          publisherId,
          publisherName: source.name,
          officialUrl: source.websiteUrl,
          reason: `Live feed is currently unavailable (${lastError}). Visit ${source.name} directly on its official website.`,
          articles: []
        })
      };
    }

    const payload = {
      status: 'ok',
      publisherId,
      publisherName: source.name,
      officialUrl: source.websiteUrl,
      category,
      fetchedAt: new Date().toISOString(),
      cached: false,
      articles
    };

    feedCache.set(cacheKey, { fetchedAt: Date.now(), payload });

    return {
      statusCode: 200,
      headers: { ...corsHeaders, 'Cache-Control': 'public, max-age=300' },
      body: JSON.stringify(payload)
    };
  } catch (err) {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        status: 'unavailable',
        publisherId,
        publisherName: source.name,
        officialUrl: source.websiteUrl,
        reason: `Could not reach ${source.name} (${err.message}). Open the official site directly.`,
        articles: []
      })
    };
  }
};

async function handleHealthCheck(corsHeaders) {
  const results = [];
  const sourceIds = Object.keys(SOURCE_CONFIG).filter(id => !SOURCE_CONFIG[id].externalOnlyReason);

  for (const publisherId of sourceIds) {
    const source = SOURCE_CONFIG[publisherId];
    let status = 'unknown';
    let error = null;
    let articleCount = 0;

    try {
      const categoryFeedUrls = source.feeds?.All || [];
      if (categoryFeedUrls.length === 0) {
        status = 'no_feed_configured';
      } else {
        const res = await fetchWithTimeout(categoryFeedUrls[0]);
        if (!res.ok) {
          status = 'http_error';
          error = `HTTP ${res.status}`;
        } else {
          const xmlText = await res.text();
          const parsed = parseRssOrAtomXml(xmlText, publisherId, source.name, 'All');
          articleCount = parsed.length;
          status = parsed.length > 0 ? 'ok' : 'no_articles';
        }
      }
    } catch (err) {
      status = 'error';
      error = err.message;
    }

    results.push({
      publisherId,
      publisherName: source.name,
      status,
      error,
      articleCount,
      officialUrl: source.websiteUrl
    });
  }

  const healthy = results.filter(r => r.status === 'ok').length;
  const total = results.length;

  return {
    statusCode: 200,
    headers: { ...corsHeaders, 'Cache-Control': 'no-cache' },
    body: JSON.stringify({
      status: healthy === total ? 'all_healthy' : healthy > 0 ? 'partial' : 'unhealthy',
      summary: `${healthy}/${total} feeds healthy`,
      checkedAt: new Date().toISOString(),
      results
    })
  };
}

// Exports for unit testing
exports._internals = {
  parseRssOrAtomXml,
  decodeXmlEntities,
  stripHtmlTags,
  SOURCE_CONFIG,
  handleHealthCheck
};
