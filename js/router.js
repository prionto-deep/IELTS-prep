// Client-side hash router for IELTS PRO

class Router {
  constructor() {
    this.routes = new Map();
    this.currentCleanup = null;
    this.onNavigate = null;
  }

  register(path, meta) {
    this.routes.set(path, meta);
  }

  parseHash() {
    const raw = window.location.hash || '#/dashboard';
    const stripped = raw.startsWith('#') ? raw.slice(1) : raw;
    const [pathPart, queryPart] = stripped.split('?');
    const path = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
    const params = new URLSearchParams(queryPart || '');
    return { path: this.routes.has(path) ? path : '/dashboard', params };
  }

  navigate(path, queryObj = null) {
    let target = `#${path}`;
    if (queryObj && Object.keys(queryObj).length > 0) {
      const qs = new URLSearchParams(queryObj).toString();
      target += `?${qs}`;
    }
    if (window.location.hash === target) {
      this.resolve();
    } else {
      window.location.hash = target;
    }
  }

  async resolve() {
    const { path, params } = this.parseHash();
    const route = this.routes.get(path);
    if (!route) return;

    if (typeof this.currentCleanup === 'function') {
      try {
        this.currentCleanup();
      } catch (err) {
        console.warn('[router] cleanup warning:', err);
      }
      this.currentCleanup = null;
    }

    const mainEl = document.getElementById('main-content');
    const titleEl = document.getElementById('header-page-title');
    const subtitleEl = document.getElementById('header-page-subtitle');

    if (titleEl) titleEl.textContent = route.title;
    if (subtitleEl) subtitleEl.textContent = route.subtitle || 'Read. Learn. Practise. Achieve.';
    document.title = `${route.title} — IELTS PRO`;

    if (typeof this.onNavigate === 'function') {
      this.onNavigate(path, route);
    }

    if (mainEl) {
      mainEl.innerHTML = '';
      try {
        const cleanup = await route.render(mainEl, params);
        if (typeof cleanup === 'function') {
          this.currentCleanup = cleanup;
        }
      } catch (err) {
        console.error(`[router] Failed to render ${path}:`, err);
        mainEl.innerHTML = `
          <div class="alert alert-danger">
            <div>
              <strong>Unable to load this module</strong>
              <p class="text-sm mt-1">An unexpected error occurred while rendering ${route.title}.</p>
            </div>
          </div>
        `;
      }
      mainEl.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  start() {
    window.addEventListener('hashchange', () => this.resolve());
    if (!window.location.hash) {
      window.location.replace('#/dashboard');
    }
    this.resolve();
  }
}

export const router = new Router();
