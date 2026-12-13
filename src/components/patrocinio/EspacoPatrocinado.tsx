'use client';
// Espaço de patrocínio rastreado. Com patrocinador ativo no admin: mostra a marca, conta impressão e clique.
// Sem patrocinador: mostra o "vazio" (ex.: "Sua marca aqui") ou nada.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { linkClique, useImpressao } from './rastreio';

type Pat = { id: string; nome: string; logo: string | null; temLink: boolean };
const cache = new Map<string, Promise<Pat | null>>();
function buscar(espaco: string) {
  if (!cache.has(espaco)) cache.set(espaco, fetch(`/api/patrocinio?espaco=${espaco}`).then((r) => r.json()).then((d) => d.patrocinador ?? null).catch(() => null));
  return cache.get(espaco)!;
}

export function usePatrocinador(espaco: string) {
  const [p, setP] = useState<Pat | null | undefined>(undefined);
  useEffect(() => { let vivo = true; buscar(espaco).then((x) => { if (vivo) setP(x); }); return () => { vivo = false; }; }, [espaco]);
  return p;
}

export default function EspacoPatrocinado({ espaco, rotulo, vazio = null, className = '' }: {
  espaco: string; rotulo: string; vazio?: ReactNode; className?: string;
}) {
  const p = usePatrocinador(espaco);
  const ref = useRef<HTMLDivElement>(null);
  useImpressao(ref, p?.id, espaco);
  if (p === undefined) return null;
  if (!p) return <>{vazio}</>;
  const conteudo = (
    <>
      <div className="text-[9px] font-black uppercase tracking-widest text-zinc-500">{rotulo}</div>
      <div className="mt-1 flex items-center justify-end gap-2">
        {p.logo && <img src={p.logo} alt="" className="h-7 w-auto max-w-[120px] object-contain" />}
        <span className="text-sm font-black uppercase text-white">{p.nome}</span>
      </div>
    </>
  );
  const cls = `block rounded-2xl border border-white/15 px-4 py-3 text-right transition-colors hover:border-yellow-500 ${className}`;
  return (
    <div ref={ref}>
      {p.temLink
        ? <a href={linkClique(p.id, espaco)} target="_blank" rel="noopener sponsored" className={cls}>{conteudo}</a>
        : <div className={cls}>{conteudo}</div>}
    </div>
  );
}
