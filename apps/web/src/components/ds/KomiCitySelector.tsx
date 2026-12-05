'use client';

import { useState, type FormEvent } from 'react';
import { BROWSE_ADDRESS_EXAMPLE, browseChoiceKey, findDemoBrowseAddress } from '@koma-b2c/domain/prototype-browse-location';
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

function AddressLookup({ onAddress }: { onAddress: BrowseLocationControls['onAddress'] }) {
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const result = findDemoBrowseAddress(searched);
  function find(event: FormEvent) {
    event.preventDefault();
    setSearched(query.trim());
  }
  return <form className="komi-address-lookup" onSubmit={find}>
    <label htmlFor="komi-browse-address">Buscar por endereço</label>
    <div>
      <input id="komi-browse-address" value={query} maxLength={180} placeholder="Rua, número e cidade" autoComplete="off"
        aria-describedby="komi-address-scope" onChange={event => { setQuery(event.target.value); setSearched(''); }} />
      <button className="koma-btn" type="submit" disabled={!query.trim()}>Buscar</button>
    </div>
    <small id="komi-address-scope">A busca aceita endereços de demonstração. Para um ponto real, use o GPS.</small>
    <button className="local-text-button" type="button"
      onClick={() => { setQuery(BROWSE_ADDRESS_EXAMPLE); setSearched(''); }}>Preencher um exemplo</button>
    {searched && !result && <p role="status">Endereço não encontrado na demonstração. Não usamos o centro da cidade como aproximação.</p>}
    {result && <button type="button" className="komi-address-match" onClick={() => onAddress(result)}>
      <KomaIcon name="pin" size={18} /><span><strong>{result.label}</strong><small>Endereço fictício · Usar este ponto</small></span>
    </button>}
  </form>;
}

export function KomiCitySelector({ value, open, onOpenChange, onSelect, location }: {
  location: BrowseLocationControls;
  value: string; open: boolean; onOpenChange: (open: boolean) => void; onSelect: (value: string) => void;
}) {
  const current = KOMI_CITIES.find(city => city.value === value);
  const close = () => onOpenChange(false);
  return <>
    <button className="local-city komi-city-trigger" type="button"
      aria-label={`Cidade, ${current?.label ?? value}`} aria-haspopup="dialog"
      aria-expanded={open} aria-controls={open ? 'komi-cities' : undefined} onClick={() => onOpenChange(true)}>
      <KomaIcon name="pin" size={15} /><span>{current?.label ?? value}</span><KomaIcon name="chevron" size={13} />
    </button>
    {open && <LocalDialog label="Localização para explorar" id="komi-cities" onClose={close} sheet dismissOnBackdrop className="komi-city-sheet">
      <LocalSheetHandle onDismiss={close} />
      <div className="komi-city-heading">
        <div><h2>Localização</h2><p>Encontre restaurantes por perto.</p></div>
        <button type="button" aria-label="Fechar seletor de localização" className="local-icon-button" onClick={close}><KomaIcon name="close" size={20} /></button>
      </div>
      <AddressLookup onAddress={location.onAddress} />
      <div className="komi-location-options">
        <button type="button" className="komi-location-gps" aria-label={location.pending ? 'Buscando posição precisa…' : 'Usar minha localização'} disabled={location.pending} onClick={location.locate}>
          <KomaIcon name="pin" size={21} /><span><strong>{location.pending ? 'Buscando posição precisa…' : 'Usar minha localização'}</strong>
          <small>Encontrar restaurantes a partir do GPS</small></span><KomaIcon name="arrow" size={16} />
        </button>
        {location.message && <p role="status">{location.message}</p>}
      </div>
      <section className="komi-location-context" aria-label="Em uso">
        <h3>Em uso</h3>
        <div className="komi-location-current">
          <KomaIcon name="pin" size={17} />
          <span><strong>{location.current?.label ?? current?.label ?? value}</strong>
            <small>{location.current?.source === 'demo' ? 'Endereço fictício' : location.current?.source === 'gps' ? 'Ponto do GPS' : 'Região exibida; GPS ainda não confirmado'}</small>
          </span><KomaIcon name="checked" size={16} />
        </div>
        {location.enabled && <button type="button" className="local-text-button" onClick={location.onManual}>Desativar GPS</button>}
      </section>
      {location.recent.length > 0 && <section className="komi-location-context" aria-label="Locais recentes">
        <div className="komi-location-subhead"><h3>Recentes</h3><button type="button" className="local-text-button" onClick={location.onClearRecent}>Limpar recentes</button></div>
        {location.recent.map(item => <button type="button" className="komi-location-recent" key={browseChoiceKey(item)} onClick={() => location.onAddress(item)}>
          <KomaIcon name="clock" size={18} /><span><strong>{item.label}</strong><small>{item.source === 'demo' ? 'Endereço fictício' : 'Ponto GPS recente'}</small></span>
        </button>)}
      </section>}
      <small className="komi-location-footnote">O endereço para entrega fica na sacola.</small>
      <button type="button" className="local-text-button komi-location-catalog" onClick={() => { location.onManual(); onSelect('Todas'); }}>
        Explorar todo o catálogo
      </button>
    </LocalDialog>}
  </>;
}
