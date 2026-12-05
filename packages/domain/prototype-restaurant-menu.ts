import type { PrototypeMenuItem, PrototypeRestaurant } from './index';
import { matchesCatalogFields, normalizeExplore } from './prototype-explore';

export function menuCategories(items: readonly PrototypeMenuItem[]) {
  return [...new Set(items.map(item => item.category).filter(Boolean))];
}

export function filterRestaurantMenu(items: readonly PrototypeMenuItem[], category: string, search: string) {
  const query = normalizeExplore(search);
  return items.filter(item => (category === 'Todas' || item.category === category)
    && matchesCatalogFields(query, [item.name, item.category, item.description]));
}

export function restaurantCommercialInfo(store: PrototypeRestaurant) {
  const data = store.marketplace?.commercialInfo;
  const money = (value?: number) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null;
  return {
    hours: data?.weeklyHours?.filter(({ day, summary }) => day.trim() && summary.trim()) ?? [],
    address: data?.confirmedAddress?.trim() || null,
    modalities: store.isPartner ? store.modalities : [],
    minimumCents: money(data?.minimumOrderCents),
    conditions: data?.conditions?.map(text => text.trim()).filter(Boolean) ?? [],
  };
}
