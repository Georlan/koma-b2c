import { SYNTHETIC_RESTAURANTS, type PrototypeRestaurant } from './index';
import type { JournalEntry } from './prototype-journal';

// QA editorial directory only. No menu, commercial plan, geocoding or inferred opening.
const guide = [
  ['aloa', 'Café Aloa', 'Cafeteria', 'Centro'],
  ['mandacaru', 'Casa Mandacaru', 'Regional', 'Cidade Alta'],
  ['tabuleiro', 'Doce Tabuleiro', 'Doceria', 'Populares'],
  ['forno', 'Forno de Barro', 'Padaria', 'Centro'],
  ['luar', 'Luar Pizzaria', 'Pizzaria', 'Cidade Alta'],
];

export const RENAISSANCE_CATALOG: PrototypeRestaurant[] = [
  ...SYNTHETIC_RESTAURANTS.filter(store => store.id !== 'rest-06'),
  ...guide.map(([slug, name, category, neighborhood]): PrototypeRestaurant => ({
    id: 'guia-' + slug, slug, name, category, neighborhood, city: 'Limoeiro do Norte',
    isPartner: false, usesKomaPdv: false, isOpen: false, hoursLabel: '', modalities: [],
    priceTier: '$', verifiedRating: null, verifiedCount: 0, heroImageUrl: '', menu: [],
  })),
];

export function guideStore(id: string) {
  return RENAISSANCE_CATALOG.find(store => store.id === id);
}

export function visitName(entry: JournalEntry) {
  return guideStore(entry.restaurantId)?.name ?? entry.restaurantName ?? 'Restaurante';
}
