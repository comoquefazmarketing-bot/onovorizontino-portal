'use client';
// Chamada do desafio diário (mostra se o torcedor já jogou hoje).
// variante 'hub': faixa no topo do Tigre FC · 'materia': card no fim de cada matéria do portal, levando o leitor ao jogo.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { registrarEvento } from '@/lib/analytics';

export default function CardQuemE({ variante = 'hub', origem }: { variante?: 'hub' | 'materia'; origem?: string }) {
  const [estado, setEstado] = useState<{ numero: number; fim: string | null; chutes: number } | null>(null);
  useEffect(() => {
    fetch('/api/tigre-fc/quem-e', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      let fim: string | null = null, chutes = 0;
      try { const j = JSON.parse(localStorage.getItem(`tfc27:quem-e:${d.numero}`) ?? 'null'); fim = j?.fim ?? null; chutes = j?.chutes?.length ?? 0; } catch { /* sem storage */ }
      setEstado({ numero: d.numero, fim, chutes });
    }).catch(() => null);
  }, []);
  const jogou = Boolean(estado?.fim);
  const texto = jogou ? (estado!.fim === 'ganhou' ? `Você acertou em ${estado!.chutes}/6. Volte amanhã!` : 'Amanhã tem revanche.') : 'Descubra o jogador do dia em até 6 chutes. +30 XP.';
  const foto = (tam: string) => (
    <span className={`relative flex ${tam} shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-yellow-500 bg-zinc-900`}>
      {estado && <img src={`/api/tigre-fc/quem-e/foto?d=${estado.numero}`} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover object-top" style={{ filter: jogou ? 'none' : 'blur(9px) grayscale(.6)' }} />}
      {!jogou && <span className="relative text-3xl font-black text-yellow-400">?</span>}
    </span>
  );

  if (variante === 'materia') {
    return (
      <Link href="/tigre-fc/quem-e" onClick={() => registrarEvento('materia_para_jogo', { destino: 'quem-e', materia: origem ?? '' })}
        className="group mt-8 block overflow-hidden rounded-xl border border-yellow-500/30 bg-gradient-to-br from-yellow-500/15 via-zinc-950 to-black
          transition-colors hover:border-yellow-500/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500/50">
        <div className="flex items-center gap-4 p-4 sm:p-5">
          {foto('h-14 w-14 sm:h-16 sm:w-16')}
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Leu? Agora joga · Tigre FC</span>
            <span className="mt-0.5 block text-lg font-black uppercase italic leading-tight text-white sm:text-xl">{jogou ? 'Quem é o Tigre?' : 'Quem é o Tigre de hoje?'}</span>
            <span className="mt-0.5 block text-[13px] leading-snug text-zinc-400">{texto}</span>
          </span>
          <span className="hidden shrink-0 bg-yellow-500 px-4 py-3 text-[11px] font-black uppercase tracking-widest text-black transition-colors group-hover:bg-white sm:block">{jogou ? 'Ver' : 'Jogar'}</span>
          <span className="shrink-0 text-2xl font-black text-yellow-500 sm:hidden" aria-hidden="true">→</span>
        </div>
      </Link>
    );
  }

  return (
    <Link href="/tigre-fc/quem-e" data-tutorial="quem-e"
      className="group relative block overflow-hidden border-b border-white/10 bg-gradient-to-r from-yellow-500/20 via-black to-black">
      <div className="mx-auto flex max-w-7xl items-center gap-5 px-6 py-5">
        {foto('h-16 w-16')}
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-black uppercase tracking-[0.35em] text-yellow-500">Desafio diário{estado ? ` · #${estado.numero}` : ''}</span>
          <span className="block text-xl font-black uppercase italic leading-tight md:text-2xl">Quem é o Tigre?</span>
          <span className="block text-sm text-zinc-400">{texto}</span>
        </span>
        <span className="shrink-0 bg-yellow-500 px-4 py-3 text-[11px] font-black uppercase tracking-widest text-black transition-colors group-hover:bg-white">{jogou ? 'Ver' : 'Jogar'}</span>
      </div>
    </Link>
  );
}
