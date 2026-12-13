// IELTS PRO — Onboarding Flow & First-Run Experience
import { store } from './storage.js';
import { router } from './router.js';
import { escapeHtml, showToast } from './utils.js';
import { iconSvg } from './icons.js';

const ONBOARDING_STEPS = [
  {
    id: 'welcome',
    title: 'Welcome to IELTS PRO',
    subtitle: 'Your personalized IELTS preparation companion',
    render: renderWelcomeStep,
    validate: () => true
  },
  {
    id: 'proficiency',
    title: 'Your English Level',
    subtitle: 'Help us tailor content to your current proficiency',
    render: renderProficiencyStep,
    validate: (data) => !!data.proficiency
  },
  {
    id: 'target',
    title: 'Target Band Score',
    subtitle: 'What band are you aiming for?',
    render: renderTargetStep,
    validate: (data) => !!data.targetBand
  },
  {
    id: 'exam-date',
    title: 'Exam Date (Optional)',
    subtitle: 'When are you planning to take the test?',
    render: renderExamDateStep,
    validate: () => true // Optional
  },
  {
    id: 'daily-goal',
    title: 'Daily Study Goal',
    subtitle: 'How much time can you commit each day?',
    render: renderDailyGoalStep,
    validate: (data) => !!data.dailyGoalMinutes && data.dailyGoalMinutes >= 10
  },
  {
    id: 'weakest-module',
    title: 'Weakest Module',
    subtitle: 'Which IELTS skill needs the most work?',
    render: renderWeakestModuleStep,
    validate: (data) => !!data.weakestModule
  },
  {
    id: 'prep-type',
    title: 'IELTS Type',
    subtitle: 'Academic or General Training?',
    render: renderPrepTypeStep,
    validate: (data) => !!data.prepType
  },
  {
    id: 'complete',
    title: 'All Set!',
    subtitle: 'Your personalized plan is ready',
    render: renderCompleteStep,
    validate: () => true
  }
];

let currentStepIndex = 0;
let onboardingData = {};
let onboardingContainer = null;
let onResolve = null;

export function startOnboarding(container) {
  onboardingContainer = container;
  currentStepIndex = 0;
  onboardingData = {};

  return new Promise((resolve) => {
    onResolve = resolve;
    drawStep();
  });
}

export function isOnboardingComplete() {
  const state = store.getState();
  return state.profile?.onboardingComplete === true;
}

export function skipOnboarding() {
  store.update((s) => {
    s.profile.onboardingComplete = true;
    s.profile.onboardingSkipped = true;
  });
  if (onResolve) onResolve({ skipped: true });
}

function drawStep() {
  const step = ONBOARDING_STEPS[currentStepIndex];
  const progress = ((currentStepIndex) / (ONBOARDING_STEPS.length - 1)) * 100;

  onboardingContainer.innerHTML = `
    <div class="onboarding-container">
      <div class="onboarding-progress">
        <div class="progress-track">
          <div class="progress-fill" style="width:${progress}%"></div>
        </div>
        <div class="onboarding-step-indicators">
          ${ONBOARDING_STEPS.map((s, i) => `
            <span class="step-indicator ${i < currentStepIndex ? 'completed' : i === currentStepIndex ? 'active' : ''}"
                  data-step="${i}">${i + 1}</span>
          `).join('')}
        </div>
      </div>

      <div class="onboarding-content">
        <div class="onboarding-header">
          <h1 class="onboarding-title">${escapeHtml(step.title)}</h1>
          <p class="onboarding-subtitle">${escapeHtml(step.subtitle)}</p>
        </div>

        <div class="onboarding-body" id="onboarding-step-body">
          ${step.render(onboardingData)}
        </div>

        <div class="onboarding-footer">
          ${currentStepIndex > 0 ? `
            <button type="button" class="btn btn-outline" id="onboarding-back">${iconSvg('chevron-left', 16)} Back</button>
          ` : '<div style="width:48px"></div>'}
          <div class="flex-1"></div>
          ${currentStepIndex < ONBOARDING_STEPS.length - 1 ? `
            <button type="button" class="btn btn-primary" id="onboarding-next" disabled>
              Next ${iconSvg('chevron-right', 16)}
            </button>
          ` : `
            <button type="button" class="btn btn-primary" id="onboarding-finish">
              ${iconSvg('check-circle', 16)} Start Learning
            </button>
          `}
        </div>
      </div>
    </div>
  `;

  // Attach step-specific event listeners
  attachStepListeners(step);

  // Navigation buttons
  document.getElementById('onboarding-back')?.addEventListener('click', goBack);
  document.getElementById('onboarding-next')?.addEventListener('click', goNext);
  document.getElementById('onboarding-finish')?.addEventListener('click', finishOnboarding);

  // Update progress indicators click handlers
  onboardingContainer.querySelectorAll('.step-indicator').forEach((indicator) => {
    indicator.addEventListener('click', () => {
      const idx = Number(indicator.getAttribute('data-step'));
      if (idx <= currentStepIndex) {
        currentStepIndex = idx;
        drawStep();
      }
    });
  });
}

function attachStepListeners(step) {
  const body = document.getElementById('onboarding-step-body');
  const nextBtn = document.getElementById('onboarding-next');

  switch (step.id) {
    case 'proficiency':
      body.querySelectorAll('[data-proficiency]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onboardingData.proficiency = btn.getAttribute('data-proficiency');
          body.querySelectorAll('[data-proficiency]').forEach((b) => b.classList.toggle('active', b === btn));
          validateAndEnableNext(step);
        });
      });
      break;

    case 'target':
      body.querySelectorAll('[data-target-band]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onboardingData.targetBand = Number(btn.getAttribute('data-target-band'));
          body.querySelectorAll('[data-target-band]').forEach((b) => b.classList.toggle('active', b === btn));
          validateAndEnableNext(step);
        });
      });
      break;

    case 'exam-date':
      const dateInput = body.querySelector('#onboarding-exam-date');
      dateInput?.addEventListener('change', (e) => {
        onboardingData.examDate = e.target.value;
        validateAndEnableNext(step);
      });
      // Quick select buttons
      body.querySelectorAll('[data-quick-date]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onboardingData.examDate = btn.getAttribute('data-quick-date');
          dateInput.value = onboardingData.examDate;
          body.querySelectorAll('[data-quick-date]').forEach((b) => b.classList.toggle('active', b === btn));
          validateAndEnableNext(step);
        });
      });
      break;

    case 'daily-goal':
      body.querySelectorAll('[data-daily-goal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onboardingData.dailyGoalMinutes = Number(btn.getAttribute('data-daily-goal'));
          body.querySelectorAll('[data-daily-goal]').forEach((b) => b.classList.toggle('active', b === btn));
          validateAndEnableNext(step);
        });
      });
      const customInput = body.querySelector('#onboarding-custom-goal');
      customInput?.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        if (val >= 10 && val <= 360) {
          onboardingData.dailyGoalMinutes = val;
          body.querySelectorAll('[data-daily-goal]').forEach((b) => b.classList.remove('active'));
          validateAndEnableNext(step);
        } else {
          document.getElementById('onboarding-next').disabled = true;
        }
      });
      break;

    case 'weakest-module':
      body.querySelectorAll('[data-weakest]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onboardingData.weakestModule = btn.getAttribute('data-weakest');
          body.querySelectorAll('[data-weakest]').forEach((b) => b.classList.toggle('active', b === btn));
          validateAndEnableNext(step);
        });
      });
      break;

    case 'prep-type':
      body.querySelectorAll('[data-prep-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          onboardingData.prepType = btn.getAttribute('data-prep-type');
          body.querySelectorAll('[data-prep-type]').forEach((b) => b.classList.toggle('active', b === btn));
          validateAndEnableNext(step);
        });
      });
      break;
  }
}

function validateAndEnableNext(step) {
  const nextBtn = document.getElementById('onboarding-next');
  if (nextBtn) {
    nextBtn.disabled = !step.validate(onboardingData);
  }
}

function goBack() {
  if (currentStepIndex > 0) {
    currentStepIndex--;
    drawStep();
  }
}

function goNext() {
  const step = ONBOARDING_STEPS[currentStepIndex];
  if (step.validate(onboardingData)) {
    currentStepIndex++;
    drawStep();
  }
}

function finishOnboarding() {
  // Save all onboarding data to profile
  store.update((s) => {
    s.profile.onboardingComplete = true;
    s.profile.onboardingCompletedAt = new Date().toISOString();
    s.profile.proficiencyLevel = onboardingData.proficiency;
    s.profile.targetBand = onboardingData.targetBand;
    s.profile.examDate = onboardingData.examDate || s.profile.examDate;
    s.profile.dailyGoalMinutes = onboardingData.dailyGoalMinutes || s.profile.dailyGoalMinutes;
    s.profile.weakestModule = onboardingData.weakestModule;
    s.profile.prepType = onboardingData.prepType || s.profile.prepType;
  });

  store.touchStreak();
  showToast('Welcome to IELTS PRO! Your personalized plan is ready.', 'success');

  if (onResolve) onResolve({ completed: true, data: onboardingData });
}

// Step Renderers
function renderWelcomeStep() {
  return `
    <div class="onboarding-welcome">
      <div class="onboarding-illustration">
        ${iconSvg('award', 80)}
      </div>
      <div class="onboarding-features">
        <div class="feature-row">
          ${iconSvg('book-open', 24)}
          <div>
            <strong>Reading Academy</strong>
            <span>12 question types, split-screen exam</span>
          </div>
        </div>
        <div class="feature-row">
          ${iconSvg('headphones', 24)}
          <div>
            <strong>Listening Academy</strong>
            <span>4 sections, audio + demo speech mode</span>
          </div>
        </div>
        <div class="feature-row">
          ${iconSvg('pen-tool', 24)}
          <div>
            <strong>Writing Academy</strong>
            <span>Task 1 charts/letters, Task 2 essays</span>
          </div>
        </div>
        <div class="feature-row">
          ${iconSvg('mic', 24)}
          <div>
            <strong>Speaking Academy</strong>
            <span>Parts 1-3, timers, recording, AI feedback</span>
          </div>
        </div>
        <div class="feature-row">
          ${iconSvg('sparkles', 24)}
          <div>
            <strong>Vocabulary Builder</strong>
            <span>SRS flashcards, Bengali, collections</span>
          </div>
        </div>
        <div class="feature-row">
          ${iconSvg('graduation-cap', 24)}
          <div>
            <strong>Grammar Academy</strong>
            <span>14 lessons, 6 quizzes, mistake tracking</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderProficiencyStep(data) {
  const levels = [
    { value: 'A1', label: 'Beginner (A1)', desc: 'Basic phrases, simple interactions' },
    { value: 'A2', label: 'Elementary (A2)', desc: 'Simple sentences, familiar topics' },
    { value: 'B1', label: 'Intermediate (B1)', desc: 'Main points of standard input' },
    { value: 'B2', label: 'Upper Intermediate (B2)', desc: 'Complex text, fluent interaction' },
    { value: 'C1', label: 'Advanced (C1)', desc: 'Demanding texts, spontaneous expression' },
    { value: 'C2', label: 'Proficient (C2)', desc: 'Near-native, nuanced understanding' }
  ];

  return `
    <div class="options-grid">
      ${levels.map((level) => `
        <button type="button" class="option-card ${data.proficiency === level.value ? 'active' : ''}"
                data-proficiency="${level.value}">
          <div class="option-badge">${escapeHtml(level.value)}</div>
          <div class="option-label">${escapeHtml(level.label)}</div>
          <div class="option-desc">${escapeHtml(level.desc)}</div>
        </button>
      `).join('')}
    </div>
  `;
}

function renderTargetStep(data) {
  const bands = [5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];

  return `
    <div class="options-grid bands-grid">
      ${bands.map((band) => `
        <button type="button" class="option-card band-card ${data.targetBand === band ? 'active' : ''}"
                data-target-band="${band}">
          <div class="band-value">Band ${band.toFixed(1)}</div>
          <div class="band-desc">${getBandDescription(band)}</div>
        </button>
      `).join('')}
    </div>
  `;
}

function getBandDescription(band) {
  if (band <= 5.5) return 'Modest user';
  if (band <= 6.5) return 'Competent user';
  if (band <= 7.5) return 'Good user';
  if (band <= 8.5) return 'Very good user';
  return 'Expert user';
}

function renderExamDateStep(data) {
  const today = new Date();
  const quickDates = [
    { label: '1 Month', days: 30 },
    { label: '2 Months', days: 60 },
    { label: '3 Months', days: 90 },
    { label: '6 Months', days: 180 }
  ].map(({ label, days }) => {
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return { label, value: d.toISOString().slice(0, 10) };
  });

  return `
    <div class="onboarding-date-section">
      <div class="form-group">
        <label class="form-label" for="onboarding-exam-date">Select Date</label>
        <input id="onboarding-exam-date" class="input" type="date" min="${today.toISOString().slice(0, 10)}"
               value="${escapeHtml(data.examDate || '')}" />
        <p class="form-hint">Optional — you can add or change this later in Settings</p>
      </div>

      <div class="quick-dates">
        <p class="text-sm text-muted mb-2">Or pick a quick option:</p>
        <div class="chip-scroll">
          ${quickDates.map((qd) => `
            <button type="button" class="chip ${data.examDate === qd.value ? 'active' : ''}"
                    data-quick-date="${qd.value}">
              ${escapeHtml(qd.label)}
            </button>
          `).join('')}
          <button type="button" class="chip" data-quick-date="">
            No Date Yet
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderDailyGoalStep(data) {
  const goals = [15, 30, 45, 60, 90, 120];

  return `
    <div class="onboarding-goal-section">
      <div class="options-grid goals-grid">
        ${goals.map((mins) => `
          <button type="button" class="option-card goal-card ${data.dailyGoalMinutes === mins ? 'active' : ''}"
                  data-daily-goal="${mins}">
            <div class="goal-time">${mins} min</div>
            <div class="goal-weekly">${Math.round(mins * 7 / 60)}h/week</div>
          </button>
        `).join('')}
      </div>

      <div class="form-group mt-4">
        <label class="form-label" for="onboarding-custom-goal">Custom (minutes per day)</label>
        <input id="onboarding-custom-goal" class="input" type="number" min="10" max="360"
               placeholder="e.g., 50" value="${escapeHtml(data.dailyGoalMinutes || '')}" />
        <p class="form-hint">Minimum 10 minutes, maximum 6 hours</p>
      </div>
    </div>
  `;
}

function renderWeakestModuleStep(data) {
  const modules = [
    { value: 'reading', label: 'Reading', icon: 'book-open', desc: 'Comprehension, speed, question types' },
    { value: 'listening', label: 'Listening', icon: 'headphones', desc: 'Audio processing, accents, note-taking' },
    { value: 'writing', label: 'Writing', icon: 'pen-tool', desc: 'Task 1 visuals/letters, Task 2 essays' },
    { value: 'speaking', label: 'Speaking', icon: 'mic', desc: 'Fluency, vocabulary, pronunciation' },
    { value: 'grammar', label: 'Grammar', icon: 'graduation-cap', desc: 'Accuracy, range, complex structures' },
    { value: 'vocabulary', label: 'Vocabulary', icon: 'sparkles', desc: 'Academic lexis, collocations, precision' }
  ];

  return `
    <div class="options-grid modules-grid">
      ${modules.map((mod) => `
        <button type="button" class="option-card module-card ${data.weakestModule === mod.value ? 'active' : ''}"
                data-weakest="${mod.value}">
          <div class="module-icon">${iconSvg(mod.icon, 28)}</div>
          <div class="module-label">${escapeHtml(mod.label)}</div>
          <div class="module-desc">${escapeHtml(mod.desc)}</div>
        </button>
      `).join('')}
    </div>
  `;
}

function renderPrepTypeStep(data) {
  const types = [
    { value: 'Academic', label: 'Academic', desc: 'University admission, professional registration', icon: 'graduation-cap' },
    { value: 'General Training', label: 'General Training', desc: 'Work, migration, secondary education', icon: 'briefcase' }
  ];

  return `
    <div class="options-grid prep-grid">
      ${types.map((t) => `
        <button type="button" class="option-card prep-card ${data.prepType === t.value ? 'active' : ''}"
                data-prep-type="${t.value}">
          <div class="prep-icon">${iconSvg(t.icon, 32)}</div>
          <div class="prep-label">${escapeHtml(t.label)}</div>
          <div class="prep-desc">${escapeHtml(t.desc)}</div>
        </button>
      `).join('')}
    </div>
  `;
}

function renderCompleteStep(data) {
  return `
    <div class="onboarding-complete">
      <div class="completion-icon">${iconSvg('check-circle', 64)}</div>
      <h2 class="completion-title">Your Plan is Ready!</h2>
      <p class="completion-subtitle">Based on your answers, we've created a personalized study plan.</p>

      <div class="plan-preview">
        <div class="plan-item">
          ${iconSvg('target', 20)}
          <div>
            <strong>Target: Band ${escapeHtml(data.targetBand)}</strong>
            <span class="text-sm text-muted">${escapeHtml(data.prepType)} • ${escapeHtml(data.proficiency)} level</span>
          </div>
        </div>
        <div class="plan-item">
          ${iconSvg('clock', 20)}
          <div>
            <strong>Daily Goal: ${escapeHtml(data.dailyGoalMinutes)} minutes</strong>
            <span class="text-sm text-muted">${Math.round(data.dailyGoalMinutes * 7 / 60)} hours per week</span>
          </div>
        </div>
        <div class="plan-item">
          ${iconSvg('alert-triangle', 20)}
          <div>
            <strong>Focus Area: ${escapeHtml(data.weakestModule.charAt(0).toUpperCase() + data.weakestModule.slice(1))}</strong>
            <span class="text-sm text-muted">Prioritized in your recommendations</span>
          </div>
        </div>
        ${data.examDate ? `
        <div class="plan-item">
          ${iconSvg('calendar', 20)}
          <div>
            <strong>Exam Target: ${escapeHtml(data.examDate)}</strong>
            <span class="text-sm text-muted">${calculateDaysLeft(data.examDate)} days to prepare</span>
          </div>
        </div>
        ` : ''}
      </div>

      <p class="text-sm text-muted mt-4">You can adjust these anytime in Profile & Settings.</p>
    </div>
  `;
}

function calculateDaysLeft(dateStr) {
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}