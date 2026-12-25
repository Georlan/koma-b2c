import type { JournalEntry, JournalState } from './prototype-journal';

/** Local QA only. Never an authentication or ownership claim. */
export type LocalProfile = { id: string; name: string };
export function localDisplayName(value: unknown): string {
  return typeof value === 'string' ? value.trim().slice(0, 32) : '';
}

export type PrivateReview = Pick<JournalEntry, 'id' | 'date' | 'dishName' | 'note'> & {
  rating: number;
  visibility: 'private';
  verified: false;
};

/** Project only the personal notes for this restaurant. Never mix them into its catalog score. */
export function privateReviews(journal: JournalState, restaurantId: string): PrivateReview[] {
  if (!restaurantId) return [];
  return journal.entries.flatMap(({id,date,dishName,rating,note,restaurantId:place}) =>
    place === restaurantId && rating !== null && Number.isInteger(rating) && rating >= 1 && rating <= 5
      ? [{id, date, dishName, rating, note, visibility:'private' as const, verified:false as const}]
      : []);
}

/** Local personal memory only: project the most recent visit by catalog ID,
 * not name, without exposing notes, ratings, photos or manual-place records. */
export function latestRestaurantVisit(journal: JournalState, restaurantId: string): Pick<JournalEntry,'id'|'date'|'dishName'> | undefined {
  if (!restaurantId) return undefined;
  const latest = journal.entries.reduce<JournalEntry | undefined>((current,entry)=>
    entry.restaurantId === restaurantId && (!current || entry.date > current.date) ? entry : current, undefined);
  return latest ? {id:latest.id,date:latest.date,dishName:latest.dishName} : undefined;
}
