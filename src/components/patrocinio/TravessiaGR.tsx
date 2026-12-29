'use client';
// GR Imports (peça única nas matérias e na home): um espaço reservado no meio da página, onde a scooter vem devagar desde a borda da
// tela puxando a faixa da marca (com botões discretos de WhatsApp e site) e estaciona. O espaço tem altura fixa (o texto não pula).
// Com movimento reduzido, ela já aparece estacionada.
import { useEffect, useRef, useState } from 'react';
import { ExternalLink, MessageCircle } from 'lucide-react';
import { GR } from '@/data/gr-imports';
import type { GrLocal } from '@/lib/gr-imports';
import { conviteAberto, enviarGr, useExposicaoGr } from './gr-rastreio';

export default function TravessiaGR({ pagina = null, local: LOCAL = 'materia_travessia' }: { pagina?: string | null; local?: GrLocal }) {
  const [fase, setFase] = useState<'espera' | 'chegando' | 'parada'>('espera');
  const ref = useRef<HTMLElement>(null);
  useExposicaoGr(ref, LOCAL, pagina, fase !== 'espera');

  useEffect(() => {
    const el = ref.current; if (!el) return;
    let espera: ReturnType<typeof setTimeout> | undefined;
    const largar = () => {
      if (conviteAberto() || document.querySelector('[role="dialog"][aria-modal="true"]')) { espera = setTimeout(largar, 500); return; } // só entra quando dá para ver
      setFase(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'parada' : 'chegando');
    };
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect(); largar();
    }, { threshold: .5 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(espera); };
  }, []);

  const ir = (e: Parameters<typeof enviarGr>[0]) => () => enviarGr(e, LOCAL, pagina);
  const botao = 'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/20 px-3 text-[11px] font-bold text-zinc-300 transition-colors hover:border-violet-400 hover:text-white';
  return (
    <aside ref={ref} aria-label={`Publicidade: ${GR.nome}`} className="not-prose relative -mx-3 my-10 sm:mx-0">
      <style>{`
        @keyframes gr-chega { from { transform: translateX(calc(-50vw - 50%)); } to { transform: none; } }
        @keyframes gr-pula { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-2px) } }
        @keyframes gr-vento { from { transform: translateX(0); opacity: .7 } to { transform: translateX(-40px); opacity: 0 } }
        .gr-trem[data-fase='espera'] { visibility: hidden; }
        .gr-trem[data-fase='chegando'] { animation: gr-chega 14s cubic-bezier(.3,.5,.4,1) both; }
        .gr-trem[data-fase='chegando'] .gr-scooter { animation: gr-pula .35s ease-in-out infinite; }
        .gr-vento i { animation: gr-vento .5s linear infinite; }
      `}</style>
      <span className="block px-3 text-[10px] font-bold text-zinc-500 sm:px-0">Publicidade</span>
      <div className="h-52 border-b border-white/15">
        <div data-fase={fase} onAnimationEnd={(e) => { if (e.target === e.currentTarget) setFase('parada'); }} className="gr-trem flex h-full items-end justify-center">
          {/* Faixa puxada pela scooter */}
          <div className="mb-4 flex min-w-0 flex-col gap-2 rounded-l-xl rounded-r-md border-2 border-violet-400 bg-[#120b1f] px-3 py-2 shadow-[0_0_20px_rgba(139,92,246,.4)] md:mb-6 md:px-4 md:py-3">
            <a href={GR.orcamento(LOCAL)} target="_blank" rel="noopener sponsored" onClick={ir('clique_orcamento')} aria-label={`${GR.nome}: pedir orçamento`} className="flex flex-col items-start gap-1 md:flex-row md:items-center md:gap-4">
              <img src={GR.logo} alt="" width={800} height={288} className="h-11 w-auto md:h-16" />
              <span className="text-[15px] font-black italic leading-tight text-white md:text-xl">
                O Tigre ruge em campo.<br /><span className="text-violet-300">O Leão leva você até lá.</span>
                <span className="mt-1 block text-[13px] font-bold not-italic text-yellow-300 md:text-base">Motos e scooters elétricas</span>
              </span>
            </a>
            <div className="flex gap-2 md:justify-end">
              <a href={GR.whatsapp} target="_blank" rel="noopener sponsored" onClick={ir('clique_whatsapp')} aria-label={`${GR.nome} no WhatsApp`} className={botao}><MessageCircle size={14} aria-hidden className="text-[#25D366]" />WhatsApp</a>
              <a href={GR.catalogo(LOCAL)} target="_blank" rel="noopener sponsored" onClick={ir('clique_catalogo')} aria-label={`Site da ${GR.nome}`} className={botao}><ExternalLink size={14} aria-hidden className="text-violet-300" />Site</a>
            </div>
          </div>
          {/* Cabo de reboque */}
          <span aria-hidden className="mb-10 h-0.5 w-3 shrink-0 bg-violet-300/80 md:w-10" />
          {/* Scooter (foto enviada pela GR, recortada); o rastro de vento some ao estacionar */}
          <span aria-hidden className="relative shrink-0">
            {fase === 'chegando' && <span className="gr-vento absolute -left-6 bottom-4 flex flex-col gap-1.5">{[0, 1, 2].map((i) => <i key={i} className="block h-0.5 w-8 rounded bg-white/60" style={{ animationDelay: `${i * .15}s` }} />)}</span>}
            <img src="/img/patrocinadores/gr-imports-scooter.webp" alt="" width={640} height={594} className="gr-scooter h-24 w-auto max-w-none md:h-36" />
          </span>
        </div>
      </div>
    </aside>
  );
}
