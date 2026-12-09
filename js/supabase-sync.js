// Optional Supabase Auth & Cloud Sync Adapter
// Guest mode uses LocalStorage only and never pretends multi-device sync is active.
import { store } from './storage.js';

export function isSupabaseConfigured() {
  const cfg = store.getState().supabaseConfig;
  return Boolean(cfg && cfg.url && cfg.anonKey);
}

export async function testSupabaseConnection(url, anonKey) {
  if (!url || !anonKey) {
    throw new Error('Both Supabase Project URL and public Anon Key are required.');
  }
  const cleanUrl = url.replace(/\/+$/, '');
  const res = await fetch(`${cleanUrl}/auth/v1/settings`, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`
    }
  });
  if (!res.ok) {
    throw new Error(`Supabase responded with status ${res.status}`);
  }
  return res.json();
}

export async function syncStateToSupabase(accessToken) {
  const { supabaseConfig } = store.getState();
  if (!supabaseConfig?.url || !supabaseConfig?.anonKey || !accessToken) {
    throw new Error('Supabase credentials and active user session token are required.');
  }
  const cleanUrl = supabaseConfig.url.replace(/\/+$/, '');
  const payload = {
    email: supabaseConfig.userEmail || null,
    learning_state: store.getState(),
    updated_at: new Date().toISOString()
  };

  // Expects an optional `ielts_profiles` table with RLS policy when Supabase sync is enabled
  const res = await fetch(`${cleanUrl}/rest/v1/ielts_profiles`, {
    method: 'POST',
    headers: {
      apikey: supabaseConfig.anonKey,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates'
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Cloud sync failed (${res.status}): ${errText}`);
  }

  store.update((s) => {
    s.supabaseConfig.lastSyncAt = new Date().toISOString();
  });
  return true;
}
