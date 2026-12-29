'use client';
// GR Imports (peça única nas matérias e na home): um espaço reservado no meio da página, onde a placa da marca, com a scooter,
// vem devagar desde a borda da tela e estaciona. O X fecha até o fim da visita. O espaço tem altura fixa (o texto não pula).
// Com movimento reduzido, ela já aparece estacionada.
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { GR } from '@/data/gr-imports';
import type { GrLocal } from '@/lib/gr-imports';
import { conviteAberto, enviarGr, useExposicaoGr } from './gr-rastreio';

const FECHOU = 'gr_placa_fechada';

export default function TravessiaGR({ pagina = null, local: LOCAL = 'materia_travessia' }: { pagina?: string | null; local?: GrLocal }) {
  const [fase, setFase] = useState<'espera' | 'chegando' | 'parada'>('espera');
  const [fechada, setFechada] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useExposicaoGr(ref, LOCAL, pagina, fase !== 'espera' && !fechada);

  useEffect(() => {
    const el = ref.current; if (!el) return;
    try { if (sessionStorage.getItem(FECHOU)) { setFechada(true); return; } } catch { /* sem armazenamento: mostra */ }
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
  const fechar = () => { try { sessionStorage.setItem(FECHOU, '1'); } catch { /* fecha só nesta página */ } setFechada(true); };
  if (fechada) return null;
  return (
    <aside ref={ref} aria-label={`Publicidade: ${GR.nome}`} className="not-prose relative -mx-3 my-10 sm:mx-0">
      <style>{`
        @keyframes gr-chega { from { transform: translateX(calc(-50vw - 50%)); } to { transform: none; } }
        @keyframes gr-pula { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-2px) } }
        @keyframes gr-vento { from { transform: translateX(0); opacity: .7 } to { transform: translateX(-40px); opacity: 0 } }
        .gr-trem[data-fase='espera'] { visibility: hidden; }
        .gr-trem[data-fase='chegando'] { animation: gr-chega 14s cubic-bezier(.3,.5,.4,1) both; }
        .gr-trem[data-fase='chegando'] .gr-scooter { animation: gr-pula .35s ease-in-out infinite; }
        .gr-placa { border: 1.5px solid transparent; background: linear-gradient(rgb(11 9 20 / .95), rgb(11 9 20 / .95)) padding-box, linear-gradient(100deg, #a855f7, #7c3aed 45%, #f5c400) border-box; }
        .gr-vento i { animation: gr-vento .5s linear infinite; }
      `}</style>
      <div className="flex h-52 items-center border-b border-white/10 lg:h-40">
        <div data-fase={fase} onAnimationEnd={(e) => { if (e.target === e.currentTarget) setFase('parada'); }} className="gr-trem flex w-full justify-center px-2 lg:px-0">
          {/* Placa: no celular em três linhas; no computador, logo, frase e botão com a scooter lado a lado */}
          <div className="gr-placa relative grid w-full max-w-[352px] grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 rounded-3xl px-4 py-3 shadow-[0_18px_44px_rgba(0,0,0,.75),0_0_26px_rgba(168,85,247,.28)] backdrop-blur-md lg:w-auto lg:max-w-none lg:grid-cols-[auto_auto_auto_auto] lg:rounded-full lg:py-2 lg:pl-7 lg:pr-11">
            {fase === 'chegando' && <span aria-hidden className="gr-vento absolute -left-10 top-1/2 flex flex-col gap-1.5">{[0, 1, 2].map((i) => <i key={i} className="block h-0.5 w-8 rounded bg-white/60" style={{ animationDelay: `${i * .15}s` }} />)}</span>}
            <a href={GR.catalogo(LOCAL)} target="_blank" rel="noopener sponsored" onClick={ir('clique_catalogo')} aria-label={`Site da ${GR.nome}`} className="col-span-2 flex items-center gap-3 justify-self-start lg:col-span-1 lg:flex-col lg:items-start lg:gap-1">
              <img src={GR.logo} alt="" width={800} height={288} className="h-9 w-auto" />
              <span className="rounded-full border border-white/15 px-2 py-0.5 text-[9px] font-bold tracking-wider text-zinc-400">PATROCÍNIO</span>
            </a>
            <p className="col-span-2 m-0 lg:col-span-1">
              <span className="block whitespace-nowrap text-[14px] font-black italic leading-tight text-white min-[370px]:text-[15px]">O Tigre ruge. <span className="text-violet-300">O Leão leva você até lá.</span></span>
              <span className="mt-1 block whitespace-nowrap text-xs font-medium text-zinc-400">Motos e scooters elétricas · Oficina em NH</span>
            </p>
            <a href={GR.whatsapp} target="_blank" rel="noopener sponsored" onClick={ir('clique_whatsapp')} aria-label={`Pedir orçamento à ${GR.nome} no WhatsApp`}
              className="inline-flex min-h-11 items-center justify-center justify-self-start whitespace-nowrap rounded-full bg-[#25D366] px-5 text-sm font-black text-[#04140a] shadow-[0_0_18px_rgba(37,211,102,.35)] transition-colors hover:bg-[#4be383] lg:px-4">Orçamento ⚡</a>
            {/* Scooter: foto enviada pela GR, recortada */}
            <img src="/img/patrocinadores/gr-imports-scooter.webp" alt="" width={640} height={594} className="gr-scooter -my-3 h-24 w-auto max-w-none drop-shadow-[0_0_14px_rgba(168,85,247,.65)] lg:-my-5 lg:h-28" />
            <button type="button" onClick={fechar} aria-label="Fechar anúncio" className="absolute right-1 top-1 grid h-9 w-9 place-items-center rounded-full text-zinc-500 transition-colors hover:text-white lg:right-3"><X size={14} aria-hidden /></button>
          </div>
        </div>
      </div>
    </aside>
  );
}
