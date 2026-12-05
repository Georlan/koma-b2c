import catalog from './prototype-catalog.json';
import commercial from '../../contracts/b2c-commercial-contract.json';

export interface DishOption {
  id: string;
  label: string;
  priceDeltaCents: number;
}

export interface PrototypeMenuItem {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  clubPriceCents?: number;
  category: string;
  imageUrl?: string;
  prepMinutes: number;
  available?: boolean;
  stock?: number;
  requiresConfiguration?: boolean;
  ingredients?: string[];
  sizes?: DishOption[];
  addons?: DishOption[];
  requiredAddonGroup?: { label: string; optionIds: string[] };
}

export interface PrototypeRestaurant {
  id: string;
  slug: string;
  name: string;
  city: string;
  neighborhood: string;
  category: string;
  priceTier: '$' | '$$' | '$$$';
  isPartner: boolean;
  usesKomaPdv: boolean;
  isOpen: boolean;
  hoursLabel: string;
  // Optional fixture cutoff for the contextual card, in minutes since local midnight.
  homeSuggestionEndMinute?: number;
  modalities: ('Delivery' | 'Retirada' | 'Salão')[];
  verifiedRating: number | null;
  verifiedCount: number;
  heroImageUrl: string;
  /** Optional verified data for this surface. Absent in the current synthetic catalog. */
  marketplace?: {
    storeImageUrl?: string;
    /** Independent operational pause. An open dining room does not override it. */
    onlineOrdersPaused?: boolean;
    /** Catalog projection after regular hours, breaks and dated exceptions are resolved. */
    nextOpening?: { atMs: number; validUntilMs: number; timeZone: string };
    location?: { latitude: number; longitude: number };
    deliveryEstimateMinutes?: { min: number; max: number };
    deliveryFeeCents?: number;
    /** Optional verified catalog fields, never derived from browsing or delivery addresses. */
    commercialInfo?: {
      weeklyHours?: { day: string; summary: string }[];
      confirmedAddress?: string;
      minimumOrderCents?: number;
      conditions?: string[];
    };
  };
  clubOfferLabel?: string;
  signatureDishId?: string;
  menu: PrototypeMenuItem[];
}

export const CATEGORIES = [
  { id: 'Todas', label: 'Todas' },
  { id: 'Hamburgueria', label: 'Burgers' },
  { id: 'Marmitaria', label: 'Marmitas' },
  { id: 'Regional', label: 'Regional' },
  { id: 'Cafeteria', label: 'Cafés' },
  { id: 'Pizzaria', label: 'Pizzas' },
  { id: 'Doceria', label: 'Doces' },
] as const;

// These shortcuts filter establishments, not products or monetization surfaces.
export function getPrototypeDiscoveryCategories(restaurants: readonly Pick<PrototypeRestaurant, 'category'>[]) {
  const present = new Set(restaurants.map((store) => store.category));
  return CATEGORIES.filter(({ id }) => id === 'Todas' || present.has(id));
}

export const SYNTHETIC_RESTAURANTS = catalog as PrototypeRestaurant[];

export type PrototypeFulfillmentModality = 'delivery' | 'retirada' | 'presencial';

export interface PrototypeConfiguration {
  sizeId?: string;
  addonIds?: string[];
}

export function checkPrototypeConfiguration(
  item: PrototypeMenuItem,
  { sizeId, addonIds = [] }: PrototypeConfiguration,
): 'CONFIGURATION_REQUIRED' | 'INVALID_CONFIGURATION' | null {
  if (sizeId !== undefined && !item.sizes?.some((size) => size.id === sizeId)) {
    return 'INVALID_CONFIGURATION';
  }

  const invalidAddons = new Set(addonIds).size !== addonIds.length
    || addonIds.some((id) => !item.addons?.some((addon) => addon.id === id));
  if (invalidAddons) return 'INVALID_CONFIGURATION';

  const requiredOptions = item.requiredAddonGroup?.optionIds;
  const requiredSelections = requiredOptions
    ? addonIds.filter((id) => requiredOptions.includes(id)).length
    : 0;
  if (requiredSelections > 1) return 'INVALID_CONFIGURATION';
  if ((item.requiresConfiguration && item.sizes?.length && !sizeId)
    || (requiredOptions && requiredSelections === 0)) {
    return 'CONFIGURATION_REQUIRED';
  }

  return null;
}

export function getPrototypeQuantityLimit(item: PrototypeMenuItem) {
  return item.available === false ? 0 : Math.min(item.stock ?? 99, 99);
}

export function getPrototypeUnitPriceCents(
  item: PrototypeMenuItem,
  { sizeId, addonIds = [] }: PrototypeConfiguration,
): number {
  const size = sizeId === undefined
    ? item.sizes?.[0]
    : item.sizes?.find((option) => option.id === sizeId);
  const addonTotal = item.addons?.reduce(
    (total, addon) => addonIds.includes(addon.id) ? total + addon.priceDeltaCents : total,
    0,
  ) ?? 0;
  return item.priceCents + (size?.priceDeltaCents ?? 0) + addonTotal;
}

// Editorial selection from the store fixture, never inferred from price or order volume.
export function getPrototypeSignatureDish(restaurant: PrototypeRestaurant) {
  if (!restaurant.isPartner || !restaurant.signatureDishId) return null;
  const item = restaurant.menu.find(({ id }) => id === restaurant.signatureDishId);
  if (!item || getPrototypeQuantityLimit(item) < 1) return null;
  return { item, ...getPrototypeMenuPriceFrom(item) };
}

export function getPrototypeMenuPriceFrom(item: PrototypeMenuItem) {
  const sizes = item.sizes?.length ? item.sizes.map(({ id }) => id) : [undefined];
  const required = item.requiredAddonGroup?.optionIds;
  const options = required ? required.map((id) => [id]) : [[]];
  const possible = sizes.flatMap((sizeId) => options.flatMap((addonIds) => {
    const config = { sizeId, addonIds };
    return checkPrototypeConfiguration(item, config) === null ? [getPrototypeUnitPriceCents(item, config)] : [];
  })).filter((price) => Number.isFinite(price) && price > 0);
  // Do not advertise a minimum when optional negative add-ons could change it.
  const canShowPrice = possible.length > 0 && !item.addons?.some(({ id, priceDeltaCents }) =>
    priceDeltaCents < 0 && !required?.includes(id),
  );
  return {
    priceCents: canShowPrice ? Math.min(...possible) : null,
    adjustable: Boolean(item.sizes?.length || item.addons?.length),
  };
}

export const KOMA_CLUBE_PLANS = {
  monthlyCents: Math.round(commercial.consumer_club.monthly_price_brl * 100),
  annualCents: Math.round(commercial.consumer_club.annual_price_brl * 100),
  discountNote: 'Benefícios financiados pelos restaurantes parceiros',
} as const;
