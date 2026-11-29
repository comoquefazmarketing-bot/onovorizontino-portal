import type { Metadata } from 'next';
import VemOuNaoVem from '@/components/tigre-fc/boatos/VemOuNaoVem';

export const metadata: Metadata = {
  title: 'Vem ou Não Vem? · Mercado do Tigre | Tigre FC',
  description: 'Os boatos do mercado do FURIA Novorizontino: crave se o reforço vem e dispute o ranking Faro de Mercado.',
  openGraph: { title: 'Vem ou Não Vem? 🐯 Mercado do Tigre 2027', description: 'Crave se o reforço vem pro FURIA Novorizontino.' },
};

export default function Page() {
  return <VemOuNaoVem />;
}
