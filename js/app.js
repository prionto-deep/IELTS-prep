// IELTS PRO Main Application Bootstrapper & Navigation Shell
import { store } from './storage.js';
import { router } from './router.js';
import { hydrateIcons, iconSvg } from './icons.js';
import { escapeHtml, todayKey, daysUntil, closeModal } from './utils.js';
import { openGlobalSearch } from './search.js';
import { renderDashboard } from './dashboard.js';
import { renderNewsroom } from './newsroom.js';
import { renderReading } from './reading.js';
import { renderListening } from './listening.js';
import { renderWriting } from './writing.js';
import { renderSpeaking } from './speaking.js';
import { renderVocabulary } from './vocabulary.js';
import { renderGrammar } from './grammar.js';
import { renderDailyChallenge } from './challenge.js';
import { renderMockTests } from './mock-tests.js';
import { renderLibrary } from './library.js';
import { renderPlanner } from './planner.js';
import { renderSettings, applyTheme } from './settings.js';

const NAV_GROUPS = [
  {
    section: 'Overview',
    items: [
      { path: '/dashboard', label: 'Dashboard', icon: 'home', subtitle: 'Personalized IELTS overview & daily goals', render: renderDashboard },
      { path: '/challenge', label: 'Daily Challenge', icon: 'flame', subtitle: 'Six-skill daily tasks & streaks', render: renderDailyChallenge },
      { path: '/planner', label: 'Study Planner', icon: 'calendar', subtitle: 'Weekly schedule & smart recommendations', render: renderPlanner }
    ]
  },
  {
    section: 'Read & Build Lexis',
    items: [
      { path: '/newsroom', label: 'Global Newsroom', icon: 'newspaper', subtitle: 'Bangladesh & international trusted press', render: renderNewsroom },
      { path: '/vocabulary', label: 'Vocabulary Builder', icon: 'sparkles', subtitle: 'SRS flashcards, Bengali meanings & collections', render: renderVocabulary },
      { path: '/grammar', label: 'Grammar Academy', icon: 'graduation-cap', subtitle: '14 IELTS grammar lessons & quizzes', render: renderGrammar }
    ]
  },
  {
    section: 'IELTS Modules',
    items: [
      { path: '/reading', label: 'Reading Academy', icon: 'book-open', subtitle: 'Academic & General Training split-screen practice', render: renderReading },
      { path: '/listening', label: 'Listening Academy', icon: 'headphones', subtitle: '4 sections with audio & demo speech mode', render: renderListening },
      { path: '/writing', label: 'Writing Academy', icon: 'pen-tool', subtitle: 'Task 1 visuals/letters, Task 2 essays & feedback', render: renderWriting },
      { path: '/speaking', label: 'Speaking Academy', icon: 'mic', subtitle: 'Parts 1–3 timers, cue cards & voice recorder', render: renderSpeaking },
      { path: '/mock-tests', label: 'Mock Tests', icon: 'clipboard-check', subtitle: 'Timed multi-module IELTS simulations', render: renderMockTests }
    ]
  },
  {
    section: 'Workspace',
    items: [
      { path: '/library', label: 'Personal Library', icon: 'bookmark', subtitle: 'Saved articles, notes, drafts & recordings', render: renderLibrary },
      { path: '/settings', label: 'Profile & Settings', icon: 'settings', subtitle: 'Goals, themes, backups & optional Supabase sync', render: renderSettings }
    ]
  }
];

function buildSidebar() {
  const navEl = document.getElementById('sidebar-nav');
  if (!navEl) return;

  navEl.innerHTML = NAV_GROUPS.map(
    (grp) => `
    <div class="nav-section-title">${escapeHtml(grp.section)}</div>
    <ul class="nav-list">
      ${grp.items
        .map(
          (item) => `
        <li>
          <button type="button" class="nav-item-btn" data-nav-path="${item.path}" title="${escapeHtml(item.label)}">
            ${iconSvg(item.icon, 18)}
            <span class="nav-label">${escapeHtml(item.label)}</span>
          </button>
        </li>
      `
        )
        .join('')}
    </ul>
  `
  ).join('');

  navEl.querySelectorAll('[data-nav-path]').forEach((btn) => {
    btn.addEventListener('click', () => {
      router.navigate(btn.getAttribute('data-nav-path'));
    });
  });
}

function updateHeaderAndFooter() {
  const st = store.getState();
  const today = todayKey();
  const streakEl = document.getElementById('header-streak-count');
  const minsEl = document.getElementById('header-study-minutes');
  const themeBtn = document.getElementById('theme-toggle-btn');
  const footerCard = document.getElementById('sidebar-footer-card');

  if (streakEl) streakEl.textContent = `${st.streak.current}d`;
  if (minsEl) minsEl.textContent = `${st.streak.dailyMinutesByDate?.[today] || 0}m`;

  if (themeBtn) {
    const isDark = st.settings.theme === 'dark';
    themeBtn.innerHTML = `<span class="icon" data-icon="${isDark ? 'sun' : 'moon'}"></span>`;
    hydrateIcons(themeBtn);
  }

  if (footerCard) {
    const daysLeft = daysUntil(st.profile.examDate);
    footerCard.innerHTML = `
      <div class="meta-row">
        <span style="font-weight:700;color:#FFF">${escapeHtml(st.profile.prepType)}</span>
        <span class="badge" style="background:rgba(20,184,166,0.22);color:#5EEAD4;border:none">Goal ${Number(st.profile.targetBand).toFixed(1)}</span>
      </div>
      <div style="color:var(--text-sidebar-muted)">
        ${daysLeft !== null && daysLeft >= 0 ? `${daysLeft} days to target exam` : 'Guest Mode (LocalStorage)'}
      </div>
    `;
  }
}

function initShellControls() {
  const shell = document.getElementById('app-shell');
  const collapseBtn = document.getElementById('sidebar-collapse-btn');
  const expandBtn = document.getElementById('desktop-expand-btn');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const backdrop = document.getElementById('sidebar-backdrop');
  const themeBtn = document.getElementById('theme-toggle-btn');
  const searchBtn = document.getElementById('global-search-trigger');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalBackdrop = document.getElementById('modal-backdrop');

  const st = store.getState();
  applyTheme(st.settings.theme);
  if (st.settings.sidebarCollapsed && shell) {
    shell.classList.add('sidebar-collapsed');
  }

  collapseBtn?.addEventListener('click', () => {
    shell?.classList.add('sidebar-collapsed');
    store.update((s) => { s.settings.sidebarCollapsed = true; }, { notify: false });
  });

  expandBtn?.addEventListener('click', () => {
    shell?.classList.remove('sidebar-collapsed');
    store.update((s) => { s.settings.sidebarCollapsed = false; }, { notify: false });
  });

  mobileBtn?.addEventListener('click', () => {
    shell?.classList.add('mobile-nav-open');
  });

  backdrop?.addEventListener('click', () => {
    shell?.classList.remove('mobile-nav-open');
  });

  themeBtn?.addEventListener('click', () => {
    const next = store.getState().settings.theme === 'dark' ? 'light' : 'dark';
    store.update((s) => { s.settings.theme = next; });
    applyTheme(next);
  });

  searchBtn?.addEventListener('click', openGlobalSearch);

  modalCloseBtn?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openGlobalSearch();
    } else if (e.key === 'Escape') {
      closeModal();
      shell?.classList.remove('mobile-nav-open');
    }
  });
}

function initStudyMinuteTracker() {
  setInterval(() => {
    if (document.visibilityState === 'visible') {
      store.recordStudyMinutes(1);
    }
  }, 60000);
}

function bootstrap() {
  buildSidebar();
  hydrateIcons(document);
  initShellControls();
  updateHeaderAndFooter();

  store.subscribe(() => updateHeaderAndFooter());

  for (const grp of NAV_GROUPS) {
    for (const item of grp.items) {
      router.register(item.path, {
        title: item.label,
        subtitle: item.subtitle,
        render: item.render
      });
    }
  }

  router.onNavigate = (activePath) => {
    document.querySelectorAll('[data-nav-path]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-nav-path') === activePath);
    });
    document.getElementById('app-shell')?.classList.remove('mobile-nav-open');
  };

  router.start();
  initStudyMinuteTracker();
}

bootstrap();
