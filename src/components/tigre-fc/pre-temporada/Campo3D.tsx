'use client';
// Campo 3D com perspectiva real (câmera atrás do gol), na estética do CampoFifa:
// listras de corte, linhas neon, refletores e a garra como marca d'água.
// Os cards encolhem com a distância e podem ser arrastados; soltar sobre outro jogador troca os dois.
import { useRef, useState } from 'react';
import CardFifa from './CardFifa';
import { projetar, desprojetar } from '@/lib/tigre-fc/perspectiva';
import type { Atleta2027, Posicao } from '@/data/tigre-fc-2027';

export interface SlotCampo {
  id: string;
  posicao: Posicao;
  x: number;
  y: number;
  atleta: Atleta2027 | null;
  sonho: { nome: string; clube: string; posicao: string } | null;
}

interface Props {
  slots: SlotCampo[];
  capitao: string | null;
  selecionado: string | null;
  onTocar: (slotId: string) => void;
  onMover: (slotId: string, pos: { x: number; y: number }) => void;
  onTrocar: (a: string, b: string) => void;
}

const LIMIAR_TOQUE = 6;     // px: abaixo disso é toque, não arraste
const RAIO_TROCA = 9;       // unidades de campo para trocar de lugar com outro card

function pontos(arr: { x: number; y: number }[]) {
  return arr.map((p) => { const q = projetar(p.x, p.y); return `${q.left},${q.top}`; }).join(' ');
}

function elipse(cx: number, cy: number, rx: number, ry: number, n = 36) {
  return pontos(Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
  }));
}

export default function Campo3D({ slots, capitao, selecionado, onTocar, onMover, onTrocar }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const arraste = useRef<{ id: string; x0: number; y0: number; moveu: boolean } | null>(null);
  const [vivo, setVivo] = useState<{ id: string; x: number; y: number } | null>(null);

  function emCampo(clientX: number, clientY: number) {
    const r = ref.current!.getBoundingClientRect();
    return desprojetar(((clientX - r.left) / r.width) * 100, ((clientY - r.top) / r.height) * 100);
  }

  function alvoDeTroca(id: string, x: number, y: number) {
    let melhor: { id: string; d: number } | null = null;
    for (const s of slots) {
      if (s.id === id) continue;
      const d = Math.hypot(s.x - x, (s.y - y) * 0.8);
      if (d < RAIO_TROCA && (!melhor || d < melhor.d)) melhor = { id: s.id, d };
    }
    return melhor?.id ?? null;
  }

  function down(e: React.PointerEvent, id: string) {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    arraste.current = { id, x0: e.clientX, y0: e.clientY, moveu: false };
  }
  function move(e: React.PointerEvent) {
    const a = arraste.current; if (!a) return;
    if (!a.moveu && Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < LIMIAR_TOQUE) return;
    a.moveu = true;
    const p = emCampo(e.clientX, e.clientY);
    setVivo({ id: a.id, ...p });
  }
  function up(e: React.PointerEvent) {
    const a = arraste.current; arraste.current = null;
    if (!a) return;
    if (!a.moveu) { setVivo(null); onTocar(a.id); return; }
    const p = emCampo(e.clientX, e.clientY);
    const alvo = alvoDeTroca(a.id, p.x, p.y);
    if (alvo) onTrocar(a.id, alvo); else onMover(a.id, p);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(12);
    setVivo(null);
  }

  const alvoAtual = vivo ? alvoDeTroca(vivo.id, vivo.x, vivo.y) : null;
  const faixas = Array.from({ length: 12 }, (_, i) => i);

  return (
    <div ref={ref} className="relative w-full select-none overflow-hidden rounded-2xl"
      style={{ aspectRatio: '4 / 5', background: 'radial-gradient(ellipse 90% 60% at 50% 0%,#1c2a12 0%,#060906 55%,#020302 100%)', touchAction: 'none' }}>

      {/* Refletores */}
      <div className="pointer-events-none absolute -top-10 left-[8%] h-40 w-40 rounded-full bg-yellow-200/10 blur-3xl" />
      <div className="pointer-events-none absolute -top-10 right-[8%] h-40 w-40 rounded-full bg-yellow-200/10 blur-3xl" />

      {/* Gramado + linhas neon (SVG na mesma projeção dos cards) */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <filter id="neon" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="0.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <radialGradient id="luz" cx="50%" cy="55%" r="60%"><stop offset="0" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#000" stopOpacity=".35" /></radialGradient>
        </defs>
        {faixas.map((i) => (
          <polygon key={i} fill={i % 2 ? '#14532d' : '#166534'}
            points={pontos([{ x: 0, y: (i / 12) * 100 }, { x: 100, y: (i / 12) * 100 }, { x: 100, y: ((i + 1) / 12) * 100 }, { x: 0, y: ((i + 1) / 12) * 100 }])} />
        ))}
        <polygon fill="url(#luz)" points={pontos([{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }])} />
        <g fill="none" stroke="#F5C400" strokeOpacity=".75" strokeWidth=".45" filter="url(#neon)" vectorEffect="non-scaling-stroke">
          <polygon points={pontos([{ x: 2, y: 2 }, { x: 98, y: 2 }, { x: 98, y: 98 }, { x: 2, y: 98 }])} />
          <polyline points={pontos([{ x: 2, y: 50 }, { x: 98, y: 50 }])} />
          <polygon points={elipse(50, 50, 13, 10)} />
          <polygon points={pontos([{ x: 22, y: 2 }, { x: 78, y: 2 }, { x: 78, y: 17 }, { x: 22, y: 17 }])} />
          <polygon points={pontos([{ x: 36, y: 2 }, { x: 64, y: 2 }, { x: 64, y: 7 }, { x: 36, y: 7 }])} />
          <polygon points={pontos([{ x: 22, y: 98 }, { x: 78, y: 98 }, { x: 78, y: 83 }, { x: 22, y: 83 }])} />
          <polygon points={pontos([{ x: 36, y: 98 }, { x: 64, y: 98 }, { x: 64, y: 93 }, { x: 36, y: 93 }])} />
        </g>
      </svg>

      {/* Garra como marca d'água no círculo central */}
      {(() => { const c = projetar(50, 50); return (
        <img src="/img/garra-logo.png" alt="" className="pointer-events-none absolute opacity-[.08]"
          style={{ left: `${c.left}%`, top: `${c.top}%`, width: '24%', transform: 'translate(-50%,-50%) scaleY(.8)' }} />
      ); })()}

      {/* Jogadores */}
      {slots.map((s) => {
        const emArraste = vivo?.id === s.id;
        const pos = emArraste ? vivo! : s;
        const q = projetar(pos.x, pos.y);
        const vazio = !s.atleta && !s.sonho;
        return (
          <div key={s.id}
            onPointerDown={(e) => down(e, s.id)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { arraste.current = null; setVivo(null); }}
            className={`absolute ${alvoAtual === s.id ? 'tfc-slot-alvo' : ''}`}
            style={{
              left: `${q.left}%`, top: `${q.top}%`, zIndex: emArraste ? 200 : q.z,
              transform: `translate(-50%,-62%) scale(${q.escala})`, transformOrigin: '50% 62%',
              transition: emArraste ? 'none' : 'left .35s cubic-bezier(.2,.9,.3,1.1), top .35s cubic-bezier(.2,.9,.3,1.1), transform .35s',
              cursor: emArraste ? 'grabbing' : 'grab', touchAction: 'none',
            }}>
            {/* Sombra no gramado */}
            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%] bg-black/50 blur-[3px]" style={{ bottom: -6, width: 46, height: 10 }} />
            <CardFifa tamanho="campo" atleta={s.atleta} sonho={s.sonho} capitao={capitao === s.id}
              selecionado={selecionado === s.id} arrastando={emArraste} />
            {vazio && <div className="pointer-events-none mt-1 text-center text-[9px] font-black text-white/80 drop-shadow">{s.posicao}</div>}
          </div>
        );
      })}

      <div className="pointer-events-none absolute bottom-2 right-3 text-[9px] font-black uppercase tracking-widest text-white/35">
        Arraste para ajustar · solte sobre outro para trocar
      </div>
    </div>
  );
}
