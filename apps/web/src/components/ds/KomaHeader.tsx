'use client';

import { KomiSymbolGlyph } from './KomiSymbol';
import { KomaIcon } from './KomaIcon';
import { KomiCitySelector } from './KomiCitySelector';
import { KomiSearchField } from './KomiSearchField';
import type { BrowseLocationControls } from '@/app/app/useBrowseLocation';

interface KomaHeaderProps {
  compact?: boolean;
  quiet?: boolean;
  cityFilter: string;
  cityPickerOpen: boolean;
  onCityPickerOpen: (value: boolean) => void;
  onCityChange: (city: string) => void;
  searchQuery: string;
  searchPlaceholder?: string;
  searchLabel?: string;
  homeShortcuts?: { open: boolean; onOpen: () => void };
  browseLocation: BrowseLocationControls;
  homeActions?: { unread: number; receiptCue?: string; onReceiptCue?: () => void; onDishSearch: () => void };
  onSearchChange: (query: string) => void;
  onNotifyClick: () => void;
  onProfileClick: () => void;
}

export function KomaHeader({
  compact = false, quiet = false, cityFilter, cityPickerOpen, onCityPickerOpen, onCityChange, searchQuery, searchPlaceholder, searchLabel, homeShortcuts, homeActions, browseLocation, onSearchChange, onNotifyClick, onProfileClick,
}: KomaHeaderProps) {
  const receiptCue = homeActions?.receiptCue;
  return (
    <header className={quiet ? 'local-header local-header--quiet' : homeActions ? 'local-header komi-home-header' : homeShortcuts ? 'local-header local-header--with-shortcuts' : 'local-header'}>
      <div className="local-brand">
        <span className="komi-wordmark" role="img" aria-label="KÔMI" />
      </div>

      {!quiet && <KomiCitySelector value={cityFilter} open={cityPickerOpen} onOpenChange={onCityPickerOpen} onSelect={onCityChange} location={browseLocation} />}

      {homeActions && <button type="button" className="local-icon-button komi-home-bell" aria-label={homeActions.unread ? `Avisos, ${homeActions.unread} não lidos` : 'Avisos'} aria-haspopup="dialog" onClick={onNotifyClick}>
        <KomiSymbolGlyph name="aviso" signal={receiptCue} enter onSight onPlayed={homeActions.onReceiptCue} size={20} />
        {homeActions.unread > 0 && <span className="komi-unread-badge" aria-hidden="true">{homeActions.unread}</span>}
      </button>}

      {!quiet && <KomiSearchField value={searchQuery} onChange={onSearchChange}
        clearLabel={homeActions && "Limpar busca de restaurantes"}
        label={searchLabel ?? "Buscar pratos ou restaurantes"}
        placeholder={searchPlaceholder ?? (compact ? "O que você quer comer hoje?" : "Buscar prato ou restaurante")} />}
      {homeActions && searchQuery.trim() && <button type="button" className="local-text-button komi-dish-search" onClick={homeActions.onDishSearch}>
        Buscar pratos no Guia <KomaIcon name="arrow" size={15} />
      </button>}

      {homeShortcuts && <button type="button" className="local-icon-button local-home-avatar"
        aria-label="Abrir atalhos" aria-haspopup="dialog" aria-expanded={homeShortcuts.open}
        aria-controls={homeShortcuts.open ? 'local-home-shortcuts' : undefined} onClick={homeShortcuts.onOpen}>
        <span><KomaIcon name="profile" size={19} /></span>
      </button>}
      {!compact && !quiet && <div className="local-header-actions">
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
