export type LocalOpeningVariant = 'preview' | 'mobile-v2';

/** Admit only the isolated QA route. Real routes/QR parameters always retain priority. */
export function getLocalOpeningVariant(path: string, query: Record<string, unknown>): LocalOpeningVariant | null {
  if (path !== '/' || Object.keys(query).length !== 1) return null;
  return query.abertura === 'preview' || query.abertura === 'mobile-v2' ? query.abertura : null;
}

/** Only an explicit QA app link can repeat the short preview; tab/refocus events cannot. */
export function isRepeatMobileOpeningLink(url: string) {
  return /^komalocal:\/{0,3}\?abertura=mobile-v2$/.test(url);
}
