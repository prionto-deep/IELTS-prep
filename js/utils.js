// Core shared utilities for IELTS PRO

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeUrl(url) {
  if (!url) return '#';
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    return '#';
  }
  return '#';
}

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysAgoKey(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return todayKey(d);
}

export function formatDate(dateInput, options = { year: 'numeric', month: 'short', day: 'numeric' }) {
  if (!dateInput) return 'Date unavailable';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return String(dateInput);
  return parsed.toLocaleDateString(undefined, options);
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return '';
  const parsed = new Date(dateInput);
  if (Number.isNaN(parsed.getTime())) return '';
  const diffMs = Date.now() - parsed.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(parsed);
}

export function formatTimer(totalSeconds) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function formatMinutesReadable(minutes) {
  const mins = Math.max(0, Math.round(minutes || 0));
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function countWords(text) {
  if (!text) return 0;
  const trimmed = String(text).trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function debounce(fn, wait = 250) {
  let timer = null;
  return function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  };
}

export function roundToHalfBand(value) {
  const clamped = Math.max(0, Math.min(9, Number(value) || 0));
  return Math.round(clamped * 2) / 2;
}

/**
 * Converts raw score to an UNOFFICIAL estimated IELTS band using standard
 * 40-question Academic / General Training curves scaled proportionally.
 */
export function convertRawScoreToBand(correct, total, moduleType = 'Academic Reading') {
  if (!total || total <= 0) return 0;
  const scaled40 = Math.round((correct / total) * 40);

  if (moduleType === 'General Training Reading') {
    if (scaled40 >= 40) return 9.0;
    if (scaled40 >= 39) return 8.5;
    if (scaled40 >= 37) return 8.0;
    if (scaled40 >= 36) return 7.5;
    if (scaled40 >= 34) return 7.0;
    if (scaled40 >= 32) return 6.5;
    if (scaled40 >= 30) return 6.0;
    if (scaled40 >= 27) return 5.5;
    if (scaled40 >= 23) return 5.0;
    if (scaled40 >= 19) return 4.5;
    if (scaled40 >= 15) return 4.0;
    if (scaled40 >= 12) return 3.5;
    if (scaled40 >= 9) return 3.0;
    return scaled40 > 0 ? 2.5 : 0;
  }

  // Academic Reading & Listening standard curve
  if (scaled40 >= 39) return 9.0;
  if (scaled40 >= 37) return 8.5;
  if (scaled40 >= 35) return 8.0;
  if (scaled40 >= 33) return 7.5;
  if (scaled40 >= 30) return 7.0;
  if (scaled40 >= 27) return 6.5;
  if (scaled40 >= 23) return 6.0;
  if (scaled40 >= 19) return 5.5;
  if (scaled40 >= 15) return 5.0;
  if (scaled40 >= 13) return 4.5;
  if (scaled40 >= 10) return 4.0;
  if (scaled40 >= 6) return 3.5;
  if (scaled40 >= 4) return 3.0;
  return scaled40 > 0 ? 2.5 : 0;
}

export function normalizeAnswer(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]]/g, '')
    .replace(/\s+/g, ' ');
}

export function isAnswerCorrect(userAnswer, acceptedAnswers) {
  const normUser = normalizeAnswer(userAnswer);
  if (!normUser) return false;
  const list = Array.isArray(acceptedAnswers) ? acceptedAnswers : [acceptedAnswers];
  return list.some((ans) => normalizeAnswer(ans) === normUser);
}

export function showToast(message, type = 'info', duration = 3400) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');
  toast.setAttribute('aria-atomic', 'true');
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(6px)';
    toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
    setTimeout(() => toast.remove(), 200);
  }, duration);
}

// Focus trap manager for modals
let focusTrapCleanup = null;

export function openModal(title, bodyHtml, onReady) {
  const backdrop = document.getElementById('modal-backdrop');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  if (!backdrop || !titleEl || !bodyEl) return;

  titleEl.textContent = title;
  bodyEl.innerHTML = bodyHtml;
  backdrop.classList.remove('hidden');

  // Focus trap implementation
  const modal = backdrop.querySelector('.modal-dialog');
  if (modal) {
    const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusable = modal.querySelectorAll(focusableSelectors);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    const handleTab = (e) => {
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };

    document.addEventListener('keydown', handleTab);
    document.addEventListener('keydown', handleEscape);
    focusTrapCleanup = () => {
      document.removeEventListener('keydown', handleTab);
      document.removeEventListener('keydown', handleEscape);
    };

    first?.focus();
  }

  if (typeof onReady === 'function') {
    onReady(bodyEl);
  }
}

export function closeModal() {
  const backdrop = document.getElementById('modal-backdrop');
  const bodyEl = document.getElementById('modal-body');
  if (backdrop) backdrop.classList.add('hidden');
  if (bodyEl) bodyEl.innerHTML = '';
  if (focusTrapCleanup) {
    focusTrapCleanup();
    focusTrapCleanup = null;
  }
}

export function downloadFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function csvEscape(val) {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function speakText(text, rate = 1) {
  if (!('speechSynthesis' in window)) {
    showToast('Speech pronunciation is not supported in this browser.', 'warning');
    return false;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = 'en-GB';
  utter.rate = rate;
  window.speechSynthesis.speak(utter);
  return true;
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
