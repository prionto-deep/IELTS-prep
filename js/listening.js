// IELTS Listening Academy: 4 Progressive Sections, Audio File + Interactive Speech Demo Mode
import { store } from './storage.js';
import { LISTENING_SECTIONS } from '../data/listening-tests.js';
import {
  escapeHtml,
  formatTimer,
  formatDate,
  convertRawScoreToBand,
  isAnswerCorrect,
  showToast,
  todayKey
} from './utils.js';
import { iconSvg } from './icons.js';

const L_TYPE_LABELS = {
  form_completion: 'Form Completion',
  multiple_choice: 'Multiple Choice',
  map_labelling: 'Map Labelling',
  matching: 'Matching',
  note_completion: 'Note Completion',
  summary_completion: 'Summary Completion',
  table_completion: 'Table Completion',
  flowchart_completion: 'Flow-chart Completion',
  sentence_completion: 'Sentence Completion',
  short_answer: 'Short Answer'
};

const SPEECH_VOICES = [
  { locale: 'en-GB', label: 'British English' },
  { locale: 'en-US', label: 'American English' },
  { locale: 'en-AU', label: 'Australian English' }
];

function flattenListeningQuestions(sec) {
  const flat = [];
  for (const grp of sec.groups) {
    const list = grp.fields || grp.questions || [];
    for (const q of list) {
      flat.push({ ...q, type: grp.type, prompt: q.prompt || `${q.label} (${q.prefix}...${q.suffix})` });
    }
  }
  return flat;
}

export function renderListening(container, params) {
  let isMounted = true;
  let viewMode = 'sections'; // 'sections' | 'player' | 'results' | 'history'
  let sessionMode = 'practice';
  let activeSection = null;
  let answers = {};
  let remainingSeconds = 600;
  let examTimerId = null;
  let lastResult = null;

  // Audio / Speech Demo state
  let audioMode = 'checking'; // 'checking' | 'file' | 'custom_file' | 'demo_speech'
  let audioEl = null;
  let customObjectUrl = null;
  let isPlaying = false;
  let volume = 0.9;
  let playbackRate = 1.0;
  let demoSegIdx = 0;
  let demoVoiceLocale = 'en-GB';
  let examAudioStarted = false;
  let examAudioFinished = false;
  let audioDuration = 0;
  let audioCurrent = 0;

  const requested = params?.get('section');
  if (requested) {
    const found = LISTENING_SECTIONS.find((s) => s.id === requested);
    if (found) startSection(found, false);
  }

  function stopAudioPlayback() {
    isPlaying = false;
    if (audioEl) {
      audioEl.pause();
      audioEl = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (customObjectUrl) {
      URL.revokeObjectURL(customObjectUrl);
      customObjectUrl = null;
    }
  }

  function stopAllAudio() {
    stopAudioPlayback();
    if (examTimerId) {
      clearInterval(examTimerId);
      examTimerId = null;
    }
  }

  async function probeAudioSource(sec) {
    audioMode = 'checking';
    try {
      const res = await fetch(sec.audioSrc, { method: 'HEAD' });
      if (res.ok && res.headers.get('content-type')?.includes('audio')) {
        if (!isMounted) return;
        audioMode = 'file';
        setupRealAudio(sec.audioSrc);
        draw();
        return;
      }
    } catch {
      // Fallback cleanly to clearly labelled interactive Demo Audio Mode
    }
    if (!isMounted) return;
    audioMode = 'demo_speech';
    draw();
  }

  function setupRealAudio(srcUrl) {
    if (audioEl) audioEl.pause();
    audioEl = new Audio(srcUrl);
    audioEl.volume = volume;
    audioEl.playbackRate = playbackRate;
    audioEl.addEventListener('loadedmetadata', () => {
      audioDuration = audioEl.duration || 0;
      updateAudioUi();
    });
    audioEl.addEventListener('timeupdate', () => {
      audioCurrent = audioEl.currentTime || 0;
      updateAudioUi();
    });
    audioEl.addEventListener('ended', () => {
      isPlaying = false;
      if (sessionMode === 'exam') examAudioFinished = true;
      updateAudioUi();
    });
  }

  function speakNextDemoSegment() {
    if (!isPlaying || !activeSection || audioMode !== 'demo_speech') return;
    if (!('speechSynthesis' in window)) {
      isPlaying = false;
      showToast('Browser Speech Synthesis unavailable; load an MP3 file or read the transcript after submitting.', 'warning');
      updateAudioUi();
      return;
    }
    const turns = activeSection.transcript;
    if (demoSegIdx >= turns.length) {
      isPlaying = false;
      if (sessionMode === 'exam') examAudioFinished = true;
      else demoSegIdx = 0;
      updateAudioUi();
      return;
    }

    const turn = turns[demoSegIdx];
    const utter = new SpeechSynthesisUtterance(turn.text);
    utter.lang = demoVoiceLocale;
    utter.volume = volume;
    utter.rate = playbackRate;
    utter.voice =
      (window.speechSynthesis.getVoices?.() || []).find(
        (voice) => voice.lang.toLowerCase() === demoVoiceLocale.toLowerCase()
      ) || null;
    // Slight pitch contrast across speakers in dialogues
    utter.pitch = turn.speaker === 'Student' || turn.speaker === 'Leo' ? 1.08 : 0.96;

    utter.onend = () => {
      if (!isPlaying || audioMode !== 'demo_speech') return;
      demoSegIdx += 1;
      updateAudioUi();
      speakNextDemoSegment();
    };
    utter.onerror = () => {
      isPlaying = false;
      updateAudioUi();
    };

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    updateAudioUi();
  }

  function togglePlayPause() {
    if (sessionMode === 'exam' && (isPlaying || examAudioFinished)) return;

    if (audioMode === 'file' || audioMode === 'custom_file') {
      if (!audioEl) return;
      if (isPlaying) {
        audioEl.pause();
        isPlaying = false;
      } else {
        if (sessionMode === 'exam' && examAudioStarted) return;
        const playRequest = audioEl.play();
        isPlaying = true;
        if (sessionMode === 'exam') examAudioStarted = true;
        playRequest?.catch(() => {
          isPlaying = false;
          if (sessionMode === 'exam') examAudioStarted = false;
          showToast('Audio could not start. Check your browser audio permission and try again.', 'warning');
          updateAudioUi();
        });
      }
      updateAudioUi();
      return;
    }

    // Interactive Demo Speech Mode
    if (isPlaying) {
      isPlaying = false;
      window.speechSynthesis?.cancel();
      updateAudioUi();
    } else {
      if (sessionMode === 'exam' && examAudioStarted) return;
      if (sessionMode === 'exam') examAudioStarted = true;
      isPlaying = true;
      speakNextDemoSegment();
    }
  }

  function updateAudioUi() {
    const playBtn = container.querySelector('#l-play-btn');
    const progInput = container.querySelector('#l-progress-range');
    const timeLabel = container.querySelector('#l-time-label');
    const speakerLabel = container.querySelector('#l-speaker-label');

    if (playBtn) {
      playBtn.innerHTML =
        sessionMode === 'exam' && (examAudioFinished || examAudioStarted)
          ? `${iconSvg('check', 16)} ${examAudioFinished ? 'Audio Complete' : 'Audio Used'}`
          : isPlaying
            ? `${iconSvg('pause', 16)} Pause`
            : `${iconSvg('play', 16)} Play Audio`;
      playBtn.disabled = sessionMode === 'exam' && (isPlaying || examAudioStarted || examAudioFinished);
    }

    if (audioMode === 'demo_speech' && activeSection) {
      const total = activeSection.transcript.length;
      if (progInput) {
        progInput.max = total;
        progInput.value = Math.min(total, demoSegIdx + (isPlaying ? 1 : 0));
      }
      if (timeLabel) timeLabel.textContent = `Segment ${Math.min(total, demoSegIdx + 1)} / ${total}`;
      if (speakerLabel) {
        const t = activeSection.transcript[demoSegIdx];
        speakerLabel.textContent = isPlaying && t ? `Speaking: ${t.speaker}` : 'Demo Mode Ready';
      }
    } else if (audioEl) {
      if (progInput) {
        progInput.max = Math.max(1, Math.floor(audioDuration));
        progInput.value = Math.floor(audioCurrent);
      }
      if (timeLabel) timeLabel.textContent = `${formatTimer(audioCurrent)} / ${formatTimer(audioDuration)}`;
      if (speakerLabel) speakerLabel.textContent = 'Audio File Playback';
    }
  }

  function startSection(sec, renderNow = true) {
    stopAllAudio();
    activeSection = sec;
    answers = {};
    demoSegIdx = 0;
    examAudioStarted = false;
    examAudioFinished = false;
    remainingSeconds = (sec.recommendedMinutes || 10) * 60;
    viewMode = 'player';

    if (sessionMode === 'exam') {
      examTimerId = setInterval(() => {
        if (viewMode !== 'player') return;
        remainingSeconds -= 1;
        const el = container.querySelector('#l-exam-timer');
        if (el) el.textContent = formatTimer(Math.max(0, remainingSeconds));
        if (remainingSeconds <= 0) {
          submitListening();
        }
      }, 1000);
    }

    probeAudioSource(sec);
    if (renderNow) draw();
  }

  function submitListening() {
    if (!activeSection) return;
    stopAllAudio();
    const flat = flattenListeningQuestions(activeSection);
    let correctCount = 0;
    const breakdown = [];

    for (const q of flat) {
      const userAns = (answers[q.id] || '').trim();
      const ok = userAns ? isAnswerCorrect(userAns, q.answer) : false;
      if (ok) correctCount += 1;
      breakdown.push({
        ...q,
        userAnswer: userAns,
        expectedDisplay: Array.isArray(q.answer) ? q.answer[0] : q.answer,
        isCorrect: ok
      });
    }

    const estimatedBand = convertRawScoreToBand(correctCount, flat.length, 'Listening');
    lastResult = {
      id: `ls-${Date.now()}`,
      sectionId: activeSection.id,
      title: activeSection.title,
      correctCount,
      total: flat.length,
      estimatedBand,
      breakdown,
      transcript: activeSection.transcript,
      completedAt: new Date().toISOString()
    };
    viewMode = 'results';

    store.update((s) => {
      s.listening.history.unshift({
        id: lastResult.id,
        sectionId: lastResult.sectionId,
        title: lastResult.title,
        correctCount,
        total: flat.length,
        estimatedBand,
        completedAt: lastResult.completedAt
      });
      const t = todayKey();
      if (!s.dailyTasks[t]) s.dailyTasks[t] = {};
      s.dailyTasks[t].listening15 = true;
    });
    store.touchStreak();
    store.recordStudyMinutes(8);
    showToast(`Listening submitted: ${correctCount}/${flat.length} (Est. Band ${estimatedBand})`, 'success');
    draw();
  }

  function renderGroup(grp) {
    const badge = `<span class="badge badge-accent mb-2">${escapeHtml(L_TYPE_LABELS[grp.type] || grp.type)}</span>`;
    let html = '';

    if (grp.type === 'form_completion') {
      html = `
        <div class="card-muted">
          ${grp.fields
            .map(
              (f) => `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label class="text-sm font-semibold" for="inp-${f.id}">${escapeHtml(f.label)}:</label>
              <div class="flex items-center gap-2">
                ${f.prefix ? `<span class="text-sm">${escapeHtml(f.prefix)}</span>` : ''}
                <input id="inp-${f.id}" type="text" class="inline-blank-input" data-l-input="${f.id}" value="${escapeHtml(answers[f.id] || '')}" placeholder="Answer" />
                ${f.suffix ? `<span class="text-sm">${escapeHtml(f.suffix)}</span>` : ''}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    } else if (grp.type === 'note_completion') {
      html = `
        <ul style="padding-left:20px;line-height:2">
          ${grp.notes
            .map(
              (n) =>
                `<li>${escapeHtml(n).replace(/\{\{([^}]+)\}\}/g, (_, id) => `<input type="text" class="inline-blank-input" data-l-input="${escapeHtml(id)}" aria-label="Answer for ${escapeHtml(id)}" value="${escapeHtml(answers[id] || '')}" placeholder="Answer" />`)}</li>`
            )
            .join('')}
        </ul>
      `;
    } else if (grp.type === 'summary_completion') {
      html = `<p style="line-height:2">${escapeHtml(grp.summary).replace(/\{\{([^}]+)\}\}/g, (_, id) => `<input type="text" class="inline-blank-input" data-l-input="${escapeHtml(id)}" aria-label="Answer for ${escapeHtml(id)}" value="${escapeHtml(answers[id] || '')}" placeholder="Answer" />`)}</p>`;
    } else if (grp.type === 'table_completion') {
      html = `
        <div class="table-wrap">
          <table class="exam-table">
            <thead><tr>${grp.headers.map((header) => `<th>${escapeHtml(header)}</th>`).join('')}</tr></thead>
            <tbody>${grp.rows.map((row) => `<tr>${row.cells.map((cell) => `<td>${escapeHtml(cell).replace(/\{\{([^}]+)\}\}/g, (_, id) => `<input type="text" class="inline-blank-input" data-l-input="${escapeHtml(id)}" aria-label="Answer for ${escapeHtml(id)}" value="${escapeHtml(answers[id] || '')}" placeholder="Answer" />`)}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
        </div>
      `;
    } else if (grp.type === 'flowchart_completion') {
      html = `
        <ol style="padding-left:24px;line-height:2">
          ${grp.steps.map((step) => `<li>${escapeHtml(step).replace(/\{\{([^}]+)\}\}/g, (_, id) => `<input type="text" class="inline-blank-input" data-l-input="${escapeHtml(id)}" aria-label="Answer for ${escapeHtml(id)}" value="${escapeHtml(answers[id] || '')}" placeholder="Answer" />`)}</li>`).join('')}
        </ol>
      `;
    } else {
      html = grp.questions
        .map((q) => {
          const val = answers[q.id] || '';
          const opts = q.options || grp.options || [];
          let control = '';
          if (grp.type === 'sentence_completion' || grp.type === 'short_answer') {
            control = `<input type="text" class="input mt-2" data-l-input="${q.id}" value="${escapeHtml(val)}" placeholder="Write exact word/number..." />`;
          } else if (grp.type === 'map_labelling' || grp.type === 'matching') {
            control = `
              <select class="select mt-2" data-l-select="${q.id}">
                <option value="">— Select —</option>
                ${opts.map((o) => `<option value="${escapeHtml(o)}" ${val === o ? 'selected' : ''}>${escapeHtml(o)}</option>`).join('')}
              </select>
            `;
          } else {
            control = opts
              .map(
                (o) => `
              <label class="option-label">
                <input type="radio" name="lq_${q.id}" value="${escapeHtml(o)}" data-l-radio="${q.id}" ${val === o ? 'checked' : ''} />
                <span class="text-sm">${escapeHtml(o)}</span>
              </label>
            `
              )
              .join('');
          }
          return `<div class="question-card"><div class="text-sm font-semibold">${escapeHtml(q.prompt)}</div>${control}</div>`;
        })
        .join('');
    }

    return `<div class="mb-4">${badge}<h3 class="font-bold mb-1" style="font-size:1rem">${escapeHtml(grp.title)}</h3><p class="text-xs text-muted mb-3">${escapeHtml(grp.instruction)}</p>${html}</div>`;
  }

  function draw() {
    const st = store.getState();

    if (viewMode === 'player' && activeSection) {
      const flat = flattenListeningQuestions(activeSection);
      container.innerHTML = `
        <div class="exam-topbar">
          <div>
            <button id="l-back-btn" type="button" class="btn btn-sm btn-outline mb-1">${iconSvg('chevron-left', 14)} All Listening Sections</button>
            <div class="font-bold">${escapeHtml(activeSection.title)}</div>
            <div class="text-xs text-muted">${escapeHtml(activeSection.difficulty)} • ${flat.length} Questions</div>
          </div>
          <div class="flex items-center gap-2">
            ${sessionMode === 'exam' ? `<span class="timer-pill">${iconSvg('clock', 15)} <span id="l-exam-timer">${formatTimer(remainingSeconds)}</span></span>` : '<span class="badge badge-success">Practice Mode • No timer</span>'}
            <button id="l-submit-btn" type="button" class="btn btn-sm btn-primary">${iconSvg('check-circle', 15)} Submit Answers</button>
          </div>
        </div>

        <div class="audio-player-card">
          <div class="flex flex-wrap justify-between items-center gap-2 mb-3">
            <div>
              <span class="badge" style="background:rgba(20,184,166,0.2);color:#5EEAD4;border-color:rgba(20,184,166,0.4)">
                ${audioMode === 'demo_speech' ? 'Demo Audio Mode (Speech Synthesis)' : audioMode === 'checking' ? 'Checking Audio Asset...' : 'Audio Track Loaded'}
              </span>
              <span id="l-speaker-label" class="text-xs" style="margin-left:10px;opacity:0.85">
                ${audioMode === 'demo_speech' ? 'Demo Mode Ready' : 'Audio File Ready'}
              </span>
            </div>
            <label class="btn btn-sm" style="background:rgba(255,255,255,0.14);color:#FFF;cursor:pointer">
              ${iconSvg('upload', 14)} Load Local MP3/WAV
              <input id="l-custom-audio" type="file" accept="audio/*" class="hidden" ${examAudioStarted ? 'disabled' : ''} />
            </label>
          </div>

          <div class="audio-controls-row">
            <button id="l-play-btn" type="button" class="btn btn-accent" ${sessionMode === 'exam' && (isPlaying || examAudioStarted || examAudioFinished) ? 'disabled' : ''}>
              ${sessionMode === 'exam' && (examAudioStarted || examAudioFinished)
                ? `${iconSvg('check', 16)} ${examAudioFinished ? 'Audio Complete' : 'Audio Used'}`
                : isPlaying
                  ? `${iconSvg('pause', 16)} Pause`
                  : `${iconSvg('play', 16)} Play Audio`}
            </button>

            <div style="flex:1;min-width:180px">
              <input id="l-progress-range" class="audio-range w-full" type="range" min="0" max="${audioMode === 'demo_speech' ? activeSection.transcript.length : 100}" value="0" ${sessionMode === 'exam' ? 'disabled' : ''} aria-label="Audio position" />
            </div>

            <span id="l-time-label" class="text-xs" style="font-family:var(--font-mono)">
              ${audioMode === 'demo_speech' ? `Segment 1 / ${activeSection.transcript.length}` : '00:00 / 00:00'}
            </span>

            <div class="flex items-center gap-2">
              <span class="icon">${iconSvg('volume-2', 16)}</span>
              <input id="l-volume-range" class="audio-range" style="width:76px" type="range" min="0" max="1" step="0.1" value="${volume}" title="Volume" />
            </div>

            <select id="l-speed-select" class="select" aria-label="Playback speed" style="width:auto;padding:5px 8px;background:#0F172A;color:#FFF;border-color:rgba(255,255,255,0.2)" ${sessionMode === 'exam' ? 'disabled' : ''}>
              ${[0.8, 1.0, 1.15, 1.35]
                .map((r) => `<option value="${r}" ${playbackRate === r ? 'selected' : ''}>${r}x</option>`)
                .join('')}
            </select>
            <select id="l-voice-select" class="select" aria-label="Speech synthesis accent" style="width:auto;padding:5px 8px;background:#0F172A;color:#FFF;border-color:rgba(255,255,255,0.2)" ${audioMode !== 'demo_speech' || sessionMode === 'exam' ? 'disabled' : ''}>
              ${SPEECH_VOICES.map((voice) => `<option value="${voice.locale}" ${demoVoiceLocale === voice.locale ? 'selected' : ''}>${voice.label}</option>`).join('')}
            </select>
          </div>

          ${sessionMode === 'exam' ? '<p class="text-xs mt-3" style="opacity:0.8"><strong>Exam simulation:</strong> Audio plays once without pause, replay, or seeking. Playback speed is locked.</p>' : ''}
          ${
            audioMode === 'demo_speech'
              ? `<p class="text-xs mt-3" style="opacity:0.8">
                  <strong>Demo Mode Notice:</strong> No studio audio file was found at <code>${escapeHtml(activeSection.audioSrc)}</code>. Press Play to hear synthesized speaker turns via your browser, load a local audio file above, or place MP3 files in <code>/assets/audio/</code> (see <code>assets/audio/README.md</code>).
                 </p>`
              : ''
          }
        </div>

        <div class="grid ${activeSection.mapSvg ? 'grid-2' : ''}" style="align-items:start">
          ${
            activeSection.mapSvg
              ? `<div class="card">
                  <h3 class="font-bold text-sm mb-2">Visitor Map Reference</h3>
                  ${activeSection.mapSvg}
                </div>`
              : ''
          }
          <div class="card">
            <div class="question-palette">
              ${flat
                .map(
                  (q, idx) =>
                    `<button type="button" class="q-nav-pill ${answers[q.id]?.trim() ? 'answered' : ''}" data-lq-jump="${q.id}">${idx + 1}</button>`
                )
                .join('')}
            </div>
            ${activeSection.groups.map(renderGroup).join('')}
            <button id="l-submit-bottom" type="button" class="btn btn-primary w-full mt-2">${iconSvg('check-circle', 16)} Submit &amp; Reveal Transcript</button>
          </div>
        </div>
      `;

      container.querySelector('#l-back-btn').addEventListener('click', () => {
        stopAllAudio();
        viewMode = 'sections';
        draw();
      });
      container.querySelector('#l-submit-btn').addEventListener('click', submitListening);
      container.querySelector('#l-submit-bottom').addEventListener('click', submitListening);
      container.querySelector('#l-play-btn').addEventListener('click', togglePlayPause);

      container.querySelector('#l-volume-range').addEventListener('input', (e) => {
        volume = Number(e.target.value);
        if (audioEl) audioEl.volume = volume;
      });
      container.querySelector('#l-speed-select').addEventListener('change', (e) => {
        playbackRate = Number(e.target.value);
        if (audioEl) audioEl.playbackRate = playbackRate;
        if (isPlaying && audioMode === 'demo_speech') speakNextDemoSegment();
      });
      container.querySelector('#l-voice-select').addEventListener('change', (e) => {
        demoVoiceLocale = e.target.value;
        if (isPlaying && audioMode === 'demo_speech' && sessionMode === 'practice') speakNextDemoSegment();
      });
      container.querySelector('#l-progress-range').addEventListener('change', (e) => {
        if (sessionMode === 'exam') return;
        const val = Number(e.target.value);
        if (audioMode === 'demo_speech') {
          demoSegIdx = Math.max(0, Math.min(activeSection.transcript.length - 1, val - 1));
          if (isPlaying) speakNextDemoSegment();
          else updateAudioUi();
        } else if (audioEl) {
          audioEl.currentTime = val;
        }
      });

      container.querySelector('#l-custom-audio').addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (sessionMode === 'exam' && examAudioStarted) return;
        stopAudioPlayback();
        customObjectUrl = URL.createObjectURL(file);
        audioMode = 'custom_file';
        setupRealAudio(customObjectUrl);
        showToast(`Loaded local audio file: ${file.name}`, 'success');
        draw();
      });

      container.querySelectorAll('[data-l-input]').forEach((inp) => {
        inp.addEventListener('input', (e) => {
          const id = e.target.getAttribute('data-l-input');
          answers[id] = e.target.value;
          const pill = container.querySelector(`[data-lq-jump="${id}"]`);
          if (pill) pill.classList.toggle('answered', Boolean(e.target.value.trim()));
        });
      });
      container.querySelectorAll('[data-l-select]').forEach((sel) => {
        sel.addEventListener('change', (e) => {
          answers[e.target.getAttribute('data-l-select')] = e.target.value;
          draw();
        });
      });
      container.querySelectorAll('[data-l-radio]').forEach((rad) => {
        rad.addEventListener('change', (e) => {
          answers[e.target.getAttribute('data-l-radio')] = e.target.value;
          draw();
        });
      });
      container.querySelectorAll('[data-lq-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const questionId = btn.getAttribute('data-lq-jump');
          const answer = container.querySelector(
            `[data-l-input="${questionId}"], [data-l-select="${questionId}"], [data-l-radio="${questionId}"]`
          );
          answer?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          answer?.focus();
        });
      });

      return;
    }

    if (viewMode === 'results' && lastResult) {
      container.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">Listening Results &amp; Transcript</h1>
            <p class="page-subtitle">${escapeHtml(lastResult.title)}</p>
          </div>
          <div class="flex gap-2">
            <button id="lr-retry" type="button" class="btn btn-outline">Retry Section</button>
            <button id="lr-back" type="button" class="btn btn-primary">All Listening Sections</button>
          </div>
        </div>

        <div class="alert alert-info mb-4">
          <div><strong>Unofficial Practice Estimate:</strong> ${lastResult.correctCount} / ${lastResult.total} correct • Scaled Band Estimate: <strong>${lastResult.estimatedBand.toFixed(1)}</strong>.</div>
        </div>

        <div class="grid grid-2">
          <div class="card">
            <h2 class="section-title mb-3">Answer Key &amp; Explanations</h2>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${lastResult.breakdown
                .map(
                  (item, idx) => `
                <div class="card-muted" style="border-left:4px solid ${item.isCorrect ? 'var(--color-success)' : 'var(--color-danger)'}">
                  <div class="flex justify-between items-center gap-2 mb-1">
                    <strong class="text-sm">Q${idx + 1}: ${escapeHtml(item.prompt)}</strong>
                    <span class="badge ${item.isCorrect ? 'badge-success' : 'badge-danger'}">${item.isCorrect ? 'Correct' : 'Missed'}</span>
                  </div>
                  <div class="text-xs">Yours: <strong>${escapeHtml(item.userAnswer || '—')}</strong> • Key: <strong style="color:var(--color-success)">${escapeHtml(item.expectedDisplay)}</strong></div>
                  <div class="text-xs text-secondary mt-1">${escapeHtml(item.explanation)}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="card">
            <h2 class="section-title mb-3">Full Audio Transcript</h2>
            <div style="display:flex;flex-direction:column;gap:10px">
              ${lastResult.transcript
                .map(
                  (turn) => `
                <div class="card-muted">
                  <div class="text-xs font-bold" style="color:var(--color-secondary)">${escapeHtml(turn.speaker)}</div>
                  <p class="text-sm mt-1">${escapeHtml(turn.text)}</p>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      `;
      container.querySelector('#lr-retry').addEventListener('click', () => startSection(activeSection, true));
      container.querySelector('#lr-back').addEventListener('click', () => {
        viewMode = 'sections';
        draw();
      });
      return;
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">IELTS Listening Academy</h1>
          <p class="page-subtitle">Four progressive IELTS listening sections with audio playback, demo speech mode, and post-test transcripts.</p>
        </div>
        <div class="tabs">
          <button type="button" class="tab-btn ${viewMode === 'sections' ? 'active' : ''}" data-lmode="sections">4 Listening Sections</button>
          <button type="button" class="tab-btn ${viewMode === 'history' ? 'active' : ''}" data-lmode="history">Practice History (${st.listening.history.length})</button>
        </div>
      </div>

      ${
        viewMode === 'history'
          ? `
        <div class="card">
          <h2 class="section-title mb-3">Listening History</h2>
          ${
            st.listening.history.length === 0
              ? '<div class="empty-state"><p>No listening tests completed yet.</p></div>'
              : `<table class="exam-table">
                  <thead><tr><th>Date</th><th>Section</th><th>Score</th><th>Est. Band</th></tr></thead>
                  <tbody>
                    ${st.listening.history
                      .map(
                        (h) => `<tr><td>${escapeHtml(formatDate(h.completedAt))}</td><td><strong>${escapeHtml(h.title)}</strong></td><td>${h.correctCount}/${h.total}</td><td><span class="badge badge-accent">Band ${Number(h.estimatedBand).toFixed(1)}</span></td></tr>`
                      )
                      .join('')}
                  </tbody>
                </table>`
          }
        </div>
      `
          : `
        <div class="alert alert-info mb-4">
          <div>
            <strong>Audio Playback Options:</strong> Drop MP3 files into <code>assets/audio/section-1.mp3</code> – <code>section-4.mp3</code> for studio recordings, load a local audio file inside any player, or practise immediately using the built-in <strong>Demo Audio Mode</strong>.
          </div>
        </div>

        <div class="tabs mb-4" role="group" aria-label="Listening practice mode">
          <button type="button" class="tab-btn ${sessionMode === 'practice' ? 'active' : ''}" data-lsession-mode="practice">Practice Mode</button>
          <button type="button" class="tab-btn ${sessionMode === 'exam' ? 'active' : ''}" data-lsession-mode="exam">Exam Simulation</button>
        </div>

        <div class="grid grid-2">
          ${LISTENING_SECTIONS.map((sec) => {
            const qCount = flattenListeningQuestions(sec).length;
            const types = [...new Set(sec.groups.map((g) => L_TYPE_LABELS[g.type] || g.type))];
            return `
              <div class="card card-interactive" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px">
                <div>
                  <div class="flex justify-between items-center mb-2">
                    <span class="badge badge-primary">Section ${sec.sectionNumber}</span>
                    <span class="badge">${escapeHtml(sec.difficulty)}</span>
                  </div>
                  <h3 style="font-size:1.1rem;font-weight:700" class="mb-2">${escapeHtml(sec.title)}</h3>
                  <p class="text-sm text-secondary mb-3">${escapeHtml(sec.context)}</p>
                  <div class="flex flex-wrap gap-1">
                    ${types.map((t) => `<span class="badge">${escapeHtml(t)}</span>`).join('')}
                  </div>
                </div>
                <div class="flex justify-between items-center pt-2" style="border-top:1px solid var(--border-color);padding-top:12px">
                  <span class="text-xs text-muted">${qCount} questions • ${sec.recommendedMinutes} mins</span>
                  <button type="button" class="btn btn-sm btn-primary" data-start-sec="${sec.id}">Open Section</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `
      }
    `;

    container.querySelectorAll('[data-lmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        viewMode = btn.getAttribute('data-lmode');
        draw();
      });
    });
    container.querySelectorAll('[data-lsession-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sessionMode = btn.getAttribute('data-lsession-mode');
        draw();
      });
    });
    container.querySelectorAll('[data-start-sec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = LISTENING_SECTIONS.find((s) => s.id === btn.getAttribute('data-start-sec'));
        if (sec) startSection(sec, true);
      });
    });
  }

  draw();
  return () => {
    isMounted = false;
    stopAllAudio();
  };
}
