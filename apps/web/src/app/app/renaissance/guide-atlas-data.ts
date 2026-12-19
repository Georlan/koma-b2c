import type { PrototypeRestaurant } from '@koma-b2c/domain';

type Bounds = readonly [west: number, south: number, east: number, north: number];
const sources: Record<string, { file: string; bounds: Bounds }> = {
  'Limoeiro do Norte': { file: 'limoeiro', bounds: [-38.124, -5.165, -38.073, -5.128] },
  Russas: { file: 'russas', bounds: [-38, -4.959, -37.954, -4.921] },
  'Tabuleiro do Norte': { file: 'tabuleiro', bounds: [-38.154, -5.269, -38.105, -5.229] },
};
export function komiAtlasCity(city: string) { return Object.hasOwn(sources, city) ? sources[city] : undefined; }
export type AtlasShape = { roads: string; lanes: string; water: string; labels: [number, number, string][] };
export type AtlasPoint = { x: number; y: number; store: PrototypeRestaurant };
export function projectAtlas(p: { latitude: number; longitude: number }, [west, south, east, north]: Bounds) {
  const x = 1000 * (p.longitude - west) / (east - west);
  const y = 1000 * (north - p.latitude) / (north - south);
  return x >= 0 && x <= 1000 && y >= 0 && y <= 1000 ? { x, y } : undefined;
}
export function atlasPoints(city: string, stores: readonly PrototypeRestaurant[]): AtlasPoint[] {
  const source = komiAtlasCity(city);
  if (!source) return [];
  return stores.flatMap(store => {
    const location = store.city === city && store.marketplace?.location;
    const p = location && projectAtlas(location, source.bounds);
    return p ? [{ ...p, store }] : [];
  });
}
