'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { resolveTheme, type ThemePreference } from './ThemeSync';

const ISOLATED_ENV_PREFIXES = ['/app', '/gestor', '/admin', '/campaigns', '/dev'];

export function SiteHeader() {
  const pathname = usePathname() || '/';
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const sync = () => {
      const saved = (localStorage.getItem('koma-theme-pref') as ThemePreference | null) || 'system';
      setResolvedTheme(resolveTheme(saved));
    };
    sync();
    window.addEventListener('koma-theme-change', sync);
    return () => window.removeEventListener('koma-theme-change', sync);
  }, []);

  // Each separated environment owns its own header & navigation
  if (ISOLATED_ENV_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  return (
    <header style={{ borderBottom: '1px solid var(--koma-border-subtle)', background: 'var(--koma-surface-panel)' }}>
      <div style={{ maxWidth: 1020, margin: '0 auto', padding: '10px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, minHeight: 44 }} aria-label="Início KÔMA Local">
          <img
            src={resolvedTheme === 'dark' ? '/brand/koma-wordmark-on-dark.svg' : '/brand/koma-wordmark-on-light.svg'}
            alt="KÔMA"
            width={104}
            height={28}
            style={{ display: 'block', height: 26, width: 'auto' }}
          />
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--koma-accent-text)' }}>Local</span>
        </Link>

        <nav aria-label="Navegação pública" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Link href="/parceiros" className="koma-btn-secondary" style={{ padding: '6px 10px', fontSize: 12 }}>
            Parceiros
          </Link>
          <Link href="/app" className="koma-btn" style={{ padding: '6px 12px', fontSize: 12 }}>
            Abrir App
          </Link>
        </nav>
      </div>
    </header>
  );
}
