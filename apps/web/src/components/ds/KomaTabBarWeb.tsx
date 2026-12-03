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
  const pct = 100 / count;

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
      <div style={{ maxWidth: 680, margin: '0 auto', position: 'relative', height: 68 }}>
        {/* Sliding SVG curved notch + elevated active circle */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: -22,
            left: 0,
            width: `${pct}%`,
            transform: `translateX(${activeIndex * 100}%)`,
            transition: 'transform var(--koma-motion-tab) var(--koma-ease-standard)',
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <svg
            width="92"
            height="28"
            preserveAspectRatio="none"
            viewBox="0 0 92 28"
            style={{ position: 'absolute', top: 21, zIndex: 1, width: 'min(100%, 92px)' }}
          >
            <path
              d="M0,0 C18,0 24,26 46,26 C68,26 74,0 92,0 Z"
              fill="var(--koma-surface-page)"
            />
          </svg>
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              width: 46,
              height: 46,
              borderRadius: '50%',
              background: 'var(--koma-action-bg)',
              border: '3px solid var(--koma-surface-page)',
              boxShadow: '0 6px 14px rgba(0, 0, 0, 0.22)',
            }}
          />
        </div>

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
                  padding: '2px 2px 6px',
                  color: isFocused ? 'var(--koma-accent-text)' : 'var(--koma-text-muted)',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: isFocused ? 'translateY(-19px)' : 'translateY(0)',
                    transition: 'transform var(--koma-motion-tab) var(--koma-ease-standard)',
                    color: isFocused ? 'var(--koma-action-text)' : 'var(--koma-text-muted)',
                  }}
                >
                  <KomaIcon name={item.icon} size={23} detailColor={isFocused ? 'var(--koma-action-bg)' : 'var(--koma-surface-panel)'} />
                </span>
                <span
                  className="koma-num"
                  style={{
                    fontSize: 11,
                    fontWeight: isFocused ? 700 : 500,
                    marginTop: isFocused ? 0 : 4,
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
