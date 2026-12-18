import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { cityFromCompletedOrder, deliveryLocationMismatch, findDemoBrowseAddress, orderNearby, resolveBrowsePosition } from '@koma-b2c/domain/prototype-browse-location';

it('detects loaded municipalities offline and rejects coordinates outside or inaccurate', () => {
  expect(resolveBrowsePosition({ latitude: -5.1512, longitude: -38.1054, accuracy: 25 })).toMatchObject({ state: 'found', location: { city: 'Limoeiro do Norte' } });
  expect(resolveBrowsePosition({ latitude: -4.943, longitude: -37.976, accuracy: 35 })).toMatchObject({ state: 'found', location: { city: 'Russas' } });
  expect(resolveBrowsePosition({ latitude: -5.246, longitude: -38.13, accuracy: 30 })).toMatchObject({ state: 'found', location: { city: 'Tabuleiro do Norte' } });
  expect(resolveBrowsePosition({ latitude: -3.73, longitude: -38.52, accuracy: 15 })).toEqual({ state: 'outside' });
  expect(resolveBrowsePosition({ latitude: -5.1512, longitude: -38.1054, accuracy: 10_000 })).toEqual({ state: 'imprecise' });
});

it('orders by actual fixture coordinates, stable when absent, and only remembers a known order city', () => {
  const [a, b] = SYNTHETIC_RESTAURANTS;
  const missing = { ...a!, id: 'missing', marketplace: undefined };
  expect(orderNearby([missing, a!, b!], { latitude: -5.1512, longitude: -38.1054 }).stores.map(s => s.id)).toEqual(['rest-02', 'rest-01', 'missing']);
  expect(orderNearby([missing, a!, b!]).stores.map(s => s.id)).toEqual(['missing', 'rest-01', 'rest-02']);
  expect(cityFromCompletedOrder('delivery', 'Limoeiro do Norte')).toBeUndefined();
  expect(cityFromCompletedOrder('delivery', 'Limoeiro do Norte', 'Russas')).toBe('Russas');
  expect(cityFromCompletedOrder('retirada', 'Limoeiro do Norte', 'Russas')).toBe('Limoeiro do Norte');
});

it('only accepts exact known addresses, without resolving a city or wrong number', () => {
  expect(findDemoBrowseAddress('Rua exemplo 240 Russas')?.location.city).toBe('Russas');
  expect(findDemoBrowseAddress('Russas')).toBeUndefined();
  expect(findDemoBrowseAddress('Rua Exemplo, 999, Russas')).toBeUndefined();
  expect(resolveBrowsePosition({ latitude: -4.943, longitude: -37.976, accuracy: 450 })).toEqual({ state: 'imprecise' });
});

it('only claims true distance for a known delivery point; city mismatch and imprecision are distinct', () => {
  const address = { street:'Rua Exemplo', number:'120', city:'Limoeiro do Norte' } as const;
  const precise = { latitude:-5.1512, longitude:-38.1054, accuracy:25 };
  const far = {...precise, latitude:-5.1602};
  expect(deliveryLocationMismatch(precise,address)).toBeNull();
  expect(deliveryLocationMismatch(far,address)).toBe('distance');
  expect(deliveryLocationMismatch(far,{...address,number:'99'})).toBeNull();
  expect(deliveryLocationMismatch({...far,accuracy:500},address)).toBeNull();
  expect(deliveryLocationMismatch({latitude:-4.943,longitude:-37.976,accuracy:35},{...address,number:'99'})).toBe('city');
});
