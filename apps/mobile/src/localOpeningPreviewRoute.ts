import { isEntryV1Preview } from '@koma-b2c/domain/entry-v1';
import { isEntryV2Preview } from '@koma-b2c/domain/entry-v2';

export type LocalOpeningVariant = 'preview' | 'mobile-v2' | 'v1' | 'v2';

/** Admit only the isolated QA route. Real routes/QR parameters always retain priority. */
export function getLocalOpeningVariant(path: string, query: Record<string, unknown>, enableV1 = false, enableV2 = false): LocalOpeningVariant | null {
  if (path !== '/' || Object.keys(query).length !== 1) return null;
  if (isEntryV1Preview(path, query, enableV1)) return 'v1';
  if (isEntryV2Preview(path, query, enableV2)) return 'v2';
  return query.abertura === 'preview' || query.abertura === 'mobile-v2' ? query.abertura : null;
}

/** Only an explicit QA app link can repeat the short preview; tab/refocus events cannot. */
export function isRepeatMobileOpeningLink(url: string) {
  return /^komalocal:\/{0,3}\?abertura=mobile-v2$/.test(url);
}
