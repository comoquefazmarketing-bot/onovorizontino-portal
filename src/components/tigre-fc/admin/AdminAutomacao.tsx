'use client';
// Painel da automação: fonte de dados ligada?, consumo da API, registro do que o robô fez e
// jogadores que a API trouxe com nome diferente do elenco (para cadastrar o apelido).
import { useCallback, useEffect, useState } from 'react';

type Status = { apiConfigurada: boolean; chamadasHoje: number; teto: number; teamId: string | null; log: { t: string; msg: string }[]; naoMapeados: Record<string, string[]> };

export default function AdminAutomacao({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [s, setS] = useState<Status | null>(null);
  const [rodando, setRodando] = useState(false);
  const carregar = useCallback(() => { fetch('/api/tigre-fc/auto?status=1', { cache: 'no-store' }).then((r) => r.json()).then(setS).catch(() => null); }, []);
  useEffect(() => { carregar(); }, [carregar]);

  async function rodar() {
    setRodando(true);
    try {
      const r = await fetch('/api/tigre-fc/auto', { method: 'POST' }).then((x) => x.json());
      avisar(r.ok !== false, r.motivo === 'sem-chave-api' ? 'Automação parcial: falta a chave da API-Football na Vercel.' : `Automação rodou: ${(r.feito ?? []).join(', ') || r.motivo}.`);
      carregar();
    } catch { avisar(false, 'Falhou.'); }
    setRodando(false);
  }

  return (
    <section className="mt-6 rounded-2xl border border-green-500/30 bg-green-500/[.04] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-black uppercase tracking-widest text-green-400">🤖 Automação</h2>
        <button type="button" onClick={rodar} disabled={rodando} className="rounded-xl border border-white/20 px-4 py-2 text-[11px] font-black uppercase disabled:opacity-50">{rodando ? 'Rodando…' : 'Rodar agora'}</button>
      </div>
      {s && (
        <>
          <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
            <li className="rounded-xl border border-white/10 p-3">Fonte de dados: <b className={s.apiConfigurada ? 'text-green-400' : 'text-orange-400'}>{s.apiConfigurada ? 'ligada' : 'sem chave'}</b></li>
            <li className="rounded-xl border border-white/10 p-3">API hoje: <b>{s.chamadasHoje}/{s.teto}</b> chamadas</li>
            <li className="rounded-xl border border-white/10 p-3">Novorizontino na API: <b>{s.teamId ?? '—'}</b></li>
          </ul>
          {!s.apiConfigurada && (
            <p className="mt-3 text-xs text-orange-300">Sem a chave <code>API_FOOTBALL_KEY</code> na Vercel, só o encerramento de boatos por prazo roda sozinho. Horários, escalação e pontos ficam manuais.</p>
          )}
          {Object.keys(s.naoMapeados).length > 0 && (
            <div className="mt-3 rounded-xl border border-orange-500/40 bg-orange-500/5 p-3 text-xs">
              <b className="text-orange-300">Nomes da API que não reconheci no elenco</b> (me passe quem é quem que eu cadastro o apelido):
              <ul className="mt-1 list-disc pl-5 text-zinc-300">{Object.entries(s.naoMapeados).map(([p, n]) => <li key={p}>{p}: {n.join(', ')}</li>)}</ul>
            </div>
          )}
          <h3 className="mt-4 text-[11px] font-black uppercase tracking-widest text-zinc-500">Últimas ações</h3>
          <ul className="mt-2 max-h-60 space-y-1 overflow-y-auto text-xs">
            {s.log.length === 0 && <li className="text-zinc-600">Nada ainda.</li>}
            {s.log.map((l, i) => <li key={i} className="flex gap-3"><span className="shrink-0 text-zinc-600">{new Date(l.t).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span><span className="text-zinc-300">{l.msg}</span></li>)}
          </ul>
        </>
      )}
    </section>
  );
}
