import type { Metadata } from 'next';
import Penaltis from '@/components/tigre-fc/penaltis/Penaltis';

export const metadata: Metadata = {
  title: 'Goleiro no Jorjão — Tigre FC | O Novorizontino',
  description: 'Agora você é o goleiro: defenda cinco pênaltis no Jorjão.',
};

export default function GoleiroPage() {
  return <Penaltis modo="goleiro" />;
}
