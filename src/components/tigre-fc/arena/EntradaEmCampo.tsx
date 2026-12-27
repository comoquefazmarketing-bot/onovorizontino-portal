'use client';
// "Entrada em campo": apresentação do time do torcedor em tela cheia, como transmissão de TV.
// Refletores acendem, a câmera corre de jogador em jogador, o telão mostra o nome e o drone abre no fim.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { vibrar } from '@/lib/tigre-fc/vibrar';
import { arquibancada, som } from '@/lib/tigre-fc/som';
import { useGameAudio } from '@/lib/tigre-fc/useGameAudio';
import BotaoSom from '../BotaoSom';
import type { SlotCampo } from '../pre-temporada/Campo3D';
import type { Arena3D as Arena, JogadorArena, Quadro } from '@/lib/tigre-fc/arena3d';

const ORDEM: Record<string, number> = { GOL: 0, LAT: 1, ZAG: 1, VOL: 2, MEI: 3, ATA: 4 };
const NOME: Record<string, string> = { GOL: 'Goleiro', LAT: 'Lateral', ZAG: 'Zagueiro', VOL: 'Volante', MEI: 'Meia', ATA: 'Atacante' };
const INICIO = 2.1, PASSO = 0.92;

export default function EntradaEmCampo({ slots, capitao, nomeTime, onFechar, onCompartilhar, rotuloAcao = 'Salvar e compartilhar' }: { rotuloAcao?: string; slots: SlotCampo[]; capitao: string | null; nomeTime: string; onFechar: () => void; onCompartilhar: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const arena = useRef<Arena | null>(null);
  const [atual, setAtual] = useState(-1);
  const [fim, setFim] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [semArena, setSemArena] = useState(false);
  const encerrar = useRef<(() => void) | null>(null);
  const { ligado, ligar } = useGameAudio();
  const fechar = useRef(onFechar); fechar.current = onFechar;
  const [time] = useState<JogadorArena[]>(() => slots.filter((s) => s.atleta || s.sonho)
    .sort((a, b) => (ORDEM[a.posicao] - ORDEM[b.posicao]) || a.x - b.x)
    .map((s) => ({ nome: s.atleta?.nome ?? s.sonho!.nome, posicao: s.posicao, foto: s.atleta?.foto ?? s.sonho?.foto, x: s.x, y: s.y, capitao: capitao === s.id })));

  useEffect(() => {
    let vivo = true, reserva = false, acabou = false, ultimo = -1;
    const relogios: ReturnType<typeof setTimeout>[] = [];
    const depois = (ms: number, f: () => void) => { relogios.push(setTimeout(() => { if (vivo) f(); }, ms)); };
    const bater = (i: number) => { const c = time[i]?.capitao; som.impacto(c ? 1 : .8); vibrar(c ? [35, 30, 60] : 30); if (c && !acabou) som.capitao(); };
    const chamar = (i: number) => { ultimo = i; som.queda(); som.tambor(.5 + i * .05); arquibancada(.45 + i * .04); setAtual(i); };
    const concluir = () => { acabou = true; setFim(true); vibrar([40, 60, 120]); som.apito(1); arquibancada(.7); depois(900, () => som.tigre()); depois(2600, () => arquibancada(.25)); };
    // Aparelho sem 3D (ou placa de vídeo que caiu no meio): a apresentação segue sobre a foto do estádio, com os mesmos sons
    const seguirSemArena = () => {
      if (!vivo || reserva) return;
      reserva = true; setCarregando(false); setSemArena(true);
      if (acabou) return;
      const inicio = ultimo < 0 ? 1200 : 300;
      if (ultimo < 0) { arquibancada(.4); [0, 350, 700].forEach((ms) => depois(ms, () => som.refletor())); }
      const faltam = time.map((_, i) => i).filter((i) => i > ultimo);
      faltam.forEach((i, n) => { const ms = inicio + n * PASSO * 1000; depois(ms, () => { if (!acabou) chamar(i); }); depois(ms + 380, () => { if (!acabou) bater(i); }); });
      depois(inicio + faltam.length * PASSO * 1000, () => { if (!acabou) concluir(); });
      encerrar.current = () => { if (!acabou) concluir(); };
    };
    document.documentElement.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') fechar.current(); };
    window.addEventListener('keydown', esc);
    (async () => {
      try {
        const { Arena3D, noCampo, misturar, suave, saida } = await import('@/lib/tigre-fc/arena3d');
        if (!vivo || !ref.current) return;
        const a = new Arena3D(ref.current); arena.current = a; a.aoFalhar = seguirSemArena;
        await a.porJogadores(time); if (!vivo) return;
        const final = INICIO + time.length * PASSO; let luz = 0;
        // Som, vibração e poeira saem juntos, no quadro em que a carta toca o gramado
        a.aoImpacto = bater;
        arquibancada(.15);
        const plano = (i: number, k: number): Quadro => { const p = noCampo(time[i].x, time[i].y), l = i % 2 ? 1 : -1; return { pos: [p.x + l * (7 - k * 3), 3.4 + k * 1.4, p.z + 17 - k * 2.5], olha: [p.x + l * .6, window.innerHeight > window.innerWidth ? 2.6 : 5.4, p.z] }; }; // no celular a carta sobe na tela: a tarja não cobre a batida
        a.aoQuadro = (t) => {
          const acende = (s: number) => { const k = t - s; return k < 0 ? 0 : k < .2 ? (Math.sin(k * 100) > 0 ? .8 : .1) : 1; };
          a.luzes([acende(.45), acende(.8), acende(1.15), acende(1.5)]);
          [.45, .8, 1.15, 1.5].forEach((s, n) => { if (t >= s && luz === n) { luz = n + 1; if (t < s + .5) som.refletor(); arquibancada(.2 + n * .12); } });
          a.festa(t > final ? 1 : t > 1.5 ? .5 : .05);
          const abre: Quadro = { pos: [0, 3 + t * 2.2, 57 - t * 3], olha: [0, 14 + t * 3, -70] };
          if (t < INICIO) { a.camera(abre); return; }
          const i = Math.min(time.length - 1, Math.floor((t - INICIO) / PASSO)); const k = (t - INICIO - i * PASSO) / PASSO;
          if (t < final) {
            if (i !== ultimo) { a.entrar(i); chamar(i); a.mostrarTelao(time[i].nome.toUpperCase(), NOME[time[i].posicao] ?? time[i].posicao); }
            const antes = i ? plano(i - 1, 1) : abre; a.camera(misturar(antes, plano(i, k), saida(k / .42)));
          } else {
            if (!acabou) { time.forEach((_, n) => a.entrar(n)); a.chuva(); a.mostrarTelao(nomeTime.toUpperCase() || 'MEU TIME DOS SONHOS', 'Tigre FC 2027'); concluir(); }
            const s = t - final, alto = window.innerHeight > window.innerWidth, ang = Math.PI / 2 + Math.sin(s * .2) * (alto ? .26 : .55);
            a.camera(misturar(plano(time.length - 1, 1), alto
              ? { pos: [Math.cos(ang) * 106, 92 + Math.sin(s * .3) * 3, Math.sin(ang) * 106], olha: [0, 0, 15] }
              : { pos: [Math.cos(ang) * 58, 40 + Math.sin(s * .3) * 2.5, Math.sin(ang) * 84], olha: [0, 1, 2] }, suave(s / 2.2)));
          }
        };
        a.iniciar(); setCarregando(false);
      } catch { seguirSemArena(); }
    })();
    return () => { vivo = false; relogios.forEach(clearTimeout); encerrar.current = null; arquibancada(null); window.removeEventListener('keydown', esc); document.documentElement.style.overflow = ''; arena.current?.destruir(); arena.current = null; };
  }, [time, nomeTime]);

  // Pular: adianta o relógio da arena até o plano final, com todo mundo em campo
  const pular = () => { if (encerrar.current) { encerrar.current(); return; } const a = arena.current; if (a) a.tempo = Math.max(a.tempo, INICIO + time.length * PASSO); else onFechar(); };
  const j = time[atual];

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Entrada em campo do seu time" className="fixed inset-0 z-[3400] overflow-hidden bg-black text-white">
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      {semArena && <img src="/tigre-fc/arena-tigre-fc.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.85),transparent_34%,transparent_84%,rgba(0,0,0,.6))]" />
      {carregando && <p className="absolute inset-0 flex items-center justify-center text-lg font-black uppercase italic text-yellow-400">Abrindo os portões…</p>}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4" style={{ paddingTop: 'calc(16px + env(safe-area-inset-top))' }}>
        <img src="/img/tigre-fc-logo-128.webp" alt="Tigre FC" className="h-10 w-10 object-contain" />
        <div className="flex items-center gap-2"><BotaoSom className="!rounded-full !border-white/30 !bg-black/50" />
        <button type="button" onClick={fim ? onFechar : pular} className="min-h-11 rounded-full border border-white/30 bg-black/50 px-5 text-sm font-black text-white">{fim ? 'Fechar' : 'Pular'}</button></div>
      </div>
      {!ligado && (
        <button type="button" data-sem-som onClick={() => ligar(true)} className="absolute inset-x-0 mx-auto min-h-11 w-fit rounded-full bg-yellow-400 px-5 text-sm font-black text-black" style={{ top: 'calc(76px + env(safe-area-inset-top))' }}>🔇 O som está desligado. Toque para ligar</button>
      )}
      {!fim && j && (
        <div key={atual} className="tfc-tarja absolute left-0" style={{ bottom: 'calc(72px + env(safe-area-inset-bottom))' }}>
          <span className="block w-fit bg-black px-5 py-1.5 text-sm font-black text-yellow-400">{NOME[j.posicao] ?? j.posicao}{j.capitao ? ', capitão' : ''}</span>
          <span className="block max-w-[96vw] truncate bg-yellow-400 py-2 pl-5 pr-9 font-black uppercase italic leading-none text-black" style={{ fontSize: `min(2.6rem, ${Math.min(11, 118 / Math.max(8, j.nome.length)).toFixed(1)}vw)` }}>{j.nome}</span>
        </div>
      )}
      {fim && (
        <div className="tfc-gaveta absolute inset-x-0 bottom-0 mx-auto max-w-md px-5 text-center" style={{ paddingBottom: 'calc(28px + env(safe-area-inset-bottom))' }}>
          <p className="text-4xl font-black uppercase italic leading-none [text-shadow:0_4px_24px_#000]">{nomeTime || 'Meu Time dos Sonhos'}</p>
          <button type="button" onClick={() => { onFechar(); onCompartilhar(); }} className="btn-arcade mt-4 w-full rounded-xl py-4 text-sm font-black uppercase tracking-widest">{rotuloAcao}</button>
        </div>
      )}
    </div>, document.body);
}
