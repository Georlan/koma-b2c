import type { PrototypeRestaurant } from './index';
import type { Identity } from './identity-engine';
import { getStoreStatus } from './prototype-explore';

/** A local reminder from explicit user choices, never a ranked recommendation. */
export function nextExperience(catalog: readonly PrototypeRestaurant[], city: string, saved: readonly string[],
  identity: Pick<Identity,'entries'|'details'>, allowMemory: boolean) {
  const candidates = catalog.filter(store => store.isPartner && getStoreStatus(store)==='pedidos' &&
    (city === 'Todas' || city === 'Todas as cidades' || store.city === city));
  // The last saved store still open in the selected city.
  const store = [...saved].reverse().map(id => candidates.find(candidate => candidate.id === id)).find(Boolean);
  if (store) return { store, source: 'Quero Provar' as const };
  if (!allowMemory) return null;
  const seen = new Set<string>();
  const latest = [...identity.entries].sort((a,b)=>b.date.localeCompare(a.date)).find(entry => {
    if (seen.has(entry.restaurantId)) return false;
    seen.add(entry.restaurantId);
    return identity.details[entry.id]?.repeat === true && candidates.some(store=>store.id === entry.restaurantId);
  });
  if (!latest) return null;
  const remembered = candidates.find(store=>store.id===latest.restaurantId);
  return remembered ? { store: remembered, source: 'Quero repetir' as const } : null;
}
