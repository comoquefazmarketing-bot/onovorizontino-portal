import type { Metadata } from 'next';
import QuemEoTigre from '@/components/tigre-fc/quem-e/QuemEoTigre';
import BoasVindas from '@/components/tigre-fc/quem-e/BoasVindas';
import MateriasDoPortal from '@/components/tigre-fc/MateriasDoPortal';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Quem é o Tigre? · Desafio diário | Tigre FC',
  description: 'Descubra o jogador do FURIA Novorizontino do dia em até 6 chutes. Novo desafio todo dia à meia-noite.',
  // O resto do Tigre FC fica fora do Google; o desafio diário entra, porque é conteúdo aberto e buscado.
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://www.onovorizontino.com.br/tigre-fc/quem-e' },
  openGraph: {
    title: 'Quem é o Tigre? 🐯 Desafio diário',
    description: 'Será que você acerta o jogador do dia em até 6 chutes?',
    images: [{ url: '/tigre-fc/quem-e-og.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', images: ['/tigre-fc/quem-e-og.png'] },
};

export default function Page() {
  return <><h1 className="sr-only">Quem é o Tigre? Desafio diário: descubra o jogador do FURIA Novorizontino</h1><BoasVindas /><QuemEoTigre /><div className="border-t border-white/10 bg-black text-white"><MateriasDoPortal titulo="Agora leia sobre o Tigre" /></div></>;
}
