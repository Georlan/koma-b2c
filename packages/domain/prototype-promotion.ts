import { getPrototypeQuantityLimit, type PrototypeRestaurant } from './index';

// Only used by the synthetic catalog demo. This does not approve or create an offer.
export function findPrototypePromotion(restaurants: readonly PrototypeRestaurant[]) {
  const restaurant = restaurants.find((entry) => entry.id === 'rest-01' && entry.isPartner && entry.isOpen);
  const item = restaurant?.menu.find((entry) =>
    entry.id === 'item-01' && getPrototypeQuantityLimit(entry) > 0 &&
    entry.clubPriceCents !== undefined && entry.clubPriceCents > 0 && entry.clubPriceCents < entry.priceCents,
  );
  return restaurant && item ? { restaurant, item } : null;
}
