import { getPrototypeQuantityLimit, type PrototypeMenuItem, type PrototypeRestaurant } from './index';

export const EXPLORE_COLLECTIONS = [
  { id: 'refeicao', label: 'Refeições', categories: ['Burgers', 'Pizzas', 'Marmitas', 'Executivos', 'Pratos regionais'] },
  { id: 'beliscar', label: 'Para beliscar', categories: ['Acompanhamentos', 'Salgados'] },
  { id: 'pausa', label: 'Cafés e doces', categories: ['Cafés', 'Doces', 'Açaí', 'Padaria'] },
  { id: 'bebidas', label: 'Bebidas', categories: ['Bebidas'] },
] as const;
export type ExploreCollectionId = 'todos' | 'salvos' | (typeof EXPLORE_COLLECTIONS)[number]['id'];
export interface ExplorePin { key: string; restaurant: PrototypeRestaurant; item: PrototypeMenuItem; }

export function normalizeExplore(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim();
}

export function buildPrototypeExplore(stores: readonly PrototypeRestaurant[], query: string) {
  const term = normalizeExplore(query);
  const pins: ExplorePin[] = stores.filter((r) => r.isPartner).flatMap((restaurant) =>
    restaurant.menu.filter((item) => getPrototypeQuantityLimit(item) > 0 && (
      !term || normalizeExplore(`${item.name} ${item.category} ${restaurant.name} ${restaurant.neighborhood}`).includes(term)
    )).map((item) => ({ key: `${restaurant.id}:${item.id}`, restaurant, item })),
  );
  // A card without a real photo uses the same illustration as the menu.
  pins.sort((a, b) => Number(Boolean(b.item.imageUrl)) - Number(Boolean(a.item.imageUrl)));
  return {
    pins,
    collections: EXPLORE_COLLECTIONS.filter((group) => pins.some(({ item }) => (group.categories as readonly string[]).includes(item.category))),
  };
}

export function filterPrototypeExplore(pins: readonly ExplorePin[], id: ExploreCollectionId, savedKeys: readonly string[]) {
  if (id === 'todos') return pins;
  if (id === 'salvos') return pins.filter(({ key }) => savedKeys.includes(key));
  const categories = EXPLORE_COLLECTIONS.find((group) => group.id === id)?.categories as readonly string[] | undefined;
  return pins.filter(({ item }) => categories?.includes(item.category));
}
