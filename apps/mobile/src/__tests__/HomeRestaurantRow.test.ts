import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';

const store = SYNTHETIC_RESTAURANTS[0]!;

test('shows sourced delivery and suppresses missing time, fee and store image', () => {
  expect(getHomeRestaurantRow(store)).toMatchObject({ status: 'pedidos', delivery: true, estimate: null, feeCents: null, hasRating: true, thumbnailUrl: null });
});

test('supports a verified logo, time and zero fee, but no stale estimate after closing', () => {
  const withData = { ...store, marketplace: { storeImageUrl: 'https://example.test/vitrine.webp', deliveryEstimateMinutes: { min: 20, max: 35 }, deliveryFeeCents: 0 } };
  expect(getHomeRestaurantRow(withData)).toMatchObject({ estimate: '20–35 min', feeCents: 0, thumbnailUrl: 'https://example.test/vitrine.webp' });
  expect(getHomeRestaurantRow({ ...withData, isOpen: false, verifiedCount: 0 })).toMatchObject({ status: 'fechada', delivery: false, estimate: null, feeCents: null, hasRating: false });
  expect(getHomeRestaurantRow({ ...withData, marketplace: { deliveryEstimateMinutes: { min: 45, max: 3 } } }).estimate).toBeNull();
});
