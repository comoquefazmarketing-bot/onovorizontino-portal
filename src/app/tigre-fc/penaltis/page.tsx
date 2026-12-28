import type { Metadata } from 'next';
import Penaltis from '@/components/tigre-fc/penaltis/Penaltis';

export const metadata: Metadata = {
  title: 'Pênalti no Jorjão — Tigre FC | O Novorizontino',
  description: 'Cinco cobranças no Jorjão: arraste para chutar, curve para dar efeito e vença o goleiro.',
};

export default function PenaltisPage() {
  return <Penaltis />;
}
