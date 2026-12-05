'use client';

import { useState } from 'react';
import {
  CATALOG_RESULT_MODES, getExploreResults, getStoreCollections, normalizeExplore, type CatalogResultMode, type ExploreOccasion, type StoreCollection,
} from '@koma-b2c/domain/prototype-explore';
import { getPrototypeMenuPriceFrom, type PrototypeMenuItem, type PrototypeRestaurant } from '@koma-b2c/domain';
import { KomaIcon } from './KomaIcon';
import { RestaurantCard } from './RestaurantCard';
import { HomeRestaurantCard } from './HomeRestaurantCard';
import { formatMoney } from './formatMoney';

interface ExploreGalleryProps {
  restaurants: readonly PrototypeRestaurant[];
  query: string;
  showCity?: boolean;
  mode: CatalogResultMode;
  onModeChange: (value: CatalogResultMode) => void;
  saved: readonly string[];
  visited: readonly string[];
  filter: StoreCollection;
  occasion: ExploreOccasion | null;
  onFilterChange: (value: StoreCollection) => void;
  onOccasionChange: (value: ExploreOccasion | null) => void;
  onClearSearch: () => void;
  onChooseCity: () => void;
  onSave: (id: string) => void;
  onSaved: () => void;
  onOpen: (store: PrototypeRestaurant, dish?: PrototypeMenuItem, source?: HTMLElement) => void;
}

function GuideDishPhoto({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <img className="komi-search-dish-photo" src={url} width={48} height={48} alt=""
    loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}

export function ExploreGallery({
  restaurants, query, showCity, mode, onModeChange, saved, visited, filter, occasion,
  onFilterChange, onOccasionChange, onClearSearch, onChooseCity, onSave, onOpen, onSaved,
}: ExploreGalleryProps) {
  const options = getStoreCollections(restaurants, saved, visited, filter).filter(({ id }) => id !== 'salvas');
  const selected = filter;
  const hasTerm = Boolean(normalizeExplore(query));
  const showDishes = hasTerm && mode === 'dishes';
  const { matches, dishes, occasions, selectedOccasion } = getExploreResults(restaurants, {
    query, collection: selected, occasion, savedIds: saved, visitedIds: visited,
  });
  const filtered = Boolean(selectedOccasion) || selected !== 'todas';
  const isEmpty = restaurants.length === 0;

  function clearSelection() {
    onFilterChange('todas');
    onOccasionChange(null);
  }

  const emptyMessage = isEmpty ? 'O guia desta cidade ainda está vazio.'
    : showDishes ? 'Nenhum prato encontrado.'
    : selected === 'visitadas' && !hasTerm ? 'Nenhuma visita registrada neste recorte.'
    : 'Nenhum restaurante encontrado.';

  return (
    <div className="komi-explore">
      <header className="komi-journey-heading"><h1>Guia da cidade</h1></header>
      {occasions.length > 0 && !hasTerm && (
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
          {filtered && <button type="button" className="local-text-button" onClick={clearSelection}>Limpar seleção</button>}
        </div>
        <div className="explore-filters" role="group" aria-label="Coleções de restaurantes">
          {options.map(({ id, label }) => <button type="button" key={id} className="explore-pill" aria-pressed={selected === id}
            onClick={() => onFilterChange(id)}>{label}</button>)}
          <button type="button" className="explore-pill" data-guide-saved-entry onClick={onSaved}>{showDishes ? 'Restaurantes em Quero Provar' : 'Quero Provar'}</button>
        </div>
        {showDishes && dishes.length > 0 ? dishes.map(({ restaurant, item, notice }) => {
          const key = `${restaurant.id}/${item.id}`;
          const { priceCents, adjustable } = getPrototypeMenuPriceFrom(item);
          return <button type="button" className="komi-journey-row komi-search-dish" key={key} data-catalog-result={key}
            onClick={(event) => onOpen(restaurant, item, event.currentTarget)}>
            {item.imageUrl && <GuideDishPhoto key={item.imageUrl} url={item.imageUrl} />}
            <span className="komi-search-dish-copy">
              <strong>{item.name}</strong>
              <small>{restaurant.name}</small>
              <small>{notice ?? 'Disponível para pedir'}</small>
            </span>
            <span className="komi-search-dish-price koma-num">{priceCents !== null && <>
              {adjustable && <small>A partir de</small>}<strong>{formatMoney(priceCents)}</strong>
            </>}<KomaIcon name="arrow" size={15} /></span>
          </button>;
        }) : !showDishes && matches.length > 0 ? <div className={hasTerm ? 'home-restaurant-list' : 'local-restaurant-grid'}>
          {matches.map(store => {
            const props = { restaurant: store, saved: saved.includes(store.id),
              onOpen: (source: HTMLElement) => onOpen(store, undefined, source), onToggleSave: () => onSave(store.id) };
            return hasTerm ? <HomeRestaurantCard key={store.id} {...props} showCity={showCity} />
              : <RestaurantCard key={store.id} {...props} variant="guide" />;
          })}
        </div> : <div className="explore-empty komi-guide-empty">
          <img className="komi-guide-empty-mark" src="/brand/komi/komi-icon-dark.png" width={32} height={32} alt="" />
          <div>
            <p role="status"><strong>{emptyMessage}</strong>{!isEmpty && hasTerm && <small>Confira a grafia ou tente outra busca.</small>}</p>
            <div className="komi-guide-empty-actions">
              {isEmpty ? <button type="button" className="local-text-button" onClick={onChooseCity}>Escolher outra cidade</button> : <>
                {hasTerm && <button type="button" className="local-text-button" onClick={onClearSearch}>Voltar à descoberta</button>}
                {filtered && <button type="button" className="local-text-button" onClick={clearSelection}>Remover filtros</button>}
              </>}
            </div>
          </div>
        </div>}
      </section>
    </div>
  );
}
