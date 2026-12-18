import { SYNTHETIC_RESTAURANTS } from './index';

export interface JournalDraft {
  restaurantId: string;
  restaurantName?: string;
  itemId: string;
  dishName: string;
  date: string;
  rating: number | null;
  note: string;
}

export interface JournalEntry extends JournalDraft {
  id: string;
}

export interface JournalState {
  entries: JournalEntry[];
  favoriteStores: string[];
  favoriteDishes: string[];
}

export const EMPTY_JOURNAL: JournalState = { entries: [], favoriteStores: [], favoriteDishes: [] };
export const JOURNAL_KEY = 'komi-journal-v1';
export const MAX_FAVORITES = 4;

export function localVisitDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function formatVisitDate(date: string) {
  return date.split('-').reverse().join('/');
}

export function createJournalEntry(draft: JournalDraft, id: string, today = localVisitDate(), catalog = SYNTHETIC_RESTAURANTS): JournalEntry | null {
  const store = catalog.find(entry => entry.id === draft.restaurantId);
  const item = store?.menu.find(entry => entry.id === draft.itemId);
  const manualPlace = draft.restaurantId ? '' : (draft.restaurantName ?? '').trim().slice(0, 100);
  const date = draft.date.trim() || today;
  const parsed = new Date(date + 'T12:00:00Z');
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(parsed.getTime())
    && parsed.toISOString().slice(0, 10) === date && date <= today;
  const rating = draft.rating;
  if ((!store && !manualPlace) || !validDate || (draft.itemId && !item)) return null;
  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) return null;
  return {
    id,
    restaurantId: store?.id ?? '',
    ...(manualPlace ? { restaurantName: manualPlace } : {}),
    itemId: item?.id ?? '',
    dishName: item?.name ?? draft.dishName.trim().slice(0, 100),
    date,
    rating,
    note: draft.note.trim().slice(0, 400),
  };
}

export function getJournalStore(id: string) {
  return SYNTHETIC_RESTAURANTS.find(store => store.id === id);
}

export function getJournalDish(key: string) {
  const [restaurantId, itemId] = key.split('/');
  const restaurant = getJournalStore(restaurantId);
  const item = restaurant?.menu.find(entry => entry.id === itemId);
  return restaurant && item ? { restaurant, item } : undefined;
}

export function journalDishKey(entry: JournalEntry) {
  return entry.itemId ? `${entry.restaurantId}/${entry.itemId}` : '';
}

export function toggleJournalFavorite(selection: string[], key: string) {
  if (selection.includes(key)) return selection.filter(id => id !== key);
  return selection.length < MAX_FAVORITES ? [...selection, key] : selection;
}

export function getJournalVisitName(entry: JournalEntry) {
  return getJournalStore(entry.restaurantId)?.name ?? entry.restaurantName ?? 'Restaurante';
}

export function getVisitedStores(entries: readonly JournalEntry[]) {
  return [...new Set(entries.map(entry => entry.restaurantId).filter(Boolean))];
}

function readFavoriteKeys(value: unknown, matches: (id: string) => boolean) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((entry): entry is string => typeof entry === 'string' && matches(entry)))].slice(0, MAX_FAVORITES);
}

export function readJournal(value: unknown, catalog = SYNTHETIC_RESTAURANTS): JournalState {
  if (!value || typeof value !== 'object') return EMPTY_JOURNAL;
  const saved = value as Partial<Record<keyof JournalState, unknown>>;
  const entries = new Map<string, JournalEntry>();
  if (Array.isArray(saved.entries)) {
    for (const entry of saved.entries) {
      if (!entry || typeof entry !== 'object' || typeof entry.id !== 'string' || !entry.id || entries.has(entry.id)) continue;
      const { restaurantId, restaurantName, itemId, dishName, date, rating, note } = entry;
      if ((restaurantName !== undefined && typeof restaurantName !== 'string') || typeof restaurantId !== 'string' || typeof itemId !== 'string' || typeof dishName !== 'string'
        || typeof date !== 'string' || !date || (rating !== null && typeof rating !== 'number') || typeof note !== 'string') continue;
      // Revalidating a date already recorded should not depend on the device's current day.
      const parsed = createJournalEntry({ restaurantId, restaurantName, itemId, dishName, date, rating, note }, entry.id, date, catalog);
      if (parsed) entries.set(entry.id, parsed);
    }
  }
  return {
    entries: [...entries.values()],
    favoriteStores: readFavoriteKeys(saved.favoriteStores, id => catalog.some(s => s.id === id)),
    favoriteDishes: readFavoriteKeys(saved.favoriteDishes, id => Boolean(getJournalDish(id))),
  };
}
