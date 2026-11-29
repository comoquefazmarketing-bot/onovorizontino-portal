'use client';
// Na tela da rodada: botão "Desafiar amigo" (cria o duelo e abre o compartilhar) e a lista dos meus duelos.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import EmblemaPatente from '@/components/tigre-fc/jogador/EmblemaPatente';
import { compartilharConvite } from './TelaDuelo';
import type { Duelo } from '@/lib/tigre-fc/duelos';

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;

export default function DuelosDaRodada({ partidaId, aberta }: { partidaId: string; aberta: boolean }) {
  const [lista, setLista] = useState<Duelo[] | null>(null);
  const [eu, setEu] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const carregar = useCallback(() => {
    fetch(`/api/tigre-fc/duelos?partida=${encodeURIComponent(partidaId)}`, { cache: 'no-store' }).then((r) => r.json())
      .then((d) => { setLista(d.duelos ?? []); setEu(d.eu ?? null); }).catch(() => setLista([]));
  }, [partidaId]);
  useEffect(() => { carregar(); }, [carregar]);

  async function desafiar() {
    setOcupado(true); setMsg(null);
    try {
      const r = await fetch('/api/tigre-fc/duelos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'criar', partidaId }) }).then((x) => x.json());
      if (!r.ok) { setMsg(r.motivo ?? 'Não deu certo agora.'); return; }
      const d = await fetch(`/api/tigre-fc/duelos?codigo=${r.codigo}`).then((x) => x.json());
      if (d.duelo) await compartilharConvite(d.duelo);
      carregar();
    } catch { setMsg('Sem conexão. Tente de novo.'); } finally { setOcupado(false); }
  }

  if (lista === null) return null;
  const rival = (d: Duelo) => (d.desafiante.id === eu ? d.desafiado : d.desafiante);
  const rotulo = (d: Duelo) => d.status === 'encerrado' ? (d.vencedorId === eu ? 'Vitória' : d.vencedorId ? 'Derrota' : 'Empate')
    : d.status === 'aceito' ? 'Marcado' : d.status === 'expirado' ? 'Expirou' : 'Aguardando';

  return (
    <div className="border border-white/10 bg-[#07080a] p-4" style={{ clipPath: corte(14) }}>
      <div className="flex items-baseline justify-between">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">⚔️ Duelo 1×1</p>
        {lista.length > 0 && <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{lista.length} nesta rodada</span>}
      </div>
      <p className="mt-1 text-sm text-zinc-300">Desafie um amigo: quem fizer mais pontos nesta rodada vence e leva +40 XP.</p>

      {aberta && (
        <button type="button" onClick={desafiar} disabled={ocupado}
          className="mt-3 w-full bg-yellow-500 py-3.5 text-[11px] font-black uppercase italic tracking-widest text-black transition-colors hover:bg-white disabled:opacity-60" style={{ clipPath: corte(10) }}>
          {ocupado ? 'Criando duelo…' : 'Desafiar amigo'}
        </button>
      )}
      {msg && <p className="mt-2 text-center text-xs text-red-300">{msg}</p>}

      {lista.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {lista.map((d) => {
            const r = rival(d);
            return (
              <li key={d.id}>
                <Link href={`/tigre-fc/duelo/${d.codigo}`} className="flex items-center gap-3 border border-white/10 bg-white/[.03] px-3 py-2 hover:border-yellow-500/50" style={{ clipPath: corte(8) }}>
                  {r ? <EmblemaPatente patente={r.patente} nivel={r.nivel} tamanho={26} /> : <span className="flex h-[26px] w-[26px] items-center justify-center text-zinc-500">?</span>}
                  <span className="min-w-0 flex-1 truncate text-sm font-black uppercase italic">{r ? `vs ${r.nome}` : 'Esperando alguém aceitar'}</span>
                  {d.status === 'encerrado' && <span className="text-xs font-black tabular-nums text-zinc-300">{d.desafiante.id === eu ? d.desafiante.pontos : d.desafiado?.pontos}×{d.desafiante.id === eu ? d.desafiado?.pontos : d.desafiante.pontos}</span>}
                  <span className={`px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest ${rotulo(d) === 'Vitória' ? 'bg-yellow-500 text-black' : rotulo(d) === 'Marcado' ? 'bg-green-500/20 text-green-300' : 'bg-white/10 text-zinc-300'}`}>{rotulo(d)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
