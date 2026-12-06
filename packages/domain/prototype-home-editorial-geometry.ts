/** Grade KÔMA: coluna reta, círculo recortado e um único filete.
 * Todo o vetor fica no painel de produto e atrás do recorte fotográfico.
 */
export const HOME_EDITORIAL_VIEWBOX = '0 0 180 160';
export const HOME_EDITORIAL_GEOMETRY = {
  block: 'M11 0H180V160H11Z',
  arc: 'M180 0H119C69 9 28 56 28 113C28 130 32 146 39 160H180Z',
  edge: 'M119 0C69 9 28 56 28 113C28 130 32 146 39 160',
} as const;

/** Named recipes shared by the renderers; the carousel never derives placement from content. */
export const KOMI_CAMPAIGN_COMPOSITION = {
  territorio: 'open-album',
  brasa: 'angular-landing',
  clube: 'member-card',
} as const;

/** Comparison recipes for the Guide. The recipe is presentational and does not change the manifest. */
export const KOMI_GUIDE_CAMPAIGN_STUDIES = {
  editorial: {
    label: 'A · Fotografia editorial',
    note: 'Recorte em primeiro plano e uma linha de apoio abaixo do prato.',
    geometry: {
      block: 'M0 136C56 123 102 123 158 145L150 160H0Z',
      arc: 'M0 145Q73 129 144 152L139 160H0Z',
      edge: 'M10 136h22',
      accent: 'M0 0',
    },
    frame: { panelOpacity: .10, arcOpacity: .54, lineOpacity: .68, lineWidth: 1 },
  },
  angular: {
    label: 'B · Recortes do lettering',
    note: 'Diagonais abertas apoiam a fotografia, sem contornar o prato.',
    geometry: {
      block: 'M0 124L55 41H180L116 160H0Z',
      arc: 'M0 129L43 59H159L109 147H0Z',
      edge: 'M114 38H166L155 56M0 145H42',
      accent: 'M14 44l8-12h22',
    },
    frame: { panelOpacity: .12, arcOpacity: .84, lineOpacity: .6, lineWidth: 1 },
  },
  typographic: {
    label: 'C · Tipografia expressiva',
    note: 'Título mais pesado e recorte no canto inferior, com geometria mínima.',
    geometry: {
      block: 'M0 117H70L46 160H0Z',
      arc: 'M0 127H59L43 160H0Z',
      edge: 'M14 118H47',
      accent: 'M0 0',
    },
    frame: { panelOpacity: .09, arcOpacity: .60, lineOpacity: .55, lineWidth: 1 },
  },
} as const;

export const KOMI_GUIDE_CAMPAIGN_DESIGN = 'angular' as const;
export const KOMI_GUIDE_CAMPAIGN_FRAME = KOMI_GUIDE_CAMPAIGN_STUDIES[KOMI_GUIDE_CAMPAIGN_DESIGN].frame;

/** Seasonal lab artwork: folds from the KÔMI lettering, not a plate border.
 * Consumers only select this art through the explicit seasonal choreography.
 */
export const KOMI_NATAL_CAMPAIGN_GEOMETRY = {
  block: 'M0 51L69 8H160L180 28V136L146 160H0Z',
  arc: 'M0 115L42 82H163L127 156H0Z',
  edge: 'M10 42L68 9H92M168 36V25L155 12H130M7 141H48',
  accent: 'M149 19L153 28L162 32L153 36L149 45L145 36L136 32L145 28Z M166 53v9m-4-4h8',
} as const;

export const KOMI_NATAL_CAMPAIGN_FRAME = {
  panelOpacity: .35, arcOpacity: .65, lineOpacity: .63, lineWidth: 1.2,
} as const;

/** Angular family derived from the cuts of the KÔMI wordmark.
 * Panel, foreground, and marks are independently animated.
 */
export const KOMI_CAMPAIGN_GEOMETRY = {
  territorio: KOMI_GUIDE_CAMPAIGN_STUDIES[KOMI_GUIDE_CAMPAIGN_DESIGN].geometry,
  brasa: {
    block: 'M38 0H180V160H0L18 111H9Z',
    arc: 'M79 16H153L174 38V120L153 142H41L26 128L46 48Z',
    edge: 'M43 45L70 17H111M172 97V122L151 143H105',
    matte: 'M17 113H63L54 140H9ZM105 20H158L174 38H149Z',
    accent: 'M24 44l8 3m-1-14 5 5m4-8 1 6',
  },
  clube: {
    block: 'M23 23H143L168 49V123Q168 135 156 135H23Q11 135 11 123V35Q11 23 23 23Z',
    arc: 'M50 36H145L157 49V120H28V58Z',
    edge: 'M134 23H143L168 49V65M15 117V123Q15 131 24 131H59M113 126h24m5 0h13',
    accent: 'M148 34l7 7 13-16M28 127l5 5 10-11',
  },
} as const;
