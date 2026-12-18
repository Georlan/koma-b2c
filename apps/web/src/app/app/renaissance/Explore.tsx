'use client';

import { useEffect, useRef, useState } from 'react';
import { getPrototypeMenuPriceFrom } from '@koma-b2c/domain';
import { formatMoney } from '@/components/ds/formatMoney';
import { ArrowRight, ChevronRight, Compass, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  EMPTY_GUIDE_FILTERS, MARKET_CATEGORY_LABELS, countGuideFilters, getExploreResults, getGuideFilterOptions,
  getStoreCollections, guideFiltersFromCollection, normalizeExplore, withGuideQuickCollection,
  type GuideFilters, type StoreCollection,
} from '@koma-b2c/domain/prototype-explore';
import { getVisitedStores } from '@koma-b2c/domain/prototype-journal';
import { KomaIcon, komaCategoryIcon } from '@/components/ds/KomaIcon';
import { Heading, Sheet } from './common';
import { Panorama } from './ExploreArt';
import { Place, useExploreField } from './ExploreShared';
import { useKomi, useSession } from './context';
import { Creator, ExploreFeed } from './ExploreFeed';
import { Collections, MapView } from './ExplorePlaces';
import { TableInvite } from './Table';
import './explore.css';

const sections = [
  ['explore', 'Para você'], ['guide', 'Guia'], ['map', 'Mapa'], ['collections', 'Coleções'],
] as const;

export function Explore() {
  const { route, go } = useKomi();
  const { data, update } = useSession();
  const isVideo = route.screen === 'explore';
  const following = isVideo && !route.id && data.followingOnly;
  if (route.screen === 'creator') return <Creator/>;
  if (route.screen === 'search') return <Guide search/>;
  return <div className="kr-x">
    <nav className="kr-x-nav" aria-label="Explorar" data-video={isVideo || undefined}>
      {sections.map(([id, label]) => id === 'explore' ? <span key={id} className="kr-x-video-tabs">
        <button aria-current={isVideo && !following ? 'page' : undefined}
          onClick={() => {
            if (!isVideo) { if (update({ followingOnly: false })) go('explore'); }
            else if ((following || route.id) && update({ followingOnly: false }) && route.id) go('explore');
          }}>{label}</button>
        {isVideo && <button className="kr-x-following" aria-pressed={following} onClick={() => {
          if (update({ followingOnly: !following }) && route.id) go('explore');
        }}>Seguindo</button>}
      </span> : <button key={id} aria-current={route.screen === id ? 'page' : undefined}
        onClick={() => { if (route.screen !== id) go(id); }}>{label}</button>)}
    </nav>
    {route.screen === 'explore' && <ExploreFeed key={route.id} following={following}/>}
    {route.screen === 'guide' && <Guide key={(route.id || '') + '/' + (route.query || '')}/>}
    {route.screen === 'map' && <MapView key={(route.id || '') + '/' + (route.item || '')}/>}
    {route.screen === 'collections' && <Collections/>}
  </div>;
}

function Filters({ options, applied, count, apply, close }: {
  options: ReturnType<typeof getGuideFilterOptions>; applied: GuideFilters;
  count: (filters: GuideFilters) => number; apply: (filters: GuideFilters) => void; close: () => void;
}) {
  const [draft, setDraft] = useState(applied);
  const matches = count(draft);
  function group<T extends string>(title: string, choices: readonly T[], label: Record<T, string>, value: T | T[], choose: (key: T) => void) {
    return <fieldset className="kr-x-filter"><legend>{title}</legend>
      <div className="kr-x-chips">{choices.map(key =>
        <button key={key} aria-pressed={Array.isArray(value) ? value.includes(key) : value === key}
          onClick={() => choose(key)}>{label[key] || key}</button>)}</div>
    </fieldset>;
  }
  return <Sheet title="Filtrar o Guia" close={close}>
    {group('Ordenação', options.canSortByRating ? ['relevance','name','rating'] : ['relevance','name'],
      { relevance: 'Relevância', name: 'Nome', rating: 'Avaliação' }, draft.sort, sort => setDraft({ ...draft, sort }))}
    {group('Categoria', options.categories, MARKET_CATEGORY_LABELS, draft.categories,
      key => setDraft({ ...draft, categories: toggle(draft.categories, key) }))}
    {group('Disponibilidade', options.availability, { all: 'Todas', open: 'Aberto', guide: 'Só no Guia', orderable: 'Aceita pedidos' },
      draft.availability, availability => setDraft({ ...draft, availability }))}
    {options.modalities.length > 0 && group('Como receber', options.modalities, { Delivery: 'Entrega', Retirada: 'Retirada' },
      draft.modalities, key => setDraft({ ...draft, modalities: toggle(draft.modalities, key) }))}
    {(options.personal.length > 1 || draft.personal !== 'all') && group('Minhas listas', options.personal,
      { all: 'Todas', saved: 'Quero Provar', visited: 'Já provei' }, draft.personal, personal => setDraft({ ...draft, personal }))}
    <div className="kr-row kr-spread">
      <button className="kr-btn secondary" onClick={() => setDraft(EMPTY_GUIDE_FILTERS)}>Limpar</button>
      <button className="kr-btn" onClick={() => apply(draft)}>Ver {matches} {matches === 1 ? 'lugar' : 'lugares'}</button>
    </div>
  </Sheet>;
}

function toggle<T extends string>(list: T[], key: T) {
  return list.includes(key) ? list.filter(x => x !== key) : [...list, key];
}

function Guide({ search = false }: { search?: boolean }) {
  const { city, catalog, saved, identity, go, route } = useKomi();
  const visitedIds = getVisitedStores(identity.entries);
  const stores = catalog.filter(s => s.city === city);
  const [query, setQuery] = useExploreField('query', route.query || '');
  const [filters, setFilters] = useExploreField<GuideFilters>('filters', () => {
    if (route.id && stores.some(s => s.category === route.id)) return { ...EMPTY_GUIDE_FILTERS, categories: [route.id] };
    const shortcut = getStoreCollections(stores, saved, visitedIds).find(c => c.id === route.id);
    return guideFiltersFromCollection(shortcut?.id || 'todas');
  });
  const [panel, setPanel] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!search) return;
    const id = requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [search]);
  const options = getGuideFilterOptions(stores, saved, visitedIds);
  const run = (advanced: GuideFilters) => getExploreResults(stores, {
    query, collection: 'todas', occasion: null, savedIds: saved, visitedIds, advanced,
  });
  const { matches, dishes } = run(filters);
  const term = normalizeExplore(query);
  const count = countGuideFilters(filters);
  const selected = (key: StoreCollection) => key === 'salvas' ? filters.personal === 'saved' :
    key === 'visitadas' ? filters.personal === 'visited' : key === 'pedidos' ? filters.availability === 'orderable' :
    key === 'guia' ? filters.availability === 'guide' : count === 0;
  function reset() {
    setQuery('');
    setFilters(EMPTY_GUIDE_FILTERS);
  }
  return <section className="kr-page kr-stack">
    {search ? <Heading>Buscar</Heading> : <h1 className="kr-title kr-x-edition">Guia <em>local</em></h1>}
    {stores.length > 0 ? <>
      <div className="kr-row kr-x-find">
        <div className="kr-row">
          <Search size={19}/>
          <input type="search" aria-label="Buscar prato, bairro ou lugar" value={query} placeholder="Prato, bairro ou lugar"
            ref={input} onChange={e => setQuery(e.target.value)}/>
          {query && <button className="kr-icon" aria-label="Limpar busca" onClick={() => { setQuery(''); input.current?.focus(); }}><X size={18}/></button>}
        </div>
        <button className="kr-icon" aria-label={count ? 'Filtros do Guia · ' + count + ' em uso' : 'Filtros do Guia'} onClick={() => setPanel(true)}>
          <SlidersHorizontal size={20}/>{count > 0 && <span>{count}</span>}
        </button>
      </div>
      <div className="kr-x-chips kr-x-quick">
        {getStoreCollections(stores, saved, visitedIds).map(c =>
          <button key={c.id} aria-pressed={selected(c.id)} onClick={() => setFilters(c.id === 'todas' ? EMPTY_GUIDE_FILTERS :
            withGuideQuickCollection(filters, c.id))}>{c.label}</button>)}
      </div>
      {!search && !term && !count && <TableInvite/>}
      {dishes.length > 0 && <section>
        <h2>Pratos</h2>
        {dishes.map(({ item, restaurant, notice }) => {
          const price = getPrototypeMenuPriceFrom(item);
          return <button className="kr-x-dish kr-row" key={restaurant.id + item.id}
          onClick={() => go('dish', restaurant.id, item.id)}>
          {item.imageUrl ? <img src={item.imageUrl} alt=""/> : <KomaIcon name={komaCategoryIcon(restaurant.category)} size={38} treatment="editorial"/>}
          <span><strong>{item.name}</strong><small>{restaurant.name}</small>
            <small>{notice || (price.priceCents === null ? 'Ver opções' : (price.adjustable ? 'A partir de ' : '') + formatMoney(price.priceCents))}</small>
          </span>
          <ChevronRight size={18}/>
        </button>;})}
      </section>}
      {matches.length > 0 ? <section>
        {dishes.length > 0 && <h2>Restaurantes</h2>}
        {matches.map(store => <Place store={store} key={store.id}/>)}
      </section> : <div className="kr-x-empty kr-stack">
        <KomaIcon name="empty-search" size={45}/>
        <h2>Nenhum lugar encontrado</h2>
        <button className="kr-btn secondary" onClick={reset}>Limpar busca e filtros</button>
      </div>}
      {!term && !count && <button className="kr-x-route kr-x-invite" onClick={() => go('map')}>
        <span><small>{city}</small>Ver no mapa <ArrowRight size={18}/></span>
        <Panorama/>
      </button>}
      {panel && <Filters options={options} applied={filters} count={draft => run(draft).matches.length}
        close={() => setPanel(false)} apply={next => { setFilters(next); setPanel(false); }}/>}
    </> : <>
      <div className="kr-x-empty kr-stack">
        <Compass size={42}/>
        <h2>O Guia ainda não chegou aqui</h2>
        <p>O Diário funciona em qualquer cidade.</p>
        <button className="kr-btn" onClick={() => go('register')}>Registrar no Diário</button>
        <button className="kr-btn secondary" onClick={() => go('city')}>Escolher outra cidade</button>
      </div>
      <button className="kr-x-route" onClick={() => go('claim')}>Indicar um restaurante<ArrowRight size={18}/></button>
    </>}
  </section>;
}
