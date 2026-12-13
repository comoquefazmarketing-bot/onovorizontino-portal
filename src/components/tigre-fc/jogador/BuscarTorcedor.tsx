'use client';
// Busca de torcedores pelo apelido ou primeiro nome; cada resultado abre o perfil público.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import EmblemaPatente from './EmblemaPatente';

type Item = { id: string; nome: string; avatar: string | null; xp: number; nivel: number; patente: string; rotulo: string };
const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;

export default function BuscarTorcedor() {
  const [q, setQ] = useState('');
  const [lista, setLista] = useState<Item[] | null>(null);
  useEffect(() => {
    const t = q.trim();
    if (t.length < 2) { const z = setTimeout(() => setLista(null), 0); return () => clearTimeout(z); }
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/tigre-fc/torcedores?q=${encodeURIComponent(t)}`, { signal: ctrl.signal })
        .then((r) => r.json()).then((d: { lista?: Item[] }) => setLista(d.lista ?? [])).catch(() => undefined);
    }, 300);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [q]);
  return (
    <div className="mt-4">
      <label className="flex items-center gap-2 border border-white/10 bg-black px-3" style={{ clipPath: corte(8) }}>
        <span aria-hidden className="text-zinc-500">🔎</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar torcedor pelo apelido ou nome"
          className="w-full bg-transparent py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none" maxLength={30} />
      </label>
      {lista && (
        <ul className="mt-1 overflow-hidden border border-white/10 bg-black/80" style={{ clipPath: corte(8) }}>
          {lista.length === 0 && <li className="px-3 py-3 text-sm text-zinc-500">Ninguém com esse nome ainda.</li>}
          {lista.map((x) => (
            <li key={x.id}>
              <Link href={`/tigre-fc/jogador/${x.id}`} className="flex items-center gap-3 px-3 py-2 hover:bg-white/5">
                <EmblemaPatente patente={x.patente} nivel={x.nivel} tamanho={28} />
                <span className="min-w-0 flex-1 truncate text-sm font-black uppercase italic">{x.nome}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Nv {x.nivel}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
