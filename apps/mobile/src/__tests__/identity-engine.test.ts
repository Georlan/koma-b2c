import {
  BADGES, badgeProgress, deleteVisit, EMPTY_IDENTITY, getTaste,
  grantAwards, readIdentity, saveVisit,
} from '@koma-b2c/domain/identity-engine';

const day = '2026-12-15';
const draft = { restaurantId: '', restaurantName: 'Feira de teste', itemId: '', dishName: 'Caju', date: day, rating: null, note: '' };
const initial = saveVisit(EMPTY_IDENTITY, draft, { city: 'Russas' }, 'a', day)!;

it('tracks manual experiences privately with neither an implicit rating nor favorites', () => {
  expect(initial.entries[0]).toMatchObject({ rating: null, restaurantName: 'Feira de teste' });
  expect(initial.favoriteDishes).toHaveLength(0);
  expect(initial.awards).toEqual([{ id: 'page', date: day, version: 1 }]);
  expect(getTaste(initial)).toMatchObject({ places: 1, ready: false, flavors: [] });
  expect(EMPTY_IDENTITY.entries).toHaveLength(0);
});

it('rejects a missing place, unknown dish, future date, invalid rating or remote photo', () => {
  for (const patch of [{ restaurantName: ' ' }, { itemId: 'missing' }, { date: '2026-12-17' }, { rating: 0 }]) {
    expect(saveVisit(initial, { ...draft, ...patch }, {}, 'b', day)).toBeNull();
  }
  expect(saveVisit(initial, draft, { photo: 'https://example.org/a' }, 'b', day)).toBeNull();
});

it('ignores duplicate grants and preserves historical version and day after edits or removal', () => {
  const dated = saveVisit(initial, { ...draft, note: 'Fruta madura' }, { flavors: ['Doce', 'Doce'] }, 'a', day)!;
  expect(dated.entries).toHaveLength(1);
  expect(badgeProgress(dated).spice).toBe(1);
  expect(grantAwards(dated, '2026-12-16')).toBe(dated);
  expect(grantAwards(initial, 'invalido')).toBe(initial);
  const removed = deleteVisit(dated, 'a');
  expect(removed.details).toEqual({});
  expect(removed.awards).toEqual(dated.awards);
  expect(readIdentity(removed).awards).toHaveLength(2);
});

it('makes progress from distinct cities, explicit flavors and regional marks, never spend', () => {
  const b = saveVisit(initial, draft, { city: ' RússAS ', flavors: ['Ácido', 'Doce'], regional: true }, 'b', day)!;
  expect(badgeProgress(b)).toMatchObject({ sail: 1, spice: 2, corn: 1 });
  const c = saveVisit(b, { ...draft, restaurantId: 'rest-01', note: 'Na chapa' }, { flavors: ['Defumado'] }, 'c', day)!;
  expect(getTaste(c).ready).toBe(false);
  const d = saveVisit(c, draft, { flavors: ['Doce'] }, 'd', day)!;
  expect(getTaste(d)).toMatchObject({ ready: true, tagged: 3 });
  expect(getTaste(d).flavors[0]).toEqual({ name: 'Doce', count: 2 });
  const all = grantAwards({ ...d, favoriteDishes: ['rest-01/item-01'], favoriteStores: ['rest-01'] }, day);
  expect(all.awards).toHaveLength(BADGES.length);
});

it('restores only valid details, unique awards and earned showcase items from QA storage', () => {
  const parsed = readIdentity({
    ...initial, awards: [...initial.awards, ...initial.awards, { id: 'words', version: 1, date: '2026-02-31' }, {}],
    showcase: ['page', 'page', 'spice'], details: { a: { flavors: ['Doce', '???'], photo: 'data:text/html;base64,Qg==' }, z: {} },
  });
  expect(parsed.awards).toEqual(initial.awards);
  expect(parsed.showcase).toEqual(['page']);
  expect(parsed.details.a.photo).toBeUndefined();
  expect(parsed.details.a.flavors).toEqual(['Doce']);
  expect(parsed.details.z).toBeUndefined();
});
