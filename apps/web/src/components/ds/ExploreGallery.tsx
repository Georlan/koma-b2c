'use client';

import { useState } from 'react';
import {
  CATALOG_RESULT_MODES, EMPTY_GUIDE_FILTERS, countGuideFilters, getExploreResults, getGuideFilterOptions, getStoreCollections,
  normalizeExplore, withGuideQuickCollection, type CatalogResultMode, type ExploreOccasion, type GuideFilters, type StoreCollection,
} from '@koma-b2c/domain/prototype-explore';
import { getPrototypeMenuPriceFrom, type PrototypeMenuItem, type PrototypeRestaurant } from '@koma-b2c/domain';
import { KomaIcon } from './KomaIcon';
import { RestaurantCard } from './RestaurantCard';
import { HomeRestaurantCard } from './HomeRestaurantCard';
import { formatMoney } from './formatMoney';
import { GuideFilterSheet } from './GuideFilterSheet';
import { SlidersHorizontal } from 'lucide-react';

interface ExploreGalleryProps {
  restaurants: readonly PrototypeRestaurant[];
  query: string;
  showCity?: boolean;
  mode: CatalogResultMode;
  onModeChange: (value: CatalogResultMode) => void;
  saved: readonly string[];
  visited: readonly string[];
  filters: GuideFilters;
  filtersOpen: boolean;
  occasion: ExploreOccasion | null;
  onFilterChange: (value: GuideFilters) => void;
  onOpenFilters: () => void;
  onCloseFilters: () => void;
  onOccasionChange: (value: ExploreOccasion | null) => void;
  onClearSearch: () => void;
  onChooseCity: () => void;
  onSave: (id: string) => void;
  onSaved: () => void;
  onOpen: (store: PrototypeRestaurant, dish?: PrototypeMenuItem, source?: HTMLElement) => void;
}

function GuideEmptyMark() {
  return <svg className="komi-guide-empty-mark" viewBox="0 0 44 44" width={44} height={44} aria-hidden="true" focusable="false">
    <path className="komi-guide-empty-cut" d="M13 2H42L33 42H2Z" fill="currentColor" />
    <path d="M10 29h24m-21-4a9 9 0 0 1 18 0M11 25h22M22 16v-2m-4-5 2-3m5 4 3-3"
      fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.65" />
  </svg>;
}

function GuideDishPhoto({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return <img className="komi-search-dish-photo" src={url} width={48} height={48} alt=""
    loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}

export function ExploreGallery({
  restaurants, query, showCity, mode, onModeChange, saved, visited, filters, filtersOpen, occasion,
  onFilterChange, onOpenFilters, onCloseFilters, onOccasionChange, onClearSearch, onChooseCity, onSave, onOpen, onSaved,
}: ExploreGalleryProps) {
  const activeCount = countGuideFilters(filters);
  const hasTerm = Boolean(normalizeExplore(query));
  const showDishes = hasTerm && mode === 'dishes';
  const resultFor = (advanced: GuideFilters) => getExploreResults(restaurants, {
    query, collection: 'todas', occasion, savedIds: saved, visitedIds: visited, advanced,
  });
  const { matches, dishes, occasions, selectedOccasion } = resultFor(filters);
  const filtered = Boolean(selectedOccasion) || activeCount > 0;
  const compactStores = hasTerm || (filtered && matches.length === 1);
  const isEmpty = restaurants.length === 0;
  const options = restaurants.length ? getStoreCollections(restaurants, saved, visited) : [];
  const quickOptions = options.filter(({ id }) => id !== 'todas' && id !== 'salvas');
  const count = showDishes ? dishes.length : matches.length;
  const unit = showDishes ? 'prato' : 'restaurante';

  function quickActive(option: StoreCollection) {
    if (option === 'pedidos') return filters.availability === 'orderable';
    if (option === 'guia') return filters.availability === 'guide';
    return option === 'visitadas' && filters.personal === 'visited';
  }

  function clearSelection() {
    onFilterChange(EMPTY_GUIDE_FILTERS);
    onOccasionChange(null);
  }

  const emptyMessage = isEmpty ? 'O guia desta cidade ainda está vazio.'
    : showDishes ? 'Nenhum prato encontrado.'
    : filters.personal === 'visited' && !hasTerm ? 'Nenhuma visita registrada neste recorte.'
    : filters.personal === 'saved' && !hasTerm ? 'Nenhum restaurante salvo neste recorte.'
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
          {!isEmpty && <button type="button" className="explore-pill komi-guide-filter-trigger" aria-haspopup="dialog"
            aria-expanded={filtersOpen} aria-controls={filtersOpen ? 'guide-filter-sheet' : undefined}
            data-guide-filters onClick={onOpenFilters}>
            <SlidersHorizontal aria-hidden="true" size={16} /> Filtros
            {activeCount > 0 && <span key={activeCount} className="komi-guide-filter-count">{activeCount}<span className="local-sr-only"> {activeCount === 1 ? 'filtro ativo' : 'filtros ativos'}</span></span>}
          </button>}
        </div>
        {!isEmpty && <div className="explore-filters" role="group" aria-label="Atalhos e filtros rápidos">
          {quickOptions.map(({ id, label }) => <button type="button" key={id} className="explore-pill" aria-pressed={quickActive(id)}
            onClick={() => onFilterChange(withGuideQuickCollection(filters, id))}>{label}</button>)}
          <button type="button" className="explore-pill" data-guide-saved-entry onClick={onSaved}>{showDishes ? 'Quero Provar · lojas' : 'Quero Provar'}</button>
          {filtered && count > 0 && <button type="button" className="local-text-button" onClick={clearSelection}>Limpar seleção</button>}
        </div>}
        {count > 0 && (hasTerm || filtered) && <p className="komi-guide-result-count" role="status">{count} {unit}{count === 1 ? '' : 's'}</p>}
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
        }) : !showDishes && matches.length > 0 ? <div className={compactStores ? 'home-restaurant-list' : 'local-restaurant-grid'}>
          {matches.map(store => {
            const props = { restaurant: store, saved: saved.includes(store.id),
              onOpen: (source: HTMLElement) => onOpen(store, undefined, source), onToggleSave: () => onSave(store.id) };
            return compactStores ? <HomeRestaurantCard key={store.id} {...props} showCity={showCity} showCatalogModalities />
              : <RestaurantCard key={store.id} {...props} variant="guide" />;
          })}
        </div> : <div className="explore-empty komi-guide-empty">
          <GuideEmptyMark />
          <div>
            <p role="status"><strong>{emptyMessage}</strong><small>{isEmpty
              ? 'Escolha outra cidade para explorar o catálogo.'
              : hasTerm && filtered ? 'Tente outro termo ou ajuste os filtros.'
              : hasTerm ? 'Confira a grafia ou tente outro termo.'
              : 'Ajuste os filtros para ver mais opções.'}</small></p>
            <div className="komi-guide-empty-actions">
              {isEmpty ? <>
                <button type="button" className="local-text-button" onClick={onChooseCity}>Escolher outra cidade</button>
                <button type="button" className="local-text-button" data-guide-saved-entry onClick={onSaved}>Quero Provar</button>
              </> : <>
                {hasTerm && <button type="button" className="local-text-button" onClick={onClearSearch}>Voltar à descoberta</button>}
                {filtered && <button type="button" className="local-text-button" onClick={clearSelection}>Remover filtros</button>}
              </>}
            </div>
          </div>
        </div>}
      </section>
      {filtersOpen && <GuideFilterSheet applied={filters} options={getGuideFilterOptions(restaurants, saved, visited)}
        resultCount={candidate => { const results = resultFor(candidate); return showDishes ? results.dishes.length : results.matches.length; }}
        unit={unit} onApply={candidate => { onFilterChange(candidate); onCloseFilters(); }} onClose={onCloseFilters} />}
    </div>
  );
}
