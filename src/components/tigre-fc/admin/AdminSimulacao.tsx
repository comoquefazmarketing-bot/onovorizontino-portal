'use client';
// Simulação com bots: monta um campeonato-teste com 20 robôs para ver pontos, card e avisos funcionando.
// Tudo isolado do jogo real (não dá XP, não entra em ranking real nem na contagem regressiva).
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type Status = { ativa: boolean; partidas: { id: string; rodada: number; adversario: string; status: string; inicio: string }[]; ligaId: string | null; bots: number };

export default function AdminSimulacao({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [s, setS] = useState<Status | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const carregar = useCallback(() => {
    fetch('/api/tigre-fc/admin?acao=simulacao', { cache: 'no-store' }).then((r) => r.json()).then(setS).catch(() => null);
  }, []);
  useEffect(() => { carregar(); }, [carregar]);

  async function acao(nome: 'simulacao-criar' | 'simulacao-fechar' | 'simulacao-apagar', msg: (r: Record<string, unknown>) => string) {
    setOcupado(nome);
    try {
      const r = await fetch('/api/tigre-fc/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: nome }) }).then((x) => x.json());
      avisar(r.ok !== false, r.ok === false ? String(r.motivo ?? 'Falhou.') : msg(r));
      carregar();
    } catch { avisar(false, 'Falhou a conexão.'); }
    setOcupado(null);
  }

  const r2 = s?.partidas.find((p) => p.rodada === 2);
  const fechada = r2?.status === 'processada';

  return (
    <section className="mt-6 rounded-2xl border border-purple-500/30 bg-purple-500/[.05] p-4">
      <h2 className="text-sm font-black uppercase tracking-widest text-purple-300">🧪 Simulação com bots</h2>
      <p className="mt-1 text-xs text-zinc-400">
        Campeonato-teste com 20 robôs e o último jogo real do Tigre (ESPN). Não dá XP, não entra nos rankings reais nem aparece para os torcedores.
      </p>

      {!s ? <div className="mt-3 h-10 animate-pulse rounded-xl bg-white/5" /> : !s.ativa ? (
        <button type="button" disabled={!!ocupado} onClick={() => acao('simulacao-criar', (r) => `Simulação criada: ${r.bots} bots, rodada 1 já processada. Agora escale a rodada 2.`)}
          className="mt-4 rounded-xl bg-purple-500 px-5 py-3 text-[11px] font-black uppercase tracking-widest text-white disabled:opacity-50">
          {ocupado ? 'Criando… (leva uns segundos)' : 'Criar simulação'}
        </button>
      ) : (
        <ol className="mt-4 space-y-3 text-sm">
          <li className="rounded-xl border border-white/10 p-3">
            <b className="text-purple-300">1.</b> Rodada 1 já jogada: você e os {s.bots} bots receberam escalações sorteadas.
            {s.ligaId && <> Veja a <Link className="text-yellow-500 underline" href={`/tigre-fc/ligas/${s.ligaId}`}>Liga dos Bots</Link>.</>}
          </li>
          <li className="rounded-xl border border-white/10 p-3">
            <b className="text-purple-300">2.</b> {fechada ? 'Rodada 2 escalada.' : 'Escale a rodada 2 como um torcedor:'}{' '}
            {r2 && !fechada && <Link className="font-black text-yellow-500 underline" href={`/tigre-fc/escalar?partida=${encodeURIComponent(r2.id)}`}>Escalar rodada 2 →</Link>}
          </li>
          <li className="rounded-xl border border-white/10 p-3">
            <b className="text-purple-300">3.</b> {fechada ? 'Rodada 2 encerrada. ' : ''}
            {fechada ? (
              <>Abra o <b>sino</b> no menu e veja <Link className="text-yellow-500 underline" href={`/tigre-fc/escalar?partida=${encodeURIComponent(r2!.id)}#minha-rodada`}>sua rodada e o card</Link>.</>
            ) : (
              <button type="button" disabled={!!ocupado} onClick={() => acao('simulacao-fechar', (r) => `Rodada 2 encerrada: ${r.escalacoes} escalações, ${r.avisos} avisos gerados.`)}
                className="rounded-lg bg-yellow-500 px-3 py-2 text-[11px] font-black uppercase tracking-widest text-black disabled:opacity-50">
                {ocupado === 'simulacao-fechar' ? 'Encerrando…' : 'Apitar o fim da rodada 2'}
              </button>
            )}
          </li>
          <li className="pt-1">
            <button type="button" disabled={!!ocupado} onClick={() => { if (window.confirm('Apagar a simulação inteira (bots, liga, pontos e avisos)?')) acao('simulacao-apagar', (r) => `Simulação apagada (${r.bots} bots removidos).`); }}
              className="rounded-lg border border-red-500/40 px-3 py-2 text-[11px] font-black uppercase tracking-widest text-red-300 disabled:opacity-50">
              {ocupado === 'simulacao-apagar' ? 'Apagando…' : 'Apagar simulação'}
            </button>
          </li>
        </ol>
      )}
    </section>
  );
}
