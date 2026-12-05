import { getPrototypeQuantityLimit, type PrototypeMenuItem, type PrototypeRestaurant } from './index';

export const STORE_COLLECTIONS = [
  { id: 'todas', label: 'Todas' },
  { id: 'pedidos', label: 'Aceita pedidos agora' },
  { id: 'guia', label: 'Só no guia' },
  { id: 'salvas', label: 'Quero Provar' },
  { id: 'visitadas', label: 'Já provei' },
] as const;
export type StoreCollection = (typeof STORE_COLLECTIONS)[number]['id'];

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
  const eligible = filterStoreCollection(restaurants, collection, savedIds, visitedIds)
    .filter(store => !current || current.stores.includes(store));
  const matches = eligible.filter(store => restaurantMatchesMarket(store, term))
    .sort((a, b) => Number(matchesCatalogFields(term, storeSearchFields(b))) - Number(matchesCatalogFields(term, storeSearchFields(a))));
  const dishes = term ? eligible.flatMap(restaurant => restaurant.menu
    .filter(item => term.split(' ').some(part => matchesCatalogFields(part, itemSearchFields(item)))
      && matchesCatalogFields(term, [...storeSearchFields(restaurant), ...itemSearchFields(item)]))
    .map(item => ({ restaurant, item, notice: dishSearchNotice(restaurant, item) }))) : [];
  return { matches, dishes, occasions, selectedOccasion: current?.id ?? null };
}
