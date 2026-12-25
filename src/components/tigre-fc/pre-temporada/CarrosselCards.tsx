'use client';
// Carrossel de cards do elenco, como a vitrine de um game: o card da frente em destaque e brilhando, os outros
// em leque dos lados; troca sozinho a cada ~2,6 s, dá para arrastar/deslizar e tocar num card para trazê-lo.
// Calculado em JS (não em CSS 3D) para funcionar igual no Safari do iPhone, e pausa fora da tela.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ELENCO_2027, POSICAO_LABEL, type Atleta2027 } from '@/data/tigre-fc-2027';
import CardFifa from './CardFifa';
import { som } from '@/lib/tigre-fc/som';

const DESTAQUES = ['jordi', 'sander', 'madson', 'eduardo-brock', 'luis-oyama', 'juninho', 'leo-naldi', 'neto-moura', 'diego-galo', 'tavinho', 'carlos-eduardo'];

const CARD_W = 150, CARD_H = 206; // tamanho "vitrine" do CardFifa

export default function CarrosselCards({ ids = DESTAQUES }: { ids?: string[] }) {
  const atletas = useMemo(
    () => ids.map((id) => ELENCO_2027.find((a) => a.id === id)).filter((a): a is Atleta2027 => Boolean(a?.foto)),
    [ids]);
  const n = atletas.length;

  const caixa = useRef<HTMLDivElement>(null);
  const itens = useRef<(HTMLDivElement | null)[]>([]);
  const posicao = useRef(0);                  // contínua: qual card está na frente (pode ser fracionária)
  const alvo = useRef<number | null>(null);   // ao tocar num card: desliza até ele
  const arraste = useRef<{ x: number; p: number; t: number; v: number } | null>(null);
  const moveu = useRef(false);
  const inercia = useRef(0);
  const pausadoAte = useRef(0);
  const visivel = useRef(true);
  const girando = useRef<number | null>(null); // referência do giro automático
  const largura = useRef(400);
  const [frente, setFrente] = useState(0);

  useEffect(() => {
    const el = caixa.current; if (!el) return;
    const ajustar = () => { largura.current = el.clientWidth; };
    ajustar();
    const ro = new ResizeObserver(ajustar); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visivel.current = e.isIntersecting; }, { rootMargin: '100px' });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  // Espaço entre os cards conforme a largura (celular mostra menos cards dos lados)
  const gaps = () => {
    const w = largura.current;
    return { g1: Math.min(CARD_W * 0.72, w * 0.24), g2: Math.min(CARD_W * 0.42, w * 0.11) };
  };

  useEffect(() => {
    if (!n) return;
    const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, ultimaFrente = -1, antes = performance.now();
    const quadro = (agora: number) => {
      raf = requestAnimationFrame(quadro);
      const dt = Math.min(50, agora - antes); antes = agora;
      if (!visivel.current) return;
      if (alvo.current !== null) {
        const d = alvo.current - posicao.current;
        posicao.current += d * Math.min(1, dt / 90);
        if (Math.abs(d) < 0.002) { posicao.current = alvo.current; alvo.current = null; }
      } else if (!arraste.current) {
        if (Math.abs(inercia.current) > 0.0004) { posicao.current += inercia.current * dt; inercia.current *= Math.pow(0.94, dt / 16); }
        else if (agora > pausadoAte.current && !reduzir) {
          // gira como vitrine de game: para um instante em cada card e desliza para o próximo
          const fase = (agora / 2600) % 1;
          const base = Math.floor(agora / 2600);
          const desliza = fase < 0.78 ? 0 : (1 - Math.cos(((fase - 0.78) / 0.22) * Math.PI)) / 2;
          if (girando.current === null) girando.current = posicao.current - base - desliza;
          posicao.current = girando.current + base + desliza;
        }
      }
      if (arraste.current || alvo.current !== null || Math.abs(inercia.current) > 0.0004 || agora <= pausadoAte.current) girando.current = null;

      const { g1, g2 } = gaps();
      let melhor = 0, melhorA = Infinity;
      for (let i = 0; i < n; i++) {
        const el = itens.current[i]; if (!el) continue;
        let off = ((i - posicao.current) % n + n) % n;       // 0..n
        if (off > n / 2) off -= n;                            // -n/2..n/2
        const ax = Math.abs(off);
        const x = Math.sign(off) * (ax <= 1 ? ax * g1 : g1 + (ax - 1) * g2);
        const escala = 1.06 - Math.min(ax, 3.2) * 0.13;
        const giro = -Math.max(-1.6, Math.min(1.6, off)) * 24;
        const op = ax > 3.4 ? 0 : 1 - Math.max(0, ax - 2.2) * 0.8;
        el.style.transform = `translate(-50%,-50%) translateX(${x.toFixed(1)}px) translateY(${(Math.min(ax, 3) * 6).toFixed(1)}px) perspective(800px) rotateY(${giro.toFixed(1)}deg) scale(${escala.toFixed(3)})`;
        el.style.zIndex = String(100 - Math.round(ax * 10));
        el.style.opacity = Math.max(0, op).toFixed(2);
        el.style.visibility = op <= 0 ? 'hidden' : 'visible';
        el.style.filter = ax < 0.35 ? 'none' : `brightness(${(1 - Math.min(ax, 3) * 0.2).toFixed(2)}) saturate(${(1 - Math.min(ax, 3) * 0.15).toFixed(2)})`;
        if (ax < melhorA) { melhorA = ax; melhor = i; }
      }
      if (melhor !== ultimaFrente) { ultimaFrente = melhor; setFrente(melhor); }
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, [n]);

  const trazer = (i: number) => {
    som.deslize((i - frente) > 0 ? .5 : -.5); // card deslizando para a frente
    let d = ((i - posicao.current) % n + n) % n;
    if (d > n / 2) d -= n;
    alvo.current = posicao.current + d;
    pausadoAte.current = performance.now() + 4000;
  };

  const inicio = (x: number) => { moveu.current = false; arraste.current = { x, p: posicao.current, t: performance.now(), v: 0 }; alvo.current = null; inercia.current = 0; };
  const mover = (x: number) => {
    const a = arraste.current; if (!a) return;
    if (Math.abs(x - a.x) > 6) moveu.current = true;
    const novo = a.p - (x - a.x) / gaps().g1;
    const agora = performance.now();
    a.v = (novo - posicao.current) / Math.max(1, agora - a.t);
    a.t = agora;
    posicao.current = novo;
  };
  const fim = () => {
    const a = arraste.current; if (!a) return;
    arraste.current = null;
    // solta com impulso e encaixa no card mais próximo
    const destino = Math.round(posicao.current + Math.max(-0.02, Math.min(0.02, a.v)) * 260);
    alvo.current = destino;
    pausadoAte.current = performance.now() + 3000;
  };

  if (!n) return null;
  const at = atletas[frente];

  return (
    <div data-livre className="w-full select-none">
      <div ref={caixa} className="relative mx-auto w-full overflow-hidden" style={{ height: CARD_H + 60, touchAction: 'pan-y', cursor: 'grab',
        maskImage: 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)' }}
        onPointerDown={(e) => inicio(e.clientX)}
        onPointerMove={(e) => mover(e.clientX)} onPointerUp={fim} onPointerCancel={fim} onPointerLeave={fim}
        aria-roledescription="carrossel" aria-label="Cards do elenco do Tigre FC">
        {/* chão de luz, como um palco de game */}
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-[62%] h-24 w-[80%] -translate-x-1/2 rounded-[50%]"
          style={{ background: 'radial-gradient(ellipse, rgba(245,196,0,.28), rgba(74,222,128,.08) 45%, transparent 70%)', filter: 'blur(6px)' }} />
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-[70%] h-px w-[70%] -translate-x-1/2"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(245,196,0,.6), transparent)' }} />
        {atletas.map((a, i) => (
          <div key={a.id} ref={(el) => { itens.current[i] = el; }} className="absolute left-1/2 top-1/2"
            style={{ width: CARD_W, height: CARD_H, willChange: 'transform', transformOrigin: 'center center' }}
            onClick={() => { if (!moveu.current && i !== frente) trazer(i); }}>
            {/* sem desfoque de vidro nos de trás (12 cards com blur pesam no celular) */}
            <CardFifa tamanho="vitrine" atleta={a} paraImagem={i !== frente} selecionado={i === frente} />
          </div>
        ))}
      </div>
      <div className="mt-1 text-center" aria-live="polite">
        <div className="text-sm font-black uppercase tracking-wide text-white">{at.nome}</div>
        <div className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
          {POSICAO_LABEL[at.posicao] ?? at.posicao}{at.numero != null ? ` · #${at.numero}` : ''}
        </div>
        <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
          {atletas.map((a, i) => (
            <span key={a.id} className="h-1.5 rounded-full transition-all" style={{ width: i === frente ? 18 : 6, background: i === frente ? '#F5C400' : '#333' }} />
          ))}
        </div>
      </div>
    </div>
  );
}
