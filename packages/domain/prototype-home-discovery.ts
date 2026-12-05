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

// The unfiltered Home separates the marketplace from the guide. Search, filters
// and Quero Provar keep the complete, existing list and its order.
export function homeMarketPreview(stores: readonly PrototypeRestaurant[]) {
  const orderable = stores.filter(s => getStoreStatus(s) !== 'guia');
  // Only reserve room for a collection if two distinct restaurants remain.
  const remainder = new Set(stores.map(s => s.id)).size - 2;
  return orderable.slice(0, remainder >= 2 ? 2 : 3);
}

function contextFor(category: string, minute: number | null) {
  if (minute === null || minute < 0 || minute >= 1440) return null;
  if (minute >= 660 && minute < 900 && ['Marmitaria', 'Regional'].includes(category)) return 'Ideia para o almoço';
  if (minute >= 1080 && minute < 1380 && ['Hamburgueria', 'Pizzaria', 'Regional'].includes(category)) return 'Ideia para o jantar';
  if (minute >= 420 && minute < 660 && category === 'Cafeteria') return 'Ideia para a manhã';
  if (minute >= 900 && minute < 1080 && ['Cafeteria', 'Doceria'].includes(category)) return 'Ideia para a tarde';
  return null;
}

type HomeDiscoveryItem = { store: PrototypeRestaurant; score: number; reason: string; status: ReturnType<typeof getStoreStatus> };

export function homeDiscover(stores: readonly PrototypeRestaurant[], {
  city, minute, preferences, exclude,
}: {
  city: string; minute: number | null; preferences: readonly string[]; exclude: readonly string[];
}) {
  const skipped = new Set(exclude), tastes = new Set(preferences), seen = new Set<string>();
  const candidates = stores.flatMap<HomeDiscoveryItem>(store => {
    if (skipped.has(store.id) || seen.has(store.id) ||
      (city !== 'Todas' && city !== 'Todas as cidades' && store.city !== city)) return [];
    seen.add(store.id);
    const status = getStoreStatus(store);
    const matches = tastes.has(store.category);
    const context = contextFor(store.category, minute);
    const eligibleNow = status === 'pedidos' && (minute === null || store.homeSuggestionEndMinute === undefined || minute < store.homeSuggestionEndMinute);
    const score = Number(matches) * 8 + Number(Boolean(context)) * 3 + Number(eligibleNow) * 2;
    const label = MARKET_CATEGORY_LABELS[store.category] ?? store.category;
    const reason = matches ? `Você gosta de ${label.toLocaleLowerCase('pt-BR')}`
      : context ?? (eligibleNow ? 'Disponível para pedidos' : 'Seleção do guia local');
    return [{ store, score, reason, status }];
  }).sort((a, b) => b.score - a.score || collator.compare(a.store.name, b.store.name) || a.store.id.localeCompare(b.store.id));
  const categories = new Set<string>();
  const diverse: HomeDiscoveryItem[] = [], remainder: HomeDiscoveryItem[] = [];
  for (const entry of candidates) {
    (categories.has(entry.store.category) ? remainder : diverse).push(entry);
    categories.add(entry.store.category);
  }
  return [...diverse, ...remainder].slice(0, 6);
}

export function homeRestaurantHeading(city: string) {
  return city === 'Todas' || city === 'Todas as cidades' ? 'Restaurantes por cidade' : 'Restaurantes da cidade';
}

export function homeCollectionTitle(items: ReturnType<typeof homeDiscover>, minute: number | null) {
  if (items.length < 2) return 'Seu próximo favorito';
  if (items.some(({ status, store }) => status === 'pedidos' || (status === 'guia' && store.isOpen))
      && items.every(({ store }) => contextFor(store.category, minute) === 'Ideia para o almoço')) return 'Hora do almoço';
  if (items.every(({ store }) => store.category === 'Regional')) return 'Sabores da terra';
  return 'Conheça outros restaurantes';
}

export function homeDiscoveryStatus(status: ReturnType<typeof getStoreStatus>) {
  return status === 'pedidos' ? 'Aceita pedidos no KÔMI'
    : status === 'fechada' ? 'Parceiro · Fechado agora' : 'No guia · Não aceita pedidos pelo app';
}

export function homeDiscoveryImage(store: PrototypeRestaurant, { prototypeIllustrations = false } = {}): { url: string; illustrative: boolean; position: 'center' | 'food' } | null {
  if (/^\/images\/[a-z0-9.-]+$/i.test(store.heroImageUrl)) return { url: store.heroImageUrl, illustrative: false, position: 'food' };
  if (!prototypeIllustrations) return null;
  if (store.id === 'rest-04') return { url: '/images/store-photo-preview/praca.webp', illustrative: true, position: 'center' };
  if (store.id === 'rest-03') return { url: '/images/komi-descoberta-regional.webp', illustrative: true, position: 'food' };
  return null;
}
