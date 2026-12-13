import test from 'node:test';
import assert from 'node:assert/strict';

// Minimal DOM & Browser Globals Mock so every ES module renderer can be smoke-tested in Node
function makeElement(tag = 'div') {
  const attrs = new Map();
  const listeners = new Map();
  const classSet = new Set();
  const el = {
    tagName: tag.toUpperCase(),
    id: '',
    value: '',
    checked: false,
    disabled: false,
    _innerHTML: '',
    style: {},
    children: [],
    classList: {
      add: (...c) => c.forEach((x) => classSet.add(x)),
      remove: (...c) => c.forEach((x) => classSet.delete(x)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classSet.has(c)) classSet.delete(c);
          else classSet.add(c);
        } else if (force) classSet.add(c);
        else classSet.delete(c);
      },
      contains: (c) => classSet.has(c)
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => attrs.get(k) ?? null,
    removeAttribute: (k) => attrs.delete(k),
    addEventListener: (type, fn) => {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    dispatchEvent: (ev) => {
      for (const fn of listeners.get(ev.type) || []) fn(ev);
    },
    appendChild: (child) => {
      el.children.push(child);
      return child;
    },
    remove: () => {},
    focus: () => {},
    scrollIntoView: () => {},
    setSelectionRange: () => {},
    closest: () => null,
    querySelector(sel) {
      if (typeof sel === 'string' && sel.startsWith('#')) {
        const id = sel.slice(1);
        if (this._innerHTML.includes(`id="${id}"`) || this._innerHTML.includes(`id='${id}'`)) {
          return makeElement('div');
        }
        return null;
      }
      return makeElement('div');
    },
    querySelectorAll: () => [],
    get innerHTML() {
      return this._innerHTML;
    },
    set innerHTML(val) {
      this._innerHTML = String(val);
    }
  };
  return el;
}

const memStorage = new Map();
globalThis.localStorage = {
  getItem: (k) => (memStorage.has(k) ? memStorage.get(k) : null),
  setItem: (k, v) => memStorage.set(k, String(v)),
  removeItem: (k) => memStorage.delete(k),
  clear: () => memStorage.clear()
};

globalThis.window = {
  location: { origin: 'http://127.0.0.1:8888', hash: '#/dashboard', replace: () => {} },
  addEventListener: () => {},
  scrollTo: () => {},
  getSelection: () => ({ toString: () => '' })
};

globalThis.document = {
  title: '',
  visibilityState: 'visible',
  documentElement: makeElement('html'),
  body: makeElement('body'),
  createElement: (tag) => makeElement(tag),
  getElementById: (id) => {
    const e = makeElement('div');
    e.id = id;
    return e;
  },
  querySelectorAll: () => [],
  addEventListener: () => {}
};

globalThis.fetch = async (url) => {
  if (String(url).includes('/api/news')) {
    return {
      ok: true,
      headers: { get: () => 'application/json' },
      json: async () => ({
        status: 'unavailable',
        reason: 'Mock offline test fallback',
        articles: []
      })
    };
  }
  return { ok: false, headers: { get: () => '' }, json: async () => ({}) };
};

test('All 13 IELTS PRO view modules import and render cleanly without runtime exceptions', async () => {
  const { renderDashboard } = await import('../js/dashboard.js');
  const { renderNewsroom } = await import('../js/newsroom.js');
  const { renderVocabulary } = await import('../js/vocabulary.js');
  const { renderReading } = await import('../js/reading.js');
  const { renderListening } = await import('../js/listening.js');
  const { renderWriting } = await import('../js/writing.js');
  const { renderSpeaking } = await import('../js/speaking.js');
  const { renderGrammar } = await import('../js/grammar.js');
  const { renderDailyChallenge } = await import('../js/challenge.js');
  const { renderMockTests } = await import('../js/mock-tests.js');
  const { renderLibrary } = await import('../js/library.js');
  const { renderPlanner } = await import('../js/planner.js');
  const { renderSettings } = await import('../js/settings.js');
  const { openGlobalSearch } = await import('../js/search.js');

  const views = [
    ['Dashboard', renderDashboard, 'Daily Learning Tasks'],
    ['Newsroom', renderNewsroom, 'Global Newsroom'],
    ['Vocabulary', renderVocabulary, 'IELTS Vocabulary Builder'],
    ['Reading', renderReading, 'IELTS Reading Academy'],
    ['Listening', renderListening, 'IELTS Listening Academy'],
    ['Writing', renderWriting, 'IELTS Writing Academy'],
    ['Speaking', renderSpeaking, 'IELTS Speaking Academy'],
    ['Grammar', renderGrammar, 'Grammar Academy'],
    ['Daily Challenge', renderDailyChallenge, 'Daily IELTS Challenge'],
    ['Mock Tests', renderMockTests, 'IELTS Mock Tests'],
    ['Personal Library', renderLibrary, 'Personal Library'],
    ['Study Planner', renderPlanner, 'Study Planner'],
    ['Settings', renderSettings, 'Profile &amp; Settings']
  ];

  for (const [name, renderer, expectedText] of views) {
    const container = makeElement('main');
    let cleanup = null;
    try {
      cleanup = renderer(container, new URLSearchParams());
      assert.ok(
        container.innerHTML.includes(expectedText),
        `${name} rendered HTML should include "${expectedText}"`
      );
    } finally {
      if (typeof cleanup === 'function') cleanup();
    }
  }

  // Test Global Search opens cleanly
  assert.doesNotThrow(() => openGlobalSearch());
});

test('Deep-linked query parameters render active passage, writing prompt, grammar lesson, and speaking cue card', async () => {
  const { renderReading } = await import('../js/reading.js');
  const { renderListening } = await import('../js/listening.js');
  const { renderWriting } = await import('../js/writing.js');
  const { renderSpeaking } = await import('../js/speaking.js');
  const { renderGrammar } = await import('../js/grammar.js');

  const rBox = makeElement('main');
  let rClean = null;
  try {
    rClean = renderReading(rBox, new URLSearchParams('passage=read-ac-3'));
    assert.ok(rBox.innerHTML.includes('flowchart-container'), 'Reading passage 3 should render flowchart completion');
  } finally {
    rClean?.();
  }

  const lBox = makeElement('main');
  let lClean = null;
  try {
    lClean = renderListening(lBox, new URLSearchParams('section=list-sec-2'));
    assert.ok(lBox.innerHTML.includes('Visitor Map Reference'), 'Listening section 2 should render map SVG');
  } finally {
    lClean?.();
  }

  const lTypesBox = makeElement('main');
  let lTypesClean = null;
  try {
    lTypesClean = renderListening(lTypesBox, new URLSearchParams('section=list-sec-4'));
    assert.ok(lTypesBox.innerHTML.includes('Summary Completion'));
    assert.ok(lTypesBox.innerHTML.includes('Table Completion'));
    assert.ok(lTypesBox.innerHTML.includes('Restoration Sequence'));
  } finally {
    lTypesClean?.();
  }

  const wBox = makeElement('main');
  let wClean = null;
  try {
    wClean = renderWriting(wBox, new URLSearchParams('prompt=w-ac1-line'));
    assert.ok(wBox.innerHTML.includes('Renewable Share of Electricity'), 'Writing Academic T1 should render line graph SVG');
  } finally {
    wClean?.();
  }

  const sBox = makeElement('main');
  let sClean = null;
  try {
    sClean = renderSpeaking(sBox, new URLSearchParams('part=2&card=cc-05'));
    assert.ok(sBox.innerHTML.includes('Part 2 Cue Card'), 'Speaking Part 2 should render cue card');
    assert.ok(sBox.innerHTML.includes('Save recordings to this browser'));
  } finally {
    sClean?.();
  }

  const gBox = makeElement('main');
  renderGrammar(gBox, new URLSearchParams('lesson=gr-conditionals'));
  assert.ok(gBox.innerHTML.includes('Conditionals'), 'Grammar should open requested lesson');
});
