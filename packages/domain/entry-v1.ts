/** Approved opening V1. Runtime work is limited to picking an authored pose and fading the overlay. */
export const ENTRY_V1_CANVAS = { width: 380, height: 679 } as const;
export const ENTRY_V1_FRAMES = [
  'frame-0.webp', 'frame-1.webp', 'frame-2.webp', 'frame-3.webp', 'frame-4.webp', 'frame-5.webp',
] as const;

export type EntryV1Settings = {
  durationMs: number;
  speed: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  background: string;
  holdMs: number;
  exitMs: number;
  enabled: boolean;
  reducedMotion: boolean;
};

export const ENTRY_V1_DEFAULTS: Readonly<EntryV1Settings> = {
  durationMs: 2050,
  speed: 1,
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  background: '#100d0f',
  holdMs: 650,
  exitMs: 220,
  enabled: true,
  reducedMotion: false,
};

function bounded(value: number, fallback: number, lower: number, upper: number) {
  return Number.isFinite(value) ? Math.min(upper, Math.max(lower, value)) : fallback;
}

export function entryV1Timeline(settings: Readonly<EntryV1Settings>) {
  if (!settings.enabled) return { frameMs: 0, holdMs: 0, exitMs: 0, totalMs: 0 };
  if (settings.reducedMotion) return { frameMs: 0, holdMs: 250, exitMs: 0, totalMs: 250 };

  const duration = bounded(settings.durationMs, ENTRY_V1_DEFAULTS.durationMs, 700, 5000);
  const speed = bounded(settings.speed, ENTRY_V1_DEFAULTS.speed, 0.5, 2);
  const hold = bounded(settings.holdMs, ENTRY_V1_DEFAULTS.holdMs, 0, duration - 300);
  const exit = bounded(settings.exitMs, ENTRY_V1_DEFAULTS.exitMs, 0, duration - hold - 300);
  return {
    frameMs: (duration - hold - exit) / speed / (ENTRY_V1_FRAMES.length - 1),
    holdMs: hold / speed,
    exitMs: exit / speed,
    totalMs: duration / speed,
  };
}

export function entryV1FrameAt(elapsedMs: number, settings: Readonly<EntryV1Settings>) {
  const time = Math.max(0, elapsedMs);
  const { frameMs, exitMs, totalMs } = entryV1Timeline(settings);
  const final = ENTRY_V1_FRAMES.length - 1;
  const done = time >= totalMs;
  const progress = exitMs ? Math.max(0, (time - (totalMs - exitMs)) / exitMs) : 0;
  return {
    index: frameMs ? Math.min(final, Math.floor(time / frameMs)) : final,
    opacity: done ? 0 : 1 - progress * progress * (3 - 2 * progress),
    done,
  };
}

export function isEntryV1Preview(path: string, query: Record<string, unknown>, enabled: boolean) {
  return enabled && (path === '/' || path === '/app')
    && Object.keys(query).length === 1 && query.abertura === 'v1';
}
