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
