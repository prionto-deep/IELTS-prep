// Profile, Preferences, Data Export & Optional Supabase Configuration
import { store, clearAllAudioBlobs } from './storage.js';
import { isSupabaseConfigured, testSupabaseConnection } from './supabase-sync.js';
import { escapeHtml, showToast, downloadFile, openModal, closeModal } from './utils.js';
import { iconSvg } from './icons.js';

export function applyTheme(theme) {
  if (theme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}

export function renderSettings(container) {
  function draw() {
    const state = store.getState();
    const p = state.profile;
    const s = state.settings;
    const sup = state.supabaseConfig || {};

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Profile &amp; Settings</h1>
          <p class="page-subtitle">Personalize your IELTS target, theme, reading preferences, backups, and optional cloud sync.</p>
        </div>
        <span class="badge ${isSupabaseConfigured() ? 'badge-accent' : 'badge-warning'}">
          ${isSupabaseConfigured() ? 'Supabase Endpoint Configured' : 'Guest Mode (LocalStorage Only)'}
        </span>
      </div>

      <div class="grid grid-2">
        <form id="profile-form" class="card">
          <h2 class="section-title mb-3">${iconSvg('award', 18)} Learner Profile</h2>

          <div class="form-group">
            <label class="form-label" for="prof-name">Display Name</label>
            <input id="prof-name" class="input" type="text" required maxlength="60" value="${escapeHtml(p.displayName)}" />
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-email">Email Address <span class="text-xs text-muted">(Used when Supabase auth is enabled)</span></label>
            <input id="prof-email" class="input" type="email" placeholder="Optional in guest mode" value="${escapeHtml(p.email || '')}" />
          </div>

          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="prof-track">IELTS Preparation Type</label>
              <select id="prof-track" class="select">
                <option value="Academic" ${p.prepType === 'Academic' ? 'selected' : ''}>Academic</option>
                <option value="General Training" ${p.prepType === 'General Training' ? 'selected' : ''}>General Training</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="prof-target">Target Band</label>
              <select id="prof-target" class="select">
                ${[5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0]
                  .map((b) => `<option value="${b}" ${Number(p.targetBand) === b ? 'selected' : ''}>Band ${b.toFixed(1)}</option>`)
                  .join('')}
              </select>
            </div>
          </div>

          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="prof-current">Current Estimated Band</label>
              <select id="prof-current" class="select">
                ${[4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5]
                  .map((b) => `<option value="${b}" ${Number(p.currentEstimatedBand) === b ? 'selected' : ''}>Band ${b.toFixed(1)}</option>`)
                  .join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="prof-goal-mins">Daily Study Goal (minutes)</label>
              <input id="prof-goal-mins" class="input" type="number" min="10" max="360" value="${Number(p.dailyGoalMinutes || 45)}" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="prof-exam-date">Target Examination Date</label>
            <input id="prof-exam-date" class="input" type="date" value="${escapeHtml(p.examDate || '')}" />
          </div>

          <button class="btn btn-primary" type="submit">Save Profile Changes</button>
        </form>

        <div style="display:flex;flex-direction:column;gap:18px">
          <form id="prefs-form" class="card">
            <h2 class="section-title mb-3">${iconSvg('sliders', 18)} Application Preferences</h2>

            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="pref-theme">Appearance Mode</label>
                <select id="pref-theme" class="select">
                  <option value="light" ${s.theme === 'light' ? 'selected' : ''}>Light Mode</option>
                  <option value="dark" ${s.theme === 'dark' ? 'selected' : ''}>Dark Mode</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="pref-lang">Preferred Language Hints</label>
                <select id="pref-lang" class="select">
                  <option value="en-bn" ${s.preferredLanguage === 'en-bn' ? 'selected' : ''}>English + Bengali Glosses</option>
                  <option value="en" ${s.preferredLanguage === 'en' ? 'selected' : ''}>English Only</option>
                </select>
              </div>
            </div>

            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="pref-font">Default Reading Font Size (px)</label>
                <input id="pref-font" class="input" type="number" min="14" max="26" value="${Number(s.readerFontSize || 18)}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="pref-reminder">Study Reminder Time</label>
                <input id="pref-reminder" class="input" type="time" value="${escapeHtml(s.reminderTime || '20:00')}" />
              </div>
            </div>

            <label class="flex items-center gap-2 mb-4 text-sm" style="cursor:pointer">
              <input id="pref-notifs" type="checkbox" ${s.notificationsEnabled ? 'checked' : ''} />
              <span>Enable study reminder notifications (local browser permission)</span>
            </label>

            <button class="btn btn-primary" type="submit">Save Preferences</button>
          </form>

          <div class="card">
            <h2 class="section-title mb-2">${iconSvg('database', 18)} Data Backup &amp; Reset</h2>
            <p class="text-sm text-secondary mb-3">
              Guest Mode persists all progress inside this browser’s LocalStorage and IndexedDB only. It does <strong>not</strong> automatically synchronize across devices unless you export a backup or connect Supabase.
            </p>
            <div class="flex flex-wrap gap-2">
              <button id="export-data-btn" type="button" class="btn btn-outline btn-sm">
                ${iconSvg('download', 15)} Export Learning Data (JSON)
              </button>
              <label class="btn btn-outline btn-sm" style="cursor:pointer">
                ${iconSvg('upload', 15)} Import Backup
                <input id="import-data-input" type="file" accept=".json" class="hidden" />
              </label>
              <button id="clear-data-btn" type="button" class="btn btn-danger btn-sm">
                ${iconSvg('trash-2', 15)} Clear Local Data
              </button>
            </div>
          </div>

          <div class="card">
            <h2 class="section-title mb-2">${iconSvg('refresh-cw', 18)} News Feed Health</h2>
            <p class="text-sm text-secondary mb-3">
              Check the status of all configured RSS feeds. This verifies each publisher's feed is accessible and returning articles.
            </p>
            <div class="flex flex-wrap gap-2 mb-3">
              <button id="verify-feeds-btn" type="button" class="btn btn-primary">
                ${iconSvg('refresh-cw', 15)} Verify All Feeds
              </button>
              <span id="verify-feeds-status" class="text-sm text-muted align-self-center"></span>
            </div>
            <div id="verify-feeds-results" style="display:none">
              <!-- Results will be populated here -->
            </div>
          </div>
        </div>
      </div>

      <div class="card mt-4" style="margin-top:20px">
        <div class="section-header">
          <h2 class="section-title">${iconSvg('lock', 18)} Optional Supabase Integration (Future Auth &amp; Cloud Sync)</h2>
          <span class="badge">${sup.lastSyncAt ? `Last sync: ${escapeHtml(sup.lastSyncAt.slice(0, 10))}` : 'Not synced yet'}</span>
        </div>
        <p class="text-sm text-secondary mb-3">
          IELTS PRO runs fully offline-first in Guest Mode. If you deploy with a Supabase project, configure your public Project URL and public Anon Key below (never paste a private <code>service_role</code> key into frontend storage).
        </p>
        <form id="supabase-form" class="grid grid-3" style="align-items:end">
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label" for="sup-url">Supabase Project URL</label>
            <input id="sup-url" class="input" type="url" placeholder="https://xyzcompany.supabase.co" value="${escapeHtml(sup.url || '')}" />
          </div>
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label" for="sup-key">Supabase Public Anon Key</label>
            <input id="sup-key" class="input" type="password" placeholder="eyJhbGci..." value="${escapeHtml(sup.anonKey || '')}" />
          </div>
          <div class="flex gap-2">
            <button type="submit" class="btn btn-outline">Save &amp; Test Connection</button>
          </div>
        </form>
      </div>
    `;

    container.querySelector('#profile-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = container.querySelector('#prof-name').value.trim();
      if (!name) return showToast('Display name cannot be empty.', 'error');
      store.update((st) => {
        st.profile.displayName = name;
        st.profile.email = container.querySelector('#prof-email').value.trim();
        st.profile.prepType = container.querySelector('#prof-track').value;
        st.profile.targetBand = Number(container.querySelector('#prof-target').value);
        st.profile.currentEstimatedBand = Number(container.querySelector('#prof-current').value);
        st.profile.dailyGoalMinutes = Math.max(10, Math.min(360, Number(container.querySelector('#prof-goal-mins').value) || 45));
        st.profile.examDate = container.querySelector('#prof-exam-date').value;
      });
      showToast('Profile settings saved.', 'success');
    });

    container.querySelector('#prefs-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const theme = container.querySelector('#pref-theme').value;
      store.update((st) => {
        st.settings.theme = theme;
        st.settings.preferredLanguage = container.querySelector('#pref-lang').value;
        st.settings.readerFontSize = Math.max(14, Math.min(26, Number(container.querySelector('#pref-font').value) || 18));
        st.settings.reminderTime = container.querySelector('#pref-reminder').value;
        st.settings.notificationsEnabled = container.querySelector('#pref-notifs').checked;
      });
      applyTheme(theme);
      showToast('Preferences updated.', 'success');
    });

    container.querySelector('#export-data-btn')?.addEventListener('click', () => {
      downloadFile(`ielts-pro-backup-${new Date().toISOString().slice(0, 10)}.json`, store.exportJson(), 'application/json');
      showToast('Backup file downloaded.', 'success');
    });

    container.querySelector('#import-data-input')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        store.importJson(text);
        applyTheme(store.getState().settings.theme);
        showToast('Learning backup restored successfully.', 'success');
        draw();
      } catch (err) {
        showToast(`Failed to import backup: ${err.message}`, 'error');
      }
    });

    container.querySelector('#clear-data-btn')?.addEventListener('click', () => {
      openModal(
        'Confirm Clear Local Data',
        `
          <p class="text-sm mb-4">This permanently deletes all your saved vocabulary progress, test scores, essays, speaking recordings, bookmarks, and planner data stored on this browser.</p>
          <div class="flex justify-between gap-2">
            <button id="cancel-clear" type="button" class="btn btn-outline">Cancel</button>
            <button id="confirm-clear" type="button" class="btn btn-danger">Yes, Clear Everything</button>
          </div>
        `,
        (body) => {
          body.querySelector('#cancel-clear').addEventListener('click', closeModal);
          body.querySelector('#confirm-clear').addEventListener('click', async () => {
            await clearAllAudioBlobs();
            store.resetAll();
            applyTheme('light');
            closeModal();
            showToast('All local learning data cleared.', 'info');
            draw();
          });
        }
      );
    });

    container.querySelector('#supabase-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const url = container.querySelector('#sup-url').value.trim();
      const anonKey = container.querySelector('#sup-key').value.trim();
      if (!url && !anonKey) {
        store.update((st) => {
          st.supabaseConfig.url = '';
          st.supabaseConfig.anonKey = '';
        });
        showToast('Cleared Supabase settings — running in Guest Mode.', 'info');
        draw();
        return;
      }
      try {
        await testSupabaseConnection(url, anonKey);
        store.update((st) => {
          st.supabaseConfig.url = url;
          st.supabaseConfig.anonKey = anonKey;
        });
        showToast('Supabase endpoint verified and saved!', 'success');
        draw();
      } catch (err) {
        showToast(`Supabase check failed: ${err.message}`, 'error');
      }
    });

    // Verify feeds button handler
    container.querySelector('#verify-feeds-btn')?.addEventListener('click', async () => {
      const btn = container.querySelector('#verify-feeds-btn');
      const statusEl = container.querySelector('#verify-feeds-status');
      const resultsEl = container.querySelector('#verify-feeds-results');

      btn.disabled = true;
      btn.innerHTML = `${iconSvg('loader', 15)} Checking...`;
      statusEl.textContent = 'Verifying all RSS feeds...';
      resultsEl.style.display = 'none';
      resultsEl.innerHTML = '';

      try {
        const res = await fetch('/api/news?health=1');
        const data = await res.json();

        statusEl.textContent = data.summary;
        resultsEl.style.display = 'block';

        const statusColors = {
          ok: 'var(--color-success)',
          error: 'var(--color-danger)',
          http_error: 'var(--color-warning)',
          no_articles: 'var(--color-warning)',
          no_feed_configured: 'var(--color-muted)',
          unknown: 'var(--color-muted)'
        };

        resultsEl.innerHTML = `
          <div style="display:flex;flex-direction:column;gap:8px;max-height:300px;overflow-y:auto">
            ${data.results.map(r => `
              <div class="task-row" style="border-left:3px solid ${statusColors[r.status] || 'var(--border-color)'}">
                <div style="flex:1">
                  <div class="font-semibold text-sm">${escapeHtml(r.publisherName)}</div>
                  <div class="text-xs text-muted">${escapeHtml(r.officialUrl)}</div>
                  ${r.error ? `<div class="text-xs" style="color:var(--color-danger)">${escapeHtml(r.error)}</div>` : ''}
                </div>
                <div class="flex items-center gap-2">
                  <span class="badge" style="background:${statusColors[r.status] || 'var(--bg-surface-muted)'};color:${r.status === 'ok' ? 'var(--color-success)' : r.status === 'error' ? 'var(--color-danger)' : 'var(--text-primary)'};border-color:${statusColors[r.status] || 'var(--border-color)'}">
                    ${r.status === 'ok' ? `✓ ${r.articleCount} articles` : r.status}
                  </span>
                </div>
              </div>
            `).join('')}
          </div>
        `;

        if (data.status === 'all_healthy') {
          showToast('All feeds verified successfully!', 'success');
        } else if (data.status === 'partial') {
          showToast('Some feeds have issues. Check details below.', 'warning');
        } else {
          showToast('Feed verification failed for all sources.', 'error');
        }
      } catch (err) {
        statusEl.textContent = `Verification failed: ${err.message}`;
        showToast(`Feed verification error: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = `${iconSvg('refresh-cw', 15)} Verify All Feeds`;
      }
    });
  }

  draw();
}
