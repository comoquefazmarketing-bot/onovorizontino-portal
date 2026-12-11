'use client';
// Faixa de boas-vindas para quem acabou de entrar pela primeira vez (?bemvindo=1): mostra o XP ganho
// e aponta o primeiro desafio. Some ao fechar e limpa o parâmetro da URL.
import { useEffect, useState } from 'react';

export default function BoasVindas() {
  const [ver, setVer] = useState(false);
  useEffect(() => {
    const u = new URL(window.location.href);
    if (u.searchParams.get('bemvindo') !== '1') return;
    setVer(true);
    u.searchParams.delete('bemvindo');
    window.history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
  }, []);
  if (!ver) return null;
  return (
    <div role="status" className="mx-auto mt-4 max-w-xl px-4">
      <div className="flex items-start gap-3 rounded-2xl border border-yellow-500 bg-yellow-500/10 p-4 text-sm text-zinc-200 shadow-[0_0_30px_rgba(245,196,0,.2)]">
        <span className="text-3xl" aria-hidden>🎉</span>
        <div className="flex-1">
          <p className="font-black uppercase italic text-white">Bem-vindo ao Tigre FC! <span className="text-yellow-400">+50 XP</span></p>
          <p className="mt-1">Primeiro desafio: descubra o jogador do dia. Acertou, ganha <b className="text-yellow-400">+30 XP</b> (e mais +20 se for em até 3 chutes).</p>
        </div>
        <button type="button" data-livre onClick={() => setVer(false)} aria-label="Fechar" className="px-1 text-lg text-zinc-500 hover:text-white">×</button>
      </div>
    </div>
  );
}
