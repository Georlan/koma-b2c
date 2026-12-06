import { isEntryV1Preview } from '@koma-b2c/domain/entry-v1';
import { isEntryV2Preview } from '@koma-b2c/domain/entry-v2';
import { isEntryV21Preview } from '@koma-b2c/domain/entry-v21';

export type NativeEntryV2Variant = 'v2' | 'v2.1';
export type LocalOpeningVariant = 'preview' | 'mobile-v2' | 'v1' | NativeEntryV2Variant;

/** Admit only the isolated QA route. Real routes/QR parameters always retain priority. */
export function getLocalOpeningVariant(path: string, query: Record<string, unknown>, enableV1 = false, enableV2 = false): LocalOpeningVariant | null {
  if (path !== '/' || Object.keys(query).length !== 1) return null;
  if (isEntryV1Preview(path, query, enableV1)) return 'v1';
  if (isEntryV2Preview(path, query, enableV2)) return 'v2';
  if (isEntryV21Preview(path, query, enableV2)) return 'v2.1';
  return query.abertura === 'preview' || query.abertura === 'mobile-v2' ? query.abertura : null;
}

// Only a launcher start (or an exact root app URL) participates in the normal opening.
export function isPlainNativeLaunch(url: string | null) {
  return url === null || /^komalocal:\/{2,3}$/.test(url);
}

/** Only an explicit QA app link can repeat the short preview; tab/refocus events cannot. */
export function isRepeatMobileOpeningLink(url: string) {
  return /^komalocal:\/{0,3}\?abertura=mobile-v2$/.test(url);
}

export function nativeEntryV2LinkVariant(url: string): NativeEntryV2Variant | null {
  if (url === 'komalocal:///?abertura=v2') return 'v2';
  if (url === 'komalocal:///?abertura=v2.1') return 'v2.1';
  return null;
}

/** Only called with a verified, exact native Linking event. Expo adds these fields on warm routing. */
export function canApplyWarmEntryV2(path: string, query: Record<string, unknown>, variant: NativeEntryV2Variant) {
  if (path !== '/') return false;
  const keys = Object.keys(query);
  return (keys.length === 1 && query.abertura === variant) ||
    (keys.length === 4 && query.abertura === variant && query.pop === true &&
      query.initial === true && query.path === `?abertura=${variant}`);
}

export type NativeEntryV2Intent = { id: number; variant: NativeEntryV2Variant; receivedAt: number };
export const NATIVE_ENTRY_WARM_TTL_MS = 1600;
let warmSequence = 0;
let pendingWarmIntent: NativeEntryV2Intent | null = null;

// The router can remount its root after a native intent. Keep only a short-lived, process-local QA
// signal, not a persisted preference or a route override.
export function rememberNativeEntryV2Link(url: string, receivedAt = Date.now()) {
  const variant = nativeEntryV2LinkVariant(url);
  pendingWarmIntent = variant ? { id: ++warmSequence, variant, receivedAt } : null;
  return pendingWarmIntent;
}

export function readNativeEntryV2Link(now = Date.now()) {
  if (pendingWarmIntent && now - pendingWarmIntent.receivedAt <= NATIVE_ENTRY_WARM_TTL_MS) return pendingWarmIntent;
  pendingWarmIntent = null;
  return null;
}

export function consumeNativeEntryV2Link(id: number) {
  if (pendingWarmIntent?.id === id) pendingWarmIntent = null;
}

export function createNativeEntryInitialLinkReader() {
  let checked = false;
  return (read: () => string | null): NativeEntryV2Variant | null => {
    if (checked) return null;
    checked = true;
    try {
      const url = read();
      return url ? nativeEntryV2LinkVariant(url) : null;
    } catch {
      // A preview must never stop routing if the native module or initial URL is unavailable.
      return null;
    }
  };
}

export const takeNativeEntryInitialLink = createNativeEntryInitialLinkReader();
