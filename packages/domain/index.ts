export interface DishOption {
  id: string;
  label: string;
  priceDeltaCents: number;
}

export interface PrototypeMenuItem {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  clubPriceCents?: number;
  category: string;
  imageUrl?: string;
  prepMinutes: number;
  available?: boolean;
  requiresConfiguration?: boolean;
  ingredients?: string[];
  sizes?: DishOption[];
  addons?: DishOption[];
}

export interface PrototypeRestaurant {
  id: string;
  slug: string;
  name: string;
  city: string;
  neighborhood: string;
  category: string;
  priceTier: '$' | '$$' | '$$$';
  isPartner: boolean;
  usesKomaPdv: boolean;
  isOpen: boolean;
  hoursLabel: string;
  modalities: ('Delivery' | 'Retirada' | 'Salão')[];
  verifiedRating: number | null;
  verifiedCount: number;
  heroImageUrl: string;
  clubOfferLabel?: string;
  menu: PrototypeMenuItem[];
}

export const CATEGORIES = [
  { id: 'Todas', label: 'Todas' },
  { id: 'Hamburgueria', label: 'Burgers' },
  { id: 'Marmitaria', label: 'Marmitas' },
  { id: 'Regional', label: 'Regional' },
  { id: 'Cafeteria', label: 'Cafés' },
] as const;

export const SYNTHETIC_RESTAURANTS: PrototypeRestaurant[] = [
  {
    id: 'rest-01',
    slug: 'brasa-do-vale',
    name: 'Brasa do Vale Burger',
    city: 'Limoeiro do Norte',
    neighborhood: 'Centro',
    category: 'Hamburgueria',
    priceTier: '$$',
    isPartner: true,
    usesKomaPdv: true,
    isOpen: true,
    hoursLabel: 'Aberto até 23h00',
    modalities: ['Delivery', 'Retirada', 'Salão'],
    verifiedRating: 4.9,
    verifiedCount: 42,
    heroImageUrl: '/images/burger-hero.jpg',
    clubOfferLabel: '20% OFF no Smash Duplo (KÔMA Clube)',
    menu: [
      {
        id: 'item-01',
        name: 'Smash Duplo da Casa',
        description: 'Dois blends bovinos 90g na chapa, queijo prato derretido, cebola caramelizada e molho da casa no pão brioche.',
        priceCents: 3000,
        clubPriceCents: 2400,
        category: 'Burgers',
        imageUrl: '/images/smash-duplo.jpg',
        prepMinutes: 22,
        available: true,
        requiresConfiguration: true,
        ingredients: ['Pão brioche', '2x Blend bovino 90g', 'Queijo prato', 'Cebola caramelizada', 'Molho da casa'],
        sizes: [
          { id: 'sz-simples', label: 'Duplo 180g (Padrão)', priceDeltaCents: 0 },
          { id: 'sz-triplo', label: 'Triplo 270g', priceDeltaCents: 800 },
        ],
        addons: [
          { id: 'ad-bacon', label: 'Bacon crocante', priceDeltaCents: 500 },
          { id: 'ad-cheddar', label: 'Cheddar extra', priceDeltaCents: 400 },
        ],
      },
      {
        id: 'item-02',
        name: 'Fritas Rústicas com Páprica',
        description: 'Porção individual crocante temperada com páprica defumada e alecrim.',
        priceCents: 1600,
        category: 'Acompanhamentos',
        imageUrl: '/images/porcao-fritas.jpg',
        prepMinutes: 15,
        available: true,
        requiresConfiguration: false,
        ingredients: ['Batata rústica', 'Páprica defumada', 'Alecrim', 'Sal marinho'],
        sizes: [
          { id: 'sz-ind', label: 'Individual', priceDeltaCents: 0 },
          { id: 'sz-comp', label: 'Para dividir', priceDeltaCents: 900 },
        ],
      },
      {
        id: 'item-04',
        name: 'Limonada com Hortelã',
        description: 'Suco natural de limão-taiti batido na hora com folhas de hortelã fresca (400 ml).',
        priceCents: 950,
        category: 'Bebidas',
        imageUrl: '/images/drink-combo.jpg',
        prepMinutes: 5,
        available: true,
        requiresConfiguration: false,
        ingredients: ['Limão-taiti', 'Hortelã fresca', 'Água filtrada', 'Gelo'],
      },
    ],
  },
  {
    id: 'rest-02',
    slug: 'marmitaria-raiz',
    name: 'Marmitaria Raiz',
    city: 'Limoeiro do Norte',
    neighborhood: 'Populares',
    category: 'Marmitaria',
    priceTier: '$',
    isPartner: true,
    usesKomaPdv: false,
    isOpen: true,
    hoursLabel: 'Almoço até 14h30',
    modalities: ['Delivery', 'Retirada'],
    verifiedRating: 4.8,
    verifiedCount: 29,
    heroImageUrl: '/images/drink-combo.jpg',
    clubOfferLabel: '15% OFF na Marmita M (KÔMA Clube)',
    menu: [
      {
        id: 'item-03',
        name: 'Marmita M Frango Grelhado',
        description: 'Arroz branco ou baião, feijão verde, macaxeira cozida e salada fresca do dia.',
        priceCents: 2200,
        clubPriceCents: 1870,
        category: 'Marmitas',
        imageUrl: '/images/drink-combo.jpg',
        prepMinutes: 20,
        sizes: [
          { id: 'sz-m', label: 'Tamanho M', priceDeltaCents: 0 },
          { id: 'sz-g', label: 'Tamanho G', priceDeltaCents: 500 },
        ],
        addons: [
          { id: 'ad-ovo', label: 'Ovo caipira', priceDeltaCents: 300 },
        ],
      },
    ],
  },
  {
    id: 'rest-03',
    slug: 'cantina-do-sertao',
    name: 'Cantina do Sertão',
    city: 'Russas',
    neighborhood: 'Centro',
    category: 'Regional',
    priceTier: '$$',
    isPartner: false,
    usesKomaPdv: false,
    isOpen: true,
    hoursLabel: '11h00 às 22h00',
    modalities: ['Salão'],
    verifiedRating: null,
    verifiedCount: 0,
    heroImageUrl: '/images/porcao-fritas.jpg',
    menu: [],
  },
];

export const KOMA_CLUBE_PLANS = {
  monthlyCents: 1990,
  annualCents: 18990,
  discountNote: 'Benefícios financiados pelos restaurantes parceiros',
} as const;
