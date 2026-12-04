import type { MotionTrack } from './prototype-home-campaign-motion';

export const LOCAL_OPENING_MS = 1420;
export const LOCAL_OPENING_TRACKS = {
  field: { anchor: '50% 100%', beats: [[0, [0, 36, 1, 0, 1], 'out'], [690, [0, 0, 1, 0, 1]]] },
  mascot: { anchor: '52% 46%', beats: [
    [0, [0, 54, 4.8, -4, 1]], [132, [0, 54, 4.8, -4, 1], 'out'],
    [660, [0, -5, 1.04, 3, 1], 'soft'], [830, [0, 2, .992, -1, 1], 'soft'], [990, [0, 0, 1, 0, 1]],
  ] },
  wordmark: { anchor: '50% 100%', beats: [
    [0, [0, 16, .98, 0, 0]], [455, [0, 16, .98, 0, 0], 'out'], [810, [0, 0, 1, 0, 1]],
  ] },
  accent: { anchor: '50% 50%', beats: [
    [0, [0, 6, .7, 0, 0]], [620, [0, 6, .7, 0, 0], 'out'], [885, [0, 0, 1, 0, 1]],
  ] },
  scene: { anchor: '50% 50%', beats: [
    [0, [0, 0, 1, 0, 1]], [1250, [0, 0, 1, 0, 1], 'soft'], [LOCAL_OPENING_MS, [0, 0, 1, 0, 0]],
  ] },
} as const satisfies Record<string, MotionTrack>;
