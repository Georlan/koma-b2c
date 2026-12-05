import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { getExploreResults } from '@koma-b2c/domain/prototype-explore';
import { createJournalEntry, getVisitedStores, readJournal, toggleJournalFavorite, type JournalDraft } from '@koma-b2c/domain/prototype-journal';

const visit: JournalDraft = {
  restaurantId: 'rest-02', itemId: 'item-03', dishName: 'conforme cadastro', date: '2026-12-04', rating: 5, note: '  Boa visita  ',
};

test('validates the catalog reference and date, and retains only personal data it understands', () => {
  const candidate = createJournalEntry(visit, 'visit', '2026-12-04');
  expect(candidate).toEqual({ ...visit, id: 'visit', dishName: 'Marmita M Frango Grelhado', note: 'Boa visita' });
  expect(createJournalEntry({ ...visit, date: '2026-02-30' }, 'bad', '2026-12-04')).toBeNull();
  expect(createJournalEntry({ ...visit, date: '2026-12-05' }, 'future', '2026-12-04')).toBeNull();
  expect(createJournalEntry({ ...visit, itemId: 'item-01' }, 'wrong-store', '2026-12-04')).toBeNull();

  const saved = readJournal({
    entries: [candidate, candidate, { ...visit, id: 'invalid', rating: 6 }],
    favoriteStores: ['rest-02', 'rest-02', 'invalid'],
    favoriteDishes: ['rest-02/item-03', 'rest-01/item-03'],
  });
  expect(saved.entries).toHaveLength(1);
  expect(saved.favoriteStores).toEqual(['rest-02']);
  expect(saved.favoriteDishes).toEqual(['rest-02/item-03']);
});

test('uses visit history independently from bookmarks and keeps occasions inside the city', () => {
  const visitedIds = getVisitedStores([createJournalEntry(visit, 'first', '2026-12-04')!]);
  const options = { query: 'frângo grelhado', collection: 'visitadas', occasion: 'almoco', savedIds: ['rest-01'], visitedIds } as const;
  const result = getExploreResults(SYNTHETIC_RESTAURANTS.filter(store => store.city === 'Limoeiro do Norte'), options);
  expect(result.matches.map(store => store.id)).toEqual(['rest-02']);
  expect(result.dishes.map(({ item }) => item.id)).toEqual(['item-03']);
  const otherCity = getExploreResults(SYNTHETIC_RESTAURANTS.filter(store => store.city === 'Russas'), options);
  expect(otherCity.matches).toHaveLength(0);
  expect(otherCity.occasions.map(occasion => occasion.id)).toEqual(['almoco']);
});

test('allows changing favorites up to four without silently displacing a choice', () => {
  const full = ['a', 'b', 'c', 'd'];
  expect(toggleJournalFavorite(full, 'e')).toEqual(full);
  expect(toggleJournalFavorite(full, 'b')).toEqual(['a', 'c', 'd']);
});

test('retains a saved visit when the current device date moves back a day', () => {
  const candidate = createJournalEntry(visit, 'visit', '2026-12-04');
  jest.useFakeTimers().setSystemTime(new Date(2026, 11, 3, 12));
  try {
    expect(createJournalEntry(visit, 'future')).toBeNull();
    expect(readJournal({ entries: [candidate] }).entries).toEqual([candidate]);
  } finally {
    jest.useRealTimers();
  }
});
