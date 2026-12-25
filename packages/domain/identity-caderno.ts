import { FLAVORS, getTaste, type Identity } from './identity-engine';
import type { JournalEntry } from './prototype-journal';
import { visitName } from './renaissance-catalog';

/** Reorder the existing list without adding/removing a favorite or affecting achievements. */
export function moveFavorite(list: readonly string[], id: string, target: string): string[] {
  const from = list.indexOf(id), to = list.indexOf(target);
  if (from < 0 || to < 0 || from === to) return [...list];
  const reordered = [...list];
  reordered.splice(from, 1); reordered.splice(to, 0, id);
  return reordered;
}

/** Only private, author-provided notes/photos from the matching place or exact dish. */
export function favoriteMemory(identity: Identity, restaurantId: string, itemId?: string) {
  const entries = identity.entries.filter(entry => entry.restaurantId === restaurantId &&
    (!itemId || entry.itemId === itemId)).slice().sort((a, b) => b.date.localeCompare(a.date));
  return {
    note: entries.find(entry => entry.note.trim())?.note ?? '',
    photo: entries.map(entry => identity.details[entry.id]?.photo).find(Boolean),
  };
}

/** Radar never predicts taste or assigns scores to restaurants. Counts refer to explicitly tagged visits. */
export function flavorAxes(identity: Identity) {
  const taste = getTaste(identity);
  return { tagged: taste.tagged, ready: taste.ready, axes: FLAVORS.map(name => ({
    name, count: taste.flavors.find(flavor => flavor.name === name)?.count ?? 0,
  }))};
}

export const MONTHS_PT = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'] as const;

/** Editorial chapters from recorded dates only. Keep individual notes private by design. */
export function memoryChapters(entries: readonly JournalEntry[]) {
  const chapters = new Map<string, JournalEntry[]>();
  for (const entry of [...entries].sort((a,b) => a.date.localeCompare(b.date))) {
    const month = entry.date.slice(0, 7);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) continue;
    const group = chapters.get(month) ?? [];
    group.push(entry); chapters.set(month, group);
  }
  return Array.from(chapters, ([key, records]) => ({
    key, month: MONTHS_PT[Number(key.slice(5, 7)) - 1], records: records.map(entry => ({ entry, place: visitName(entry) })),
  }));
}
