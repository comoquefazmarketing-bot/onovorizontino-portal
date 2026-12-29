'use client';
// Modo visita do escritório (/escritorio): só olhar. Mesma cena 3D do admin, sem comandos, sem chat e sem chamar API.
// Os balões são ilustrativos e saem de src/data/escritorio-visita.ts.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { AgenteEscritorio } from '@/data/escritorio';
import { EQUIPE_VISITA, ESPECIALISTAS, LUGARES, SETORES_VISITA } from '@/data/escritorio-visita';
import type { Escritorio as Cena } from '@/lib/escritorio3d';

type Ficha = { nome: string; titulo: string; setor?: string; cor: string; faz: string; stack: string[]; foto?: string };

function fichaDe(id: string): Ficha | null {
  const e = ESPECIALISTAS.find((x) => x.id === id);
  if (e) return e;
  const a = EQUIPE_VISITA.find((x) => x.id === id);
  if (a) return { nome: a.nome, titulo: a.cargo, setor: SETORES_VISITA.find((s) => s.id === a.setor)?.nome, cor: a.cor, faz: a.faz, stack: a.stack, foto: `/img/escritorio/retratos/${a.id}.webp` };
  const s = SETORES_VISITA.find((x) => x.id === id);
  if (s) return { nome: s.nome, titulo: 'Setor do escritório', cor: s.cor, faz: s.faz, stack: EQUIPE_VISITA.filter((x) => x.setor === s.id).map((x) => x.nome) };
  return LUGARES[id] ?? null;
}

const FALANTES = [...ESPECIALISTAS, ...EQUIPE_VISITA];
const ATALHOS = [
  { id: 'studio', nome: '🎮 Game Studio' }, { id: 'marketing', nome: '📈 Marketing & Hype' },
  ...SETORES_VISITA.map((s) => ({ id: s.id as string, nome: s.nome })),
];

export default function EscritorioVisita() {
  const palco = useRef<HTMLDivElement>(null);
  const cena = useRef<Cena | null>(null);
  const etiquetas = useRef<Record<string, HTMLButtonElement | null>>({});
  const visiveis = useRef<Set<string>>(new Set());
  const [pronta, setPronta] = useState(false);
  const [sem3d, setSem3d] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [balao, setBalao] = useState<{ id: string; texto: string } | null>(null);
  const ficha = sel ? fichaDe(sel) : null;

  const abrir = (id: string) => { if (!fichaDe(id)) return; setSel(id); cena.current?.focar(/^gs-/.test(id) ? 'studio' : /^mkt-/.test(id) ? 'marketing' : id); };
  const geral = () => { setSel(null); cena.current?.vista('geral'); };

  useEffect(() => {
    let vivo = true;
    import('@/lib/escritorio3d').then(async ({ montarEscritorio }) => {
      if (!vivo || !palco.current) return;
      const c = await montarEscritorio(palco.current, EQUIPE_VISITA.map((a) => ({ ...a, status: 'trabalhando' }) as unknown as AgenteEscritorio), SETORES_VISITA, {
        publico: true,
        aoTocar: abrir,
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

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setSel(null); };
    window.addEventListener('keydown', tecla); return () => window.removeEventListener('keydown', tecla);
  }, []);

  const etiqueta = (id: string, conteudo: React.ReactNode, classe: string, estilo?: React.CSSProperties) => (
    <button key={id} ref={(e) => { etiquetas.current[id] = e; if (e && !e.style.transform) e.style.visibility = 'hidden'; }} type="button" onClick={() => abrir(id)}
      className={`pointer-events-auto absolute left-0 top-0 whitespace-nowrap rounded-lg border-2 px-1.5 py-0.5 text-[10px] font-black leading-tight shadow-md sm:px-2 sm:text-[12px] ${balao?.id === id ? 'z-20' : sel === id ? 'z-10' : ''} ${classe}`} style={estilo}>
      {conteudo}
      {balao?.id === id && (
        <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 block w-44 translate-x-[calc(-50%+var(--dx,0px))] whitespace-normal rounded-xl border border-white/20 bg-black/85 px-2.5 py-1.5 text-left text-[11px] font-semibold leading-snug text-white shadow-lg sm:w-52">
          <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-green-400 motion-safe:animate-pulse" />{balao.texto}
        </span>
      )}
    </button>
  );

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#dfe8ee] text-zinc-900">
      <div ref={palco} className="absolute inset-0 cursor-grab active:cursor-grabbing" role="img" aria-label="Escritório 3D do portal O Novorizontino" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* no celular, de longe só cabem os líderes; os outros abrem no toque do boneco */}
        {EQUIPE_VISITA.map((a) => etiqueta(a.id, <>{a.supervisor && '★ '}{a.nome}</>, `${a.supervisor ? 'border-yellow-400 bg-black text-yellow-300' : `border-black bg-white text-black ${balao?.id === a.id || sel === a.id ? '' : 'max-sm:hidden'}`}`))}
        {ESPECIALISTAS.map((m) => etiqueta(m.id, <>★ {m.nome}</>, 'bg-black', { borderColor: m.cor, color: m.cor }))}
        {etiqueta('reuniao', 'Sala de Reunião', 'border-black bg-white text-black max-sm:hidden')}
        {etiqueta('chefe', '♛ Direção', 'border-black bg-yellow-400 text-black')}
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 z-30">
        <div className="pointer-events-auto flex items-center gap-3 border-b border-yellow-400/40 bg-black/90 px-3 py-2 text-white backdrop-blur sm:px-4">
          <Link href="/" aria-label="Voltar ao portal O Novorizontino" className="flex h-11 shrink-0 items-center"><img src="/img/logo-o-novorizontino-transparente.png" alt="" className="h-8 w-auto sm:h-9" /></Link>
          <h1 className="min-w-0 flex-1 text-[11px] font-semibold leading-snug sm:text-sm"><b className="text-yellow-400">👁️ Modo Visita</b> · Por dentro da redação, estúdio de games e inteligência de mídia do O Novorizontino</h1>
          <Link href="/anuncie" className="flex h-11 shrink-0 items-center rounded-full border border-yellow-400/60 px-3 text-[11px] font-bold text-yellow-300 transition-colors hover:bg-yellow-400 hover:text-black sm:px-4 sm:text-xs">Seja parceiro</Link>
        </div>
        <nav aria-label="Setores do escritório" className="pointer-events-auto flex gap-2 overflow-x-auto px-3 py-2 text-[11px] font-black [scrollbar-width:none] sm:px-4">
          <button type="button" onClick={geral} className="h-9 shrink-0 rounded-full border-2 border-black bg-yellow-400 px-3">Visão geral</button>
          {ATALHOS.map((s) => <button key={s.id} type="button" onClick={() => abrir(s.id)} aria-pressed={sel === s.id} className={`h-9 shrink-0 rounded-full border-2 border-black px-3 ${sel === s.id ? 'bg-black text-yellow-300' : 'bg-white/95'}`}>{s.nome}</button>)}
        </nav>
      </header>

      {!pronta && !sem3d && <p role="status" className="pointer-events-none absolute inset-x-0 top-1/2 text-center text-sm font-bold text-zinc-600">Abrindo o escritório…</p>}
      {sem3d && (
        <div className="absolute inset-x-4 bottom-10 top-32 overflow-y-auto rounded-2xl bg-white p-4 text-sm shadow">
          Este aparelho não abriu o 3D. Conheça a equipe pela lista:
          <div className="mt-3 flex flex-wrap gap-2">{FALANTES.map((a) => <button key={a.id} type="button" onClick={() => abrir(a.id)} className="h-10 rounded-full border-2 border-black px-3 text-xs font-black">{a.nome}</button>)}</div>
        </div>
      )}

      {ficha && (
        <section aria-label={ficha.nome} aria-live="polite" className="absolute inset-x-3 bottom-9 z-30 mx-auto max-w-md rounded-2xl border border-white/15 bg-[#0D1117]/95 p-4 text-white shadow-2xl backdrop-blur sm:left-auto sm:right-5 sm:mx-0 sm:w-96" style={{ borderTop: `3px solid ${ficha.cor === '#111111' ? '#F5C400' : ficha.cor}` }}>
          <button type="button" onClick={() => setSel(null)} aria-label="Fechar" className="absolute right-1 top-1 grid h-11 w-11 place-items-center text-xl text-white/60 hover:text-white">×</button>
          <div className="flex items-center gap-3 pr-9">
            {ficha.foto
              ? <img src={ficha.foto} alt="" width={56} height={56} className="h-14 w-14 rounded-xl object-cover" />
              : <span aria-hidden="true" className="grid h-14 w-14 shrink-0 place-items-center rounded-xl text-2xl font-black text-black" style={{ background: ficha.cor === '#111111' ? '#F5C400' : ficha.cor }}>{ficha.nome[0]}</span>}
            <div className="min-w-0">
              {ficha.setor && <p className="text-[11px] font-bold text-white/55">{ficha.setor}</p>}
              <h2 className="text-lg font-black leading-tight">{ficha.nome} <span className="font-semibold text-white/80">· {ficha.titulo}</span></h2>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-white/85">{ficha.faz}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">{ficha.stack.map((s) => <li key={s} className="rounded-full border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white/85">{s}</li>)}</ul>
        </section>
      )}

      <p className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-black/70 px-3 py-1.5 text-center text-[11px] text-white/85">Equipe de agentes de IA · atividades ilustrativas<span className="max-sm:hidden"> · arraste para girar, role para aproximar e clique em alguém</span></p>
    </main>
  );
}
