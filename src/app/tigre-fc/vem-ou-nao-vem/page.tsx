import type { Metadata } from 'next';
import { OG_PADRAO } from '@/lib/seo/og';
import VemOuNaoVem from '@/components/tigre-fc/boatos/VemOuNaoVem';

export const metadata: Metadata = {
  title: 'Vem ou Não Vem? · Mercado do Tigre | Tigre FC',
  description: 'Os boatos do mercado do FURIA Novorizontino: crave se o reforço vem e dispute o ranking Faro de Mercado.',
  openGraph: { title: 'Vem ou Não Vem? 🐯 Mercado do Tigre 2027', description: 'Crave se o reforço vem pro FURIA Novorizontino.', images: [OG_PADRAO] },
  twitter: { card: 'summary_large_image', images: [OG_PADRAO.url] },
};

export default function Page() {
  return <VemOuNaoVem />;
}
