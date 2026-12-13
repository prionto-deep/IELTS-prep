// Persistent LocalStorage state store + IndexedDB binary audio store
import { todayKey, daysAgoKey } from './utils.js';

export const STORAGE_KEY = 'ielts_pro_state_v1';

const DEFAULT_WEEKLY_SCHEDULE = [
  { id: 'mon', day: 'Monday', focus: 'Academic Reading + 10 Vocab Words', minutes: 45, done: false },
  { id: 'tue', day: 'Tuesday', focus: 'Global Newsroom + Listening Sec 1-2', minutes: 45, done: false },
  { id: 'wed', day: 'Wednesday', focus: 'Writing Task 2 Essay + Grammar Drill', minutes: 50, done: false },
  { id: 'thu', day: 'Thursday', focus: 'Speaking Cue Card + Listening Sec 3-4', minutes: 45, done: false },
  { id: 'fri', day: 'Friday', focus: 'Writing Task 1 Visual Report + Vocab SRS', minutes: 45, done: false },
  { id: 'sat', day: 'Saturday', focus: 'Timed Mock Test Section Review', minutes: 60, done: false },
  { id: 'sun', day: 'Sunday', focus: 'Weekly Error Analysis & Light News Reading', minutes: 30, done: false }
];

export function createInitialState() {
  const defaultExam = new Date();
  defaultExam.setDate(defaultExam.getDate() + 60);
  const examDate = defaultExam.toISOString().slice(0, 10);

  return {
    version: 1,
    profile: {
      displayName: 'IELTS Learner',
      email: '',
      prepType: 'Academic',
      targetBand: 7.5,
      currentEstimatedBand: 6.0,
      examDate,
      dailyGoalMinutes: 45
    },
    settings: {
      theme: 'light',
      sidebarCollapsed: false,
      preferredLanguage: 'en-bn',
      readerFontSize: 18,
      readerLineHeight: 1.75,
      readerTheme: 'light',
      notificationsEnabled: false,
      reminderTime: '20:00'
    },
    streak: {
      current: 1,
      best: 1,
      lastActiveDate: todayKey(),
      activeDates: [todayKey()],
      dailyMinutesByDate: {
        [todayKey()]: 0
      }
    },
    dailyTasks: {},
    dailyChallenge: {},
    news: {
      selectedPublisherId: 'bbc-news',
      cachedFeeds: {},
      savedArticles: [],
      readArticles: [],
      articleNotes: {},
      articleHighlights: {}
    },
    vocabulary: {
      customWords: [],
      progressById: {},
      collections: ['Academic Core', 'High-Value Essay Words', 'Newsroom Captures'],
      wordCollections: {},
      personalNotes: {},
      dailyLearnedDates: {}
    },
    reading: {
      history: [],
      highlightsByPassage: {},
      notesByPassage: {}
    },
    listening: {
      history: []
    },
    writing: {
      draftsByPrompt: {},
      submissions: []
    },
    speaking: {
      recordingsMeta: [],
      notesByPrompt: {},
      saveRecordingsLocally: false
    },
    grammar: {
      completedLessonIds: [],
      favouriteLessonIds: [],
      quizHistory: []
    },
    mockTests: {
      history: []
    },
    planner: {
      weeklySchedule: structuredClone(DEFAULT_WEEKLY_SCHEDULE)
    },
    supabaseConfig: {
      url: '',
      anonKey: '',
      userEmail: '',
      lastSyncAt: null
    }
  };
}

function deepMergeDefaults(target, defaults) {
  if (!target || typeof target !== 'object') return structuredClone(defaults);
  const out = Array.isArray(defaults) ? [...target] : { ...defaults, ...target };
  if (!Array.isArray(defaults)) {
    for (const key of Object.keys(defaults)) {
      if (
        defaults[key] &&
        typeof defaults[key] === 'object' &&
        !Array.isArray(defaults[key])
      ) {
        out[key] = deepMergeDefaults(target[key], defaults[key]);
      } else if (target[key] === undefined) {
        out[key] = structuredClone(defaults[key]);
      }
    }
  }
  return out;
}

class StateStore {
  constructor() {
    this.listeners = new Set();
    this.state = this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createInitialState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw);
      return deepMergeDefaults(parsed, createInitialState());
    } catch {
      return createInitialState();
    }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.warn('[storage] Failed to persist state:', err);
    }
  }

  getState() {
    return this.state;
  }

  update(mutator, { notify = true } = {}) {
    mutator(this.state);
    this.save();
    if (notify) {
      for (const fn of this.listeners) {
        try {
          fn(this.state);
        } catch (err) {
          console.error('[storage listener error]', err);
        }
      }
    }
    return this.state;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  touchStreak() {
    const today = todayKey();
    const yesterday = daysAgoKey(1);
    this.update((s) => {
      if (!s.streak.activeDates.includes(today)) {
        s.streak.activeDates.push(today);
        if (s.streak.lastActiveDate === yesterday) {
          s.streak.current += 1;
        } else if (s.streak.lastActiveDate !== today) {
          s.streak.current = 1;
        }
        s.streak.best = Math.max(s.streak.best, s.streak.current);
        s.streak.lastActiveDate = today;
      }
    });
  }

  recordStudyMinutes(minutes = 1) {
    const today = todayKey();
    this.update((s) => {
      s.streak.dailyMinutesByDate[today] = (s.streak.dailyMinutesByDate[today] || 0) + minutes;
      if (!s.streak.activeDates.includes(today)) {
        s.streak.activeDates.push(today);
      }
      s.streak.lastActiveDate = today;
    });
  }

  exportJson() {
    return JSON.stringify(this.state, null, 2);
  }

  importJson(rawJson) {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object' || !parsed.profile) {
      throw new Error('Invalid IELTS PRO backup JSON structure.');
    }

    // Schema validation - ensure all required state sections exist
    const requiredSections = [
      'version', 'profile', 'settings', 'streak', 'dailyTasks', 'dailyChallenge',
      'news', 'vocabulary', 'reading', 'listening', 'writing', 'speaking',
      'grammar', 'mockTests', 'planner', 'supabaseConfig'
    ];

    const missingSections = requiredSections.filter(section => !(section in parsed));
    if (missingSections.length > 0) {
      throw new Error(`Invalid backup: missing required state sections: ${missingSections.join(', ')}`);
    }

    // Validate profile structure
    const requiredProfileFields = ['displayName', 'prepType', 'targetBand', 'currentEstimatedBand', 'examDate', 'dailyGoalMinutes'];
    const missingProfileFields = requiredProfileFields.filter(field => !(field in parsed.profile));
    if (missingProfileFields.length > 0) {
      throw new Error(`Invalid backup: profile missing required fields: ${missingProfileFields.join(', ')}`);
    }

    // Validate settings structure
    const requiredSettingsFields = ['theme', 'sidebarCollapsed', 'preferredLanguage', 'readerFontSize', 'readerLineHeight', 'readerTheme', 'notificationsEnabled', 'reminderTime'];
    const missingSettingsFields = requiredSettingsFields.filter(field => !(field in parsed.settings));
    if (missingSettingsFields.length > 0) {
      throw new Error(`Invalid backup: settings missing required fields: ${missingSettingsFields.join(', ')}`);
    }

    this.state = deepMergeDefaults(parsed, createInitialState());
    this.save();
    for (const fn of this.listeners) fn(this.state);
  }

  resetAll() {
    this.state = createInitialState();
    this.save();
    for (const fn of this.listeners) fn(this.state);
  }
}

export const store = new StateStore();

// IndexedDB helper for large speaking audio blobs
const AUDIO_DB_NAME = 'ielts_pro_audio_db';
const AUDIO_STORE_NAME = 'recordings';

function openAudioDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(AUDIO_DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
        db.createObjectStore(AUDIO_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveAudioBlob(id, blob) {
  try {
    const db = await openAudioDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).put({ id, blob, savedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function getAudioBlob(id) {
  try {
    const db = await openAudioDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const req = tx.objectStore(AUDIO_STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result?.blob || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteAudioBlob(id) {
  try {
    const db = await openAudioDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore cleanup error
  }
}

export async function clearAllAudioBlobs() {
  try {
    const db = await openAudioDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}
