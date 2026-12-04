import type { PrototypeRestaurant } from './index';
import { getStoreStatus } from './prototype-explore';

export function getHomeRestaurantRow(store: PrototypeRestaurant) {
  const status = getStoreStatus(store);
  const delivery = status === 'pedidos' && store.modalities.includes('Delivery');
  const eta = delivery ? store.marketplace?.deliveryEstimateMinutes : undefined;
  const hasEta = eta && Number.isInteger(eta.min) && Number.isInteger(eta.max) && eta.min > 0 && eta.max >= eta.min;
  const estimate = hasEta ? (eta.min === eta.max ? `${eta.min} min` : `${eta.min}–${eta.max} min`) : null;
  const fee = delivery ? store.marketplace?.deliveryFeeCents : undefined;
  const feeCents = typeof fee === 'number' && Number.isInteger(fee) && fee >= 0 ? fee : null;
  const asset = store.marketplace?.storeImageUrl;
  // A menu hero can be a photo of an item. Only use a purpose-specific restaurant asset.
  const thumbnailUrl = asset && /^(?:https:\/\/|\/(?!\/))/.test(asset) ? asset : null;
  return { status, delivery, estimate, feeCents, thumbnailUrl,
    hasRating: store.verifiedRating !== null && Number.isFinite(store.verifiedRating) && store.verifiedCount > 0 };
}
