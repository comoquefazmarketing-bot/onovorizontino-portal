'use client';
// Campo 3D com perspectiva real: foto da Arena Tigre FC com câmera baixa atrás do gol
// (arquibancada e telão ao fundo), na mesma estética do projeto anterior.
// Os cards encolhem com a distância e podem ser arrastados; soltar sobre outro jogador troca os dois.
import { useEffect, useRef, useState } from 'react';
import CardFifa from './CardFifa';
import { SombrasHolofote, BrilhoHolofote, TorresHolofote } from './Holofotes';
import { projetar, desprojetar } from '@/lib/tigre-fc/perspectiva';
import { FORMACOES, type Atleta2027, type Posicao } from '@/data/tigre-fc-2027';

export interface SlotCampo {
  id: string;
  posicao: Posicao;
  x: number;
  y: number;
  atleta: Atleta2027 | null;
  sonho: { nome: string; clube: string; posicao: string; foto?: string } | null;
}

interface Props {
  slots: SlotCampo[];
  capitao: string | null;
  selecionado: string | null;
  onTocar: (slotId: string) => void;
  onMover: (slotId: string, pos: { x: number; y: number }) => void;
  onTrocar: (a: string, b: string) => void;
  /** Com a formação, cada setor ganha sua própria linha no gramado (ninguém fica escondido atrás de ninguém). */
  formacao?: string;
}

/** Deslocamento vertical fixo por setor: espaça ataque, meio, volância, defesa e gol por igual. Arrastar continua 1:1. */
const SETOR: Record<string, number> = { ATA: 0, MEI: 1, VOL: 2, LAT: 3, ZAG: 3, GOL: 4 };
function deslocamentoPorSetor(formacao?: string): Record<string, number> {
  const base = formacao ? FORMACOES[formacao] : undefined;
  if (!base) return {};
  const setores = [...new Set(base.map((s) => SETOR[s.posicao] ?? 2))].sort((a, b) => a - b);
  const out: Record<string, number> = {};
  for (const k of setores) {
    const doSetor = base.filter((s) => (SETOR[s.posicao] ?? 2) === k);
    const meio = doSetor.reduce((t, s) => t + s.y, 0) / doSetor.length;
    // Curva < 1: abre mais espaço do meio para a frente (o fundo do campo é mais "achatado" pela perspectiva)
    const t = setores.length > 1 ? setores.indexOf(k) / (setores.length - 1) : 0.5;
    const alvo = 1 + Math.pow(t, 0.82) * 93;
    for (const s of doSetor) out[s.id] = alvo - meio;
  }
  return out;
}
const limitarY = (y: number) => Math.min(97, Math.max(0, y));

const LIMIAR_TOQUE = 6;     // px: abaixo disso é toque, não arraste
const RAIO_TROCA = 9;       // unidades de campo para trocar de lugar com outro card

export default function Campo3D({ slots, capitao, selecionado, onTocar, onMover, onTrocar, formacao }: Props) {
  const dy = deslocamentoPorSetor(formacao);
  const yVis = (s: { id: string; y: number }) => limitarY(s.y + (dy[s.id] ?? 0));
  const ref = useRef<HTMLDivElement>(null);
  const arraste = useRef<{ id: string; x0: number; y0: number; moveu: boolean } | null>(null);
  const [vivo, setVivo] = useState<{ id: string; x: number; y: number } | null>(null);
  // Cards crescem com o campo: ~62px no celular, até ~2,2x no desktop
  const [fator, setFator] = useState(1.1);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const medir = () => setFator(Math.min(2.2, Math.max(1.1, el.clientWidth / 330)));
    medir();
    const ro = new ResizeObserver(medir); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  function emCampo(clientX: number, clientY: number) {
    const r = ref.current!.getBoundingClientRect();
    return desprojetar(((clientX - r.left) / r.width) * 100, ((clientY - r.top) / r.height) * 100);
  }

  function alvoDeTroca(id: string, x: number, y: number) {
    let melhor: { id: string; d: number } | null = null;
    for (const s of slots) {
      if (s.id === id) continue;
      const d = Math.hypot(s.x - x, (yVis(s) - y) * 0.8);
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
    // Guarda a posição "real" (sem o deslocamento do setor) para o arrastar seguir o dedo 1:1
    if (alvo) onTrocar(a.id, alvo); else onMover(a.id, { x: p.x, y: limitarY(p.y - (dy[a.id] ?? 0)) });
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(12);
    setVivo(null);
  }

  const alvoAtual = vivo ? alvoDeTroca(vivo.id, vivo.x, vivo.y) : null;

  return (
    <div ref={ref} className="relative w-full select-none overflow-hidden rounded-2xl"
      style={{ aspectRatio: '4 / 5', background: '#050805', touchAction: 'none' }}>

      {/* Arena Tigre FC: arquibancada, telão e gramado vistos de trás do gol */}
      <img src="/tigre-fc/arena-tigre-fc.webp" alt="" draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
      {/* Escurece levemente e dá brilho de refletor */}
      <div className="pointer-events-none absolute inset-0"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,.25) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,.35) 100%)' }} />
      <div className="pointer-events-none absolute -top-10 left-[6%] h-40 w-40 rounded-full bg-yellow-100/10 blur-3xl" />
      <div className="pointer-events-none absolute -top-10 right-[6%] h-40 w-40 rounded-full bg-yellow-100/10 blur-3xl" />
      <TorresHolofote />

      {/* Jogadores */}
      {slots.map((s) => {
        const emArraste = vivo?.id === s.id;
        const pos = emArraste ? vivo! : { x: s.x, y: yVis(s) };
        const q = projetar(pos.x, pos.y);
        const vazio = !s.atleta && !s.sonho;
        return (
          <div key={s.id}
            data-arrastar onPointerDown={(e) => down(e, s.id)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { arraste.current = null; setVivo(null); }}
            className={`absolute ${alvoAtual === s.id ? 'tfc-slot-alvo' : ''}`}
            style={{
              left: `${q.left}%`, top: `${q.top}%`, zIndex: emArraste ? 200 : q.z,
              transform: `translate(-50%,-62%) scale(${q.escala * fator})`, transformOrigin: '50% 62%',
              transition: emArraste ? 'none' : 'left .35s cubic-bezier(.2,.9,.3,1.1), top .35s cubic-bezier(.2,.9,.3,1.1), transform .35s',
              cursor: emArraste ? 'grabbing' : 'grab', touchAction: 'none',
            }}>
            {/* Sombras dos holofotes no gramado */}
            {!emArraste && !vazio && <SombrasHolofote w={56} x={pos.x} />}
            <div className="relative">
              <CardFifa tamanho="campo" atleta={s.atleta} sonho={s.sonho} capitao={capitao === s.id}
                selecionado={selecionado === s.id} arrastando={emArraste} />
              {!vazio && <BrilhoHolofote raio={9} />}
            </div>
            {vazio && <div className="pointer-events-none mt-1 text-center text-[9px] font-black text-white/80 drop-shadow">{s.posicao}</div>}
            {s.sonho && <div className="pointer-events-none absolute -inset-1 rounded-xl sonho-aura" />}
          </div>
        );
      })}

      <div className="pointer-events-none absolute bottom-2 right-3 text-[9px] font-black uppercase tracking-widest text-white/35">
        Arraste para ajustar · solte sobre outro para trocar
      </div>
    </div>
  );
}
