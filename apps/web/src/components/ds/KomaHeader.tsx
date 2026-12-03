'use client';

import { Bell, MapPin, Search, User } from 'lucide-react';

interface KomaHeaderProps {
  resolvedTheme: 'light' | 'dark';
  cityFilter: string;
  onCityChange: (city: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNotifyClick: () => void;
  onProfileClick: () => void;
}

export function KomaHeader({
  resolvedTheme,
  cityFilter,
  onCityChange,
  searchQuery,
  onSearchChange,
  onNotifyClick,
  onProfileClick,
}: KomaHeaderProps) {
  return (
    <header style={{ display: 'grid', gap: 10, marginBottom: 14 }}>
      {/* Row 1: Brand mark + Notifications + Profile */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <img
            src={resolvedTheme === 'dark' ? '/brand/koma-wordmark-on-dark.svg' : '/brand/koma-wordmark-on-light.svg'}
            alt="KÔMA"
            width={92}
            height={24}
            style={{ display: 'block', height: 22, width: 'auto' }}
          />
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--koma-accent-text)', letterSpacing: '0.02em' }}>
            Local
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            aria-label="Notificações"
            className="koma-btn-secondary"
            style={{ width: 44, height: 44, padding: 0, borderRadius: '50%' }}
            onClick={onNotifyClick}
          >
            <Bell size={18} />
          </button>
          <button
            type="button"
            aria-label="Abrir perfil"
            className="koma-btn-secondary"
            style={{ width: 44, height: 44, padding: 0, borderRadius: '50%' }}
            onClick={onProfileClick}
          >
            <User size={18} />
          </button>
        </div>
      </div>

      {/* Row 2: Unified Location + Search surface */}
      <div
        style={{
          display: 'grid',
          gap: 6,
          background: 'var(--koma-surface-card)',
          border: '1px solid var(--koma-border-subtle)',
          boxShadow: 'var(--koma-shadow-card)',
          borderRadius: 'var(--koma-radius-lg)',
          padding: '8px 12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
          <MapPin size={15} color="var(--koma-action-bg)" style={{ flexShrink: 0 }} />
          <select
            aria-label="Selecionar cidade"
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--koma-text-primary)',
              fontWeight: 700,
              fontSize: 13,
              padding: '2px 0',
              width: '100%',
              outline: 'none',
              cursor: 'pointer',
            }}
            value={cityFilter}
            onChange={(e) => onCityChange(e.target.value)}
          >
            <option value="Todas">Todas as cidades</option>
            <option value="Limoeiro do Norte">Limoeiro do Norte — CE</option>
            <option value="Russas">Russas — CE</option>
          </select>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            borderTop: '1px solid var(--koma-border-subtle)',
            paddingTop: 6,
          }}
        >
          <Search size={16} color="var(--koma-action-bg)" style={{ flexShrink: 0 }} />
          <input
            aria-label="Buscar pratos ou restaurantes"
            placeholder="Buscar pratos ou restaurantes..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--koma-text-primary)',
              fontSize: 14,
              width: '100%',
              padding: '4px 0',
              outline: 'none',
            }}
          />
        </div>
      </div>
    </header>
  );
}
