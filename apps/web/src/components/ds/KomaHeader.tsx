'use client';

import { KomaIcon } from './KomaIcon';
import { KomiCitySelector } from './KomiCitySelector';

interface KomaHeaderProps {
  compact?: boolean;
  cityFilter: string;
  cityPickerOpen: boolean;
  onCityPickerOpen: (value: boolean) => void;
  onCityChange: (city: string) => void;
  searchQuery: string;
  searchPlaceholder?: string;
  searchLabel?: string;
  homeShortcuts?: { open: boolean; onOpen: () => void };
  onSearchChange: (query: string) => void;
  onNotifyClick: () => void;
  onProfileClick: () => void;
}

export function KomaHeader({
  compact = false, cityFilter, cityPickerOpen, onCityPickerOpen, onCityChange, searchQuery, searchPlaceholder, searchLabel, homeShortcuts, onSearchChange, onNotifyClick, onProfileClick,
}: KomaHeaderProps) {
  return (
    <header className={homeShortcuts ? "local-header local-header--with-shortcuts" : "local-header"}>
      <div className="local-brand">
        <span className="komi-wordmark" role="img" aria-label="KÔMI" />
      </div>

      <KomiCitySelector value={cityFilter} open={cityPickerOpen} onOpenChange={onCityPickerOpen} onSelect={onCityChange} />

      <label className="local-search">
        <KomaIcon name="search" size={20} />
        <input
          type="search"
          aria-label={searchLabel ?? "Buscar pratos ou restaurantes"}
          placeholder={searchPlaceholder ?? (compact ? "O que você quer comer hoje?" : "Buscar prato ou restaurante")}
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      {homeShortcuts && <button type="button" className="local-icon-button local-home-avatar"
        aria-label="Abrir atalhos" aria-haspopup="dialog" aria-expanded={homeShortcuts.open}
        aria-controls={homeShortcuts.open ? 'local-home-shortcuts' : undefined} onClick={homeShortcuts.onOpen}>
        <span><KomaIcon name="profile" size={19} /></span>
      </button>}
      {!compact && <div className="local-header-actions">
        <button type="button" className="local-icon-button" aria-label="Notificações" onClick={onNotifyClick}>
          <KomaIcon name="notifications" size={22} />
        </button>
        <button type="button" className="local-icon-button" aria-label="Abrir perfil" onClick={onProfileClick}>
          <KomaIcon name="profile" size={21} />
        </button>
      </div>}
    </header>
  );
}
