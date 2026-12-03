export interface PrototypeMenuItem {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  clubPriceCents?: number;
  category: string;
  imageUrl?: string;
}

export interface PrototypeRestaurant {
  id: string;
  slug: string;
  name: string;
  city: string;
  category: string;
  priceTier: '$' | '$$' | '$$$';
  isPartner: boolean;
  usesKomaPdv: boolean;
  isOpen: boolean;
  verifiedRating: number | null;
  verifiedCount: number;
  heroImageUrl: string;
  clubOfferLabel?: string;
  menu: PrototypeMenuItem[];
}

export const SYNTHETIC_RESTAURANTS: PrototypeRestaurant[] = [
  {
    id: 'rest-01',
    slug: 'brasa-do-vale',
    name: 'Brasa do Vale Burger',
    city: 'Limoeiro do Norte',
    category: 'Hamburgueria',
    priceTier: '$$',
    isPartner: true,
    usesKomaPdv: true,
    isOpen: true,
    verifiedRating: 4.9,
    verifiedCount: 42,
    heroImageUrl: '/images/burger-hero.jpg',
    clubOfferLabel: '20% OFF no Smash Duplo (KÔMA Clube)',
    menu: [
      {
        id: 'item-01',
        name: 'Smash Duplo da Casa',
        description: 'Dois blends 90g, queijo prato, cebola caramelizada e molho da casa.',
        priceCents: 3000,
        clubPriceCents: 2400,
        category: 'Burgers',
        imageUrl: '/images/smash-duplo.jpg',
      },
      {
        id: 'item-02',
        name: 'Fritas Rústicas com Páprica',
        description: 'Porção individual crocante.',
        priceCents: 1600,
        category: 'Acompanhamentos',
        imageUrl: '/images/porcao-fritas.jpg',
      },
    ],
  },
  {
    id: 'rest-02',
    slug: 'marmitaria-raiz',
    name: 'Marmitaria Raiz',
    city: 'Limoeiro do Norte',
    category: 'Marmitaria',
    priceTier: '$',
    isPartner: true,
    usesKomaPdv: false,
    isOpen: true,
    verifiedRating: 4.8,
    verifiedCount: 29,
    heroImageUrl: '/images/drink-combo.jpg',
    clubOfferLabel: '15% OFF na Marmita M (KÔMA Clube)',
    menu: [
      {
        id: 'item-03',
        name: 'Marmita M Frango Grelhado',
        description: 'Arroz, feijão verde, macaxeira e salada fresca.',
        priceCents: 2200,
        clubPriceCents: 1870,
        category: 'Marmitas',
        imageUrl: '/images/drink-combo.jpg',
      },
    ],
  },
  {
    id: 'rest-03',
    slug: 'cantina-do-sertao',
    name: 'Cantina do Sertão',
    city: 'Russas',
    category: 'Regional',
    priceTier: '$$',
    isPartner: false,
    usesKomaPdv: false,
    isOpen: true,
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
