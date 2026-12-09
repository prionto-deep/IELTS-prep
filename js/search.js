// Global Search Modal across News, Vocabulary, Grammar, Reading, Writing, Speaking, and Bookmarks
import { store } from './storage.js';
import { router } from './router.js';
import { escapeHtml, openModal, closeModal } from './utils.js';
import { iconSvg } from './icons.js';
import { INITIAL_VOCABULARY } from '../data/vocabulary-data.js';
import { GRAMMAR_LESSONS, GRAMMAR_QUIZZES } from '../data/grammar-data.js';
import { READING_PASSAGES } from '../data/reading-tests.js';
import { WRITING_PROMPTS } from '../data/writing-prompts.js';
import { SPEAKING_PART1_TOPICS, SPEAKING_CUE_CARDS } from '../data/speaking-topics.js';

function collectSearchIndex() {
  const state = store.getState();
  const entries = [];

  // Saved & cached news articles
  const seenNewsLinks = new Set();
  for (const art of state.news.savedArticles || []) {
    seenNewsLinks.add(art.link);
    entries.push({
      type: 'Bookmarks',
      secondaryType: 'News',
      title: art.title,
      subtitle: `${art.publisherName} • Saved Article`,
      keywords: `${art.title} ${art.excerpt || ''} ${art.publisherName} ${art.category || ''}`,
      route: '/newsroom',
      query: { saved: '1' }
    });
  }
  for (const feed of Object.values(state.news.cachedFeeds || {})) {
    for (const art of feed?.articles || []) {
      if (seenNewsLinks.has(art.link)) continue;
      seenNewsLinks.add(art.link);
      entries.push({
        type: 'News',
        title: art.title,
        subtitle: `${art.publisherName} • ${art.category || 'World'}`,
        keywords: `${art.title} ${art.excerpt || ''} ${art.publisherName} ${art.category || ''}`,
        route: '/newsroom',
        query: { publisher: art.publisherId }
      });
    }
  }

  // Vocabulary
  const allWords = [...INITIAL_VOCABULARY, ...(state.vocabulary.customWords || [])];
  for (const w of allWords) {
    entries.push({
      type: 'Vocabulary',
      title: `${w.word} (${w.pos})`,
      subtitle: `${w.category} • ${w.bengali || w.definition}`,
      keywords: `${w.word} ${w.definition} ${w.bengali || ''} ${w.category} ${(w.synonyms || []).join(' ')}`,
      route: '/vocabulary',
      query: { q: w.word }
    });
  }

  // Grammar Lessons & Quizzes
  for (const l of GRAMMAR_LESSONS) {
    entries.push({
      type: 'Grammar',
      title: l.title,
      subtitle: `Lesson • ${l.category} • ${l.bandTarget}`,
      keywords: `${l.title} ${l.summary} ${l.explanation} ${l.category}`,
      route: '/grammar',
      query: { lesson: l.id }
    });
  }
  for (const q of GRAMMAR_QUIZZES) {
    entries.push({
      type: 'Grammar',
      title: q.title,
      subtitle: `Grammar Quiz • ${q.level}`,
      keywords: `${q.title} ${q.description}`,
      route: '/grammar',
      query: { tab: 'quizzes' }
    });
  }

  // Reading Passages
  for (const p of READING_PASSAGES) {
    entries.push({
      type: 'Reading',
      title: p.title,
      subtitle: `${p.track} • ${p.difficulty}`,
      keywords: `${p.title} ${p.subtitle} ${p.track}`,
      route: '/reading',
      query: { passage: p.id }
    });
  }

  // Writing Prompts
  for (const w of WRITING_PROMPTS) {
    entries.push({
      type: 'Writing',
      title: w.title,
      subtitle: `${w.module} • ${w.subtype}`,
      keywords: `${w.title} ${w.prompt} ${w.module} ${w.subtype}`,
      route: '/writing',
      query: { prompt: w.id }
    });
  }

  // Speaking Topics & Cue Cards
  for (const s1 of SPEAKING_PART1_TOPICS) {
    entries.push({
      type: 'Speaking',
      title: `Part 1: ${s1.topic}`,
      subtitle: `${s1.questions.length} interview questions`,
      keywords: `${s1.topic} ${s1.questions.join(' ')}`,
      route: '/speaking',
      query: { part: '1' }
    });
  }
  for (const cc of SPEAKING_CUE_CARDS) {
    entries.push({
      type: 'Speaking',
      title: `Cue Card: ${cc.topic}`,
      subtitle: cc.cueTitle,
      keywords: `${cc.topic} ${cc.cueTitle} ${cc.bullets.join(' ')}`,
      route: '/speaking',
      query: { part: '2', card: cc.id }
    });
  }

  // Personal Notes & Writing Drafts
  for (const [key, note] of Object.entries(state.news.articleNotes || {})) {
    if (!note) continue;
    entries.push({
      type: 'Bookmarks',
      title: `News Note: ${note.slice(0, 55)}`,
      subtitle: 'Saved Article Study Note',
      keywords: `${note} ${key}`,
      route: '/library',
      query: { tab: 'notes' }
    });
  }

  return entries;
}

export function openGlobalSearch() {
  const categories = ['All', 'News', 'Vocabulary', 'Grammar', 'Reading', 'Writing', 'Speaking', 'Bookmarks'];

  const html = `
    <div>
      <div class="flex items-center gap-2 mb-3">
        ${iconSvg('search', 18)}
        <input id="global-search-input" class="input" type="search" placeholder="Type to search across IELTS PRO (e.g., mitigate, conditionals, BBC, climate)..." autocomplete="off" />
      </div>
      <div id="global-search-filters" class="chip-scroll mb-3">
        ${categories
          .map(
            (cat, i) =>
              `<button type="button" class="chip ${i === 0 ? 'active' : ''}" data-search-cat="${cat}">${cat}</button>`
          )
          .join('')}
      </div>
      <div id="global-search-results" style="display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow-y:auto"></div>
    </div>
  `;

  openModal('Global Search', html, (body) => {
    const input = body.querySelector('#global-search-input');
    const resultsEl = body.querySelector('#global-search-results');
    const filterBtns = body.querySelectorAll('[data-search-cat]');
    const index = collectSearchIndex();
    let activeCat = 'All';

    function renderResults() {
      const q = (input.value || '').trim().toLowerCase();
      const filtered = index.filter((item) => {
        const catOk =
          activeCat === 'All' || item.type === activeCat || item.secondaryType === activeCat;
        if (!catOk) return false;
        if (!q) return true;
        return item.keywords.toLowerCase().includes(q) || item.title.toLowerCase().includes(q);
      });

      const shown = filtered.slice(0, 30);
      if (shown.length === 0) {
        resultsEl.innerHTML = `
          <div class="empty-state" style="padding:28px">
            <p>No matching items found${q ? ` for "${escapeHtml(q)}"` : ''}.</p>
          </div>
        `;
        return;
      }

      resultsEl.innerHTML = shown
        .map(
          (item, idx) => `
          <button type="button" class="task-row" data-result-idx="${idx}" style="width:100%;text-align:left;border:1px solid var(--border-color)">
            <div style="min-width:0">
              <div class="font-semibold text-sm">${escapeHtml(item.title)}</div>
              <div class="text-xs text-muted">${escapeHtml(item.subtitle)}</div>
            </div>
            <span class="badge badge-primary">${escapeHtml(item.type)}</span>
          </button>
        `
        )
        .join('');

      resultsEl.querySelectorAll('[data-result-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = shown[Number(btn.getAttribute('data-result-idx'))];
          closeModal();
          router.navigate(picked.route, picked.query);
        });
      });
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeCat = btn.getAttribute('data-search-cat');
        renderResults();
      });
    });

    input.addEventListener('input', renderResults);
    renderResults();
    setTimeout(() => input.focus(), 40);
  });
}
