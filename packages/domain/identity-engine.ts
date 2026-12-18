import { RENAISSANCE_CATALOG, guideStore, visitName } from './renaissance-catalog';
import {
  createJournalEntry, EMPTY_JOURNAL, localVisitDate, readJournal,
  type JournalDraft, type JournalState,
} from './prototype-journal';

/** QA only. No verified review, commercial eligibility, payout or ranking may rely on this data. */
export const BADGE_SERIES = 'Feira do Sol';
export const RULE_VERSION = 1;
export const SHOWCASE_LIMIT = 3;
export const FLAVORS = ['Doce', 'Salgado', 'Ácido', 'Amargo', 'Umami', 'Picante', 'Defumado'] as const;
export const BADGES = [
  { id: 'page', name: 'Primeira página', criteria: 'Registre uma experiência no Diário.', target: 1 },
  { id: 'words', name: 'De memória', criteria: 'Escreva uma impressão no seu Diário.', target: 1 },
  { id: 'spice', name: 'Dois temperos', criteria: 'Descreva dois sabores diferentes no Diário.', target: 2 },
  { id: 'corn', name: 'Da terra', criteria: 'Marque uma experiência como cozinha regional.', target: 1 },
  { id: 'sail', name: 'Bons ventos', criteria: 'Registre experiências em duas cidades.', target: 2 },
  { id: 'fruit', name: 'Par perfeito', criteria: 'Escolha um prato e um restaurante favoritos.', target: 2 },
] as const;
export type BadgeId = typeof BADGES[number]['id'];
export type Award = { id: BadgeId; date: string; version: number };
export interface VisitDetail {
  photo?: string;
  repeat?: boolean;
  city?: string;
  flavors?: string[];
  regional?: boolean;
}
export type QuarterlyAward = { edition: string; date: string; version: number };
export const CASHEW = {
  id: 'caju', name: 'Caju do Vale', version: 1, flavors: 3, places: 2,
  criteria: 'Registre três sabores diferentes em pelo menos dois lugares neste trimestre.',
} as const;

export interface Identity extends JournalState {
  seasons?: QuarterlyAward[];
  awards: Award[];
  showcase: string[];
  details: Record<string, VisitDetail>;
  bio: string;
  avatar: string;
}
export const EMPTY_IDENTITY: Identity = {
  ...EMPTY_JOURNAL, awards: [], showcase: [], details: {}, bio: '', avatar: '',
};

function cleanDetail(input: VisitDetail | undefined): VisitDetail {
  const photo = input?.photo;
  return {
    ...(typeof photo === 'string' && photo.length < 240000 && /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+={0,2}$/.test(photo) ? { photo } : {}),
    repeat: input?.repeat === true,
    regional: input?.regional === true,
    city: typeof input?.city === 'string' ? input.city.trim().slice(0, 80) : '',
    flavors: FLAVORS.filter(flavor => Array.isArray(input?.flavors) && input.flavors.includes(flavor)),
  };
}
function validDate(date: unknown): date is string {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + 'T12:00:00Z');
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
}

export function readIdentity(value: unknown): Identity {
  if (!value || typeof value !== 'object') return EMPTY_IDENTITY;
  const input = value as Partial<Identity>;
  const journal = readJournal(value, RENAISSANCE_CATALOG);
  const awards: Award[] = [];
  if (Array.isArray(input.awards)) {
    for (const award of input.awards) {
      if (award && BADGES.some(b => b.id === award.id) && !awards.some(a => a.id === award.id)
        && validDate(award.date) && Number.isSafeInteger(award.version) && award.version >= 1) {
        awards.push({ id: award.id, version: award.version, date: award.date });
      }
    }
  }
  const seasons = new Map<string,QuarterlyAward>();
  if (Array.isArray(input.seasons)) {
    for (const award of input.seasons) {
      if (award && validDate(award.date) && award.edition === editionOf(award.date)
        && !seasons.has(award.edition) && Number.isSafeInteger(award.version) && award.version > 0) {
        seasons.set(award.edition, { edition: award.edition, date: award.date, version: award.version });
      }
    }
  }
  const showcase = Array.isArray(input.showcase)
    ? [...new Set(input.showcase.filter(id => awards.some(a => a.id === id)))].slice(0, SHOWCASE_LIMIT) : [];
  return {
    ...journal, awards, showcase, ...(seasons.size ? { seasons: [...seasons.values()] } : {}),
    details: Object.fromEntries(journal.entries.map(({ id }) => [id, cleanDetail(input.details?.[id])])),
    bio: typeof input.bio === 'string' ? input.bio.trim().slice(0, 120) : '',
    avatar: BADGES.some(b => b.id === input.avatar) ? input.avatar! : '',
  };
}

function normalized(label: string) {
  return label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/\s+/g, ' ');
}
function frequencies(items: string[]) {
  const counts = new Map<string, number>();
  for (const name of items) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'pt-BR'));
}

/** A description of the journal, never a prediction. No fabricated taste before three tagged records. */
export function getTaste(value: Identity) {
  const cities = new Map<string, string>();
  const places = new Set<string>();
  const categories: string[] = [];
  const flavors: string[] = [];
  let tagged = 0;
  for (const entry of value.entries) {
    const store = guideStore(entry.restaurantId);
    const detail = value.details[entry.id];
    const city = store?.city ?? detail?.city?.trim() ?? '';
    if (city) cities.set(normalized(city), city);
    places.add(normalized(city) + '/' + normalized(visitName(entry)));
    if (store?.category) categories.push(store.category);
    if (detail?.flavors?.length) {
      tagged++;
      flavors.push(...new Set(detail.flavors));
    }
  }
  return {
    categories: frequencies(categories), cities: [...cities.values()], places: places.size,
    flavors: frequencies(flavors), ready: tagged >= 3, tagged,
  };
}
export function badgeProgress(value: Identity): Record<BadgeId, number> {
  const taste = getTaste(value);
  return {
    page: Number(value.entries.length > 0),
    words: Number(value.entries.some(entry => entry.note.trim().length > 0)),
    spice: Math.min(2, taste.flavors.length),
    corn: Number(value.entries.some(({ id }) => value.details[id]?.regional)),
    sail: Math.min(2, taste.cities.length),
    fruit: Number(value.favoriteDishes.length > 0) + Number(value.favoriteStores.length > 0),
  };
}

function editionOf(date: string) {
  return date.slice(0,4) + '-T' + Math.ceil(Number(date.slice(5,7)) / 3);
}

/** Count only tagged visits of this calendar quarter. No orders or spending involved. */
export function quarterChallenge(value: Identity, today = localVisitDate()) {
  const edition = editionOf(today);
  const entries = value.entries.filter(entry => entry.date <= today && editionOf(entry.date) === edition
    && value.details[entry.id]?.flavors?.length);
  const taste = getTaste({ ...value, entries });
  const places = Math.min(taste.places, CASHEW.places);
  const flavors = Math.min(taste.flavors.length, CASHEW.flavors);
  const label = edition.slice(-1) + 'º trimestre de ' + edition.slice(0,4);
  return {
    edition, label, places, flavors, completed: places === CASHEW.places && flavors === CASHEW.flavors,
    award: value.seasons?.find(a => a.edition === edition),
  };
}

/** Permanent series. Grant once per id, never rewrite the original date/version on rule changes or deleted entries. */
export function grantAwards(value: Identity, date = localVisitDate()): Identity {
  if (!validDate(date)) return value;
  const scores = badgeProgress(value);
  const added = BADGES.filter(({ id, target }) =>
    scores[id] >= target && !value.awards.some(award => award.id === id)
  ).map(({ id }) => ({ id, date, version: RULE_VERSION }));
  const permanent = added.length ? { ...value, awards: [...value.awards, ...added] } : value;
  const challenge = quarterChallenge(value, date);
  if (!challenge.completed || challenge.award) return permanent;
  const award = { edition: challenge.edition, date, version: CASHEW.version };
  return { ...permanent, seasons: [...(value.seasons ?? []), award] };
}

export function saveVisit(
  value: Identity, draft: JournalDraft, detail: VisitDetail, id: string, today = localVisitDate(),
): Identity | null {
  const entry = createJournalEntry(draft, id, today, RENAISSANCE_CATALOG);
  if (!entry || !id || !validDate(today) || (detail.photo && !cleanDetail(detail).photo)) return null;
  const prior = value.entries.find(item => item.id === id);
  return grantAwards({
    ...value,
    entries: prior ? value.entries.map(item => item.id === id ? entry : item) : [entry, ...value.entries],
    details: { ...value.details, [id]: cleanDetail(detail) },
  }, today);
}
export function deleteVisit(value: Identity, id: string): Identity {
  const details = { ...value.details };
  delete details[id];
  return { ...value, details, entries: value.entries.filter(entry => entry.id !== id) };
}
