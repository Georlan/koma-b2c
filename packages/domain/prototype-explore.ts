import type { PrototypeRestaurant } from './index';

export const STORE_COLLECTIONS = [
  { id: 'todas', label: 'Todas' },
  { id: 'pedidos', label: 'Aceita pedidos agora' },
  { id: 'guia', label: 'Só no guia' },
  { id: 'salvas', label: 'Quero Provar' },
  { id: 'visitadas', label: 'Já provei' },
] as const;
export type StoreCollection = (typeof STORE_COLLECTIONS)[number]['id'];

export function normalizeExplore(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim();
}

export const MARKET_CATEGORY_LABELS: Readonly<Record<string, string>> = {
  Todas: 'Todas', Hamburgueria: 'Hamburguerias', Marmitaria: 'Marmitarias',
  Regional: 'Cozinha regional', Cafeteria: 'Cafeterias', Pizzaria: 'Pizzarias', Doceria: 'Docerias',
};

export function restaurantMatchesMarket(store: PrototypeRestaurant, normalizedQuery: string) {
  return !normalizedQuery || normalizeExplore(`${store.name} ${store.category} ${MARKET_CATEGORY_LABELS[store.category] ?? ''} ${store.neighborhood}`).includes(normalizedQuery);
}

export function restaurantMatches(store: PrototypeRestaurant, normalizedQuery: string) {
  return !normalizedQuery || normalizeExplore(
    `${store.name} ${store.category} ${store.neighborhood} ${store.menu.map(({ name }) => name).join(' ')}`,
  ).includes(normalizedQuery);
}

export function getStoreStatus(store: Pick<PrototypeRestaurant, 'isPartner' | 'isOpen' | 'menu' | 'marketplace'>) {
  if (!store.isPartner || !store.menu.length) return 'guia';
  return store.isOpen && !store.marketplace?.onlineOrdersPaused ? 'pedidos' : 'fechada';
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
  if (id === 'salvas') return savedIds.includes(store.id);
  if (id === 'visitadas') return visitedIds.includes(store.id);
  return getStoreStatus(store) === id;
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
  { query, collection, occasion, savedIds, visitedIds }: {
    query: string;
    collection: StoreCollection;
    occasion: ExploreOccasion | null;
    savedIds: readonly string[];
    visitedIds: readonly string[];
  },
) {
  const term = normalizeExplore(query);
  const occasions = getExploreOccasions(restaurants);
  const current = occasions.find(entry => entry.id === occasion);
  const matches = filterStoreCollection(restaurants, collection, savedIds, visitedIds)
    .filter(store => restaurantMatches(store, term) && (!current || current.stores.includes(store)));
  const dishes = term ? matches.flatMap(restaurant => restaurant.menu
    .filter(item => normalizeExplore(item.name).includes(term))
    .map(item => ({ restaurant, item }))) : [];
  return { matches, dishes, occasions, selectedOccasion: current?.id ?? null };
}
