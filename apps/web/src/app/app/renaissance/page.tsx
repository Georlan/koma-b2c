import { notFound } from 'next/navigation';
import { Renaissance } from './Renaissance';

export const metadata = { title: 'KÔMI • Caderno de sabores | QA', robots: { index: false, follow: false } };

export default async function ConsumerPreview({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  if (process.env.NODE_ENV !== 'development' && process.env.KOMI_RENAISSANCE_QA !== '1') notFound();
  const studyAllowed = process.env.NODE_ENV === 'development' || process.env.KOMI_RENAISSANCE_GUIDE_STUDY === '1';
  const guideStudy = studyAllowed && (await searchParams)['estudo-guia'] === '1';
  return <Renaissance guideStudy={guideStudy} />;
}
