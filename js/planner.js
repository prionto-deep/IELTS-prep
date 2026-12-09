// Personalized IELTS Study Planner, Goals & Data-Driven Recommendations
import { store } from './storage.js';
import { router } from './router.js';
import { INITIAL_VOCABULARY } from '../data/vocabulary-data.js';
import { escapeHtml, daysUntil, daysAgoKey, showToast } from './utils.js';
import { iconSvg } from './icons.js';

function buildRecommendations(state) {
  const recs = [];
  const readingHist = state.reading.history || [];
  const listeningHist = state.listening.history || [];
  const vocabReviseCount = Object.values(state.vocabulary.progressById || {}).filter((p) => p.status === 'revision').length;
  const completedGrammar = state.grammar.completedLessonIds?.length || 0;
  const writingCount = state.writing.submissions?.length || 0;
  const speakingCount = state.speaking.recordingsMeta?.length || 0;

  if (readingHist.length === 0) {
    recs.push({
      priority: 'High Priority',
      title: 'Complete a Diagnostic Reading Passage',
      detail: `Take a timed ${state.profile.prepType} passage to benchmark your accuracy across IELTS question types.`,
      route: '/reading'
    });
  } else {
    const latest = readingHist[0];
    if (latest.weakTypes?.length) {
      recs.push({
        priority: 'Skill Focus',
        title: `Target Weak Reading Type: ${latest.weakTypes[0].label}`,
        detail: `In "${latest.title}", your score on ${latest.weakTypes[0].label} was ${latest.weakTypes[0].score}. Practice another passage focusing on keywords and paraphrasing.`,
        route: '/reading'
      });
    }
  }

  if (vocabReviseCount > 0) {
    recs.push({
      priority: 'SRS Due',
      title: `Revise ${vocabReviseCount} Flagged Vocabulary Word${vocabReviseCount === 1 ? '' : 's'}`,
      detail: 'Your spaced-repetition flashcard queue prioritizes words marked "Need revision" so they stick in long-term recall.',
      route: '/vocabulary'
    });
  } else {
    recs.push({
      priority: 'Daily Lexis',
      title: 'Learn 10 Band 7–8+ Words from the Word Bank',
      detail: `Build topic collocations across Environment, Economics, and Education (${INITIAL_VOCABULARY.length} entries ready).`,
      route: '/vocabulary'
    });
  }

  if (listeningHist.length === 0) {
    recs.push({
      priority: 'Listening',
      title: 'Practise Listening Section 1 or Section 2',
      detail: 'Sharpen number/spelling accuracy and map labelling with built-in audio demo mode.',
      route: '/listening'
    });
  }

  if (writingCount < 2) {
    recs.push({
      priority: 'Writing',
      title: `Draft a ${state.profile.prepType === 'Academic' ? 'Task 1 Chart Report' : 'General Training Letter'} or Task 2 Essay`,
      detail: 'Practise meeting the 150/250 word threshold under timed conditions and review the 4 assessment criteria.',
      route: '/writing'
    });
  }

  if (speakingCount === 0) {
    recs.push({
      priority: 'Speaking',
      title: 'Record One 2-Minute Part 2 Cue Card',
      detail: 'Use the 1-minute prep scratchpad and play back your recording to monitor fluency and hesitation.',
      route: '/speaking'
    });
  }

  if (completedGrammar < 5) {
    recs.push({
      priority: 'Grammar',
      title: 'Complete Core Sentence & Tense Lessons',
      detail: `You have finished ${completedGrammar}/14 grammar modules. Focus on Complex Sentences, Subject-Verb Agreement, and Articles.`,
      route: '/grammar'
    });
  }

  return recs;
}

export function renderPlanner(container) {
  function draw() {
    const st = store.getState();
    const p = st.profile;
    const schedule = st.planner.weeklySchedule || [];
    const doneTasks = schedule.filter((t) => t.done).length;
    const plannedWeeklyMins = schedule.reduce((sum, t) => sum + (Number(t.minutes) || 0), 0);
    const examDays = daysUntil(p.examDate);

    let actualWeekMins = 0;
    for (let i = 0; i < 7; i++) {
      actualWeekMins += st.streak.dailyMinutesByDate?.[daysAgoKey(i)] || 0;
    }

    const recommendations = buildRecommendations(st);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Study Planner &amp; Goals</h1>
          <p class="page-subtitle">Configure your target IELTS band, exam timeline, weekly timetable, and personalized study roadmap.</p>
        </div>
        ${
          examDays !== null
            ? `<span class="badge badge-primary">${iconSvg('calendar', 14)} ${examDays >= 0 ? `${examDays} days until exam` : 'Exam date passed'}</span>`
            : ''
        }
      </div>

      <section class="grid grid-3 mb-4">
        <div class="card">
          <h2 class="section-title mb-3">${iconSvg('target', 18)} Exam Goals</h2>
          <form id="planner-goal-form">
            <div class="form-group">
              <label class="form-label">Preparation Track</label>
              <select id="pl-track" class="select">
                <option value="Academic" ${p.prepType === 'Academic' ? 'selected' : ''}>Academic</option>
                <option value="General Training" ${p.prepType === 'General Training' ? 'selected' : ''}>General Training</option>
              </select>
            </div>
            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label">Target Band</label>
                <select id="pl-target" class="select">
                  ${[6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0]
                    .map((b) => `<option value="${b}" ${Number(p.targetBand) === b ? 'selected' : ''}>${b.toFixed(1)}</option>`)
                    .join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Daily Goal (min)</label>
                <input id="pl-daily" class="input" type="number" min="15" max="300" value="${Number(p.dailyGoalMinutes || 45)}" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Intended Exam Date</label>
              <input id="pl-date" class="input" type="date" value="${escapeHtml(p.examDate || '')}" />
            </div>
            <button type="submit" class="btn btn-primary w-full">Update Study Goals</button>
          </form>
        </div>

        <div class="card" style="grid-column:span 2">
          <div class="section-header">
            <h2 class="section-title">${iconSvg('trending-up', 18)} Weekly Performance &amp; Recommendations</h2>
            <span class="badge badge-accent">${actualWeekMins} / ${plannedWeeklyMins} min logged this week</span>
          </div>
          <div class="progress-track mb-4">
            <div class="progress-fill" style="width:${plannedWeeklyMins ? Math.min(100, Math.round((actualWeekMins / plannedWeeklyMins) * 100)) : 0}%"></div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px">
            ${recommendations
              .map(
                (r) => `
              <div class="task-row">
                <div>
                  <span class="badge badge-primary mb-1">${escapeHtml(r.priority)}</span>
                  <div class="font-semibold text-sm">${escapeHtml(r.title)}</div>
                  <div class="text-xs text-muted">${escapeHtml(r.detail)}</div>
                </div>
                <button type="button" class="btn btn-sm btn-outline" data-rec-route="${r.route}">Start</button>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      </section>

      <section class="card">
        <div class="section-header">
          <h2 class="section-title">${iconSvg('calendar', 18)} Weekly Study Schedule (${doneTasks}/${schedule.length} completed)</h2>
          <button id="pl-reset-week" type="button" class="btn btn-sm btn-outline">Reset Checkboxes</button>
        </div>

        <form id="pl-add-task" class="grid grid-4 mb-4" style="gap:10px;align-items:end">
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label">Day</label>
            <select id="pl-day" class="select">
              ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => `<option>${d}</option>`).join('')}
            </select>
          </div>
          <div class="form-group" style="margin-bottom:0;grid-column:span 2">
            <label class="form-label">Study Focus</label>
            <input id="pl-focus" class="input" required placeholder="e.g., Reading Passage 3 + 15 SRS Flashcards" />
          </div>
          <div class="flex gap-2">
            <input id="pl-mins" class="input" type="number" min="10" max="240" value="45" style="width:85px" title="Minutes" />
            <button type="submit" class="btn btn-primary">${iconSvg('plus', 15)} Add</button>
          </div>
        </form>

        <div class="task-checklist">
          ${schedule
            .map(
              (item) => `
            <div class="task-row ${item.done ? 'completed' : ''}">
              <label class="task-check-label">
                <input class="task-checkbox" type="checkbox" data-pl-toggle="${item.id}" ${item.done ? 'checked' : ''} />
                <div>
                  <span class="badge mr-2">${escapeHtml(item.day)}</span>
                  <span class="task-title text-sm font-semibold">${escapeHtml(item.focus)}</span>
                </div>
              </label>
              <div class="flex items-center gap-2">
                <span class="badge">${item.minutes} min</span>
                <button type="button" class="btn btn-sm btn-ghost" data-pl-del="${item.id}" aria-label="Delete schedule item">${iconSvg('trash-2', 14)}</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>
    `;

    container.querySelector('#planner-goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((s) => {
        s.profile.prepType = container.querySelector('#pl-track').value;
        s.profile.targetBand = Number(container.querySelector('#pl-target').value);
        s.profile.dailyGoalMinutes = Math.max(15, Number(container.querySelector('#pl-daily').value) || 45);
        s.profile.examDate = container.querySelector('#pl-date').value;
      });
      showToast('Study goals updated!', 'success');
      draw();
    });

    container.querySelectorAll('[data-rec-route]').forEach((btn) => {
      btn.addEventListener('click', () => router.navigate(btn.getAttribute('data-rec-route')));
    });

    container.querySelector('#pl-add-task').addEventListener('submit', (e) => {
      e.preventDefault();
      const focus = container.querySelector('#pl-focus').value.trim();
      if (!focus) return;
      store.update((s) => {
        s.planner.weeklySchedule.push({
          id: `pl-${Date.now()}`,
          day: container.querySelector('#pl-day').value,
          focus,
          minutes: Number(container.querySelector('#pl-mins').value) || 45,
          done: false
        });
      });
      showToast('Study block added to weekly schedule.', 'success');
      draw();
    });

    container.querySelectorAll('[data-pl-toggle]').forEach((cb) => {
      cb.addEventListener('change', (e) => {
        const id = e.target.getAttribute('data-pl-toggle');
        store.update((s) => {
          const item = s.planner.weeklySchedule.find((x) => x.id === id);
          if (item) item.done = e.target.checked;
        });
        if (e.target.checked) store.touchStreak();
        draw();
      });
    });

    container.querySelectorAll('[data-pl-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-pl-del');
        store.update((s) => {
          s.planner.weeklySchedule = s.planner.weeklySchedule.filter((x) => x.id !== id);
        });
        draw();
      });
    });

    container.querySelector('#pl-reset-week').addEventListener('click', () => {
      store.update((s) => {
        for (const item of s.planner.weeklySchedule) item.done = false;
      });
      showToast('Weekly checklist reset for a fresh week.', 'info');
      draw();
    });
  }

  draw();
}
