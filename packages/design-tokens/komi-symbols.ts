/** Paths and normalized poses shared by the two renderers; no SVG markup from remote data. */
export type SymbolPose = readonly [
  at: number, x: number, y: number, scaleX: number, scaleY: number, degrees: number, opacity: number,
];
const settle = [1, 0, 0, 1, 1, 0, 1] as const;
const rest = [0, 0, 0, 1, 1, 0, 1] as const;
const quiet = [1, 0, 0, 1, 1, 0, 0] as const;
const quietStart = [0, 0, 0, 1, 1, 0, 0] as const;

export type SymbolLayer = {
  key: string;
  path: string;
  ink: 'primary' | 'detail';
  mode: 'stroke' | 'fill';
  opacity: number;
  origin: string;
  strokeWidth?: number;
};

const clubPlate = [
  { key: 'rim', path: 'M5 23.3h24l-2.8 3.1a3 3 0 0 1-2.2 1H10a3 3 0 0 1-2.2-1Z', ink: 'primary', mode: 'stroke', opacity: 1, origin: '50% 77%', strokeWidth: 1.75 },
  { key: 'hood', path: 'M8.4 20.4a8.6 8.6 0 0 1 9-8.2c4.7 0 8.2 3.1 8.8 8.2M7.4 20.4h19.8m-10-8.3V10l2-1.2', ink: 'primary', mode: 'stroke', opacity: 1, origin: '50% 65%', strokeWidth: 1.75 },
  { key: 'steam', path: 'M24.3 10.3l3-2.1-1.3-1.9 3-2.3M28.5 13l2.2-1.5', ink: 'detail', mode: 'stroke', opacity: 0, origin: '77% 35%', strokeWidth: 1.5 },
] as const satisfies readonly SymbolLayer[];

// The serving tray takes one diagonal from the lettering. At 28 dp it
// reads as a cut in the rim, not a smaller copy of the wordmark.
const komiServingPlate = [
  { ...clubPlate[0], path: 'M5 23.3h9.4l2.5-1.45H29l-2.8 3.9a3 3 0 0 1-2.6 1.65H10a3 3 0 0 1-2.2-1Z' },
  clubPlate[1],
  { ...clubPlate[2], path: 'M20.4 8.6l2.5-1.65-.9-1.2 2.7-1.8' },
] as const satisfies readonly SymbolLayer[];

const bookmark = [
  { key: 'fill', path: 'M9 6.8h16v21.1l-8-4.3-8 4.3Z', ink: 'detail', mode: 'fill', opacity: 1, origin: '50% 66%' },
  { key: 'edge', path: 'M9 6.8h16v21.1l-8-4.3-8 4.3Zm4 5.2h8', ink: 'primary', mode: 'stroke', opacity: 1, origin: '50% 66%', strokeWidth: 1.9 },
  // A short diagonal from KÔMI's wordmark: a seal, not a generic check.
  { key: 'ack', path: 'M26.1 10.8l3.4-3.4m-.4 5.8 2.1-2.1', ink: 'primary', mode: 'stroke', opacity: 0, origin: '83% 30%', strokeWidth: 2.1 },
] as const satisfies readonly SymbolLayer[];

const bell = [
  { key: 'shell', path: 'M17 6.8c4.2 0 7 3.1 7 7.4v4l2.7 4.6H7.3l2.7-4.6v-4c0-4.3 2.8-7.4 7-7.4Zm0 0V4.6', ink: 'primary', mode: 'stroke', opacity: 1, origin: '50% 22%', strokeWidth: 1.8 },
  { key: 'clapper', path: 'M14.9 26.2l2.1 1.3 2.1-1.3', ink: 'primary', mode: 'stroke', opacity: 1, origin: '50% 68%', strokeWidth: 1.8 },
  { key: 'wave', path: 'M27.6 9l2.4-1.7m-1.3 5.7 2.8-.4M6.4 9 4 7.3m1.3 5.7-2.8-.4', ink: 'detail', mode: 'stroke', opacity: 0, origin: '50% 30%', strokeWidth: 1.5 },
] as const satisfies readonly SymbolLayer[];

const search = [
  { key: 'lens', path: 'M22.3 14.6a7.9 7.9 0 1 1-15.8 0 7.9 7.9 0 0 1 15.8 0Zm-1.9 5.3 6.2 6.2', ink: 'primary', mode: 'stroke', opacity: 1, origin: '42% 45%', strokeWidth: 1.75 },
  { key: 'dish', path: 'M10.5 15.3h7.8m-7.2.2 1.3 1.8h4.1l1.3-1.8', ink: 'primary', mode: 'stroke', opacity: 1, origin: '42% 45%', strokeWidth: 1.45 },
  { key: 'trace', path: 'M24.2 9.2l2-2m.3 5.4 2.9-.6', ink: 'detail', mode: 'stroke', opacity: 0, origin: '75% 32%', strokeWidth: 1.5 },
] as const satisfies readonly SymbolLayer[];

const tap = [
  { key: 'arrow', path: 'M7 17h18m-7-6 7 6-7 6', ink: 'primary', mode: 'stroke', opacity: 1, origin: '50% 50%', strokeWidth: 1.9 },
] as const satisfies readonly SymbolLayer[];

export type SymbolPreset = {
  title: string;
  detail: string;
  duration: number;
  layers: readonly SymbolLayer[];
  tracks: Readonly<Record<string, readonly SymbolPose[]>>;
};

export const KOMI_SYMBOLS = {
  'servir-pouso': {
    title: 'Clube · Servir à mesa',
    detail: 'A cloche pousa sobre a base com corte diagonal; o vapor curto acompanha o puxador.',
    duration: 680, layers: komiServingPlate,
    tracks: {
      rim: [rest, [.21, 0, .4, 1.035, .93, 0, 1], [.44, 0, 0, .98, 1, 0, 1], [.66, 0, .55, 1.06, .87, 0, 1], [.85, 0, 0, .99, 1.02, 0, 1], settle],
      hood: [rest, [.18, 0, 1.1, 1.08, .83, -2, 1], [.44, .2, -3.5, .99, 1.01, 4.5, 1], [.67, 0, .55, 1.055, .94, -1.7, 1], [.83, 0, -.45, 1, 1, .6, 1], settle],
      steam: [quietStart, [.60, -.6, 1, .86, .8, 0, 0], [.77, 0, 0, 1, 1, 0, .94], [1, .6, -2.1, 1.03, 1.04, 0, 0]],
    },
  },
  'servir-encaixe': {
    title: 'Clube · Encaixe baixo',
    detail: 'O prato chega de lado e a cloche se alinha, sem levantar tanto o símbolo.',
    duration: 620, layers: clubPlate,
    tracks: {
      rim: [rest, [.24, -1.6, 0, .94, 1, -4, 1], [.54, .65, .45, 1.04, .94, 1.6, 1], [.78, 0, 0, .99, 1, -.5, 1], settle],
      hood: [rest, [.23, .9, .7, 1.05, .87, 2, 1], [.49, -.5, -1.9, 1, 1, -5, 1], [.65, 0, .7, 1.055, .93, 1.6, 1], [.84, 0, 0, .997, 1, -.4, 1], settle],
      steam: [quietStart, [.58, -1, 1, .82, .8, 0, 0], [.77, 0, 0, 1, 1, 0, .82], quiet],
    },
  },
  guardar: {
    title: 'Quero Provar · Guardado',
    detail: 'O marcador se comprime como um carimbo. O recorte diagonal confirma o encaixe uma única vez.',
    duration: 340, layers: bookmark,
    tracks: {
      fill: [[0, 0, 0, 1, .14, 0, 0], [.22, 0, 0, .96, .22, 0, .24], [.53, 0, -.65, 1.08, 1.12, 0, 1], [.78, 0, .25, .98, .97, 0, 1], settle],
      edge: [rest, [.22, 0, .8, 1.07, .81, -3, 1], [.53, 0, -.85, 1.09, 1.14, 3, 1], [.78, 0, .22, .985, .97, 0, 1], settle],
      ack: [quietStart, [.34, -1, 1.1, .7, .7, -5, 0], [.53, 0, 0, 1, 1, 0, 1], [.70, .55, -.45, 1.08, 1.08, 0, .88], [1, 1, -1.2, 1, 1, 0, 0]],
    },
  },
  desmarcar: {
    title: 'Quero Provar · Removido',
    detail: 'O preenchimento recua; o contorno permanece, sem sinal de celebração.',
    duration: 205, layers: bookmark.map(layer => layer.key === 'fill' ? { ...layer, opacity: 0 } : layer),
    tracks: {
      fill: [rest, [.40, 0, 1.1, .94, .61, 0, .62], [1, 0, 1.5, .90, .12, 0, 0]],
      edge: [rest, [.42, 0, .55, .98, .87, 0, 1], settle],
    },
  },
  aviso: {
    title: 'Aviso relevante · Sino',
    detail: 'O corpo inclina, o badalo responde com atraso e a pequena onda desaparece.',
    duration: 410, layers: bell,
    tracks: {
      shell: [rest, [.22, 0, 0, 1, 1, -10, 1], [.43, 0, 0, 1, 1, 8, 1], [.65, 0, 0, 1, 1, -4, 1], [.84, 0, 0, 1, 1, 1.2, 1], settle],
      clapper: [rest, [.20, 0, 0, 1, 1, 0, 1], [.38, 1.9, 0, 1, 1, 8, 1], [.58, -1.3, 0, 1, 1, -5, 1], [.79, .48, 0, 1, 1, 1.6, 1], settle],
      wave: [quietStart, [.24, 0, 0, .78, .78, 0, 0], [.46, 0, 0, 1, 1, 0, .76], [1, 0, -.3, 1.13, 1.1, 0, 0]],
    },
  },
  busca: {
    title: 'Busca vazia · Examinar',
    detail: 'A lupa percorre poucos pontos; o prato acompanha, sem virar um carregamento.',
    duration: 530, layers: search,
    tracks: {
      lens: [rest, [.30, -1.1, .5, .985, 1, -7, 1], [.62, 1.9, -1.4, 1.035, 1.03, 6, 1], [.84, -.35, .15, 1, 1, -1.4, 1], settle],
      dish: [rest, [.32, -.5, .45, .99, 1, -4, .82], [.66, 1.35, -.8, 1.02, 1.01, 2, 1], settle],
      trace: [quietStart, [.4, -.65, .6, .8, .8, 0, 0], [.68, 0, 0, 1, 1, 0, .8], quiet],
    },
  },
  toque: {
    title: 'Atalhos · Pressionar',
    detail: 'A seta comprime e volta; o toque nunca aguarda a animação.',
    duration: 135, layers: tap,
    tracks: { arrow: [rest, [.35, .6, 0, .9, .91, 0, 1], settle] },
  },
} as const satisfies Record<string, SymbolPreset>;

export type KomiSymbol = keyof typeof KOMI_SYMBOLS;

/** Numeric interpolation for the native UI thread. */
export function symbolPose(track: readonly SymbolPose[], position: number): SymbolPose {
  'worklet';
  const at = Math.max(0, Math.min(1, position));
  let i = 1;
  while (i < track.length && track[i][0] < at) i++;
  if (i === track.length) return track[i - 1];
  const from = track[i - 1];
  const to = track[i];
  const ratio = Math.max(0, Math.min(1, (at - from[0]) / (to[0] - from[0])));
  const t = ratio * ratio * (3 - 2 * ratio);
  return [at, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t,
    from[3] + (to[3] - from[3]) * t, from[4] + (to[4] - from[4]) * t,
    from[5] + (to[5] - from[5]) * t, from[6] + (to[6] - from[6]) * t];
}
