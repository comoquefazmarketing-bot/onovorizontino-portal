import type { Metadata } from 'next';
import PainelJogador from '@/components/tigre-fc/jogador/PainelJogador';

export const metadata: Metadata = { title: 'Meu perfil | Tigre FC', robots: { index: false } };

export default function Page() {
  return <PainelJogador />;
}
