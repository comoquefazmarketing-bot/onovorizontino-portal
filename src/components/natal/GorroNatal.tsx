'use client';
// Gorro de Natal por cima de um avatar (25/12). Fica sobre a foto, sem mexer nela, e some sozinho depois do
// Dia de Reis (src/lib/natal.ts). O pai precisa ser "relative" e não pode cortar o que passa da borda.
import { useId, useMemo } from 'react';
import { gorroSvg } from '@/lib/natal-arte';
import { natalAtivo } from '@/lib/natal';

export default function GorroNatal({ escala = 1, className = '' }: { escala?: number; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const svg = useMemo(() => gorroSvg(`g${uid}`), [uid]);
  if (!natalAtivo()) return null;
  return (
    <span aria-hidden className={`pointer-events-none absolute z-10 block select-none ${className}`}
      style={{ left: `${34 - (escala - 1) * 10}%`, top: `${-28 - (escala - 1) * 14}%`, width: `${72 * escala}%`, aspectRatio: '100 / 90', transform: 'rotate(14deg)' }}
      dangerouslySetInnerHTML={{ __html: svg }} />
  );
}
