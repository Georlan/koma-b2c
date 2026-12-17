import { notFound } from 'next/navigation';
import { Renaissance } from './Renaissance';

export const metadata = { title: 'KÔMI • Caderno de sabores | QA', robots: { index: false, follow: false } };

export default function ConsumerPreview() {
  if (process.env.NODE_ENV !== 'development' && process.env.KOMI_RENAISSANCE_QA !== '1') notFound();
  return <Renaissance />;
}
