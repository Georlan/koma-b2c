import type { PrototypeRestaurant } from './index';

// Bundled marketing examples for QA. Promotion and seasonal slots are not
// inferred from catalog filters, search text, user history or ordering status.
const bundledCampaigns = [
  { storeId: 'rest-01', art: 'brasa', lines: ['Brasa do', 'Vale Burger'] },
  { storeId: 'rest-02', art: 'raiz', lines: ['Marmitaria', 'Raiz'] },
] as const;

export function renaissanceHomeCampaigns(catalog: readonly PrototypeRestaurant[], city: string) {
  return bundledCampaigns.flatMap(({ storeId, art, lines }) => {
    const store = catalog.find(candidate => candidate.id === storeId && candidate.isPartner &&
      (candidate.city === city || city === 'Todas' || city === 'Todas as cidades'));
    return store ? [{ store, art, lines }] : [];
  });
}

export type RestaurantCampaign = ReturnType<typeof renaissanceHomeCampaigns>[number];

/** Art flattened by marketing. No live HTML, remote tracking pixels or arbitrary navigation. */
export type HomeBannerArt = { image: string; alt: string; link: string };

export function homeBannerDestination(link: string): { to: 'guide' | 'club' } | { to: 'store'; id: string } | null {
  if (link === '#guide') return { to: 'guide' };
  if (link === '#club') return { to: 'club' };
  const store = /^#store\/([a-zA-Z0-9_-]{1,80})$/.exec(link);
  return store ? { to: 'store', id: store[1] } : null;
}

export function validHomeBannerArt(art: HomeBannerArt, stores: readonly PrototypeRestaurant[], city: string) {
  const target = homeBannerDestination(art.link);
  return /^\/images\/[a-z0-9_-]+\.(?:webp|jpe?g|png)$/.test(art.image) &&
    art.alt.trim().length > 0 && art.alt.length <= 240 && !/[\r\n\u0000-\u001f]/.test(art.alt) && target !== null &&
    (target.to !== 'store' || stores.some(store => store.id === target.id && store.isPartner &&
      (store.city === city || city === 'Todas' || city === 'Todas as cidades')));
}

export type HomeBannerSlide = { key: string; editorial: RestaurantCampaign } | { key: string; artwork: HomeBannerArt };

export function homeBannerSlides(
  campaigns: readonly RestaurantCampaign[], art: readonly HomeBannerArt[], stores: readonly PrototypeRestaurant[], city: string,
): HomeBannerSlide[] {
  const keys = new Set<string>();
  const whiteLabel = art.filter(item => {
    if (!validHomeBannerArt(item, stores, city) || keys.has(item.image)) return false;
    keys.add(item.image);
    return true;
  }).slice(0, 4);
  // Campaign assets replace the editorial rail when configured, not the restaurant list.
  return whiteLabel.length ? whiteLabel.map(artwork => ({ key: artwork.image, artwork }))
    : campaigns.map(editorial => ({ key: editorial.store.id, editorial }));
}

// Configure approved promotional, marketing or seasonal pieces here. Keep empty until approved.
// Register each local image with a static require in the Expo carousel's fullArtSources.
export const RENAISSANCE_HOME_BANNER_ART: readonly HomeBannerArt[] = [];
