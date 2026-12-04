import type { PrototypeRestaurant } from './index';
import { getStoreStatus } from './prototype-explore';

export const HOME_FILTERS = [
  { id: 'abertos', label: 'Abertos' },
  { id: 'entrega', label: 'Entrega' },
  { id: 'retirada', label: 'Retirada' },
] as const;
export type HomeFilter = (typeof HOME_FILTERS)[number]['id'];

export function toggleHomeFilter(selection: readonly HomeFilter[], value: HomeFilter): HomeFilter[] {
  return selection.includes(value) ? selection.filter((item) => item !== value) : [...selection, value];
}

export function matchesHomeFilters(store: PrototypeRestaurant, filters: readonly HomeFilter[]) {
  return filters.every((filter) => {
    const status = getStoreStatus(store);
    if (filter === 'abertos') return status === 'pedidos';
    return status !== 'guia' && store.modalities.includes(filter === 'entrega' ? 'Delivery' : 'Retirada');
  });
}
