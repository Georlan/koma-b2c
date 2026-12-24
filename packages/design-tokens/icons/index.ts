type Glyph = {
  outline: string;
  cut?: string;
  shade?: string;
};

// Desenhos vetoriais de 24 px, definidos por símbolo. Contornos arredondados e sem grade pixel.
export const KOMA_ICONS = {
  'club-pass': { outline: 'M3.4 6.4h15.7a1.5 1.5 0 0 1 1.5 1.5v2.2a1.9 1.9 0 0 0 0 3.8v2.2a1.5 1.5 0 0 1-1.5 1.5H3.4v-3.7a1.9 1.9 0 0 0 0-3.8V6.4Zm11.1.3v1.4m0 2.2v1.4m0 2.2v1.4m0 1.7v.5M6.7 12.5h5m-4.2 0a1.7 1.7 0 1 1 3.4 0m-1.7-2v-.7' },
  home: { outline: 'M3.5 10.5 10.7 4.7a2.1 2.1 0 0 1 2.6 0l7.2 5.8M5.5 10.8v7.4a1.8 1.8 0 0 0 1.8 1.8h9.4a1.8 1.8 0 0 0 1.8-1.8v-7.4M10 20v-4a2 2 0 0 1 4 0v4' },
  explore: { outline: 'M3.5 7a1.3 1.3 0 0 1 .9-1.2l4.3-1.5 6.5 2.3 3.9-1.4a1 1 0 0 1 1.4 1v11.2a1.4 1.4 0 0 1-.9 1.3l-4.4 1.6-6.5-2.3-3.9 1.4a1 1 0 0 1-1.3-1V7Zm5.2-2.7V18m6.5-11.4v4.2m0 5.5v4M11 14.2c1.4-1.8 3.1-2.8 5.8-2.5' },
  journal: { outline: 'M7 3.8h8.4a2.1 2.1 0 0 1 2.1 2.1v12.6A1.8 1.8 0 0 1 15.7 20H7a2 2 0 0 1-2-2V5.8a2 2 0 0 1 2-2Zm-2 12h12.5M8 7.8h6m-6 3.6h3' },
  payment: { outline: 'M4.5 5.5h15A2 2 0 0 1 21.5 7.5v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM2.5 10.5h19M6 15.1h4.5' },
  orders: { outline: 'M5.4 5.7a2 2 0 0 1 2-2h9.2a2 2 0 0 1 2 2v13.8a.5.5 0 0 1-.8.4l-2.7-1.5-3.1 1.7-3.1-1.7-2.7 1.5a.5.5 0 0 1-.8-.4V5.7ZM9 8.8h6m-6 4h4.2' },
  profile: { outline: 'M16 8.2a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm-11.5 11c0-3.2 3.4-5 7.5-5s7.5 1.8 7.5 5c0 .5-.4.8-.9.8H5.4c-.5 0-.9-.3-.9-.8Z' },
  restaurant: { outline: 'M3.5 9.7 5.3 5a1.5 1.5 0 0 1 1.4-.9h10.6a1.5 1.5 0 0 1 1.4.9l1.8 4.7v.9a2.8 2.8 0 0 1-5.6 0 2.9 2.9 0 0 1-5.8 0 2.8 2.8 0 0 1-5.6 0v-.9Zm0 0h17M5.5 13.8v4.6a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-4.6M10 19.9v-4h4v4' },
  acai: { outline: 'M4 12h16c-.5 4.5-3.1 7-8 7s-7.5-2.5-8-7Zm2.1-2.2c.4-1.6 2-2.1 3.1-1.4.5-2.4 4.1-2.4 4.7-.2 1.6-.9 3.4-.3 4 1.6M16 7l2.8-3M10 10.1h.05m3.5 0h.05' },
  sushi: { outline: 'M4 9.6C4 7.6 7.6 6 12 6s8 1.6 8 3.6v5c0 2-3.6 3.5-8 3.5s-8-1.5-8-3.5v-5Zm0 .05c0 1.9 3.6 3.5 8 3.5s8-1.6 8-3.5m-5.5 0c0 .7-1.1 1.3-2.5 1.3s-2.5-.6-2.5-1.3 1.1-1.3 2.5-1.3 2.5.6 2.5 1.3ZM7 14.2v2m10-2v2' },
  bread: { outline: 'M3.8 14.4c-1.4-1.8-.8-4.3 1.3-5.7l5.7-3.2c2.2-1.3 4.7-.7 6.3 1.1l2.7 3.3c1.5 1.9.9 4.3-1.2 5.6l-5.7 3.4c-2.1 1.2-4.5.6-6-1.1l-3.1-3.4ZM8.1 10.3l3 3m.1-5 3 3m.2-5 3 3' },
  burger: { outline: 'M4.1 10.4C4.7 6.9 7.8 4.6 12 4.6s7.3 2.3 7.9 5.8a.7.7 0 0 1-.7.8H4.8a.7.7 0 0 1-.7-.8Zm-.4 3.5c2.6-1.5 4.8 1.5 7.1 0s4.3-1.1 6 0c1.2.8 2.4.4 3.5-.2m-15.8 3H19.5c-.2 1.7-1.4 2.7-3.3 2.7H7.8c-1.9 0-3.1-1-3.3-2.7ZM10 8l.2-.2m4 .1.2.2' },
  pizza: { outline: 'M3.7 7.3a13.3 13.3 0 0 1 16.6 0L12.8 20a.9.9 0 0 1-1.6 0L3.7 7.3Zm1.7 2.9a10.7 10.7 0 0 1 13.2 0M9 12.2h.1m5.1 1.2h.1m-2.4 3.2h.1' },
  marmita: { outline: 'M4 10.2h16v5.5a3.4 3.4 0 0 1-3.4 3.4H7.4A3.4 3.4 0 0 1 4 15.7v-5.5Zm-1 0h18M5 9.9l1.6-2.5c.4-.6 1-.9 1.7-.9h7.4c.7 0 1.3.3 1.7.9L19 9.9M9 14.2h6m-5-7.7v-2h4v2' },
  regional: { outline: 'M3 13h18M4.4 13a7.6 7.6 0 0 1 15.2 0M10.6 5.5h2.8M4.5 16.2h15l-2.8 2.7a2 2 0 0 1-1.4.5H8.7a2 2 0 0 1-1.4-.5l-2.8-2.7Z' },
  dessert: { outline: 'M4.5 11.3 15.2 5l4.3 5.5v7.1a1.7 1.7 0 0 1-1.7 1.7H6.2a1.7 1.7 0 0 1-1.7-1.7v-6.3Zm0 .2h15m-15 3.7h15M15.2 5l.8-1.2' },
  coffee: { outline: 'M4.5 8h11.8v5.2a5.9 5.9 0 0 1-11.8 0V8Zm11.8 1.6h2a2.1 2.1 0 0 1 0 4.2h-2M3.6 21h16M8 5.5c-1-1 .9-1.8.2-2.8m4 2.8c-1-1 .9-1.8.2-2.8' },
  drink: { outline: 'M5.5 8.5h13l-1.7 10.1a2 2 0 0 1-2 1.6H9.2a2 2 0 0 1-2-1.6L5.5 8.5Zm1 4h11m-5-4 1.9-4.3a1.6 1.6 0 0 1 1.5-.9h3' },
  sides: { outline: 'M5 10.5c2.5 0 3.1 2.3 7 2.3s4.5-2.3 7-2.3l-1.5 7.6a1.8 1.8 0 0 1-1.8 1.4H8.3a1.8 1.8 0 0 1-1.8-1.4L5 10.5Zm2.1.4L6.5 5h3.3l.5 6.7m.5-.4.5-7.8h3v8m.6-.2.9-5.7h3l-1 5.3' },
  notifications: {
    outline: 'M12 3.5c3 0 5 2.3 5 5.6v3.2l2 3.1V17H5v-1.6l2-3.1V9.1c0-3.3 2-5.6 5-5.6ZM10 20l2 1 2-1M12 3.5V2',
    cut: 'M8 13h8l1 2H7Z',
  },
  bag: { outline: 'M5.6 8.2h12.8a1.3 1.3 0 0 1 1.3 1.2l.9 8.7a1.8 1.8 0 0 1-1.8 2H5.2a1.8 1.8 0 0 1-1.8-2l.9-8.7a1.3 1.3 0 0 1 1.3-1.2Zm3.3 2V7a3.1 3.1 0 0 1 6.2 0v3.2' },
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
  club: { outline: 'M12 3.7 19.1 7a1.3 1.3 0 0 1 .8 1.2v5.2c0 3.4-3.5 6.3-7.9 7.1-4.4-.8-7.9-3.7-7.9-7.1V8.2A1.3 1.3 0 0 1 4.9 7L12 3.7Zm-3 8.8 2 2 4-4' },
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
  offer: { outline: 'M3 10l8-7h8l2 8-8 10a2 2 0 0 1-3 0l-7-8a2 2 0 0 1 0-3Zm12-3h1' },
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
  return KOMA_ICONS[name];
}
