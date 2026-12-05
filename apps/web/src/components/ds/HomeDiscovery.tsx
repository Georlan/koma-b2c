'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { homeDiscoveryImage, homeDiscoveryStatus, type homeDiscover } from '@koma-b2c/domain/prototype-home-discovery';
import { LocalDialog } from './LocalDialog';
import { LocalSheetHandle } from './LocalSheetHandle';
import { MotionGlyph } from './KomiMotion';
import { KomaIcon } from './KomaIcon';

type DiscoveryItem = ReturnType<typeof homeDiscover>[number];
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

export function HomeDiscovery({ title, city, scrollMemory, items, savedIds, onSave, onOpen }: {
  title: string; city: string; scrollMemory: ScrollMemory;
  items: DiscoveryItem[]; savedIds: string[]; onSave: (id: string) => void;
  onOpen: (store: PrototypeRestaurant, source: HTMLButtonElement) => void;
}) {
  const [failedPhotos, setFailedPhotos] = useState<string[]>([]);
  if (!items.length) return null;
  const rail = items.length > 1;
  return (
    <section className="komi-discovery komi-feed-block" aria-labelledby="komi-discovery-title">
      <h2 id="komi-discovery-title">{title}</h2>
      <EditorialCollection id={city} scrollMemory={scrollMemory} rail={rail}>
        {items.map(({ store, reason, status }) => {
          const candidate = homeDiscoveryImage(store, { prototypeIllustrations: true });
          const photo = candidate && !failedPhotos.includes(candidate.url) ? candidate : null;
          const displayReason = reason === 'Disponível para pedidos' ? 'Para conhecer na cidade' : reason;
          const showReason = !rail || (reason.startsWith('Você gosta de') || (title !== 'Hora do almoço' && reason.startsWith('Ideia para')));
          const statusId = `komi-discovery-status-${store.id}`;
          const reasonId = `komi-discovery-reason-${store.id}`;
          const saved = savedIds.includes(store.id);
          return <article key={store.id} data-discovery-id={store.id} className="komi-discovery-entry">
            <button className="komi-discovery-open" type="button" onClick={event => onOpen(store, event.currentTarget)}
              aria-label={`Ver ${store.name}`} aria-describedby={showReason ? `${statusId} ${reasonId}` : statusId}>
              {(candidate || rail) && <div className="komi-discovery-visual">
                {photo ? <img src={photo.url} alt="" loading="lazy" decoding="async" width={384} height={288} data-position={photo.position}
                  onError={() => setFailedPhotos(previous => [...previous, photo.url])} />
                  : <KomaIcon name="empty-search" size={28} />}
                {photo?.illustrative && <span>Foto ilustrativa</span>}
              </div>}
              <span className="komi-discovery-copy">
                <strong>{store.name}</strong>
                <span className="komi-discovery-location">{city === 'Todas' ? store.city : store.neighborhood}</span>
                <span id={statusId} className="komi-discovery-status" data-ordering={status === 'pedidos' ? 'yes' : undefined}>{homeDiscoveryStatus(status)}</span>
                {showReason && <span key={reason} id={reasonId} className="komi-discovery-why">{displayReason}</span>}
              </span>
            </button>
            <button type="button" className="komi-discovery-save" aria-label={`${saved ? 'Remover' : 'Salvar'} ${store.name} ${saved ? 'de' : 'em'} Quero Provar`}
              aria-pressed={saved} onClick={(event) => {
                const icon = event.currentTarget.querySelector('svg');
                if (icon && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                  icon.getAnimations().forEach(a => a.cancel());
                  icon.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }],
                    { duration: 220, easing: 'ease-out' });
                }
                onSave(store.id);
              }}>
              <MotionGlyph cue={saved ? 'save' : 'remove'} signal={saved}><KomaIcon name="bookmark" size={19} /></MotionGlyph>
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
