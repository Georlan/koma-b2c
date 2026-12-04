import type { PrototypeRestaurant } from './index';

export const STORE_COLLECTIONS = [
  { id: 'todas', label: 'Todas' },
  { id: 'pedidos', label: 'Aceita pedidos agora' },
  { id: 'guia', label: 'Só no guia' },
  { id: 'salvas', label: 'Quero Provar' },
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

export function getStoreStatus(store: Pick<PrototypeRestaurant, 'isPartner' | 'isOpen' | 'menu'>) {
  if (!store.isPartner || !store.menu.length) return 'guia';
  return store.isOpen ? 'pedidos' : 'fechada';
}

export function getStoreCollections(stores: readonly PrototypeRestaurant[], savedIds: readonly string[]) {
  return STORE_COLLECTIONS.filter(({ id }) => id === 'todas' || stores.some((store) =>
    id === 'salvas' ? savedIds.includes(store.id) : getStoreStatus(store) === id,
  ));
}

export function filterStoreCollection(stores: readonly PrototypeRestaurant[], id: StoreCollection, savedIds: readonly string[]) {
  return stores.filter((store) => id === 'todas'
    || (id === 'salvas' ? savedIds.includes(store.id) : getStoreStatus(store) === id));
}
