// IELTS Writing Academy: Task 1 Academic (SVG Charts), Task 1 GT Letters, Task 2 Essays & AI/Local Feedback
import { store } from './storage.js';
import { WRITING_PROMPTS, WRITING_CRITERIA } from '../data/writing-prompts.js';
import {
  escapeHtml,
  countWords,
  formatTimer,
  formatDate,
  debounce,
  showToast,
  todayKey
} from './utils.js';
import { iconSvg } from './icons.js';

function runLocalStructuralCheck(essayText, prompt) {
  const words = essayText.trim().split(/\s+/).filter(Boolean);
  const wc = words.length;
  const paragraphs = essayText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const sentences = essayText.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  const uniqueWords = new Set(words.map((w) => w.toLowerCase().replace(/[^a-z]/g, '')).filter(Boolean));
  const lexicalDiversity = wc > 0 ? Math.round((uniqueWords.size / wc) * 100) : 0;
  const avgSentenceLen = sentences.length > 0 ? Math.round(wc / sentences.length) : 0;

  const cohesiveMarkers = ['however', 'moreover', 'furthermore', 'consequently', 'although', 'whereas', 'despite', 'therefore', 'overall', 'in contrast', 'for instance'];
  const foundMarkers = cohesiveMarkers.filter((m) => new RegExp(`\\b${m}\\b`, 'i').test(essayText));

  const notes = [];
  if (wc < prompt.minWords) {
    notes.push(`Under target length (${wc} / ${prompt.minWords} words). Expand supporting details or comparisons to avoid Task Response penalties.`);
  } else {
    notes.push(`Word count meets recommended target (${wc} / ${prompt.minWords}+ words).`);
  }
  if (paragraphs.length < 3) {
    notes.push(`Only ${paragraphs.length} paragraph(s) detected. Aim for 4 clear paragraphs (Intro, Overview/Body 1, Body 2, Conclusion where applicable).`);
  } else {
    notes.push(`Good paragraphing structure (${paragraphs.length} paragraphs detected).`);
  }
  if (avgSentenceLen < 11) {
    notes.push(`Short average sentence length (${avgSentenceLen} words). Try combining related clauses using relative clauses or subordinators.`);
  } else if (avgSentenceLen > 28) {
    notes.push(`Very long average sentence length (${avgSentenceLen} words). Split overly dense sentences to prevent punctuation slips.`);
  } else {
    notes.push(`Balanced average sentence length (${avgSentenceLen} words across ${sentences.length} sentences).`);
  }
  notes.push(`Lexical variety (unique word ratio): ${lexicalDiversity}%. Cohesive markers spotted: ${foundMarkers.length ? foundMarkers.join(', ') : 'none detected yet'}.`);

  return { wc, paragraphs: paragraphs.length, sentences: sentences.length, lexicalDiversity, notes };
}

export function renderWriting(container, params) {
  let isMounted = true;
  let moduleFilter = 'Writing Task 2'; // 'Writing Task 1 – Academic' | 'Writing Task 1 – General Training' | 'Writing Task 2' | 'history'
  let activePrompt = null;
  let focusMode = false;
  let timerSeconds = 2400;
  let timerRunning = false;
  let timerId = null;
  let aiResult = null;
  let localCheck = null;
  let evaluating = false;

  const reqPromptId = params?.get('prompt');
  if (reqPromptId) {
    const found = WRITING_PROMPTS.find((p) => p.id === reqPromptId);
    if (found) {
      activePrompt = found;
      moduleFilter = found.module;
      timerSeconds = found.recommendedMinutes * 60;
    }
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    timerRunning = false;
  }

  function startTimer() {
    if (timerRunning) return;
    timerRunning = true;
    timerId = setInterval(() => {
      if (!timerRunning) return;
      timerSeconds = Math.max(0, timerSeconds - 1);
      const tEl = container.querySelector('#w-timer-val');
      if (tEl) tEl.textContent = formatTimer(timerSeconds);
      if (timerSeconds === 0) {
        stopTimer();
        showToast('Writing timer finished!', 'warning');
      }
    }, 1000);
  }

  function openWorkspace(prompt) {
    stopTimer();
    activePrompt = prompt;
    timerSeconds = prompt.recommendedMinutes * 60;
    aiResult = null;
    localCheck = null;
    draw();
  }

  const saveDraftDebounced = debounce((promptId, text) => {
    store.update((s) => {
      s.writing.draftsByPrompt[promptId] = {
        text,
        updatedAt: new Date().toISOString()
      };
    }, { notify: false });
    const statusEl = container.querySelector('#w-draft-status');
    if (statusEl) statusEl.textContent = `Auto-saved at ${new Date().toLocaleTimeString()}`;
  }, 450);

  async function requestEvaluation(essayText) {
    if (countWords(essayText) < 20) {
      showToast('Write at least 20 words before evaluating.', 'warning');
      return;
    }
    evaluating = true;
    localCheck = runLocalStructuralCheck(essayText, activePrompt);
    aiResult = null;
    draw();

    try {
      const res = await fetch('/api/evaluate-writing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moduleName: activePrompt.module,
          promptTitle: activePrompt.title,
          promptText: activePrompt.prompt,
          essayText
        })
      });
      const data = await res.json();
      if (data.status === 'ok') {
        aiResult = { mode: 'ai', ...data };
      } else if (data.status === 'unconfigured') {
        aiResult = { mode: 'unconfigured', message: data.message };
      } else {
        aiResult = { mode: 'error', message: data.error || 'Evaluation request failed.' };
      }
    } catch (err) {
      aiResult = {
        mode: 'error',
        message: `Could not reach AI evaluation endpoint (${err.message}). Local structural self-check is shown below.`
      };
    } finally {
      evaluating = false;
      if (isMounted) draw();
    }
  }

  function submitEssayToHistory(essayText) {
    const wc = countWords(essayText);
    if (wc < 20) {
      showToast('Please write at least 20 words before submitting.', 'warning');
      return;
    }
    const submission = {
      id: `ws-${Date.now()}`,
      promptId: activePrompt.id,
      module: activePrompt.module,
      subtype: activePrompt.subtype,
      title: activePrompt.title,
      essayText,
      wordCount: wc,
      aiFeedback: aiResult?.mode === 'ai' ? aiResult.feedback : null,
      submittedAt: new Date().toISOString()
    };
    store.update((s) => {
      s.writing.submissions.unshift(submission);
      if (activePrompt.module === 'Writing Task 2') {
        const t = todayKey();
        if (!s.dailyTasks[t]) s.dailyTasks[t] = {};
        s.dailyTasks[t].writingEssay = true;
      }
    });
    store.touchStreak();
    store.recordStudyMinutes(15);
    showToast('Writing submission saved to history!', 'success');
  }

  function renderFeedbackPanel() {
    if (evaluating) {
      return `<div class="card mt-4"><div class="flex items-center gap-3"><div class="spinner"></div><span>Analyzing your essay against the four IELTS Writing criteria...</span></div></div>`;
    }
    if (!aiResult && !localCheck) return '';

    let aiHtml = '';
    if (aiResult?.mode === 'ai' && aiResult.feedback) {
      const fb = aiResult.feedback;
      aiHtml = `
        <div class="card mt-4" style="border-color:var(--color-accent)">
          <div class="flex flex-wrap justify-between items-center gap-2 mb-3">
            <h3 class="section-title">${iconSvg('sparkles', 18)} AI Writing Evaluation</h3>
            <span class="badge badge-warning">Unofficial Practice Feedback</span>
          </div>
          <p class="text-xs text-muted mb-3">${escapeHtml(aiResult.disclaimer)}</p>
          <div class="grid grid-4 mb-4">
            <div class="card-muted"><div class="text-xs text-muted">Task Response</div><div class="font-bold" style="font-size:1.3rem">${escapeHtml(fb.taskResponseBand)}</div></div>
            <div class="card-muted"><div class="text-xs text-muted">Coherence &amp; Cohesion</div><div class="font-bold" style="font-size:1.3rem">${escapeHtml(fb.coherenceCohesionBand)}</div></div>
            <div class="card-muted"><div class="text-xs text-muted">Lexical Resource</div><div class="font-bold" style="font-size:1.3rem">${escapeHtml(fb.lexicalResourceBand)}</div></div>
            <div class="card-muted"><div class="text-xs text-muted">Grammar &amp; Accuracy</div><div class="font-bold" style="font-size:1.3rem">${escapeHtml(fb.grammaticalRangeBand)}</div></div>
          </div>
          <div class="alert alert-info mb-3"><strong>Overall Estimated Band: ${escapeHtml(fb.overallEstimatedBand)}</strong> — ${escapeHtml(fb.coherenceFeedback || '')}</div>
          ${
            fb.grammarCorrections?.length
              ? `<h4 class="font-bold text-sm mb-2">Grammar Corrections</h4>
                 <div class="mb-3" style="display:flex;flex-direction:column;gap:8px">
                   ${fb.grammarCorrections.map((c) => `<div class="card-muted text-sm"><span style="color:var(--color-danger)">${escapeHtml(c.original)}</span> → <strong style="color:var(--color-success)">${escapeHtml(c.corrected)}</strong> <span class="text-xs text-muted">(${escapeHtml(c.reason)})</span></div>`).join('')}
                 </div>`
              : ''
          }
          ${
            fb.vocabularySuggestions?.length
              ? `<h4 class="font-bold text-sm mb-2">Vocabulary Upgrades</h4>
                 <div class="mb-3" style="display:flex;flex-direction:column;gap:8px">
                   ${fb.vocabularySuggestions.map((v) => `<div class="card-muted text-sm"><strong>${escapeHtml(v.original)}</strong> → <span class="badge badge-accent">${escapeHtml(v.upgrade)}</span> <span class="text-xs text-muted">${escapeHtml(v.context || '')}</span></div>`).join('')}
                 </div>`
              : ''
          }
          ${
            fb.exampleImprovedSentences?.length
              ? `<h4 class="font-bold text-sm mb-2">Example Improved Sentences</h4>
                 <ul style="padding-left:18px" class="text-sm mb-3">${fb.exampleImprovedSentences.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`
              : ''
          }
          ${
            fb.suggestions?.length
              ? `<h4 class="font-bold text-sm mb-2">Key Action Steps</h4>
                 <ul style="padding-left:18px" class="text-sm">${fb.suggestions.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`
              : ''
          }
        </div>
      `;
    } else if (aiResult) {
      aiHtml = `
        <div class="alert alert-warning mt-4">
          <div>
            <strong>AI Evaluation Unavailable (${aiResult.mode === 'unconfigured' ? 'API Key Not Configured' : 'Notice'})</strong>
            <p class="text-sm mt-1">${escapeHtml(aiResult.message)}</p>
          </div>
        </div>
      `;
    }

    const localHtml = localCheck
      ? `
      <div class="card mt-3">
        <div class="flex justify-between items-center mb-2">
          <h3 class="section-title">${iconSvg('file-text', 17)} Local Structural &amp; Lexical Check (Non-AI)</h3>
          <span class="badge">Self-Check</span>
        </div>
        <ul style="padding-left:18px;margin:0;display:flex;flex-direction:column;gap:6px" class="text-sm text-secondary">
          ${localCheck.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}
        </ul>
      </div>
    `
      : '';

    return aiHtml + localHtml;
  }

  function draw() {
    const st = store.getState();

    if (activePrompt) {
      const savedDraft = st.writing.draftsByPrompt?.[activePrompt.id]?.text || '';
      const wc = countWords(savedDraft);
      const targetMet = wc >= activePrompt.minWords;

      container.innerHTML = `
        <div class="exam-topbar">
          <div>
            <button id="w-back-btn" type="button" class="btn btn-sm btn-outline mb-1">${iconSvg('chevron-left', 14)} All Writing Prompts</button>
            <div class="font-bold">${escapeHtml(activePrompt.title)}</div>
            <div class="text-xs text-muted">${escapeHtml(activePrompt.module)} • ${escapeHtml(activePrompt.subtype)} • Target ${activePrompt.minWords}+ words</div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="timer-pill">${iconSvg('clock', 15)} <span id="w-timer-val">${formatTimer(timerSeconds)}</span></span>
            <button id="w-timer-toggle" type="button" class="btn btn-sm btn-outline">${timerRunning ? 'Pause' : 'Start Timer'}</button>
            <button id="w-timer-reset" type="button" class="btn btn-sm btn-outline">Reset</button>
            <button id="w-focus-btn" type="button" class="btn btn-sm btn-outline">${focusMode ? 'Show Prompt' : 'Focus Mode'}</button>
          </div>
        </div>

        <div class="${focusMode ? '' : 'writing-workspace-grid'}">
          ${
            focusMode
              ? ''
              : `
            <div style="display:flex;flex-direction:column;gap:16px">
              <div class="card">
                <span class="badge badge-primary mb-2">${escapeHtml(activePrompt.subtype)}</span>
                <h2 style="font-size:1.08rem;font-weight:700" class="mb-2">Task Prompt</h2>
                <p class="text-sm" style="white-space:pre-line">${escapeHtml(activePrompt.prompt)}</p>
                ${activePrompt.visualSvg ? `<div class="mt-3">${activePrompt.visualSvg}</div>` : ''}
                ${activePrompt.visualHtml ? `<div class="mt-3">${activePrompt.visualHtml}</div>` : ''}
              </div>

              <div class="card">
                <h3 class="font-bold text-sm mb-2">${iconSvg('award', 15)} 4 IELTS Assessment Criteria</h3>
                <div style="display:flex;flex-direction:column;gap:8px">
                  ${WRITING_CRITERIA.map(
                    (c) => `
                    <div class="card-muted" style="padding:10px 12px">
                      <div class="flex justify-between text-xs font-bold mb-1">
                        <span>${escapeHtml(c.name)}</span>
                        <span style="color:var(--color-secondary)">${c.weight}</span>
                      </div>
                      <p class="text-xs text-muted" style="margin:0">${escapeHtml(c.desc)}</p>
                    </div>
                  `
                  ).join('')}
                </div>
              </div>
            </div>
          `
          }

          <div>
            <div class="card">
              <div class="flex flex-wrap justify-between items-center gap-2 mb-2">
                <div class="flex items-center gap-2">
                  <span id="w-word-badge" class="badge ${targetMet ? 'badge-success' : 'badge-warning'}">${wc} / ${activePrompt.minWords}+ words</span>
                  <span id="w-draft-status" class="text-xs text-muted">${st.writing.draftsByPrompt?.[activePrompt.id]?.updatedAt ? 'Draft saved' : 'Auto-save ready'}</span>
                </div>
              </div>

              <textarea id="w-editor" class="writing-editor-box" placeholder="Begin drafting your response here. Your draft auto-saves continuously...">${escapeHtml(savedDraft)}</textarea>

              <div class="flex flex-wrap justify-between items-center gap-2 mt-3">
                <div class="flex flex-wrap gap-2">
                  <button id="w-save-btn" type="button" class="btn btn-outline">${iconSvg('check', 15)} Save Draft</button>
                  <button id="w-local-btn" type="button" class="btn btn-outline">${iconSvg('sliders', 15)} Structure Check</button>
                </div>
                <div class="flex flex-wrap gap-2">
                  <button id="w-ai-btn" type="button" class="btn btn-accent">${iconSvg('sparkles', 15)} Request AI Feedback</button>
                  <button id="w-submit-btn" type="button" class="btn btn-primary">${iconSvg('send', 15)} Save to History</button>
                </div>
              </div>
            </div>
            ${renderFeedbackPanel()}
          </div>
        </div>
      `;

      const editor = container.querySelector('#w-editor');
      editor.addEventListener('input', () => {
        const curText = editor.value;
        const curWc = countWords(curText);
        const badge = container.querySelector('#w-word-badge');
        if (badge) {
          badge.textContent = `${curWc} / ${activePrompt.minWords}+ words`;
          badge.className = `badge ${curWc >= activePrompt.minWords ? 'badge-success' : 'badge-warning'}`;
        }
        saveDraftDebounced(activePrompt.id, curText);
      });

      container.querySelector('#w-back-btn').addEventListener('click', () => {
        stopTimer();
        activePrompt = null;
        draw();
      });
      container.querySelector('#w-timer-toggle').addEventListener('click', () => {
        if (timerRunning) stopTimer();
        else startTimer();
        draw();
      });
      container.querySelector('#w-timer-reset').addEventListener('click', () => {
        stopTimer();
        timerSeconds = activePrompt.recommendedMinutes * 60;
        draw();
      });
      container.querySelector('#w-focus-btn').addEventListener('click', () => {
        focusMode = !focusMode;
        draw();
      });
      container.querySelector('#w-save-btn').addEventListener('click', () => {
        store.update((s) => {
          s.writing.draftsByPrompt[activePrompt.id] = {
            text: editor.value,
            updatedAt: new Date().toISOString()
          };
        });
        showToast('Draft saved locally.', 'success');
      });
      container.querySelector('#w-local-btn').addEventListener('click', () => {
        localCheck = runLocalStructuralCheck(editor.value, activePrompt);
        draw();
      });
      container.querySelector('#w-ai-btn').addEventListener('click', () => {
        requestEvaluation(editor.value);
      });
      container.querySelector('#w-submit-btn').addEventListener('click', () => {
        submitEssayToHistory(editor.value);
        draw();
      });

      return;
    }

    const modules = [
      'Writing Task 1 – Academic',
      'Writing Task 1 – General Training',
      'Writing Task 2',
      'history'
    ];
    const filteredPrompts = WRITING_PROMPTS.filter((p) => p.module === moduleFilter);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">IELTS Writing Academy</h1>
          <p class="page-subtitle">Practice Academic charts, maps &amp; processes, General Training letters, and Task 2 essays with auto-save and feedback.</p>
        </div>
      </div>

      <div class="tabs mb-4">
        ${modules
          .map(
            (m) => `<button type="button" class="tab-btn ${moduleFilter === m ? 'active' : ''}" data-wtab="${escapeHtml(m)}">${m === 'history' ? `Writing History (${st.writing.submissions.length})` : escapeHtml(m)}</button>`
          )
          .join('')}
      </div>

      ${
        moduleFilter === 'history'
          ? `
        <div class="card">
          <h2 class="section-title mb-3">Previous Writing Submissions</h2>
          ${
            st.writing.submissions.length === 0
              ? '<div class="empty-state"><p>No essays submitted yet. Select a prompt and save your response to build your portfolio.</p></div>'
              : `<div style="display:flex;flex-direction:column;gap:12px">
                  ${st.writing.submissions
                    .map(
                      (sub) => `
                    <div class="card-muted">
                      <div class="flex flex-wrap justify-between items-center gap-2 mb-2">
                        <div>
                          <span class="badge badge-primary">${escapeHtml(sub.module)}</span>
                          <strong style="margin-left:8px">${escapeHtml(sub.title)}</strong>
                        </div>
                        <div class="flex items-center gap-2">
                          <span class="badge">${sub.wordCount} words</span>
                          ${sub.aiFeedback?.overallEstimatedBand ? `<span class="badge badge-accent">AI Est. ${escapeHtml(sub.aiFeedback.overallEstimatedBand)}</span>` : ''}
                          <span class="text-xs text-muted">${escapeHtml(formatDate(sub.submittedAt))}</span>
                        </div>
                      </div>
                      <p class="text-sm text-secondary" style="white-space:pre-line">${escapeHtml(sub.essayText.slice(0, 340))}${sub.essayText.length > 340 ? '...' : ''}</p>
                      <button type="button" class="btn btn-sm btn-outline mt-2" data-reopen-sub="${sub.id}">Load into Editor</button>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
          }
        </div>
      `
          : `
        <div class="grid grid-auto-lg">
          ${filteredPrompts
            .map((p) => {
              const draftWords = countWords(st.writing.draftsByPrompt?.[p.id]?.text || '');
              return `
              <div class="card card-interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
                <div>
                  <div class="flex justify-between items-center mb-2">
                    <span class="badge badge-primary">${escapeHtml(p.subtype)}</span>
                    ${draftWords > 0 ? `<span class="badge badge-accent">Draft: ${draftWords} words</span>` : `<span class="badge">${p.recommendedMinutes} mins</span>`}
                  </div>
                  <h3 style="font-size:1.06rem;font-weight:700" class="mb-2">${escapeHtml(p.title)}</h3>
                  <p class="text-sm text-secondary">${escapeHtml(p.prompt.slice(0, 175))}${p.prompt.length > 175 ? '...' : ''}</p>
                </div>
                <div class="flex justify-between items-center pt-2" style="border-top:1px solid var(--border-color);padding-top:10px">
                  <span class="text-xs text-muted">Min ${p.minWords} words</span>
                  <button type="button" class="btn btn-sm btn-primary" data-open-prompt="${p.id}">Open Workspace</button>
                </div>
              </div>
            `;
            })
            .join('')}
        </div>
      `
      }
    `;

    container.querySelectorAll('[data-wtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        moduleFilter = btn.getAttribute('data-wtab');
        draw();
      });
    });
    container.querySelectorAll('[data-open-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = WRITING_PROMPTS.find((x) => x.id === btn.getAttribute('data-open-prompt'));
        if (p) openWorkspace(p);
      });
    });
    container.querySelectorAll('[data-reopen-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sub = st.writing.submissions.find((s) => s.id === btn.getAttribute('data-reopen-sub'));
        const p = WRITING_PROMPTS.find((x) => x.id === sub?.promptId);
        if (p && sub) {
          store.update((s) => {
            s.writing.draftsByPrompt[p.id] = { text: sub.essayText, updatedAt: new Date().toISOString() };
          });
          openWorkspace(p);
        }
      });
    });
  }

  draw();
  return () => {
    isMounted = false;
    stopTimer();
  };
}
