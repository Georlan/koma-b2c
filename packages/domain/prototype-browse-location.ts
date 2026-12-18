import boundaries from './prototype-city-bounds.json';
import { DELIVERY_CITIES, type DeliveryCity, type DeliveryAddress } from './prototype-home-personal';

export type GeoPoint = { latitude: number; longitude: number };
export type PositionSample = GeoPoint & { accuracy: number | null };
export type BrowsePosition = { city: DeliveryCity; point: GeoPoint };
export type BrowseChoice = { label: string; source: 'gps' | 'demo'; location: BrowsePosition };

export function gpsBrowseChoice(location: BrowsePosition): BrowseChoice {
  return { label: location.city, source: 'gps', location };
}

export function browseChoiceKey(choice: BrowseChoice) {
  return choice.source + ':' + choice.label;
}

export function recordBrowseChoice(recent: readonly BrowseChoice[], next: BrowseChoice) {
  return [next, ...recent.filter(item => browseChoiceKey(item) !== browseChoiceKey(next))].slice(0, 4);
}

export type PositionResult = { state: 'found'; location: BrowsePosition } | { state: 'imprecise' | 'outside' };
export type LocationFailure = 'denied' | 'unavailable' | 'timeout';
const rad = Math.PI / 180;
export const MAX_BROWSE_ACCURACY_METERS = 100;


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
  if (!valid(sample) || accuracy === null || !Number.isFinite(accuracy) || accuracy < 0 || accuracy > MAX_BROWSE_ACCURACY_METERS) return { state: 'imprecise' };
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
  denied: 'A localização não foi permitida. Confira a permissão ou informe um endereço.',
  unavailable: 'Não foi possível localizar você. Tente de novo ou informe um endereço.',
  timeout: 'A localização demorou a responder. Tente novamente.',
  outside: 'Não há cobertura do catálogo de demonstração nesse ponto.',
  imprecise: 'O GPS não encontrou um ponto preciso. Ative a localização precisa ou tente em um local aberto.',
};

type DemoBrowseAddress = BrowseChoice & { source: 'demo'; query: string };
const DEMO_BROWSE_ADDRESSES = [
  { source: 'demo', label: 'Rua Exemplo, 120 · Limoeiro do Norte', query: 'Rua Exemplo, 120, Limoeiro do Norte',
    location: { city: 'Limoeiro do Norte', point: { latitude: -5.1512, longitude: -38.1054 } } },
  { source: 'demo', label: 'Rua Exemplo, 240 · Russas', query: 'Rua Exemplo, 240, Russas',
    location: { city: 'Russas', point: { latitude: -4.943, longitude: -37.976 } } },
  { source: 'demo', label: 'Rua Exemplo, 360 · Tabuleiro do Norte', query: 'Rua Exemplo, 360, Tabuleiro do Norte',
    location: { city: 'Tabuleiro do Norte', point: { latitude: -5.246, longitude: -38.13 } } },
] as const satisfies readonly DemoBrowseAddress[];

export const BROWSE_ADDRESS_EXAMPLE = DEMO_BROWSE_ADDRESSES[0].query;

function addressKey(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

/** No live geocoder in the demo. Never approximate an unknown address by matching its city. */
export function findDemoBrowseAddress(query: string): DemoBrowseAddress | undefined {
  const key = addressKey(query);
  return DEMO_BROWSE_ADDRESSES.find(address => addressKey(address.query) === key);
}

export function cityFromCompletedOrder(modality: string, storeCity: string, deliveryCity?: DeliveryCity) {
  const city = modality === 'delivery' ? deliveryCity : storeCity;
  return DELIVERY_CITIES.find(value => value === city);
}

/** Compare to an exact known point, or use a confidently resolved different city.
 * A manually typed street in the same city is not a reliable GPS comparison. */
export function deliveryLocationMismatch(sample: PositionSample, address: Pick<DeliveryAddress, 'street' | 'number' | 'city'>) {
  const location = resolveBrowsePosition(sample);
  const known = findDemoBrowseAddress(address.street + ', ' + address.number + ', ' + address.city);
  const { accuracy } = sample;
  if (known && valid(sample) && accuracy !== null && Number.isFinite(accuracy) && accuracy >= 0 && accuracy <= MAX_BROWSE_ACCURACY_METERS) {
    return distanceMeters(known.location.point, sample) - accuracy >= 350 ? 'distance' as const : null;
  }
  return location.state === 'found' && location.location.city !== address.city ? 'city' as const : null;
}
