'use client';
// Patrocinador de liga, rastreado: impressão ao aparecer e clique pelo contador.
import { useRef } from 'react';
import { linkClique, useImpressao } from './rastreio';

type P = { nome: string; link: string | null; chave: string };
export default function LinkPatrocinadorLiga({ p, className = '', soTexto = false }: { p: P; className?: string; soTexto?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useImpressao(ref, p.chave, 'liga');
  return (
    <span ref={ref}>
      {soTexto ? p.nome : p.link
        ? <a href={linkClique(p.chave, 'liga')} target="_blank" rel="noopener sponsored" className={className || 'font-bold text-yellow-500'}>{p.nome}</a>
        : <b className="text-white">{p.nome}</b>}
    </span>
  );
}
