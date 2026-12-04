/** Grade KÔMA: coluna reta, círculo recortado e um único filete.
 * Todo o vetor fica no painel de produto e atrás do recorte fotográfico.
 */
export const HOME_EDITORIAL_VIEWBOX = '0 0 180 160';
export const HOME_EDITORIAL_GEOMETRY = {
  block: 'M11 0H180V160H11Z',
  arc: 'M180 0H119C69 9 28 56 28 113C28 130 32 146 39 160H180Z',
  edge: 'M119 0C69 9 28 56 28 113C28 130 32 146 39 160',
} as const;

/** Angular family derived from the cuts of the KÔMI wordmark.
 * Panel, foreground, and marks are independently animated.
 */
export const KOMI_CAMPAIGN_GEOMETRY = {
  territorio: {
    block: 'M11 17H42V20H14V47H11ZM168 112H171V143H140V140H168Z',
    arc: 'M21 25H157V134H21Z',
    edge: 'M19 56V25H51M157 101V133H126',
    accent: 'M140 25H157V39M20 116V133H35',
  },
  brasa: {
    block: 'M32 0H180V160H0Z',
    arc: 'M57 0H180V160H9Z',
    edge: 'M49 0 1 160M64 0 17 160',
    accent: 'M21 38l6 5m1-17 3 9m9-11-3 10',
  },
  clube: {
    block: 'M19 25H156Q166 25 166 35V125Q166 135 156 135H19Q9 135 9 125V35Q9 25 19 25Z',
    arc: 'M37 15H169V44H37ZM15 113H148V144H15Z',
    edge: 'M113 128h4m4 0h4m4 0h4m4 0h4m4 0h4M28 35h18M28 41h11',
    accent: 'M148 34l7 7 13-16M28 127l5 5 10-11',
  },
} as const;
