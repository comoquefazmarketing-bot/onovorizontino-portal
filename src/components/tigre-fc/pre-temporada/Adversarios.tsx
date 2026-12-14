'use client';
// Adversários 2027 em abas: Paulistão (estreia em janeiro) e Série A.
import { useState } from 'react';
import Escudo from '@/components/tigre-fc/Escudo';
import { TABELA_PAULISTAO_2027, PAULISTAO_2027, TAG_PAULISTA_LABEL, SERIE_A_2027, SITUACAO_LABEL, SERIE_A_ATUALIZADO_EM } from '@/data/tigre-fc-2027';
import { CLUBE } from '@/data/clube';

const COR_TAG = { casa: 'text-yellow-400', grande: 'text-red-400', interior: 'text-zinc-400', subiu: 'text-green-400' } as const;

export default function Adversarios() {
  const [aba, setAba] = useState<'paulista' | 'seriea'>('paulista');
  return (
    <div>
      <div className="mb-6 inline-flex rounded-full border border-white/10 p-1 text-[11px] font-black uppercase tracking-widest">
        <button type="button" onClick={() => setAba('paulista')} className={`rounded-full px-5 py-2.5 ${aba === 'paulista' ? 'bg-yellow-500 text-black' : 'text-white/60'}`}>Paulistão · janeiro</button>
        <button type="button" onClick={() => setAba('seriea')} className={`rounded-full px-5 py-2.5 ${aba === 'seriea' ? 'bg-yellow-500 text-black' : 'text-white/60'}`}>Série A 2027</button>
      </div>

      {aba === 'paulista' ? (
        <>
          <p className="mb-6 max-w-2xl text-zinc-400">
            A primeira competição com o nome FURIA Novorizontino. Estreia no dia 10 de janeiro contra o Corinthians, fora de
            casa, e o Jorjão recebe a torcida já no dia 13, contra o Capivariano.
          </p>
          <h3 className="mb-3 text-sm font-black uppercase tracking-widest text-yellow-500">Tabela do Tigre · 1ª fase</h3>
          <ol className="mb-8 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
            {TABELA_PAULISTAO_2027.map((j) => {
              const [, m, d] = j.data.split('-');
              return (
                <li key={j.rodada} className={`flex min-w-0 items-center gap-3 rounded-xl border px-3 py-3 sm:gap-4 sm:px-4 ${j.mando === 'casa' ? 'border-yellow-500/40 bg-yellow-500/[.06]' : 'border-white/10 bg-white/[.03]'}`}>
                  <span className="w-11 shrink-0 text-center">
                    <b className="block text-xl font-black italic leading-none">{d}/{m}</b>
                    <span className="text-[10px] font-black uppercase text-zinc-500">{j.diaSemana}</span>
                  </span>
                  <Escudo nome={j.adversario} tamanho={36} />
                  <span className="min-w-0 flex-1">
                    <span className="sr-only">{j.mando === 'casa' ? `${CLUBE} x ${j.adversario}` : `${j.adversario} x ${CLUBE}`}</span>
                    <span aria-hidden="true" className="flex items-center gap-2">
                      <span className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest ${j.mando === 'casa' ? 'bg-yellow-500 text-black' : 'bg-white/10 text-zinc-300'}`}>{j.mando === 'casa' ? 'Jorjão' : 'Fora'}</span>
                      <span className="whitespace-nowrap text-[10px] font-black uppercase tracking-widest text-zinc-500">{j.rodada}ª rodada</span>
                    </span>
                    <span aria-hidden="true" className="mt-1 block text-[15px] font-black uppercase leading-tight [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden sm:text-base">{j.adversario}</span>
                  </span>
                  <a href="/tigre-fc/escalar" aria-label={`Escalar para o jogo contra ${j.adversario}`}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-yellow-500/40 text-yellow-500 sm:h-auto sm:w-auto sm:rounded-none sm:border-0 sm:py-3 sm:pl-1 sm:text-[10px] sm:font-black sm:uppercase sm:tracking-widest">
                    <span className="hidden sm:inline">Escalar →</span>
                    <svg className="sm:hidden" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </a>
                </li>
              );
            })}
          </ol>
          <p className="-mt-5 mb-8 text-xs text-zinc-500">Tabela divulgada pela FPF em 25/11/2026. Horários e estádios ainda serão definidos. Os 8 melhores vão às quartas; os 2 últimos caem para a A2.</p>
          <h3 className="mb-3 text-sm font-black uppercase tracking-widest text-zinc-400">Os 16 do Paulistão</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {PAULISTAO_2027.map((c, i) => (
              <div key={c.nome}
                className={`tfc-adv relative overflow-hidden rounded-xl border px-4 py-4 ${c.tag === 'casa' ? 'border-yellow-500 bg-yellow-500/10' : 'border-white/10 bg-white/[.03]'}`}
                style={{ animationDelay: `${i * 0.03}s` }}>
                {c.tag !== 'casa' && <span className="absolute right-3 top-3 text-[10px] font-black italic text-white/20">VS</span>}
                <Escudo nome={c.nome} tamanho={44} className="mb-2" />
                <div className="font-black uppercase leading-tight">{c.nome}</div>
                <div className="mt-1 text-[11px] text-zinc-500">{c.cidade}</div>
                <div className={`mt-2 text-[10px] font-black uppercase tracking-wider ${COR_TAG[c.tag]}`}>{TAG_PAULISTA_LABEL[c.tag]}</div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="mb-6 max-w-2xl text-zinc-400">
            A primeira Série A da história do clube. Remo e Chapecoense já caíram; mais dois rebaixados saem da última rodada
            de 2026, e a quarta vaga do acesso sai entre Fortaleza e Criciúma.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {SERIE_A_2027.map((c) => (
              <div key={c.nome} className={`rounded-xl border px-3 py-3 ${c.nome === CLUBE ? 'border-yellow-500 bg-yellow-500/10' : 'border-white/10 bg-white/[.03]'}`}>
                <Escudo nome={c.nome} tamanho={36} className="mb-2" />
                <div className="text-sm font-black uppercase leading-tight">{c.nome}</div>
                <div className={`mt-1 text-[10px] font-bold ${c.situacao === 'subiu' ? 'text-green-400' : c.situacao === 'garantido' ? 'text-zinc-500' : 'text-orange-400'}`}>
                  {c.uf} · {SITUACAO_LABEL[c.situacao]}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-zinc-600">Situação em {SERIE_A_ATUALIZADO_EM}. A lista fecha depois da última rodada da Série A 2026.</p>
        </>
      )}
    </div>
  );
}
