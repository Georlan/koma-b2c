import { Redirect } from 'expo-router';

/** Explicit QA entry. Never use this route to redirect an operational or QR link. */
export default function OpeningPreviewRoute() {
  return <Redirect href={{ pathname: '/', params: { abertura: 'preview' } }} />;
}
