import { notFound } from 'next/navigation';
import MotionLab from './MotionLab';

export const dynamic = 'force-dynamic';
export default function Page() {
  if (process.env.NODE_ENV === 'production' && process.env.KOMA_ALLOW_DEV_HUB !== 'true') notFound();
  return <MotionLab />;
}
