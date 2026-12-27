'use client';
// Página de ranking do Tigre FC com cara de game de console: HUD, abas, pódio em painéis,
// classificação com emblemas de patente e a linha do próprio torcedor fixa no rodapé.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import BotaoGoogle from './BotaoGoogle';
import BotaoDenunciar from './BotaoDenunciar';
import BuscarTorcedor from './BuscarTorcedor';
import CompartilharRanking from './CompartilharRanking';
import EmblemaPatente from './EmblemaPatente';
import RankingPontos from '@/components/tigre-fc/rodada/RankingPontos';
import { PodioGame, LinhaGame, useRankingXp, TIER_CYBER, type ItemRanking } from './PlacarTorcida';
import { PATENTES, nivelDe, patenteDe, rotuloPatente } from '@/lib/tigre-fc/progresso';

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;
const ABAS_BASE = [['xp', 'Pré-temporada'], ['geral', 'Geral'], ['rodada', 'Rodada'], ['cidade', 'Cidade']] as const;
type Aba = (typeof ABAS_BASE)[number][0] | 'teste';

type LinhaPontos = { posicao: number; id: string; nome: string; avatar: string | null; pontos: number; xp?: number };
/** Classificação da simulação com bots (só o admin recebe). */
function useRankingTeste() {
  const [lista, setLista] = useState<ItemRanking[]>([]);
  useEffect(() => {
    fetch('/api/tigre-fc/ranking?escopo=geral&competicao=simulacao', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { ranking: [] }))
      .then((d: { ranking?: LinhaPontos[] }) => setLista((d.ranking ?? []).map((l) => {
        const nv = nivelDe(l.xp ?? 0).nivel;
        return { posicao: l.posicao, id: l.id, nome: l.nome, avatar: l.avatar, xp: l.xp ?? 0, nivel: nv, patente: patenteDe(nv).nome, pontos: l.pontos };
      })))
      .catch(() => undefined);
  }, []);
  return lista;
}

export default function RankingPreTemporada() {
  const { lista, eu, logado, atualizar } = useRankingXp();
  const [aba, setAba] = useState<Aba>('xp');
  const teste = useRankingTeste();
  const ABAS: (readonly [Aba, string])[] = teste.length ? [...ABAS_BASE, ['teste', 'Teste 🤖']] : [...ABAS_BASE];
  const meuId = eu?.id ?? null;
  const podio = (lista ?? []).slice(0, 3);
  const resto = (lista ?? []).slice(3);

  return (
    <main className="min-h-screen bg-[#050608] pb-32 text-white">
      {/* HUD */}
      <section className="relative overflow-hidden border-b border-yellow-500/20">
        <img src="/tigre-fc/arena-tigre-fc.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/70 to-[#050608]" />
        <div aria-hidden className="absolute inset-0 opacity-40" style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.04) 0 1px, transparent 1px 4px)' }} />
        <div className="relative mx-auto max-w-3xl px-4 pb-8 pt-10 text-center">
          <span className="inline-flex items-center gap-2 border border-red-500/40 bg-red-500/10 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-red-300" style={{ clipPath: corte(6) }}>
            <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> Ao vivo · Temporada 2027
          </span>
          <h1 className="mt-4 text-[clamp(2.4rem,11vw,4.5rem)] font-black uppercase italic leading-[.85] tracking-tighter">
            Ranking<br /><span className="text-yellow-400 [text-shadow:0_0_30px_rgba(245,196,0,.45)]">da Torcida</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm text-zinc-400">
            Na pré-temporada vale o XP: quem mais joga, sobe. A partir da estreia no Paulistão entram os pontos das rodadas.
          </p>
          {eu?.total ? <p className="mt-2 text-[11px] font-black uppercase tracking-widest text-zinc-500">{eu.total.toLocaleString('pt-BR')} torcedores na disputa</p> : null}
          <CompartilharRanking eu={eu} logado={logado} lista={lista} onDesatualizado={atualizar} />
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4">
        {/* Abas */}
        <div role="tablist" className="no-scrollbar -mt-5 relative flex gap-1 overflow-x-auto border border-white/10 bg-black p-1" style={{ clipPath: corte(10) }}>
          {ABAS.map(([id, rotulo]) => (
            <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => setAba(id)}
              className={`flex-1 shrink-0 px-3 py-2.5 text-[11px] font-black uppercase italic tracking-widest transition-colors ${aba === id ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:text-white'}`}
              style={{ clipPath: corte(6) }}>{rotulo}</button>
          ))}
        </div>
        <BuscarTorcedor />
        <p className="mt-2 text-center text-[10px] font-bold uppercase tracking-widest text-zinc-600">Toque num torcedor para ver o perfil, seguir, mandar moral ou desafiar</p>
        {aba !== 'xp' && aba !== 'teste' && <RankingPontos escopo={aba} />}
        {aba === 'teste' && (
          <div className="mt-6">
            <p className="mb-4 text-center text-[11px] font-black uppercase tracking-widest text-purple-300">Simulação com bots · só o admin vê esta aba</p>
            <PodioGame top={teste.slice(0, 3)} meuId={meuId} grande unidade="pts" />
            {teste.length > 3 && (
              <ol className="mt-2 overflow-hidden border border-white/10 bg-black/60" style={{ clipPath: corte(12) }}>
                {teste.slice(3).map((p) => <LinhaGame key={p.id} p={p} eu={p.id === meuId} unidade="pts" />)}
              </ol>
            )}
          </div>
        )}
      </div>

      <div className={`mx-auto max-w-3xl px-4 ${aba === 'xp' ? '' : 'hidden'}`}>
        {lista === null && <div className="mt-8 h-72 animate-pulse bg-white/5" style={{ clipPath: corte(16) }} />}

        {lista?.length === 0 && (
          <div className="mt-8 border border-white/10 bg-zinc-950 p-10 text-center" style={{ clipPath: corte(16) }}>
            <p className="text-2xl font-black uppercase italic">O topo está livre</p>
            <p className="mt-2 text-zinc-400">Seja o primeiro nome aqui.</p>
            <BotaoGoogle volta="/tigre-fc/ranking" texto="Entrar e pontuar" className="mt-6" />
          </div>
        )}

        {podio.length > 0 && <div className="mt-8"><PodioGame top={podio} meuId={meuId} grande /></div>}

        {resto.length > 0 && (
          <ol className="mt-2 overflow-hidden border border-white/10 bg-black/60" style={{ clipPath: corte(12) }}>
            {resto.map((p) => (
              <LinhaGame key={p.id} p={p} eu={p.id === meuId} extra={<BotaoDenunciar id={p.id} nome={p.nome} meuId={meuId} />} />
            ))}
          </ol>
        )}

        {/* Escada das patentes */}
        <section className="mt-10">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-yellow-500">Progressão</p>
          <h2 className="mt-1 text-2xl font-black uppercase italic">Patentes</h2>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {[...TIER_CYBER].reverse().map((t) => (
              <li key={t.nome} data-tier={t.nome} className="tfc-tier rounded-sm px-2 py-1 text-[10px] font-black uppercase tracking-widest"
                style={{ ['--tier' as string]: t.cor, ['--tier2' as string]: 'cor2' in t ? t.cor2 : t.cor }}>{t.nome} · Nv {t.min || 1}+</li>
            ))}
          </ul>
          <ol className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2">
            {[...PATENTES].reverse().map((p) => {
              const minha = eu?.patente === p.nome;
              return (
                <li key={p.nome} className={`flex w-28 shrink-0 flex-col items-center border px-2 py-4 text-center ${minha ? 'border-yellow-500 bg-yellow-500/10' : 'border-white/10 bg-white/[.03]'}`} style={{ clipPath: corte(10) }}>
                  <EmblemaPatente patente={p.nome} tamanho={52} />
                  <span className="mt-2 text-[11px] font-black uppercase italic leading-tight">{p.nome}</span>
                  <span className="mt-1 text-[9px] font-black uppercase tracking-widest text-zinc-500">{minha ? 'Você está aqui' : `Nível ${p.min}+`}</span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      {/* Você: fixo acima da barra de navegação */}
      {aba === 'xp' && logado && eu?.posicao && (
        <Link href="/tigre-fc/perfil" className="fixed inset-x-0 z-40 border-t border-yellow-500/50 bg-black/95 backdrop-blur" style={{ bottom: 'var(--shell-bottom, 0px)' }}>
          <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
            <span className="w-12 text-center text-2xl font-black italic text-yellow-400">#{eu.posicao}</span>
            <EmblemaPatente patente={eu.patente ?? 'Filhote'} nivel={eu.nivel} tamanho={36} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-black uppercase italic">Você · {eu.nome}</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{eu.patente === 'Fundador' ? 'Fundador' : eu.nivel ? rotuloPatente(eu.nivel) : eu.patente} · Nv {eu.nivel}</span>
            </span>
            <span className="font-black italic tabular-nums text-yellow-400">{(eu.xp ?? 0).toLocaleString('pt-BR')} <span className="text-[10px] text-zinc-500">XP</span></span>
          </div>
        </Link>
      )}
    </main>
  );
}
