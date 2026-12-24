'use client';
// Liga e desliga o som do Tigre FC. Liberar o áudio no toque e pausar com a aba no fundo fica no SomGlobal.
import { useEffect, useState } from 'react';
import { ligarSom, somLigado } from '@/lib/tigre-fc/som';

export default function BotaoSom({ className = '' }: { className?: string }) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    setOn(somLigado());
    const mudou = (e: Event) => setOn((e as CustomEvent<boolean>).detail);
    window.addEventListener('tfc:som', mudou);
    return () => window.removeEventListener('tfc:som', mudou);
  }, []);
  return (
    <button type="button" data-sem-som onClick={() => ligarSom(!on)} aria-pressed={on} aria-label={on ? 'Desligar o som do jogo' : 'Ligar o som do jogo'}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[.04] transition-colors hover:border-yellow-500/60 ${on ? 'text-yellow-400' : 'text-zinc-500'} ${className}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
        {on ? <><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></> : <><path d="m16 9 6 6" /><path d="m22 9-6 6" /></>}
      </svg>
    </button>
  );
}
