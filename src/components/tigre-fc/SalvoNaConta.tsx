'use client';

// Selo do save na nuvem: "Salvo na sua conta" para quem entrou; convite para entrar com Google para quem não entrou.
import { useEffect, useState } from 'react';

export default function SalvoNaConta({ oque = 'seu time' }: { oque?: string }) {
  const [logado, setLogado] = useState<boolean | null>(null);
  const [volta, setVolta] = useState('/tigre-fc');
  useEffect(() => {
    setVolta(window.location.pathname + window.location.hash);
    fetch('/api/tigre-fc/nuvem', { cache: 'no-store' }).then((r) => r.json()).then((d) => setLogado(Boolean(d.logado))).catch(() => setLogado(null));
  }, []);
  if (logado === null) return null;
  if (logado) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-sky-300">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.34 9.2 4 4 0 0 0 7 19h10.5Z" /><path d="m9 14 2 2 4-4" /></svg>
        Salvo na sua conta
      </span>
    );
  }
  return (
    <a href={`/api/auth/google?volta=${encodeURIComponent(volta)}`}
      className="inline-flex items-center gap-1.5 rounded-full border border-yellow-500/50 bg-yellow-500/10 px-3 py-2 text-[10px] font-black uppercase tracking-widest text-yellow-300 hover:bg-yellow-500/20">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M17.5 19a4.5 4.5 0 0 0 .5-8.97A6 6 0 0 0 6.34 9.2 4 4 0 0 0 7 19h10.5Z" /><path d="M12 12v6M9 15l3-3 3 3" /></svg>
      Entre com Google e salve {oque}
    </a>
  );
}
