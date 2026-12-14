'use client';
// Funil do Tigre FC: onde o torcedor para entre entrar no jogo e entrar numa liga, e o que os logados mais abrem.
import { useEffect, useState } from 'react';

type Etapa = { id: string; nome: string; n: number };
type Dados = { funil: { etapas: Etapa[]; ativos7: number; novos7: number; comPush: number; lembretes7: number }; paginas: { caminho: string; vistas: number; torcedores: number }[] };

export default function AdminFunil() {
  const [d, setD] = useState<Dados | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  useEffect(() => {
    fetch('/api/admin/funil', { cache: 'no-store' }).then((r) => r.json()).then((x) => (x.ok ? setD(x) : setErro(x.motivo ?? 'Falhou.'))).catch(() => setErro('Falhou.'));
  }, []);
  const base = d?.funil.etapas[0]?.n || 1;
  return (
    <section className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-400/[.04] p-4">
      <h2 className="text-lg font-black uppercase italic">Funil do Tigre FC</h2>
      <p className="text-xs text-zinc-400">Quantos torcedores chegaram a cada passo. A régua de lembretes empurra quem parou para o próximo passo.</p>
      {erro && <p className="mt-3 text-sm text-red-400">{erro}</p>}
      {d && (
        <>
          <ol className="mt-4 space-y-2">
            {d.funil.etapas.map((e, i) => {
              const pct = Math.round((e.n / base) * 100);
              const anterior = i ? d.funil.etapas[i - 1].n : null;
              const perda = anterior ? Math.round(((anterior - e.n) / Math.max(1, anterior)) * 100) : null;
              return (
                <li key={e.id}>
                  <div className="flex items-baseline justify-between text-sm"><span className="font-bold">{i + 1}. {e.nome}</span><span className="font-black text-emerald-300">{e.n} <span className="text-xs text-zinc-500">({pct}%)</span></span></div>
                  <div className="mt-1 h-2 bg-white/10"><div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} /></div>
                  {perda !== null && perda > 0 && <p className="mt-0.5 text-[11px] text-zinc-500">{perda}% pararam antes deste passo</p>}
                </li>
              );
            })}
          </ol>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs sm:grid-cols-4">
            {[['Ativos em 7 dias', d.funil.ativos7], ['Novos em 7 dias', d.funil.novos7], ['Com aviso no celular', d.funil.comPush], ['Lembretes em 7 dias', d.funil.lembretes7]].map(([t, n]) => (
              <div key={t as string} className="rounded-xl border border-white/10 p-2"><b className="block text-xl text-white">{n}</b><span className="text-zinc-500">{t}</span></div>
            ))}
          </div>
          <h3 className="mt-5 text-sm font-black uppercase">Páginas mais abertas por logados (7 dias)</h3>
          {d.paginas.length ? (
            <ul className="mt-2 divide-y divide-white/5 text-xs">
              {d.paginas.map((p) => (
                <li key={p.caminho} className="flex justify-between gap-3 py-1.5"><span className="truncate text-zinc-300">{p.caminho}</span><span className="shrink-0 text-zinc-500">{p.vistas} vistas · {p.torcedores} torcedores</span></li>
              ))}
            </ul>
          ) : <p className="mt-2 text-xs text-zinc-500">A trilha começa a ser gravada agora; os dados aparecem conforme os torcedores logados navegam.</p>}
        </>
      )}
    </section>
  );
}
