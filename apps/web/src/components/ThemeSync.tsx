'use client';

import { useEffect } from 'react';

export type ThemePreference = 'system' | 'light' | 'dark';

export function resolveTheme(pref: ThemePreference): 'light' | 'dark' {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches) {
    return 'light';
  }
  return 'dark';
}

export function readThemePreference(): ThemePreference {
  try {
    const saved = localStorage.getItem('koma-theme-pref');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* The theme remains usable without storage. */ }
  return 'system';
}

export function applyThemePreference(pref: ThemePreference) {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem('koma-theme-pref', pref); } catch { /* Still apply the theme in-session. */ }
  document.documentElement.setAttribute('data-koma-theme', resolveTheme(pref));
  window.dispatchEvent(new CustomEvent('koma-theme-change', { detail: pref }));
}

export function ThemeSync() {
  useEffect(() => {
    const saved = readThemePreference();
    document.documentElement.setAttribute('data-koma-theme', resolveTheme(saved));

    const mq = window.matchMedia?.('(prefers-color-scheme: light)');
    const onSystemChange = () => {
      if (readThemePreference() === 'system') applyThemePreference('system');
    };
    mq?.addEventListener?.('change', onSystemChange);
    return () => mq?.removeEventListener?.('change', onSystemChange);
  }, []);

  return null;
}
