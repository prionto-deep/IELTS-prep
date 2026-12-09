// IELTS Mock Tests: Timed Multi-Module Simulation & History
import { store } from './storage.js';
import { router } from './router.js';
import { READING_PASSAGES } from '../data/reading-tests.js';
import { LISTENING_SECTIONS } from '../data/listening-tests.js';
import { WRITING_PROMPTS } from '../data/writing-prompts.js';
import {
  escapeHtml,
  formatTimer,
  formatDate,
  convertRawScoreToBand,
  isAnswerCorrect,
  roundToHalfBand,
  countWords,
  showToast
} from './utils.js';
import { iconSvg } from './icons.js';

const MOCK_SUITES = [
  {
    id: 'mock-ac-1',
    title: 'Academic IELTS Simulation Test A',
    track: 'Academic',
    durationMinutes: 45,
    listeningId: 'list-sec-3',
    readingId: 'read-ac-1',
    writingId: 'w-t2-opinion',
    description: 'Timed 3-part simulation pairing Academic Listening Section 3, Academic Reading Passage 1, and Task 2 Essay Writing.'
  },
  {
    id: 'mock-gt-1',
    title: 'General Training IELTS Simulation Test B',
    track: 'General Training',
    durationMinutes: 45,
    listeningId: 'list-sec-1',
    readingId: 'read-gt-2',
    writingId: 'w-gt1-formal',
    description: 'Timed simulation combining Social Listening Section 1, Workplace Reading Section 3, and Formal Letter Writing.'
  }
];

function collectSectionQuestions(section) {
  const qs = [];
  for (const g of section.groups) {
    const arr = g.fields || g.questions || [];
    for (const q of arr) {
      qs.push({
        id: q.id,
        prompt: q.prompt || `${q.label}`,
        options: q.options || g.options || null,
        answer: q.answer,
        explanation: q.explanation,
        type: g.type
      });
    }
  }
  return qs;
}

export function renderMockTests(container) {
  let activeMock = null;
  let stage = 'listening'; // 'listening' | 'reading' | 'writing' | 'summary'
  let listeningAns = {};
  let readingAns = {};
  let writingText = '';
  let remainingSec = 2700;
  let timerId = null;
  let resultReport = null;

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startMock(suite) {
    stopTimer();
    activeMock = suite;
    stage = 'listening';
    listeningAns = {};
    readingAns = {};
    writingText = '';
    remainingSec = suite.durationMinutes * 60;
    resultReport = null;

    timerId = setInterval(() => {
      if (!activeMock || stage === 'summary') return;
      remainingSec -= 1;
      const el = container.querySelector('#mock-timer');
      if (el) el.textContent = formatTimer(Math.max(0, remainingSec));
      if (remainingSec <= 0) finishMock();
    }, 1000);
    draw();
  }

  function finishMock() {
    stopTimer();
    const lSec = LISTENING_SECTIONS.find((s) => s.id === activeMock.listeningId);
    const rPas = READING_PASSAGES.find((p) => p.id === activeMock.readingId);
    const wPro = WRITING_PROMPTS.find((w) => w.id === activeMock.writingId);

    const lQs = collectSectionQuestions(lSec);
    const rQs = collectSectionQuestions(rPas);
    const lCorrect = lQs.filter((q) => isAnswerCorrect(listeningAns[q.id], q.answer)).length;
    const rCorrect = rQs.filter((q) => isAnswerCorrect(readingAns[q.id], q.answer)).length;

    const lBand = convertRawScoreToBand(lCorrect, lQs.length, 'Listening');
    const rBand = convertRawScoreToBand(rCorrect, rQs.length, rPas.track);
    const compositeObjective = roundToHalfBand((lBand + rBand) / 2);
    const wc = countWords(writingText);

    resultReport = {
      id: `mk-${Date.now()}`,
      title: activeMock.title,
      track: activeMock.track,
      listeningScore: `${lCorrect}/${lQs.length}`,
      readingScore: `${rCorrect}/${rQs.length}`,
      listeningBand: lBand,
      readingBand: rBand,
      compositeBand: compositeObjective,
      writingWords: wc,
      writingMin: wPro.minWords,
      completedAt: new Date().toISOString()
    };

    stage = 'summary';
    store.update((s) => {
      s.mockTests.history.unshift(resultReport);
      if (wc > 20) {
        s.writing.submissions.unshift({
          id: `ws-mk-${Date.now()}`,
          promptId: wPro.id,
          module: wPro.module,
          subtype: wPro.subtype,
          title: `[Mock] ${wPro.title}`,
          essayText: writingText,
          wordCount: wc,
          aiFeedback: null,
          submittedAt: resultReport.completedAt
        });
      }
    });
    store.touchStreak();
    store.recordStudyMinutes(Math.max(10, activeMock.durationMinutes - Math.floor(remainingSec / 60)));
    showToast(`Mock Simulation Completed! Est. Listening/Reading Composite: ${compositeObjective}`, 'success');
    draw();
  }

  function renderSimpleQuestionList(questions, ansMap, attrName) {
    return questions
      .map((q, idx) => {
        const val = ansMap[q.id] || '';
        const opts = q.options;
        return `
        <div class="question-card">
          <div class="text-sm font-semibold mb-2">Q${idx + 1}. ${escapeHtml(q.prompt)}</div>
          ${
            opts
              ? `<select class="select" data-${attrName}="${q.id}">
                  <option value="">— Select —</option>
                  ${opts.map((o) => `<option value="${escapeHtml(o)}" ${val === o ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}
                 </select>`
              : `<input type="text" class="input" data-${attrName}-txt="${q.id}" value="${escapeHtml(val)}" placeholder="Type exact answer..." />`
          }
        </div>
      `;
      })
      .join('');
  }

  function draw() {
    const st = store.getState();

    if (activeMock && stage === 'summary' && resultReport) {
      container.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">Mock Simulation Report</h1>
            <p class="page-subtitle">${escapeHtml(resultReport.title)}</p>
          </div>
          <div class="flex gap-2">
            <button id="mk-go-speaking" type="button" class="btn btn-accent">Continue to Speaking Part 2</button>
            <button id="mk-back" type="button" class="btn btn-primary">All Mock Tests</button>
          </div>
        </div>

        <div class="alert alert-info mb-4">
          <div><strong>Unofficial Simulation Result:</strong> Listening + Reading Objective Composite Band is <strong>${resultReport.compositeBand.toFixed(1)}</strong>. Writing is recorded (${resultReport.writingWords} words); submit it in Writing Academy for AI review if configured.</div>
        </div>

        <div class="grid grid-4">
          <div class="card stat-card"><span class="stat-label">Objective Composite</span><div class="stat-value" style="color:var(--color-secondary)">${resultReport.compositeBand.toFixed(1)}</div></div>
          <div class="card stat-card"><span class="stat-label">Listening</span><div class="stat-value">${resultReport.listeningBand.toFixed(1)}</div><span class="text-xs text-muted">${resultReport.listeningScore} raw</span></div>
          <div class="card stat-card"><span class="stat-label">Reading</span><div class="stat-value">${resultReport.readingBand.toFixed(1)}</div><span class="text-xs text-muted">${resultReport.readingScore} raw</span></div>
          <div class="card stat-card"><span class="stat-label">Writing Draft</span><div class="stat-value">${resultReport.writingWords}w</div><span class="text-xs text-muted">Target ${resultReport.writingMin}+w</span></div>
        </div>
      `;
      container.querySelector('#mk-go-speaking').addEventListener('click', () => router.navigate('/speaking', { part: '2' }));
      container.querySelector('#mk-back').addEventListener('click', () => {
        activeMock = null;
        draw();
      });
      return;
    }

    if (activeMock) {
      const lSec = LISTENING_SECTIONS.find((s) => s.id === activeMock.listeningId);
      const rPas = READING_PASSAGES.find((p) => p.id === activeMock.readingId);
      const wPro = WRITING_PROMPTS.find((w) => w.id === activeMock.writingId);

      container.innerHTML = `
        <div class="exam-topbar">
          <div>
            <div class="font-bold">${escapeHtml(activeMock.title)}</div>
            <div class="tabs mt-2">
              <button type="button" class="tab-btn ${stage === 'listening' ? 'active' : ''}" data-mk-stage="listening">1. Listening</button>
              <button type="button" class="tab-btn ${stage === 'reading' ? 'active' : ''}" data-mk-stage="reading">2. Reading</button>
              <button type="button" class="tab-btn ${stage === 'writing' ? 'active' : ''}" data-mk-stage="writing">3. Writing</button>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="timer-pill">${iconSvg('clock', 15)} <span id="mock-timer">${formatTimer(remainingSec)}</span></span>
            <button id="mk-finish" type="button" class="btn btn-primary btn-sm">${iconSvg('check-circle', 15)} Submit Mock Test</button>
          </div>
        </div>

        ${
          stage === 'listening'
            ? `
          <div class="card">
            <div class="flex justify-between items-center mb-3">
              <h2 class="section-title">${escapeHtml(lSec.title)}</h2>
              <button id="mk-play-l" type="button" class="btn btn-sm btn-accent">${iconSvg('volume-2', 15)} Play Demo Audio Script</button>
            </div>
            <p class="text-sm text-secondary mb-3">${escapeHtml(lSec.context)}</p>
            ${renderSimpleQuestionList(collectSectionQuestions(lSec), listeningAns, 'ml')}
            <button type="button" class="btn btn-primary mt-3" data-mk-stage="reading">Continue to Reading →</button>
          </div>
        `
            : stage === 'reading'
              ? `
          <div class="split-exam-grid">
            <div class="exam-pane">
              <h2 class="font-bold mb-2">${escapeHtml(rPas.title)}</h2>
              ${rPas.paragraphs.map((p) => `<p class="passage-paragraph"><span class="passage-para-label">${escapeHtml(p.label)}</span>${escapeHtml(p.text)}</p>`).join('')}
            </div>
            <div class="exam-pane">
              ${renderSimpleQuestionList(collectSectionQuestions(rPas), readingAns, 'mr')}
              <button type="button" class="btn btn-primary mt-3" data-mk-stage="writing">Continue to Writing →</button>
            </div>
          </div>
        `
              : `
          <div class="card">
            <h2 class="section-title mb-2">${escapeHtml(wPro.title)}</h2>
            <p class="text-sm mb-3" style="white-space:pre-line">${escapeHtml(wPro.prompt)}</p>
            <div class="text-xs text-muted mb-2">Current word count: <strong id="mk-wc">${countWords(writingText)}</strong> / ${wPro.minWords}+</div>
            <textarea id="mk-writing-box" class="writing-editor-box" placeholder="Write your full mock response here...">${escapeHtml(writingText)}</textarea>
            <div class="flex justify-between mt-3">
              <button type="button" class="btn btn-outline" data-mk-stage="reading">← Back to Reading</button>
              <button id="mk-finish-bottom" type="button" class="btn btn-primary">Finish &amp; Score Mock Test</button>
            </div>
          </div>
        `
        }
      `;

      container.querySelectorAll('[data-mk-stage]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.speechSynthesis?.cancel();
          stage = btn.getAttribute('data-mk-stage');
          draw();
        });
      });
      container.querySelector('#mk-finish')?.addEventListener('click', finishMock);
      container.querySelector('#mk-finish-bottom')?.addEventListener('click', finishMock);

      container.querySelector('#mk-play-l')?.addEventListener('click', () => {
        if (!('speechSynthesis' in window)) return showToast('Speech synthesis unavailable in this browser.', 'warning');
        window.speechSynthesis.cancel();
        const combined = lSec.transcript.map((t) => `${t.speaker} says: ${t.text}`).join('. ');
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(combined));
        showToast('Playing Demo Mode audio track...', 'info');
      });

      container.querySelectorAll('[data-ml]').forEach((sel) => {
        sel.addEventListener('change', (e) => { listeningAns[e.target.getAttribute('data-ml')] = e.target.value; });
      });
      container.querySelectorAll('[data-ml-txt]').forEach((inp) => {
        inp.addEventListener('input', (e) => { listeningAns[e.target.getAttribute('data-ml-txt')] = e.target.value; });
      });
      container.querySelectorAll('[data-mr]').forEach((sel) => {
        sel.addEventListener('change', (e) => { readingAns[e.target.getAttribute('data-mr')] = e.target.value; });
      });
      container.querySelectorAll('[data-mr-txt]').forEach((inp) => {
        inp.addEventListener('input', (e) => { readingAns[e.target.getAttribute('data-mr-txt')] = e.target.value; });
      });
      container.querySelector('#mk-writing-box')?.addEventListener('input', (e) => {
        writingText = e.target.value;
        const wcEl = container.querySelector('#mk-wc');
        if (wcEl) wcEl.textContent = countWords(writingText);
      });
      return;
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">IELTS Mock Tests</h1>
          <p class="page-subtitle">Timed multi-module exam simulations combining Listening, Reading, and Writing under real time constraints.</p>
        </div>
      </div>

      <div class="grid grid-2 mb-4">
        ${MOCK_SUITES.map(
          (suite) => `
          <div class="card card-interactive">
            <div class="flex justify-between items-center mb-2">
              <span class="badge badge-primary">${escapeHtml(suite.track)}</span>
              <span class="badge">${suite.durationMinutes} mins</span>
            </div>
            <h2 style="font-size:1.15rem;font-weight:700" class="mb-2">${escapeHtml(suite.title)}</h2>
            <p class="text-sm text-secondary mb-4">${escapeHtml(suite.description)}</p>
            <button type="button" class="btn btn-primary" data-start-mock="${suite.id}">Start Timed Simulation</button>
          </div>
        `
        ).join('')}
      </div>

      <div class="card">
        <h2 class="section-title mb-3">Completed Mock Test History</h2>
        ${
          st.mockTests.history.length === 0
            ? '<div class="empty-state"><p>No full mock simulations completed yet.</p></div>'
            : `<table class="exam-table">
                <thead><tr><th>Date</th><th>Mock Test</th><th>Listening</th><th>Reading</th><th>Writing Words</th><th>Composite Est.</th></tr></thead>
                <tbody>
                  ${st.mockTests.history
                    .map(
                      (h) => `<tr><td>${escapeHtml(formatDate(h.completedAt))}</td><td><strong>${escapeHtml(h.title)}</strong></td><td>${h.listeningBand.toFixed(1)} (${h.listeningScore})</td><td>${h.readingBand.toFixed(1)} (${h.readingScore})</td><td>${h.writingWords}w</td><td><span class="badge badge-accent">Band ${h.compositeBand.toFixed(1)}</span></td></tr>`
                    )
                    .join('')}
                </tbody>
              </table>`
        }
      </div>
    `;

    container.querySelectorAll('[data-start-mock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const suite = MOCK_SUITES.find((s) => s.id === btn.getAttribute('data-start-mock'));
        if (suite) startMock(suite);
      });
    });
  }

  draw();
  return () => {
    stopTimer();
    window.speechSynthesis?.cancel();
  };
}
