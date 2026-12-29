'use client';
// Escritório de vidro (/escritorio): só olhar. Nada aqui recebe toque ou clique (pedido do Felipe, 29/12): a câmera passeia
// sozinha e os nomes, balões e legendas são só texto. Não chama API; os balões são ilustrativos (src/data/escritorio-visita.ts).
import { useEffect, useRef, useState } from 'react';
import type { AgenteEscritorio } from '@/data/escritorio';
import { EQUIPE_VISITA, ESPECIALISTAS, PASSEIO, SETORES_VISITA } from '@/data/escritorio-visita';
import type { Escritorio as Cena } from '@/lib/escritorio3d';

const FALANTES = [...ESPECIALISTAS, ...EQUIPE_VISITA];

export default function EscritorioVisita() {
  const palco = useRef<HTMLDivElement>(null);
  const cena = useRef<Cena | null>(null);
  const etiquetas = useRef<Record<string, HTMLSpanElement | null>>({});
  const visiveis = useRef<Set<string>>(new Set());
  const [pronta, setPronta] = useState(false);
  const [sem3d, setSem3d] = useState(false);
  const [parada, setParada] = useState(0);
  const [balao, setBalao] = useState<{ id: string; texto: string } | null>(null);
  const lugar = PASSEIO[parada];

  useEffect(() => {
    let vivo = true;
    import('@/lib/escritorio3d').then(async ({ montarEscritorio }) => {
      if (!vivo || !palco.current) return;
      const c = await montarEscritorio(palco.current, EQUIPE_VISITA.map((a) => ({ ...a, status: 'trabalhando' }) as unknown as AgenteEscritorio), SETORES_VISITA, {
        publico: true,
        aoTocar: () => undefined,
        posicao2d: (id, x, y, vis) => {
          if (vis) visiveis.current.add(id); else visiveis.current.delete(id);
          const e = etiquetas.current[id]; if (!e) return;
          e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`; e.style.visibility = vis ? 'visible' : 'hidden';
          // empurra o balão para dentro da tela quando a pessoa está na beirada
          const w = palco.current?.clientWidth ?? 0, meio = w < 640 ? 96 : 112; e.style.setProperty('--dx', `${Math.max(meio - x, Math.min(0, w - meio - x))}px`);
        },
      });
      if (!vivo) { c.destruir(); return; }
      for (const a of EQUIPE_VISITA) c.definirStatus(a.id, 'trabalhando');
      cena.current = c; setPronta(true);
    }).catch(() => { if (vivo) setSem3d(true); });
    return () => { vivo = false; cena.current?.destruir(); cena.current = null; };
  }, []);

  // Passeio: 12 s em cada lugar, em volta sem fim. Quem pede menos movimento no aparelho fica na visão geral.
  useEffect(() => {
    if (!pronta || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const iv = setInterval(() => { if (!document.hidden) setParada((p) => (p + 1) % PASSEIO.length); }, 12000);
    return () => clearInterval(iv);
  }, [pronta]);
  useEffect(() => { if (pronta) cena.current?.vista(PASSEIO[parada].id); }, [parada, pronta]);

  // Um balão por vez, 5 s na tela e 1,5 s de pausa, só sobre quem está à vista
  useEffect(() => {
    if (!pronta) return;
    let some: ReturnType<typeof setTimeout>, ultimo = '';
    const falar = () => {
      if (document.hidden) return;
      const quem = FALANTES.filter((f) => visiveis.current.has(f.id) && f.id !== ultimo);
      if (!quem.length) return;
      // metade das vezes fala um especialista dos mezaninos
      const esp = quem.filter((f) => /^(gs|mkt)-/.test(f.id)), lista = esp.length && Math.random() < 0.5 ? esp : quem;
      const f = lista[Math.floor(Math.random() * lista.length)]; ultimo = f.id;
      setBalao({ id: f.id, texto: f.baloes[Math.floor(Math.random() * f.baloes.length)] });
      some = setTimeout(() => setBalao(null), 5000);
    };
    const ini = setTimeout(falar, 1800), iv = setInterval(falar, 6500);
    return () => { clearTimeout(ini); clearTimeout(some); clearInterval(iv); };
  }, [pronta]);

  const etiqueta = (id: string, conteudo: React.ReactNode, classe: string, estilo?: React.CSSProperties) => (
    <span key={id} ref={(e) => { etiquetas.current[id] = e; if (e && !e.style.transform) e.style.visibility = 'hidden'; }}
      className={`absolute left-0 top-0 whitespace-nowrap rounded-lg border-2 px-1.5 py-0.5 text-[10px] font-black leading-tight shadow-md sm:px-2 sm:text-[12px] ${balao?.id === id ? 'z-20' : ''} ${classe}`} style={estilo}>
      {conteudo}
      {balao?.id === id && (
        <span className="absolute bottom-full left-1/2 mb-2 block w-44 translate-x-[calc(-50%+var(--dx,0px))] whitespace-normal rounded-xl border border-white/20 bg-black/85 px-2.5 py-1.5 text-left text-[11px] font-semibold leading-snug text-white shadow-lg sm:w-52">
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-green-400 motion-safe:animate-pulse" />{balao.texto}
        </span>
      )}
    </span>
  );

  return (
    <main className="flex w-full select-none flex-col overflow-hidden bg-[#dfe8ee] text-zinc-900" style={{ height: 'calc(100dvh - var(--shell-top) - var(--shell-bottom) - 1px)' }}>
      <h1 className="shrink-0 border-b border-yellow-400/40 bg-black px-4 py-2.5 text-center text-xs font-semibold leading-snug text-white sm:text-sm"><b className="text-yellow-400">👁️ Modo Visita</b> · Por dentro da redação, estúdio de games e inteligência de mídia do O Novorizontino</h1>

      <div className="pointer-events-none relative min-h-0 flex-1 overflow-hidden">
        <div ref={palco} className="absolute inset-0" role="img" aria-label="Escritório 3D do portal O Novorizontino, com a redação no térreo e os mezaninos de games e de mídia" />
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {/* no celular só cabem os líderes; os outros aparecem quando falam */}
          {EQUIPE_VISITA.map((a) => etiqueta(a.id, <>{a.supervisor && '★ '}{a.nome}</>, a.supervisor ? 'border-yellow-400 bg-black text-yellow-300' : `border-black bg-white text-black ${balao?.id === a.id ? '' : 'max-sm:hidden'}`))}
          {ESPECIALISTAS.map((m) => etiqueta(m.id, <>★ {m.nome}</>, 'bg-black', { borderColor: m.cor, color: m.cor }))}
          {etiqueta('reuniao', 'Sala de Reunião', 'border-black bg-white text-black max-sm:hidden')}
          {etiqueta('chefe', '♛ Direção', 'border-black bg-yellow-400 text-black')}
        </div>
        {!pronta && <p role="status" className="absolute inset-x-4 top-1/2 text-center text-sm font-bold text-zinc-700">{sem3d ? 'Este aparelho não conseguiu mostrar o escritório em 3D.' : 'Abrindo o escritório…'}</p>}
      </div>

      <div className="shrink-0 border-t border-yellow-400/40 bg-black px-4 pb-6 pt-2 text-center text-white md:pb-2">
        <p className="min-h-10 text-xs leading-snug sm:min-h-0 sm:text-sm"><b className="text-yellow-400">{lugar.nome}</b> · {lugar.faz}</p>
        <p className="mt-0.5 text-[11px] text-white/60">Equipe de agentes de IA · atividades ilustrativas</p>
      </div>
    </main>
  );
}
