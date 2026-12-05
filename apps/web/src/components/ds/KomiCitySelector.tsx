'use client';

import { useRef, type KeyboardEvent } from 'react';
import { KomaIcon } from './KomaIcon';
import { LocalDialog } from './LocalDialog';
import type { BrowseLocationControls } from '@/app/app/useBrowseLocation';
import { LocalSheetHandle } from './LocalSheetHandle';

export const KOMI_CITIES = [
  { value: 'Limoeiro do Norte', label: 'Limoeiro do Norte' },
  { value: 'Russas', label: 'Russas' },
  { value: 'Tabuleiro do Norte', label: 'Tabuleiro do Norte' },
  { value: 'Todas', label: 'Todas as cidades' },
] as const;

export function KomiCitySelector({ value, open, onOpenChange, onSelect, location }: {
  location?: BrowseLocationControls;
  value: string; open: boolean; onOpenChange: (open: boolean) => void; onSelect: (value: string) => void;
}) {
  const current = KOMI_CITIES.find(city => city.value === value);
  const list = useRef<HTMLDivElement>(null);
  const close = () => onOpenChange(false);
  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const options = Array.from(list.current?.querySelectorAll<HTMLButtonElement>('button') ?? []);
    const active = options.indexOf(document.activeElement as HTMLButtonElement);
    if (!options.length || active < 0) return;
    const next = event.key === 'ArrowDown' ? (active + 1) % options.length
      : event.key === 'ArrowUp' ? (active + options.length - 1) % options.length
      : event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : -1;
    if (next < 0) return;
    event.preventDefault(); options[next]?.focus();
  }
  return <>
    <button className="local-city komi-city-trigger" type="button"
      aria-label={`Cidade, ${current?.label ?? value}`} aria-haspopup="dialog"
      aria-expanded={open} aria-controls={open ? 'komi-cities' : undefined} onClick={() => onOpenChange(true)}>
      <KomaIcon name="pin" size={15} /><span>{current?.label ?? value}</span><KomaIcon name="chevron" size={13} />
    </button>
    {open && <LocalDialog label="Escolher cidade" id="komi-cities" onClose={close} sheet dismissOnBackdrop className="komi-city-sheet">
      <LocalSheetHandle onDismiss={close} />
      <div className="komi-city-heading">
        <div><h2>Escolha sua cidade</h2><p>{location ? "Use sua localização ou escolha uma cidade para explorar." : "Veja os restaurantes de cada região."}</p></div>
        <button type="button" aria-label="Fechar seletor de cidade" className="local-icon-button" onClick={close}><KomaIcon name="close" size={20} /></button>
      </div>
      {location && <div className="komi-location-options">
        <button type="button" className="koma-btn" disabled={location.pending} onClick={location.locate}>
          <KomaIcon name="pin" size={18} />{location.pending ? 'Localizando…' : 'Usar minha localização'}
        </button>
        {location.enabled && <button type="button" className="local-text-button" onClick={location.onManual}>Não usar localização</button>}
        {location.message && <p role="status">{location.message}</p>}
      </div>}
      <div className="komi-city-list" role="group" aria-label="Cidades disponíveis" ref={list} onKeyDown={moveFocus}>
        {KOMI_CITIES.map(({ value: candidate, label }) => <button type="button" key={candidate}
          aria-pressed={candidate === value} data-all={candidate === 'Todas' || undefined}
          {...(candidate === value ? { autoFocus: true } : {})}
          onClick={() => { location?.onManual(); close(); if (candidate !== value) onSelect(candidate); }}>
          <span className="komi-city-marker"><KomaIcon name={candidate === 'Todas' ? 'explore' : 'pin'} size={18} /></span>
          <strong>{label}</strong>
          {candidate === value && <span className="komi-city-check"><KomaIcon name="checked" size={17} /></span>}
        </button>)}
      </div>
    </LocalDialog>}
  </>;
}
