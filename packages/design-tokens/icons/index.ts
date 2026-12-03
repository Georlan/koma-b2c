import { KOMA_PIXEL_MASKS } from './pixel';

type Glyph = {
  outline: string;
  pixels?: string;
  cut?: string;
  shade?: string;
};

// Traços de 24 px. Chanfros e meias-luas vêm dos recortes de toldos e pratos.
export const KOMA_ICONS = {
  home: {
    outline: 'M3 10l9-6 9 6M5 12v8h14v-8M9 20v-4a3 3 0 016 0v4',
    cut: 'M3 10h18l-3 3h-3l-3-2-3 2H6Z',
  },
  explore: {
    outline: 'M4 11a8.5 8.5 0 0116-2m0 4a8.5 8.5 0 01-16 2M8 17l2-7 6-3-2 7Z',
    cut: 'M8 17l2-7 4 4Z',
  },
  journal: {
    outline: 'M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v13M6 9l3 1m6 0 3-1',
    cut: 'M15 4.7v9.1l1.5-1L18 14V4.1Z',
  },
  orders: {
    outline: 'M5 3.5h14v17L15.5 19 12 20.5 8.5 19 5 20.5ZM9 9h6m-6 4h6',
    cut: 'M5 3.5h14V7H5Z',
  },
  profile: {
    outline: 'M4 20v-1a8 8 0 0116 0v1ZM8 8a4 4 0 118 0 4 4 0 01-8 0Z',
    cut: 'M9 6.3a3.8 3.8 0 016.9 0H9Z',
  },
  restaurant: {
    outline: 'M3 9l2-5h14l2 5v2l-3 1-3-1-3 1-3-1-3 1-3-1ZM5 13v7h14v-7m-9 7v-5h4v5',
    cut: 'M8 4h3l-1 5H7Zm6 0h3l2 5h-3Z',
  },
  burger: {
    outline: 'M3 11c0-4 4-7 9-7s9 3 9 7H3Zm0 3h4l2 1.5 3-1.5h9M4 17h16v1a2 2 0 01-2 2H6a2 2 0 01-2-2Z',
    cut: 'M8.2 7.2l1.4-.6.7 1.3-1.4.7Zm4-1h1.6v1.5h-1.6Zm3.1 2.2 1.2-1 1 1.2-1.2 1Z',
    shade: 'M4 10c0-3.4 4-6 8-6s8 2.6 8 6Z',
  },
  pizza: {
    outline: 'M3.2 7c4.9-4.9 12.7-4.9 17.6 0L12 21 3.2 7Zm1.5 2.4a11.5 11.5 0 0114.6 0',
    cut: 'M7 11.5a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0Zm5.5 3.3a1.4 1.4 0 112.8 0 1.4 1.4 0 01-2.8 0Z',
    shade: 'M3.2 7c4.9-4.9 12.7-4.9 17.6 0l-1.5 2.4a11.5 11.5 0 00-14.6 0Z',
  },
  marmita: {
    outline: 'M3 10l3-3h12l3 3v6l-3 3H6l-3-3ZM3 11h18m-14 4h10M8 5c0-1 1-1.6 1-2.5m5 2.5c0-1 1-1.6 1-2.5',
    shade: 'M3 11h18v5l-3 3H6l-3-3Z',
  },
  regional: {
    outline: 'M3 12h18M5 12v2a5 5 0 005 5h4a5 5 0 005-5v-2M4 12c1-3 4-4.5 8-4.5s7 1.5 8 4.5m-9-5V5h2',
    cut: 'M9 21h6v1H9Zm11-9h2l-1 2h-1ZM2 12h2v2H3Z',
    shade: 'M5 12h14v2a5 5 0 01-5 5h-4a5 5 0 01-5-5Z',
  },
  dessert: {
    outline: 'M4 11l11-6 5 6v7H4Zm0 3.5h16m-8-9.2a2 2 0 013 0m-1.7-1.6L15 2',
    shade: 'M4 11h16v3.5H4Z',
  },
  coffee: {
    outline: 'M4 8h12v5a6 6 0 01-12 0Zm12 1h2a2.5 2.5 0 010 5h-2M3 21h17M8 5l1-2m3 2 1-2',
    shade: 'M4 10h12v3a6 6 0 01-12 0Z',
  },
  drink: {
    outline: 'M5 8h14l-2 12H7L5 8Zm8 0 2-4h4M6 12h12',
    cut: 'M8.5 14h2l1 1.5-2 .7Zm4.5 2.4 2-.5.4 1.8-1.9.4Z',
    shade: 'M6 12h12l-1 8H7Z',
  },
  sides: {
    outline: 'M5 10h3l2 2h4l2-2h3l-2 10H7L5 10ZM7 10V5h3v5m2 1V3h3v7m2 0V5h2v5',
    shade: 'M5 10h3l2 2h4l2-2h3l-2 10H7Z',
  },
  notifications: {
    outline: 'M12 3.5c3 0 5 2.3 5 5.6v3.2l2 3.1V17H5v-1.6l2-3.1V9.1c0-3.3 2-5.6 5-5.6ZM10 20l2 1 2-1M12 3.5V2',
    cut: 'M8 13h8l1 2H7Z',
  },
  bag: {
    outline: 'M5 8h14l2 12H3L5 8Zm4 2V7a3 3 0 116 0v3',
    cut: 'M10 14h4l-1.2 1.3h-1.6Z',
  },
  checked: {
    outline: 'M8 5h8l4 4v7l-4 4H8l-4-4V9ZM8.5 12.5l2.5 2.4 4.8-5',
    shade: 'M8 5h8l4 4v7l-4 4H8l-4-4V9Z',
  },
  verified: {
    outline: 'M12 2.8l3 2.2 3.7.4.7 3.7 2 2.9-2 2.9-.7 3.7-3.7.4-3 2.2-3-2.2-3.7-.4-.7-3.7-2-2.9 2-2.9.7-3.7L9 5ZM8.8 12l2.1 2.1 4.3-4.3',
    shade: 'M12 2.8l3 2.2 3.7.4.7 3.7 2 2.9-2 2.9-.7 3.7-3.7.4-3 2.2-3-2.2-3.7-.4-.7-3.7-2-2.9 2-2.9.7-3.7L9 5Z',
  },
  qr: {
    outline: 'M8 3H4a1 1 0 00-1 1v4m13-5h4a1 1 0 011 1v4m0 8v4a1 1 0 01-1 1h-4m-8 0H4a1 1 0 01-1-1v-4M3 12h18',
    cut: 'M7 7h3v3H7Zm7 0h3v3h-3ZM7 14h3v3H7Zm7 0h2v2h2v2h-4Z',
  },
  club: {
    outline: 'M4 6l8-3 8 3v9c0 2-3 5-8 6-5-1-8-4-8-6ZM8 12l4-3 4 3m-8 3h8',
    cut: 'M10.5 7l1.5-1.5L13.5 7 12 8.5Z',
    shade: 'M4 6l8-3 8 3v9c0 2-3 5-8 6-5-1-8-4-8-6Z',
  },
  'empty-bag': {
    outline: 'M7 9h10l2 11H5L7 9Zm3 0V7a2 2 0 114 0v2M2 7l2 1m16 0 2-1M10 15c1 1 3 1 4 0',
    shade: 'M7 9h10l2 11H5Z',
  },
  'empty-journal': {
    outline: 'M12 8c-2.5-1.6-5-1.9-8-1v11c3-.9 5.5-.6 8 1 2.5-1.6 5-1.9 8-1V7c-3-.9-5.5-.6-8 1v11M9 4l1 1m5-2-1 2',
    shade: 'M12 8c-2.5-1.6-5-1.9-8-1v11c3-.9 5.5-.6 8 1 2.5-1.6 5-1.9 8-1V7c-3-.9-5.5-.6-8 1Z',
  },
  'empty-search': {
    outline: 'M5 13a5.5 5.5 0 1111 0 5.5 5.5 0 01-11 0Zm9.5 4L19 21m-1-16 1-2m1 5 2-1',
    shade: 'M5 13a5.5 5.5 0 1111 0 5.5 5.5 0 01-11 0Z',
  },
  search: { outline: 'M4 10a6 6 0 1112 0 6 6 0 01-12 0Zm10.5 4.5L20 20' },
  pin: {
    outline: 'M12 21s-7-6.3-7-11a7 7 0 0114 0c0 4.7-7 11-7 11Z',
    cut: 'M12 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5Z',
  },
  star: {
    outline: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8Z',
    shade: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.2 5.9-.8Z',
  },
  bookmark: { outline: 'M6 4h12v16l-6-3.5L6 20Zm3 4h6' },
  clock: {
    outline: 'M4 12a8 8 0 1116 0 8 8 0 01-16 0ZM12 8v4l2 1.5',
    cut: 'M10 2h4v2h-4Z',
  },
  plus: { outline: 'M6 12h12m-6-6v12' },
  minus: { outline: 'M6 12h12' },
  close: { outline: 'M7 7l10 10M17 7 7 17' },
  chevron: { outline: 'M7 10l5 5 5-5' },
  arrow: { outline: 'M4 12h15m-5-5 5 5-5 5' },
  back: { outline: 'M20 12H5m5 5-5-5 5-5' },
  theme: {
    outline: 'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.5 1.5m9.8 9.8 1.5 1.5m0-12.8-1.5 1.5m-9.8 9.8-1.5 1.5M7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0Z',
    shade: 'M12 7.5a4.5 4.5 0 000 9Z',
  },
  heart: { outline: 'M12 20l-7-7a4.7 4.7 0 017-6 4.7 4.7 0 017 6Z' },
  reset: { outline: 'M4 10a8 8 0 111 7M4 4v6h6' },
} satisfies Record<string, Glyph>;

export type KomaIconName = keyof typeof KOMA_ICONS;

const CATEGORY_ICONS: Readonly<Record<string, KomaIconName>> = {
  Acompanhamentos: 'sides',
  Bebidas: 'drink',
  Burgers: 'burger',
  Cafeteria: 'coffee',
  Cafés: 'coffee',
  Doceria: 'dessert',
  Hamburgueria: 'burger',
  Marmitaria: 'marmita',
  Marmitas: 'marmita',
  Padaria: 'coffee',
  Pizza: 'pizza',
  Pizzaria: 'pizza',
  Pizzas: 'pizza',
  Regional: 'regional',
  Sobremesas: 'dessert',
};

export function komaCategoryIcon(category: string): KomaIconName {
  return Object.hasOwn(CATEGORY_ICONS, category) ? CATEGORY_ICONS[category] : 'restaurant';
}

export function komaGlyph(name: KomaIconName): Glyph {
  const pixels = KOMA_PIXEL_MASKS[name];
  return pixels ? { outline: '', pixels } : KOMA_ICONS[name];
}
