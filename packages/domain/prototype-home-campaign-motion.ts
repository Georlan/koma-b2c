/** Timelines are data. Reanimated, WAAPI and a frame-based preview can share them. */
export type MotionCurve = 'out' | 'soft' | 'linear';
export type MotionPose = readonly [x: number, y: number, scale: number, rotate: number, opacity: number];
export type MotionBeat = readonly [timeMs: number, pose: MotionPose, curveToNext?: MotionCurve];
export type MotionTrack = { anchor: string; beats: readonly MotionBeat[] };
const REST = [0, 0, 1, 0, 1] as const satisfies MotionPose;

export const BURGER_MOTION_MS = 6000;
export const BURGER_OUT_MS = 255;
export const BURGER_REVEAL_MS = 1040;
/** Timing leitmotif: broad panel sweep, split reveal, product landing, one quiet glint. */
export const BURGER_TRACKS = {
  backdrop: { anchor: '100% 50%', beats: [[0, [11, 0, 1.07, 0, .72], 'out'], [380, REST]] },
  arc: { anchor: '100% 76%', beats: [[0, [16, 4, .77, 2, .78], 'out'], [420, [0, 0, 1.015, 0, 1], 'soft'], [620, REST]] },
  rule: { anchor: '100% 100%', beats: [[0, [5, 8, .84, 0, 0]], [220, [5, 8, .84, 0, 0], 'out'], [610, REST]] },
  accent: { anchor: '19% 55%', beats: [
    [0, [-5, 3, .65, -14, 0]], [320, [-5, 3, .65, -14, 0], 'out'],
    [535, [0, -2, 1.12, 3, .88], 'soft'], [710, [0, 0, 1, 0, .67]],
    [785, [0, 0, 1, 0, .67], 'soft'], [1040, [3, -4, .99, 0, 0]],
  ] },
  food: { anchor: '54% 82%', beats: [
    [0, [28, 13, .78, 11, .82], 'out'], [340, [-3, -3, 1.049, -2.6, 1], 'soft'],
    [540, [1.2, 1, .987, .55, 1], 'soft'], [770, REST],
  ] },
  title: { anchor: '0% 100%', beats: [
    [0, [0, 9, .98, 0, .83]], [65, [0, 9, .98, 0, .83], 'out'], [420, REST],
  ] },
  benefit: { anchor: '0% 50%', beats: [[0, [-6, 0, 1, 0, .78]], [160, [-6, 0, 1, 0, .78], 'out'], [490, REST]] },
  cta: { anchor: '0% 50%', beats: [[0, [0, 5, .97, 0, .82]], [440, [0, 5, .97, 0, .82], 'out'], [825, REST]] },
  progress: { anchor: '0% 50%', beats: [[0, [0, 0, 0, 0, 1], 'linear'], [BURGER_MOTION_MS, REST]] },
} as const satisfies Record<string, MotionTrack>;

export const BURGER_EXIT_TRACKS = {
  food: { anchor: BURGER_TRACKS.food.anchor, beats: [[0, REST, 'soft'], [BURGER_OUT_MS, [-8, 0, .975, -1.1, 1]]] },
  arc: { anchor: BURGER_TRACKS.arc.anchor, beats: [[0, REST, 'soft'], [BURGER_OUT_MS, [-6, 0, 1.025, 0, 1]]] },
} as const satisfies Record<string, MotionTrack>;

export type BurgerLayer = keyof typeof BURGER_TRACKS;

export const GUIDE_REVEAL_MS = 1360;
export const CLUB_REVEAL_MS = 1440;
type EditorialLayer = Exclude<BurgerLayer, 'progress'>;

// Both campaigns start readable. The right-hand plate stays painted on slide changes.
export const GUIDE_TRACKS = {
  backdrop: { anchor: '100% 50%', beats: [[0, [7, 0, 1.025, 0, .95], 'out'], [310, REST]] },
  arc: { anchor: '82% 65%', beats: [[0, [0, 0, .58, 0, .74], 'out'], [620, REST]] },
  rule: { anchor: '82% 65%', beats: [[0, [0, 0, .58, 0, 0]], [135, [0, 0, .66, 0, .35], 'out'], [655, REST]] },
  // The frame lands first. Its corner marks then briefly lock to the photo.
  accent: { anchor: '95% 50%', beats: [
    [0, [4, 0, 1, 0, 0]], [320, [4, 0, 1, 0, 0], 'out'], [730, [0, 0, 1, 0, .68]],
    [990, [0, 0, 1, 0, .68], 'soft'], [1160, [-1.8, 0, 1.04, 0, .97], 'soft'],
    [1360, [0, 0, 1, 0, .68]],
  ] },
  food: { anchor: '54% 73%', beats: [[0, [11, 4, .9, -4, .88], 'out'], [475, [0, 0, 1.018, 0, 1], 'soft'], [740, REST]] },
  title: { anchor: '0% 100%', beats: [[0, [0, 5, 1, 0, .91], 'out'], [390, REST]] },
  benefit: { anchor: '0% 50%', beats: [[0, [0, 2, 1, 0, .92], 'out'], [320, REST]] },
  cta: { anchor: '0% 50%', beats: [[0, [0, 4, 1, 0, .9]], [230, [0, 4, 1, 0, .9], 'out'], [650, REST]] },
} as const satisfies Record<EditorialLayer, MotionTrack>;

export const CLUB_TRACKS = {
  backdrop: { anchor: '100% 50%', beats: [[0, [12, 0, 1, 0, .95], 'out'], [380, REST]] },
  arc: { anchor: '100% 100%', beats: [[0, [19, 8, 1, 0, .85], 'out'], [595, REST]] },
  rule: { anchor: '100% 50%', beats: [[0, [10, 0, 1, 0, .18]], [190, [10, 0, 1, 0, .3], 'out'], [710, REST]] },
  // The Club seal arrives after the card, like a single, quiet imprint.
  accent: { anchor: '92% 35%', beats: [
    [0, [0, 5, .84, -5, 0]], [705, [0, 5, .84, -5, 0], 'out'],
    [930, [0, -3, 1.09, 3, 1], 'soft'], [1130, [0, 1, .98, -1, .94], 'soft'],
    [1440, [0, 0, 1, 0, .82]],
  ] },
  food: { anchor: '55% 66%', beats: [[0, [9, 14, .88, -8, .94], 'out'], [450, [0, -2, 1.025, 1.1, 1], 'soft'], [775, REST]] },
  title: { anchor: '0% 50%', beats: [[0, [-5, 0, 1, 0, .93], 'out'], [440, REST]] },
  benefit: { anchor: '0% 50%', beats: [[0, [0, 2, 1, 0, .91]], [170, [0, 2, 1, 0, .91], 'out'], [485, REST]] },
  cta: { anchor: '0% 100%', beats: [[0, [0, 4, .989, 0, .9]], [340, [0, 4, .989, 0, .9], 'out'], [830, REST]] },
} as const satisfies Record<EditorialLayer, MotionTrack>;

export const EDITORIAL_MOTION = {
  territorio: { duration: GUIDE_REVEAL_MS, tracks: GUIDE_TRACKS },
  clube: { duration: CLUB_REVEAL_MS, tracks: CLUB_TRACKS },
} as const;

export function campaignPose(track: MotionTrack, time: number): MotionPose {
  'worklet';
  const beats = track.beats;
  const first = beats[0];
  if (!first) return [0, 0, 1, 0, 1];
  if (time <= first[0]) return first[1];
  for (let i = 1; i < beats.length; i += 1) {
    const b = beats[i]!;
    if (time > b[0]) continue;
    const a = beats[i - 1]!;
    let t = (time - a[0]) / (b[0] - a[0]);
    if (a[2] === 'out') t = 1 - (1 - t) ** 3;
    if (a[2] === 'soft') t = t * t * (3 - 2 * t);
    return [
      a[1][0] + (b[1][0] - a[1][0]) * t,
      a[1][1] + (b[1][1] - a[1][1]) * t,
      a[1][2] + (b[1][2] - a[1][2]) * t,
      a[1][3] + (b[1][3] - a[1][3]) * t,
      a[1][4] + (b[1][4] - a[1][4]) * t,
    ];
  }
  return beats[beats.length - 1]![1];
}
