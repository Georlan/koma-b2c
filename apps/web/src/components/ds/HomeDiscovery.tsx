'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { homeDiscoveryImage, homeDiscoveryStatus, type HomeDiscoveryItem } from '@koma-b2c/domain/prototype-home-discovery';
import { LocalDialog } from './LocalDialog';
import { LocalSheetHandle } from './LocalSheetHandle';
import { KomiSymbolGlyph } from './KomiSymbol';
import { KomaIcon } from './KomaIcon';

type DiscoveryItem = HomeDiscoveryItem;
type Option = { id: string; label: string };
type ScrollMemory = { current: Map<string, number> };

export function EditorialCollection({ children, id, scrollMemory, rail, label = 'Deslize para ver mais restaurantes' }: {
  children: React.ReactNode; id: string; scrollMemory: ScrollMemory; rail: boolean; label?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (rail && track.current) track.current.scrollLeft = scrollMemory.current.get(id) ?? 0;
  }, [id, rail, scrollMemory]);
  return <div ref={track} className="komi-discovery-items" data-rail={rail || undefined}
    tabIndex={rail ? 0 : undefined} role={rail ? "group" : undefined} aria-label={rail ? label : undefined}
    onScroll={rail ? event => scrollMemory.current.set(id, event.currentTarget.scrollLeft) : undefined}>{children}</div>;
}

export function HomeDiscovery({ title, collectionId, city, scrollMemory, items, savedIds, onSave, onOpen }: {
  title: string; collectionId: string; city: string; scrollMemory: ScrollMemory;
  items: DiscoveryItem[]; savedIds: string[]; onSave: (id: string) => boolean | void;
  onOpen: (store: PrototypeRestaurant, source: HTMLButtonElement) => void;
}) {
  const [feedback, setFeedback] = useState<{ id: string; n: number }>();
  const [failedPhotos, setFailedPhotos] = useState<string[]>([]);
  if (!items.length) return null;
  const rail = items.length > 1 && items.every(({ store }) => homeDiscoveryImage(store));
  return (
    <section className="komi-discovery komi-feed-block" aria-labelledby="komi-discovery-title">
      <h2 id="komi-discovery-title">{title}</h2>
      <EditorialCollection id={`${city}:${collectionId}`} scrollMemory={scrollMemory} rail={rail}>
        {items.map(({ store, reason, status }) => {
          const candidate = homeDiscoveryImage(store);
          const photo = candidate && !failedPhotos.includes(candidate) ? candidate : null;
          const statusId = `komi-discovery-status-${store.id}`;
          const reasonId = `komi-discovery-reason-${store.id}`;
          const saved = savedIds.includes(store.id);
          return <article key={store.id} data-discovery-id={store.id} className="komi-discovery-entry">
            <button className="komi-discovery-open" type="button" onClick={event => onOpen(store, event.currentTarget)}
              aria-label={`Ver ${store.name}`} aria-describedby={`${statusId} ${reasonId}`}>
              {(candidate || rail) && <div className="komi-discovery-visual">
                {photo ? <img src={photo} alt="" loading="lazy" decoding="async" width={384} height={288} data-position="food"
                  onError={() => setFailedPhotos(previous => [...previous, photo])} />
                  : <KomaIcon name="empty-search" size={28} />}
              </div>}
              <span className="komi-discovery-copy">
                <strong>{store.name}</strong>
                <span className="komi-discovery-location">{city === 'Todas' ? store.city : store.neighborhood}</span>
                <span id={statusId} className="komi-discovery-status" data-ordering={status === 'pedidos' ? 'yes' : undefined}>{homeDiscoveryStatus(status)}</span>
                <span id={reasonId} className="komi-discovery-why">{reason}</span>
              </span>
            </button>
            <button type="button" className="komi-discovery-save" aria-label={`${saved ? 'Remover' : 'Salvar'} ${store.name} ${saved ? 'de' : 'em'} Quero Provar`}
              aria-pressed={saved} onClick={() => { if (onSave(store.id) === true) setFeedback(old => ({ id: store.id, n: (old?.n ?? 0) + 1 })); }}>
              <KomiSymbolGlyph name={saved ? 'guardar' : 'desmarcar'} signal={feedback?.id === store.id ? feedback.n : undefined} size={19} detail="var(--koma-accent-soft)" />
            </button>
          </article>;
        })}
      </EditorialCollection>
    </section>
  );
}

export function HomePreferenceSheet({ preferences, options, onApply, onClose }: {
  preferences: string[]; options: Option[]; onApply: (value: string[]) => void; onClose: () => void;
}) {
  const [draft, setDraft] = useState(preferences);
  return <LocalDialog label="Preferências gastronômicas" onClose={onClose} sheet dismissOnBackdrop className="komi-preferences-sheet">
    <LocalSheetHandle onDismiss={onClose} />
    <div className="komi-preferences-title">
      <h2>O que você gosta?</h2>
      <button className="local-icon-button" type="button" aria-label="Fechar preferências" onClick={onClose}><KomaIcon name="close" size={21} /></button>
    </div>
    <p>Escolha o que quer ver mais. Você pode mudar depois, sem criar conta.</p>
    <div className="komi-preferences-options" role="group" aria-label="Tipos de cozinha">
      {options.map(({ id, label }) => <button type="button" key={id} aria-pressed={draft.includes(id)}
        onClick={() => setDraft(current => current.includes(id) ? current.filter(v => v !== id) : [...current, id])}>
        {label}
      </button>)}
    </div>
    <div className="komi-preferences-actions">
      <button type="button" className="koma-btn-secondary" onClick={() => setDraft([])} disabled={!draft.length}>Limpar</button>
      <button type="button" className="koma-btn" onClick={() => onApply(draft)}>Aplicar</button>
    </div>
  </LocalDialog>;
}
