import type { Metadata } from 'next';
import QuemEoTigre from '@/components/tigre-fc/quem-e/QuemEoTigre';
import BoasVindas from '@/components/tigre-fc/quem-e/BoasVindas';

export const metadata: Metadata = {
  title: 'Quem é o Tigre? · Desafio diário | Tigre FC',
  description: 'Descubra o jogador do FURIA Novorizontino do dia em até 6 chutes. Novo desafio todo dia à meia-noite.',
  openGraph: {
    title: 'Quem é o Tigre? 🐯 Desafio diário',
    description: 'Será que você acerta o jogador do dia em até 6 chutes?',
    images: [{ url: '/tigre-fc/quem-e-og.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', images: ['/tigre-fc/quem-e-og.png'] },
};

export default function Page() {
  return <><BoasVindas /><QuemEoTigre /></>;
}
