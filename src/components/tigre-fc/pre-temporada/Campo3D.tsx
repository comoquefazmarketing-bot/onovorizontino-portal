'use client';
// Campo 3D com perspectiva real: foto da Arena Tigre FC com câmera baixa atrás do gol
// (arquibancada e telão ao fundo), na mesma estética do projeto anterior.
// Os cards encolhem com a distância e podem ser arrastados; soltar sobre outro jogador troca os dois.
import { useEffect, useRef, useState } from 'react';
import CardFifa, { COR_POSICAO } from './CardFifa';
import { SombrasHolofote } from './Holofotes';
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
  heroi?: string | null;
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
  // Ala adiantado (3-5-2) joga na linha dos volantes, não na dos zagueiros
  const setor = (s: { posicao: string; y: number }) => (s.posicao === 'LAT' && s.y < 60 ? 2 : SETOR[s.posicao] ?? 2);
  const setores = [...new Set(base.map(setor))].sort((a, b) => a - b);
  const out: Record<string, number> = {};
  for (const k of setores) {
    const doSetor = base.filter((s) => setor(s) === k);
    const meio = doSetor.reduce((t, s) => t + s.y, 0) / doSetor.length;
    const t = setores.length > 1 ? setores.indexOf(k) / (setores.length - 1) : 0.5;
    // O vão entre as linhas cresce junto com o card (que aumenta perto da câmera): sobra a mesma folga em todas
    const alvo = 1.5 + ((Math.pow(1 / LONGE, t) - 1) / (1 / LONGE - 1)) * 94;
    for (const s of doSetor) out[s.id] = alvo + (s.y - meio) * .1 - s.y;
  }
  return out;
}
/** Tamanho do card na linha de ataque em relação ao do goleiro. */
const LONGE = .8;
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

/** Jogador saiu da vaga: o card estoura em lascas douradas e a base sente o tranco. */
function estilhacar(el: HTMLElement) {
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('i'); p.setAttribute('aria-hidden', 'true'); el.appendChild(p);
    p.style.cssText = `position:absolute;left:50%;top:42%;width:${5 + (i % 3) * 3}px;height:${8 + (i % 4) * 3}px;pointer-events:none;z-index:6;background:linear-gradient(140deg,#fff1a8,#f5c400 50%,#6e5208);clip-path:polygon(20% 0,100% 30%,70% 100%,0 70%)`;
    const ang = (i / 12) * Math.PI * 2, r = 42 + Math.random() * 34;
    const a = p.animate([
      { transform: 'translate(-50%,-50%) scale(1.3)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(ang) * r}px), calc(-50% + ${Math.sin(ang) * r + 18}px)) rotate(${200 + i * 40}deg) scale(.3)`, opacity: 0 },
    ], { duration: 520 + Math.random() * 200, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'both' });
    a.onfinish = a.oncancel = () => p.remove();
  }
  el.querySelector('.tfc-corpo')?.animate([
    { transform: 'scale(1.3)', filter: 'brightness(4)' }, { transform: 'scale(.86)', filter: 'brightness(1.4)', offset: .45 }, { transform: 'none', filter: 'none' },
  ], { duration: 360, easing: 'ease-out' });
}

/** Linhas do gramado acesas, traçadas por cima das linhas da foto da arena (614×768, mesmo corte da imagem). */
const LINHAS = 'M0 346H186M428 346H614M186 348a121 29 0 1 0 242 0a121 29 0 1 0 -242 0M0 519H614M155 518Q307 461 458 518M24 726L62 638H552L592 726M0 727H614M150 254L127 275H487L463 254M0 278L43 254M572 252L614 278';
function LinhasAcesas() {
  return (
    <svg aria-hidden className="tfc-linhas" viewBox="0 0 614 768" preserveAspectRatio="xMidYMid slice">
      <path className="halo" d={LINHAS} /><path className="fio" d={LINHAS} />
    </svg>
  );
}

/** Vida no estádio: flashes na arquibancada, telão piscando e dois feixes varrendo o gramado. */
function EstadioVivo() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 16 }, (_, i) => (
        <i key={i} className="tfc-flash" style={{ left: `${(i * 37 + 5) % 97}%`, top: `${21.5 + ((i * 53) % 90) / 10}%`, animationDelay: `${((i * 71) % 60) / 10}s` }} />
      ))}
      <i className="tfc-feixe" style={{ left: '6%' }} /><i className="tfc-feixe tfc-feixe-d" style={{ right: '6%' }} />
      <i className="tfc-refletor" style={{ left: '5%' }} /><i className="tfc-refletor" style={{ right: '5%' }} />
      <i className="tfc-telao" />
    </div>
  );
}

export default function Campo3D({ slots, capitao, heroi, selecionado, onTocar, onMover, onTrocar, formacao }: Props) {
  const dy = deslocamentoPorSetor(formacao);
  const yVis = (s: { id: string; y: number }) => limitarY(s.y + (dy[s.id] ?? 0));
  const ref = useRef<HTMLDivElement>(null);
  const arraste = useRef<{ id: string; x0: number; y0: number; moveu: boolean } | null>(null);
  const [vivo, setVivo] = useState<{ id: string; x: number; y: number } | null>(null);
  // Cards crescem com a altura do campo, na medida em que cinco linhas cabem sem um cobrir o outro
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
    const medir = () => setFator(Math.min(2.2, Math.max(.8, el.clientHeight / 555)));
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
    const noCampo = new Set(Object.values(agora).filter(Boolean));
    const sairam = slots.filter((s) => antes[s.id] && !agora[s.id] && !noCampo.has(antes[s.id]));
    if (sairam.length) som.quase();
    if (sairam.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const s of sairam) { const el = ref.current?.querySelector<HTMLElement>(`[data-slot="${s.id}"]`); if (el) estilhacar(el); }
    }
    const novos = slots.filter((s) => agora[s.id] && agora[s.id] !== antes[s.id]);
    if (!novos.length) return;
    const cheio = (o: Record<string, string>) => slots.every((s) => o[s.id]);
    if (cheio(agora) && !cheio(antes)) setTimeout(() => som.tigre(), novos.length * 70 + 350); // time completo: o Tigre ruge
    try { navigator.vibrate?.(30); } catch { /* sem vibração (iPhone) */ }
    // o som sai do lado do campo onde o card cai (esquerda/direita no estéreo)
    const lado = (s: SlotCampo) => Math.max(-1, Math.min(1, (s.x - 50) / 40));
    som.deslize(lado(novos[0])); // o card deslizando até a posição
    novos.forEach((s, i) => setTimeout(() => som.encaixe(novos.length > 1 ? .8 : 1, lado(s)), i * 70 + 225)); // lock-in: batida grave e seca
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // o campo inteiro sente a batida
    ref.current?.querySelector('.tfc-gramado')?.animate([{ transform: 'none' }, { transform: 'translateY(3px) scale(1.006)' }, { transform: 'translateY(-2px)' }, { transform: 'none' }], { duration: 240, delay: 215, iterations: Math.min(4, novos.length) });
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
  const slotAlvo = alvoAtual ? slots.find((s) => s.id === alvoAtual) ?? null : null;
  // O ímã "pegou": um toque curto no dedo
  useEffect(() => { if (alvoAtual) { try { navigator.vibrate?.(8); } catch { /* sem vibração (iPhone) */ } } }, [alvoAtual]);

  return (
    <div ref={ref} className="relative aspect-[5/8] w-full select-none overflow-hidden rounded-2xl sm:aspect-[3/4]"
      style={{ background: '#050805', touchAction: 'pan-y' /* rola a página pelo gramado; os cards seguem com 'none' */ }}>

      <div className="tfc-cena absolute inset-0" data-ao-vivo={aoVivo}>
      {/* A foto e o que se alinha a ela ficam numa caixa 4:5 (proporção da imagem); o campo mais alto só corta as laterais */}
      <div className="pointer-events-none absolute inset-y-0 left-1/2 aspect-[4/5] h-full -translate-x-1/2">
      {/* Arena Tigre FC: arquibancada, telão e gramado vistos de trás do gol */}
      <img src="/tigre-fc/arena-tigre-fc.webp" alt="" draggable={false}
        className="tfc-gramado pointer-events-none absolute inset-0 h-full w-full object-cover" />
      {/* Escurece levemente e dá brilho de refletor */}
      <div className="pointer-events-none absolute inset-0"
        style={{ background: 'linear-gradient(to bottom, rgba(2,6,18,.35) 0%, rgba(2,6,18,.05) 34%, rgba(2,6,18,.12) 65%, rgba(2,6,18,.6) 100%), radial-gradient(ellipse at 50% 58%, transparent 45%, rgba(2,6,18,.55) 100%)' }} />
      <LinhasAcesas />
      {/* Letreiro do telão, por cima do nome que vem na foto */}
      <div aria-hidden className="tfc-letreiro"><span className="tfc-glitch" data-texto="ARENA TIGRE FC">ARENA TIGRE FC</span></div>
      <EstadioVivo />
      </div>
      <div aria-hidden className="tfc-nevoa" />

      <i aria-hidden className="tfc-scan" />

      {/* Jogadores */}
      {slots.map((s) => {
        const emArraste = vivo?.id === s.id;
        // Encaixe magnético: perto de outra posição, o card arrastado é puxado para ela (a troca continua sendo ao soltar)
        const ima = emArraste && slotAlvo;
        const pos = ima ? { x: vivo!.x + (slotAlvo.x - vivo!.x) * .75, y: vivo!.y + (yVis(slotAlvo) - vivo!.y) * .75 }
          : emArraste ? vivo! : { x: s.x, y: yVis(s) };
        const q = projetar(pos.x, pos.y);
        const vazio = !s.atleta && !s.sonho;
        const tipo = vazio ? 'vazio' : capitao === s.id ? 'capitao' : heroi === s.id ? 'heroi' : 'normal';
        return (
          <div key={s.id} data-slot={s.id}
            data-arrastar onPointerDown={(e) => down(e, s.id)} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { arraste.current = null; setVivo(null); }}
            className={`tfc-slot absolute ${alvoAtual === s.id ? 'tfc-slot-alvo' : ''} ${ima ? 'tfc-ima' : ''}`}
            style={{
              ['--pos' as string]: COR_POSICAO[s.posicao],
              left: `${q.left}%`, top: `${q.top}%`, zIndex: emArraste ? 200 : q.z,
              transform: `translate(-50%,-62%) scale(${(LONGE + (1 - LONGE) * Math.min(1, Math.max(0, pos.y / 100))) * fator})`, transformOrigin: '50% 62%',
              transition: ima ? 'left .12s ease-out, top .12s ease-out' : emArraste ? 'none' : 'left .35s cubic-bezier(.2,.9,.3,1.1), top .35s cubic-bezier(.2,.9,.3,1.1), transform .35s',
              cursor: emArraste ? 'grabbing' : 'grab', touchAction: 'none',
            }}>
            {/* Sombras dos holofotes no gramado */}
            {!emArraste && !vazio && <SombrasHolofote w={56} x={pos.x} />}
            {!emArraste && <span aria-hidden className="tfc-base" data-tipo={tipo} />}
            <span aria-hidden className="tfc-onda" /><span aria-hidden className="tfc-onda tfc-onda-2" />
            <div className="tfc-corpo relative">
              <CardFifa tamanho="campo" atleta={s.atleta} sonho={s.sonho} capitao={capitao === s.id} heroi={!vazio && heroi === s.id}
                selecionado={selecionado === s.id} arrastando={emArraste} vazioLabel={s.posicao} />
            </div>
            {s.sonho && <div className="pointer-events-none absolute -inset-1 rounded-xl sonho-aura" />}
          </div>
        );
      })}

      </div>
      <div className="pointer-events-none absolute bottom-2 right-3 text-[9px] font-black uppercase tracking-widest text-white/35">
        Arraste para ajustar<span className="hidden sm:inline"> · solte sobre outro para trocar</span>
      </div>
    </div>
  );
}
