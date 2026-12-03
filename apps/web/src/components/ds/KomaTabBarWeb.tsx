'use client';

import { KomaIcon, type KomaIconName } from './KomaIcon';

export interface KomaTabItem {
  id: string;
  label: string;
  badgeCount?: number;
  icon: KomaIconName;
}

interface KomaTabBarWebProps {
  items: KomaTabItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export function KomaTabBarWeb({ items, activeId, onSelect }: KomaTabBarWebProps) {
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === activeId));
  const count = items.length || 5;

  return (
    <nav
      aria-label="Navegação principal do aplicativo"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 30,
        background: 'var(--koma-surface-panel)',
        borderTop: '1px solid var(--koma-border-default)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div style={{ maxWidth: 680, margin: '0 auto', position: 'relative', height: 62 }}>
        <div role="tablist" aria-label="Seções do aplicativo" style={{ display: 'grid', gridTemplateColumns: `repeat(${count}, 1fr)`, height: '100%' }}>
          {items.map((item) => {
            const isFocused = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`local-tab-${item.id}`}
                aria-controls={isFocused ? `local-panel-${item.id}` : undefined}
                tabIndex={isFocused ? 0 : -1}
                onKeyDown={(event) => {
                  const target = event.key === 'ArrowRight' ? (activeIndex + 1) % count
                    : event.key === 'ArrowLeft' ? (activeIndex + count - 1) % count
                    : event.key === 'Home' ? 0
                    : event.key === 'End' ? count - 1
                    : undefined;
                  if (target === undefined) return;
                  event.preventDefault();
                  const next = items[target].id;
                  onSelect(next);
                  document.getElementById(`local-tab-${next}`)?.focus();
                }}
                aria-selected={isFocused}
                aria-label={item.badgeCount ? `${item.label} (${item.badgeCount})` : item.label}
                onClick={() => onSelect(item.id)}
                style={{
                  position: 'relative',
                  zIndex: 2,
                  background: 'transparent',
                  border: 'none',
                  minHeight: 48,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  padding: '3px 2px 4px',
                  color: isFocused ? 'var(--koma-accent-text)' : 'var(--koma-text-muted)',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 48, height: 30, borderRadius: 10,
                    background: isFocused ? 'var(--koma-accent-soft)' : 'transparent',
                    color: isFocused ? 'var(--koma-accent-text)' : 'var(--koma-text-muted)',
                  }}
                >
                  <KomaIcon name={item.icon} size={23} detailColor={isFocused ? 'var(--koma-accent-soft)' : 'var(--koma-surface-panel)'} />
                </span>
                <span
                  className="koma-num"
                  style={{
                    fontSize: 11,
                    fontWeight: isFocused ? 700 : 500,
                    marginTop: 3,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.label}
                  {item.badgeCount ? ` (${item.badgeCount})` : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
