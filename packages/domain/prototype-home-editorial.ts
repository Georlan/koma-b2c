export type EditorialArtwork = 'cuscuz';
export type HomeEditorialHighlight = {
  id: string;
  title: string;
  caption: string;
  artwork: EditorialArtwork;
  cities?: readonly string[];
  categories?: readonly string[];
  window?: { start: number; end: number }; // minutes of the local day, end exclusive; can span midnight
};

export const HOME_EDITORIAL_HIGHLIGHTS: readonly HomeEditorialHighlight[] = [
  { id: 'sabores-da-terra', title: 'Sabores da terra.', caption: 'Guia de restaurantes', artwork: 'cuscuz' },
];

export const HAS_TIMED_HOME_EDITORIAL = HOME_EDITORIAL_HIGHLIGHTS.some(({ window }) => Boolean(window));

export function localEditorialMinute(at: Date): number | null {
  if (!Number.isFinite(at.getTime())) return null;
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Fortaleza', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', numberingSystem: 'latn',
  }).formatToParts(at);
  const hour = Number(parts.find(({ type }) => type === 'hour')?.value);
  const minute = Number(parts.find(({ type }) => type === 'minute')?.value);
  return Number.isInteger(hour) && Number.isInteger(minute) ? hour * 60 + minute : null;
}

export function pickHomeEditorial(
  highlights: readonly HomeEditorialHighlight[],
  context: { city: string; categories: readonly string[]; localMinute?: number | null },
): HomeEditorialHighlight | null {
  // Curated order: scoped entries should go above the general fallback. Never infer restaurant availability.
  return highlights.find((entry) => {
    if (entry.cities && !entry.cities.includes(context.city)) return false;
    if (entry.categories && !entry.categories.some((id) => context.categories.includes(id))) return false;
    if (!entry.window) return true;
    const { start, end } = entry.window;
    const minute = context.localMinute;
    if (minute == null || !Number.isInteger(minute) || minute < 0 || minute > 1439 || !Number.isInteger(start)
        || !Number.isInteger(end) || start < 0 || start > 1439 || end < 0 || end > 1440 || start === end) return false;
    return start < end ? minute >= start && minute < end : minute >= start || minute < end;
  }) ?? null;
}
