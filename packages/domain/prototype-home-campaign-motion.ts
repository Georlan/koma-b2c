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
  matte: { anchor: '90% 60%', beats: [
    [0, [23, 0, .79, 0, .6]], [110, [23, 0, .79, 0, .6], 'out'], [370, [-2, 0, 1.018, 0, 1], 'soft'], [570, REST],
  ] },
  accent: { anchor: '19% 55%', beats: [
    [0, [-5, 3, .65, -14, 0]], [320, [-5, 3, .65, -14, 0], 'out'],
    [535, [0, -2, 1.12, 3, .88], 'soft'], [710, [0, 0, 1, 0, .67]],
    [785, [0, 0, 1, 0, .67], 'soft'], [1040, [3, -4, .99, 0, 0]],
  ] },
  food: { anchor: '54% 82%', beats: [
    [0, [33, 9, .75, 13, .87], 'out'], [340, [-3, -3, 1.049, -2.6, 1], 'soft'],
    [540, [1.2, 1, .987, .55, 1], 'soft'], [770, REST],
  ] },
  title: { anchor: '0% 100%', beats: [
    [0, [8, 5, .99, 0, .92]], [65, [8, 5, .99, 0, .92], 'out'], [420, REST],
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

export const GUIDE_REVEAL_MS = 3200;
export const CLUB_REVEAL_MS = 1440;
type EditorialLayer = Exclude<BurgerLayer, 'progress' | 'matte'>;

// A different opening silhouette per campaign, followed by a still reading period.
export const GUIDE_TRACKS = {
  backdrop: { anchor: '0% 94%', beats: [[0, [-17, 3, .8, -7, .83], 'out'], [300, [0, 0, 1.021, .5, 1], 'soft'], [600, REST]] },
  arc: { anchor: '8% 90%', beats: [[0, [-8, 7, .75, -13, .68], 'out'], [340, [1, -1, 1.03, 1.1, 1], 'soft'], [600, REST]] },
  // Frame corners close around the plate, like placing a photo on the page.
  rule: { anchor: '68% 57%', beats: [[0, [4, 0, 1.21, 0, .24]], [270, [4, 0, 1.21, 0, .24], 'out'], [610, [0, 0, .985, 0, 1], 'soft'], [800, REST], [1740, REST, 'soft'], [2380, [1, -1, 1.045, 1.2, 1], 'soft'], [3160, REST]] },
  accent: { anchor: '92% 51%', beats: [
    [0, [13, 7, .73, 0, 0]], [440, [13, 7, .73, 0, 0], 'out'], [735, [0, 0, 1.03, 0, .9], 'soft'],
    [930, [0, 0, 1, 0, .66]], [1060, [0, 0, 1, 0, .66], 'soft'],
    [1180, [-3, 0, 1.045, 0, .95], 'soft'], [1360, [0, 0, 1, 0, 0]], [1990, [3, 3, .86, 0, 0], 'out'], [2350, [-3, -2, 1.04, 0, 1], 'soft'], [2820, [0, -4, 1.02, 0, 0]], [3200, [0, 0, 1, 0, 0]],
  ] },
  food: { anchor: '77% 71%', beats: [
    [0, [10, 22, .81, -8, .9], 'out'], [360, [-2, -4, 1.042, 1.7, 1], 'soft'],
    [580, [0, 1, .995, -.25, 1], 'soft'], [805, REST],
    // After the arrival, the plate lifts once and the viewfinder follows.
    [1630, REST, 'soft'], [2280, [2, -9, 1.04, 3.2, 1], 'soft'],
    [2720, [-1, 1, .992, -.5, 1], 'soft'], [3200, REST],
  ] },
  title: { anchor: '0% 100%', beats: [[0, [7, 6, 1, 0, .94], 'out'], [370, REST]] },
  benefit: { anchor: '0% 50%', beats: [[0, [0, 4, 1, 0, .87], 'out'], [300, REST]] },
  cta: { anchor: '0% 50%', beats: [[0, [0, 3, .975, 0, .92]], [185, [0, 3, .975, 0, .92], 'out'], [560, REST]] },
} as const satisfies Record<EditorialLayer, MotionTrack>;

export const CLUB_TRACKS = {
  backdrop: { anchor: '91% 95%', beats: [[0, [2, 17, .78, 8, .85], 'out'], [420, [1, -2, 1.028, -.8, 1], 'soft'], [640, REST]] },
  arc: { anchor: '86% 99%', beats: [[0, [6, 16, .81, 4, .78], 'out'], [430, [0, 0, 1.02, 0, 1], 'soft'], [650, REST]] },
  rule: { anchor: '100% 50%', beats: [[0, [16, 0, 1, 0, .2]], [270, [16, 0, 1, 0, .2], 'out'], [720, REST]] },
  // The card slides into place; the stamp arrives once, then rests.
  accent: { anchor: '92% 35%', beats: [
    [0, [3, -13, 1.3, -14, 0]], [665, [3, -13, 1.3, -14, 0], 'out'],
    [875, [-1, 2, 1.14, 5, 1], 'soft'], [1025, [0, -1, .96, -1, .94], 'soft'],
    [1270, [0, 0, 1, 0, .9]], [1440, REST],
  ] },
  food: { anchor: '76% 73%', beats: [
    [0, [25, 7, .84, -13, .92], 'out'], [375, [-4, -2, 1.045, 2, 1], 'soft'],
    [620, [1, 0, .994, -.35, 1], 'soft'], [865, REST],
  ] },
  title: { anchor: '0% 50%', beats: [[0, [8, 0, 1, 0, .93], 'out'], [440, REST]] },
  benefit: { anchor: '0% 50%', beats: [[0, [0, 3, 1, 0, .89]], [145, [0, 3, 1, 0, .89], 'out'], [445, REST]] },
  cta: { anchor: '0% 100%', beats: [[0, [0, 4, .98, 0, .92]], [335, [0, 4, .98, 0, .92], 'out'], [760, REST]] },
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

/** Only copy acknowledges direction; the product remains anchored to its artwork. */
export function campaignOffsetX(layer: string, x: number, direction: number): number {
  'worklet';
  return layer === 'title' && direction < 0 ? -x : x;
}
