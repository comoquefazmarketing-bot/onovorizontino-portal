'use client';
// Adversários 2027 em abas: Paulistão (estreia em janeiro) e Série A.
import { useState } from 'react';
import { PAULISTAO_2027, TAG_PAULISTA_LABEL, SERIE_A_2027, SITUACAO_LABEL, ATUALIZADO_EM } from '@/data/tigre-fc-2027';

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
            A primeira competição com o nome FURIA Novorizontino. São 15 adversários, com os quatro grandes da capital e
            os clássicos do interior. Juventus e Ferroviária chegam da A2.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {PAULISTAO_2027.map((c, i) => (
              <div key={c.nome}
                className={`tfc-adv relative overflow-hidden rounded-xl border px-4 py-4 ${c.tag === 'casa' ? 'border-yellow-500 bg-yellow-500/10' : 'border-white/10 bg-white/[.03]'}`}
                style={{ animationDelay: `${i * 0.03}s` }}>
                {c.tag !== 'casa' && <span className="absolute right-3 top-3 text-[10px] font-black italic text-white/20">VS</span>}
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
              <div key={c.nome} className={`rounded-xl border px-3 py-3 ${c.nome === 'Novorizontino' ? 'border-yellow-500 bg-yellow-500/10' : 'border-white/10 bg-white/[.03]'}`}>
                <div className="text-sm font-black uppercase leading-tight">{c.nome}</div>
                <div className={`mt-1 text-[10px] font-bold ${c.situacao === 'subiu' ? 'text-green-400' : c.situacao === 'garantido' ? 'text-zinc-500' : 'text-orange-400'}`}>
                  {c.uf} · {SITUACAO_LABEL[c.situacao]}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-zinc-600">Situação em {ATUALIZADO_EM}. A lista fecha depois da última rodada da Série A 2026.</p>
        </>
      )}
    </div>
  );
}
