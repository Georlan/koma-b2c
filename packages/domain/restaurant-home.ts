import { type PrototypeRestaurant } from './index';
import { getStoreStatus, MARKET_CATEGORY_LABELS, matchesCatalogFields, normalizeExplore } from './prototype-explore';
import { homeDiscover } from './prototype-home-discovery';
import { FOOD_CUISINES, foodCuisine } from './renaissance-cuisines';

type HomeOptions = {
  city: string; minute: number | null; query: string; category: string;
  saved?: readonly string[]; preferences?: readonly string[]; completed?: readonly string[];
};
type Section = { title: string; stores: PrototypeRestaurant[]; editorial: boolean };

export function restaurantHome(catalog: readonly PrototypeRestaurant[], {
  city, minute, query, category, saved = [], preferences = [], completed = [],
}: HomeOptions) {
  const local = catalog.filter(s => city === 'Todas' || city === 'Todas as cidades' || s.city === city);
  const orderable = new Set(local.filter(s => getStoreStatus(s) === 'pedidos').map(s => s.category));
  const categories = FOOD_CUISINES;
  const term = normalizeExplore(query);
  const filtered = !!(term || category);
  const matches = local.filter(s => {
    const cuisine = foodCuisine(s.category);
    return (!category || category === (cuisine?.id ?? s.category)) &&
      matchesCatalogFields(term, [s.name, s.category, MARKET_CATEGORY_LABELS[s.category] ?? '', cuisine?.label ?? '', ...(cuisine?.aliases ?? [])]);
  });
  const open = matches.filter(s => getStoreStatus(s) === 'pedidos');
  const canOrder = orderable.size > 0;
  const context = { city, minute, saved, preferences, exclude: [] };
  const sections: Section[] = [];
  const shown = new Set<string>();
  function section(title: string, candidates: PrototypeRestaurant[], editorial = false) {
    const stores = candidates.filter(s => !shown.has(s.id));
    if (!stores.length) return;
    stores.forEach(s => shown.add(s.id));
    sections.push({ title, stores, editorial });
  }
  if (filtered) {
    section('Resultados', [...open, ...matches.filter(s => getStoreStatus(s) !== 'pedidos')]);
  } else {
    // Reentry opens the restaurant, never reconstructs a cart on its own.
    const repeat = open.filter(s => completed.includes(s.id));
    section('Abertos agora', open.filter(s => !completed.includes(s.id)));
    section('Peça de novo', repeat);
    const guide = matches.filter(s => getStoreStatus(s) === 'guia');
    const selection = canOrder && homeDiscover(guide, context);
    if (selection && selection.items.length < guide.length) {
      section(selection.title, selection.items.map(item => item.store), true);
    }
    section('Guia da cidade', matches.filter(s => getStoreStatus(s) !== 'pedidos'));
  }
  return { sections, categories, hasCatalog: !!local.length, canOrder, filtered };
}
