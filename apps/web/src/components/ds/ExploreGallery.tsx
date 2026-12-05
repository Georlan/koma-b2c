import {
  CATALOG_RESULT_MODES, getExploreResults, getStoreCollections, normalizeExplore, type CatalogResultMode, type ExploreOccasion, type StoreCollection,
} from '@koma-b2c/domain/prototype-explore';
import type { PrototypeMenuItem, PrototypeRestaurant } from '@koma-b2c/domain';
import { KomaIcon } from './KomaIcon';
import { RestaurantCard } from './RestaurantCard';

interface ExploreGalleryProps {
  restaurants: readonly PrototypeRestaurant[];
  query: string;
  mode: CatalogResultMode;
  onModeChange: (value: CatalogResultMode) => void;
  saved: readonly string[];
  visited: readonly string[];
  filter: StoreCollection;
  occasion: ExploreOccasion | null;
  onFilterChange: (value: StoreCollection) => void;
  onOccasionChange: (value: ExploreOccasion | null) => void;
  onClearSearch: () => void;
  onSave: (id: string) => void;
  onSaved: () => void;
  onOpen: (store: PrototypeRestaurant, dish?: PrototypeMenuItem, source?: HTMLElement) => void;
}

export function ExploreGallery({
  restaurants, query, mode, onModeChange, saved, visited, filter, occasion,
  onFilterChange, onOccasionChange, onClearSearch, onSave, onOpen, onSaved,
}: ExploreGalleryProps) {
  const options = getStoreCollections(restaurants, saved, visited, filter).filter(({ id }) => id !== 'salvas');
  const selected = filter;
  const hasTerm = Boolean(normalizeExplore(query));
  const showDishes = hasTerm && mode === 'dishes';
  const { matches, dishes, occasions, selectedOccasion } = getExploreResults(restaurants, {
    query, collection: selected, occasion, savedIds: saved, visitedIds: visited,
  });

  function reset() {
    onClearSearch();
    onModeChange('restaurants');
    onFilterChange('todas');
    onOccasionChange(null);
  }

  return (
    <div className="komi-explore">
      <header className="komi-journey-heading"><h1>Guia da cidade</h1></header>
      {occasions.length > 0 && !query.trim() && (
        <section aria-label="Por ocasião">
          <h2>Por ocasião</h2>
          <div className="komi-occasion-list">
            {occasions.map(({ id, label, stores, icon, artwork }) => (
              <button type="button" key={id} className="komi-occasion" aria-pressed={selectedOccasion === id}
                onClick={() => onOccasionChange(selectedOccasion === id ? null : id)}>
                <span className="komi-occasion-copy">
                  <strong>{label}</strong>
                  <small>{stores.length} {stores.length === 1 ? 'restaurante' : 'restaurantes'}</small>
                </span>
                {artwork ? <img src={artwork} alt="" width={68} height={62} decoding="async" /> : <KomaIcon name={icon} size={30} />}
              </button>
            ))}
          </div>
        </section>
      )}
      {hasTerm && <div className="komi-search-modes" role="group" aria-label="Tipo de resultado">
        {CATALOG_RESULT_MODES.map(({ id, label }) => <button type="button" key={id} aria-pressed={mode === id}
          onClick={() => onModeChange(id)}>{label}</button>)}
      </div>}
      <section aria-label={showDishes ? 'Pratos encontrados' : 'Restaurantes do guia'} className={'explore-gallery' + (showDishes ? ' komi-dish-results' : '')}>
        <div className="komi-journey-inline-head">
          <h2>{showDishes ? 'Pratos encontrados' : hasTerm ? 'Restaurantes encontrados' : 'Restaurantes'}</h2>
          {(selectedOccasion || selected !== 'todas') &&
            <button type="button" className="local-text-button" onClick={reset}>Limpar seleção</button>}
        </div>
        <div className="explore-filters" role="group" aria-label="Coleções de restaurantes">
            {options.map(({ id, label }) => <button type="button" key={id} className="explore-pill" aria-pressed={selected === id}
              onClick={() => onFilterChange(id)}>{label}</button>)}
            <button type="button" className="explore-pill" data-guide-saved-entry onClick={onSaved}>Quero Provar</button>
          </div>
        {showDishes ? (dishes.length ? dishes.map(({ restaurant, item, notice }) => {
          const label = `${item.name} ${restaurant.name}${notice ? ` ${notice}` : ''}`;
          return <button type="button" className="komi-journey-row komi-search-dish" key={`${restaurant.id}/${item.id}`} aria-label={label}
            onClick={(event) => onOpen(restaurant, item, event.currentTarget)}>
            <span><strong>{item.name}</strong><small>{restaurant.name}{notice && <><span aria-hidden="true"> · </span>{notice}</>}</small></span>
            <KomaIcon name="arrow" size={17} />
          </button>;
        }) : <div className="explore-empty" role="status">
          <p>{restaurants.length === 0 ? 'O guia desta cidade ainda está vazio.' : 'Nenhum prato encontrado. Tente outro termo ou ajuste os filtros.'}</p>
        </div>) : matches.length > 0 ? <div className="local-restaurant-grid">
          {matches.map(store => <RestaurantCard key={store.id} restaurant={store} saved={saved.includes(store.id)} variant="guide"
            onOpen={source => onOpen(store, undefined, source)} onToggleSave={() => onSave(store.id)} />)}
        </div> : <div className="explore-empty" role="status">
          <p>{restaurants.length === 0 ? 'O guia desta cidade ainda está vazio.' : selected === 'salvas' ? 'Nenhum restaurante salvo neste recorte.' : selected === 'visitadas' ? 'Nenhuma visita registrada neste recorte.' : 'Nenhum restaurante encontrado.'}</p>
        </div>}
      </section>
    </div>
  );
}
