import type { Metadata } from 'next';
import Penaltis from '@/components/tigre-fc/penaltis/Penaltis';

export const metadata: Metadata = {
  title: 'Faltas no Jorjão — Tigre FC | O Novorizontino',
  description: 'Cinco faltas no Jorjão: vença a barreira com curva e folha seca.',
};

export default function FaltasPage() {
  return <Penaltis modo="falta" />;
}
