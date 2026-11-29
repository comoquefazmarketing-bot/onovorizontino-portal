'use client';
// Ranking da pré-temporada (XP) com pódio e a linha do próprio torcedor fixa no rodapé.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Avatar from './Avatar';
import BotaoGoogle from './BotaoGoogle';
import BotaoDenunciar from './BotaoDenunciar';
import RankingPontos from '@/components/tigre-fc/rodada/RankingPontos';
import type { RespostaEu } from './tipos';

type Item = { posicao: number; id: string; nome: string; avatar: string | null; xp: number; nivel: number; patente: string };

export default function RankingPreTemporada() {
  const [lista, setLista] = useState<Item[] | null>(null);
  const [eu, setEu] = useState<RespostaEu | null>(null);
  const [aba, setAba] = useState<'xp' | 'geral' | 'rodada' | 'cidade'>('xp');

  useEffect(() => {
    fetch('/api/tigre-fc/ranking-xp').then((r) => r.json()).then((d) => setLista(d.ranking ?? [])).catch(() => setLista([]));
    fetch('/api/tigre-fc/eu', { cache: 'no-store' }).then((r) => r.json()).then(setEu).catch(() => null);
  }, []);

  const meuId = eu?.logado && !eu.erro ? eu.usuario.id : null;
  const podio = (lista ?? []).slice(0, 3);
  const resto = (lista ?? []).slice(3);

  return (
    <main className="min-h-screen bg-black pb-28 text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <img src="/tigre-fc/arena-tigre-fc.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black" />
        <div className="relative mx-auto max-w-3xl px-6 py-12 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.45em] text-yellow-500">Pré-temporada 2027</p>
          <h1 className="mt-3 text-4xl font-black uppercase italic tracking-tighter md:text-5xl">Ranking da Torcida</h1>
          <p className="mx-auto mt-3 max-w-lg text-zinc-400">XP mede quem mais joga; pontos medem quem mais entende. Os pontos começam na primeira rodada do Paulistão.</p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4">
        <div role="tablist" className="no-scrollbar mt-6 flex gap-2 overflow-x-auto">
          {([['xp', 'XP pré-temporada'], ['geral', 'Pontos · Geral'], ['rodada', 'Última rodada'], ['cidade', 'Minha cidade']] as const).map(([id, rotulo]) => (
            <button key={id} type="button" role="tab" aria-selected={aba === id} onClick={() => setAba(id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-[11px] font-black uppercase tracking-widest ${aba === id ? 'border-yellow-500 bg-yellow-500 text-black' : 'border-white/15 text-zinc-300'}`}>{rotulo}</button>
          ))}
        </div>
        {aba !== 'xp' && <RankingPontos escopo={aba} />}
      </div>

      <div className={`mx-auto max-w-3xl px-4 ${aba === 'xp' ? '' : 'hidden'}`}>
        {lista === null && <div className="mt-10 h-72 animate-pulse rounded-3xl bg-white/5" />}

        {lista?.length === 0 && (
          <div className="mt-10 rounded-3xl border border-white/10 bg-zinc-950 p-10 text-center">
            <p className="text-2xl font-black uppercase italic">O ranking está vazio</p>
            <p className="mt-2 text-zinc-400">Seja o primeiro nome aqui.</p>
            <BotaoGoogle volta="/tigre-fc/ranking" texto="Entrar e pontuar" className="mt-6" />
          </div>
        )}

        {podio.length > 0 && (
          <ol className="mt-10 grid grid-cols-3 items-end gap-3">
            {[podio[1], podio[0], podio[2]].map((p, i) => p && (
              <li key={p.id} className={`flex flex-col items-center rounded-t-3xl border border-b-0 px-2 pb-4 pt-5 text-center ${p.posicao === 1 ? 'border-yellow-500/50 bg-gradient-to-b from-yellow-500/20 to-transparent pb-10' : 'border-white/10 bg-white/[.03]'} ${i === 1 ? '' : 'mt-6'}`}>
                <span className="text-2xl" aria-hidden>{['🥈', '🥇', '🥉'][i]}</span>
                <span className="mt-2"><Avatar src={p.avatar} nome={p.nome} raridade={p.posicao === 1 ? 'lenda' : 'ouro'} tamanho={p.posicao === 1 ? 76 : 60} /></span>
                <span className="mt-2 w-full truncate text-sm font-black uppercase italic">{p.nome}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Nv {p.nivel}</span>
                <span className="mt-1 font-black text-yellow-500">{p.xp.toLocaleString('pt-BR')} XP</span>
              </li>
            ))}
          </ol>
        )}

        {resto.length > 0 && (
          <ol className="divide-y divide-white/5 rounded-b-3xl border border-white/10 bg-zinc-950">
            {resto.map((p) => (
              <li key={p.id} className={`flex items-center gap-4 px-4 py-3 ${p.id === meuId ? 'bg-yellow-500/10' : ''}`}>
                <span className="w-8 text-center font-black text-zinc-500">{p.posicao}</span>
                <Avatar src={p.avatar} nome={p.nome} tamanho={36} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-black">{p.nome}</span>
                  <span className="text-[10px] uppercase tracking-widest text-zinc-500">Nv {p.nivel} · {p.patente}</span>
                </span>
                <span className="font-black text-yellow-500">{p.xp.toLocaleString('pt-BR')}</span>
                <BotaoDenunciar id={p.id} nome={p.nome} meuId={meuId} />
              </li>
            ))}
          </ol>
        )}
      </div>

      {/* Você — fixo acima da toolbar */}
      {aba === 'xp' && eu?.logado && !eu.erro && (
        <Link href="/tigre-fc/perfil" className="fixed inset-x-0 z-40 border-t border-yellow-500/40 bg-black/95 backdrop-blur" style={{ bottom: 'var(--shell-bottom, 0px)' }}>
          <div className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-3">
            <span className="w-10 text-center font-black text-yellow-500">{eu.ranking.posicao ? `#${eu.ranking.posicao}` : '—'}</span>
            <Avatar src={eu.usuario.avatar} nome={eu.usuario.nome} raridade={eu.patente.raridade} tamanho={40} />
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-black">Você</span>
              <span className="text-[10px] uppercase tracking-widest text-zinc-500">Nv {eu.nivel} · {eu.patente.nome}</span></span>
            <span className="font-black text-yellow-500">{eu.xp.toLocaleString('pt-BR')} XP</span>
          </div>
        </Link>
      )}
    </main>
  );
}
