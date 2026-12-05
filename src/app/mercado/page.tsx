// Página do Placar do Mercado: todas as chegadas, saídas e negociações do FURIA Novorizontino para 2027.
import type { Metadata } from 'next';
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
  },
};

export default function PaginaMercado() {
  return (
    <main className="min-h-screen bg-bg">
      <div className="mx-auto max-w-6xl px-5 pt-6 text-xs text-zinc-500">
        <Link href="/" className="hover:text-yellow-500">Início</Link> · <span className="text-zinc-400">Mercado 2027</span>
      </div>
      <PlacarMercado variante="pagina" />
      <Footer />
    </main>
  );
}
