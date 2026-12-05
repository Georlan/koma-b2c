import { restoreConsumerPreferences, saveConsumerPreferences } from '../consumerPreferences';
import { createJournalEntry, EMPTY_JOURNAL } from '@koma-b2c/domain/prototype-journal';

const mockFiles = new Map<string, string>();
jest.mock('expo-file-system', () => ({
  Paths: { document: 'sandbox' },
  File: class {
    name: string;
    constructor(_root: string, name: string) { this.name = name; }
    get exists() { return mockFiles.has(this.name); }
    create() { mockFiles.set(this.name, ''); }
    write(value: string) { mockFiles.set(this.name, value); }
    textSync() { return mockFiles.get(this.name); }
  },
}));

beforeEach(() => mockFiles.clear());

test('recovers the newest local snapshot and falls back after an interrupted write', () => {
  const entry = createJournalEntry({
    restaurantId: '', restaurantName: 'Bistrô de teste', itemId: '', dishName: 'Baião',
    date: '2026-12-04', note: '', rating: null,
  }, 'visit', '2026-12-04')!;
  expect(saveConsumerPreferences({ city: 'Russas', revision: 1, savedIds: ['rest-03'], journal: EMPTY_JOURNAL })).toBe(true);
  expect(saveConsumerPreferences({ city: 'Russas', revision: 2, savedIds: [], journal: { ...EMPTY_JOURNAL, entries: [entry] } })).toBe(true);
  expect(restoreConsumerPreferences()).toMatchObject({ revision: 2, savedIds: [], journal: { entries: [entry] } });
  mockFiles.set('komi-consumer-v1-0.json', '{"revision":');
  expect(restoreConsumerPreferences()).toMatchObject({ revision: 1, city: 'Russas', savedIds: ['rest-03'] });
});
