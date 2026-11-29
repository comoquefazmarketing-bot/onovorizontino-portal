'use client';
// Chamada do desafio diário no hub do Tigre FC (mostra se o torcedor já jogou hoje).
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function CardQuemE() {
  const [estado, setEstado] = useState<{ numero: number; fim: string | null; chutes: number } | null>(null);
  useEffect(() => {
    fetch('/api/tigre-fc/quem-e', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      let fim: string | null = null, chutes = 0;
      try { const j = JSON.parse(localStorage.getItem(`tfc27:quem-e:${d.numero}`) ?? 'null'); fim = j?.fim ?? null; chutes = j?.chutes?.length ?? 0; } catch { /* sem storage */ }
      setEstado({ numero: d.numero, fim, chutes });
    }).catch(() => null);
  }, []);
  const jogou = Boolean(estado?.fim);
  return (
    <Link href="/tigre-fc/quem-e" data-tutorial="quem-e"
      className="group relative block overflow-hidden border-b border-white/10 bg-gradient-to-r from-yellow-500/20 via-black to-black">
      <div className="mx-auto flex max-w-7xl items-center gap-5 px-6 py-5">
        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-yellow-500 bg-zinc-900">
          {estado && <img src={`/api/tigre-fc/quem-e/foto?d=${estado.numero}`} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover object-top" style={{ filter: jogou ? 'none' : 'blur(9px) grayscale(.6)' }} />}
          {!jogou && <span className="relative text-3xl font-black text-yellow-400">?</span>}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-black uppercase tracking-[0.35em] text-yellow-500">Desafio diário{estado ? ` · #${estado.numero}` : ''}</span>
          <span className="block text-xl font-black uppercase italic leading-tight md:text-2xl">Quem é o Tigre?</span>
          <span className="block text-sm text-zinc-400">{jogou ? (estado!.fim === 'ganhou' ? `Você acertou em ${estado!.chutes}/6. Volte amanhã!` : 'Amanhã tem revanche.') : 'Descubra o jogador do dia em até 6 chutes. +30 XP.'}</span>
        </span>
        <span className="shrink-0 bg-yellow-500 px-4 py-3 text-[11px] font-black uppercase tracking-widest text-black transition-colors group-hover:bg-white">{jogou ? 'Ver' : 'Jogar'}</span>
      </div>
    </Link>
  );
}
