import { SYNTHETIC_RESTAURANTS } from '@koma-b2c/domain';
import { DISCOVERY_CREATORS, DISCOVERY_REELS, discoveryFeed, discoveryMap } from '@koma-b2c/domain/discovery-feed';
import { EMPTY_DISCOVERY, REPORT_REASONS, readDiscovery } from '@koma-b2c/domain/discovery-state';

const stores = SYNTHETIC_RESTAURANTS.filter(s => s.city === 'Limoeiro do Norte');

it('limits discovery to editorial media linked to a known dish and a visible creator', () => {
  for (const r of DISCOVERY_REELS) {
    expect(DISCOVERY_CREATORS[r.creatorId].name).toBeTruthy();
    expect(r.video).toBe('/renaissance/media/' + r.id + '.mp4');
    expect(r.poster).toBe('/renaissance/media/' + r.id + '.jpg');
  }
  expect(discoveryFeed([], 'Russas', [])).toHaveLength(0);
  expect(discoveryFeed(stores, 'Tabuleiro do Norte', ['mercado']).map(r => r.id)).toEqual(['brasa']);
  expect(discoveryFeed(stores.map(s => ({ ...s, menu: [] })), 'Russas', [])).toHaveLength(0);
});

it('projects the synthetic locations to the correct compass directions and rejects invalid coordinates', () => {
  const [a,b] = discoveryMap(stores);
  expect(a.x).toBeGreaterThan(b.x);
  expect(a.y).toBeLessThan(b.y);
  expect(discoveryMap([stores[0]])[0]).toMatchObject({ x: 50, y: 50 });
  expect(discoveryMap([{ ...stores[0], marketplace: { location: { latitude: 91, longitude: 0 } } }])).toEqual([]);
  expect(discoveryMap([])).toEqual([]);
});

it('avoids duplicate lists and reports, invalid references, and following blocked creators', () => {
  expect(readDiscovery(null)).toEqual(EMPTY_DISCOVERY);
  const report = { reelId: 'raiz', reason: REPORT_REASONS[0] };
  const route = { id:'abc', name:'Volta', storeIds:['rest-02','rest-01'] };
  const parsed = readDiscovery({
    following: ['mercado','mercado','cozinha','unknown'], blocked: ['cozinha', 'cozinha'],
    reports: [null, report, report, { reelId: 'lima', reason: 'unknown' }],
    collections: [null, { ...route, storeIds: [...route.storeIds,'rest-01','unknown'] }, route, { id:'b', name:' ' }],
  });
  expect(parsed).toEqual({ following: ['mercado'], blocked: ['cozinha'], reports:[report], collections:[route] });
  expect(readDiscovery(parsed)).toEqual(parsed);
});
