'use client';
// Campo 3D com perspectiva real: foto da Arena Tigre FC com câmera baixa atrás do gol
// (arquibancada e telão ao fundo), na mesma estética do projeto anterior.
// Os cards encolhem com a distância e podem ser arrastados; soltar sobre outro jogador troca os dois.
import { useEffect, useRef, useState } from 'react';
import CardFifa from './CardFifa';
import { SombrasHolofote, BrilhoHolofote, TorresHolofote } from './Holofotes';
import { som } from '@/lib/tigre-fc/som';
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

/** Poeira ao redor do pé da carta: bolinhas de vida curta, criadas e removidas na hora (sem re-render). */
function levantarPoeira(el: HTMLElement, delay: number) {
  for (let i = 0; i < 9; i++) {
    const p = document.createElement('i'); p.className = 'tfc-poeira'; p.setAttribute('aria-hidden', 'true'); el.appendChild(p);
    const lado = i / 8 * 2 - 1, dx = lado * (34 + Math.random() * 22), dy = -(6 + Math.random() * 20) * (1.2 - Math.abs(lado) * .6);
    const a = p.animate([
      { transform: 'translate(-50%,-50%) scale(.25)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * .6}px), calc(-50% + ${dy * .5}px)) scale(1)`, opacity: .8, offset: .22 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.9)`, opacity: 0 },
    ], { duration: 620 + Math.random() * 260, delay, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
    a.onfinish = a.oncancel = () => p.remove();
  }
}

/** Vida no estádio: flashes na arquibancada, telão piscando e dois feixes varrendo o gramado. */
function EstadioVivo() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} className="tfc-flash" style={{ left: `${(i * 37 + 5) % 97}%`, top: `${21.5 + ((i * 53) % 90) / 10}%`, animationDelay: `${((i * 71) % 60) / 10}s` }} />
      ))}
      <i className="tfc-feixe" style={{ left: '6%' }} /><i className="tfc-feixe tfc-feixe-d" style={{ right: '6%' }} />
      <i className="tfc-telao" />
    </div>
  );
}

export default function Campo3D({ slots, capitao, selecionado, onTocar, onMover, onTrocar, formacao }: Props) {
  const dy = deslocamentoPorSetor(formacao);
  const yVis = (s: { id: string; y: number }) => limitarY(s.y + (dy[s.id] ?? 0));
  const ref = useRef<HTMLDivElement>(null);
  const arraste = useRef<{ id: string; x0: number; y0: number; moveu: boolean } | null>(null);
  const [vivo, setVivo] = useState<{ id: string; x: number; y: number } | null>(null);
  // Cards crescem com o campo: ~62px no celular, até ~2,2x no desktop
  const [fator, setFator] = useState(1.1);
  // Câmera entra voando quando o campo aparece na tela; durante o arraste a cena fica parada (o dedo manda)
  const [aoVivo, setAoVivo] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setAoVivo(true); io.disconnect(); } }, { threshold: .35 });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const medir = () => setFator(Math.min(2.2, Math.max(1.1, el.clientWidth / 330)));
    medir();
    const ro = new ResizeObserver(medir); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Jogador entrou (ou trocou) numa posição: o card cai no gramado e abre uma onda dourada. Usa a Web Animations API,
  // sem re-render; em "auto-escalar" os cards caem em sequência.
  const ocupantes = useRef<Record<string, string> | null>(null);
  const nascido = useRef(0);
  const mapa = slots.map((s) => `${s.id}=${s.atleta?.id ?? s.sonho?.nome ?? ''}`).join('|');
  useEffect(() => {
    if (!nascido.current) nascido.current = performance.now();
    const agora = Object.fromEntries(slots.map((s) => [s.id, s.atleta?.id ?? s.sonho?.nome ?? '']));
    const antes = ocupantes.current; ocupantes.current = agora;
    // Time salvo sendo carregado ao abrir a página não conta como jogada
    if (!antes || performance.now() - nascido.current < 900) return;
    const novos = slots.filter((s) => agora[s.id] && agora[s.id] !== antes[s.id]);
    if (!novos.length) return;
    try { navigator.vibrate?.(30); } catch { /* sem vibração (iPhone) */ }
    // o som sai do lado do campo onde o card cai (esquerda/direita no estéreo)
    const lado = (s: SlotCampo) => Math.max(-1, Math.min(1, (s.x - 50) / 40));
    som.deslize(lado(novos[0])); // o card deslizando até a posição
    novos.forEach((s, i) => setTimeout(() => som.encaixe(novos.length > 1 ? .8 : 1, lado(s)), i * 70 + 225)); // lock-in: batida grave e seca
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // o campo inteiro sente a batida
    ref.current?.querySelector('.tfc-cena > img')?.animate([{ transform: 'none' }, { transform: 'translateY(3px) scale(1.006)' }, { transform: 'translateY(-2px)' }, { transform: 'none' }], { duration: 240, delay: 215, iterations: Math.min(4, novos.length) });
    novos.forEach((s, i) => {
      const el = ref.current?.querySelector<HTMLElement>(`[data-slot="${s.id}"]`); if (!el) return;
      const delay = i * 70; levantarPoeira(el, delay + 215);
      el.querySelector('.tfc-corpo')?.animate([
        { transform: 'translateY(-26px) scale(1.4)', opacity: 0 },
        { transform: 'translateY(2px) scale(.94)', opacity: 1, offset: .55 },
        { transform: 'translateY(-2px) scale(1.03)', offset: .78 },
        { transform: 'none', opacity: 1 },
      ], { duration: 420, delay, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'backwards' });
      el.querySelectorAll('.tfc-onda').forEach((o, k) => o.animate([
        { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 },
      ], { duration: 620, delay: delay + 210 + k * 110, easing: 'ease-out' }));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapa]);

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
    if (!a.moveu) { setVivo(null); som.toque(); onTocar(a.id); return; }
    const p = emCampo(e.clientX, e.clientY);
    const alvo = alvoDeTroca(a.id, p.x, p.y);
    // Guarda a posição "real" (sem o deslocamento do setor) para o arrastar seguir o dedo 1:1
    if (alvo) onTrocar(a.id, alvo); else onMover(a.id, { x: p.x, y: limitarY(p.y - (dy[a.id] ?? 0)) });
    som.encaixe(.45);
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate?.(12);
    setVivo(null);
  }

  const alvoAtual = vivo ? alvoDeTroca(vivo.id, vivo.x, vivo.y) : null;

  return (
    <div ref={ref} className="relative w-full select-none overflow-hidden rounded-2xl"
      style={{ aspectRatio: '4 / 5', background: '#050805', touchAction: 'none' }}>

      <div className="tfc-cena absolute inset-0" data-ao-vivo={aoVivo}>
      {/* Arena Tigre FC: arquibancada, telão e gramado vistos de trás do gol */}
      <img src="/tigre-fc/arena-tigre-fc.webp" alt="" draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
      {/* Escurece levemente e dá brilho de refletor */}
      <div className="pointer-events-none absolute inset-0"
        style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,.25) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 70%, rgba(0,0,0,.35) 100%)' }} />
      <div className="pointer-events-none absolute -top-10 left-[6%] h-40 w-40 rounded-full bg-yellow-100/10 blur-3xl" />
      <div className="pointer-events-none absolute -top-10 right-[6%] h-40 w-40 rounded-full bg-yellow-100/10 blur-3xl" />
      <TorresHolofote />
      <EstadioVivo />

      {/* Jogadores */}
      {slots.map((s) => {
        const emArraste = vivo?.id === s.id;
        const pos = emArraste ? vivo! : { x: s.x, y: yVis(s) };
        const q = projetar(pos.x, pos.y);
        const vazio = !s.atleta && !s.sonho;
        return (
          <div key={s.id} data-slot={s.id}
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
            <span aria-hidden className="tfc-onda" /><span aria-hidden className="tfc-onda tfc-onda-2" />
            <div className="tfc-corpo relative">
              <CardFifa tamanho="campo" atleta={s.atleta} sonho={s.sonho} capitao={capitao === s.id}
                selecionado={selecionado === s.id} arrastando={emArraste} />
              {!vazio && <BrilhoHolofote raio={9} />}
            </div>
            {vazio && <div className="pointer-events-none mt-1 text-center text-[9px] font-black text-white/80 drop-shadow">{s.posicao}</div>}
            {s.sonho && <div className="pointer-events-none absolute -inset-1 rounded-xl sonho-aura" />}
          </div>
        );
      })}

      </div>
      <div className="pointer-events-none absolute bottom-2 right-3 text-[9px] font-black uppercase tracking-widest text-white/35">
        Arraste para ajustar · solte sobre outro para trocar
      </div>
    </div>
  );
}
