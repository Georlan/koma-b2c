import { useState } from 'react';
import { buildPrototypeExplore, filterPrototypeExplore, type ExploreCollectionId, type ExplorePin } from '@koma-b2c/domain/prototype-explore';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { DishArt } from './DishCard';
import { KomaIcon } from './KomaIcon';

export function ExploreGallery({ restaurants, query, saved, onSave, onOpen, onPlaces }: {
  restaurants: readonly PrototypeRestaurant[]; query: string; saved: readonly string[];
  onSave: (key: string) => void; onOpen: (pin: ExplorePin) => void; onPlaces: () => void;
}) {
  const [filter, setFilter] = useState<ExploreCollectionId>('todos');
  const { pins, collections } = buildPrototypeExplore(restaurants, query);
  const showSaved = pins.some(({ key }) => saved.includes(key)) || filter === 'salvos';
  const options: { id: ExploreCollectionId; label: string }[] = [
    { id: 'todos', label: 'Tudo' }, ...collections, ...(showSaved ? [{ id: 'salvos' as const, label: 'Salvos' }] : []),
  ];
  const selected = options.some(({ id }) => id === filter) ? filter : 'todos';
  const displayed = filterPrototypeExplore(pins, selected, saved);
  return (
    <section aria-label="Galeria de pratos" className="explore-gallery">
      {options.length > 1 && <div className="explore-filters" role="group" aria-label="Coleções">
        {options.map(({ id, label }) => <button key={id} type="button" className="explore-pill"
          aria-pressed={selected === id} onClick={() => setFilter(id)}>{label}</button>)}
      </div>}
      {displayed.length > 0 ? <div className="explore-tiles">
        {displayed.map((entry) => {
          const isSaved = saved.includes(entry.key);
          return <article className="explore-tile" key={entry.key}>
            <button type="button" className="explore-open" onClick={() => onOpen(entry)}>
              <span className="explore-art" aria-hidden="true"><DishArt item={entry.item} /></span>
              <strong>{entry.item.name}</strong>
              <small>{entry.restaurant.name}{!entry.restaurant.isOpen && ' · Fechado'}</small>
            </button>
            <button type="button" className="local-icon-button local-save explore-save"
              aria-label={`${isSaved ? 'Remover dos salvos' : 'Salvar prato'}: ${entry.item.name}`}
              aria-pressed={isSaved} onClick={() => onSave(entry.key)}><KomaIcon name="bookmark" size={18} /></button>
          </article>;
        })}
      </div> : <div className="explore-empty">
        <p>{selected === 'salvos' ? 'Nenhum prato salvo nesta busca.' : query.trim() ? 'Nenhum prato encontrado.' : 'Ainda não há pratos para explorar nesta cidade.'}</p>
        {selected !== 'salvos' && <button type="button" className="local-text-button" onClick={onPlaces}>Ver restaurantes <KomaIcon name="arrow" size={16} /></button>}
      </div>}
    </section>
  );
}
