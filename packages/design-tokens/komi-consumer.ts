import { KOMA_TOKENS } from './index';

export const KOMI_TOKENS = {
  ...KOMA_TOKENS,
  brand: '#fa6e19',
  light: {
    page: '#faf9f6', canvas: '#efeee9', panel: '#fffefc', card: '#fffefc',
    raised: '#f0efeb', input: '#fffefc',
    textPrimary: '#232426', textSecondary: '#414446', textMuted: '#565b5c', border: '#dedbd3',
    actionBg: '#ae400c', actionText: '#fffefc', accentText: '#9e3709', accentSoft: '#fff1e5',
    warmAccent: '#9a4807', warmSoft: '#f8e7cc', available: '#315575', orderOpen: '#176044', orderClosed: '#982f35', orderPaused: '#805416',
  },
  dark: {
    page: '#151617', canvas: '#101112', panel: '#1c1e20', card: '#1e2022',
    raised: '#252729', input: '#252729',
    textPrimary: '#f7f6f3', textSecondary: '#dddfe0', textMuted: '#b9bdc0', border: '#393d41',
    actionBg: '#ff9456', actionText: '#1b1b1c', accentText: '#ffae7e', accentSoft: '#302a27',
    warmAccent: '#ffc886', warmSoft: '#38302a', available: '#a9c9e7', orderOpen: '#8bd9ad', orderClosed: '#ffabb0', orderPaused: '#f4ca82',
  },
} as const;

// These names preserve compatibility with the authored artwork; they do not name colors.
export const KOMI_ILLUSTRATION_OVERRIDES = { ink: '#303235', leaf: '#c36132', mint: '#e8baa0' } as const;
export const KOMI_EDITORIAL_TOKENS = { ink: '#232527', paper: '#fff1de', mint: '#ffc298' } as const;

export const KOMI_CAMPAIGN_INKS = {
  shadow: '#171819',
  // Canvas, graphic layers, and copy are independent, with separate CTA colors.
  tiles: {
    territorio: {
      brand: '#f6ecdd', paper: '#252220', mint: '#7a3c22',
      button: '#292521', buttonText: '#fff5e8', hover: '#49352a', panel: '#2b2725',
      arc: '#e9d5b6', edge: '#9d654c',
    },
    brasa: {
      brand: '#ff842d', paper: '#24160e', mint: '#462112',
      button: '#291d18', buttonText: '#fff6ec', hover: '#482a20', panel: '#f87321',
      arc: '#ffb374', edge: '#fff1d9',
    },
    clube: {
      brand: '#17191d', paper: '#fff2e2', mint: '#ffb584',
      button: '#ffc098', buttonText: '#251815', hover: '#ffd1b3', panel: '#22252a',
      arc: '#3a302e', edge: '#c67446',
    },
  },
} as const;

export const KOMI_CATEGORY_TILES = {
  light: { resting: '#f0efeb', selected: '#fff1e5' },
  dark: { resting: '#292c2e', selected: '#2f2c2b' },
} as const;
