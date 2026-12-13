// IELTS Speaking Academy: Parts 1, 2, 3, Prep/Speak Timers, MediaRecorder Audio & Honest AI Analysis
import { store, saveAudioBlob, getAudioBlob, deleteAudioBlob } from './storage.js';
import { SPEAKING_PART1_TOPICS, SPEAKING_CUE_CARDS } from '../data/speaking-topics.js';
import {
  escapeHtml,
  formatTimer,
  formatDate,
  showToast,
  todayKey
} from './utils.js';
import { iconSvg } from './icons.js';

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // Ignore audio context restriction
  }
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const res = String(reader.result || '');
      const idx = res.indexOf(',');
      resolve(idx >= 0 ? res.slice(idx + 1) : res);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function renderSpeaking(container, params) {
  let isMounted = true;
  let activePart = params?.get('part') === '1' ? 'part1' : params?.get('part') === '3' ? 'part3' : 'part2';
  let part1Index = 0;
  let cueIndex = 0;
  if (params?.get('card')) {
    const idx = SPEAKING_CUE_CARDS.findIndex((c) => c.id === params.get('card'));
    if (idx >= 0) cueIndex = idx;
  }

  let prepSeconds = 60;
  let speakSeconds = 120;
  let timerMode = 'idle'; // 'idle' | 'prep' | 'speak'
  let timerId = null;

  let mediaRecorder = null;
  let mediaStream = null;
  let audioChunks = [];
  let isRecording = false;
  let saveRecordingLocally = Boolean(store.getState().speaking.saveRecordingsLocally);
  let latestBlob = null;
  let latestBlobUrl = null;
  let latestRecordingContext = null;
  let aiFeedbackState = null;
  let evaluating = false;

  function stopTimersAndMic() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    timerMode = 'idle';
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try {
        mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    isRecording = false;
  }

  function startCountdown(mode) {
    if (timerId) clearInterval(timerId);
    timerMode = mode;
    if (mode === 'prep') prepSeconds = 60;
    if (mode === 'speak') speakSeconds = 120;

    timerId = setInterval(() => {
      if (timerMode === 'prep') {
        prepSeconds -= 1;
        const el = container.querySelector('#sp-prep-val');
        if (el) el.textContent = formatTimer(Math.max(0, prepSeconds));
        if (prepSeconds <= 0) {
          clearInterval(timerId);
          timerMode = 'idle';
          playSoftChime();
          showToast('1-minute preparation complete! Start speaking now.', 'info');
          draw();
        }
      } else if (timerMode === 'speak') {
        speakSeconds -= 1;
        const el = container.querySelector('#sp-speak-val');
        if (el) el.textContent = formatTimer(Math.max(0, speakSeconds));
        if (speakSeconds <= 0) {
          clearInterval(timerId);
          timerMode = 'idle';
          playSoftChime();
          if (isRecording) stopRecording();
          showToast('2-minute speaking timer finished!', 'success');
          draw();
        }
      }
    }, 1000);
    draw();
  }

  function getPromptContext() {
    const activeCard = SPEAKING_CUE_CARDS[cueIndex];
    const activeP1 = SPEAKING_PART1_TOPICS[part1Index];
    const promptText =
      activePart === 'part1'
        ? activeP1.questions.join(' | ')
        : activePart === 'part3'
          ? activeCard.part3.join(' | ')
          : `${activeCard.cueTitle} (${activeCard.bullets.join('; ')})`;

    return {
      part: activePart,
      promptText,
      title:
        activePart === 'part1'
          ? `Part 1: ${activeP1.topic}`
          : activePart === 'part3'
            ? `Part 3: ${activeCard.topic}`
            : `Part 2: ${activeCard.topic}`
    };
  }

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('Browser audio recording (MediaRecorder) is unavailable here.', 'warning');
      return;
    }
    const context = getPromptContext();
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunks = [];
      mediaRecorder = new MediaRecorder(mediaStream);
      const recorder = mediaRecorder;
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) audioChunks.push(e.data);
      };
      recorder.onstop = async () => {
        const mime = recorder.mimeType || 'audio/webm';
        const completedBlob = new Blob(audioChunks, { type: mime });
        latestBlob = completedBlob;
        latestRecordingContext = context;
        if (latestBlobUrl) URL.revokeObjectURL(latestBlobUrl);
        latestBlobUrl = URL.createObjectURL(completedBlob);

        if (saveRecordingLocally) {
          const recId = `rec-${Date.now()}`;
          try {
            await saveAudioBlob(recId, completedBlob);
            store.update((s) => {
              s.speaking.recordingsMeta.unshift({
                id: recId,
                part: context.part,
                title: context.title,
                mimeType: mime,
                sizeBytes: completedBlob.size,
                createdAt: new Date().toISOString()
              });
              if (context.part === 'part2') {
                const t = todayKey();
                if (!s.dailyTasks[t]) s.dailyTasks[t] = {};
                s.dailyTasks[t].speak2Min = true;
              }
            });
            showToast('Recording saved locally to Speaking History and Personal Library.', 'success');
          } catch (err) {
            showToast(`Could not save this recording locally (${err.message}). It remains available for this session.`, 'error');
          }
        } else {
          store.update((s) => {
            if (context.part === 'part2') {
              const t = todayKey();
              if (!s.dailyTasks[t]) s.dailyTasks[t] = {};
              s.dailyTasks[t].speak2Min = true;
            }
          });
          showToast('Recording kept for this session only; it will not be saved after you leave.', 'info');
        }
        store.touchStreak();
        store.recordStudyMinutes(4);
        if (isMounted) {
          draw();
        } else {
          URL.revokeObjectURL(latestBlobUrl);
          latestBlobUrl = null;
          latestBlob = null;
        }
      };
      recorder.start();
      isRecording = true;
      draw();
    } catch (err) {
      showToast(`Microphone access denied or unavailable (${err.message}).`, 'error');
    }
  }

  function stopRecording() {
    isRecording = false;
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
  }

  async function requestSpeakingEvaluation(notesText) {
    const promptContext = latestBlob && latestRecordingContext ? latestRecordingContext : getPromptContext();

    if (!latestBlob && !notesText.trim()) {
      showToast('Record audio or write spoken notes/transcript before requesting AI evaluation.', 'warning');
      return;
    }

    evaluating = true;
    aiFeedbackState = null;
    draw();

    try {
      let audioBase64 = '';
      let audioMimeType = '';
      if (latestBlob && latestBlob.size <= 3.5 * 1024 * 1024) {
        audioBase64 = await blobToBase64(latestBlob);
        audioMimeType = latestBlob.type || 'audio/webm';
      }

      const res = await fetch('/api/evaluate-speaking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          part: promptContext.part.toUpperCase(),
          promptText: promptContext.promptText,
          transcriptText: notesText,
          audioBase64,
          audioMimeType
        })
      });
      const data = await res.json();
      aiFeedbackState = data;
    } catch (err) {
      aiFeedbackState = {
        status: 'error',
        error: `Could not reach speaking evaluation function (${err.message}).`
      };
    } finally {
      evaluating = false;
      if (isMounted) draw();
    }
  }

  function draw() {
    const st = store.getState();
    const p1 = SPEAKING_PART1_TOPICS[part1Index];
    const cc = SPEAKING_CUE_CARDS[cueIndex];
    const noteKey = activePart === 'part1' ? p1.id : cc.id;
    const savedNote = st.speaking.notesByPrompt?.[noteKey] || '';

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">IELTS Speaking Academy</h1>
          <p class="page-subtitle">Structured Part 1 interviews, Part 2 cue cards with 1-min / 2-min timers, Part 3 discussions, and voice recording.</p>
        </div>
        <div class="tabs">
          <button type="button" class="tab-btn ${activePart === 'part1' ? 'active' : ''}" data-sp-tab="part1">Part 1: Interview</button>
          <button type="button" class="tab-btn ${activePart === 'part2' ? 'active' : ''}" data-sp-tab="part2">Part 2: Cue Card</button>
          <button type="button" class="tab-btn ${activePart === 'part3' ? 'active' : ''}" data-sp-tab="part3">Part 3: Discussion</button>
          <button type="button" class="tab-btn ${activePart === 'history' ? 'active' : ''}" data-sp-tab="history">Recordings (${st.speaking.recordingsMeta.length})</button>
        </div>
      </div>

      ${
        activePart === 'history'
          ? `
        <div class="card">
          <h2 class="section-title mb-3">Speaking Recording History</h2>
          ${
            st.speaking.recordingsMeta.length === 0
              ? '<div class="empty-state"><p>No saved recordings yet. Recordings are kept in this browser only when you explicitly enable local saving.</p></div>'
              : `<div style="display:flex;flex-direction:column;gap:12px">
                  ${st.speaking.recordingsMeta
                    .map(
                      (rec) => `
                    <div class="task-row" style="flex-wrap:wrap">
                      <div>
                        <div class="font-semibold text-sm">${escapeHtml(rec.title)}</div>
                        <div class="text-xs text-muted">${escapeHtml(formatDate(rec.createdAt))} • ${(rec.sizeBytes / 1024).toFixed(1)} KB</div>
                      </div>
                      <div class="flex items-center gap-2">
                        <button type="button" class="btn btn-sm btn-outline" data-play-rec="${rec.id}">${iconSvg('play', 14)} Play Recording</button>
                        <button type="button" class="btn btn-sm btn-ghost" data-del-rec="${rec.id}">${iconSvg('trash-2', 14)}</button>
                      </div>
                      <div id="audio-slot-${rec.id}" class="w-full mt-2 hidden"></div>
                    </div>
                  `
                    )
                    .join('')}
                </div>`
          }
        </div>
      `
          : `
        <div class="grid grid-2" style="align-items:start">
          <div style="display:flex;flex-direction:column;gap:16px">
            ${
              activePart === 'part1'
                ? `
              <div class="card">
                <div class="flex justify-between items-center mb-3">
                  <span class="badge badge-primary">Part 1 • Familiar Topics (4–5 mins)</span>
                  <button id="sp1-random" type="button" class="btn btn-sm btn-outline">${iconSvg('shuffle', 14)} Random Topic</button>
                </div>
                <h2 style="font-size:1.2rem;font-weight:800" class="mb-3">${escapeHtml(p1.topic)}</h2>
                <div style="display:flex;flex-direction:column;gap:10px">
                  ${p1.questions
                    .map(
                      (q, idx) => `
                    <div class="card-muted">
                      <div class="text-xs font-bold text-muted mb-1">Question ${idx + 1}</div>
                      <div class="text-sm font-semibold">${escapeHtml(q)}</div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
                : activePart === 'part2'
                  ? `
              <div class="cue-card-box">
                <div class="flex flex-wrap justify-between items-center gap-2 mb-3">
                  <span class="badge badge-primary">Part 2 Cue Card (${cueIndex + 1} / ${SPEAKING_CUE_CARDS.length})</span>
                  <button id="sp2-random" type="button" class="btn btn-sm btn-outline">${iconSvg('shuffle', 14)} Random Cue Card</button>
                </div>
                <h2 style="font-size:1.22rem;font-weight:800" class="mb-2">${escapeHtml(cc.cueTitle)}</h2>
                <p class="text-sm font-semibold mb-2">You should say:</p>
                <ul style="padding-left:20px;margin:0 0 16px" class="text-sm">
                  ${cc.bullets.map((b) => `<li style="margin-bottom:5px">${escapeHtml(b)}</li>`).join('')}
                </ul>

                <div class="grid grid-2" style="gap:12px">
                  <div class="card" style="padding:14px">
                    <div class="text-xs text-muted mb-1">1-Minute Preparation</div>
                    <div id="sp-prep-val" style="font-size:1.45rem;font-weight:800;font-family:var(--font-mono)">${formatTimer(prepSeconds)}</div>
                    <button id="sp-start-prep" type="button" class="btn btn-sm btn-outline mt-2 w-full">${timerMode === 'prep' ? 'Restart Prep' : 'Start 1-Min Prep'}</button>
                  </div>
                  <div class="card" style="padding:14px">
                    <div class="text-xs text-muted mb-1">2-Minute Speaking</div>
                    <div id="sp-speak-val" style="font-size:1.45rem;font-weight:800;font-family:var(--font-mono);color:var(--color-accent)">${formatTimer(speakSeconds)}</div>
                    <button id="sp-start-speak" type="button" class="btn btn-sm btn-accent mt-2 w-full">${timerMode === 'speak' ? 'Restart 2-Min' : 'Start 2-Min Timer'}</button>
                  </div>
                </div>
              </div>
            `
                  : `
              <div class="card">
                <div class="flex justify-between items-center mb-3">
                  <span class="badge badge-primary">Part 3 • Abstract Discussion</span>
                  <button id="sp3-random" type="button" class="btn btn-sm btn-outline">${iconSvg('shuffle', 14)} Switch Topic Set</button>
                </div>
                <h2 style="font-size:1.15rem;font-weight:800" class="mb-3">Related to: ${escapeHtml(cc.topic)}</h2>
                <div style="display:flex;flex-direction:column;gap:10px">
                  ${cc.part3
                    .map(
                      (q, idx) => `
                    <div class="card-muted">
                      <div class="text-xs font-bold text-muted mb-1">Follow-up Discussion ${idx + 1}</div>
                      <div class="text-sm font-semibold">${escapeHtml(q)}</div>
                    </div>
                  `
                    )
                    .join('')}
                </div>
              </div>
            `
            }
          </div>

          <div style="display:flex;flex-direction:column;gap:16px">
            <div class="card">
              <div class="flex justify-between items-center mb-3">
                <h3 class="section-title">${iconSvg('mic', 18)} Voice Recorder &amp; Notes</h3>
                ${isRecording ? '<span class="badge badge-danger">Recording Live...</span>' : '<span class="badge">Mic Ready</span>'}
              </div>
              <div class="flex flex-wrap gap-2 mb-3">
                ${
                  isRecording
                    ? `<button id="sp-rec-stop" type="button" class="btn btn-danger">${iconSvg('square', 15)} Stop Recording</button>`
                    : `<button id="sp-rec-start" type="button" class="btn btn-primary">${iconSvg('mic', 15)} Record Response</button>`
                }
              </div>

              ${
                latestBlobUrl
                  ? `<div class="card-muted mb-3">
                      <div class="text-xs font-bold mb-1">Latest Recorded Take</div>
                      <audio controls src="${latestBlobUrl}" style="width:100%"></audio>
                     </div>`
                  : ''
              }

              <div class="form-group">
                <label class="form-label" for="sp-notes">Cue Card Bullet Notes / Practice Transcript</label>
                <textarea id="sp-notes" class="textarea" placeholder="Jot down keywords during your 1-minute prep, or type a response transcript for AI coherence/lexical review...">${escapeHtml(savedNote)}</textarea>
              </div>
              <label class="flex items-start gap-2 text-xs text-secondary mb-3">
                <input id="sp-save-recording" type="checkbox" ${saveRecordingLocally ? 'checked' : ''} />
                <span>Save recordings to this browser’s Speaking History. Off by default; recordings are otherwise kept only until you leave this page.</span>
              </label>
              <div class="flex flex-wrap justify-between gap-2">
                <button id="sp-save-notes" type="button" class="btn btn-sm btn-outline">Save Notes</button>
                <button id="sp-ai-eval" type="button" class="btn btn-sm btn-accent">${iconSvg('sparkles', 14)} Analyze with AI</button>
              </div>
            </div>

            ${
              evaluating
                ? `<div class="card"><div class="flex items-center gap-3"><div class="spinner"></div><span>Evaluating fluency, vocabulary, and grammar...</span></div></div>`
                : aiFeedbackState?.status === 'ok'
                  ? `
                <div class="card" style="border-color:var(--color-accent)">
                  <div class="flex justify-between items-center mb-2">
                    <h3 class="section-title">AI Speaking Feedback</h3>
                    <span class="badge badge-warning">Unofficial Practice Feedback</span>
                  </div>
                  <p class="text-xs text-muted mb-3">${escapeHtml(aiFeedbackState.disclaimer)}</p>
                  <div class="grid grid-2 mb-3">
                    <div class="card-muted"><div class="text-xs text-muted">Fluency &amp; Coherence</div><div class="font-bold">${escapeHtml(aiFeedbackState.feedback.fluencyCoherence?.estimatedBand)} — <span class="text-xs font-normal">${escapeHtml(aiFeedbackState.feedback.fluencyCoherence?.feedback)}</span></div></div>
                    <div class="card-muted"><div class="text-xs text-muted">Lexical Resource</div><div class="font-bold">${escapeHtml(aiFeedbackState.feedback.lexicalResource?.estimatedBand)} — <span class="text-xs font-normal">${escapeHtml(aiFeedbackState.feedback.lexicalResource?.feedback)}</span></div></div>
                    <div class="card-muted"><div class="text-xs text-muted">Grammatical Range</div><div class="font-bold">${escapeHtml(aiFeedbackState.feedback.grammaticalRange?.estimatedBand)} — <span class="text-xs font-normal">${escapeHtml(aiFeedbackState.feedback.grammaticalRange?.feedback)}</span></div></div>
                    <div class="card-muted"><div class="text-xs text-muted">Pronunciation</div><div class="font-bold">${aiFeedbackState.feedback.pronunciation?.evaluated ? escapeHtml(aiFeedbackState.feedback.pronunciation.estimatedBand) : 'Not Evaluated'}</div><div class="text-xs text-muted">${escapeHtml(aiFeedbackState.feedback.pronunciation?.feedback)}</div></div>
                  </div>
                  <div class="alert alert-info text-sm"><strong>Overall Unofficial Estimate: ${escapeHtml(aiFeedbackState.feedback.overallEstimatedBand)}</strong></div>
                  ${
                    aiFeedbackState.feedback.actionableAdvice?.length
                      ? `<ul class="text-sm mt-3" style="padding-left:18px">${aiFeedbackState.feedback.actionableAdvice.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul>`
                      : ''
                  }
                </div>
              `
                  : aiFeedbackState
                    ? `<div class="alert alert-warning text-sm"><div><strong>AI Speaking Evaluator:</strong> ${escapeHtml(aiFeedbackState.message || aiFeedbackState.error)}</div></div>`
                    : ''
            }
          </div>
        </div>
      `
      }
    `;

    container.querySelectorAll('[data-sp-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activePart = btn.getAttribute('data-sp-tab');
        draw();
      });
    });

    container.querySelector('#sp1-random')?.addEventListener('click', () => {
      part1Index = (part1Index + 1 + Math.floor(Math.random() * (SPEAKING_PART1_TOPICS.length - 1))) % SPEAKING_PART1_TOPICS.length;
      draw();
    });
    container.querySelector('#sp2-random')?.addEventListener('click', () => {
      cueIndex = (cueIndex + 1 + Math.floor(Math.random() * (SPEAKING_CUE_CARDS.length - 1))) % SPEAKING_CUE_CARDS.length;
      draw();
    });
    container.querySelector('#sp3-random')?.addEventListener('click', () => {
      cueIndex = (cueIndex + 1) % SPEAKING_CUE_CARDS.length;
      draw();
    });

    container.querySelector('#sp-start-prep')?.addEventListener('click', () => startCountdown('prep'));
    container.querySelector('#sp-start-speak')?.addEventListener('click', () => startCountdown('speak'));
    container.querySelector('#sp-rec-start')?.addEventListener('click', startRecording);
    container.querySelector('#sp-rec-stop')?.addEventListener('click', stopRecording);
    container.querySelector('#sp-save-recording')?.addEventListener('change', (e) => {
      saveRecordingLocally = e.target.checked;
      store.update((s) => {
        s.speaking.saveRecordingsLocally = saveRecordingLocally;
      });
    });

    container.querySelector('#sp-save-notes')?.addEventListener('click', () => {
      const val = container.querySelector('#sp-notes').value;
      store.update((s) => {
        s.speaking.notesByPrompt[noteKey] = val;
      });
      showToast('Speaking notes saved.', 'success');
    });

    container.querySelector('#sp-ai-eval')?.addEventListener('click', () => {
      const val = container.querySelector('#sp-notes').value;
      requestSpeakingEvaluation(val);
    });

    container.querySelectorAll('[data-play-rec]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const recId = btn.getAttribute('data-play-rec');
        const slot = container.querySelector(`#audio-slot-${recId}`);
        const blob = await getAudioBlob(recId);
        if (!blob) {
          showToast('Audio file could not be loaded from browser storage.', 'error');
          return;
        }
        const url = URL.createObjectURL(blob);
        slot.classList.remove('hidden');
        slot.innerHTML = `<audio controls autoplay src="${url}" style="width:100%"></audio>`;
      });
    });

    container.querySelectorAll('[data-del-rec]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const recId = btn.getAttribute('data-del-rec');
        await deleteAudioBlob(recId);
        store.update((s) => {
          s.speaking.recordingsMeta = s.speaking.recordingsMeta.filter((r) => r.id !== recId);
        });
        showToast('Recording deleted.', 'info');
        draw();
      });
    });
  }

  draw();
  return () => {
    isMounted = false;
    stopTimersAndMic();
    if (latestBlobUrl) {
      URL.revokeObjectURL(latestBlobUrl);
      latestBlobUrl = null;
    }
  };
}
