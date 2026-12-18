import { FLAVORS, getTaste, type Identity } from './identity-engine';

/** The only part of a retrospective allowed in an outgoing card or message. */
export type YearCard = {
  year: string;
  visits: number;
  places: number;
  cities: number;
  flavors: string[];
};

/** Calendar dates are stored as local ISO strings. Never move a visit across years via UTC. */
export function yearInReview(identity: Identity, requested?: string) {
  const years = [...new Set(identity.entries.map(e => e.date.slice(0, 4))
    .filter(y => /^\d{4}$/.test(y)))].sort().reverse();
  const year = requested && years.includes(requested) ? requested : years[0] ?? '';
  const entries = identity.entries.filter(e => year && e.date.startsWith(year + '-'))
    .reverse().sort((a,b) => a.date.localeCompare(b.date));
  const taste = getTaste({ ...identity, entries });
  const months: number[] = Array(12).fill(0);
  let repeats = 0;
  for (const entry of entries) {
    months[Number(entry.date.slice(5,7)) - 1]++;
    if (identity.details[entry.id]?.repeat) repeats++;
  }
  const card: YearCard | null = entries.length < 2 ? null : {
    year, visits: entries.length, places: taste.places, cities: taste.cities.length,
    flavors: taste.ready ? taste.flavors.map(f => f.name)
      .filter(name => FLAVORS.some(f => f === name)).slice(0,3) : [],
  };
  return { year, years, entries, taste, months, repeats, card };
}
