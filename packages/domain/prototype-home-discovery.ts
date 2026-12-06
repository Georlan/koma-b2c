import type { PrototypeRestaurant } from './index';
import { getStoreStatus, MARKET_CATEGORY_LABELS } from './prototype-explore';

export const HOME_PREFERENCES_KEY = 'komi-home-cuisines-v1';
const collator = new Intl.Collator('pt-BR');

export function homePreferenceOptions(stores: readonly PrototypeRestaurant[]) {
  return [...new Set(stores.map(s => s.category))].sort(collator.compare)
    .map(id => ({ id, label: MARKET_CATEGORY_LABELS[id] ?? id }));
}

export function readHomePreferences(value: unknown, allowed: readonly string[]): string[] {
  if (!Array.isArray(value)) return [];
  const set = new Set(allowed);
  return [...new Set(value.filter((v): v is string => typeof v === 'string' && set.has(v)))];
}

// The editorial shelf never sets the size of the commercial list.
export function homeMarketPreview(stores: readonly PrototypeRestaurant[]) {
  return stores.filter(store => getStoreStatus(store) !== 'guia');
}

export const HOME_CONTEXT_RULES = {
  limit: 2,
  priority: ['occasion', 'saved', 'preferences'],
  weights: { preference: 8, occasion: 3, available: 2, saved: 1 },
  periods: [
    { id: 'morning', start: 360, end: 660, categories: ['Cafeteria', 'Padaria'],
      title: 'Para começar o dia', reason: 'Ideia para a manhã' },
    { id: 'lunch', start: 660, end: 900, categories: ['Marmitaria', 'Regional'],
      title: 'Para o almoço', orderTitle: 'Almoço agora', reason: 'Ideia para o almoço' },
    { id: 'afternoon', start: 900, end: 1080, categories: ['Cafeteria', 'Doceria', 'Açaí', 'Padaria'],
      title: 'Hora do lanche', reason: 'Ideia para o lanche' },
    { id: 'evening', start: 1080, end: 1380, categories: ['Hamburgueria', 'Pizzaria', 'Regional'],
      title: 'Para o jantar', reason: 'Ideia para o jantar' },
  ],
} as const;

export type HomeDiscoveryItem = { store: PrototypeRestaurant; score: number; reason: string; status: ReturnType<typeof getStoreStatus> };
type HomeDiscoverySelection = { key: string; title: string; items: HomeDiscoveryItem[] };

export function homeDiscover(stores: readonly PrototypeRestaurant[], {
  city, minute, preferences, exclude, saved = [],
}: {
  city: string; minute: number | null; preferences: readonly string[];
  exclude: readonly string[]; saved?: readonly string[];
}): HomeDiscoverySelection | null {
  const rules = HOME_CONTEXT_RULES;
  const period = minute === null ? undefined : rules.periods.find(({ start, end }) => minute >= start && minute < end);
  const skipped = new Set(exclude), tastes = new Set(preferences), savedIds = new Set(saved), seen = new Set<string>();
  const candidates = stores.flatMap(store => {
    if (skipped.has(store.id) || seen.has(store.id) ||
      (city !== 'Todas' && city !== 'Todas as cidades' && store.city !== city)) return [];
    seen.add(store.id);
    const status = getStoreStatus(store);
    const available = status === 'pedidos' && (store.homeSuggestionEndMinute === undefined ||
      (minute !== null && minute < store.homeSuggestionEndMinute));
    const effectiveStatus: HomeDiscoveryItem['status'] = status === 'pedidos' && !available ? 'fechada' : status;
    const preferred = tastes.has(store.category), isSaved = savedIds.has(store.id);
    const contextual = !!period?.categories.some(category => category === store.category);
    const score = Number(preferred) * rules.weights.preference + Number(contextual) * rules.weights.occasion +
      Number(available) * rules.weights.available + Number(isSaved) * rules.weights.saved;
    const label = MARKET_CATEGORY_LABELS[store.category] ?? store.category;
    return [{ store, status: effectiveStatus, available, preferred, isSaved, contextual, score, label }] as const;
  }).sort((a, b) => b.score - a.score || collator.compare(a.store.name, b.store.name) || a.store.id.localeCompare(b.store.id));

  const contextual = candidates.filter(entry => entry.contextual && (entry.available || entry.status === 'guia'));
  const orderable = contextual.filter(entry => entry.available);
  const bookmarked = candidates.filter(entry => entry.isSaved);
  const preferred = candidates.filter(entry => entry.preferred && (entry.available || entry.status === 'guia'));
  const hasInstantLunch = period?.id === 'lunch' && orderable.length > 0;
  const selections = {
    occasion: { key: period?.id ?? 'occasion', title: hasInstantLunch && 'orderTitle' in period ? period.orderTitle : period?.title,
      pool: hasInstantLunch ? orderable : contextual },
    saved: { key: 'saved', title: 'Da sua lista Quero Provar', pool: bookmarked },
    preferences: { key: 'preferences', title: 'Para o seu gosto', pool: preferred },
  };
  const selection = rules.priority.map(signal => selections[signal]).find(({ pool }) => pool.length);
  if (!selection?.title) return null;
  const { pool, key, title } = selection;
  const categories = new Set<string>();
  const diverse: typeof pool = [], remainder: typeof pool = [];
  for (const entry of pool) {
    (categories.has(entry.store.category) ? remainder : diverse).push(entry);
    categories.add(entry.store.category);
  }
  return { key, title, items: [...diverse, ...remainder].slice(0, rules.limit).map(entry => ({
    store: entry.store, status: entry.status, score: entry.score,
    reason: key === 'saved' ? 'Salvo em Quero Provar' : entry.preferred
      ? `Você gosta de ${entry.label.toLocaleLowerCase('pt-BR')}` : period?.reason ?? 'Preferência selecionada',
  })) };
}

export function homeRestaurantHeading(city: string) {
  return city === 'Todas' || city === 'Todas as cidades' ? 'Restaurantes por cidade' : 'Restaurantes da cidade';
}

export function homeDiscoveryStatus(status: ReturnType<typeof getStoreStatus>) {
  return status === 'pedidos' ? 'Aceita pedidos no KÔMI'
    : status === 'fechada' ? 'Não aceita pedidos agora' : 'No guia · Não aceita pedidos pelo app';
}

// Editorial uses only the catalog's own bundled cover. No illustrative substitutes.
export function homeDiscoveryImage(store: PrototypeRestaurant): string | null {
  return /^\/images\/[a-z0-9.-]+$/i.test(store.heroImageUrl) ? store.heroImageUrl : null;
}
