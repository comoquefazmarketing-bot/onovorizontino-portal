'use client';
// Botão flutuante da Duda no canto inferior direito de todas as telas do Tigre FC (acima da barra do app).
// Na primeira visita (e depois a cada 3 dias) mostra um balão "Dúvida? Fala comigo!" por alguns segundos.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AvatarDuda from './AvatarDuda';

const CHAVE = 'tfc:duda:balao';

export default function BotaoDuda() {
  const p = usePathname() ?? '';
  const [balao, setBalao] = useState(false);

  useEffect(() => {
    try {
      const ult = Number(localStorage.getItem(CHAVE) ?? 0);
      if (Date.now() - ult < 3 * 86400_000) return;
      const a = setTimeout(() => { setBalao(true); localStorage.setItem(CHAVE, String(Date.now())); }, 2500);
      const b = setTimeout(() => setBalao(false), 9500);
      return () => { clearTimeout(a); clearTimeout(b); };
    } catch { /* navegação privada: sem balão */ }
  }, []);

  if (p.startsWith('/tigre-fc/ajuda') || p.startsWith('/tigre-fc/temporada-2026')) return null;
  // No ranking há a barra fixa "sua posição" no rodapé: o botão sobe um pouco
  const extra = p.startsWith('/tigre-fc/ranking') ? 72 : 0;

  return (
    <div data-livre className="pointer-events-none fixed right-3 z-[55] flex max-w-[calc(100vw-24px)] items-end gap-2 sm:right-5"
      style={{ bottom: `calc(var(--shell-bottom, 0px) + ${16 + extra}px)` }}>
      {balao && (
        <button type="button" onClick={() => setBalao(false)}
          className="tfc-duda-balao pointer-events-auto mb-3 max-w-[11rem] rounded-2xl rounded-br-sm border border-yellow-500/50 bg-zinc-950/95 px-3 py-2 text-left text-xs font-bold text-white shadow-lg">
          Dúvida? <span className="text-yellow-400">Fala comigo!</span> 🐯
        </button>
      )}
      <Link href="/tigre-fc/ajuda" aria-label="Falar com a Duda, assistente do Tigre FC"
        className="tfc-duda-botao group pointer-events-auto relative block rounded-full transition-transform active:scale-90">
        <span aria-hidden className="tfc-duda-pulso absolute inset-0 rounded-full" />
        <AvatarDuda tamanho={60} className="relative drop-shadow-[0_6px_14px_rgba(0,0,0,.6)] transition-transform group-hover:scale-105" />
        <span aria-hidden className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-black bg-green-400" />
      </Link>
      <style>{`
        .tfc-duda-pulso { background: radial-gradient(circle, rgba(245,196,0,.45), transparent 70%); animation: tfcDudaPulso 2.6s ease-out infinite; }
        @keyframes tfcDudaPulso { 0% { transform: scale(.9); opacity: .9 } 100% { transform: scale(1.18); opacity: 0 } }
        .tfc-duda-balao { animation: tfcDudaBalao .35s cubic-bezier(.2,1.4,.4,1) both; transform-origin: bottom right; }
        @keyframes tfcDudaBalao { from { transform: scale(.6); opacity: 0 } to { transform: scale(1); opacity: 1 } }
        @media (prefers-reduced-motion: reduce) { .tfc-duda-pulso, .tfc-duda-balao { animation: none } }
      `}</style>
    </div>
  );
}
