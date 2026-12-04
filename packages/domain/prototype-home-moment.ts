import { getPrototypeMenuPriceFrom, getPrototypeQuantityLimit, type PrototypeRestaurant } from './index';

// Initial operating region. Use the restaurant/city timezone when new regions enter the catalog.
const localFormat = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Fortaleza', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', numberingSystem: 'latn',
});

const periods = {
  breakfast: { title: 'Bom dia!', categories: ['Cafés', 'Café da manhã', 'Padaria'] },
  lunch: { title: 'Hora do almoço', categories: ['Marmitas', 'Executivos', 'Pratos regionais'] },
  afternoon: { title: 'Uma pausa à tarde', categories: ['Cafés', 'Doces', 'Açaí', 'Acompanhamentos', 'Bebidas'] },
  dinner: { title: 'Já decidiu o jantar?', categories: ['Pizzas', 'Burgers', 'Pratos regionais'] },
} as const;

export function findPrototypeHomeMoment(
  stores: readonly PrototypeRestaurant[],
  publicClock: Date,
  excluded: { restaurantId: string; itemId: string } | null = null,
) {
  if (!Number.isFinite(publicClock.getTime())) return null;
  const parts = localFormat.formatToParts(publicClock);
  const hour = Number(parts.find((part) => part.type === 'hour')?.value);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value);
  if (!Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59) return null;
  const localMinute = (hour * 60) + minute;
  const period = hour < 6 ? null : hour < 11 ? periods.breakfast : hour < 15 ? periods.lunch
    : hour < 18 ? periods.afternoon : hour < 23 ? periods.dinner : null;
  if (!period) return null;
  for (const category of period.categories) {
    for (const restaurant of stores) {
      const cutoff = restaurant.homeSuggestionEndMinute;
      if (!restaurant.isOpen || !restaurant.isPartner || cutoff === undefined
        || !Number.isInteger(cutoff) || cutoff < 1 || cutoff > 1440 || localMinute >= cutoff) continue;
      const item = restaurant.menu.find((entry) => entry.category === category
        && getPrototypeQuantityLimit(entry) > 0
        && !(excluded?.restaurantId === restaurant.id && excluded.itemId === entry.id));
      if (item) return { title: period.title, restaurant, item, ...getPrototypeMenuPriceFrom(item) };
    }
  }
  return null;
}
