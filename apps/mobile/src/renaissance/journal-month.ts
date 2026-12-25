import type { JournalEntry } from '@koma-b2c/domain/prototype-journal';

function validDate(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + 'T12:00:00Z');
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
}

/** Presentation only: the diary remains backed by the existing validated journal. */
export function journalMonths(entries: readonly JournalEntry[]) {
  return [...new Set(entries.filter(entry => validDate(entry.date)).map(entry => entry.date.slice(0, 7)))].sort((a, b) => b.localeCompare(a));
}

export function journalMonthTitle(month: string) {
  const date = new Date(month + '-01T12:00:00Z');
  const label = date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  return label.charAt(0).toLocaleUpperCase('pt-BR') + label.slice(1);
}

export type JournalDay = { date: string; day: number; count: number };
export function journalMonthPage(month: string, entries: readonly JournalEntry[]) {
  const start = new Date(month + '-01T12:00:00Z');
  if (!Number.isFinite(start.valueOf()) || start.toISOString().slice(0, 7) !== month) {
    return { entries: [], cells: [] as (JournalDay | null)[], daysWithRecords: 0 };
  }
  const records = entries.filter(entry => validDate(entry.date) && entry.date.slice(0, 7) === month)
    .slice().sort((a, b) => b.date.localeCompare(a.date));
  const counts = new Map<string, number>();
  for (const entry of records) counts.set(entry.date, (counts.get(entry.date) ?? 0) + 1);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  end.setUTCDate(0);
  const cells: (JournalDay | null)[] = Array.from({ length: start.getUTCDay() }, () => null);
  for (let day = 1; day <= end.getUTCDate(); day++) {
    const date = month + '-' + String(day).padStart(2, '0');
    cells.push({ date, day, count: counts.get(date) ?? 0 });
  }
  while (cells.length % 7) cells.push(null);
  return { entries: records, cells, daysWithRecords: counts.size };
}
