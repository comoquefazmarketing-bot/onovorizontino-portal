'use client';
// Emblema de cada patente do Tigre FC, desenhado em SVG (estilo insígnia de ranked de game).
// Quanto mais alta a patente, mais metal, mais ornamento: divisas → garras → asas → coroa.
import { useId } from 'react';
import { PATENTES, divisaoDe, ROMANO } from '@/lib/tigre-fc/progresso';

type Estilo = { a: string; b: string; c: string; borda: string; divisas: number; garras: boolean; asas: boolean; coroa: boolean; estrela: boolean; hex: boolean };

// Do mais baixo (0) ao mais alto (6), na ordem de PATENTES invertida
const ESTILOS: Estilo[] = [
  { a: '#d4d4d8', b: '#71717a', c: '#3f3f46', borda: '#a1a1aa', divisas: 1, garras: false, asas: false, coroa: false, estrela: false, hex: false }, // Filhote
  { a: '#f3c48b', b: '#b4682a', c: '#5c3210', borda: '#e3a15c', divisas: 2, garras: false, asas: false, coroa: false, estrela: false, hex: false }, // Várzea (bronze)
  { a: '#fff1b8', b: '#e8b923', c: '#7a5a08', borda: '#ffe27a', divisas: 3, garras: false, asas: false, coroa: false, estrela: false, hex: false }, // Arquibancada (ouro)
  { a: '#fff6c8', b: '#f5c400', c: '#1a1400', borda: '#fff1a8', divisas: 0, garras: true, asas: false, coroa: false, estrela: false, hex: false }, // Garra Aurinegra
  { a: '#cffafe', b: '#22d3ee', c: '#083344', borda: '#a5f3fc', divisas: 0, garras: true, asas: false, coroa: false, estrela: true, hex: true },  // Fera do Jorjão
  { a: '#fff6c8', b: '#f5c400', c: '#5c4300', borda: '#ffffff', divisas: 0, garras: false, asas: true, coroa: false, estrela: true, hex: false }, // Lenda
  { a: '#ffe4f1', b: '#f5c400', c: '#7f1d1d', borda: '#ffffff', divisas: 0, garras: true, asas: true, coroa: true, estrela: false, hex: true },   // Imortal
];

/** 0 = Filhote … 6 = Imortal */
export function nivelDaPatente(nome: string) {
  const i = [...PATENTES].reverse().findIndex((p) => p.nome === nome);
  return Math.max(0, i);
}

/** Com `nivel`, desenha as divisas da divisão (I, II ou III) embaixo do emblema. */
export default function EmblemaPatente({ patente, tamanho = 40, titulo = true, nivel }: { patente: string; tamanho?: number; titulo?: boolean; nivel?: number }) {
  const id = useId().replace(/:/g, '');
  if (patente === 'Fundador') {
    // Patente exclusiva: brasão próprio (metade tigre, metade pantera), sem divisão.
    return <img src="/tigre-fc/fundador.webp" width={tamanho} height={tamanho} alt="Patente Fundador" title={titulo ? 'Fundador' : undefined}
      style={{ width: tamanho, height: tamanho, flexShrink: 0, objectFit: 'contain', filter: 'drop-shadow(0 0 6px rgba(245,196,0,.55))' }} />;
  }
  const div = nivel ? divisaoDe(nivel) : null;
  const rotulo = div ? `${patente} ${ROMANO[div]}` : patente;
  const e = ESTILOS[nivelDaPatente(patente)] ?? ESTILOS[0];
  const forma = e.hex
    ? 'M50 6 L88 26 L88 70 L50 94 L12 70 L12 26 Z'
    : 'M50 8 L86 20 L86 50 C86 72 70 86 50 94 C30 86 14 72 14 50 L14 20 Z';
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 100 100" role="img" aria-label={`Patente ${rotulo}`} style={{ flexShrink: 0, overflow: 'visible' }}>
      {titulo && <title>{rotulo}</title>}
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={e.a} /><stop offset=".5" stopColor={e.b} /><stop offset="1" stopColor={e.c} />
        </linearGradient>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c1c1f" /><stop offset="1" stopColor="#050505" />
        </linearGradient>
      </defs>
      {e.asas && (
        <g fill={`url(#m${id})`} stroke={e.c} strokeWidth="1.5">
          <path d="M16 34 C2 34 -6 46 -8 60 C2 54 8 56 14 58 C6 62 2 68 0 74 C8 70 14 70 18 68 Z" />
          <path d="M84 34 C98 34 106 46 108 60 C98 54 92 56 86 58 C94 62 98 68 100 74 C92 70 86 70 82 68 Z" />
        </g>
      )}
      <path d={forma} fill={`url(#m${id})`} stroke={e.borda} strokeWidth="2.5" />
      <path d={forma} fill={`url(#f${id})`} transform="translate(50 50) scale(.78) translate(-50 -50)" />
      {e.divisas > 0 && (
        <g fill="none" stroke={`url(#m${id})`} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
          {Array.from({ length: e.divisas }).map((_, k) => (
            <path key={k} d={`M32 ${62 - k * 13} L50 ${50 - k * 13} L68 ${62 - k * 13}`} />
          ))}
        </g>
      )}
      {e.garras && (
        <g stroke={`url(#m${id})`} strokeWidth="6.5" strokeLinecap="round">
          <path d="M36 32 L30 66" /><path d="M50 28 L46 70" /><path d="M64 32 L60 66" />
        </g>
      )}
      {e.estrela && (
        <path d="M50 20 L54 29 L64 30 L56.5 36.5 L59 46 L50 41 L41 46 L43.5 36.5 L36 30 L46 29 Z" fill={`url(#m${id})`}
          transform={e.garras ? 'translate(0 46) scale(1)' : 'translate(0 14) scale(1)'} />
      )}
      {div && (
        <g transform="translate(50 101)">
          {Array.from({ length: div }).map((_, k) => {
            const x = (k - (div - 1) / 2) * 15;
            return <path key={k} d={`M${x} -6 L${x + 6} 0 L${x} 6 L${x - 6} 0 Z`} fill={`url(#m${id})`} stroke="#050505" strokeWidth="1.5" />;
          })}
        </g>
      )}
      {e.coroa && (
        <path d="M28 4 L36 -10 L44 2 L50 -14 L56 2 L64 -10 L72 4 Z" fill={`url(#m${id})`} stroke={e.c} strokeWidth="1.5" />
      )}
    </svg>
  );
}
