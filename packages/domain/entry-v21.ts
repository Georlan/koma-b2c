import type { EntryV2Layer, EntryV2Transform } from './entry-v2';

export const ENTRY_V21_DESTINATIONS = ['home', 'welcome', 'login', 'city', 'deep-link'] as const;
export const ENTRY_V21_BEATS = ['spark', 'smoke', 'face', 'left', 'right', 'accents', 'dock'] as const;
export type EntryV21Destination = (typeof ENTRY_V21_DESTINATIONS)[number];
export type EntryV21Beat = (typeof ENTRY_V21_BEATS)[number];
export type EntryV21Settings = {
  destination: EntryV21Destination;
  treatment: 'covered' | 'gradual';
  easing: 'natural' | 'glide' | 'precise';
  background: string;
  letterColor: string;
  sparkIntensity: number;
  holdMs: number;
  exitMs: number;
  startX: number;
  startY: number;
  startScale: number;
  endX: number;
  endY: number;
  endScale: number;
  beats: Record<EntryV21Beat, { startMs: number; durationMs: number }>;
};

export type EntryV21Scene = {
  layers: Record<EntryV2Layer, EntryV2Transform>;
  dock: number;
  reveal: number;
  handoff: number;
  letterMix: number;
  glow: number;
  done: boolean;
};

export const ENTRY_V21_DEFAULTS: EntryV21Settings = {
  destination: 'home',
  treatment: 'covered',
  easing: 'natural',
  background: '#100d0f',
  letterColor: '#fff5e9',
  sparkIntensity: .84,
  holdMs: 135,
  exitMs: 225,
  startX: 0, startY: 0, startScale: 1,
  endX: 0, endY: 0, endScale: 1,
  beats: {
    spark: { startMs: 25, durationMs: 370 },
    smoke: { startMs: 142, durationMs: 533 },
    face: { startMs: 350, durationMs: 465 },
    left: { startMs: 530, durationMs: 450 },
    right: { startMs: 628, durationMs: 407 },
    accents: { startMs: 790, durationMs: 320 },
    dock: { startMs: 0, durationMs: 530 },
  },
};

function clamp(x: number, low: number, high: number) {
  'worklet';
  return Number.isFinite(x) ? Math.max(low, Math.min(x, high)) : low;
}

function span(t: number, start: number, end: number) {
  'worklet';
  return clamp((t - start) / Math.max(1, end - start), 0, 1);
}

function curve(t: number, kind: EntryV21Settings['easing']) {
  'worklet';
  if (kind === 'glide') return t * t * t * (t * (t * 6 - 15) + 10);
  if (kind === 'precise') return t * (2 - t);
  return t * t * (3 - 2 * t);
}

function timing(settings: EntryV21Settings) {
  'worklet';
  const { spark, smoke, face, left, right, accents, dock } = settings.beats;
  const end = (beat: { startMs: number; durationMs: number }) => {
    'worklet';
    return clamp(beat.startMs, 0, 2400) + clamp(beat.durationMs, 80, 1400);
  };
  const holdStart = Math.max(end(spark), end(smoke), end(face), end(left), end(right), end(accents));
  const dockStart = holdStart + clamp(settings.holdMs, 0, 550) + clamp(dock.startMs, 0, 320);
  const travelMs = clamp(dock.durationMs, 220, 1100);
  const dockEnd = dockStart + travelMs;
  return { dockStart, dockEnd, travelMs, total: dockEnd + clamp(settings.exitMs, 110, 550) };
}

function layer(ms: number, beat: EntryV21Settings['beats']['spark'], easing: EntryV21Settings['easing'],
  x: number, y: number, scale: number, rotate: number, recoil: number) {
  'worklet';
  const start = clamp(beat.startMs, 0, 2400);
  const t = span(ms, start, start + clamp(beat.durationMs, 80, 1400));
  const eased = curve(t, easing);
  const anticipation = t < .18 ? Math.sin(Math.PI * t / .18) ** 2 * .052 : 0;
  const settle = t > .56 && t < 1 ? Math.sin(Math.PI * (t - .56) / .44) * recoil : 0;
  const distance = 1 - eased + anticipation;
  return {
    x: x * distance,
    y: y * distance - settle,
    scale: 1 + (scale - 1) * distance + settle * .8,
    rotate: rotate * distance - settle * 27,
    opacity: curve(span(t, 0, .60), 'natural'),
  };
}

export function entryV21DurationMs(settings: EntryV21Settings = ENTRY_V21_DEFAULTS) {
  'worklet';
  return timing(settings).total;
}

export function shouldDockEntryV21(destination: EntryV21Destination, hasRealAnchor: boolean) {
  'worklet';
  return destination === 'home' && hasRealAnchor;
}

/** Returns timing only. The caller owns routing and resolves the actual next surface. */
export function entryV21At(ms: number, settings: EntryV21Settings, hasRealAnchor: boolean): EntryV21Scene {
  'worklet';
  const { dockStart, dockEnd, travelMs, total } = timing(settings);
  const t = clamp(ms, 0, total);
  const { beats, easing } = settings;
  const sparkStart = clamp(beats.spark.startMs, 0, 2400);
  const sparkEnd = sparkStart + clamp(beats.spark.durationMs, 80, 1400);
  const spark = span(t, sparkStart, sparkEnd);
  const ignite = curve(span(spark, .02, .36), 'natural');
  const sparkLeave = curve(span(spark, .38, 1), 'natural');
  const docked = shouldDockEntryV21(settings.destination, hasRealAnchor);
  const gradual = settings.treatment === 'gradual';
  const veilStart = docked ? dockStart + travelMs * (gradual ? .43 : .92) : dockStart + travelMs * .64;
  const veilEnd = total - 24;
  const toneStart = gradual ? veilStart + 45 : Math.max(veilStart + 40, dockEnd - 24);
  const toneEnd = total - 26;
  const handoffStart = docked ? Math.max(dockEnd, total - 78) : veilStart;
  const sparkOpacity = ignite * (1 - sparkLeave) * clamp(settings.sparkIntensity, 0, 1.2);
  return {
    layers: {
      spark: {
        x: .007 * ignite,
        y: -.115 * ignite - .051 * sparkLeave,
        scale: .29 + .70 * ignite + .16 * sparkLeave,
        rotate: -12 + 17 * ignite,
        opacity: Math.min(1, sparkOpacity),
      },
      smoke: layer(t, beats.smoke, easing, .08, .30, .52, -12, .026),
      face: layer(t, beats.face, easing, 0, .29, .69, 5, .028),
      left: layer(t, beats.left, easing, -.155, .084, .89, -10, .017),
      right: layer(t, beats.right, easing, .132, .070, .90, 8, .016),
      accents: layer(t, beats.accents, easing, 0, .055, .94, 4, .011),
    },
    dock: docked ? curve(span(t, dockStart, dockEnd), easing) : 0,
    reveal: curve(span(t, veilStart, veilEnd), 'natural'),
    letterMix: docked ? curve(span(t, toneStart, toneEnd), 'natural') : 0,
    handoff: curve(span(t, handoffStart, total - (docked ? 4 : 0)), 'natural'),
    glow: .28 * sparkOpacity * (1 - curve(span(t, 380, 560), 'natural')),
    done: t >= total,
  };
}

export function isEntryV21Preview(path: string, query: Record<string, unknown>, enabled: boolean) {
  return enabled && (path === '/' || path === '/app')
    && Object.keys(query).length === 1 && query.abertura === 'v2.1';
}
