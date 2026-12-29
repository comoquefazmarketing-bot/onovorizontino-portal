'use client';
// GR Imports no meio da matéria: espaço só dela (a Bonani não aparece nas matérias). Sempre rotulado como publicidade.
import { useRef } from 'react';
import { MessageCircle, Wrench, MapPin, Zap } from 'lucide-react';
import { GR } from '@/data/gr-imports';
import { enviarGr, useExposicaoGr } from './gr-rastreio';

export const ANCORA_GR = 'gr-imports-materia';

export default function CardGRMateria({ pagina }: { pagina: string }) {
  const ref = useRef<HTMLElement>(null);
  useExposicaoGr(ref, 'materia_card', pagina);
  const ir = (e: Parameters<typeof enviarGr>[0]) => () => enviarGr(e, 'materia_card', pagina);
  const botao = 'flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-black transition-transform active:scale-95';
  return (
    <aside ref={ref} id={ANCORA_GR} aria-label={`Publicidade: ${GR.nome}`} className="not-prose relative my-10 overflow-hidden rounded-2xl border border-violet-500/50 bg-[#120b1f] p-5 text-white shadow-[0_0_40px_rgba(139,92,246,.25)]">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_120%_at_100%_0%,rgba(139,92,246,.35),transparent),radial-gradient(40%_90%_at_0%_100%,rgba(245,196,0,.14),transparent)]" />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-bold text-zinc-400">Publicidade · 2º Patrocinador Oficial</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-yellow-400/50 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-yellow-300"><Zap size={12} aria-hidden />Elétrica</span>
        </div>
        <a href={GR.orcamento('materia_card')} target="_blank" rel="noopener sponsored" onClick={ir('clique_orcamento')} className="mt-3 block">
          <img src={GR.logo} alt={GR.nome} width={800} height={288} loading="lazy" className="h-auto w-full max-w-sm" />
        </a>
        <p className="mt-3 text-xl font-black italic leading-tight sm:text-2xl">O Tigre ruge em campo. <span className="text-violet-300">O Leão leva você até lá.</span></p>
        <p className="mt-2 text-sm text-zinc-300">Motos, scooters, patinetes e bikes elétricas, com oficina própria em Novo Horizonte para bateria, motor e revisão.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <a href={GR.orcamento('materia_card')} target="_blank" rel="noopener sponsored" onClick={ir('clique_orcamento')} className={`${botao} bg-violet-500 text-white`}>Quero orçamento em 1 minuto</a>
          <a href={GR.whatsapp} target="_blank" rel="noopener sponsored" onClick={ir('clique_whatsapp')} className={`${botao} bg-[#25D366] text-black`}><MessageCircle size={18} aria-hidden />Falar no WhatsApp</a>
          <a href={GR.assistencia('materia_card')} target="_blank" rel="noopener sponsored" onClick={ir('clique_assistencia')} className={`${botao} border border-violet-400/70 text-violet-200`}><Wrench size={18} aria-hidden />Assistência técnica</a>
          <a href={GR.rota} target="_blank" rel="noopener sponsored" onClick={ir('clique_rota')} className={`${botao} border border-white/20 text-zinc-200`}><MapPin size={18} aria-hidden />Como chegar à loja</a>
        </div>
        <p className="mt-3 text-xs text-zinc-400">{GR.endereco} · <a href={GR.catalogo('materia_card')} target="_blank" rel="noopener sponsored" onClick={ir('clique_catalogo')} className="font-bold text-violet-300 underline-offset-2 hover:underline">Ver todos os modelos</a></p>
      </div>
    </aside>
  );
}
