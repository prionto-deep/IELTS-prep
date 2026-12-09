// IELTS Grammar Academy: 14 Core Lessons + 6 Scored Practice Quizzes
import { store } from './storage.js';
import { GRAMMAR_LESSONS, GRAMMAR_QUIZZES } from '../data/grammar-data.js';
import { escapeHtml, formatDate, showToast } from './utils.js';
import { iconSvg } from './icons.js';

export function renderGrammar(container, params) {
  let activeTab = params?.get('tab') === 'quizzes' ? 'quizzes' : 'lessons';
  let activeLessonId = params?.get('lesson') || null;
  let activeQuiz = null;
  let quizAnswers = {};
  let quizResult = null;
  let inlineExerciseChoices = {};

  function draw() {
    const st = store.getState();
    const completedSet = new Set(st.grammar.completedLessonIds || []);
    const favSet = new Set(st.grammar.favouriteLessonIds || []);

    if (activeLessonId) {
      const lesson = GRAMMAR_LESSONS.find((l) => l.id === activeLessonId) || GRAMMAR_LESSONS[0];
      const isDone = completedSet.has(lesson.id);
      const isFav = favSet.has(lesson.id);
      const picked = inlineExerciseChoices[lesson.id];

      container.innerHTML = `
        <div class="flex flex-wrap justify-between items-center gap-2 mb-4">
          <button id="gr-back-lessons" type="button" class="btn btn-sm btn-outline">${iconSvg('chevron-left', 15)} All 14 Grammar Lessons</button>
          <div class="flex gap-2">
            <button id="gr-fav-btn" type="button" class="btn btn-sm ${isFav ? 'btn-accent' : 'btn-outline'}">${iconSvg('bookmark', 14)} ${isFav ? 'Favourited' : 'Favourite Lesson'}</button>
            <button id="gr-done-btn" type="button" class="btn btn-sm ${isDone ? 'btn-primary' : 'btn-outline'}">${iconSvg('check-circle', 14)} ${isDone ? 'Completed ✓' : 'Mark Completed'}</button>
          </div>
        </div>

        <div class="card mb-4">
          <div class="flex flex-wrap items-center gap-2 mb-2">
            <span class="badge badge-primary">${escapeHtml(lesson.category)}</span>
            <span class="badge badge-accent">${escapeHtml(lesson.bandTarget)}</span>
          </div>
          <h1 class="page-title mb-2">${escapeHtml(lesson.title)}</h1>
          <p class="text-sm text-secondary mb-4">${escapeHtml(lesson.summary)}</p>

          <h2 class="section-title mb-2">Explanation &amp; IELTS Application</h2>
          <p class="text-sm mb-4" style="line-height:1.7">${escapeHtml(lesson.explanation)}</p>

          <h3 class="font-bold text-sm mb-2">High-Band Examples</h3>
          <div class="card-muted mb-4" style="display:flex;flex-direction:column;gap:8px">
            ${lesson.examples.map((ex) => `<div class="text-sm">• ${escapeHtml(ex)}</div>`).join('')}
          </div>

          <h3 class="font-bold text-sm mb-2">Common IELTS Mistakes to Avoid</h3>
          <div class="grid grid-2 mb-4">
            ${lesson.commonMistakes
              .map(
                (m) => `
              <div class="card-muted">
                <div class="text-xs font-bold mb-1" style="color:var(--color-danger)">Avoid:</div>
                <div class="text-sm mb-2">${escapeHtml(m.wrong)}</div>
                <div class="text-xs font-bold mb-1" style="color:var(--color-success)">Use Instead:</div>
                <div class="text-sm font-semibold">${escapeHtml(m.right)}</div>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="card-muted" style="border:1.5px solid var(--color-secondary)">
            <h3 class="font-bold text-sm mb-2">Quick Check Exercise</h3>
            <p class="text-sm font-semibold mb-3">${escapeHtml(lesson.exercise.prompt)}</p>
            <div class="grid grid-2" style="gap:8px">
              ${lesson.exercise.options
                .map((opt) => {
                  let style = '';
                  if (picked) {
                    if (opt === lesson.exercise.answer) style = 'border-color:var(--color-success);background:var(--color-success-soft)';
                    else if (opt === picked) style = 'border-color:var(--color-danger);background:var(--color-danger-soft)';
                  }
                  return `<button type="button" class="option-label" style="${style}" data-ex-opt="${escapeHtml(opt)}"><span class="text-sm">${escapeHtml(opt)}</span></button>`;
                })
                .join('')}
            </div>
            ${
              picked
                ? `<div class="alert ${picked === lesson.exercise.answer ? 'alert-success' : 'alert-warning'} mt-3 text-sm">
                    <div><strong>${picked === lesson.exercise.answer ? 'Correct!' : `Answer: ${escapeHtml(lesson.exercise.answer)}`}</strong> — ${escapeHtml(lesson.exercise.explanation)}</div>
                   </div>`
                : ''
            }
          </div>
        </div>
      `;

      container.querySelector('#gr-back-lessons').addEventListener('click', () => {
        activeLessonId = null;
        draw();
      });
      container.querySelector('#gr-fav-btn').addEventListener('click', () => {
        store.update((s) => {
          const arr = s.grammar.favouriteLessonIds;
          const idx = arr.indexOf(lesson.id);
          if (idx >= 0) arr.splice(idx, 1);
          else arr.push(lesson.id);
        });
        showToast(isFav ? 'Removed from favourites.' : 'Saved to Personal Library favourites!', 'success');
        draw();
      });
      container.querySelector('#gr-done-btn').addEventListener('click', () => {
        store.update((s) => {
          const arr = s.grammar.completedLessonIds;
          const idx = arr.indexOf(lesson.id);
          if (idx >= 0) arr.splice(idx, 1);
          else arr.push(lesson.id);
        });
        store.touchStreak();
        store.recordStudyMinutes(4);
        draw();
      });
      container.querySelectorAll('[data-ex-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          inlineExerciseChoices[lesson.id] = btn.getAttribute('data-ex-opt');
          draw();
        });
      });
      return;
    }

    if (activeQuiz) {
      container.innerHTML = `
        <div class="flex flex-wrap justify-between items-center gap-2 mb-4">
          <button id="gq-back" type="button" class="btn btn-sm btn-outline">${iconSvg('chevron-left', 15)} All Grammar Quizzes</button>
          <span class="badge badge-primary">${escapeHtml(activeQuiz.level)}</span>
        </div>

        <div class="card mb-4">
          <h1 class="page-title mb-1">${escapeHtml(activeQuiz.title)}</h1>
          <p class="text-sm text-secondary mb-4">${escapeHtml(activeQuiz.description)}</p>

          ${
            quizResult
              ? `<div class="alert ${quizResult.score === quizResult.total ? 'alert-success' : 'alert-info'} mb-4">
                  <div><strong>Quiz Score: ${quizResult.score} / ${quizResult.total} (${Math.round((quizResult.score / quizResult.total) * 100)}%)</strong> — Review the explanations below.</div>
                 </div>`
              : ''
          }

          <div style="display:flex;flex-direction:column;gap:14px">
            ${activeQuiz.questions
              .map((q, idx) => {
                const chosen = quizAnswers[idx];
                return `
                <div class="question-card">
                  <div class="text-sm font-semibold mb-2">Q${idx + 1}. ${escapeHtml(q.q)}</div>
                  ${q.options
                    .map((opt) => {
                      let style = '';
                      if (quizResult) {
                        if (opt === q.answer) style = 'border-color:var(--color-success);background:var(--color-success-soft)';
                        else if (opt === chosen) style = 'border-color:var(--color-danger);background:var(--color-danger-soft)';
                      }
                      return `
                      <label class="option-label" style="${style}">
                        <input type="radio" name="gq_${idx}" value="${escapeHtml(opt)}" data-gq-idx="${idx}" ${chosen === opt ? 'checked' : ''} ${quizResult ? 'disabled' : ''} />
                        <span class="text-sm">${escapeHtml(opt)}</span>
                      </label>
                    `;
                    })
                    .join('')}
                  ${
                    quizResult
                      ? `<div class="text-xs mt-2" style="color:${chosen === q.answer ? 'var(--color-success)' : 'var(--color-danger)'}">
                          <strong>${chosen === q.answer ? 'Correct:' : `Correct answer: ${escapeHtml(q.answer)} —`}</strong> ${escapeHtml(q.explanation)}
                         </div>`
                      : ''
                  }
                </div>
              `;
              })
              .join('')}
          </div>

          <div class="mt-4 flex gap-2">
            ${
              quizResult
                ? `<button id="gq-retry" type="button" class="btn btn-outline">Retry Quiz</button>`
                : `<button id="gq-submit" type="button" class="btn btn-primary">${iconSvg('check-circle', 16)} Submit Grammar Quiz</button>`
            }
          </div>
        </div>
      `;

      container.querySelector('#gq-back').addEventListener('click', () => {
        activeQuiz = null;
        quizResult = null;
        draw();
      });
      container.querySelectorAll('[data-gq-idx]').forEach((rad) => {
        rad.addEventListener('change', (e) => {
          quizAnswers[Number(e.target.getAttribute('data-gq-idx'))] = e.target.value;
        });
      });
      container.querySelector('#gq-submit')?.addEventListener('click', () => {
        let score = 0;
        activeQuiz.questions.forEach((q, idx) => {
          if (quizAnswers[idx] === q.answer) score += 1;
        });
        quizResult = { score, total: activeQuiz.questions.length };
        store.update((s) => {
          s.grammar.quizHistory.unshift({
            id: `gqh-${Date.now()}`,
            quizId: activeQuiz.id,
            title: activeQuiz.title,
            score,
            total: activeQuiz.questions.length,
            completedAt: new Date().toISOString()
          });
        });
        store.touchStreak();
        store.recordStudyMinutes(4);
        showToast(`Grammar quiz scored: ${score}/${activeQuiz.questions.length}`, 'success');
        draw();
      });
      container.querySelector('#gq-retry')?.addEventListener('click', () => {
        quizAnswers = {};
        quizResult = null;
        draw();
      });
      return;
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Grammar Academy</h1>
          <p class="page-subtitle">All 14 core IELTS grammar modules with common mistake diagnostics and 6 auto-scored practice quizzes.</p>
        </div>
        <div class="tabs">
          <button type="button" class="tab-btn ${activeTab === 'lessons' ? 'active' : ''}" data-gtab="lessons">14 Grammar Lessons (${completedSet.size}/14)</button>
          <button type="button" class="tab-btn ${activeTab === 'quizzes' ? 'active' : ''}" data-gtab="quizzes">Practice Quizzes (${GRAMMAR_QUIZZES.length})</button>
        </div>
      </div>

      ${
        activeTab === 'quizzes'
          ? `
        <div class="grid grid-auto-lg mb-4">
          ${GRAMMAR_QUIZZES.map(
            (qz) => `
            <div class="card card-interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
              <div>
                <span class="badge badge-primary mb-2">${escapeHtml(qz.level)}</span>
                <h3 style="font-size:1.05rem;font-weight:700" class="mb-2">${escapeHtml(qz.title)}</h3>
                <p class="text-sm text-secondary">${escapeHtml(qz.description)}</p>
              </div>
              <div class="flex justify-between items-center pt-2" style="border-top:1px solid var(--border-color);padding-top:10px">
                <span class="text-xs text-muted">${qz.questions.length} questions</span>
                <button type="button" class="btn btn-sm btn-primary" data-start-gq="${qz.id}">Start Quiz</button>
              </div>
            </div>
          `
          ).join('')}
        </div>

        <div class="card">
          <h2 class="section-title mb-3">Recent Quiz Scores</h2>
          ${
            st.grammar.quizHistory.length === 0
              ? '<p class="text-sm text-muted">No grammar quizzes submitted yet.</p>'
              : `<table class="exam-table">
                  <thead><tr><th>Date</th><th>Quiz</th><th>Score</th></tr></thead>
                  <tbody>
                    ${st.grammar.quizHistory
                      .slice(0, 10)
                      .map((h) => `<tr><td>${escapeHtml(formatDate(h.completedAt))}</td><td>${escapeHtml(h.title)}</td><td><strong>${h.score} / ${h.total}</strong></td></tr>`)
                      .join('')}
                  </tbody>
                </table>`
          }
        </div>
      `
          : `
        <div class="grid grid-auto-lg">
          ${GRAMMAR_LESSONS.map((l, idx) => {
            const done = completedSet.has(l.id);
            const fav = favSet.has(l.id);
            return `
              <div class="card card-interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
                <div>
                  <div class="flex justify-between items-center gap-2 mb-2">
                    <span class="badge badge-primary">Lesson ${idx + 1} • ${escapeHtml(l.bandTarget)}</span>
                    <div class="flex gap-1">
                      ${fav ? '<span class="badge badge-accent">★</span>' : ''}
                      ${done ? '<span class="badge badge-success">Done</span>' : ''}
                    </div>
                  </div>
                  <h3 style="font-size:1.05rem;font-weight:700" class="mb-1">${escapeHtml(l.title)}</h3>
                  <p class="text-sm text-secondary">${escapeHtml(l.summary)}</p>
                </div>
                <button type="button" class="btn btn-sm btn-outline" data-open-lesson="${l.id}">Study Lesson &amp; Exercise</button>
              </div>
            `;
          }).join('')}
        </div>
      `
      }
    `;

    container.querySelectorAll('[data-gtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-gtab');
        draw();
      });
    });
    container.querySelectorAll('[data-open-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLessonId = btn.getAttribute('data-open-lesson');
        draw();
      });
    });
    container.querySelectorAll('[data-start-gq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeQuiz = GRAMMAR_QUIZZES.find((q) => q.id === btn.getAttribute('data-start-gq'));
        quizAnswers = {};
        quizResult = null;
        draw();
      });
    });
  }

  draw();
}
