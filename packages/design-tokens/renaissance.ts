export const RENAISSANCE = {
  light: { page: '#fffaf1', textPrimary: '#211d19', accentText: '#a2380d' },
  dark: { page: '#191815', textPrimary: '#fff6e7', accentText: '#ff9e68' },
  black: '#211b17', cream: '#fff6e7', palm: '#124d42',
  brand: '#ff752f',
} as const;

// Native equivalents of the warm Renaissance CSS palette. Editorial and
// category surfaces are resolved mixes; the search follows the approved Home.
export const RENAISSANCE_HOME_INKS = {
  light: {
    paper: '#fffefa', tint: '#f5ecde', line: '#e3d9c9', ink: '#211d19', muted: '#685e55',
    accent: '#a2380d', search: '#e2d9cc', editorial: '#fcf8f1', selected: '#f1e0d6',
    ridge: '#e4e3df', selectedRidge: '#c67d5f', positive: '#216142', negative: '#a13222',
  },
  dark: {
    paper: '#23221e', tint: '#342d26', line: '#433e36', ink: '#fff6e7', muted: '#c5bbaf',
    accent: '#ff9e68', search: '#433d34', editorial: '#282621', selected: '#44352a',
    ridge: '#3d3b36', selectedRidge: '#b97649', positive: '#91dcaf', negative: '#ff9682',
  },
} as const;

export const RENAISSANCE_FACADE_INKS = {
  black: RENAISSANCE.black, cream: RENAISSANCE.cream, palm: RENAISSANCE.palm, orange: RENAISSANCE.brand,
  tomato: '#b6331b', corn: '#ffce69', pistachio: '#ccdc97', berry: '#562335',
} as const;
