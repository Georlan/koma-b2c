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

/** A soft backing keeps the Guide's album composition without outlining the photo in ink. */
export const KOMI_GUIDE_CAMPAIGN_FRAME = { panelOpacity: .24, arcOpacity: .82, lineOpacity: .48, lineWidth: 1 } as const;

/** Angular family derived from the cuts of the KÔMI wordmark.
 * Panel, foreground, and marks are independently animated.
 */
export const KOMI_CAMPAIGN_GEOMETRY = {
  territorio: {
    block: 'M6 19H150L171 40V141H6Z',
    arc: 'M13 28H146L160 42V132H13Z',
    edge: 'M13 54V28H46M124 132H160V106M137 28H146L160 42V50',
    accent: 'M24 121h18m-18-5h10M146 43v10m-5-5h10',
  },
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
