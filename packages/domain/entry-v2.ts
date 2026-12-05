/** Continuous authored choreography. These curves are shared by Web, Reanimated and Remotion. */
export const ENTRY_V2_DURATION_MS = 2000;
export const ENTRY_V2_BG = '#100d0f';
export const ENTRY_V2_ART = { width: 320, height: 146 } as const;
export const ENTRY_V2_LAYERS = ['spark', 'smoke', 'face', 'left', 'right', 'accents'] as const;
export type EntryV2Layer = (typeof ENTRY_V2_LAYERS)[number];
export type EntryV2Transform = { x: number; y: number; scale: number; rotate: number; opacity: number };

function ramp(ms: number, start: number, end: number) {
  'worklet';
  return Math.max(0, Math.min(1, (ms - start) / (end - start)));
}

function ease(t: number) {
  'worklet';
  // Symmetric smoothstep gives each handoff zero velocity at its endpoints.
  return t * t * (3 - 2 * t);
}

function enter(ms: number, start: number, end: number, x: number, y: number, scale: number, rotate: number, recoil: number): EntryV2Transform {
  'worklet';
  const t = ramp(ms, start, end);
  const u = 1 - (1 - t) ** 3;
  const follow = Math.sin(Math.PI * 2 * t) * t * (1 - t) * recoil;
  return {
    x: x * (1 - u),
    y: (y * (1 - u)) + follow,
    scale: 1 + (scale - 1) * (1 - u) - follow * 0.5,
    rotate: rotate * (1 - u) + follow * 30,
    opacity: ease(ramp(t, 0, 0.52)),
  };
}

export function entryV2At(ms: number) {
  'worklet';
  const t = Math.max(0, Math.min(2000, ms));
  const ignite = ease(ramp(t, 30, 165));
  const sparkOut = ease(ramp(t, 180, 405));
  const dock = ease(ramp(t, 1280, 1920));
  return {
    layers: {
      spark: { x: 0.013 * ignite, y: -0.13 * ignite, scale: 0.32 + 0.78 * ignite + 0.30 * sparkOut, rotate: -15 + 22 * ignite, opacity: ignite * (1 - sparkOut) },
      smoke: enter(t, 115, 695, 0.10, 0.33, 0.48, -13, 0.04),
      face: enter(t, 325, 820, 0, 0.32, 0.68, 6, 0.09),
      left: enter(t, 535, 985, -0.16, 0.095, 0.88, -11, 0.034),
      right: enter(t, 600, 1050, 0.14, 0.07, 0.89, 9, 0.025),
      accents: enter(t, 760, 1120, 0, 0.06, 0.93, 5, 0.018),
    },
    dock,
    reveal: ease(ramp(t, 1340, 1880)),
    handoff: ease(ramp(t, 1750, 1960)),
    glow: 0.44 * ease(ramp(t, 80, 325)) * (1 - ease(ramp(t, 890, 1450))),
    done: t >= 2000,
  };
}

export function isEntryV2Preview(path: string, query: Record<string, unknown>, enabled: boolean) {
  return enabled && (path === '/' || path === '/app')
    && Object.keys(query).length === 1 && query.abertura === 'v2';
}
