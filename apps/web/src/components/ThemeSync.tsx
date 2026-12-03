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

export function applyThemePreference(pref: ThemePreference) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('koma-theme-pref', pref);
  document.documentElement.setAttribute('data-koma-theme', resolveTheme(pref));
  window.dispatchEvent(new CustomEvent('koma-theme-change', { detail: pref }));
}

export function ThemeSync() {
  useEffect(() => {
    const saved = (localStorage.getItem('koma-theme-pref') as ThemePreference | null) || 'system';
    document.documentElement.setAttribute('data-koma-theme', resolveTheme(saved));

    const mq = window.matchMedia?.('(prefers-color-scheme: light)');
    const onSystemChange = () => {
      const current = (localStorage.getItem('koma-theme-pref') as ThemePreference | null) || 'system';
      if (current === 'system') {
        document.documentElement.setAttribute('data-koma-theme', resolveTheme('system'));
      }
    };
    mq?.addEventListener?.('change', onSystemChange);
    return () => mq?.removeEventListener?.('change', onSystemChange);
  }, []);

  return null;
}
