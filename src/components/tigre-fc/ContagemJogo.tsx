'use client';
// Contagem regressiva para o próximo jogo do Tigre (home e hub do Tigre FC).
// Antes do jogo: "bola rola em" + chamada para escalar. Durante: AO VIVO. Depois: pontos saindo / ver pontos.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Escudo from './Escudo';
import { CLUBE } from '@/data/clube';

type Partida = {
  id: string; competicao: string; rodada: number; adversario: string; mando: 'casa' | 'fora'; inicio: string;
  status: string; placarNov: number | null; placarAdv: number | null; local?: string | null; horarioConfirmado?: boolean;
};
const COMP: Record<string, string> = { 'paulistao-2027': 'Paulistão', 'serie-a-2027': 'Série A', 'copa-do-brasil-2027': 'Copa do Brasil' };

/** `explicar`: mostra uma linha dizendo o que é o Tigre FC (para quem chega pela home e nunca jogou). */
export default function ContagemJogo({ variante = 'faixa', explicar = false }: { variante?: 'faixa' | 'cartao'; explicar?: boolean }) {
  const [p, setP] = useState<Partida | null>(null);
  const [participantes, setParticipantes] = useState(0);
  const [jaEscalei, setJaEscalei] = useState(false);
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    fetch('/api/tigre-fc/rodada', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      setP(d.partida ?? null); setParticipantes(d.participantes ?? 0); setJaEscalei(Boolean(d.minha));
    }).catch(() => null);
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!p) return null;
  const inicio = new Date(p.inicio).getTime();
  const falta = inicio - agora;
  const aoVivo = falta <= 0 && agora < inicio + 115 * 60_000 && p.status !== 'processada';
  const depois = !aoVivo && falta <= 0;
  const casa = p.mando === 'casa';
  const mandante = casa ? CLUBE : p.adversario, visitante = casa ? p.adversario : CLUBE;
  const d = Math.floor(Math.max(0, falta) / 86400000), h = Math.floor(Math.max(0, falta) / 3600000) % 24;
  const m = Math.floor(Math.max(0, falta) / 60000) % 60, s = Math.floor(Math.max(0, falta) / 1000) % 60;
  const dataTxt = new Date(p.inicio).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', timeZone: 'America/Sao_Paulo' });
  const horaTxt = p.horarioConfirmado === false ? 'horário a definir' : new Date(p.inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

  const cel = (v: number, r: string) => (
    <span className="flex min-w-[46px] flex-col items-center rounded-xl border border-white/10 bg-black/70 px-2 py-1.5 md:min-w-[58px]">
      <b className="text-xl font-black italic tabular-nums text-white md:text-3xl">{String(v).padStart(2, '0')}</b>
      <span className="text-[8px] font-black uppercase tracking-widest text-zinc-500">{r}</span>
    </span>
  );

  return (
    <div className={`group relative block overflow-hidden border-white/10 bg-gradient-to-r from-black via-zinc-950 to-black ${variante === 'cartao' ? 'rounded-3xl border' : 'border-b'}`}>
      {/* O card inteiro leva à escalação; o "Como funciona" fica por cima, sem link dentro de link */}
      <Link href="/tigre-fc/escalar" aria-label={`Tigre FC: escalar para ${mandante} × ${visitante}`} className="absolute inset-0 z-10" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(245,196,0,.22),transparent_60%)]" />
      <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-3 px-4 py-4 md:justify-between md:px-6">
        <div className="flex items-center gap-3">
          <Escudo nome={mandante} tamanho={40} />
          <div className="text-center">
            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-yellow-500">{COMP[p.competicao] ?? p.competicao} · {p.rodada}ª rodada</p>
            <p className="text-sm font-black uppercase italic leading-tight md:text-base">
              {mandante} <span className="text-yellow-500">{depois && p.placarNov !== null ? `${casa ? p.placarNov : p.placarAdv} × ${casa ? p.placarAdv : p.placarNov}` : '×'}</span> {visitante}
            </p>
            <p className="text-[10px] text-zinc-500">{dataTxt} · {horaTxt}{p.local ? ` · ${p.local}` : ''}</p>
          </div>
          <Escudo nome={visitante} tamanho={40} />
        </div>

        {!aoVivo && !depois && (
          <div className="flex items-center gap-1.5" aria-label={`Faltam ${d} dias, ${h} horas e ${m} minutos`}>
            {d > 0 && cel(d, 'dias')}{cel(h, 'h')}{cel(m, 'min')}{d === 0 && cel(s, 's')}
          </div>
        )}
        {aoVivo && <span className="flex items-center gap-2 rounded-full bg-red-600 px-4 py-2 text-[11px] font-black uppercase tracking-widest"><span className="h-2 w-2 animate-pulse rounded-full bg-white" /> Ao vivo · escalação travada</span>}

        <span className={`shrink-0 px-4 py-3 text-[11px] font-black uppercase tracking-widest transition-colors ${jaEscalei ? 'border border-yellow-500/60 text-yellow-400' : 'bg-yellow-500 text-black group-hover:bg-white'}`}>
          {depois ? (p.status === 'processada' ? 'Ver meus pontos →' : 'Pontos saindo…') : aoVivo ? 'Acompanhar →' : jaEscalei ? '✓ Escalado · editar' : `Escalar agora${participantes ? ` · ${participantes} já escalaram` : ''}`}
        </span>

        {explicar && !aoVivo && !depois && !jaEscalei && (
          <p className="basis-full text-center text-[11px] leading-snug text-zinc-400 md:text-left">
            <b className="font-black uppercase tracking-widest text-yellow-500">Tigre FC</b> · o fantasy grátis da torcida: escale seus 11 para este jogo e ganhe pontos com gols, assistências e o capitão.{' '}
            <Link href="/tigre-fc/sobre" className="relative z-20 whitespace-nowrap font-black text-white underline decoration-yellow-500 underline-offset-2 hover:text-yellow-400">Como funciona →</Link>
          </p>
        )}
      </div>
    </div>
  );
}
