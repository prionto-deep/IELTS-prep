// Personalized IELTS PRO Main Dashboard
import { store } from './storage.js';
import { router } from './router.js';
import {
  escapeHtml,
  todayKey,
  daysAgoKey,
  formatMinutesReadable,
  daysUntil,
  roundToHalfBand
} from './utils.js';
import { iconSvg } from './icons.js';
import { renderProgressRing, renderWeeklyActivityChart, renderSkillBreakdownBars } from './charts.js';
import { INITIAL_VOCABULARY } from '../data/vocabulary-data.js';
import { getStudyPlanSummary, renderLearningPlan } from './learning-plan.js';

const DAILY_QUOTES = [
  'Small, deliberate daily habits build Band 8 fluency far faster than last-minute cramming.',
  'Read authentic journalism critically every morning: notice how writers connect contrasting ideas.',
  'Precision beats complexity—use academic vocabulary only where you are certain of its collocation.',
  'Every wrong practice answer you analyse today saves you a full mark on exam day.',
  'Consistency compounds: 45 focused minutes daily equals over 22 hours of structured mastery per month.'
];

const DAILY_TASK_ITEMS = [
  { key: 'readNews', label: 'Read one international news article', route: '/newsroom', tag: '10 min' },
  { key: 'vocab10', label: 'Learn or revise 10 vocabulary words', route: '/vocabulary', tag: '10 min' },
  { key: 'reading1', label: 'Complete one IELTS reading passage', route: '/reading', tag: '20 min' },
  { key: 'listening15', label: 'Practise listening for 15 minutes', route: '/listening', tag: '15 min' },
  { key: 'writingEssay', label: 'Write one Task 2 essay', route: '/writing', tag: '40 min' },
  { key: 'speak2Min', label: 'Speak for two minutes about a random cue card', route: '/speaking', tag: '5 min' }
];

function getGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

function renderOverviewTab(state, m, skillBars, weekDays, quickAccess, DAILY_TASK_ITEMS, examDaysLeft) {
  return `
      <section class="grid grid-4 mb-4">
        <div class="card stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Overall Preparation</span>
            <span class="stat-icon" style="background:var(--color-secondary-soft);color:var(--color-secondary)">${iconSvg('trending-up', 20)}</span>
          </div>
          <div class="stat-value">${m.prepProgressPct}%</div>
          <div class="text-xs text-muted">Across lessons, vocabulary &amp; tests</div>
        </div>
        <div class="card stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Vocabulary Learned</span>
            <span class="stat-icon" style="background:var(--color-accent-soft);color:var(--color-accent)">${iconSvg('sparkles', 20)}</span>
          </div>
          <div class="stat-value">${m.masteredCount} <span class="text-sm text-muted font-semibold">/ ${m.allVocabCount}</span></div>
          <div class="text-xs text-muted">${m.learnedCount} reviewed • SRS active</div>
        </div>
        <div class="card stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Practice Tests Completed</span>
            <span class="stat-icon" style="background:var(--color-success-soft);color:var(--color-success)">${iconSvg('clipboard-check', 20)}</span>
          </div>
          <div class="stat-value">${m.totalTests}</div>
          <div class="text-xs text-muted">Reading, Listening, Grammar &amp; Mocks</div>
        </div>
        <div class="card stat-card">
          <div class="stat-card-top">
            <span class="stat-label">Total Study Time</span>
            <span class="stat-icon" style="background:var(--color-warning-soft);color:var(--color-warning)">${iconSvg('clock', 20)}</span>
          </div>
          <div class="stat-value">${formatMinutesReadable(m.totalMinutes)}</div>
          <div class="text-xs text-muted">${m.todayMinutes} min logged today</div>
        </div>
      </section>

      <section class="grid grid-2 mb-4" style="margin-top:20px">
        <div class="card">
          <div class="section-header">
            <h2 class="section-title">${iconSvg('bar-chart-2', 19)} Skill Performance Overview</h2>
            <span class="badge">Target Band ${escapeHtml(state.profile.targetBand)}</span>
          </div>
          ${renderSkillBreakdownBars(skillBars)}
          <p class="text-xs text-muted mt-3">Scores shown are unofficial practice estimates derived from completed tests and optional AI evaluations.</p>
        </div>

        <div class="card">
          <div class="section-header">
            <h2 class="section-title">${iconSvg('calendar', 19)} 7-Day Study Activity</h2>
            <span class="badge badge-accent">Goal: ${state.profile.dailyGoalMinutes}m/day</span>
          </div>
          ${renderWeeklyActivityChart(weekDays)}
        </div>
      </section>

      <section class="grid grid-2 mb-4" style="margin-top:20px">
        <div class="card">
          <div class="section-header">
            <h2 class="section-title">${iconSvg('check-circle', 19)} Daily Learning Tasks</h2>
            <span class="badge ${m.completedTasksCount === DAILY_TASK_ITEMS.length ? 'badge-success' : 'badge-primary'}">
              ${m.completedTasksCount} / ${DAILY_TASK_ITEMS.length} done
            </span>
          </div>
          <div class="task-checklist">
            ${DAILY_TASK_ITEMS.map((item) => {
              const checked = Boolean(m.tasksToday[item.key]);
              return `
                <div class="task-row ${checked ? 'completed' : ''}">
                  <label class="task-check-label">
                    <input class="task-checkbox" type="checkbox" data-daily-task="${item.key}" ${checked ? 'checked' : ''} />
                    <span class="task-title text-sm font-semibold">${escapeHtml(item.label)}</span>
                  </label>
                  <div class="flex items-center gap-2">
                    <span class="badge">${item.tag}</span>
                    <button type="button" class="btn btn-sm btn-outline" data-go-route="${item.route}">Open</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="section-header">
            <h2 class="section-title">${iconSvg('layers', 19)} Quick Access Modules</h2>
            <button type="button" class="btn btn-sm btn-ghost" data-go-route="/planner">Study Plan →</button>
          </div>
          <div class="grid grid-2" style="gap:12px">
            ${quickAccess
              .map(
                (q) => `
              <button type="button" class="quick-access-card" data-go-route="${q.route}">
                <div class="flex items-center justify-between">
                  <span class="stat-icon" style="width:34px;height:34px;background:var(--bg-surface-muted);color:${q.color}">${iconSvg(q.icon, 18)}</span>
                  <span class="icon text-muted">${iconSvg('chevron-right', 16)}</span>
                </div>
                <div>
                  <div class="font-bold text-sm">${escapeHtml(q.title)}</div>
                  <div class="text-xs text-muted mt-1">${escapeHtml(q.desc)}</div>
                </div>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </section>
  `;
}

export function computeDashboardMetrics(state) {
  const today = todayKey();
  const readingHist = state.reading.history || [];
  const listeningHist = state.listening.history || [];
  const writingSubs = state.writing.submissions || [];
  const grammarHist = state.grammar.quizHistory || [];
  const mockHist = state.mockTests.history || [];

  const avgReadingBand = readingHist.length
    ? roundToHalfBand(readingHist.reduce((s, r) => s + (r.estimatedBand || 0), 0) / readingHist.length)
    : null;
  const avgListeningBand = listeningHist.length
    ? roundToHalfBand(listeningHist.reduce((s, r) => s + (r.estimatedBand || 0), 0) / listeningHist.length)
    : null;

  const evaluatedWriting = writingSubs.filter((w) => w.aiFeedback?.overallEstimatedBand);
  const avgWritingBand = evaluatedWriting.length
    ? roundToHalfBand(
        evaluatedWriting.reduce((s, w) => s + Number(w.aiFeedback.overallEstimatedBand), 0) /
          evaluatedWriting.length
      )
    : null;

  const speakingSessions = state.speaking.recordingsMeta || [];
  const evaluatedSpeaking = speakingSessions.filter((sp) => sp.aiFeedback?.overallEstimatedBand);
  const avgSpeakingBand = evaluatedSpeaking.length
    ? roundToHalfBand(
        evaluatedSpeaking.reduce((s, sp) => s + Number(sp.aiFeedback.overallEstimatedBand), 0) /
          evaluatedSpeaking.length
      )
    : null;

  const allVocabCount = INITIAL_VOCABULARY.length + (state.vocabulary.customWords?.length || 0);
  const masteredCount = Object.values(state.vocabulary.progressById || {}).filter(
    (p) => p.status === 'mastered'
  ).length;
  const learnedCount = Object.values(state.vocabulary.progressById || {}).filter(
    (p) => p.reviews > 0
  ).length;

  const totalTests = readingHist.length + listeningHist.length + grammarHist.length + mockHist.length;
  const totalMinutes = Object.values(state.streak.dailyMinutesByDate || {}).reduce((a, b) => a + b, 0);
  const todayMinutes = state.streak.dailyMinutesByDate?.[today] || 0;

  const tasksToday = state.dailyTasks?.[today] || {};
  const completedTasksCount = DAILY_TASK_ITEMS.filter((t) => Boolean(tasksToday[t.key])).length;

  // Overall readiness metric combining completed tasks, vocabulary, and practice tests
  const prepProgressPct = Math.min(
    100,
    Math.round(
      (Math.min(1, totalTests / 8) * 35) +
      (Math.min(1, masteredCount / Math.max(15, allVocabCount * 0.5)) * 25) +
      (Math.min(1, (state.grammar.completedLessonIds?.length || 0) / 14) * 20) +
      ((completedTasksCount / DAILY_TASK_ITEMS.length) * 20)
    )
  );

  return {
    today,
    avgReadingBand,
    avgListeningBand,
    avgWritingBand,
    avgSpeakingBand,
    readingCount: readingHist.length,
    listeningCount: listeningHist.length,
    writingCount: writingSubs.length,
    speakingCount: speakingSessions.length,
    allVocabCount,
    masteredCount,
    learnedCount,
    totalTests,
    totalMinutes,
    todayMinutes,
    tasksToday,
    completedTasksCount,
    prepProgressPct
  };
}

export function renderDashboard(container) {
  function draw() {
    const state = store.getState();
    const m = computeDashboardMetrics(state);
    const quoteIdx = new Date().getDate() % DAILY_QUOTES.length;
    const examDaysLeft = daysUntil(state.profile.examDate);

    const weekDays = [];
    for (let i = 6; i >= 0; i--) {
      const k = daysAgoKey(i);
      const d = new Date(`${k}T00:00:00`);
      weekDays.push({
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        minutes: state.streak.dailyMinutesByDate?.[k] || 0,
        goal: state.profile.dailyGoalMinutes || 45
      });
    }

    const skillBars = [
      {
        name: 'Reading Performance',
        scoreLabel: m.avgReadingBand ? `Est. Band ${m.avgReadingBand} (${m.readingCount} tests)` : 'No tests yet',
        percent: m.avgReadingBand ? (m.avgReadingBand / 9) * 100 : 8,
        color: '#2563EB'
      },
      {
        name: 'Listening Performance',
        scoreLabel: m.avgListeningBand ? `Est. Band ${m.avgListeningBand} (${m.listeningCount} tests)` : 'No tests yet',
        percent: m.avgListeningBand ? (m.avgListeningBand / 9) * 100 : 8,
        color: '#14B8A6'
      },
      {
        name: 'Writing Performance',
        scoreLabel: m.avgWritingBand
          ? `AI Est. ${m.avgWritingBand} (${m.writingCount} drafts)`
          : `${m.writingCount} submission${m.writingCount === 1 ? '' : 's'} logged`,
        percent: m.avgWritingBand ? (m.avgWritingBand / 9) * 100 : Math.min(60, m.writingCount * 15 + 6),
        color: '#6366F1'
      },
      {
        name: 'Speaking Performance',
        scoreLabel: m.avgSpeakingBand
          ? `AI Est. ${m.avgSpeakingBand} (${m.speakingCount} recordings)`
          : `${m.speakingCount} recording${m.speakingCount === 1 ? '' : 's'} logged`,
        percent: m.avgSpeakingBand ? (m.avgSpeakingBand / 9) * 100 : Math.min(60, m.speakingCount * 15 + 6),
        color: '#F59E0B'
      }
    ];

    const quickAccess = [
      { title: 'News Reader', desc: 'Bangladesh & global press with vocab capture', icon: 'newspaper', route: '/newsroom', color: '#2563EB' },
      { title: 'Reading Practice', desc: 'Academic & GT passages with all 12 question types', icon: 'book-open', route: '/reading', color: '#0EA5E9' },
      { title: 'Listening Practice', desc: '4 progressive sections, map & form tasks', icon: 'headphones', route: '/listening', color: '#14B8A6' },
      { title: 'Writing Practice', desc: 'Task 1 charts/letters & Task 2 essay studio', icon: 'pen-tool', route: '/writing', color: '#6366F1' },
      { title: 'Speaking Practice', desc: 'Part 1–3 timers, cue cards & voice recorder', icon: 'mic', route: '/speaking', color: '#F59E0B' },
      { title: 'Vocabulary Builder', desc: 'Spaced-repetition flashcards & Bengali glosses', icon: 'sparkles', route: '/vocabulary', color: '#10B981' },
      { title: 'Grammar Academy', desc: '14 structured IELTS grammar lessons & quizzes', icon: 'graduation-cap', route: '/grammar', color: '#EC4899' },
      { title: 'Mock Tests', desc: 'Timed multi-module exam simulation', icon: 'clipboard-check', route: '/mock-tests', color: '#14213D' }
    ];

    let activeDashboardTab = 'overview'; // 'overview' | 'learning-plan'

container.innerHTML = `
      <section class="hero-welcome">
        <div>
          <div class="text-xs" style="opacity:0.8;text-transform:uppercase;letter-spacing:0.08em">
            ${escapeHtml(new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))}
          </div>
          <h1 class="hero-greeting">${getGreeting()}, ${escapeHtml(state.profile.displayName || 'IELTS Learner')}</h1>
          <p class="hero-quote">${escapeHtml(DAILY_QUOTES[quoteIdx])}</p>
          <div class="hero-meta-badges">
            <span class="hero-badge">${iconSvg('target', 15)} ${escapeHtml(state.profile.prepType)} • Goal Band ${escapeHtml(state.profile.targetBand)}</span>
            <span class="hero-badge">${iconSvg('flame', 15)} ${state.streak.current} Day Streak</span>
            ${
              examDaysLeft !== null
                ? `<span class="hero-badge">${iconSvg('calendar', 15)} ${examDaysLeft >= 0 ? `${examDaysLeft} days to exam` : 'Exam date passed'}</span>`
                : ''
            }
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:16px;background:rgba(255,255,255,0.1);padding:14px 18px;border-radius:16px">
          ${renderProgressRing(m.prepProgressPct, {
            size: 92,
            stroke: 9,
            label: `${m.prepProgressPct}%`,
            sublabel: 'Readiness',
            color: '#2DD4BF'
          })}
          <div>
            <div style="font-size:0.82rem;opacity:0.85">Daily Study Goal</div>
            <div style="font-size:1.35rem;font-weight:800">${m.todayMinutes} / ${state.profile.dailyGoalMinutes} min</div>
            <button id="dash-open-challenge" class="btn btn-sm btn-accent mt-2" type="button">
              ${iconSvg('zap', 14)} Today's Challenge
            </button>
          </div>
        </div>
      </section>

      <div class="tabs mb-4" style="margin-top:8px">
        <button type="button" class="tab-btn ${activeDashboardTab === 'overview' ? 'active' : ''}" data-dash-tab="overview">
          ${iconSvg('home', 16)} Overview
        </button>
        <button type="button" class="tab-btn ${activeDashboardTab === 'learning-plan' ? 'active' : ''}" data-dash-tab="learning-plan">
          ${iconSvg('compass', 16)} Learning Plan
        </button>
      </div>

      <div id="dashboard-tab-content">
        ${activeDashboardTab === 'overview' ? renderOverviewTab(state, m, skillBars, weekDays, quickAccess, DAILY_TASK_ITEMS, examDaysLeft) : ''}
        ${activeDashboardTab === 'learning-plan' ? `<div id="learning-plan-container"></div>` : ''}
      </div>
    `;

    // Tab switching
    container.querySelectorAll('[data-dash-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDashboardTab = btn.getAttribute('data-dash-tab');
        draw();
      });
    });

    // Render learning plan if active
    if (activeDashboardTab === 'learning-plan') {
      const lpContainer = container.querySelector('#learning-plan-container');
      if (lpContainer) {
        renderLearningPlan(lpContainer, state);
      }
    }

    container.querySelector('#dash-open-challenge')?.addEventListener('click', () => {
      router.navigate('/challenge');
    });

    container.querySelectorAll('[data-daily-task]').forEach((cb) => {
      cb.addEventListener('change', (e) => {
        const key = e.target.getAttribute('data-daily-task');
        const checked = e.target.checked;
        store.update((s) => {
          if (!s.dailyTasks[m.today]) s.dailyTasks[m.today] = {};
          s.dailyTasks[m.today][key] = checked;
        });
        if (checked) {
          store.touchStreak();
          store.recordStudyMinutes(5);
        }
        draw();
      });
    });

    container.querySelectorAll('[data-go-route]').forEach((btn) => {
      btn.addEventListener('click', () => {
        router.navigate(btn.getAttribute('data-go-route'));
      });
    });

    // Re-render learning plan if that tab is active
    if (activeDashboardTab === 'learning-plan') {
      const lpContainer = container.querySelector('#learning-plan-container');
      if (lpContainer) {
        renderLearningPlan(lpContainer, state);
      }
    }
  }

  draw();
  const unsub = store.subscribe(() => draw());
  return () => unsub();
}
