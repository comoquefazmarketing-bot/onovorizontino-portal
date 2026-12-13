'use client';
// Banner rastreado (portal e Tigre FC). Só aparece quando há patrocinador ativo no espaço; sempre rotulado.
import { useRef } from 'react';
import { usePatrocinador } from './EspacoPatrocinado';
import { linkClique, useImpressao } from './rastreio';

export default function BannerPatrocinado({ espaco, className = '' }: { espaco: 'banner-portal' | 'banner-tigre-fc'; className?: string }) {
  const p = usePatrocinador(espaco);
  const ref = useRef<HTMLDivElement>(null);
  useImpressao(ref, p?.id, espaco);
  if (!p) return null;
  const miolo = (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-zinc-950 p-4 transition-colors hover:border-yellow-500/60">
      {p.logo && <img src={p.logo} alt={p.nome} className="h-12 w-auto max-w-[160px] object-contain" />}
      <div className="min-w-0">
        <div className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Publicidade · patrocinador</div>
        <div className="truncate text-base font-black uppercase text-white">{p.nome}</div>
      </div>
      {p.temLink && <span className="ml-auto shrink-0 text-xs font-black uppercase tracking-widest text-yellow-500">Conhecer →</span>}
    </div>
  );
  return (
    <div ref={ref} className={className}>
      {p.temLink ? <a href={linkClique(p.id, espaco)} target="_blank" rel="noopener sponsored">{miolo}</a> : miolo}
    </div>
  );
}
