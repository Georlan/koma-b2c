import { RENAISSANCE_CATALOG } from './renaissance-catalog';
import { DISCOVERY_CREATORS, DISCOVERY_REELS } from './discovery-feed';

export type DiscoveryCollection = { id: string; name: string; storeIds: string[] };
export const REPORT_REASONS = ['Informação incorreta', 'Conteúdo inadequado', 'Suspeita de fraude'] as const;
export type DiscoveryReport = { reelId: string; reason: typeof REPORT_REASONS[number] };
export type Discovery = {
  following: string[];
  blocked: string[];
  collections: DiscoveryCollection[];
  reports: DiscoveryReport[];
};

export const EMPTY_DISCOVERY: Discovery = { following: [], blocked: [], collections: [], reports: [] };

function allowedIds(values: unknown, ids: string[]): string[] {
  return Array.isArray(values) ? [...new Set(values.filter(v => ids.includes(v)))] : [];
}

export function readDiscovery(value: unknown): Discovery {
  if (!value || typeof value !== 'object') return EMPTY_DISCOVERY;
  const input = value as Partial<Discovery>;
  const authors = Object.keys(DISCOVERY_CREATORS);
  const blocked = allowedIds(input.blocked, authors);
  const following = allowedIds(input.following, authors).filter(id => !blocked.includes(id));
  const collections = new Map<string, DiscoveryCollection>();
  const reports = new Map<string, DiscoveryReport>();
  if (Array.isArray(input.collections)) {
    for (const item of input.collections) {
      if (typeof item?.id !== 'string' || !/^[a-z0-9-]{1,64}$/.test(item.id)
        || typeof item.name !== 'string' || !item.name.trim() || collections.has(item.id)) continue;
      collections.set(item.id, {
        id: item.id, name: item.name.trim().slice(0, 48),
        storeIds: allowedIds(item.storeIds, RENAISSANCE_CATALOG.map(s => s.id)),
      });
    }
  }
  if (Array.isArray(input.reports)) {
    for (const item of input.reports) {
      if (DISCOVERY_REELS.some(r => r.id === item?.reelId) && REPORT_REASONS.includes(item.reason)) {
        reports.set(item.reelId, { reelId: item.reelId, reason: item.reason });
      }
    }
  }
  return { following, blocked, collections: [...collections.values()], reports: [...reports.values()] };
}
