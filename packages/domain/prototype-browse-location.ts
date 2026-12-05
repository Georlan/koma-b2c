import boundaries from './prototype-city-bounds.json';
import { DELIVERY_CITIES, type DeliveryCity } from './prototype-home-personal';

export type GeoPoint = { latitude: number; longitude: number };
export type PositionSample = GeoPoint & { accuracy: number | null };
export type BrowsePosition = { city: DeliveryCity; point: GeoPoint };
export type PositionResult = { state: 'found'; location: BrowsePosition } | { state: 'imprecise' | 'outside' };
export type LocationFailure = 'denied' | 'unavailable' | 'timeout';
const rad = Math.PI / 180;

function valid(point: GeoPoint) {
  return Number.isFinite(point.latitude) && Math.abs(point.latitude) <= 90 &&
    Number.isFinite(point.longitude) && Math.abs(point.longitude) <= 180;
}
function inRing({ latitude: y, longitude: x }: GeoPoint, points: number[][]) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i]!, [bx, by] = points[j]!;
    if ((ay! > y) !== (by! > y) && x < ax! + (bx! - ax!) * (y - ay!) / (by! - ay!)) inside = !inside;
  }
  return inside;
}
function cityAt(point: GeoPoint) {
  return DELIVERY_CITIES.find(city => boundaries[city].some(([main, ...holes]) =>
    !!main && inRing(point, main) && !holes.some(ring => inRing(point, ring))));
}

/** Match the three municipality areas locally; refuse ambiguous/coarse fixes. */
export function resolveBrowsePosition(sample: PositionSample): PositionResult {
  const { latitude, longitude, accuracy } = sample;
  if (!valid(sample) || accuracy === null || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > 2500) return { state: 'imprecise' };
  const point = { latitude, longitude };
  const city = cityAt(point);
  if (!city) return { state: 'outside' };
  // Leave a small margin for simplification in the offline boundary data.
  const margin = Math.max(accuracy, 120) / 111_320;
  const lonMargin = margin / Math.max(.1, Math.cos(latitude * rad));
  if ([-1, 1].some(sign => cityAt({ latitude: latitude + sign * margin, longitude }) !== city ||
      cityAt({ latitude, longitude: longitude + sign * lonMargin }) !== city)) return { state: 'imprecise' };
  return { state: 'found', location: { city, point } };
}

export function distanceMeters(a: GeoPoint, b: GeoPoint) {
  const h = Math.sin((b.latitude - a.latitude) * rad / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin((b.longitude - a.longitude) * rad / 2) ** 2;
  return 12_742_000 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, h))));
}

export function orderNearby<T extends { marketplace?: { location?: GeoPoint } }>(stores: readonly T[], origin?: GeoPoint) {
  if (!origin || !valid(origin)) return { stores: [...stores], ordered: false };
  const scored = stores.map((store, index) => {
    const point = store.marketplace?.location;
    return { store, index, distance: point && valid(point) ? distanceMeters(origin, point) : Infinity };
  });
  scored.sort((a, b) => (a.distance === b.distance ? a.index - b.index : a.distance - b.distance));
  return { stores: scored.map(({ store }) => store), ordered: scored.some(({ distance }) => Number.isFinite(distance)) };
}

export const LOCATION_MESSAGES: Record<LocationFailure | 'outside' | 'imprecise', string> = {
  denied: 'A localização não foi permitida. Escolha sua cidade abaixo.',
  unavailable: 'Não foi possível localizar você. Escolha sua cidade abaixo.',
  timeout: 'A localização demorou a responder. Tente de novo ou escolha uma cidade.',
  outside: 'Você está fora das cidades do protótipo. Escolha uma cidade para explorar.',
  imprecise: 'A localização está imprecisa. Tente de novo ou escolha uma cidade.',
};

export function cityFromCompletedOrder(modality: string, storeCity: string, deliveryCity?: DeliveryCity) {
  const city = modality === 'delivery' ? deliveryCity : storeCity;
  return DELIVERY_CITIES.find(value => value === city);
}
