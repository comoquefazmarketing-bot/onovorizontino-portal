'use client';
// GR Imports (peça única nas matérias): a scooter atravessa a tela bem devagar puxando a faixa da marca, quando o leitor
// chega ao meio do texto. Uma vez por matéria, sempre rotulada; mouse ou foco na faixa param a scooter. Com movimento
// reduzido, a faixa aparece parada e some sozinha. Espaço só da GR: a Bonani não aparece nas matérias.
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { GR } from '@/data/gr-imports';
import { conviteAberto, enviarGr, useExposicaoGr } from './gr-rastreio';

const CHAVE = 'gr:travessia';
const DURACAO = 24000; // devagar, para dar tempo de ler (pedido do Felipe, 29/12)

export default function TravessiaGR({ pagina }: { pagina: string }) {
  const [fase, setFase] = useState<'espera' | 'passando' | 'fim'>('espera');
  const [parado, setParado] = useState(false);
  const [coberto, setCoberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const ancora = useRef<HTMLDivElement>(null);
  useExposicaoGr(ref, 'materia_travessia', pagina, fase === 'passando');

  useEffect(() => {
    let visto = false; const chave = `${CHAVE}:${pagina}`;
    try { visto = sessionStorage.getItem(chave) === '1'; } catch { /* sem storage: segue */ }
    const alvo = ancora.current;
    if (visto || !alvo) return;
    let espera: ReturnType<typeof setTimeout> | undefined;
    const largar = () => {
      if (conviteAberto()) { espera = setTimeout(largar, 500); return; } // só passa quando dá para ver
      try { sessionStorage.setItem(chave, '1'); } catch { /* */ }
      setParado(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      setFase('passando');
    };
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect(); largar();
    }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(alvo);
    return () => { io.disconnect(); clearTimeout(espera); };
  }, [pagina]);

  // Convite do Google abriu no meio do caminho: a scooter espera fechar
  useEffect(() => {
    if (fase !== 'passando') return;
    const t = setInterval(() => setCoberto(conviteAberto()), 400);
    return () => clearInterval(t);
  }, [fase]);

  useEffect(() => {
    if (fase !== 'passando' || !parado || coberto) return; // andando, quem encerra é o fim da animação
    const t = setTimeout(() => setFase('fim'), 15000);
    return () => clearTimeout(t);
  }, [fase, parado, coberto]);

  return (
    <>
    <div ref={ancora} aria-hidden className="h-px" />
    {fase === 'passando' && <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-[55] overflow-hidden md:bottom-6">
      <style>{`
        @keyframes gr-passa { from { transform: translateX(-105%); } to { transform: translateX(100vw); } }
        @keyframes gr-pula { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-2px) } }
        @keyframes gr-vento { from { transform: translateX(0); opacity: .7 } to { transform: translateX(-40px); opacity: 0 } }
        @keyframes gr-aparece { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }
        .gr-trem { animation: gr-passa ${DURACAO}ms linear both; }
        .gr-trem:has(:focus-visible) { animation-play-state: paused; }
        @media (hover: hover) { .gr-trem:hover { animation-play-state: paused; } }
        .gr-trem-parado { animation: gr-aparece .4s ease-out both; margin: 0 auto; }
        .gr-scooter { animation: gr-pula .35s ease-in-out infinite; }
        .gr-vento i { animation: gr-vento .5s linear infinite; }
        .gr-faixa { transform-origin: right center; animation: gr-pula .6s ease-in-out infinite reverse; }
      `}</style>
      <div ref={ref} onAnimationEnd={(e) => { if (e.target === e.currentTarget && !parado) setFase('fim'); }} className={`${parado ? 'gr-trem-parado' : 'gr-trem'} pointer-events-auto flex w-max items-end`} style={coberto ? { animationPlayState: 'paused' } : undefined}>
        {/* Faixa puxada pela scooter */}
        <a href={GR.orcamento('materia_travessia')} target="_blank" rel="noopener sponsored" onClick={() => enviarGr('clique_orcamento', 'materia_travessia', pagina)}
          aria-label={`Publicidade: ${GR.nome}. Pedir orçamento`}
          className="gr-faixa relative mb-4 mt-3 flex flex-col items-start gap-1 rounded-l-xl md:mb-6 md:flex-row md:items-center md:gap-4 rounded-r-md border-2 border-violet-400 bg-[#120b1f]/95 py-2 pl-3 pr-4 shadow-[0_0_24px_rgba(139,92,246,.55)] backdrop-blur">
          <img src={GR.logo} alt="" width={800} height={288} className="h-12 w-auto md:h-16" />
          <span className="whitespace-nowrap text-base font-black italic leading-tight text-white md:text-xl">
            O Tigre ruge em campo.<br /><span className="text-violet-300">O Leão leva você até lá.</span>
            <span className="mt-1 block text-sm font-bold not-italic text-yellow-300 md:text-base">Motos e scooters elétricas<br className="md:hidden" /><span className="hidden md:inline"> · </span>Peça seu orçamento</span>
          </span>
          <span className="absolute -top-2 left-3 rounded bg-black px-1.5 text-[9px] font-bold uppercase tracking-widest text-zinc-400">Publicidade</span>
          <button type="button" aria-label="Fechar publicidade" onClick={(e) => { e.preventDefault(); e.stopPropagation(); setFase('fim'); }}
            className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-black shadow"><X size={14} aria-hidden /></button>
        </a>
        {/* Cabo de reboque */}
        <span aria-hidden className="mb-10 h-0.5 w-8 bg-violet-300/80 md:w-12" />
        {/* Scooter (foto enviada pela GR, recortada) com rastro de vento */}
        <span aria-hidden className="relative">
          {!parado && <span className="gr-vento absolute -left-6 bottom-4 flex flex-col gap-1.5">{[0, 1, 2].map((i) => <i key={i} className="block h-0.5 w-8 rounded bg-white/60" style={{ animationDelay: `${i * .15}s` }} />)}</span>}
          <img src="/img/patrocinadores/gr-imports-scooter.webp" alt="" width={640} height={594} className="gr-scooter h-28 w-auto drop-shadow-[0_8px_12px_rgba(0,0,0,.6)] md:h-36" />
        </span>
      </div>
    </div>}
    </>
  );
}
