import { BURGER_REVEAL_MS, BURGER_TRACKS, EDITORIAL_MOTION } from './prototype-home-campaign-motion';
import { KOMI_CAMPAIGN_GEOMETRY, KOMI_GUIDE_CAMPAIGN_FRAME } from './prototype-home-editorial-geometry';
import { CAMPAIGN_ARTWORK } from './home-campaign-manifest';

const { progress: _progress, ...burgerTracks } = BURGER_TRACKS;
const brasa = {
  tone: 'brasa',
  geometry: KOMI_CAMPAIGN_GEOMETRY.brasa,
  frame: undefined,
  photo: CAMPAIGN_ARTWORK.burger,
  motion: { duration: BURGER_REVEAL_MS, tracks: burgerTracks },
} as const;
const raiz = {
  tone: 'territorio',
  geometry: KOMI_CAMPAIGN_GEOMETRY.territorio,
  frame: KOMI_GUIDE_CAMPAIGN_FRAME,
  photo: CAMPAIGN_ARTWORK.cuscuz,
  motion: EDITORIAL_MOTION.territorio,
} as const;

export const RENAISSANCE_POSTER_ART = { brasa, raiz } as const;
