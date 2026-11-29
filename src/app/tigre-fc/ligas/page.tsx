import type { Metadata } from 'next';
import Ligas from '@/components/tigre-fc/ligas/Ligas';

export const metadata: Metadata = { title: 'Ligas | Tigre FC' };

export default function Page() {
  return <Ligas />;
}
