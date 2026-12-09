// IELTS Reading Academy: Academic & General Training Split-Screen Exam Interface
import { store } from './storage.js';
import { READING_PASSAGES } from '../data/reading-tests.js';
import {
  escapeHtml,
  formatTimer,
  formatDate,
  convertRawScoreToBand,
  isAnswerCorrect,
  showToast,
  todayKey
} from './utils.js';
import { iconSvg } from './icons.js';

const TYPE_LABELS = {
  multiple_choice: 'Multiple Choice',
  tfng: 'True / False / Not Given',
  ynng: 'Yes / No / Not Given',
  matching_headings: 'Matching Headings',
  matching_information: 'Matching Information',
  matching_features: 'Matching Features',
  sentence_completion: 'Sentence Completion',
  summary_completion: 'Summary Completion',
  note_completion: 'Note Completion',
  table_completion: 'Table Completion',
  flowchart_completion: 'Flowchart Completion',
  short_answer: 'Short Answer'
};

function flattenQuestions(passage) {
  const flat = [];
  for (const grp of passage.groups) {
    for (const q of grp.questions) {
      flat.push({ ...q, type: grp.type, groupTitle: grp.title });
    }
  }
  return flat;
}

export function renderReading(container, params) {
  let trackFilter = 'All'; // 'All' | 'Academic Reading' | 'General Training Reading'
  let viewMode = 'library'; // 'library' | 'exam' | 'results' | 'history'
  let activePassage = null;
  let answers = {};
  let flagged = new Set();
  let currentQIdx = 0;
  let remainingSeconds = 1200;
  let timerPaused = false;
  let timerId = null;
  let lastResult = null;

  const requestedId = params?.get('passage');
  if (requestedId) {
    const found = READING_PASSAGES.find((p) => p.id === requestedId);
    if (found) startPassage(found, false);
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startPassage(passage, renderNow = true) {
    stopTimer();
    activePassage = passage;
    answers = {};
    flagged = new Set();
    currentQIdx = 0;
    remainingSeconds = (passage.recommendedMinutes || 20) * 60;
    timerPaused = false;
    viewMode = 'exam';
    timerId = setInterval(() => {
      if (timerPaused || viewMode !== 'exam') return;
      remainingSeconds -= 1;
      const tEl = container.querySelector('#read-timer-text');
      const pill = container.querySelector('#read-timer-pill');
      if (tEl) tEl.textContent = formatTimer(Math.max(0, remainingSeconds));
      if (pill && remainingSeconds <= 180) pill.classList.add('warning');
      if (remainingSeconds <= 0) {
        stopTimer();
        showToast('Time expired! Submitting your reading responses automatically.', 'warning');
        submitTest();
      }
    }, 1000);
    if (renderNow) draw();
  }

  function submitTest() {
    if (!activePassage) return;
    stopTimer();
    const flat = flattenQuestions(activePassage);
    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    const typeStats = {};
    const breakdown = [];

    for (const q of flat) {
      const userAns = (answers[q.id] || '').trim();
      const ok = userAns ? isAnswerCorrect(userAns, q.answer) : false;
      if (!userAns) unansweredCount += 1;
      else if (ok) correctCount += 1;
      else incorrectCount += 1;

      if (!typeStats[q.type]) typeStats[q.type] = { total: 0, correct: 0 };
      typeStats[q.type].total += 1;
      if (ok) typeStats[q.type].correct += 1;

      breakdown.push({
        ...q,
        userAnswer: userAns,
        expectedDisplay: Array.isArray(q.answer) ? q.answer[0] : q.answer,
        isCorrect: ok
      });
    }

    const weakTypes = Object.entries(typeStats)
      .filter(([, st]) => st.correct / st.total < 0.7)
      .map(([type, st]) => ({
        type,
        label: TYPE_LABELS[type] || type,
        score: `${st.correct}/${st.total}`
      }));

    const estimatedBand = convertRawScoreToBand(correctCount, flat.length, activePassage.track);
    const resultRecord = {
      id: `rd-${Date.now()}`,
      passageId: activePassage.id,
      title: activePassage.title,
      track: activePassage.track,
      correctCount,
      incorrectCount,
      unansweredCount,
      total: flat.length,
      estimatedBand,
      weakTypes,
      breakdown,
      completedAt: new Date().toISOString()
    };

    lastResult = resultRecord;
    viewMode = 'results';

    store.update((s) => {
      s.reading.history.unshift({
        id: resultRecord.id,
        passageId: resultRecord.passageId,
        title: resultRecord.title,
        track: resultRecord.track,
        correctCount,
        total: flat.length,
        estimatedBand,
        weakTypes,
        completedAt: resultRecord.completedAt
      });
      const t = todayKey();
      if (!s.dailyTasks[t]) s.dailyTasks[t] = {};
      s.dailyTasks[t].reading1 = true;
    });
    store.touchStreak();
    store.recordStudyMinutes(Math.max(5, Math.round(((activePassage.recommendedMinutes * 60) - remainingSeconds) / 60)));
    showToast(`Reading submitted: ${correctCount}/${flat.length} (Est. Band ${estimatedBand})`, 'success');
    draw();
  }

  function renderInlineTemplate(templateStr) {
    return escapeHtml(templateStr).replace(/\{\{([^}]+)\}\}/g, (_, qId) => {
      const val = answers[qId] || '';
      return `<input type="text" class="inline-blank-input" data-q-input="${escapeHtml(qId)}" value="${escapeHtml(val)}" placeholder="Type answer" aria-label="Answer for ${escapeHtml(qId)}" />`;
    });
  }

  function renderPassageWithHighlights(passage) {
    const highlights = store.getState().reading.highlightsByPassage?.[passage.id] || [];
    return passage.paragraphs
      .map((para) => {
        let safeText = escapeHtml(para.text);
        for (const h of highlights) {
          if (!h) continue;
          const esc = h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          safeText = safeText.replace(new RegExp(`(${esc})`, 'gi'), '<mark class="user-highlight">$1</mark>');
        }
        return `<p class="passage-paragraph"><span class="passage-para-label">${escapeHtml(para.label)}</span>${safeText}</p>`;
      })
      .join('');
  }

  function renderQuestionGroup(grp, flatQuestions) {
    const typeBadge = `<span class="badge badge-primary mb-2">${escapeHtml(TYPE_LABELS[grp.type] || grp.type)}</span>`;

    let bodyHtml = '';
    if (grp.type === 'summary_completion') {
      bodyHtml = `<div class="card-muted" style="line-height:1.95">${renderInlineTemplate(grp.template)}</div>`;
    } else if (grp.type === 'note_completion') {
      bodyHtml = `
        <ul style="padding-left:20px;line-height:1.95">
          ${grp.notes.map((n) => `<li>${renderInlineTemplate(n)}</li>`).join('')}
        </ul>
      `;
    } else if (grp.type === 'table_completion') {
      bodyHtml = `
        <div style="overflow-x:auto">
          <table class="exam-table">
            <thead><tr>${grp.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>
            <tbody>
              ${grp.rows.map((row) => `<tr>${row.map((cell) => `<td>${renderInlineTemplate(cell)}</td>`).join('')}</tr>`).join('')}
            </tbody>
          </table>
        </div>
      `;
    } else if (grp.type === 'flowchart_completion') {
      bodyHtml = `
        <div class="flowchart-container">
          ${grp.steps
            .map(
              (st, idx) => `
            <div class="flowchart-box">${renderInlineTemplate(st)}</div>
            ${idx < grp.steps.length - 1 ? '<div class="flowchart-arrow">↓</div>' : ''}
          `
            )
            .join('')}
        </div>
      `;
    } else {
      bodyHtml = grp.questions
        .map((q) => {
          const qIndex = flatQuestions.findIndex((x) => x.id === q.id);
          const isCurrent = qIndex === currentQIdx;
          const isFlagged = flagged.has(q.id);
          const curVal = answers[q.id] || '';
          const opts = q.options || grp.options || [];

          let controlHtml = '';
          if (grp.type === 'sentence_completion' || grp.type === 'short_answer') {
            controlHtml = `<input type="text" class="input mt-2" data-q-input="${escapeHtml(q.id)}" value="${escapeHtml(curVal)}" placeholder="Type your answer..." />`;
          } else if (grp.type === 'matching_headings' || grp.type === 'matching_information' || grp.type === 'matching_features') {
            controlHtml = `
              <select class="select mt-2" data-q-select="${escapeHtml(q.id)}">
                <option value="">— Select answer —</option>
                ${opts.map((opt) => `<option value="${escapeHtml(opt)}" ${curVal === opt ? 'selected' : ''}>${escapeHtml(opt)}</option>`).join('')}
              </select>
            `;
          } else {
            controlHtml = opts
              .map(
                (opt) => `
              <label class="option-label">
                <input type="radio" name="q_${escapeHtml(q.id)}" value="${escapeHtml(opt)}" data-q-radio="${escapeHtml(q.id)}" ${curVal === opt ? 'checked' : ''} />
                <span class="text-sm">${escapeHtml(opt)}</span>
              </label>
            `
              )
              .join('');
          }

          return `
            <div id="q-card-${escapeHtml(q.id)}" class="question-card ${isCurrent ? 'active-q' : ''}">
              <div class="flex justify-between items-start gap-2">
                <div class="text-sm font-semibold">${escapeHtml(q.prompt)}</div>
                <button type="button" class="btn btn-sm ${isFlagged ? 'btn-navy' : 'btn-ghost'}" data-flag-q="${escapeHtml(q.id)}" title="Flag for review">
                  ${iconSvg('flag', 14)} ${isFlagged ? 'Flagged' : ''}
                </button>
              </div>
              ${controlHtml}
            </div>
          `;
        })
        .join('');
    }

    return `
      <div class="mb-4" style="margin-bottom:22px">
        ${typeBadge}
        <h3 style="font-size:1rem;font-weight:700" class="mb-1">${escapeHtml(grp.title)}</h3>
        <p class="text-xs text-muted mb-3">${escapeHtml(grp.instruction)}</p>
        ${bodyHtml}
      </div>
    `;
  }

  function draw() {
    const st = store.getState();

    if (viewMode === 'exam' && activePassage) {
      const flat = flattenQuestions(activePassage);
      const highlights = st.reading.highlightsByPassage?.[activePassage.id] || [];

      container.innerHTML = `
        <div class="exam-topbar">
          <div>
            <button id="read-exit-btn" type="button" class="btn btn-sm btn-outline mb-1">${iconSvg('chevron-left', 14)} All Passages</button>
            <div class="font-bold">${escapeHtml(activePassage.title)}</div>
            <div class="text-xs text-muted">${escapeHtml(activePassage.track)} • ${flat.length} Questions</div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span id="read-timer-pill" class="timer-pill ${remainingSeconds <= 180 ? 'warning' : ''}">
              ${iconSvg('clock', 15)} <span id="read-timer-text">${formatTimer(remainingSeconds)}</span>
            </span>
            <button id="read-pause-btn" type="button" class="btn btn-sm btn-outline">${timerPaused ? 'Resume' : 'Pause'}</button>
            <button id="read-submit-btn" type="button" class="btn btn-sm btn-primary">${iconSvg('check-circle', 15)} Submit Test</button>
          </div>
        </div>

        <div class="split-exam-grid">
          <section class="exam-pane" aria-label="Reading Passage">
            <div class="flex flex-wrap justify-between items-center gap-2 mb-3 pb-2" style="border-bottom:1px solid var(--border-color);padding-bottom:10px">
              <span class="badge">${escapeHtml(activePassage.track)}</span>
              <div class="flex flex-wrap gap-2">
                <button id="read-hl-btn" type="button" class="btn btn-sm btn-outline">${iconSvg('highlighter', 14)} Highlight Selected Text</button>
                ${highlights.length ? `<button id="read-hl-clear" type="button" class="btn btn-sm btn-ghost">Clear (${highlights.length})</button>` : ''}
              </div>
            </div>
            <h2 style="font-size:1.3rem;font-weight:800" class="mb-1">${escapeHtml(activePassage.title)}</h2>
            <p class="text-sm text-muted mb-4">${escapeHtml(activePassage.subtitle)}</p>
            <div id="passage-body-text">
              ${renderPassageWithHighlights(activePassage)}
            </div>
          </section>

          <section class="exam-pane" aria-label="Questions Pane">
            <div class="question-palette">
              ${flat
                .map((q, idx) => {
                  const answered = Boolean((answers[q.id] || '').trim());
                  const isFl = flagged.has(q.id);
                  return `<button type="button" class="q-nav-pill ${answered ? 'answered' : ''} ${isFl ? 'flagged' : ''} ${idx === currentQIdx ? 'current' : ''}" data-q-jump="${idx}">${idx + 1}</button>`;
                })
                .join('')}
            </div>

            ${activePassage.groups.map((grp) => renderQuestionGroup(grp, flat)).join('')}

            <div class="flex justify-between items-center gap-2 pt-3" style="border-top:1px solid var(--border-color);padding-top:14px">
              <div class="flex gap-2">
                <button id="q-prev-btn" type="button" class="btn btn-sm btn-outline" ${currentQIdx === 0 ? 'disabled' : ''}>${iconSvg('chevron-left', 15)} Previous</button>
                <button id="q-next-btn" type="button" class="btn btn-sm btn-outline" ${currentQIdx >= flat.length - 1 ? 'disabled' : ''}>Next ${iconSvg('chevron-right', 15)}</button>
              </div>
              <button id="read-submit-bottom" type="button" class="btn btn-primary">${iconSvg('check-circle', 16)} Finish &amp; Score</button>
            </div>
          </section>
        </div>
      `;

      container.querySelector('#read-exit-btn').addEventListener('click', () => {
        stopTimer();
        viewMode = 'library';
        draw();
      });
      container.querySelector('#read-pause-btn').addEventListener('click', () => {
        timerPaused = !timerPaused;
        draw();
      });
      container.querySelector('#read-submit-btn').addEventListener('click', submitTest);
      container.querySelector('#read-submit-bottom').addEventListener('click', submitTest);

      container.querySelector('#read-hl-btn').addEventListener('click', () => {
        const sel = window.getSelection()?.toString().trim();
        if (!sel || sel.length < 2 || sel.length > 140) {
          return showToast('Select a phrase (2–140 chars) inside the passage first.', 'warning');
        }
        store.update((s) => {
          if (!s.reading.highlightsByPassage[activePassage.id]) s.reading.highlightsByPassage[activePassage.id] = [];
          if (!s.reading.highlightsByPassage[activePassage.id].includes(sel)) {
            s.reading.highlightsByPassage[activePassage.id].push(sel);
          }
        });
        draw();
      });

      container.querySelector('#read-hl-clear')?.addEventListener('click', () => {
        store.update((s) => {
          s.reading.highlightsByPassage[activePassage.id] = [];
        });
        draw();
      });

      container.querySelectorAll('[data-q-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentQIdx = Number(btn.getAttribute('data-q-jump'));
          const q = flat[currentQIdx];
          draw();
          const target = container.querySelector(`#q-card-${q.id}`) || container.querySelector(`[data-q-input="${q.id}"]`);
          target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      });

      container.querySelector('#q-prev-btn').addEventListener('click', () => {
        currentQIdx = Math.max(0, currentQIdx - 1);
        draw();
      });
      container.querySelector('#q-next-btn').addEventListener('click', () => {
        currentQIdx = Math.min(flat.length - 1, currentQIdx + 1);
        draw();
      });

      container.querySelectorAll('[data-flag-q]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const qId = btn.getAttribute('data-flag-q');
          if (flagged.has(qId)) flagged.delete(qId);
          else flagged.add(qId);
          draw();
        });
      });

      container.querySelectorAll('[data-q-radio]').forEach((input) => {
        input.addEventListener('change', (e) => {
          answers[e.target.getAttribute('data-q-radio')] = e.target.value;
          draw();
        });
      });
      container.querySelectorAll('[data-q-select]').forEach((sel) => {
        sel.addEventListener('change', (e) => {
          answers[e.target.getAttribute('data-q-select')] = e.target.value;
          draw();
        });
      });
      container.querySelectorAll('[data-q-input]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const id = e.target.getAttribute('data-q-input');
          answers[id] = e.target.value;
          const idx = flat.findIndex((x) => x.id === id);
          const pill = container.querySelector(`[data-q-jump="${idx}"]`);
          if (pill) pill.classList.toggle('answered', Boolean(e.target.value.trim()));
        });
      });

      return;
    }

    if (viewMode === 'results' && lastResult) {
      container.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">Reading Practice Results</h1>
            <p class="page-subtitle">${escapeHtml(lastResult.title)} (${escapeHtml(lastResult.track)})</p>
          </div>
          <div class="flex gap-2">
            <button id="res-retry-btn" type="button" class="btn btn-outline">Retry Passage</button>
            <button id="res-back-btn" type="button" class="btn btn-primary">All Reading Passages</button>
          </div>
        </div>

        <div class="alert alert-info mb-4">
          <div>
            <strong>Unofficial Practice Estimate:</strong> Estimated Band <strong>${lastResult.estimatedBand.toFixed(1)}</strong> is calculated by scaling your raw score (${lastResult.correctCount}/${lastResult.total}) to the 40-question ${escapeHtml(lastResult.track)} conversion curve. It is not an official IELTS test score.
          </div>
        </div>

        <section class="grid grid-4 mb-4">
          <div class="card stat-card"><span class="stat-label">Estimated Band</span><div class="stat-value" style="color:var(--color-secondary)">${lastResult.estimatedBand.toFixed(1)}</div></div>
          <div class="card stat-card"><span class="stat-label">Correct Answers</span><div class="stat-value" style="color:var(--color-success)">${lastResult.correctCount} / ${lastResult.total}</div></div>
          <div class="card stat-card"><span class="stat-label">Incorrect</span><div class="stat-value" style="color:var(--color-danger)">${lastResult.incorrectCount}</div></div>
          <div class="card stat-card"><span class="stat-label">Unanswered</span><div class="stat-value">${lastResult.unansweredCount}</div></div>
        </section>

        ${
          lastResult.weakTypes.length
            ? `
          <div class="card mb-4" style="border-color:var(--color-warning)">
            <h2 class="section-title mb-2">${iconSvg('alert-circle', 18)} Weak Question Types Identified</h2>
            <div class="flex flex-wrap gap-2">
              ${lastResult.weakTypes.map((wt) => `<span class="badge badge-warning">${escapeHtml(wt.label)} (${wt.score})</span>`).join('')}
            </div>
          </div>
        `
            : `<div class="alert alert-success mb-4"><div><strong>Strong Balanced Accuracy:</strong> You scored ≥70% across every question type in this passage.</div></div>`
        }

        <div class="card">
          <h2 class="section-title mb-3">Question-by-Question Answer Key &amp; Explanations</h2>
          <div style="display:flex;flex-direction:column;gap:12px">
            ${lastResult.breakdown
              .map(
                (item, idx) => `
              <div class="card-muted" style="border-left:4px solid ${item.isCorrect ? 'var(--color-success)' : 'var(--color-danger)'}">
                <div class="flex flex-wrap justify-between gap-2 mb-1">
                  <strong class="text-sm">Q${idx + 1} (${escapeHtml(TYPE_LABELS[item.type] || item.type)}): ${escapeHtml(item.prompt)}</strong>
                  <span class="badge ${item.isCorrect ? 'badge-success' : 'badge-danger'}">${item.isCorrect ? 'Correct' : item.userAnswer ? 'Incorrect' : 'Unanswered'}</span>
                </div>
                <div class="text-xs mb-1">
                  Your answer: <strong>${escapeHtml(item.userAnswer || '—')}</strong> •
                  Accepted key: <strong style="color:var(--color-success)">${escapeHtml(item.expectedDisplay)}</strong>
                </div>
                <div class="text-xs text-secondary">${escapeHtml(item.explanation)}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;

      container.querySelector('#res-retry-btn').addEventListener('click', () => startPassage(activePassage, true));
      container.querySelector('#res-back-btn').addEventListener('click', () => {
        viewMode = 'library';
        draw();
      });
      return;
    }

    const filteredPassages = READING_PASSAGES.filter(
      (p) => trackFilter === 'All' || p.track === trackFilter
    );

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">IELTS Reading Academy</h1>
          <p class="page-subtitle">Timed Academic &amp; General Training passages covering all 12 official IELTS Reading question formats.</p>
        </div>
        <div class="tabs">
          <button type="button" class="tab-btn ${viewMode === 'library' ? 'active' : ''}" data-rmode="library">Practice Passages (${READING_PASSAGES.length})</button>
          <button type="button" class="tab-btn ${viewMode === 'history' ? 'active' : ''}" data-rmode="history">Practice History (${st.reading.history.length})</button>
        </div>
      </div>

      ${
        viewMode === 'history'
          ? `
        <div class="card">
          <h2 class="section-title mb-3">Previous Reading Attempts</h2>
          ${
            st.reading.history.length === 0
              ? '<div class="empty-state"><p>No reading tests completed yet. Start any passage to track your band progress.</p></div>'
              : `
              <div style="overflow-x:auto">
                <table class="exam-table">
                  <thead><tr><th>Date</th><th>Passage</th><th>Track</th><th>Score</th><th>Est. Band</th><th>Weak Types</th></tr></thead>
                  <tbody>
                    ${st.reading.history
                      .map(
                        (h) => `
                      <tr>
                        <td>${escapeHtml(formatDate(h.completedAt))}</td>
                        <td><strong>${escapeHtml(h.title)}</strong></td>
                        <td><span class="badge">${escapeHtml(h.track)}</span></td>
                        <td>${h.correctCount} / ${h.total}</td>
                        <td><span class="badge badge-primary">Band ${Number(h.estimatedBand).toFixed(1)}</span></td>
                        <td>${(h.weakTypes || []).map((w) => escapeHtml(w.label)).join(', ') || 'None'}</td>
                      </tr>
                    `
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            `
          }
        </div>
      `
          : `
        <div class="chip-scroll mb-4">
          ${['All', 'Academic Reading', 'General Training Reading']
            .map((t) => `<button type="button" class="chip ${trackFilter === t ? 'active' : ''}" data-rtrack="${t}">${t}</button>`)
            .join('')}
        </div>

        <div class="grid grid-auto-lg">
          ${filteredPassages
            .map((p) => {
              const qCount = flattenQuestions(p).length;
              const types = [...new Set(p.groups.map((g) => TYPE_LABELS[g.type] || g.type))];
              return `
              <div class="card card-interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
                <div>
                  <div class="flex justify-between items-center gap-2 mb-2">
                    <span class="badge badge-primary">${escapeHtml(p.track)}</span>
                    <span class="badge">${escapeHtml(p.difficulty)}</span>
                  </div>
                  <h3 style="font-size:1.1rem;font-weight:700" class="mb-2">${escapeHtml(p.title)}</h3>
                  <p class="text-sm text-secondary mb-3">${escapeHtml(p.subtitle)}</p>
                  <div class="flex flex-wrap gap-1">
                    ${types.map((t) => `<span class="badge">${escapeHtml(t)}</span>`).join('')}
                  </div>
                </div>
                <div class="flex justify-between items-center pt-2" style="border-top:1px solid var(--border-color);padding-top:12px">
                  <span class="text-xs text-muted">${qCount} questions • ${p.recommendedMinutes} mins</span>
                  <button type="button" class="btn btn-sm btn-primary" data-start-passage="${p.id}">Start Practice</button>
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      `
      }
    `;

    container.querySelectorAll('[data-rmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        viewMode = btn.getAttribute('data-rmode');
        draw();
      });
    });
    container.querySelectorAll('[data-rtrack]').forEach((btn) => {
      btn.addEventListener('click', () => {
        trackFilter = btn.getAttribute('data-rtrack');
        draw();
      });
    });
    container.querySelectorAll('[data-start-passage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = READING_PASSAGES.find((x) => x.id === btn.getAttribute('data-start-passage'));
        if (p) startPassage(p, true);
      });
    });
  }

  draw();
  return () => stopTimer();
}
