import type { PrototypeRestaurant } from './index';

export type DiscoveryCreator = { name: string; bio: string };
export const DISCOVERY_CREATORS: Record<string, DiscoveryCreator> = {
  cozinha: { name: 'Cozinha ilustrada', bio: 'Cortes, camadas e a pequena coreografia de um prato em montagem.' },
  mercado: { name: 'Da feira à mesa', bio: 'Um caderno de cores e ingredientes do Vale do Jaguaribe.' },
};

export type DiscoveryReel = {
  id: string;
  restaurantId: string;
  itemId: string;
  title: string;
  caption: string;
  creatorId: string;
  poster: string;
  video: string;
};

// Owned, synthetic motion studies only. No remote or user-supplied media.
export const DISCOVERY_REELS: DiscoveryReel[] = [
  {
    id: 'brasa', creatorId: 'cozinha', restaurantId: 'rest-01', itemId: 'item-01',
    title: 'Duplo na chapa', caption: 'Dois discos, queijo derretido e cebola caramelizada entre fatias de brioche.',
  },
  {
    id: 'raiz', creatorId: 'mercado', restaurantId: 'rest-02', itemId: 'item-03',
    title: 'Cores do almoço', caption: 'Um giro pelo prato de frango grelhado com arroz, feijão verde e salada.',
  },
  {
    id: 'lima', creatorId: 'mercado', restaurantId: 'rest-01', itemId: 'item-04',
    title: 'Gelo, limão e hortelã', caption: 'Da casca ao copo. Uma rodela de limão mergulha na limonada.',
  },
].map(reel => ({
  ...reel, poster: '/renaissance/media/' + reel.id + '.jpg', video: '/renaissance/media/' + reel.id + '.mp4',
}));

export function discoveryFeed(catalog: readonly PrototypeRestaurant[], city: string, blocked: readonly string[]) {
  return DISCOVERY_REELS.filter(reel => !blocked.includes(reel.creatorId)
    && catalog.some(s => s.id === reel.restaurantId && s.menu.some(d => d.id === reel.itemId)))
    .sort((a,b) => Number(catalog.some(s => s.city === city && s.id === b.restaurantId))
      - Number(catalog.some(s => s.city === city && s.id === a.restaurantId)));
}

// A planar projection of the synthetic coordinates at city scale.
// Avoid inventing a routable street map or requesting the user's position.
export function discoveryMap(stores: readonly PrototypeRestaurant[]) {
  const points = stores.flatMap(store => {
    const pt = store.marketplace?.location;
    return pt && Number.isFinite(pt.latitude) && Math.abs(pt.latitude) <= 90
      && Number.isFinite(pt.longitude) && Math.abs(pt.longitude) <= 180
      ? [{ id: store.id, ...pt }] : [];
  });
  if (!points.length) return [];
  const lats = points.map(p => p.latitude);
  const lons = points.map(p => p.longitude);
  const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const centerLon = (Math.min(...lons) + Math.max(...lons)) / 2;
  const cos = Math.cos(centerLat * Math.PI / 180);
  const span = Math.max((Math.max(...lons) - Math.min(...lons)) * cos, Math.max(...lats) - Math.min(...lats), .004);
  return points.map(p => ({
    ...p, x: 50 + (p.longitude - centerLon) * cos * 64 / span, y: 50 - (p.latitude - centerLat) * 64 / span,
  }));
}
