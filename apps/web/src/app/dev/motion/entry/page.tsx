import { notFound } from 'next/navigation';
import { EntryLab } from './EntryLab';

export const dynamic = 'force-dynamic';

export default function Page() {
  if (process.env.NODE_ENV === 'production' && process.env.KOMA_ALLOW_DEV_HUB !== 'true') notFound();
  return <EntryLab integratedEnabled={process.env.NEXT_PUBLIC_KOMI_ENTRY_V1_QA === '1'}
    continuousEnabled={process.env.NEXT_PUBLIC_KOMI_ENTRY_V2_QA === '1'} />;
}
