import {
  HOME_EDITORIAL_HIGHLIGHTS, listHomeEditorial, localEditorialMinute,
  type EditorialArtwork, type EditorialTone, type HomeEditorialHighlight,
} from './prototype-home-editorial';
import { isCampaignChoreographyId, type CampaignChoreographyId } from './prototype-home-campaign-motion';
import { HOME_PUBLIC_CAMPAIGN_HOLD_MS } from './prototype-home-carousel';

export const CAMPAIGN_ARTWORK = {
  cuscuz: '/images/sabores-da-terra-recorte.webp',
  burger: '/images/koma-campanha-burger.webp',
  cafe: '/images/komi-clube-cartao.webp',
  regional: '/images/komi-descoberta-regional.webp',
  coffee: '/images/koma-campanha-cafe.webp',
  fullDemo: '/images/komi-campanha-arte-inteira-demo.webp',
} as const;
export type CampaignArtwork = keyof typeof CAMPAIGN_ARTWORK;
export type CampaignMedia =
  | { local: CampaignArtwork }
  | { url: string; mime: 'image/webp' | 'image/jpeg' | 'image/png'; width: number; height: number; bytes: number };

const timeZone = 'America/Fortaleza';
const states = ['draft', 'scheduled', 'published', 'paused', 'archived'] as const;
const kinds = ['institutional', 'seasonal', 'city-event', 'restaurant', 'promotion', 'club'] as const;
const presets = ['territorio', 'brasa', 'clube'] as const;
const occasions = ['almoco', 'lanche', 'pizza', 'cafe'] as const;
export const CAMPAIGN_MEDIA_LIMITS = { bytes: 500_000, minSide: 160, maxSide: 1600 } as const;

export type HomeCampaign = {
  id: string; internalName: string; contentVersion: number;
  kind: typeof kinds[number]; state: typeof states[number];
  beginsAt?: string; endsAt?: string; timeZone: string;
  cities?: readonly string[]; categories?: readonly string[];
  dailyWindow?: HomeEditorialHighlight['window'];
  priority: number; position: number;
  title: string; description?: string; badge?: string; accessibleText: string; demo: boolean;
  /** Omitted by previous v1 manifests; full-art has no motion tracks. */
  presentation?: 'template' | 'full-art';
  template: EditorialTone; motionPreset: EditorialTone;
  /** Trusted data selects a bundled recipe, never executable transforms. */
  choreography?: CampaignChoreographyId;
  artworkSlot: EditorialArtwork; holdMs: number;
  layers: { product: CampaignMedia };
  staticAlternative: { local: CampaignArtwork };
  cta: HomeEditorialHighlight['cta'];
};

export type HomeCampaignManifest = { schemaVersion: 1; campaigns: readonly HomeCampaign[] };
export const EMPTY_HOME_CAMPAIGNS: HomeCampaignManifest = { schemaVersion: 1, campaigns: [] };

const string = (value: unknown, limit: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= limit && !/[\u0000-\u001f\u007f<>]/.test(value);
const integer = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
const own = (value: object, key: PropertyKey) => Object.prototype.hasOwnProperty.call(value, key);
const allowed = <T extends string>(value: unknown, values: readonly T[]): value is T =>
  typeof value === 'string' && values.some(item => item === value);
const shape = (value: unknown, keys: readonly string[]): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).every(key => keys.includes(key));
const list = (value: unknown): value is string[] => Array.isArray(value) && value.length > 0 && value.length <= 30 && value.every(item => string(item, 75));
const validTimeZone = (value: unknown): value is string => {
  if (!string(value, 70)) return false;
  try { new Intl.DateTimeFormat('pt-BR', { timeZone: value }); return true; } catch { return false; }
};

function timestamp(value: unknown) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return NaN;
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  const calendar = new Date(Date.UTC(year, month - 1, day));
  if (year !== calendar.getUTCFullYear() || month !== calendar.getUTCMonth() + 1 || day !== calendar.getUTCDate() ||
      Number(value.slice(11, 13)) > 23) return NaN;
  return Date.parse(value);
}

function localMedia(value: unknown): value is { local: CampaignArtwork } {
  return shape(value, ['local']) && typeof value.local === 'string' && own(CAMPAIGN_ARTWORK, value.local);
}

function validMedia(value: unknown, origins: readonly string[]): value is CampaignMedia {
  if (localMedia(value)) return true;
  if (!shape(value, ['url', 'mime', 'width', 'height', 'bytes']) || !string(value.url, 300) ||
      !integer(value.width, CAMPAIGN_MEDIA_LIMITS.minSide, CAMPAIGN_MEDIA_LIMITS.maxSide) || !integer(value.height, CAMPAIGN_MEDIA_LIMITS.minSide, CAMPAIGN_MEDIA_LIMITS.maxSide) || !integer(value.bytes, 1, CAMPAIGN_MEDIA_LIMITS.bytes)) return false;
  const extension = value.mime === 'image/webp' ? 'webp' : value.mime === 'image/png' ? 'png' : value.mime === 'image/jpeg' ? 'jpe?g' : '';
  if (!extension) return false;
  try {
    const uri = new URL(value.url);
    return uri.protocol === 'https:' && origins.includes(uri.origin) && !uri.username && !uri.password &&
      !uri.search && !uri.hash && new RegExp('^/campaign-media/[a-z0-9_-]{8,80}\\.' + extension + '$').test(uri.pathname);
  } catch { return false; }
}

export function validHomeCampaign(value: unknown, trustedOrigins: readonly string[] = []): value is HomeCampaign {
  if (!shape(value, ['id','internalName','contentVersion','kind','state','beginsAt','endsAt','timeZone','cities','categories',
    'dailyWindow','priority','position','title','description','badge','accessibleText','demo','presentation','template','motionPreset','choreography',
    'artworkSlot','holdMs','layers','staticAlternative','cta'])) return false;
  if (!string(value.id, 64) || !/^[a-z0-9][a-z0-9-]+$/.test(value.id) || !string(value.internalName, 80) ||
      !integer(value.contentVersion, 1, 1_000_000) || !allowed(value.kind, kinds) || !allowed(value.state, states) ||
      !validTimeZone(value.timeZone) || (value.cities !== undefined && !list(value.cities)) ||
      (value.categories !== undefined && !list(value.categories))) return false;
  const begin = value.beginsAt === undefined ? -Infinity : timestamp(value.beginsAt);
  const end = value.endsAt === undefined ? Infinity : timestamp(value.endsAt);
  if (!(begin < end) || (value.state === 'scheduled' && !Number.isFinite(begin)) ||
    (value.kind === 'seasonal' && (!Number.isFinite(begin) || !Number.isFinite(end)))) return false;
  if (value.dailyWindow !== undefined && (!shape(value.dailyWindow, ['start', 'end']) || !integer(value.dailyWindow.start, 0, 1439) ||
      !integer(value.dailyWindow.end, 0, 1440) || value.dailyWindow.start === value.dailyWindow.end)) return false;
  if (!integer(value.priority, 0, 100) || !integer(value.position, 0, 100) || !string(value.title, 48) ||
      (value.description !== undefined && !string(value.description, 52)) || (value.badge !== undefined && !string(value.badge, 27)) ||
      !string(value.accessibleText, 180) || typeof value.demo !== 'boolean' ||
      !allowed(value.template, presets) || !allowed(value.motionPreset, presets) ||
      !allowed(value.artworkSlot, ['burger', 'cuscuz', 'cafe']) || !integer(value.holdMs, 4_000, 9_000)) return false;
  if (value.presentation !== undefined && !allowed(value.presentation, ['template', 'full-art'])) return false;
  if (value.choreography !== undefined && (!isCampaignChoreographyId(value.choreography) || value.presentation === 'full-art')) return false;
  // This format is deliberately local/demo-only until the Campaign Studio rollout.
  if (value.presentation === 'full-art' && (!value.demo || !shape(value.layers, ['product']) || !localMedia(value.layers.product))) return false;
  // Checkout, pricing, paid ads and free-text URLs are not exposed by this manifest.
  if ((value.kind === 'promotion' || value.kind === 'seasonal') && !value.demo) return false;
  return shape(value.cta, ['label','to','occasion']) && string(value.cta.label, 24) &&
    (value.cta.to === 'guide' || value.cta.to === 'club') &&
    (value.cta.occasion === undefined || (value.cta.to === 'guide' && allowed(value.cta.occasion, occasions))) &&
    shape(value.layers, ['product']) && validMedia(value.layers.product, trustedOrigins) && localMedia(value.staticAlternative);
}

/** Atomic validation: never publish a partial or duplicated refresh. */
export function parseHomeCampaignManifest(payload: unknown, trustedOrigins: readonly string[] = []): HomeCampaignManifest | null {
  if (typeof payload === 'string') {
    if (payload.length > 40_000) return null;
    try { payload = JSON.parse(payload); } catch { return null; }
  }
  if (!shape(payload, ['schemaVersion','campaigns']) || payload.schemaVersion !== 1 || !Array.isArray(payload.campaigns) ||
      payload.campaigns.length > 16 || !payload.campaigns.every(entry => validHomeCampaign(entry, trustedOrigins))) return null;
  if (new Set(payload.campaigns.map(({ id }) => id)).size !== payload.campaigns.length) return null;
  return { schemaVersion: 1, campaigns: payload.campaigns };
}

/** Use only a validated snapshot. Active results are still rechecked by the same clock while offline. */
export function replaceHomeCampaignSnapshot(lastGood: HomeCampaignManifest, payload: unknown, trustedOrigins: readonly string[] = []) {
  return parseHomeCampaignManifest(payload, trustedOrigins) ?? lastGood;
}

const convert = (entry: HomeEditorialHighlight, position: number): HomeCampaign => ({
  id: entry.id, internalName: entry.title, contentVersion: 1,
  kind: entry.promotion ? 'promotion' : entry.cta.to === 'club' ? 'club' : 'institutional',
  state: 'published', timeZone, cities: entry.cities, categories: entry.categories, dailyWindow: entry.window,
  priority: 0, position, title: entry.title, description: entry.subtitle, badge: entry.badge,
  accessibleText: entry.title, demo: Boolean(entry.promotion), template: entry.tone, motionPreset: entry.tone,
  artworkSlot: entry.artwork, holdMs: HOME_PUBLIC_CAMPAIGN_HOLD_MS,
  layers: { product: { local: entry.artwork } }, staticAlternative: { local: entry.artwork }, cta: entry.cta,
});

export const BUNDLED_HOME_CAMPAIGNS: HomeCampaignManifest = { schemaVersion: 1, campaigns: HOME_EDITORIAL_HIGHLIGHTS.map(convert) };

export type ResolvedHomeCampaign = HomeEditorialHighlight & {
  contentVersion: number; accessibleText: string; motionPreset: EditorialTone; holdMs: number;
  choreography?: CampaignChoreographyId;
  presentation: 'template' | 'full-art'; demo: boolean;
  product: CampaignMedia; fallback: CampaignArtwork;
};

export function resolveHomeCampaigns(source: HomeCampaignManifest, context: {
  city: string; categories: readonly string[]; at: Date | null; hideClub?: boolean; multiPreview?: boolean;
}): ResolvedHomeCampaign[] {
  const now = context.at?.getTime() ?? null;
  if (now !== null && !Number.isFinite(now)) return [];
  return source.campaigns.flatMap((entry): ResolvedHomeCampaign[] => {
    if (entry.state !== 'published' && entry.state !== 'scheduled') return [];
    if (now === null) {
      // Server/first frame can render evergreen content, never timed content on an unknown clock.
      if (entry.beginsAt || entry.endsAt || entry.dailyWindow) return [];
    } else if ((entry.beginsAt && now < timestamp(entry.beginsAt)) || (entry.endsAt && now >= timestamp(entry.endsAt))) return [];
    if (context.hideClub && (entry.kind === 'club' || entry.cta.to === 'club')) return [];
    const highlight: ResolvedHomeCampaign = {
      id: entry.id, title: entry.title, subtitle: entry.description,
      badge: entry.demo && entry.kind !== 'promotion' ? 'Demonstração' : entry.badge,
      promotion: entry.demo && entry.kind === 'promotion' ? { status: 'demo', fundedBy: 'restaurant' } : undefined,
      cta: entry.cta, tone: entry.template, artwork: entry.artworkSlot, cities: entry.cities,
      categories: entry.categories, window: entry.dailyWindow, contentVersion: entry.contentVersion,
      accessibleText: entry.accessibleText, motionPreset: entry.motionPreset, choreography: entry.choreography, holdMs: entry.holdMs,
      presentation: entry.presentation ?? 'template', demo: entry.demo,
      product: entry.layers.product, fallback: entry.staticAlternative.local,
    };
    const localMinute = entry.dailyWindow && context.at ? localEditorialMinute(context.at, entry.timeZone) : undefined;
    return listHomeEditorial([highlight], { ...context, localMinute }).length ? [highlight] : [];
  }).sort((a, b) => {
    const first = source.campaigns.find(({ id }) => id === a.id)!;
    const second = source.campaigns.find(({ id }) => id === b.id)!;
    return second.priority - first.priority || first.position - second.position || first.id.localeCompare(second.id);
  }).slice(0, context.multiPreview ? 6 : 4); // Even the six preview targets fit at 44 px each on a 320 px screen.
}

/** Wake at the next validity boundary or the next whole minute for daily windows. */
export function nextHomeCampaignBoundary(source: HomeCampaignManifest, now: number): number | null {
  if (!Number.isFinite(now)) return null;
  const future = source.campaigns.flatMap(entry => {
    if (entry.state !== 'scheduled' && entry.state !== 'published') return [];
    return [entry.beginsAt && timestamp(entry.beginsAt), entry.endsAt && timestamp(entry.endsAt),
      entry.dailyWindow && now + (60_000 - now % 60_000)];
  }).filter((candidate): candidate is number => typeof candidate === 'number' && Number.isFinite(candidate) && candidate > now);
  return future.length ? Math.min(...future) : null;
}
