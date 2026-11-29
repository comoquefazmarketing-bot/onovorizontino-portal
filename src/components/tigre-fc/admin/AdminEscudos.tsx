'use client';
// Conferência dos escudos: mostra cada clube, a imagem e qual time a busca automática escolheu.
import { useState } from 'react';
import Escudo from '@/components/tigre-fc/Escudo';
import { PAULISTAO_2027, SERIE_A_2027 } from '@/data/tigre-fc-2027';

type Info = { clube: string; fonte: string; time?: string | null };
const CLUBES = [...new Set([...PAULISTAO_2027.map((c) => c.nome), ...SERIE_A_2027.map((c) => c.nome)])];

export default function AdminEscudos() {
  const [infos, setInfos] = useState<Record<string, Info> | null>(null);
  async function conferir() {
    const r = await Promise.all(CLUBES.map((c) => fetch(`/api/tigre-fc/escudo?c=${encodeURIComponent(c)}&info=1`).then((x) => x.json()).catch(() => ({ clube: c, fonte: 'erro' }))));
    setInfos(Object.fromEntries(r.map((i: Info) => [i.clube, i])));
  }
  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-zinc-950 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-black uppercase tracking-widest text-yellow-500">Escudos dos adversários</h2>
        <button type="button" onClick={conferir} className="rounded-xl border border-white/20 px-4 py-2 text-[11px] font-black uppercase">Conferir origem</button>
      </div>
      <p className="mt-1 text-xs text-zinc-500">Busca automática na TheSportsDB. Se algum vier errado, mande o arquivo oficial que ele passa a valer no lugar.</p>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {CLUBES.map((c) => (
          <li key={c} className="flex flex-col items-center gap-2 rounded-xl border border-white/10 p-3 text-center">
            <Escudo nome={c} tamanho={56} />
            <span className="text-xs font-black uppercase">{c}</span>
            {infos?.[c] && <span className={`text-[10px] ${infos[c].fonte === 'não encontrado' ? 'text-red-400' : 'text-zinc-500'}`}>{infos[c].time ?? infos[c].fonte}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
