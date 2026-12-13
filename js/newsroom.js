// Global Newsroom: International & Bangladesh Newspaper Reader
import { store } from './storage.js';
import { router } from './router.js';
import { NEWS_SOURCES, NEWS_CATEGORIES } from '../data/news-sources.js';
import {
  escapeHtml,
  safeUrl,
  formatDate,
  formatRelativeTime,
  formatTimer,
  showToast,
  openModal,
  closeModal,
  todayKey
} from './utils.js';
import { iconSvg } from './icons.js';

export function renderNewsroom(container, params) {
  let isMounted = true;
  const state = store.getState();
  let selectedPublisherId = params?.get('publisher') || state.news.selectedPublisherId || 'bbc-news';
  let selectedCategory = 'All';
  let searchQuery = '';
  let viewFilter = params?.get('saved') === '1' ? 'saved' : 'feed'; // 'feed' | 'saved'
  let activeArticle = null;
  let feedStatus = { loading: false, status: 'idle', reason: '', articles: [], fetchedAt: null, cached: false };
  let readingTimerId = null;
  let readingSeconds = 0;

  function stopReadingTimer() {
    if (readingTimerId) {
      clearInterval(readingTimerId);
      readingTimerId = null;
    }
  }

  function getSource(id) {
    return NEWS_SOURCES.find((s) => s.id === id) || NEWS_SOURCES[0];
  }

  async function loadFeed(forceRefresh = false) {
    const source = getSource(selectedPublisherId);
    store.update((s) => {
      s.news.selectedPublisherId = source.id;
    }, { notify: false });

    const cacheKey = `${source.id}:${selectedCategory}`;
    const localCached = store.getState().news.cachedFeeds?.[cacheKey];

    if (!forceRefresh && localCached && Date.now() - new Date(localCached.fetchedAt).getTime() < 10 * 60 * 1000) {
      feedStatus = {
        loading: false,
        status: 'ok',
        reason: '',
        articles: localCached.articles || [],
        fetchedAt: localCached.fetchedAt,
        cached: true
      };
      draw();
      return;
    }

    feedStatus = { loading: true, status: 'loading', reason: '', articles: [], fetchedAt: null, cached: false };
    draw();

    try {
      const qs = new URLSearchParams({
        publisher: source.id,
        category: selectedCategory,
        ...(forceRefresh ? { refresh: '1' } : {})
      });
      const res = await fetch(`/api/news?${qs.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data.status === 'ok' && Array.isArray(data.articles)) {
        store.update((s) => {
          s.news.cachedFeeds[cacheKey] = {
            fetchedAt: data.fetchedAt || new Date().toISOString(),
            articles: data.articles
          };
        }, { notify: false });

        feedStatus = {
          loading: false,
          status: 'ok',
          reason: '',
          articles: data.articles,
          fetchedAt: data.fetchedAt,
          cached: Boolean(data.cached)
        };
      } else {
        feedStatus = {
          loading: false,
          status: 'unavailable',
          reason: data.reason || `Live feed is currently unavailable for ${source.name}.`,
          articles: [],
          fetchedAt: null,
          cached: false
        };
      }
    } catch (err) {
      // Fallback to older local cached feed ONLY with explicit stale warning, or unavailable state
      if (localCached?.articles?.length) {
        feedStatus = {
          loading: false,
          status: 'ok',
          reason: `Offline or unreachable (${err.message}). Showing previously cached feed from ${formatRelativeTime(localCached.fetchedAt)}.`,
          articles: localCached.articles,
          fetchedAt: localCached.fetchedAt,
          cached: true
        };
      } else {
        feedStatus = {
          loading: false,
          status: 'unavailable',
          reason: `Could not fetch live RSS feed (${err.message}). Please open ${source.name} directly on its official website.`,
          articles: [],
          fetchedAt: null,
          cached: false
        };
      }
    }
    if (isMounted) draw();
  }

  function isSaved(link) {
    return (store.getState().news.savedArticles || []).some((a) => a.link === link);
  }

  function isRead(link) {
    return (store.getState().news.readArticles || []).includes(link);
  }

  function toggleBookmark(article) {
    const savedNow = isSaved(article.link);
    store.update((s) => {
      if (savedNow) {
        s.news.savedArticles = s.news.savedArticles.filter((a) => a.link !== article.link);
      } else {
        s.news.savedArticles.unshift({ ...article, savedAt: new Date().toISOString() });
      }
    });
    showToast(savedNow ? 'Removed from reading list.' : 'Saved to Personal Library & reading list.', 'success');
    draw();
  }

  function toggleReadStatus(article) {
    const readNow = isRead(article.link);
    store.update((s) => {
      if (readNow) {
        s.news.readArticles = s.news.readArticles.filter((l) => l !== article.link);
      } else {
        s.news.readArticles.push(article.link);
        const t = todayKey();
        if (!s.dailyTasks[t]) s.dailyTasks[t] = {};
        s.dailyTasks[t].readNews = true;
      }
    });
    if (!readNow) {
      store.touchStreak();
      store.recordStudyMinutes(5);
      showToast('Article marked as read (+5 study mins logged).', 'success');
    }
    draw();
  }

  function openSaveVocabFromNews(initialWord = '') {
    openModal(
      'Save Word from Newsroom to Vocabulary Builder',
      `
        <form id="news-vocab-form">
          <div class="form-group">
            <label class="form-label">Word or Phrase</label>
            <input id="nv-word" class="input" required value="${escapeHtml(initialWord)}" placeholder="e.g., unprecedented" />
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Part of Speech</label>
              <select id="nv-pos" class="select">
                <option>Noun</option><option>Verb</option><option>Adjective</option><option>Adverb</option><option>Phrase</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Category</label>
              <select id="nv-cat" class="select">
                <option>Academic vocabulary</option><option>Politics</option><option>Economics</option><option>Environment</option><option>Technology</option><option>Society</option><option>Health</option><option>Science</option><option>Culture</option><option>Education</option><option>Business</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Simple English Meaning</label>
            <input id="nv-def" class="input" required placeholder="Clear definition in your own words" />
          </div>
          <div class="form-group">
            <label class="form-label">Bengali Meaning (Optional)</label>
            <input id="nv-bn" class="input" placeholder="বাংলা অর্থ" />
          </div>
          <div class="form-group">
            <label class="form-label">Context Sentence</label>
            <textarea id="nv-ex" class="textarea" style="min-height:70px">${escapeHtml(activeArticle ? `From ${activeArticle.publisherName}: "${activeArticle.title}"` : '')}</textarea>
          </div>
          <button type="submit" class="btn btn-primary w-full">Save to Vocabulary Builder</button>
        </form>
      `,
      (body) => {
        body.querySelector('#news-vocab-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const word = body.querySelector('#nv-word').value.trim();
          const def = body.querySelector('#nv-def').value.trim();
          if (!word || !def) return;
          const id = `custom-${Date.now()}`;
          store.update((s) => {
            s.vocabulary.customWords.unshift({
              id,
              word,
              ipa: '',
              pos: body.querySelector('#nv-pos').value,
              definition: def,
              bengali: body.querySelector('#nv-bn').value.trim() || '—',
              example: body.querySelector('#nv-ex').value.trim(),
              synonyms: [],
              antonyms: [],
              collocations: [],
              ieltsUsage: `Captured while reading ${activeArticle?.publisherName || 'Global Newsroom'}.`,
              difficulty: 'Band 7.0+',
              category: body.querySelector('#nv-cat').value
            });
            s.vocabulary.wordCollections[id] = 'Newsroom Captures';
          });
          closeModal();
          showToast(`"${word}" saved to Vocabulary Builder!`, 'success');
        });
      }
    );
  }

  function renderArticleReaderView() {
    const st = store.getState();
    const fontSize = st.settings.readerFontSize || 18;
    const lineHeight = st.settings.readerLineHeight || 1.75;
    const rTheme = st.settings.readerTheme || 'light';
    const note = st.news.articleNotes?.[activeArticle.id] || '';
    const savedWords = st.news.articleHighlights?.[activeArticle.id] || [];
    const readDone = isRead(activeArticle.link);
    const savedDone = isSaved(activeArticle.link);

    // Highlight saved vocabulary terms inside the permitted summary excerpt
    let excerptHtml = escapeHtml(activeArticle.excerpt || '');
    for (const term of savedWords) {
      if (!term) continue;
      const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      excerptHtml = excerptHtml.replace(
        new RegExp(`(${escapedTerm})`, 'gi'),
        '<mark class="vocab-highlight">$1</mark>'
      );
    }

    stopReadingTimer();
    readingTimerId = setInterval(() => {
      readingSeconds += 1;
      const timerNode = container.querySelector('#reader-timer-display');
      if (timerNode) timerNode.textContent = formatTimer(readingSeconds);
      const progNode = container.querySelector('#reader-progress-fill');
      if (progNode) progNode.style.width = `${Math.min(100, Math.round((readingSeconds / 90) * 100))}%`;
    }, 1000);

    container.innerHTML = `
      <div class="flex flex-wrap justify-between items-center gap-3 mb-3">
        <button id="reader-back-btn" type="button" class="btn btn-outline btn-sm">
          ${iconSvg('chevron-left', 16)} Back to ${escapeHtml(activeArticle.publisherName)} Feed
        </button>
        <div class="flex flex-wrap items-center gap-2">
          <span class="timer-pill">${iconSvg('clock', 15)} <span id="reader-timer-display">${formatTimer(readingSeconds)}</span></span>
          <button id="reader-bookmark-btn" type="button" class="btn btn-sm ${savedDone ? 'btn-accent' : 'btn-outline'}">
            ${iconSvg('bookmark', 15)} ${savedDone ? 'Bookmarked' : 'Bookmark'}
          </button>
          <button id="reader-read-btn" type="button" class="btn btn-sm ${readDone ? 'btn-primary' : 'btn-outline'}">
            ${iconSvg('check-circle', 15)} ${readDone ? 'Read ✓' : 'Mark as Read'}
          </button>
        </div>
      </div>

      <div class="card mb-3" style="padding:12px 16px">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold text-muted">Font Size:</span>
            <button id="rf-dec" type="button" class="btn btn-sm btn-outline">A-</button>
            <span class="text-xs font-bold">${fontSize}px</span>
            <button id="rf-inc" type="button" class="btn btn-sm btn-outline">A+</button>

            <span class="text-xs font-semibold text-muted" style="margin-left:10px">Spacing:</span>
            <select id="r-spacing" class="select" style="width:auto;padding:4px 10px;font-size:0.82rem">
              <option value="1.5" ${lineHeight === 1.5 ? 'selected' : ''}>Compact</option>
              <option value="1.75" ${lineHeight === 1.75 ? 'selected' : ''}>Comfortable</option>
              <option value="2.1" ${lineHeight === 2.1 ? 'selected' : ''}>Wide</option>
            </select>

            <span class="text-xs font-semibold text-muted" style="margin-left:10px">Reader Theme:</span>
            <button type="button" class="chip ${rTheme === 'light' ? 'active' : ''}" data-rtheme="light">Light</button>
            <button type="button" class="chip ${rTheme === 'sepia' ? 'active' : ''}" data-rtheme="sepia">Sepia</button>
            <button type="button" class="chip ${rTheme === 'dark' ? 'active' : ''}" data-rtheme="dark">Dark</button>
          </div>

          <div class="flex items-center gap-2">
            <button id="highlight-selection-btn" type="button" class="btn btn-sm btn-outline">
              ${iconSvg('highlighter', 14)} Highlight Selected Word
            </button>
            <button id="capture-vocab-btn" type="button" class="btn btn-sm btn-primary">
              ${iconSvg('plus', 14)} Save Word to Vocabulary
            </button>
          </div>
        </div>
      </div>

      <div class="reader-progress-bar"><div id="reader-progress-fill" class="reader-progress-fill"></div></div>

      <div class="grid grid-3" style="align-items:start">
        <article class="reader-surface reader-theme-${escapeHtml(rTheme)}" style="grid-column:span 2">
          <div class="flex flex-wrap items-center gap-2 mb-3">
            <span class="badge badge-primary">${escapeHtml(activeArticle.publisherName)}</span>
            <span class="badge">${escapeHtml(activeArticle.category || 'World')}</span>
            <span class="text-xs" style="color:var(--reader-muted)">${escapeHtml(formatDate(activeArticle.publishedAt))} • ${escapeHtml(activeArticle.readingTimeNote || '')}</span>
          </div>
          <h1 style="font-size:1.55rem;font-weight:800;line-height:1.3;margin-bottom:18px;color:var(--reader-text)">
            ${escapeHtml(activeArticle.title)}
          </h1>
          <div id="reader-excerpt-body" class="reader-body-text" style="--reader-font-size:${fontSize}px;--reader-line-height:${lineHeight}">
            <p>${excerptHtml}</p>
          </div>

          <div class="alert alert-info mt-4" style="margin-top:24px">
            <div style="flex:1">
              <strong>Full Article on Official Publisher Website</strong>
              <p class="text-sm mt-1">
                IELTS PRO respects publisher copyright and displays only permitted RSS/API abstracts. Open the official ${escapeHtml(activeArticle.publisherName)} article to read the complete piece.
              </p>
              <a class="btn btn-primary btn-sm mt-2" href="${safeUrl(activeArticle.link)}" target="_blank" rel="noopener noreferrer">
                ${iconSvg('external-link', 14)} Read Full Article on ${escapeHtml(activeArticle.publisherName)}
              </a>
            </div>
          </div>
        </article>

        <aside class="card" style="display:flex;flex-direction:column;gap:14px">
          <div>
            <h3 class="font-bold text-sm mb-2">${iconSvg('highlighter', 15)} Highlighted Vocabulary</h3>
            ${
              savedWords.length
                ? `<div class="flex flex-wrap gap-2">${savedWords
                    .map(
                      (w) => `
                    <span class="badge badge-accent">
                      ${escapeHtml(w)}
                      <button type="button" data-del-hl="${escapeHtml(w)}" style="border:none;background:none;padding:0;margin-left:4px" aria-label="Remove highlight">×</button>
                    </span>
                  `
                    )
                    .join('')}</div>`
                : '<p class="text-xs text-muted">Select any difficult word in the summary above and click "Highlight Selected Word" or "Save Word".</p>'
            }
          </div>

          <div>
            <label class="form-label" for="reader-personal-note">${iconSvg('edit-3', 15)} Personal Reading Notes</label>
            <textarea id="reader-personal-note" class="textarea" placeholder="Write main arguments, paraphrased phrases, or Task 2 ideas from this article...">${escapeHtml(note)}</textarea>
            <button id="save-note-btn" type="button" class="btn btn-sm btn-outline mt-2 w-full">Save Note</button>
          </div>
        </aside>
      </div>
    `;

    container.querySelector('#reader-back-btn').addEventListener('click', () => {
      stopReadingTimer();
      activeArticle = null;
      draw();
    });
    container.querySelector('#reader-bookmark-btn').addEventListener('click', () => toggleBookmark(activeArticle));
    container.querySelector('#reader-read-btn').addEventListener('click', () => toggleReadStatus(activeArticle));

    container.querySelector('#rf-dec').addEventListener('click', () => {
      store.update((s) => { s.settings.readerFontSize = Math.max(14, (s.settings.readerFontSize || 18) - 2); });
      renderArticleReaderView();
    });
    container.querySelector('#rf-inc').addEventListener('click', () => {
      store.update((s) => { s.settings.readerFontSize = Math.min(26, (s.settings.readerFontSize || 18) + 2); });
      renderArticleReaderView();
    });
    container.querySelector('#r-spacing').addEventListener('change', (e) => {
      store.update((s) => { s.settings.readerLineHeight = Number(e.target.value); });
      renderArticleReaderView();
    });
    container.querySelectorAll('[data-rtheme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.update((s) => { s.settings.readerTheme = btn.getAttribute('data-rtheme'); });
        renderArticleReaderView();
      });
    });

    container.querySelector('#highlight-selection-btn').addEventListener('click', () => {
      const sel = window.getSelection()?.toString().trim();
      if (!sel || sel.length > 40) {
        return showToast('Highlight a single word or short phrase (under 40 characters) in the article text first.', 'warning');
      }
      store.update((s) => {
        if (!s.news.articleHighlights[activeArticle.id]) s.news.articleHighlights[activeArticle.id] = [];
        if (!s.news.articleHighlights[activeArticle.id].includes(sel)) {
          s.news.articleHighlights[activeArticle.id].push(sel);
        }
      });
      renderArticleReaderView();
    });

    container.querySelector('#capture-vocab-btn').addEventListener('click', () => {
      const sel = window.getSelection()?.toString().trim() || '';
      openSaveVocabFromNews(sel.length <= 40 ? sel : '');
    });

    container.querySelectorAll('[data-del-hl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const term = btn.getAttribute('data-del-hl');
        store.update((s) => {
          s.news.articleHighlights[activeArticle.id] = (s.news.articleHighlights[activeArticle.id] || []).filter((w) => w !== term);
        });
        renderArticleReaderView();
      });
    });

    container.querySelector('#save-note-btn').addEventListener('click', () => {
      const val = container.querySelector('#reader-personal-note').value;
      store.update((s) => {
        s.news.articleNotes[activeArticle.id] = val;
      });
      showToast('Article notes saved to Personal Library.', 'success');
    });
  }

  function draw() {
    if (activeArticle) {
      renderArticleReaderView();
      return;
    }

    stopReadingTimer();
    const st = store.getState();
    const activeSource = getSource(selectedPublisherId);
    const bangladeshSources = NEWS_SOURCES.filter((s) => s.region === 'Bangladesh');
    const intlSources = NEWS_SOURCES.filter((s) => s.region === 'International');

    const baseArticles = viewFilter === 'saved' ? (st.news.savedArticles || []) : (feedStatus.articles || []);
    const q = searchQuery.trim().toLowerCase();
    const filteredArticles = baseArticles.filter((a) => {
      const catMatch = viewFilter === 'saved'
        ? selectedCategory === 'All' || (a.category || '').toLowerCase() === selectedCategory.toLowerCase()
        : selectedCategory === 'All' || !a.category || a.category.toLowerCase() === selectedCategory.toLowerCase() || feedStatus.articles.length > 0;
      const qMatch = !q || `${a.title} ${a.excerpt || ''} ${a.publisherName}`.toLowerCase().includes(q);
      return catMatch && qMatch;
    });

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Global Newsroom</h1>
          <p class="page-subtitle">Build academic reading speed and real-world vocabulary from trusted Bangladesh and international publications.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <div class="tabs">
            <button type="button" class="tab-btn ${viewFilter === 'feed' ? 'active' : ''}" data-news-view="feed">Live Source Feed</button>
            <button type="button" class="tab-btn ${viewFilter === 'saved' ? 'active' : ''}" data-news-view="saved">Reading List (${st.news.savedArticles.length})</button>
          </div>
          <button id="refresh-news-btn" type="button" class="btn btn-outline">
            ${iconSvg('refresh-cw', 16)} Refresh Feed
          </button>
        </div>
      </div>

      ${
        viewFilter === 'feed'
          ? `
        <div class="card mb-4" style="padding:16px">
          <div class="text-xs font-bold text-muted mb-2" style="text-transform:uppercase;letter-spacing:0.06em">Bangladesh Publications</div>
          <div class="publisher-bar mb-3">
            ${bangladeshSources
              .map(
                (src) => `
              <button type="button" class="publisher-pill ${src.id === selectedPublisherId ? 'active' : ''}" data-pub-id="${src.id}">
                <span class="publisher-monogram">${escapeHtml(src.monogram)}</span>
                <span>${escapeHtml(src.name)}</span>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="text-xs font-bold text-muted mb-2" style="text-transform:uppercase;letter-spacing:0.06em">International Publications (Live RSS Feeds)</div>
          <div class="publisher-bar mb-3">
            ${intlSources
              .filter((src) => src.accessType !== 'external_only')
              .map(
                (src) => `
              <button type="button" class="publisher-pill ${src.id === selectedPublisherId ? 'active' : ''}" data-pub-id="${src.id}">
                <span class="publisher-monogram">${escapeHtml(src.monogram)}</span>
                <span>${escapeHtml(src.name)}</span>
              </button>
            `
              )
              .join('')}
          </div>

          <div class="text-xs font-bold text-muted mb-2" style="text-transform:uppercase;letter-spacing:0.06em">International Publications (External Only — Open Official Site)</div>
          <div class="publisher-bar">
            ${intlSources
              .filter((src) => src.accessType === 'external_only')
              .map(
                (src) => `
              <a class="publisher-pill" href="${safeUrl(src.websiteUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;cursor:pointer">
                <span class="publisher-monogram">${escapeHtml(src.monogram)}</span>
                <span>${escapeHtml(src.name)}</span>
                <span class="text-xs" style="opacity:0.75">↗</span>
              </a>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="card mb-4" style="padding:14px 18px">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <strong style="font-size:1.05rem">${escapeHtml(activeSource.name)}</strong>
                <span class="badge">${escapeHtml(activeSource.region)}</span>
                <span class="badge badge-accent">${escapeHtml(activeSource.ieltsFocus)}</span>
              </div>
              <p class="text-xs text-muted mt-1">${escapeHtml(activeSource.feedNote)}</p>
            </div>
            <a class="btn btn-sm btn-outline" href="${safeUrl(activeSource.websiteUrl)}" target="_blank" rel="noopener noreferrer">
              ${iconSvg('external-link', 14)} Visit ${escapeHtml(activeSource.name)}
            </a>
          </div>
        </div>
      `
          : ''
      }

      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="chip-scroll">
          ${NEWS_CATEGORIES.map(
            (cat) => `<button type="button" class="chip ${selectedCategory === cat ? 'active' : ''}" data-news-cat="${cat}">${cat}</button>`
          ).join('')}
        </div>
        <div style="min-width:250px;flex:0 1 320px">
          <input id="news-search-input" class="input" type="search" placeholder="Search headlines or keywords..." value="${escapeHtml(searchQuery)}" />
        </div>
      </div>

      ${
        viewFilter === 'feed' && feedStatus.loading
          ? `<div class="empty-state"><div class="spinner" style="margin:0 auto 12px"></div><p>Fetching official feed from ${escapeHtml(activeSource.name)}...</p></div>`
          : viewFilter === 'feed' && feedStatus.status === 'unavailable'
            ? `
            <div class="card" style="padding:28px;text-align:center">
              <div style="max-width:560px;margin:0 auto">
                <div class="badge badge-warning mb-3">${iconSvg('alert-circle', 14)} Live Feed Unavailable</div>
                <h2 style="font-size:1.25rem;font-weight:700" class="mb-2">${escapeHtml(activeSource.name)} — External Source</h2>
                <p class="text-sm text-secondary mb-4">${escapeHtml(feedStatus.reason)}</p>
                <a class="btn btn-primary" href="${safeUrl(activeSource.websiteUrl)}" target="_blank" rel="noopener noreferrer">
                  ${iconSvg('external-link', 16)} Open Official ${escapeHtml(activeSource.name)} Website
                </a>
              </div>
            </div>
          `
            : filteredArticles.length === 0
              ? `
              <div class="empty-state">
                <p class="font-semibold mb-1">${viewFilter === 'saved' ? 'Your reading list is empty.' : 'No articles matched your current filter.'}</p>
                <p class="text-sm">Try switching categories, clearing search keywords, or saving articles from a live feed.</p>
              </div>
            `
              : `
              ${feedStatus.reason && viewFilter === 'feed' ? `<div class="alert alert-warning mb-3 text-sm">${escapeHtml(feedStatus.reason)}</div>` : ''}
              <div class="grid grid-auto-lg">
                ${filteredArticles
                  .map((art, idx) => {
                    const saved = isSaved(art.link);
                    const read = isRead(art.link);
                    return `
                    <article class="card article-card">
                      <div>
                        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <span class="badge badge-primary">${escapeHtml(art.publisherName)}</span>
                          <div class="flex items-center gap-1">
                            <span class="badge">${escapeHtml(art.category || 'World')}</span>
                            ${read ? `<span class="badge badge-success">Read</span>` : ''}
                          </div>
                        </div>
                        <h3 class="article-headline mb-2">${escapeHtml(art.title)}</h3>
                        <p class="article-excerpt">${escapeHtml(art.excerpt || '')}</p>
                      </div>
                      <div>
                        <div class="text-xs text-muted mb-3">
                          ${escapeHtml(formatDate(art.publishedAt))} • ${escapeHtml(art.readingTimeNote || 'External article')}
                        </div>
                        <div class="flex flex-wrap items-center justify-between gap-2">
                          <div class="flex gap-2">
                            <button type="button" class="btn btn-sm btn-primary" data-open-art="${idx}">
                              ${iconSvg('book-open', 14)} Reading Mode
                            </button>
                            <a class="btn btn-sm btn-outline" href="${safeUrl(art.link)}" target="_blank" rel="noopener noreferrer" title="Open original article">
                              ${iconSvg('external-link', 14)}
                            </a>
                          </div>
                          <div class="flex gap-1">
                            <button type="button" class="icon-btn" data-bm-art="${idx}" title="${saved ? 'Remove bookmark' : 'Save to reading list'}">
                              ${iconSvg('bookmark', 15)}
                            </button>
                            <button type="button" class="icon-btn" data-rd-art="${idx}" title="${read ? 'Mark unread' : 'Mark as read'}">
                              ${iconSvg('check', 15)}
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  `;
                  })
                  .join('')}
              </div>
            `
      }
    `;

    container.querySelectorAll('[data-news-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        viewFilter = btn.getAttribute('data-news-view');
        draw();
      });
    });

    container.querySelectorAll('[data-pub-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPublisherId = btn.getAttribute('data-pub-id');
        loadFeed(false);
      });
    });

    container.querySelectorAll('[data-news-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.getAttribute('data-news-cat');
        if (viewFilter === 'feed') loadFeed(false);
        else draw();
      });
    });

    container.querySelector('#refresh-news-btn')?.addEventListener('click', () => loadFeed(true));

    container.querySelector('#news-search-input')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      draw();
      const restored = container.querySelector('#news-search-input');
      if (restored) {
        restored.focus();
        restored.setSelectionRange(searchQuery.length, searchQuery.length);
      }
    });

    container.querySelectorAll('[data-open-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeArticle = filteredArticles[Number(btn.getAttribute('data-open-art'))];
        readingSeconds = 0;
        renderArticleReaderView();
      });
    });

    container.querySelectorAll('[data-bm-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleBookmark(filteredArticles[Number(btn.getAttribute('data-bm-art'))]);
      });
    });

    container.querySelectorAll('[data-rd-art]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleReadStatus(filteredArticles[Number(btn.getAttribute('data-rd-art'))]);
      });
    });
  }

  if (viewFilter === 'saved') {
    draw();
  } else {
    loadFeed(false);
  }

  return () => {
    isMounted = false;
    stopReadingTimer();
  };
}
