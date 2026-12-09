// Personal Library & Bookmarks: Unified Search, Filter, Sort & Organization
import { store, getAudioBlob, deleteAudioBlob } from './storage.js';
import { router } from './router.js';
import { INITIAL_VOCABULARY } from '../data/vocabulary-data.js';
import { GRAMMAR_LESSONS } from '../data/grammar-data.js';
import { READING_PASSAGES } from '../data/reading-tests.js';
import { WRITING_PROMPTS } from '../data/writing-prompts.js';
import { escapeHtml, safeUrl, formatDate, showToast } from './utils.js';
import { iconSvg } from './icons.js';

export function renderLibrary(container, params) {
  let categoryFilter = params?.get('tab') || 'all'; // 'all' | 'articles' | 'vocabulary' | 'notes' | 'writing' | 'speaking' | 'grammar' | 'tests'
  let searchQuery = '';
  let sortBy = 'newest'; // 'newest' | 'oldest' | 'title'

  function collectItems() {
    const st = store.getState();
    const items = [];

    // 1. Saved News Articles
    for (const art of st.news.savedArticles || []) {
      items.push({
        id: art.link,
        type: 'articles',
        badge: 'Saved Article',
        title: art.title,
        subtitle: `${art.publisherName} • ${art.category || 'World'}`,
        date: art.savedAt || art.publishedAt || '',
        externalLink: art.link,
        route: '/newsroom',
        query: { saved: '1' }
      });
    }

    // 2. Saved/Custom/Mastered Vocabulary
    const allVocab = [...(st.vocabulary.customWords || []), ...INITIAL_VOCABULARY];
    for (const w of allVocab) {
      const prog = st.vocabulary.progressById?.[w.id];
      const hasNote = Boolean(st.vocabulary.personalNotes?.[w.id]);
      if (w.id.startsWith('custom-') || prog?.status === 'mastered' || prog?.status === 'revision' || hasNote) {
        items.push({
          id: w.id,
          type: 'vocabulary',
          badge: w.id.startsWith('custom-') ? 'Custom Word' : `Vocab (${prog?.status || 'Saved'})`,
          title: `${w.word} (${w.pos})`,
          subtitle: `${w.definition}${hasNote ? ` — Note: ${st.vocabulary.personalNotes[w.id]}` : ''}`,
          date: prog?.lastReviewedAt || '',
          route: '/vocabulary',
          query: { q: w.word }
        });
      }
    }

    // 3. News & Reading Notes
    for (const [artId, note] of Object.entries(st.news.articleNotes || {})) {
      if (!note?.trim()) continue;
      items.push({
        id: artId,
        type: 'notes',
        badge: 'News Note',
        title: note.slice(0, 80),
        subtitle: `Article ID: ${artId}`,
        date: '',
        route: '/newsroom'
      });
    }
    for (const [pasId, hlList] of Object.entries(st.reading.highlightsByPassage || {})) {
      if (!hlList?.length) continue;
      const pas = READING_PASSAGES.find((p) => p.id === pasId);
      items.push({
        id: pasId,
        type: 'notes',
        badge: 'Reading Highlights',
        title: `${pas?.title || pasId} (${hlList.length} highlights)`,
        subtitle: hlList.slice(0, 3).join(' • '),
        date: '',
        route: '/reading',
        query: { passage: pasId }
      });
    }

    // 4. Writing Drafts & Submissions
    for (const [promptId, draft] of Object.entries(st.writing.draftsByPrompt || {})) {
      if (!draft?.text?.trim()) continue;
      const p = WRITING_PROMPTS.find((x) => x.id === promptId);
      items.push({
        id: promptId,
        type: 'writing',
        badge: 'Writing Draft',
        title: p?.title || promptId,
        subtitle: draft.text.slice(0, 120),
        date: draft.updatedAt || '',
        route: '/writing',
        query: { prompt: promptId }
      });
    }
    for (const sub of st.writing.submissions || []) {
      items.push({
        id: sub.id,
        type: 'writing',
        badge: 'Submitted Essay',
        title: sub.title,
        subtitle: `${sub.module} • ${sub.wordCount} words`,
        date: sub.submittedAt || '',
        route: '/writing',
        query: { prompt: sub.promptId }
      });
    }

    // 5. Speaking Recordings
    for (const rec of st.speaking.recordingsMeta || []) {
      items.push({
        id: rec.id,
        type: 'speaking',
        badge: 'Speaking Recording',
        title: rec.title,
        subtitle: `${(rec.sizeBytes / 1024).toFixed(1)} KB audio recording`,
        date: rec.createdAt || '',
        playableAudioId: rec.id,
        route: '/speaking'
      });
    }

    // 6. Favourite Grammar Lessons
    for (const lid of st.grammar.favouriteLessonIds || []) {
      const l = GRAMMAR_LESSONS.find((x) => x.id === lid);
      if (l) {
        items.push({
          id: l.id,
          type: 'grammar',
          badge: 'Favourite Grammar',
          title: l.title,
          subtitle: l.summary,
          date: '',
          route: '/grammar',
          query: { lesson: l.id }
        });
      }
    }

    // 7. Completed Practice Tests
    for (const h of st.reading.history || []) {
      items.push({
        id: h.id,
        type: 'tests',
        badge: 'Reading Test',
        title: h.title,
        subtitle: `Score: ${h.correctCount}/${h.total} • Est. Band ${Number(h.estimatedBand).toFixed(1)}`,
        date: h.completedAt,
        route: '/reading'
      });
    }
    for (const h of st.listening.history || []) {
      items.push({
        id: h.id,
        type: 'tests',
        badge: 'Listening Test',
        title: h.title,
        subtitle: `Score: ${h.correctCount}/${h.total} • Est. Band ${Number(h.estimatedBand).toFixed(1)}`,
        date: h.completedAt,
        route: '/listening'
      });
    }
    for (const h of st.mockTests.history || []) {
      items.push({
        id: h.id,
        type: 'tests',
        badge: 'Mock Test',
        title: h.title,
        subtitle: `Composite Est. Band ${Number(h.compositeBand).toFixed(1)}`,
        date: h.completedAt,
        route: '/mock-tests'
      });
    }

    return items;
  }

  async function deleteItem(item) {
    if (item.type === 'articles') {
      store.update((s) => { s.news.savedArticles = s.news.savedArticles.filter((a) => a.link !== item.id); });
    } else if (item.type === 'notes' && item.badge === 'News Note') {
      store.update((s) => { delete s.news.articleNotes[item.id]; });
    } else if (item.type === 'notes' && item.badge === 'Reading Highlights') {
      store.update((s) => { delete s.reading.highlightsByPassage[item.id]; });
    } else if (item.type === 'writing' && item.badge === 'Writing Draft') {
      store.update((s) => { delete s.writing.draftsByPrompt[item.id]; });
    } else if (item.type === 'writing' && item.badge === 'Submitted Essay') {
      store.update((s) => { s.writing.submissions = s.writing.submissions.filter((x) => x.id !== item.id); });
    } else if (item.type === 'speaking') {
      await deleteAudioBlob(item.id);
      store.update((s) => { s.speaking.recordingsMeta = s.speaking.recordingsMeta.filter((r) => r.id !== item.id); });
    } else if (item.type === 'grammar') {
      store.update((s) => { s.grammar.favouriteLessonIds = s.grammar.favouriteLessonIds.filter((id) => id !== item.id); });
    } else if (item.type === 'vocabulary') {
      store.update((s) => {
        if (item.id.startsWith('custom-')) {
          s.vocabulary.customWords = s.vocabulary.customWords.filter((w) => w.id !== item.id);
        } else {
          delete s.vocabulary.progressById[item.id];
          delete s.vocabulary.personalNotes[item.id];
        }
      });
    } else if (item.type === 'tests') {
      store.update((s) => {
        s.reading.history = s.reading.history.filter((x) => x.id !== item.id);
        s.listening.history = s.listening.history.filter((x) => x.id !== item.id);
        s.mockTests.history = s.mockTests.history.filter((x) => x.id !== item.id);
      });
    }
    showToast('Removed from Personal Library.', 'info');
    draw();
  }

  function draw() {
    const allItems = collectItems();
    const q = searchQuery.trim().toLowerCase();
    const filtered = allItems.filter((item) => {
      const catOk = categoryFilter === 'all' || item.type === categoryFilter;
      const qOk = !q || `${item.title} ${item.subtitle} ${item.badge}`.toLowerCase().includes(q);
      return catOk && qOk;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      const da = a.date ? new Date(a.date).getTime() : 0;
      const db = b.date ? new Date(b.date).getTime() : 0;
      return sortBy === 'oldest' ? da - db : db - da;
    });

    const categories = [
      ['all', `All (${allItems.length})`],
      ['articles', 'News Articles'],
      ['vocabulary', 'Vocabulary'],
      ['notes', 'Notes & Highlights'],
      ['writing', 'Writing'],
      ['speaking', 'Recordings'],
      ['grammar', 'Grammar'],
      ['tests', 'Test Results']
    ];

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Personal Library &amp; Bookmarks</h1>
          <p class="page-subtitle">All your saved articles, vocabulary, study notes, writing drafts, speaking recordings, and test results in one place.</p>
        </div>
      </div>

      <div class="chip-scroll mb-3">
        ${categories
          .map(([k, label]) => `<button type="button" class="chip ${categoryFilter === k ? 'active' : ''}" data-lib-cat="${k}">${label}</button>`)
          .join('')}
      </div>

      <div class="card mb-4" style="padding:14px 16px">
        <div class="grid grid-3" style="gap:10px">
          <input id="lib-search" class="input" style="grid-column:span 2" type="search" placeholder="Filter your saved library..." value="${escapeHtml(searchQuery)}" />
          <select id="lib-sort" class="select">
            <option value="newest" ${sortBy === 'newest' ? 'selected' : ''}>Sort: Newest First</option>
            <option value="oldest" ${sortBy === 'oldest' ? 'selected' : ''}>Sort: Oldest First</option>
            <option value="title" ${sortBy === 'title' ? 'selected' : ''}>Sort: Title A–Z</option>
          </select>
        </div>
      </div>

      ${
        filtered.length === 0
          ? `<div class="empty-state">
              <p class="font-semibold mb-1">No saved items found here yet.</p>
              <p class="text-sm">Bookmark articles in Global Newsroom, favourite grammar lessons, write essays, or record speaking answers to populate your library.</p>
             </div>`
          : `<div class="grid grid-auto-lg">
              ${filtered
                .map(
                  (item, idx) => `
                <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px">
                  <div>
                    <div class="flex justify-between items-center gap-2 mb-2">
                      <span class="badge badge-primary">${escapeHtml(item.badge)}</span>
                      <span class="text-xs text-muted">${item.date ? escapeHtml(formatDate(item.date)) : ''}</span>
                    </div>
                    <h3 style="font-size:1rem;font-weight:700" class="mb-1">${escapeHtml(item.title)}</h3>
                    <p class="text-xs text-secondary">${escapeHtml(item.subtitle)}</p>
                    <div id="lib-audio-${idx}" class="mt-2 hidden"></div>
                  </div>
                  <div class="flex flex-wrap justify-between items-center gap-2 pt-2" style="border-top:1px solid var(--border-color);padding-top:10px">
                    <div class="flex gap-2">
                      <button type="button" class="btn btn-sm btn-outline" data-lib-open="${idx}">Open</button>
                      ${item.playableAudioId ? `<button type="button" class="btn btn-sm btn-accent" data-lib-play="${idx}">${iconSvg('play', 14)} Play</button>` : ''}
                      ${item.externalLink ? `<a class="btn btn-sm btn-ghost" href="${safeUrl(item.externalLink)}" target="_blank" rel="noopener noreferrer">${iconSvg('external-link', 14)}</a>` : ''}
                    </div>
                    <button type="button" class="btn btn-sm btn-ghost" data-lib-del="${idx}" title="Remove">${iconSvg('trash-2', 14)}</button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>`
      }
    `;

    container.querySelectorAll('[data-lib-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        categoryFilter = btn.getAttribute('data-lib-cat');
        draw();
      });
    });

    container.querySelector('#lib-search')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      draw();
      const el = container.querySelector('#lib-search');
      if (el) {
        el.focus();
        el.setSelectionRange(searchQuery.length, searchQuery.length);
      }
    });
    container.querySelector('#lib-sort')?.addEventListener('change', (e) => {
      sortBy = e.target.value;
      draw();
    });

    container.querySelectorAll('[data-lib-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = filtered[Number(btn.getAttribute('data-lib-open'))];
        if (item?.route) router.navigate(item.route, item.query || null);
      });
    });
    container.querySelectorAll('[data-lib-play]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const idx = Number(btn.getAttribute('data-lib-play'));
        const item = filtered[idx];
        const slot = container.querySelector(`#lib-audio-${idx}`);
        const blob = await getAudioBlob(item.playableAudioId);
        if (!blob) return showToast('Audio recording unavailable.', 'error');
        slot.classList.remove('hidden');
        slot.innerHTML = `<audio controls autoplay src="${URL.createObjectURL(blob)}" style="width:100%"></audio>`;
      });
    });
    container.querySelectorAll('[data-lib-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = filtered[Number(btn.getAttribute('data-lib-del'))];
        if (item) deleteItem(item);
      });
    });
  }

  draw();
}
