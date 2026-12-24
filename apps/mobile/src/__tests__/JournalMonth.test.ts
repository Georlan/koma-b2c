import type { JournalEntry } from '@koma-b2c/domain/prototype-journal';
import { journalMonthPage, journalMonths, journalMonthTitle } from '../renaissance/journal-month';

const entry = (id: string, date: string): JournalEntry => ({
  id, date, restaurantId: '', restaurantName: 'Local fictício', dishName: '', itemId: '', rating: null, note: '',
});
const records = [
  entry('a', '2026-12-03'), entry('b', '2026-11-12'), entry('c', '2026-12-03'),
  entry('d', '2026-12-01'), entry('invalid', '2026-12-32'),
];

test('folheia meses reais, ordena datas e preserva a contagem por dia', () => {
  expect(journalMonths(records)).toEqual(['2026-12', '2026-11']);
  expect(journalMonthTitle('2026-12')).toBe('Dezembro de 2026');
  const page = journalMonthPage('2026-12', records);
  expect(page.entries.map(item => item.id)).toEqual(['a', 'c', 'd']);
  expect(page.daysWithRecords).toBe(2);
  expect(page.cells.filter(day => day?.count).map(day => [day?.day, day?.count])).toEqual([[1, 1], [3, 2]]);
  expect(page.cells.filter(Boolean)).toHaveLength(31);
  expect(page.cells.length % 7).toBe(0);
});

test('calendário respeita ano bissexto, espaços de calendário e ausência de registros', () => {
  const page = journalMonthPage('2024-02', [entry('leap', '2024-02-29')]);
  expect(page.cells.filter(Boolean)).toHaveLength(29);
  expect(page.cells.slice(0, 4)).toEqual([null, null, null, null]);
  expect(page.cells.find(cell => cell?.day === 29)?.count).toBe(1);
  expect(journalMonthPage('2026-02', []).daysWithRecords).toBe(0);
  expect(journalMonthPage('2026-13', records).cells).toEqual([]);
});
