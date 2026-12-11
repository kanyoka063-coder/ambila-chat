'use client';
// Per-device settings. localStorage can be blocked, so every access is guarded.
const KEY = 'ambila.profile.v1';
export function loadProfile() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
export function saveProfile(patch) {
  const next = { ...loadProfile(), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  return next;
}
export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  saveProfile({ theme });
}
