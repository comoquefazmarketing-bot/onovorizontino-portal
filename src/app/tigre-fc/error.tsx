'use client';
// Se alguma peça do Tigre FC falhar, o torcedor vê esta tela com saída, nunca o fundo vazio.
import Link from 'next/link';
import { useEffect } from 'react';

export default function ErroTigreFc({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="flex min-h-[70svh] flex-col items-center justify-center gap-5 px-6 text-center text-white">
      <img src="/img/tigre-fc-logo-128.webp" alt="" className="h-20 w-20 object-contain" />
      <h1 className="text-3xl font-black uppercase italic">Bola na trave!</h1>
      <p className="text-zinc-300">Esta tela não carregou. Seus pontos e seu time estão salvos.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button data-livre onClick={reset} className="btn-arcade rounded-xl px-6 py-4 text-xs font-black uppercase tracking-widest">Carregar de novo</button>
        <Link href="/tigre-fc/escalar" className="rounded-xl border border-white/20 px-6 py-4 text-xs font-black uppercase tracking-widest">Ir para a escalação</Link>
      </div>
    </main>
  );
}
