// Elenco 2027: índice das páginas de jogador.
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import Link from 'next/link';
import { ELENCO_2027, POSICAO_LABEL, POSICAO_PLURAL, type Posicao } from '@/data/tigre-fc-2027';
import { jsonLdSeguro } from '@/lib/html-seguro';
import { CLUBE } from '@/data/clube';
import UltimasDoAssunto from '@/components/portal/UltimasDoAssunto';

export const metadata: Metadata = {
  // Search Console (28 dias até 20/12): "jogadores de novorizontino" teve 147 impressões em 8º e nenhum clique.
  // O título passa a começar pelo que a torcida digita.
  title: `Jogadores do Novorizontino 2027: elenco completo do ${CLUBE} | O Novorizontino`,
  description: `Todos os jogadores do Novorizontino para 2027: elenco do ${CLUBE} por posição, número da camisa, contrato, reforços e as últimas notícias de cada um.`,
  alternates: { canonical: 'https://www.onovorizontino.com.br/elenco' },  ...compartilhamento({ titulo: `Elenco do ${CLUBE} 2027`, descricao: `Conheça todos os jogadores do elenco do ${CLUBE} para 2027: posição, camisa, contrato, notícias e as notas da torcida.`, url: 'https://www.onovorizontino.com.br/elenco' }),
};
const ORDEM: Posicao[] = ['GOL', 'LAT', 'ZAG', 'VOL', 'MEI', 'ATA'];

const SITE = 'https://www.onovorizontino.com.br';

// Dados estruturados: o time e cada jogador (Person), para o Google ligar o elenco às páginas de jogador.
const ld = {
  '@context': 'https://schema.org', '@type': 'SportsTeam', name: CLUBE, sport: 'Futebol', url: `${SITE}/elenco`,
  athlete: ELENCO_2027.map((a) => ({
    '@type': 'Person', name: a.nome, url: `${SITE}/elenco/${a.id}`, ...(a.foto ? { image: `${SITE}${a.foto}` } : {}),
    jobTitle: `Jogador de futebol (${POSICAO_LABEL[a.posicao]})`,
  })),
};

export default function Page() {
  const setores = ORDEM.map((pos) => ({ pos, lista: ELENCO_2027.filter((a) => a.posicao === pos) })).filter((s) => s.lista.length);
  const reforcos = ELENCO_2027.filter((a) => a.status === 'reforco').length;
  return (
    <main className="min-h-screen bg-[#050505] pb-20 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(ld) }} />
      <div className="mx-auto max-w-5xl px-4 pt-10">
        <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">{CLUBE} · Temporada 2027</p>
        <h1 className="mt-1 text-5xl font-black uppercase italic tracking-tighter">Elenco 2027</h1>
        <p className="mt-2 text-sm text-zinc-400">Os {ELENCO_2027.length} jogadores do Novorizontino para 2027, por posição. Toque num jogador para ver números, notícias e as notas da torcida.</p>
        <Link href="/mercado" className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#F5C400]/50 bg-[#F5C400]/10 px-4 py-2.5 text-xs font-black uppercase tracking-widest text-[#F5C400] hover:bg-[#F5C400]/20">
          Chegadas e saídas no Placar do Mercado →
        </Link>

        {/* Atalhos por setor: no celular, evita rolar a página inteira atrás de um nome */}
        <nav aria-label="Setores do elenco" className="sticky z-30 -mx-4 mt-6 border-y border-white/10 bg-[#050505]/95 px-4 py-2 backdrop-blur" style={{ top: 'var(--shell-top, 64px)' }}>
          <ul className="no-scrollbar flex gap-2 overflow-x-auto">
            {setores.map(({ pos, lista }) => (
              <li key={pos} className="shrink-0"><a href={`#${pos.toLowerCase()}`} className="block rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-black uppercase tracking-widest text-zinc-300 hover:border-[#F5C400] hover:text-[#F5C400]">{POSICAO_PLURAL[pos]} <span className="text-zinc-500">{lista.length}</span></a></li>
            ))}
            {reforcos > 0 && <li className="shrink-0"><span className="block rounded-full bg-[#F5C400] px-3 py-1.5 text-[11px] font-black uppercase tracking-widest text-black">{reforcos} reforços 2027</span></li>}
          </ul>
        </nav>

        {setores.map(({ pos, lista }) => (
          <section key={pos} id={pos.toLowerCase()} className="mt-8 scroll-mt-36">
            <h2 className="text-xl font-black uppercase italic text-[#F5C400]">{POSICAO_PLURAL[pos]}</h2>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {lista.map((a) => (
                <li key={a.id}><Link href={`/elenco/${a.id}`} className="group block overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[.06] to-transparent transition hover:-translate-y-0.5 hover:border-[#F5C400]/60">
                  <div className="relative aspect-[4/5] bg-white">
                    {a.foto
                      ? <img src={a.foto} alt={a.nome} className="h-full w-full object-cover object-top transition-transform group-hover:scale-105" loading="lazy" />
                      : <img src="/tigre-fc/card-vazio.webp" alt="" className="absolute inset-[15%] h-[70%] w-[70%] object-contain opacity-60" loading="lazy" />}
                    {/* Número sempre no mesmo lugar: "—" enquanto o clube não divulga */}
                    <span className="absolute left-2 top-2 min-w-7 rounded-sm bg-black/75 px-1.5 text-center text-sm font-black tabular-nums text-[#F5C400]" title={a.numero ? `Camisa ${a.numero}` : 'Número ainda não divulgado'}>{a.numero ?? '—'}</span>
                    {a.status === 'reforco' && <span className="absolute right-2 top-2 rounded-sm bg-[#F5C400] px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-black">Reforço</span>}
                  </div>
                  <div className="flex items-end gap-2 p-3">
                    <p className="min-w-0 flex-1 font-black uppercase italic leading-tight">{a.nome}<span className="block text-[10px] not-italic text-zinc-500">{a.detalhe ?? POSICAO_LABEL[a.posicao]}</span></p>
                    <span aria-hidden className="shrink-0 text-lg font-black text-zinc-600 transition-colors group-hover:text-[#F5C400]">›</span>
                  </div>
                </Link></li>
              ))}
            </ul>
          </section>
        ))}
        <UltimasDoAssunto assunto="mercado" titulo="Últimas do mercado do Tigre" />
      </div>
    </main>
  );
}
