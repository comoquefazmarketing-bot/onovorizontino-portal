// Elenco 2027: índice das páginas de jogador.
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import Link from 'next/link';
import { ELENCO_2027, POSICAO_LABEL, type Posicao } from '@/data/tigre-fc-2027';
import { CLUBE } from '@/data/clube';

export const metadata: Metadata = {
  title: `Elenco do ${CLUBE} 2027: jogadores, números e notas da torcida | Portal O Novorizontino`,
  description: `Conheça todos os jogadores do elenco do ${CLUBE} para 2027: posição, camisa, contrato, notícias e as notas da torcida.`,
  alternates: { canonical: 'https://www.onovorizontino.com.br/elenco' },  ...compartilhamento({ titulo: `Elenco do ${CLUBE} 2027`, descricao: `Conheça todos os jogadores do elenco do ${CLUBE} para 2027: posição, camisa, contrato, notícias e as notas da torcida.`, url: 'https://www.onovorizontino.com.br/elenco' }),
};
const ORDEM: Posicao[] = ['GOL', 'LAT', 'ZAG', 'VOL', 'MEI', 'ATA'];

export default function Page() {
  return (
    <main className="min-h-screen bg-[#050505] pb-20 text-white">
      <div className="mx-auto max-w-5xl px-4 pt-10">
        <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">{CLUBE} · Temporada 2027</p>
        <h1 className="mt-1 text-5xl font-black uppercase italic tracking-tighter">Elenco</h1>
        <p className="mt-2 text-sm text-zinc-400">Toque num jogador para ver números, notícias e as notas da torcida. Chegadas e saídas no <Link href="/mercado" className="font-bold text-[#F5C400]">Placar do Mercado</Link>.</p>
        {ORDEM.map((pos) => {
          const lista = ELENCO_2027.filter((a) => a.posicao === pos);
          if (!lista.length) return null;
          return (
            <section key={pos} className="mt-8">
              <h2 className="text-xl font-black uppercase italic text-[#F5C400]">{POSICAO_LABEL[pos]}s</h2>
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {lista.map((a) => (
                  <li key={a.id}><Link href={`/elenco/${a.id}`} className="group block overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[.06] to-transparent hover:border-[#F5C400]/60">
                    <div className="relative aspect-[4/5] bg-zinc-900">
                      {a.foto && <img src={a.foto} alt={a.nome} className="h-full w-full object-cover object-top transition-transform group-hover:scale-105" loading="lazy" />}
                      {a.numero && <span className="absolute left-2 top-2 rounded-sm bg-black/70 px-1.5 text-sm font-black text-[#F5C400]">{a.numero}</span>}
                    </div>
                    <p className="p-3 font-black uppercase italic leading-tight">{a.nome}<span className="block text-[10px] not-italic text-zinc-500">{a.detalhe ?? POSICAO_LABEL[a.posicao]}</span></p>
                  </Link></li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
