import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { getHomeRestaurantRow } from '@koma-b2c/domain/prototype-home-restaurant-row';

const store = SYNTHETIC_RESTAURANTS[0]!;

test('shows sourced delivery and suppresses missing time, fee and store image', () => {
  expect(getHomeRestaurantRow(store)).toMatchObject({ status: 'pedidos', delivery: true, estimate: null, feeCents: null, hasRating: true, thumbnailUrl: null });
});

test('supports a verified logo, time and zero fee, but no stale estimate after closing', () => {
  const withData = { ...store, marketplace: { storeImageUrl: 'https://example.test/vitrine.webp', deliveryEstimateMinutes: { min: 20, max: 35 }, deliveryFeeCents: 0 } };
  expect(getHomeRestaurantRow(withData)).toMatchObject({ estimate: '20–35 min', feeCents: 0, thumbnailUrl: 'https://example.test/vitrine.webp' });
  expect(getHomeRestaurantRow({ ...withData, isOpen: false, verifiedCount: 0 })).toMatchObject({ status: 'fechada', delivery: true, estimate: null, feeCents: null, hasRating: false });
  expect(getHomeRestaurantRow({ ...withData, marketplace: { deliveryEstimateMinutes: { min: 45, max: 3 } } }).estimate).toBeNull();
});

const now = Date.parse('2026-12-05T02:00:00Z'); // Sexta, 23h em Fortaleza, não sábado em UTC.
const closes = (at: string, validUntilMs = now + 3600_000, timeZone = 'America/Fortaleza') => ({
  ...store, isOpen: false,
  marketplace: { nextOpening: { atMs: Date.parse(at), validUntilMs, timeZone } },
});

test.each([
  ['2026-12-05T02:30:00Z', 'Abre às 23h30'],
  ['2026-12-05T14:00:00Z', 'Abre amanhã às 11h'],
  ['2026-12-07T13:00:00Z', 'Abre segunda às 10h'],
])('shows confirmed reopening %s using the restaurant clock without accepting orders', (at, label) => {
  expect(getHomeRestaurantRow(closes(at), now)).toMatchObject({ status: 'fechada', label });
});

test('ignores stale, past, excessively distant or invalid-zone projections', () => {
  for (const sample of [
    closes('2026-12-05T14:00:00Z', now),
    closes('2026-12-05T01:59:00Z'),
    closes('2026-12-12T00:00:00Z'),
    closes('2026-12-05T14:00:00Z', now + 3600_000, 'Unknown/Zone'),
  ]) expect(getHomeRestaurantRow(sample, now).label).toBe('Fechado');
});

test('operational pause overrides open hours and reopening; catalog-only ignores all commercial details', () => {
  const paused = { ...store, marketplace: { ...closes('2026-12-05T14:00:00Z').marketplace, onlineOrdersPaused: true, deliveryFeeCents: 0 } };
  expect(getHomeRestaurantRow(paused, now)).toMatchObject({
    availability: 'indisponivel', status: 'fechada', estimate: null, feeCents: null,
    delivery: true, pickup: true, dineIn: true,
  });
  expect(getHomeRestaurantRow({ ...paused, isPartner: false }, now)).toMatchObject({
    availability: 'guia', delivery: false, pickup: false, dineIn: false,
  });
  expect(getHomeRestaurantRow({ ...store, modalities: ['Salão'], verifiedRating: 5.5 }, now)).toMatchObject({
    availability: 'pedidos', delivery: false, pickup: false, dineIn: true, hasRating: false,
  });
});

test('pedido mínimo só aparece na linha operacional quando informado, válido e a casa aceita entrega/retirada', () => {
  expect(getHomeRestaurantRow(store).minimumCents).toBeNull();
  const withMinimum = { ...store, marketplace: { commercialInfo: { minimumOrderCents: 2500 } } };
  expect(getHomeRestaurantRow(withMinimum).minimumCents).toBe(2500);
  expect(getHomeRestaurantRow({...withMinimum,marketplace:{commercialInfo:{minimumOrderCents:0}}}).minimumCents).toBe(0);
  for(const minimumOrderCents of [-1,1.5,NaN,Infinity]) {
    expect(getHomeRestaurantRow({...store,marketplace:{commercialInfo:{minimumOrderCents}}}).minimumCents).toBeNull();
  }
  expect(getHomeRestaurantRow({...withMinimum,isOpen:false}).minimumCents).toBeNull();
  expect(getHomeRestaurantRow({...withMinimum,isPartner:false}).minimumCents).toBeNull();
  expect(getHomeRestaurantRow({...withMinimum,marketplace:{...withMinimum.marketplace,onlineOrdersPaused:true}}).minimumCents).toBeNull();
  expect(getHomeRestaurantRow({...withMinimum,modalities:['Salão']}).minimumCents).toBeNull();
});
