import { BURGER_REVEAL_MS, BURGER_TRACKS, EDITORIAL_MOTION, type MotionTrack } from './prototype-home-campaign-motion';
import { KOMI_CAMPAIGN_GEOMETRY, KOMI_GUIDE_CAMPAIGN_FRAME } from './prototype-home-editorial-geometry';
import { CAMPAIGN_ARTWORK } from './home-campaign-manifest';

// The words move with each recipe, but remain legible throughout the entry.
function readableTracks<T extends Record<string, MotionTrack>>(tracks: T): Record<keyof T, MotionTrack> {
  const result = { ...tracks } as Record<keyof T, MotionTrack>;
  for (const name of ['benefit', 'title', 'cta'] as (keyof T)[]) {
    const track = tracks[name];
    result[name] = {
      ...track,
      beats: track.beats.map(([ms, [x, y, scale, turn], easing]) =>
        [ms, [x, y, scale, turn, 1], easing] as const),
    };
  }
  return result;
}

const { progress: _progress, ...burgerTracks } = BURGER_TRACKS;
const brasa = {
  tone: 'brasa',
  geometry: KOMI_CAMPAIGN_GEOMETRY.brasa,
  frame: undefined,
  photo: CAMPAIGN_ARTWORK.burger,
  motion: { duration: BURGER_REVEAL_MS, tracks: readableTracks(burgerTracks) },
} as const;
const raiz = {
  tone: 'territorio',
  geometry: KOMI_CAMPAIGN_GEOMETRY.territorio,
  frame: KOMI_GUIDE_CAMPAIGN_FRAME,
  photo: CAMPAIGN_ARTWORK.cuscuz,
  motion: { ...EDITORIAL_MOTION.territorio, tracks: readableTracks(EDITORIAL_MOTION.territorio.tracks) },
} as const;

export const RENAISSANCE_POSTER_ART = { brasa, raiz } as const;
