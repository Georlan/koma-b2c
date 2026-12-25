import { type PrototypeRestaurant } from './index';
import { getStoreStatus, MARKET_CATEGORY_LABELS, matchesCatalogFields, normalizeExplore } from './prototype-explore';
import { homeDiscover, HOME_CONTEXT_RULES } from './prototype-home-discovery';
import { FOOD_CUISINES, foodCuisine } from './renaissance-cuisines';

type HomeOptions = {
  city: string; minute: number | null; query: string; category: string;
  saved?: readonly string[]; preferences?: readonly string[]; completed?: readonly string[];
  partnersOnly?: boolean;
};
type Section = { title: string; stores: PrototypeRestaurant[]; editorial: boolean };

export function restaurantHome(catalog: readonly PrototypeRestaurant[], {
  city, minute, query, category, saved = [], preferences = [], completed = [], partnersOnly = false,
}: HomeOptions) {
  const local = catalog.filter(s => (!partnersOnly || s.isPartner) &&
    (city === 'Todas' || city === 'Todas as cidades' || s.city === city));
  const orderable = new Set(local.filter(s => getStoreStatus(s) === 'pedidos').map(s => s.category));
  const localCuisines = new Set(local.map(store => foodCuisine(store.category)?.id));
  const categories = partnersOnly ? FOOD_CUISINES.filter(cuisine => localCuisines.has(cuisine.id)) : FOOD_CUISINES;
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
    const stores = candidates.filter(s => {
      if (shown.has(s.id)) return false;
      shown.add(s.id);
      return true;
    });
    if (!stores.length) return;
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
    const guideSaved = guide.filter(store => saved.includes(store.id)).slice(0, HOME_CONTEXT_RULES.limit);
    const editorial = { ...context, exclude: [...shown, ...guideSaved.map(store => store.id)] };
    const selection = canOrder && homeDiscover(guide, editorial);
    if (selection && selection.key !== 'saved' && selection.items.length < guide.length) {
      section(selection.title, selection.items.map(item => item.store), true);
    }

    // The next occasion is an editorial suggestion, not an opening-hours promise.
    const periods = HOME_CONTEXT_RULES.periods;
    const current = minute === null ? -1 : periods.findIndex(period => minute >= period.start && minute < period.end);
    const next = current >= 0 ? periods[current + 1] : undefined;
    if (canOrder && next) {
      const choices = homeDiscover(guide, {
        ...editorial, minute: next.start, exclude: [...editorial.exclude, ...shown], saved: [], preferences: [],
      });
      if (choices?.key === next.id) section(choices.title, choices.items.map(item => item.store), true);
    }
    section('Da sua lista Quero Provar', guideSaved, true);
    section('Pedidos indisponíveis agora', matches.filter(s => getStoreStatus(s) === 'fechada'));
    section('Guia da cidade', guide);
  }
  const emptyFiltered = partnersOnly && filtered && sections.length === 0;
  // Alternatives are not matches. Never suggest a paused, closed, or other-city store.
  const recoveryStores = emptyFiltered && local.length ? [...new Map(local
    .filter(store => store.city === city && getStoreStatus(store) === 'pedidos')
    .map(store => [store.id, store])).values()].slice(0, 3) : [];
  return { sections, categories, hasCatalog: !!local.length, canOrder, filtered, emptyFiltered, recoveryStores };
}
