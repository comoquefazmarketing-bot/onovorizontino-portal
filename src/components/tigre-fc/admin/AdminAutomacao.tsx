'use client';
// Painel da automação: fonte de dados ligada?, consumo da API, registro do que o robô fez e
// jogadores que a API trouxe com nome diferente do elenco (para cadastrar o apelido).
import { useCallback, useEffect, useState } from 'react';

type Status = { fontes: string[]; apiConfigurada: boolean; chamadasHoje: number; teto: number; teamId: string | null; log: { t: string; msg: string }[]; naoMapeados: Record<string, string[]> };

export default function AdminAutomacao({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [s, setS] = useState<Status | null>(null);
  const [rodando, setRodando] = useState(false);
  type Teste = { ok: boolean; motivo?: string; time?: number; liga?: string; rival?: string; data?: string; placarNov?: number | null; placarAdv?: number | null; formacao?: string | null; aproximados?: number;
    jogadores?: { nome: string; numero: number | null; minutos: number; titular: boolean; gols: number; assist: number; amarelo: number; vermelho: number; elenco: string | null }[] };
  const [teste, setTeste] = useState<Teste | null>(null);
  async function testar() {
    setTeste({ ok: true, motivo: 'Testando…' });
    try { setTeste(await fetch('/api/tigre-fc/auto?testar=espn', { cache: 'no-store' }).then((x) => x.json())); }
    catch { setTeste({ ok: false, motivo: 'Falhou a conexão.' }); }
  }
  const carregar = useCallback(() => { fetch('/api/tigre-fc/auto?status=1', { cache: 'no-store' }).then((r) => r.json()).then(setS).catch(() => null); }, []);
  useEffect(() => { carregar(); }, [carregar]);

  async function rodar() {
    setRodando(true);
    try {
      const r = await fetch('/api/tigre-fc/auto', { method: 'POST' }).then((x) => x.json());
      avisar(r.ok !== false, r.motivo === 'sem-fonte' ? 'Nenhuma fonte de dados ativa.' : `Automação rodou: ${(r.feito ?? []).join(', ') || r.motivo}.`);
      carregar();
    } catch { avisar(false, 'Falhou.'); }
    setRodando(false);
  }

  return (
    <section className="mt-6 rounded-2xl border border-green-500/30 bg-green-500/[.04] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-black uppercase tracking-widest text-green-400">🤖 Automação</h2>
        <span className="flex gap-2">
          <button type="button" onClick={testar} className="rounded-xl border border-white/20 px-4 py-2 text-[11px] font-black uppercase">Testar ESPN</button>
          <button type="button" onClick={rodar} disabled={rodando} className="rounded-xl border border-white/20 px-4 py-2 text-[11px] font-black uppercase disabled:opacity-50">{rodando ? 'Rodando…' : 'Rodar agora'}</button>
        </span>
      </div>
      {teste && (
        <div className={`mt-3 rounded-xl border p-3 text-xs ${teste.ok ? 'border-white/10' : 'border-red-500/40 bg-red-500/5'}`}>
          {!teste.jogadores?.length ? <p className={teste.ok ? 'text-zinc-300' : 'text-red-300'}>{teste.motivo ?? 'Sem dados.'}{teste.time ? ` (time ESPN ${teste.time})` : ''}</p> : (
            <>
              <p className="text-sm text-zinc-200">
                <b>Teste ESPN OK</b> · último jogo: Novorizontino {teste.placarNov} × {teste.placarAdv} {teste.rival} · {teste.data ? new Date(teste.data).toLocaleDateString('pt-BR') : ''} · {teste.liga}
                {teste.formacao ? ` · ${teste.formacao}` : ''}{teste.aproximados ? ` · ${teste.aproximados} minuto(s) aproximado(s)` : ''}
              </p>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="text-zinc-500"><tr><th className="py-1 pr-2">Jogador (ESPN)</th><th>Elenco 2027</th><th>Min</th><th>Tit</th><th>G</th><th>A</th><th>CA</th><th>CV</th></tr></thead>
                  <tbody>
                    {teste.jogadores.filter((j) => j.minutos > 0).map((j, i) => (
                      <tr key={i} className="border-t border-white/5">
                        <td className="py-1 pr-2">{j.nome}{j.numero ? ` #${j.numero}` : ''}</td>
                        <td className={j.elenco ? 'text-green-400' : 'text-orange-300'}>{j.elenco ?? 'não reconhecido'}</td>
                        <td>{j.minutos}</td><td>{j.titular ? '✓' : ''}</td><td>{j.gols || ''}</td><td>{j.assist || ''}</td><td>{j.amarelo || ''}</td><td>{j.vermelho || ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-zinc-500">Jogadores que saíram do clube aparecem como &quot;não reconhecido&quot; — é esperado. O que importa é placar, minutos, gols e cartões baterem com o jogo real.</p>
            </>
          )}
        </div>
      )}
      {s && (
        <>
          <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
            <li className="rounded-xl border border-white/10 p-3">Fontes: <b className={s.fontes.length ? 'text-green-400' : 'text-orange-400'}>{s.fontes.length ? s.fontes.map((f) => ({ espn: 'ESPN', sofascore: 'SofaScore', apifutebol: 'API-Football' } as Record<string, string>)[f] ?? f).join(' → ') : 'nenhuma'}</b></li>
            <li className="rounded-xl border border-white/10 p-3">API hoje: <b>{s.chamadasHoje}/{s.teto}</b> chamadas</li>
            <li className="rounded-xl border border-white/10 p-3">Novorizontino na API: <b>{s.teamId ?? '—'}</b></li>
          </ul>
          {!s.apiConfigurada && (
            <p className="mt-3 text-xs text-zinc-400">Rodando só com o SofaScore. Se ele bloquear o servidor (aparece &quot;SofaScore 403&quot; nas ações), crie a chave grátis <code>API_FOOTBALL_KEY</code> na Vercel para ter reserva. Boatos só fecham sozinhos como &quot;veio&quot; com a API-Football.</p>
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
