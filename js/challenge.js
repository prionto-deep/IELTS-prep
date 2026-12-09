// Daily IELTS Challenge & Milestones Module
import { store } from './storage.js';
import { router } from './router.js';
import { escapeHtml, todayKey, daysAgoKey, showToast } from './utils.js';
import { iconSvg } from './icons.js';
import { INITIAL_VOCABULARY } from '../data/vocabulary-data.js';
import { GRAMMAR_QUIZZES } from '../data/grammar-data.js';
import { READING_PASSAGES } from '../data/reading-tests.js';
import { LISTENING_SECTIONS } from '../data/listening-tests.js';
import { WRITING_PROMPTS } from '../data/writing-prompts.js';
import { SPEAKING_CUE_CARDS } from '../data/speaking-topics.js';

function dateSeed(dateStr) {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function buildDailyChallenges(dateStr) {
  const seed = dateSeed(dateStr);
  const word = INITIAL_VOCABULARY[seed % INITIAL_VOCABULARY.length];
  const distractor1 = INITIAL_VOCABULARY[(seed + 3) % INITIAL_VOCABULARY.length];
  const distractor2 = INITIAL_VOCABULARY[(seed + 7) % INITIAL_VOCABULARY.length];
  const vocabOpts = [word.definition, distractor1.definition, distractor2.definition].sort();

  const quizPool = GRAMMAR_QUIZZES.flatMap((q) => q.questions);
  const gq = quizPool[seed % quizPool.length];
  const reading = READING_PASSAGES[seed % READING_PASSAGES.length];
  const listening = LISTENING_SECTIONS[seed % LISTENING_SECTIONS.length];
  const writing = WRITING_PROMPTS[(seed + 5) % WRITING_PROMPTS.length];
  const speaking = SPEAKING_CUE_CARDS[seed % SPEAKING_CUE_CARDS.length];

  return [
    {
      id: 'dc-vocab',
      skill: 'Vocabulary Challenge',
      title: `Define "${word.word}" (${word.pos})`,
      type: 'quiz',
      question: `Select the accurate English definition for "${word.word}" (${word.ipa}):`,
      options: vocabOpts,
      answer: word.definition,
      explanation: `Bengali: ${word.bengali}. Example: ${word.example}`
    },
    {
      id: 'dc-grammar',
      skill: 'Grammar Challenge',
      title: 'Precision Grammar Spot-Check',
      type: 'quiz',
      question: gq.q,
      options: gq.options,
      answer: gq.answer,
      explanation: gq.explanation
    },
    {
      id: 'dc-reading',
      skill: 'Reading Challenge',
      title: reading.title,
      type: 'action',
      description: `${reading.track} (${reading.difficulty}) — Practise skimming, highlighting, and completing the questions.`,
      route: '/reading',
      query: { passage: reading.id }
    },
    {
      id: 'dc-listening',
      skill: 'Listening Challenge',
      title: listening.title,
      type: 'action',
      description: `${listening.difficulty} — Complete the audio briefing and check your accuracy against the transcript.`,
      route: '/listening',
      query: { section: listening.id }
    },
    {
      id: 'dc-writing',
      skill: 'Writing Challenge',
      title: `${writing.module}: ${writing.title}`,
      type: 'action',
      description: `Draft at least ${writing.minWords} words with clear paragraphing and topic-specific vocabulary.`,
      route: '/writing',
      query: { prompt: writing.id }
    },
    {
      id: 'dc-speaking',
      skill: 'Speaking Challenge',
      title: `Cue Card: ${speaking.topic}`,
      type: 'action',
      description: `${speaking.cueTitle} Use the 1-minute prep timer and speak continuously for 2 minutes.`,
      route: '/speaking',
      query: { part: '2', card: speaking.id }
    }
  ];
}

function getMilestones(state) {
  const mastered = Object.values(state.vocabulary.progressById || {}).filter((p) => p.status === 'mastered').length;
  const tests = (state.reading.history?.length || 0) + (state.listening.history?.length || 0) + (state.mockTests.history?.length || 0);
  const articlesRead = state.news.readArticles?.length || 0;
  const essays = state.writing.submissions?.length || 0;
  const streak = state.streak.best || 0;

  return [
    { name: 'Consistent Habit', desc: 'Maintain a 3+ day learning streak', earned: streak >= 3, metric: `${streak}/3 days` },
    { name: 'Lexicon Builder', desc: 'Master 15 vocabulary entries', earned: mastered >= 15, metric: `${mastered}/15 words` },
    { name: 'Global Reader', desc: 'Complete 5 newsroom articles', earned: articlesRead >= 5, metric: `${articlesRead}/5 articles` },
    { name: 'Exam Sprinter', desc: 'Complete 5 scored Reading/Listening/Mock tests', earned: tests >= 5, metric: `${tests}/5 tests` },
    { name: 'Academic Writer', desc: 'Submit 3 Writing Academy responses', earned: essays >= 3, metric: `${essays}/3 essays` },
    { name: 'Grammar Foundation', desc: 'Complete 7 Grammar Academy lessons', earned: (state.grammar.completedLessonIds?.length || 0) >= 7, metric: `${state.grammar.completedLessonIds?.length || 0}/7 lessons` }
  ];
}

export function renderDailyChallenge(container) {
  const today = todayKey();
  const challenges = buildDailyChallenges(today);

  function draw() {
    const state = store.getState();
    const record = state.dailyChallenge?.[today] || { completedIds: [], quizAnswers: {} };
    const completedSet = new Set(record.completedIds || []);
    const scorePct = Math.round((completedSet.size / challenges.length) * 100);
    const milestones = getMilestones(state);

    const last7 = [];
    for (let i = 6; i >= 0; i--) {
      const k = daysAgoKey(i);
      const count = (state.dailyChallenge?.[k]?.completedIds || []).length;
      last7.push({ date: k.slice(5), count });
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Daily IELTS Challenge</h1>
          <p class="page-subtitle">Curated daily micro-tasks across all six IELTS skills to keep momentum steady.</p>
        </div>
        <div class="flex items-center gap-3">
          <span class="badge badge-warning">${iconSvg('flame', 14)} Streak: ${state.streak.current} day${state.streak.current === 1 ? '' : 's'}</span>
          <span class="badge badge-accent">Today's Score: ${completedSet.size} / ${challenges.length} (${scorePct}%)</span>
        </div>
      </div>

      <div class="card mb-4">
        <div class="flex justify-between items-center mb-2">
          <span class="font-bold">Today's Challenge Progress (${escapeHtml(today)})</span>
          <span class="text-sm font-semibold">${scorePct}% Complete</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${scorePct}%"></div>
        </div>
      </div>

      <div class="grid grid-2 mb-4">
        ${challenges
          .map((ch) => {
            const done = completedSet.has(ch.id);
            const selected = record.quizAnswers?.[ch.id];
            return `
              <div class="card" style="${done ? 'border-color:var(--color-success)' : ''}">
                <div class="flex justify-between items-center mb-2">
                  <span class="badge badge-primary">${escapeHtml(ch.skill)}</span>
                  ${done ? `<span class="badge badge-success">${iconSvg('check-circle', 13)} Completed</span>` : '<span class="badge">Pending</span>'}
                </div>
                <h3 style="font-size:1.02rem;font-weight:700" class="mb-2">${escapeHtml(ch.title)}</h3>
                ${
                  ch.type === 'quiz'
                    ? `
                    <p class="text-sm mb-3">${escapeHtml(ch.question)}</p>
                    <div class="flex" style="flex-direction:column;gap:8px">
                      ${ch.options
                        .map((opt) => {
                          const isPicked = selected === opt;
                          const isRight = opt === ch.answer;
                          let style = '';
                          if (selected) {
                            if (isRight) style = 'border-color:var(--color-success);background:var(--color-success-soft)';
                            else if (isPicked) style = 'border-color:var(--color-danger);background:var(--color-danger-soft)';
                          }
                          return `
                            <button type="button" class="option-label" style="${style}" data-quiz-id="${ch.id}" data-quiz-opt="${escapeHtml(opt)}" ${selected ? 'disabled' : ''}>
                              <span class="text-sm">${escapeHtml(opt)}</span>
                            </button>
                          `;
                        })
                        .join('')}
                    </div>
                    ${
                      selected
                        ? `<div class="alert ${selected === ch.answer ? 'alert-success' : 'alert-warning'} mt-3 text-sm">
                            <div><strong>${selected === ch.answer ? 'Correct!' : 'Review:'}</strong> ${escapeHtml(ch.explanation)}</div>
                           </div>`
                        : ''
                    }
                  `
                    : `
                    <p class="text-sm text-secondary mb-3">${escapeHtml(ch.description)}</p>
                    <div class="flex flex-wrap gap-2">
                      <button type="button" class="btn btn-sm btn-primary" data-challenge-launch="${ch.id}">Open Practice Module</button>
                      <button type="button" class="btn btn-sm ${done ? 'btn-accent' : 'btn-outline'}" data-toggle-done="${ch.id}">
                        ${done ? 'Completed ✓' : 'Mark Complete'}
                      </button>
                    </div>
                  `
                }
              </div>
            `;
          })
          .join('')}
      </div>

      <div class="grid grid-2" style="margin-top:20px">
        <div class="card">
          <div class="section-header">
            <h2 class="section-title">${iconSvg('award', 18)} Achievement Milestones</h2>
            <span class="text-xs text-muted">${milestones.filter((m) => m.earned).length} / ${milestones.length} unlocked</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${milestones
              .map(
                (ms) => `
              <div class="task-row" style="${ms.earned ? 'border-color:var(--color-accent)' : ''}">
                <div>
                  <div class="font-semibold text-sm">${escapeHtml(ms.name)}</div>
                  <div class="text-xs text-muted">${escapeHtml(ms.desc)}</div>
                </div>
                <span class="badge ${ms.earned ? 'badge-success' : ''}">${ms.earned ? 'Achieved' : escapeHtml(ms.metric)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="card">
          <div class="section-header">
            <h2 class="section-title">${iconSvg('bell', 18)} Weekly Challenge Activity &amp; Reminder</h2>
          </div>
          <div class="grid" style="grid-template-columns:repeat(7,1fr);gap:8px;margin-bottom:18px">
            ${last7
              .map(
                (d) => `
              <div class="card-muted" style="padding:10px 6px;text-align:center">
                <div class="text-xs text-muted">${escapeHtml(d.date)}</div>
                <div class="font-bold mt-1" style="color:${d.count > 0 ? 'var(--color-accent)' : 'var(--text-muted)'}">${d.count}/6</div>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="card-muted">
            <div class="flex justify-between items-center mb-2">
              <strong class="text-sm">Daily Study Reminder</strong>
              <span class="badge">${state.settings.notificationsEnabled ? 'Enabled' : 'Off'}</span>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <input id="dc-reminder-time" class="input" style="width:130px" type="time" value="${escapeHtml(state.settings.reminderTime || '20:00')}" />
              <button id="dc-save-reminder" class="btn btn-sm btn-outline" type="button">Save Reminder Preference</button>
            </div>
            <p class="text-xs text-muted mt-2">Browser reminders display when permission is granted and the tab is open; preference saves locally.</p>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-quiz-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chId = btn.getAttribute('data-quiz-id');
        const chosen = btn.getAttribute('data-quiz-opt');
        const ch = challenges.find((c) => c.id === chId);
        store.update((s) => {
          if (!s.dailyChallenge[today]) s.dailyChallenge[today] = { completedIds: [], quizAnswers: {} };
          s.dailyChallenge[today].quizAnswers[chId] = chosen;
          if (!s.dailyChallenge[today].completedIds.includes(chId)) {
            s.dailyChallenge[today].completedIds.push(chId);
          }
        });
        store.touchStreak();
        store.recordStudyMinutes(3);
        if (chosen === ch.answer) showToast('Correct answer! Challenge point earned.', 'success');
        else showToast('Challenge logged — review the explanation below.', 'warning');
        draw();
      });
    });

    container.querySelectorAll('[data-toggle-done]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chId = btn.getAttribute('data-toggle-done');
        store.update((s) => {
          if (!s.dailyChallenge[today]) s.dailyChallenge[today] = { completedIds: [], quizAnswers: {} };
          const list = s.dailyChallenge[today].completedIds;
          const idx = list.indexOf(chId);
          if (idx >= 0) list.splice(idx, 1);
          else list.push(chId);
        });
        store.touchStreak();
        draw();
      });
    });

    container.querySelectorAll('[data-challenge-launch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = challenges.find((c) => c.id === btn.getAttribute('data-challenge-launch'));
        if (ch) router.navigate(ch.route, ch.query);
      });
    });

    container.querySelector('#dc-save-reminder')?.addEventListener('click', async () => {
      const timeVal = container.querySelector('#dc-reminder-time').value || '20:00';
      let notifGranted = false;
      if ('Notification' in window && Notification.permission !== 'denied') {
        const perm = await Notification.requestPermission();
        notifGranted = perm === 'granted';
      }
      store.update((s) => {
        s.settings.reminderTime = timeVal;
        s.settings.notificationsEnabled = notifGranted || true;
      });
      showToast(`Daily study reminder saved for ${timeVal}.`, 'success');
      draw();
    });
  }

  draw();
}
