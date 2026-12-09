// IELTS Vocabulary Builder with Spaced-Repetition Flashcards & Collections
import { store } from './storage.js';
import { INITIAL_VOCABULARY, VOCABULARY_CATEGORIES } from '../data/vocabulary-data.js';
import {
  escapeHtml,
  todayKey,
  showToast,
  openModal,
  closeModal,
  downloadFile,
  csvEscape,
  speakText
} from './utils.js';
import { iconSvg } from './icons.js';

export function renderVocabulary(container, params) {
  let activeTab = 'browse'; // 'browse' | 'flashcards' | 'collections'
  let searchQuery = params?.get('q') || '';
  let selectedCategory = 'All';
  let statusFilter = 'All'; // 'All' | 'mastered' | 'revision' | 'new'
  let collectionFilter = 'All';

  // Flashcard session state
  let fcQueue = [];
  let fcIndex = 0;
  let fcFlipped = false;

  function getAllWords() {
    const custom = store.getState().vocabulary.customWords || [];
    return [...custom, ...INITIAL_VOCABULARY];
  }

  function getWordProgress(wordId) {
    return store.getState().vocabulary.progressById?.[wordId] || {
      status: 'new',
      reviews: 0,
      ease: 1,
      nextDueAt: 0,
      lastReviewedAt: null
    };
  }

  function buildSrsQueue(shuffle = false) {
    const words = getAllWords();
    const now = Date.now();
    // Difficult/needs_revision and due words sort first so they appear more frequently!
    const scored = words.map((w) => {
      const p = getWordProgress(w.id);
      let priority = 2;
      if (p.status === 'revision') priority = 0;
      else if (p.status === 'new' || p.nextDueAt <= now) priority = 1;
      else if (p.status === 'mastered') priority = 3;
      return { word: w, priority, tie: shuffle ? Math.random() : p.nextDueAt || 0 };
    });
    scored.sort((a, b) => (a.priority !== b.priority ? a.priority - b.priority : a.tie - b.tie));
    fcQueue = scored.map((item) => item.word);
    fcIndex = 0;
    fcFlipped = false;
  }

  function recordCardOutcome(wordId, outcome) {
    const today = todayKey();
    store.update((s) => {
      const prev = s.vocabulary.progressById[wordId] || { status: 'new', reviews: 0, ease: 1 };
      const reviews = (prev.reviews || 0) + 1;

      if (outcome === 'mastered') {
        const nextEase = Math.min(5, (prev.ease || 1) + 1);
        const daysDelay = Math.pow(2, nextEase - 1);
        s.vocabulary.progressById[wordId] = {
          status: 'mastered',
          reviews,
          ease: nextEase,
          nextDueAt: Date.now() + daysDelay * 86400000,
          lastReviewedAt: new Date().toISOString()
        };
      } else {
        // Need revision -> short interval (appears sooner in SRS queue!)
        s.vocabulary.progressById[wordId] = {
          status: 'revision',
          reviews,
          ease: 1,
          nextDueAt: Date.now(),
          lastReviewedAt: new Date().toISOString()
        };
      }

      if (!s.vocabulary.dailyLearnedDates[today]) s.vocabulary.dailyLearnedDates[today] = [];
      if (!s.vocabulary.dailyLearnedDates[today].includes(wordId)) {
        s.vocabulary.dailyLearnedDates[today].push(wordId);
      }
      if (s.vocabulary.dailyLearnedDates[today].length >= 10) {
        if (!s.dailyTasks[today]) s.dailyTasks[today] = {};
        s.dailyTasks[today].vocab10 = true;
      }
    });
    store.touchStreak();
    store.recordStudyMinutes(1);
  }

  function openWordDetailModal(w) {
    const st = store.getState();
    const prog = getWordProgress(w.id);
    const note = st.vocabulary.personalNotes?.[w.id] || '';
    const assignedCol = st.vocabulary.wordCollections?.[w.id] || '';
    const collections = st.vocabulary.collections || [];

    openModal(
      `${w.word} — Vocabulary Details`,
      `
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <span style="font-size:1.5rem;font-weight:800">${escapeHtml(w.word)}</span>
              <span class="text-sm text-muted" style="margin-left:8px">${escapeHtml(w.ipa || '')}</span>
              <span class="badge badge-primary" style="margin-left:6px">${escapeHtml(w.pos)}</span>
            </div>
            <button id="modal-speak-word" type="button" class="btn btn-sm btn-outline">${iconSvg('volume-2', 15)} Pronounce</button>
          </div>
          <div class="card-muted mb-3">
            <div class="text-sm"><strong>English Definition:</strong> ${escapeHtml(w.definition)}</div>
            <div class="text-sm mt-1"><strong>Bengali Meaning:</strong> ${escapeHtml(w.bengali || '—')}</div>
            <div class="text-sm mt-1"><strong>Example:</strong> <em>"${escapeHtml(w.example || '—')}"</em></div>
          </div>
          <div class="grid grid-2 mb-3 text-sm">
            <div><strong>Synonyms:</strong> ${escapeHtml((w.synonyms || []).join(', ') || '—')}</div>
            <div><strong>Antonyms:</strong> ${escapeHtml((w.antonyms || []).join(', ') || '—')}</div>
            <div><strong>Collocations:</strong> ${escapeHtml((w.collocations || []).join(', ') || '—')}</div>
            <div><strong>Difficulty &amp; Category:</strong> ${escapeHtml(w.difficulty)} • ${escapeHtml(w.category)}</div>
          </div>
          <div class="alert alert-info mb-3 text-sm">
            <div><strong>IELTS Usage Tip:</strong> ${escapeHtml(w.ieltsUsage || 'Practice using this word naturally in Writing Task 2 and Speaking Part 3.')}</div>
          </div>
          <div class="grid grid-2 mb-3">
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Collection</label>
              <select id="wd-collection" class="select">
                <option value="">None</option>
                ${collections.map((c) => `<option value="${escapeHtml(c)}" ${assignedCol === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Mastery Status</label>
              <select id="wd-status" class="select">
                <option value="new" ${prog.status === 'new' ? 'selected' : ''}>New</option>
                <option value="revision" ${prog.status === 'revision' ? 'selected' : ''}>Needs Revision</option>
                <option value="mastered" ${prog.status === 'mastered' ? 'selected' : ''}>Mastered</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Personal Notes</label>
            <textarea id="wd-note" class="textarea" style="min-height:70px" placeholder="Add memory hooks or personal sentences...">${escapeHtml(note)}</textarea>
          </div>
          <div class="flex justify-between gap-2">
            ${w.id.startsWith('custom-') ? `<button id="wd-delete" type="button" class="btn btn-danger btn-sm">Delete Custom Word</button>` : '<span></span>'}
            <button id="wd-save" type="button" class="btn btn-primary">Save Notes &amp; Status</button>
          </div>
        </div>
      `,
      (body) => {
        body.querySelector('#modal-speak-word').addEventListener('click', () => speakText(w.word));
        body.querySelector('#wd-save').addEventListener('click', () => {
          const newStatus = body.querySelector('#wd-status').value;
          const newCol = body.querySelector('#wd-collection').value;
          const newNote = body.querySelector('#wd-note').value;
          store.update((s) => {
            s.vocabulary.personalNotes[w.id] = newNote;
            if (newCol) s.vocabulary.wordCollections[w.id] = newCol;
            else delete s.vocabulary.wordCollections[w.id];
            const prev = s.vocabulary.progressById[w.id] || { reviews: 0, ease: 1 };
            s.vocabulary.progressById[w.id] = {
              ...prev,
              status: newStatus,
              nextDueAt: newStatus === 'mastered' ? Date.now() + 3 * 86400000 : Date.now(),
              lastReviewedAt: new Date().toISOString()
            };
          });
          closeModal();
          showToast('Vocabulary entry updated.', 'success');
          draw();
        });
        body.querySelector('#wd-delete')?.addEventListener('click', () => {
          store.update((s) => {
            s.vocabulary.customWords = s.vocabulary.customWords.filter((cw) => cw.id !== w.id);
          });
          closeModal();
          showToast('Custom word deleted.', 'info');
          draw();
        });
      }
    );
  }

  function openAddWordModal() {
    openModal(
      'Add New Vocabulary Word',
      `
        <form id="add-word-form">
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Word *</label>
              <input id="aw-word" class="input" required placeholder="e.g., Paradigm" />
            </div>
            <div class="form-group">
              <label class="form-label">Pronunciation (IPA)</label>
              <input id="aw-ipa" class="input" placeholder="e.g., /ˈpær.ə.daɪm/" />
            </div>
          </div>
          <div class="grid grid-3">
            <div class="form-group">
              <label class="form-label">Part of Speech</label>
              <select id="aw-pos" class="select">
                <option>Noun</option><option>Verb</option><option>Adjective</option><option>Adverb</option><option>Phrase</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Category</label>
              <select id="aw-cat" class="select">
                ${VOCABULARY_CATEGORIES.map((c) => `<option>${escapeHtml(c)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Difficulty</label>
              <select id="aw-diff" class="select">
                <option>Band 6.5+</option><option selected>Band 7.0+</option><option>Band 7.5+</option><option>Band 8.0+</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Simple English Definition *</label>
            <input id="aw-def" class="input" required placeholder="A typical example, pattern, or model of something" />
          </div>
          <div class="form-group">
            <label class="form-label">Bengali Meaning</label>
            <input id="aw-bn" class="input" placeholder="দৃষ্টান্ত / আদর্শ নমুনা" />
          </div>
          <div class="form-group">
            <label class="form-label">Example Sentence *</label>
            <input id="aw-ex" class="input" required placeholder="Remote education triggered a paradigm shift in university teaching." />
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label">Synonyms (comma-separated)</label>
              <input id="aw-syn" class="input" placeholder="model, pattern, standard" />
            </div>
            <div class="form-group">
              <label class="form-label">Antonyms (comma-separated)</label>
              <input id="aw-ant" class="input" placeholder="anomaly, exception" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Common Collocations (comma-separated)</label>
            <input id="aw-col" class="input" placeholder="paradigm shift, dominant paradigm" />
          </div>
          <div class="form-group">
            <label class="form-label">IELTS Usage Tip</label>
            <input id="aw-usage" class="input" placeholder="Strong noun for Task 2 essays on innovation." />
          </div>
          <button type="submit" class="btn btn-primary w-full">Save Vocabulary Entry</button>
        </form>
      `,
      (body) => {
        body.querySelector('#add-word-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const splitList = (val) => val.split(',').map((x) => x.trim()).filter(Boolean);
          const entry = {
            id: `custom-${Date.now()}`,
            word: body.querySelector('#aw-word').value.trim(),
            ipa: body.querySelector('#aw-ipa').value.trim(),
            pos: body.querySelector('#aw-pos').value,
            category: body.querySelector('#aw-cat').value,
            difficulty: body.querySelector('#aw-diff').value,
            definition: body.querySelector('#aw-def').value.trim(),
            bengali: body.querySelector('#aw-bn').value.trim() || '—',
            example: body.querySelector('#aw-ex').value.trim(),
            synonyms: splitList(body.querySelector('#aw-syn').value),
            antonyms: splitList(body.querySelector('#aw-ant').value),
            collocations: splitList(body.querySelector('#aw-col').value),
            ieltsUsage: body.querySelector('#aw-usage').value.trim() || 'Custom learner vocabulary.'
          };
          store.update((s) => {
            s.vocabulary.customWords.unshift(entry);
          });
          buildSrsQueue(false);
          closeModal();
          showToast(`Added "${entry.word}" to your vocabulary bank.`, 'success');
          draw();
        });
      }
    );
  }

  function exportCsv() {
    const words = getAllWords();
    const header = ['Word', 'IPA', 'Part of Speech', 'Category', 'Difficulty', 'English Definition', 'Bengali Meaning', 'Example Sentence', 'Synonyms', 'Antonyms', 'Collocations', 'Status'];
    const lines = [header.map(csvEscape).join(',')];
    for (const w of words) {
      const st = getWordProgress(w.id).status;
      lines.push(
        [
          w.word,
          w.ipa,
          w.pos,
          w.category,
          w.difficulty,
          w.definition,
          w.bengali,
          w.example,
          (w.synonyms || []).join('; '),
          (w.antonyms || []).join('; '),
          (w.collocations || []).join('; '),
          st
        ]
          .map(csvEscape)
          .join(',')
      );
    }
    downloadFile(`ielts-pro-vocabulary-${todayKey()}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
    showToast(`Exported ${words.length} vocabulary entries to CSV.`, 'success');
  }

  function draw() {
    const st = store.getState();
    const words = getAllWords();
    const today = todayKey();
    const learnedTodayCount = st.vocabulary.dailyLearnedDates?.[today]?.length || 0;
    const progMap = st.vocabulary.progressById || {};
    const masteredCount = words.filter((w) => progMap[w.id]?.status === 'mastered').length;
    const revisionCount = words.filter((w) => progMap[w.id]?.status === 'revision').length;
    const totalReviewed = words.filter((w) => (progMap[w.id]?.reviews || 0) > 0).length;
    const showBn = st.settings.preferredLanguage !== 'en';

    const q = searchQuery.trim().toLowerCase();
    const filtered = words.filter((w) => {
      const p = getWordProgress(w.id);
      const catOk = selectedCategory === 'All' || w.category === selectedCategory;
      const statusOk = statusFilter === 'All' || p.status === statusFilter;
      const colOk = collectionFilter === 'All' || st.vocabulary.wordCollections?.[w.id] === collectionFilter;
      const qOk =
        !q ||
        `${w.word} ${w.definition} ${w.bengali} ${w.category} ${(w.synonyms || []).join(' ')}`
          .toLowerCase()
          .includes(q);
      return catOk && statusOk && colOk && qOk;
    });

    if (fcQueue.length === 0) buildSrsQueue(false);
    const currentCard = fcQueue[fcIndex] || words[0];

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">IELTS Vocabulary Builder</h1>
          <p class="page-subtitle">High-utility academic lexis with IPA pronunciation, Bengali translations, collocations, and spaced-repetition flashcards.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button id="vocab-add-btn" type="button" class="btn btn-primary">${iconSvg('plus', 16)} Add New Word</button>
          <button id="vocab-export-btn" type="button" class="btn btn-outline">${iconSvg('download', 16)} Export CSV</button>
        </div>
      </div>

      <section class="grid grid-4 mb-4">
        <div class="card stat-card">
          <span class="stat-label">Total Words Learned</span>
          <div class="stat-value">${totalReviewed} <span class="text-sm text-muted">/ ${words.length}</span></div>
        </div>
        <div class="card stat-card">
          <span class="stat-label">Mastered Words</span>
          <div class="stat-value" style="color:var(--color-success)">${masteredCount}</div>
        </div>
        <div class="card stat-card">
          <span class="stat-label">Words to Revise</span>
          <div class="stat-value" style="color:var(--color-warning)">${revisionCount}</div>
        </div>
        <div class="card stat-card">
          <span class="stat-label">Daily Goal (10 Words)</span>
          <div class="stat-value">${learnedTodayCount} / 10</div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, learnedTodayCount * 10)}%"></div></div>
        </div>
      </section>

      <div class="flex flex-wrap justify-between items-center gap-3 mb-4">
        <div class="tabs">
          <button type="button" class="tab-btn ${activeTab === 'browse' ? 'active' : ''}" data-vtab="browse">Word Bank (${words.length})</button>
          <button type="button" class="tab-btn ${activeTab === 'flashcards' ? 'active' : ''}" data-vtab="flashcards">SRS Flashcards</button>
          <button type="button" class="tab-btn ${activeTab === 'collections' ? 'active' : ''}" data-vtab="collections">Collections (${st.vocabulary.collections.length})</button>
        </div>
      </div>

      ${
        activeTab === 'flashcards'
          ? `
        <div class="card" style="padding:28px">
          <div class="flex flex-wrap justify-between items-center gap-2 mb-4">
            <span class="badge badge-primary">Card ${fcIndex + 1} of ${fcQueue.length} (SRS Prioritized)</span>
            <div class="flex gap-2">
              <button id="fc-shuffle" type="button" class="btn btn-sm btn-outline">${iconSvg('shuffle', 14)} Shuffle</button>
              <button id="fc-reset-srs" type="button" class="btn btn-sm btn-outline">${iconSvg('rotate-ccw', 14)} Re-sort Due Words</button>
            </div>
          </div>

          <div class="flashcard-stage">
            <div id="flashcard-el" class="flashcard ${fcFlipped ? 'flipped' : ''}" tabindex="0" role="button" aria-label="Flip vocabulary flashcard">
              <div class="flashcard-face flashcard-front">
                <span class="badge mb-3">${escapeHtml(currentCard.category)} • ${escapeHtml(currentCard.difficulty)}</span>
                <div class="flashcard-word">${escapeHtml(currentCard.word)}</div>
                <div class="flashcard-ipa">${escapeHtml(currentCard.ipa || '')} • ${escapeHtml(currentCard.pos)}</div>
                <button id="fc-pronounce" type="button" class="btn btn-sm btn-outline mt-4">${iconSvg('volume-2', 15)} Listen</button>
                <p class="text-xs text-muted mt-4">Click card or press Space to reveal meaning &amp; Bengali translation</p>
              </div>
              <div class="flashcard-face flashcard-back">
                <div class="flex justify-between items-center w-full mb-2">
                  <strong style="font-size:1.25rem">${escapeHtml(currentCard.word)}</strong>
                  <span class="badge badge-accent">${escapeHtml(currentCard.ipa || currentCard.pos)}</span>
                </div>
                <p class="text-sm mb-2"><strong>Meaning:</strong> ${escapeHtml(currentCard.definition)}</p>
                ${showBn ? `<p class="text-sm mb-2"><strong>Bengali:</strong> ${escapeHtml(currentCard.bengali || '—')}</p>` : ''}
                <p class="text-sm mb-2"><strong>Example:</strong> <em>"${escapeHtml(currentCard.example)}"</em></p>
                <p class="text-xs text-secondary mb-2"><strong>Synonyms:</strong> ${escapeHtml((currentCard.synonyms || []).join(', ') || '—')}</p>
                <p class="text-xs text-secondary mb-2"><strong>Collocations:</strong> ${escapeHtml((currentCard.collocations || []).join(', ') || '—')}</p>
                <p class="text-xs text-muted"><strong>IELTS Tip:</strong> ${escapeHtml(currentCard.ieltsUsage)}</p>
              </div>
            </div>

            <div class="flex flex-wrap justify-between items-center gap-2 mt-4">
              <div class="flex gap-2">
                <button id="fc-prev" type="button" class="btn btn-outline">${iconSvg('chevron-left', 16)} Previous</button>
                <button id="fc-next" type="button" class="btn btn-outline">Next ${iconSvg('chevron-right', 16)}</button>
              </div>
              <div class="flex gap-2">
                <button id="fc-revise" type="button" class="btn btn-outline" style="border-color:var(--color-warning);color:#B45309">Need Revision</button>
                <button id="fc-know" type="button" class="btn btn-accent">${iconSvg('check', 16)} Know It</button>
              </div>
            </div>
          </div>
        </div>
      `
          : activeTab === 'collections'
            ? `
        <div class="grid grid-2">
          <div class="card">
            <h2 class="section-title mb-3">Create Custom Collection</h2>
            <form id="new-col-form" class="flex gap-2 mb-4">
              <input id="new-col-name" class="input" required placeholder="e.g., Task 2 Environment Band 8" />
              <button type="submit" class="btn btn-primary">Create</button>
            </form>
            <div style="display:flex;flex-direction:column;gap:8px">
              ${st.vocabulary.collections
                .map((col) => {
                  const count = Object.values(st.vocabulary.wordCollections || {}).filter((c) => c === col).length;
                  return `
                  <div class="task-row">
                    <div>
                      <div class="font-semibold text-sm">${escapeHtml(col)}</div>
                      <div class="text-xs text-muted">${count} assigned words</div>
                    </div>
                    <button type="button" class="btn btn-sm btn-outline" data-open-col="${escapeHtml(col)}">Filter Words</button>
                  </div>
                `;
                })
                .join('')}
            </div>
          </div>
          <div class="card">
            <h2 class="section-title mb-2">How Spaced Repetition Works</h2>
            <p class="text-sm text-secondary mb-3">
              Words you mark as <strong>Need Revision</strong> remain at the front of your SRS flashcard queue with interval reset to 0 days so difficult vocabulary reappears immediately. Words marked <strong>Know It</strong> double their review interval automatically (1 → 2 → 4 → 8 → 16 days).
            </p>
            <p class="text-sm text-secondary">
              Click any word in the Word Bank tab to assign it to a custom collection or add personal memory notes.
            </p>
          </div>
        </div>
      `
            : `
        <div class="card mb-4" style="padding:14px 16px">
          <div class="grid grid-4" style="gap:10px">
            <input id="vocab-search" class="input" type="search" placeholder="Search word, Bengali, synonym..." value="${escapeHtml(searchQuery)}" />
            <select id="vocab-cat-filter" class="select">
              <option value="All">All Categories</option>
              ${VOCABULARY_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${selectedCategory === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
            <select id="vocab-status-filter" class="select">
              <option value="All" ${statusFilter === 'All' ? 'selected' : ''}>All Mastery Levels</option>
              <option value="new" ${statusFilter === 'new' ? 'selected' : ''}>New</option>
              <option value="revision" ${statusFilter === 'revision' ? 'selected' : ''}>Needs Revision</option>
              <option value="mastered" ${statusFilter === 'mastered' ? 'selected' : ''}>Mastered</option>
            </select>
            <select id="vocab-col-filter" class="select">
              <option value="All">All Collections</option>
              ${st.vocabulary.collections.map((c) => `<option value="${escapeHtml(c)}" ${collectionFilter === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
        </div>

        ${
          filtered.length === 0
            ? `<div class="empty-state"><p>No vocabulary words match your filters.</p></div>`
            : `<div class="grid grid-auto-lg">
              ${filtered
                .map((w) => {
                  const prog = getWordProgress(w.id);
                  const badgeClass =
                    prog.status === 'mastered' ? 'badge-success' : prog.status === 'revision' ? 'badge-warning' : '';
                  return `
                  <div class="card card-interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px">
                    <div>
                      <div class="flex justify-between items-start gap-2 mb-1">
                        <div>
                          <span style="font-size:1.15rem;font-weight:800">${escapeHtml(w.word)}</span>
                          <span class="text-xs text-muted" style="margin-left:6px">${escapeHtml(w.ipa || '')}</span>
                        </div>
                        <span class="badge ${badgeClass}">${escapeHtml(prog.status === 'mastered' ? 'Mastered' : prog.status === 'revision' ? 'Revise' : w.difficulty)}</span>
                      </div>
                      <div class="flex flex-wrap gap-1 mb-2">
                        <span class="badge badge-primary">${escapeHtml(w.pos)}</span>
                        <span class="badge">${escapeHtml(w.category)}</span>
                      </div>
                      <p class="text-sm mb-1">${escapeHtml(w.definition)}</p>
                      ${showBn ? `<p class="text-sm font-semibold" style="color:var(--color-accent)">${escapeHtml(w.bengali || '')}</p>` : ''}
                      <p class="text-xs text-muted mt-2"><em>"${escapeHtml(w.example)}"</em></p>
                      <div class="text-xs text-secondary mt-2">
                        <strong>Collocations:</strong> ${escapeHtml((w.collocations || []).slice(0, 3).join(' • ') || '—')}
                      </div>
                    </div>
                    <div class="flex justify-between items-center gap-2 pt-2" style="border-top:1px solid var(--border-color);padding-top:10px">
                      <div class="flex gap-1">
                        <button type="button" class="btn btn-sm btn-outline" data-speak-id="${w.id}" title="Listen">${iconSvg('volume-2', 14)}</button>
                        <button type="button" class="btn btn-sm btn-outline" data-master-id="${w.id}">${prog.status === 'mastered' ? 'Mastered ✓' : 'Mark Mastered'}</button>
                      </div>
                      <button type="button" class="btn btn-sm btn-ghost" data-detail-id="${w.id}">Details &amp; Notes</button>
                    </div>
                  </div>
                `;
                })
                .join('')}
            </div>`
        }
      `
      }
    `;

    container.querySelector('#vocab-add-btn')?.addEventListener('click', openAddWordModal);
    container.querySelector('#vocab-export-btn')?.addEventListener('click', exportCsv);

    container.querySelectorAll('[data-vtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-vtab');
        draw();
      });
    });

    if (activeTab === 'browse') {
      container.querySelector('#vocab-search')?.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        draw();
        const el = container.querySelector('#vocab-search');
        if (el) {
          el.focus();
          el.setSelectionRange(searchQuery.length, searchQuery.length);
        }
      });
      container.querySelector('#vocab-cat-filter')?.addEventListener('change', (e) => {
        selectedCategory = e.target.value;
        draw();
      });
      container.querySelector('#vocab-status-filter')?.addEventListener('change', (e) => {
        statusFilter = e.target.value;
        draw();
      });
      container.querySelector('#vocab-col-filter')?.addEventListener('change', (e) => {
        collectionFilter = e.target.value;
        draw();
      });

      container.querySelectorAll('[data-speak-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const w = words.find((x) => x.id === btn.getAttribute('data-speak-id'));
          if (w) speakText(w.word);
        });
      });
      container.querySelectorAll('[data-master-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-master-id');
          const cur = getWordProgress(id).status;
          recordCardOutcome(id, cur === 'mastered' ? 'revision' : 'mastered');
          draw();
        });
      });
      container.querySelectorAll('[data-detail-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const w = words.find((x) => x.id === btn.getAttribute('data-detail-id'));
          if (w) openWordDetailModal(w);
        });
      });
    } else if (activeTab === 'flashcards') {
      const cardEl = container.querySelector('#flashcard-el');
      cardEl?.addEventListener('click', (e) => {
        if (e.target.closest('#fc-pronounce')) return;
        fcFlipped = !fcFlipped;
        cardEl.classList.toggle('flipped', fcFlipped);
      });
      cardEl?.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
          e.preventDefault();
          fcFlipped = !fcFlipped;
          cardEl.classList.toggle('flipped', fcFlipped);
        }
      });
      container.querySelector('#fc-pronounce')?.addEventListener('click', (e) => {
        e.stopPropagation();
        speakText(currentCard.word);
      });
      container.querySelector('#fc-prev')?.addEventListener('click', () => {
        fcIndex = (fcIndex - 1 + fcQueue.length) % fcQueue.length;
        fcFlipped = false;
        draw();
      });
      container.querySelector('#fc-next')?.addEventListener('click', () => {
        fcIndex = (fcIndex + 1) % fcQueue.length;
        fcFlipped = false;
        draw();
      });
      container.querySelector('#fc-know')?.addEventListener('click', () => {
        recordCardOutcome(currentCard.id, 'mastered');
        showToast(`"${currentCard.word}" marked mastered!`, 'success');
        fcIndex = (fcIndex + 1) % fcQueue.length;
        fcFlipped = false;
        draw();
      });
      container.querySelector('#fc-revise')?.addEventListener('click', () => {
        recordCardOutcome(currentCard.id, 'revision');
        showToast(`"${currentCard.word}" queued for frequent SRS revision.`, 'warning');
        fcIndex = (fcIndex + 1) % fcQueue.length;
        fcFlipped = false;
        draw();
      });
      container.querySelector('#fc-shuffle')?.addEventListener('click', () => {
        buildSrsQueue(true);
        draw();
      });
      container.querySelector('#fc-reset-srs')?.addEventListener('click', () => {
        buildSrsQueue(false);
        draw();
      });
    } else if (activeTab === 'collections') {
      container.querySelector('#new-col-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = container.querySelector('#new-col-name').value.trim();
        if (!name) return;
        store.update((s) => {
          if (!s.vocabulary.collections.includes(name)) s.vocabulary.collections.push(name);
        });
        showToast(`Collection "${name}" created.`, 'success');
        draw();
      });
      container.querySelectorAll('[data-open-col]').forEach((btn) => {
        btn.addEventListener('click', () => {
          collectionFilter = btn.getAttribute('data-open-col');
          activeTab = 'browse';
          draw();
        });
      });
    }
  }

  draw();
}
