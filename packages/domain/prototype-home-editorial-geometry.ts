/** Grade KÔMA: coluna reta, círculo recortado e um único filete.
 * Todo o vetor fica no painel de produto e atrás do recorte fotográfico.
 */
export const HOME_EDITORIAL_VIEWBOX = '0 0 180 160';
export const HOME_EDITORIAL_GEOMETRY = {
  block: 'M11 0H180V160H11Z',
  arc: 'M180 0H119C69 9 28 56 28 113C28 130 32 146 39 160H180Z',
  edge: 'M119 0C69 9 28 56 28 113C28 130 32 146 39 160',
} as const;
