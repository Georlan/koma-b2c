import { getPrototypeQuantityLimit, type PrototypeMenuItem, type PrototypeRestaurant } from './index';

export const STORE_COLLECTIONS = [
  { id: 'todas', label: 'Todas' },
  { id: 'pedidos', label: 'Aceita pedidos agora' },
  { id: 'guia', label: 'Só no guia' },
  { id: 'salvas', label: 'Quero Provar' },
  { id: 'visitadas', label: 'Já provei' },
] as const;
export type StoreCollection = (typeof STORE_COLLECTIONS)[number]['id'];

const GUIDE_MODALITIES = ['Delivery', 'Retirada'] as const;
type GuideModality = (typeof GUIDE_MODALITIES)[number];
type GuideAvailability = 'all' | 'open' | 'orderable' | 'guide';
type GuidePersonal = 'all' | 'saved' | 'visited';

export type GuideFilters = {
  sort: 'relevance' | 'rating' | 'name';
  categories: string[];
  availability: GuideAvailability;
  modalities: GuideModality[];
  personal: GuidePersonal;
};

export const EMPTY_GUIDE_FILTERS: GuideFilters = {
  sort: 'relevance', categories: [], availability: 'all', modalities: [], personal: 'all',
};

export function guideFiltersFromCollection(collection: StoreCollection): GuideFilters {
  return withGuideQuickCollection({ ...EMPTY_GUIDE_FILTERS, categories: [], modalities: [] }, collection);
}

/** The quick row is a summary. A personal selection takes precedence if the panel combined both groups. */
export function getGuideQuickCollection(filters: GuideFilters): StoreCollection {
  if (filters.personal === 'saved') return 'salvas';
  if (filters.personal === 'visited') return 'visitadas';
  if (filters.availability === 'orderable') return 'pedidos';
  if (filters.availability === 'guide') return 'guia';
  return 'todas';
}

/** Edit the quick chip's own group without replacing the other applied filters. */
export function withGuideQuickCollection(current: GuideFilters, collection: StoreCollection): GuideFilters {
  switch (collection) {
    case 'salvas': return { ...current, personal: current.personal === 'saved' ? 'all' : 'saved' };
    case 'visitadas': return { ...current, personal: current.personal === 'visited' ? 'all' : 'visited' };
    case 'pedidos': return { ...current, availability: current.availability === 'orderable' ? 'all' : 'orderable' };
    case 'guia': return { ...current, availability: current.availability === 'guide' ? 'all' : 'guide' };
    case 'todas': return { ...current, availability: 'all', personal: 'all' };
  }
}

export function countGuideFilters(filters: GuideFilters) {
  return Number(filters.sort !== 'relevance') + new Set(filters.categories).size + Number(filters.availability !== 'all')
    + new Set(filters.modalities).size + Number(filters.personal !== 'all');
}

export type AppliedGuideFilter = { key: string; label: string; group: keyof GuideFilters };

const SORT_FILTER_LABELS = { rating: 'Avaliação verificada', name: 'Nome (A–Z)' } as const;
const AVAILABILITY_FILTER_LABELS = { open: 'Aberto no momento', orderable: 'Aceita pedidos agora', guide: 'Só no guia' } as const;
const MODALITY_FILTER_LABELS = { Delivery: 'Entrega', Retirada: 'Retirada' } as const;
const PERSONAL_FILTER_LABELS = { saved: 'Quero Provar', visited: 'Já provei' } as const;

export function getAppliedGuideFilters(filters: GuideFilters): AppliedGuideFilter[] {
  const applied: AppliedGuideFilter[] = [];
  if (filters.sort !== 'relevance') applied.push({ key: 'sort', group: 'sort', label: SORT_FILTER_LABELS[filters.sort] });
  for (const value of new Set(filters.categories)) {
    applied.push({ key: `categories:${value}`, group: 'categories', label: MARKET_CATEGORY_LABELS[value] ?? value });
  }
  if (filters.availability !== 'all') {
    applied.push({ key: 'availability', group: 'availability', label: AVAILABILITY_FILTER_LABELS[filters.availability] });
  }
  for (const value of new Set(filters.modalities)) {
    applied.push({ key: `modalities:${value}`, group: 'modalities', label: MODALITY_FILTER_LABELS[value] });
  }
  if (filters.personal !== 'all') {
    applied.push({ key: 'personal', group: 'personal', label: PERSONAL_FILTER_LABELS[filters.personal] });
  }
  return applied;
}

export function removeAppliedGuideFilter(filters: GuideFilters, key: string): GuideFilters {
  const selected = getAppliedGuideFilters(filters).find(entry => entry.key === key);
  switch (selected?.group) {
    case 'sort': return { ...filters, sort: 'relevance' };
    case 'categories': return { ...filters, categories: filters.categories.filter(value => `categories:${value}` !== key) };
    case 'availability': return { ...filters, availability: 'all' };
    case 'modalities': return { ...filters, modalities: filters.modalities.filter(value => `modalities:${value}` !== key) };
    case 'personal': return { ...filters, personal: 'all' };
    default: return filters;
  }
}

export const CATALOG_RESULT_MODES = [
  { id: 'restaurants', label: 'Restaurantes' },
  { id: 'dishes', label: 'Pratos' },
] as const;
export type CatalogResultMode = (typeof CATALOG_RESULT_MODES)[number]['id'];

export function normalizeExplore(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g, ' ');
}

export function matchesCatalogFields(term: string, fields: readonly string[]) {
  if (!term) return true;
  const normalized = fields.map(normalizeExplore);
  return term.split(' ').every(part => normalized.some(field => field.includes(part)));
}

export const MARKET_CATEGORY_LABELS: Readonly<Record<string, string>> = {
  Todas: 'Todas', Hamburgueria: 'Hamburguerias', Marmitaria: 'Marmitarias',
  Regional: 'Cozinha regional', Cafeteria: 'Cafeterias', Pizzaria: 'Pizzarias', Doceria: 'Docerias',
};

function storeSearchFields(store: PrototypeRestaurant) {
  return [store.name, store.category, MARKET_CATEGORY_LABELS[store.category] ?? '', store.neighborhood];
}

function itemSearchFields(item: PrototypeMenuItem) {
  return [item.name, item.category];
}

/** Catalog only: a term may match the store or a single known dish, never disconnected items. */
export function restaurantMatchesMarket(store: PrototypeRestaurant, term: string) {
  const fields = storeSearchFields(store);
  return matchesCatalogFields(term, fields)
    || store.menu.some(item => matchesCatalogFields(term, [...fields, ...itemSearchFields(item)]));
}

export function dishSearchNotice(store: PrototypeRestaurant, item: PrototypeMenuItem): string | null {
  if (!store.isPartner) return 'Só no Guia';
  if (getPrototypeQuantityLimit(item) <= 0) return 'Indisponível';
  if (store.marketplace?.onlineOrdersPaused) return 'Pedidos pausados';
  if (!store.isOpen) return 'Restaurante fechado';
  return null;
}

type CatalogAvailability = Pick<PrototypeRestaurant, 'isPartner' | 'isOpen' | 'menu' | 'marketplace'>;

function hasOrderCatalog(store: Pick<CatalogAvailability, 'isPartner' | 'menu'>) {
  return store.isPartner && store.menu.length > 0;
}

/** Physical opening and online order acceptance are different. Guide-only hours are not verified live. */
export function isCatalogStoreOpen(store: Pick<CatalogAvailability, 'isPartner' | 'isOpen' | 'menu'>) {
  return hasOrderCatalog(store) && store.isOpen;
}

export function getStoreStatus(store: CatalogAvailability) {
  if (!hasOrderCatalog(store)) return 'guia';
  return isCatalogStoreOpen(store) && !store.marketplace?.onlineOrdersPaused ? 'pedidos' : 'fechada';
}

export function hasVerifiedCatalogRating(store: PrototypeRestaurant): store is PrototypeRestaurant & { verifiedRating: number } {
  return store.verifiedRating !== null && Number.isFinite(store.verifiedRating) &&
    store.verifiedRating > 0 && store.verifiedRating <= 5 && Number.isInteger(store.verifiedCount) && store.verifiedCount > 0;
}

function matchesGuideAvailability(store: PrototypeRestaurant, value: GuideAvailability) {
  if (value === 'all') return true;
  if (value === 'open') return isCatalogStoreOpen(store);
  return getStoreStatus(store) === (value === 'orderable' ? 'pedidos' : 'guia');
}

function hasGuideModality(store: PrototypeRestaurant, modality: GuideModality) {
  return hasOrderCatalog(store) && store.modalities.includes(modality);
}

export function getGuideFilterOptions(
  stores: readonly PrototypeRestaurant[], savedIds: readonly string[], visitedIds: readonly string[] = [],
) {
  const availability: GuideAvailability[] = ['all'];
  for (const option of ['open', 'orderable', 'guide'] as const) {
    if (stores.some(store => matchesGuideAvailability(store, option))) availability.push(option);
  }
  const personal: GuidePersonal[] = ['all'];
  if (stores.some(store => savedIds.includes(store.id))) personal.push('saved');
  if (stores.some(store => visitedIds.includes(store.id))) personal.push('visited');
  return {
    categories: [...new Set(stores.map(store => store.category).filter(Boolean))].sort(compareCatalogLabels),
    modalities: GUIDE_MODALITIES.filter(modality => stores.some(store => hasGuideModality(store, modality))),
    // Even a single verified rating supports placing that store ahead of unknown ratings.
    canSortByRating: stores.some(hasVerifiedCatalogRating),
    availability,
    personal,
  };
}

function matchesGuidePersonal(store: PrototypeRestaurant, value: GuidePersonal, savedIds: readonly string[], visitedIds: readonly string[]) {
  return value === 'all' || (value === 'saved' ? savedIds : visitedIds).includes(store.id);
}

function matchesGuideFilters(store: PrototypeRestaurant, filters: GuideFilters, savedIds: readonly string[], visitedIds: readonly string[]) {
  return (!filters.categories.length || filters.categories.includes(store.category))
    && matchesGuideAvailability(store, filters.availability)
    && (!filters.modalities.length || filters.modalities.some(modality => hasGuideModality(store, modality)))
    && matchesGuidePersonal(store, filters.personal, savedIds, visitedIds);
}

function compareCatalogLabels(a: string, b: string) {
  return a.localeCompare(b, 'pt-BR', { sensitivity: 'base' });
}

function compareGuideStores(a: PrototypeRestaurant, b: PrototypeRestaurant, sort: GuideFilters['sort']) {
  if (sort === 'rating') {
    const ratingA = hasVerifiedCatalogRating(a) ? a.verifiedRating : 0;
    const ratingB = hasVerifiedCatalogRating(b) ? b.verifiedRating : 0;
    if (ratingA !== ratingB) return ratingB - ratingA;
  }
  return compareCatalogLabels(a.name, b.name);
}

export function getStoreCollections(
  stores: readonly PrototypeRestaurant[], savedIds: readonly string[], visitedIds: readonly string[] = [], requested?: StoreCollection,
) {
  return STORE_COLLECTIONS.filter(({ id }) => id === 'todas' || id === requested || stores.some(store => matchesCollection(store, id, savedIds, visitedIds)));
}

function matchesCollection(
  store: PrototypeRestaurant, id: StoreCollection, savedIds: readonly string[], visitedIds: readonly string[],
) {
  if (id === 'todas') return true;
  if (id === 'salvas' || id === 'visitadas') {
    return matchesGuidePersonal(store, id === 'salvas' ? 'saved' : 'visited', savedIds, visitedIds);
  }
  return matchesGuideAvailability(store, id === 'pedidos' ? 'orderable' : 'guide');
}

export function filterStoreCollection(
  stores: readonly PrototypeRestaurant[], id: StoreCollection, savedIds: readonly string[], visitedIds: readonly string[] = [],
) {
  return stores.filter(store => matchesCollection(store, id, savedIds, visitedIds));
}

const EXPLORE_OCCASIONS = [
  { id: 'almoco', label: 'Para o almoço', categories: ['Marmitaria', 'Regional'], icon: 'marmita', artwork: '/images/sabores-da-terra-recorte.webp' },
  { id: 'lanche', label: 'Hora do lanche', categories: ['Hamburgueria'], icon: 'burger', artwork: '/images/koma-campanha-burger.webp' },
  { id: 'pizza', label: 'Noite de pizza', categories: ['Pizzaria'], icon: 'pizza', artwork: null },
  { id: 'cafe', label: 'Pausa para o café', categories: ['Cafeteria', 'Doceria'], icon: 'coffee', artwork: null },
] as const satisfies readonly { id: string; label: string; categories: readonly string[]; icon: string; artwork: string | null }[];

export type ExploreOccasion = (typeof EXPLORE_OCCASIONS)[number]['id'];

export function getExploreOccasions(restaurants: readonly PrototypeRestaurant[]) {
  return EXPLORE_OCCASIONS.map(occasion => {
    const categories: readonly string[] = occasion.categories;
    return { ...occasion, stores: restaurants.filter(store => categories.includes(store.category)) };
  }).filter(occasion => occasion.stores.length > 0);
}

export function getExploreResults(
  restaurants: readonly PrototypeRestaurant[],
  { query, collection, occasion, savedIds, visitedIds, advanced }: {
    query: string;
    collection: StoreCollection;
    occasion: ExploreOccasion | null;
    savedIds: readonly string[];
    visitedIds: readonly string[];
    advanced?: GuideFilters;
  },
) {
  const term = normalizeExplore(query);
  const occasions = getExploreOccasions(restaurants);
  const current = occasions.find(entry => entry.id === occasion);
  const eligible = filterStoreCollection(restaurants, collection, savedIds, visitedIds)
    .filter(store => (!current || current.stores.includes(store))
      && (!advanced || matchesGuideFilters(store, advanced, savedIds, visitedIds)));
  const sort = advanced?.sort;
  const explicitSort = sort && sort !== 'relevance' ? sort : null;
  if (explicitSort) eligible.sort((a, b) => compareGuideStores(a, b, explicitSort));
  const matches = eligible.filter(store => restaurantMatchesMarket(store, term));
  if (!explicitSort) {
    matches.sort((a, b) => Number(matchesCatalogFields(term, storeSearchFields(b))) - Number(matchesCatalogFields(term, storeSearchFields(a))));
  }
  const dishes = term ? eligible.flatMap(restaurant => restaurant.menu
    .filter(item => term.split(' ').some(part => matchesCatalogFields(part, itemSearchFields(item)))
      && matchesCatalogFields(term, [...storeSearchFields(restaurant), ...itemSearchFields(item)]))
    .map(item => ({ restaurant, item, notice: dishSearchNotice(restaurant, item) }))) : [];
  if (explicitSort === 'name') {
    dishes.sort((a, b) => compareCatalogLabels(a.item.name, b.item.name)
      || compareCatalogLabels(a.restaurant.name, b.restaurant.name));
  }
  return { matches, dishes, occasions, selectedOccasion: current?.id ?? null };
}
