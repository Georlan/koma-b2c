import { getStoreCollections, filterStoreCollection, normalizeExplore, restaurantMatches, type StoreCollection } from '@koma-b2c/domain/prototype-explore';
import type { PrototypeRestaurant } from '@koma-b2c/domain';
import { KomaIcon } from './KomaIcon';
import { RestaurantCard } from './RestaurantCard';

export function ExploreGallery({ restaurants, query, saved, filter, onFilterChange, onSave, onOpen }: {
  restaurants: readonly PrototypeRestaurant[]; query: string; saved: readonly string[];
  filter: StoreCollection; onFilterChange: (value: StoreCollection) => void;
  onSave: (id: string) => void; onOpen: (store: PrototypeRestaurant) => void;
}) {
  const term = normalizeExplore(query);
  const options = getStoreCollections(restaurants, saved);
  const selected = options.some(({ id }) => id === filter) || filter === 'salvas' ? filter : 'todas';
  const result = filterStoreCollection(restaurants, selected, saved).filter((store) => restaurantMatches(store, term));
  return (
    <>
      <div className="explore-guide">
        <div><p>EXPLORAR</p><h1>Guia da cidade</h1></div>
        <span aria-hidden="true" className="explore-guide-icon"><KomaIcon name="explore" size={35} /></span>
      </div>
      <section aria-label="Restaurantes do guia" className="explore-gallery">
        {options.length > 1 && <div className="explore-filters" role="group" aria-label="Coleções de restaurantes">
          {options.map(({ id, label }) => <button type="button" key={id} className="explore-pill" aria-pressed={selected === id}
            onClick={() => onFilterChange(id)}>{label}</button>)}
        </div>}
        {result.length ? <div className="local-restaurant-grid">
          {result.map((store) => <RestaurantCard key={store.id} restaurant={store} saved={saved.includes(store.id)} variant="guide"
            onOpen={() => onOpen(store)} onToggleSave={() => onSave(store.id)} />)}
        </div> : <div className="explore-empty">
          <p>{selected === 'salvas' ? 'Nenhum restaurante salvo neste recorte.' : 'Nenhum restaurante encontrado.'}</p>
          {selected !== 'todas' && <button type="button" className="local-text-button" onClick={() => onFilterChange('todas')}>Ver todas <KomaIcon name="arrow" size={16} /></button>}
        </div>}
      </section>
    </>
  );
}
