'use client';
// GR Imports: a scooter atravessa a tela da esquerda para a direita puxando a faixa da marca, quando o leitor chega
// perto do card da GR no meio da matéria. Uma vez por sessão, ~7 s, sempre rotulada; com movimento reduzido, a faixa
// aparece parada e some sozinha. Espaço só da GR: a Bonani não aparece nas matérias.
import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { GR } from '@/data/gr-imports';
import { enviarGr, useExposicaoGr } from './gr-rastreio';

const CHAVE = 'gr:travessia';
const DURACAO = 7000;

export default function TravessiaGR({ ancora, pagina }: { ancora: string; pagina: string }) {
  const [fase, setFase] = useState<'espera' | 'passando' | 'fim'>('espera');
  const [parado, setParado] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useExposicaoGr(ref, 'materia_travessia', pagina, fase === 'passando');

  useEffect(() => {
    let visto = false; try { visto = sessionStorage.getItem(CHAVE) === '1'; } catch { /* sem storage: segue */ }
    const alvo = document.getElementById(ancora);
    if (visto || !alvo) return;
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      try { sessionStorage.setItem(CHAVE, '1'); } catch { /* */ }
      setParado(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      setFase('passando');
    }, { rootMargin: '0px 0px 35% 0px' });
    io.observe(alvo);
    return () => io.disconnect();
  }, [ancora]);

  useEffect(() => {
    if (fase !== 'passando') return;
    const t = setTimeout(() => setFase('fim'), parado ? 6000 : DURACAO);
    return () => clearTimeout(t);
  }, [fase, parado]);

  if (fase !== 'passando') return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-[55] overflow-hidden md:bottom-6">
      <style>{`
        @keyframes gr-passa { from { transform: translateX(-105%); } to { transform: translateX(100vw); } }
        @keyframes gr-pula { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-2px) } }
        @keyframes gr-vento { from { transform: translateX(0); opacity: .7 } to { transform: translateX(-40px); opacity: 0 } }
        @keyframes gr-aparece { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: none } }
        .gr-trem { animation: gr-passa ${DURACAO}ms cubic-bezier(.45,.05,.55,.95) both; }
        .gr-trem-parado { animation: gr-aparece .4s ease-out both; margin: 0 auto; }
        .gr-scooter { animation: gr-pula .35s ease-in-out infinite; }
        .gr-vento i { animation: gr-vento .5s linear infinite; }
        .gr-faixa { transform-origin: right center; animation: gr-pula .6s ease-in-out infinite reverse; }
      `}</style>
      <div ref={ref} className={`${parado ? 'gr-trem-parado' : 'gr-trem'} pointer-events-auto flex w-max items-end`}>
        {/* Faixa puxada pela scooter */}
        <a href={GR.orcamento('materia_travessia')} target="_blank" rel="noopener sponsored" onClick={() => enviarGr('clique_orcamento', 'materia_travessia', pagina)}
          aria-label={`Publicidade: ${GR.nome}. Pedir orçamento`}
          className="gr-faixa relative mb-6 flex items-center gap-3 rounded-l-xl rounded-r-md border-2 border-violet-400 bg-[#120b1f]/95 py-2 pl-3 pr-4 shadow-[0_0_24px_rgba(139,92,246,.55)] backdrop-blur">
          <img src={GR.logo} alt="" width={800} height={288} className="h-10 w-auto md:h-12" />
          <span className="max-w-[13rem] text-[13px] font-black italic leading-tight text-white md:max-w-none md:text-base">
            O Tigre ruge em campo.<br /><span className="text-violet-300">O Leão leva você até lá.</span>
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
    </div>
  );
}
