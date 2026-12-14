// Página do Placar do Mercado: todas as chegadas, saídas e negociações do FURIA Novorizontino para 2027.
import type { Metadata } from 'next';
import { OG_PADRAO } from '@/lib/seo/og';
import Link from 'next/link';
import PlacarMercado from '@/components/portal/PlacarMercado';
import Footer from '@/components/layout/Footer';
import { MERCADO_2027 } from '@/data/mercado-2027';

const saidas = MERCADO_2027.filter((m) => m.tipo === 'saida').length;
const chegadas = MERCADO_2027.filter((m) => m.tipo === 'chegada').length;

export const metadata: Metadata = {
  title: 'Mercado da bola do Novorizontino 2027: chegadas e saídas | Portal O Novorizontino',
  description: `Placar atualizado do mercado do FURIA Novorizontino para 2027: ${chegadas} chegadas e ${saidas} saídas, com destinos, negociações e fontes de cada caso.`,
  alternates: { canonical: 'https://www.onovorizontino.com.br/mercado' },
  keywords: ['mercado da bola Novorizontino', 'Novorizontino contratações 2027', 'Novorizontino saídas', 'reforços Novorizontino', 'FURIA Novorizontino elenco 2027'],
  openGraph: {
    title: 'Placar do Mercado · FURIA Novorizontino 2027',
    description: `${chegadas} chegadas e ${saidas} saídas até agora. Veja quem chega, quem sai e quem está em negociação.`,
    url: 'https://www.onovorizontino.com.br/mercado',
    type: 'website',
    locale: 'pt_BR',
    images: [OG_PADRAO],
  },
  twitter: { card: 'summary_large_image', images: [OG_PADRAO.url] },
};

export default function PaginaMercado() {
  return (
    <main className="min-h-screen bg-bg">
      <h1 className="sr-only">Mercado da bola do FURIA Novorizontino 2027: chegadas, saídas e negociações</h1>
      <div className="mx-auto max-w-6xl px-5 pt-6 text-xs text-zinc-500">
        <Link href="/" className="hover:text-yellow-500">Início</Link> · <span className="text-zinc-400">Mercado 2027</span>
      </div>
      <PlacarMercado variante="pagina" />
      <section className="mx-auto max-w-6xl px-5 pb-10">
        <Link href="/tigre-fc/vem-ou-nao-vem" className="group flex flex-col gap-3 overflow-hidden rounded-2xl border border-yellow-500/40 bg-gradient-to-r from-yellow-500/15 via-black to-black p-5 sm:flex-row sm:items-center">
          <span className="text-4xl">🔮</span>
          <span className="flex-1">
            <span className="block text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Tigre FC · grátis</span>
            <span className="block text-xl font-black uppercase italic text-white">Vem ou não vem? Crave quem chega de verdade</span>
            <span className="block text-sm text-zinc-400">Cada palpite vale XP. Acertou, ganha bônus quando o negócio é confirmado ou cai.</span>
          </span>
          <span className="shrink-0 bg-yellow-500 px-5 py-3 text-[11px] font-black uppercase tracking-widest text-black group-hover:bg-white">Dar palpite</span>
        </Link>
      </section>
      <Footer />
    </main>
  );
}
