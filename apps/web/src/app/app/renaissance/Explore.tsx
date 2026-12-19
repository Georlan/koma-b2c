'use client';

import { useEffect, useRef, useState } from 'react';
import { getPrototypeMenuPriceFrom } from '@koma-b2c/domain';
import { formatMoney } from '@/components/ds/formatMoney';
import { ArrowRight, ChevronRight, Compass, List, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  EMPTY_GUIDE_FILTERS, MARKET_CATEGORY_LABELS, countGuideFilters, getExploreResults, getExploreOccasions, getGuideFilterOptions,
  getStoreCollections, guideFiltersFromCollection, normalizeExplore, withGuideQuickCollection,
  type ExploreOccasion, type GuideFilters, type StoreCollection,
} from '@koma-b2c/domain/prototype-explore';
import { buildPrototypeClubHome } from '@koma-b2c/domain/prototype-club-home';
import { getVisitedStores } from '@koma-b2c/domain/prototype-journal';
import { KomaIcon, komaCategoryIcon } from '@/components/ds/KomaIcon';
import { Heading, Sheet } from './common';
import { atlasPoints } from './guide-atlas-data';
import { GuideAtlas, GuideDrawer } from './GuideAtlas';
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
  if (route.screen === 'search') return <Guide key={route.query} search/>;
  if (route.screen === 'guide') return <Guide key={(route.id || '') + '/' + (route.query || '')}/>;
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
  const [occasion, setOccasion] = useExploreField<ExploreOccasion | null>('occasion', null);
  const [panel, setPanel] = useState(false);
  const [onlyClub, setOnlyClub] = useExploreField('onlyClub', false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!search) return;
    const id = requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [search]);
  const options = getGuideFilterOptions(stores, saved, visitedIds);
  const occasions = getExploreOccasions(stores);
  const mapped = atlasPoints(city, stores);
  const hasMap = !search && mapped.length > 0;
  const [mapOpen, setMapOpen] = useExploreField('atlasOpen', mapped.length >= 2 && !route.id && !route.query);
  const [expanded, setExpanded] = useExploreField('atlasList', false);
  const [selectedPin, selectPin] = useExploreField('atlasPin', '');
  const club = buildPrototypeClubHome(city, stores);
  // Catalogue partner flags and QA price fixtures are not proof of a live benefit.
  const clubStores = new Set(!search && !club.demonstration && club.state === 'member'
    ? club.benefits.map(benefit => benefit.restaurantId) : []);
  const clubActive = onlyClub && clubStores.size > 0;
  const run = (advanced: GuideFilters) => getExploreResults(clubActive ? stores.filter(s => clubStores.has(s.id)) : stores, {
    query, collection: 'todas', occasion, savedIds: saved, visitedIds, advanced,
  });
  const { matches, dishes } = run(filters);
  const term = normalizeExplore(query);
  const count = countGuideFilters(filters);
  const defaultView = !term && !count && !occasion && !clubActive;
  const matchingPoints = atlasPoints(city, matches);
  const showMap = hasMap && mapOpen && !term && matchingPoints.length > 0;
  const showList = !showMap || expanded;
  const highlighted = matchingPoints.find(p => p.store.id === selectedPin)?.store ?? matchingPoints[0]?.store;
  const selected = (key: StoreCollection) => key === 'salvas' ? filters.personal === 'saved' :
    key === 'visitadas' ? filters.personal === 'visited' : key === 'pedidos' ? filters.availability === 'orderable' :
    key === 'guia' ? filters.availability === 'guide' : count === 0 && !occasion && !clubActive;
  function reset() {
    setQuery('');
    setFilters(EMPTY_GUIDE_FILTERS);
    setOccasion(null);
    setOnlyClub(false);
  }
  return <section className={'kr-page kr-stack' + (search ? '' : ' kr-local-guide')}>
    {search ? <Heading>Buscar</Heading> : <div className="kr-local-heading">
      <h1 className="kr-title kr-x-edition">Explorar</h1>
      {hasMap && <div className="kr-guide-views" role="group" aria-label="Modo de visualização">
        <button aria-pressed={showMap} disabled={!!term || !matchingPoints.length}
          onClick={() => { setMapOpen(true); setExpanded(false); }}><MapPin size={15} aria-hidden="true"/>Mapa</button>
        <button aria-pressed={!showMap}
          onClick={() => { setMapOpen(false); setExpanded(false); }}><List size={15} aria-hidden="true"/>Lista</button>
      </div>}
    </div>}
    {stores.length > 0 ? <>
      <div className="kr-row kr-x-find">
        <div className="kr-row">
          <Search size={19}/>
          <input type="search" name="guia-busca" aria-label="Buscar prato, bairro ou lugar" value={query} placeholder="Lugar, prato ou bairro"
            ref={input} onChange={e => setQuery(e.target.value)}/>
          {query && <button className="kr-icon" aria-label="Limpar busca" onClick={() => { setQuery(''); input.current?.focus(); }}><X size={18}/></button>}
        </div>
        <button className="kr-icon" aria-label={count ? 'Filtros do Guia · ' + count + ' em uso' : 'Filtros do Guia'} onClick={() => setPanel(true)}>
          <SlidersHorizontal size={20}/>{count > 0 && <span>{count}</span>}
        </button>
      </div>
      <div className="kr-x-chips kr-x-quick kr-local-rail" role="group" aria-label="Recortes do Guia">
        {getStoreCollections(stores, saved, visitedIds).filter(c => search || c.id !== 'pedidos').map(c =>
          <button key={c.id} aria-pressed={selected(c.id)} onClick={() => {
            setOccasion(null);
            setOnlyClub(false);
            setFilters(c.id === 'todas' ? EMPTY_GUIDE_FILTERS : withGuideQuickCollection(filters, c.id));
          }}>{c.id === 'guia' ? 'Só no Guia' : c.label}</button>)}
        {!search && <button aria-pressed={filters.availability === 'open'} onClick={() => {
          setOccasion(null);
          setOnlyClub(false);
          setFilters({ ...EMPTY_GUIDE_FILTERS, availability: filters.availability === 'open' ? 'all' : 'open' });
        }}>Aberto agora</button>}
        {!search && occasions.map(o => <button key={o.id} aria-pressed={occasion === o.id}
          onClick={() => { setOnlyClub(false); setFilters(EMPTY_GUIDE_FILTERS); setOccasion(occasion === o.id ? null : o.id); }}>{o.label}</button>)}
        {clubStores.size > 0 && <button className="kr-guide-club-chip" aria-pressed={clubActive}
          onClick={() => { setFilters(EMPTY_GUIDE_FILTERS); setOccasion(null); setOnlyClub(!clubActive); }}>
          <KomaIcon name="club-pass" size={15}/>Clube</button>}
      </div>
      {showMap && <div className="kr-atlas-stack">
        <GuideAtlas key={city} city={city} points={matchingPoints} selected={highlighted?.id} select={selectPin}
          onList={() => { setMapOpen(false); setExpanded(true); }}/>
        <GuideDrawer store={highlighted} total={matches.length} club={!!highlighted && clubStores.has(highlighted.id)} expanded={expanded} toggle={() => setExpanded(!expanded)}/>
      </div>}
      <div id="kr-atlas-guide-list" hidden={!showList}>
      {showList && <>
      {matches.length > 0 ? <section className={search ? undefined : 'kr-local-results'} aria-label="Restaurantes">
        <div className="kr-local-result-label"><h2>Restaurantes</h2><span aria-live="polite">{matches.length} {matches.length === 1 ? 'lugar' : 'lugares'}</span></div>
        {matches.map(store => <Place store={store} key={store.id} editorial={!search} club={clubStores.has(store.id)}/>)}
      </section> : <div className="kr-x-empty kr-stack">
        <KomaIcon name="empty-search" size={45}/>
        <h2>Nenhum lugar encontrado</h2>
        <button className="kr-btn secondary" onClick={reset}>Limpar busca e filtros</button>
      </div>}
      {!search && defaultView && <TableInvite/>}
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
      </>}
      </div>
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
    {!search && showList && <nav className="kr-local-more" aria-label="Mais do Explorar">
      <button onClick={() => go('collections')}>Coleções</button>
    </nav>}
  </section>;
}
