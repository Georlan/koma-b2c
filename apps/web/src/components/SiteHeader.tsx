'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Moon, Sun } from 'lucide-react';

export function SiteHeader() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;
    const initial = prefersLight ? 'light' : 'dark';
    setTheme(initial);
    document.documentElement.setAttribute('data-koma-theme', initial);
  }, []);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-koma-theme', next);
  }

  return (
    <header style={{ borderBottom: '1px solid var(--koma-border-subtle)', background: 'var(--koma-surface-panel)' }}>
      <div style={{ maxWidth: 1020, margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, minHeight: 44 }} aria-label="Início KÔMA Local">
          <img
            src={theme === 'dark' ? '/brand/koma-wordmark-on-dark.svg' : '/brand/koma-wordmark-on-light.svg'}
            alt="KÔMA"
            width={104}
            height={28}
            style={{ display: 'block', height: 26, width: 'auto' }}
          />
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--koma-accent-text)' }}>Local</span>
        </Link>

        <nav aria-label="Navegação principal" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Link href="/app" className="koma-btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }}>
            App
          </Link>
          <Link href="/campaigns" className="koma-btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }}>
            QRs
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="koma-btn-secondary"
            aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            style={{ width: 44, padding: 0, flexShrink: 0 }}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </nav>
      </div>
    </header>
  );
}
