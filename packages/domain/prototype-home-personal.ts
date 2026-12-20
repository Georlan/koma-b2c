import { SYNTHETIC_RESTAURANTS, type PrototypeRestaurant } from './index';
import type { ClubBenefitCardData } from './prototype-club-home';
import type { CatalogResultMode, ExploreOccasion, StoreCollection } from './prototype-explore';

export const DELIVERY_CITIES = ['Limoeiro do Norte', 'Russas', 'Tabuleiro do Norte'] as const;
export const HOME_PERSONAL_KEY = 'komi-home-personal-v1';
export type DeliveryCity = (typeof DELIVERY_CITIES)[number];
export type DeliveryDraft = { label: string; city: DeliveryCity; street: string; number: string; complement: string };
export type DeliveryAddress = DeliveryDraft & { id: string };
export type GuideIntent = { query?: string; mode?: CatalogResultMode; collection?: StoreCollection; occasion?: ExploreOccasion };
export type HomePersonal = {
  addresses: DeliveryAddress[];
  activeAddressId: string | null;
  activeAddressChosen?: true;
  recentIds: string[];
  offerNotices: boolean;
  readOffers: string[];
  browseByLocation?: true;
  lastOrderCity?: DeliveryCity;
  lastDeliveryAddress?: DeliveryAddress;
};

export const EMPTY_HOME_PERSONAL: HomePersonal = {
  addresses: [], activeAddressId: null, recentIds: [], offerNotices: false, readOffers: [],
};
export const EMPTY_DELIVERY_DRAFT: DeliveryDraft = {
  label: '', city: DELIVERY_CITIES[0], street: '', number: '', complement: '',
};

export function readDeliveryAddress(value: unknown): DeliveryAddress | null {
  if (!value || typeof value !== 'object') return null;
  const { id, label, city, street, number, complement } = value as Partial<Record<keyof DeliveryAddress, unknown>>;
  if (typeof id !== 'string' || !id || typeof city !== 'string' || !DELIVERY_CITIES.includes(city as DeliveryCity)) return null;
  if (typeof label !== 'string' || !label.trim() || typeof street !== 'string' || !street.trim() || typeof number !== 'string' || !number.trim()) return null;
  return {
    id, city: city as DeliveryCity, label: label.trim().slice(0, 32), street: street.trim().slice(0, 100),
    number: number.trim().slice(0, 16), complement: typeof complement === 'string' ? complement.trim().slice(0, 100) : '',
  };
}

export function readHomePersonal(value: unknown): HomePersonal {
  if (!value || typeof value !== 'object') return EMPTY_HOME_PERSONAL;
  const input = value as Partial<Record<keyof HomePersonal, unknown>>;
  const addresses = new Map<string, DeliveryAddress>();
  if (Array.isArray(input.addresses)) {
    for (const value of input.addresses) {
      const address = readDeliveryAddress(value);
      if (address && !addresses.has(address.id)) addresses.set(address.id, address);
    }
  }
  const listed = [...addresses.values()];
  const activeAddressId = typeof input.activeAddressId === 'string' && addresses.has(input.activeAddressId) ? input.activeAddressId : null;
  const lastDelivery = readDeliveryAddress(input.lastDeliveryAddress);
  const recentIds = Array.isArray(input.recentIds)
    ? [...new Set<string>(input.recentIds.filter((id): id is string => SYNTHETIC_RESTAURANTS.some(store => store.id === id)))].slice(0, 6) : [];
  return {
    addresses: listed,
    activeAddressId,
    ...(activeAddressId && input.activeAddressChosen === true ? { activeAddressChosen: true as const } : {}),
    recentIds,
    offerNotices: input.offerNotices === true,
    ...(input.browseByLocation === true ? { browseByLocation: true as const } : {}),
    ...(DELIVERY_CITIES.includes(input.lastOrderCity as DeliveryCity) ? { lastOrderCity: input.lastOrderCity as DeliveryCity } : {}),
    ...(lastDelivery ? { lastDeliveryAddress: lastDelivery } : {}),
    readOffers: Array.isArray(input.readOffers) ? [...new Set<string>(input.readOffers.filter(id => typeof id === 'string'))].slice(0, 30) : [],
  };
}

export function recordRecent(existing: string[], id: string) {
  return existing[0] === id ? existing : [id, ...existing.filter(item => item !== id)].slice(0, 6);
}

export function activeDeliveryAddress(personal: HomePersonal) {
  return personal.addresses.find(address => address.id === personal.activeAddressId);
}

// A deliberate change outranks the last delivery; older profiles keep their last-order default.
export function chooseDeliveryAddress(personal: HomePersonal, id: string): HomePersonal {
  if (!personal.addresses.some(address => address.id === id)) return personal;
  return {...personal, activeAddressId:id, activeAddressChosen:true};
}

export function preferredDeliveryAddress(personal: HomePersonal, city: string): DeliveryAddress | undefined {
  const active=activeDeliveryAddress(personal);
  const selected=active?.city===city ? active : undefined;
  if (personal.activeAddressChosen && selected) return selected;
  const last=personal.lastDeliveryAddress;
  const canonical=last && personal.addresses.find(address=>address.id===last.id);
  const previous=canonical??last;
  return previous?.city===city ? previous : selected;
}

export function recordDeliveryAddress(personal: HomePersonal, address: DeliveryAddress): HomePersonal {
  return {...personal, lastDeliveryAddress:address, activeAddressChosen:undefined, activeAddressId:
    personal.addresses.some(item=>item.id===address.id) ? address.id : null};
}

export function deliveryAddressLine(address: DeliveryAddress) {
  return [address.street + ', ' + address.number, address.complement, address.city].filter(Boolean).join(' · ');
}

export function saveDeliveryAddress(personal: HomePersonal, address: DeliveryAddress) {
  const exists = personal.addresses.some(item => item.id === address.id);
  return {
    ...personal,
    addresses: exists ? personal.addresses.map(item => item.id === address.id ? address : item) : [...personal.addresses, address],
    activeAddressId: address.id,
  };
}

export function removeDeliveryAddress(personal: HomePersonal, id: string) {
  return {
    ...personal, addresses: personal.addresses.filter(address => address.id !== id),
    ...(personal.lastDeliveryAddress?.id === id ? { lastDeliveryAddress: undefined } : {}),
    activeAddressId: personal.activeAddressId === id ? null : personal.activeAddressId,
    ...(personal.activeAddressId === id ? { activeAddressChosen: undefined } : {}),
  };
}

// A recent adds a shortcut only when the marketplace and the single shelf
// do not already offer the same destination.
export function usefulHomeRecents(stores: readonly PrototypeRestaurant[], recentIds: readonly string[], displayedIds: readonly string[]) {
  const displayed = new Set(displayedIds);
  const byId = new Map(stores.map(store => [store.id, store]));
  return recentIds.flatMap(id => {
    const store = byId.get(id);
    return store && !displayed.has(id) ? [store] : [];
  }).slice(0, 2);
}

export type HomeNotice = { id: string; title: string; detail: string; unread: boolean; offer?: ClubBenefitCardData };

export function homeNotices(personal: HomePersonal, offers: readonly ClubBenefitCardData[], orderId?: string, readOrderId?: string) {
  const notices: HomeNotice[] = [];
  if (orderId) notices.push({ id: orderId, title: 'Pedido simulado confirmado', detail: 'Aguardando aceite do restaurante.', unread: readOrderId !== orderId });
  if (personal.offerNotices) for (const offer of offers) notices.push({
    id: offer.id, title: offer.dish, detail: `${offer.restaurant} · Benefício em demonstração`, unread: !personal.readOffers.includes(offer.id), offer,
  });
  return notices;
}
