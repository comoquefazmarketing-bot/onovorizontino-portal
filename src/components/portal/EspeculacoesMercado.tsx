'use client';
// Aba "Especulações e nomes citados": de onde veio cada nome, o que o portal apurou e o voto da torcida.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Especulacao } from '@/data/mercado-2027';
import { registrarEvento } from '@/lib/analytics';

type Votos = Record<string, { sim: number; nao: number }>;
const CHAVE = 'on_mercado27_votos';

function lerMeus(): Record<string, 'sim' | 'nao'> {
  try { return JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch { return {}; }
}

export default function EspeculacoesMercado({ itens, misterio }: { itens: Especulacao[]; misterio: { titulo: string; texto: string; materia: string } }) {
  const [votos, setVotos] = useState<Votos>({});
  const [meus, setMeus] = useState<Record<string, 'sim' | 'nao'>>({});
  const [aviso, setAviso] = useState('');
  const [ativo, setAtivo] = useState(true);

  useEffect(() => {
    setMeus(lerMeus());
    fetch('/api/mercado/voto').then((r) => r.json()).then((d) => { if (d.ok) setVotos(d.votos); else setAtivo(false); }).catch(() => setAtivo(false));
  }, []);

  async function votar(id: string, voto: 'sim' | 'nao') {
    setAviso('');
    const anterior = meus[id];
    const novos = { ...meus, [id]: voto };
    setMeus(novos);
    try { localStorage.setItem(CHAVE, JSON.stringify(novos)); } catch {}
    try {
      const r = await fetch('/api/mercado/voto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, voto }) });
      const d = await r.json();
      if (d.ok) { setVotos(d.votos); registrarEvento('mercado_voto', { jogador: id, voto }); }
      else { setAviso(d.motivo || 'Não foi possível votar agora.'); setMeus({ ...meus, [id]: anterior } as typeof meus); }
    } catch { setAviso('Sem conexão. Tente de novo.'); }
  }

  return (
    <div>
      <div className="mx-auto mb-6 max-w-2xl rounded-xl border border-white/10 bg-white/[.03] px-4 py-3 text-center text-xs leading-relaxed text-zinc-400">
        <b className="text-zinc-200">Nada aqui é contratação.</b> São nomes que circularam na imprensa, nas redes ou na torcida.
        Mostramos de onde cada um veio e o que o portal apurou. Vote: você quer ou não quer no Tigre?
      </div>

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3">
        <Link href={`/noticias/${misterio.materia}`} className="rounded-2xl border border-yellow-500/40 bg-gradient-to-br from-yellow-500/15 to-transparent p-5 transition-colors hover:border-yellow-500 md:row-span-2">
          <span className="text-[9px] font-black uppercase tracking-[0.25em] text-yellow-400">Mistério do mercado</span>
          <p className="mt-2 text-2xl font-black uppercase italic leading-tight text-white">{misterio.titulo}</p>
          <p className="mt-3 text-sm leading-relaxed text-zinc-300">{misterio.texto}</p>
          <p className="mt-4 text-[11px] font-black uppercase tracking-widest text-yellow-500">Deixe seu palpite na matéria →</p>
        </Link>

        {itens.map((e) => {
          const v = votos[e.id] ?? { sim: 0, nao: 0 };
          const total = v.sim + v.nao;
          const pct = total ? Math.round((v.sim / total) * 100) : 0;
          const meu = meus[e.id];
          return (
            <div key={e.id} className="rounded-2xl border border-white/10 bg-panel p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-black uppercase italic leading-tight text-white">{e.nome}</p>
                  <p className="text-xs text-zinc-400">{e.posicao}</p>
                </div>
                <span className="shrink-0 rounded-full border border-white/20 bg-white/5 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-zinc-300">Especulação</span>
              </div>
              <dl className="mt-3 space-y-1 text-xs">
                <div><dt className="inline text-zinc-500">Surgiu em: </dt><dd className="inline text-zinc-300">{e.origem}</dd></div>
                <div><dt className="inline text-zinc-500">Apuração: </dt><dd className="inline text-zinc-300">{e.apuracao}</dd></div>
              </dl>
              {e.materia && <Link href={`/noticias/${e.materia}`} className="mt-2 inline-block text-[11px] font-bold text-yellow-500 hover:text-white">Ler a checagem →</Link>}

              {ativo && (
                <div className="mt-4 border-t border-white/5 pt-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Você quer no Tigre?</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(['sim', 'nao'] as const).map((op) => (
                      <button key={op} type="button" onClick={() => votar(e.id, op)} aria-pressed={meu === op}
                        className={`rounded-lg border py-2 text-xs font-black uppercase tracking-wider transition-colors ${meu === op
                          ? op === 'sim' ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200' : 'border-red-400 bg-red-500/20 text-red-200'
                          : 'border-white/10 text-zinc-300 hover:border-white/30'}`}>
                        {op === 'sim' ? 'Quero' : 'Não quero'}
                      </button>
                    ))}
                  </div>
                  {meu && total > 0 && (
                    <div className="mt-3">
                      <div className="h-1.5 overflow-hidden rounded-full bg-red-500/40"><div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} /></div>
                      <p className="mt-1 text-[11px] text-zinc-400">{pct}% querem · {total} {total === 1 ? 'voto' : 'votos'}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {aviso && <p className="mt-3 text-center text-xs text-red-300">{aviso}</p>}
      <p className="mt-4 text-center text-[11px] text-zinc-500">A votação é só da torcida e não tem relação com o clube.</p>
    </div>
  );
}
