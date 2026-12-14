'use client';
// Chamada do Tigre FC na home no formato "PARTIDA ENCONTRADA" — linguagem que a audiência
// gamer da FURIA reconhece na hora:
//  · CS2: tela de match found com ACEITAR verde e contagem regressiva
//  · LoL (Hextech): painel escuro, borda fina dourada, cortes angulares, aro circular
//  · Kings League: "cartas secretas" que mudam o jogo
// Se o torcedor não responde, o popup vira um indicador de "fila" acima da toolbar.
//
// Nada aparece na chegada: o convite espera o torcedor ler. Ele abre quando o elemento `gatilho` (id) entra na tela
// — o fim das últimas matérias na home, o fim da matéria na página de notícia — e o torcedor já passou `minimoMs`
// na página. Assim o conteúdo nunca fica coberto no primeiro acesso (o Google rebaixa pop-up na chegada pelo celular).
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

const CHAVE = 'tfc27:partida-encontrada';
const TEMPO_ACEITE = 30;     // segundos no cronômetro
const SILENCIO_DIAS = 2;     // depois de recusar, não insiste por X dias

const CARTAS = [
  { tag: 'O DESAFIO', titulo: 'Escale o time certo', texto: 'Acerte os 11 do Enderson na próxima rodada', cor: '#F5C400' },
  { tag: 'PRÉ-TEMPORADA', titulo: 'Monte o elenco', texto: 'Escolha quem compõe o Tigre 2027', cor: '#4ade80' },
  { tag: 'CARTA SONHO', titulo: 'Peça reforços', texto: 'Crie o card e vote no Mercado', cor: '#a5b4fc' },
];

type Fase = 'oculto' | 'aberto' | 'fila';

export default function PartidaEncontrada({ gatilho, minimoMs = 15000 }: {
  /** id do elemento que marca o fim da leitura. */
  gatilho: string;
  /** Tempo mínimo na página antes do convite. */
  minimoMs?: number;
}) {
  const [fase, setFase] = useState<Fase>('oculto');
  const [restante, setRestante] = useState(TEMPO_ACEITE);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let silencio = 0;
    try { silencio = Number(localStorage.getItem(CHAVE) ?? 0); } catch { /* */ }
    // ?partida=1 força o popup na hora (útil para testar e para links de campanha)
    const forcar = new URLSearchParams(window.location.search).has('partida');
    if (forcar) { const t = setTimeout(() => setFase('aberto'), 600); return () => clearTimeout(t); }

    const inicio = Date.now();
    let feito = false;
    let espera: ReturnType<typeof setTimeout> | undefined;
    const mostrar = () => {
      if (feito) return;
      feito = true;
      setFase(Date.now() < silencio ? 'fila' : 'aberto');
    };
    const chegou = () => {
      if (feito || espera) return;
      const falta = minimoMs - (Date.now() - inicio);
      if (falta <= 0) mostrar(); else espera = setTimeout(mostrar, falta);
    };

    const el = document.getElementById(gatilho);
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) chegou(); });
    obs.observe(el);
    // Rolagem rápida pode pular o marcador sem o observador ver: passou da posição, também vale
    const aoRolar = () => { if (el.getBoundingClientRect().top < window.innerHeight) chegou(); };
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => { obs.disconnect(); window.removeEventListener('scroll', aoRolar); if (espera) clearTimeout(espera); };
  }, [gatilho, minimoMs]);

  useEffect(() => {
    if (fase !== 'aberto') return;
    setRestante(TEMPO_ACEITE);
    timer.current = setInterval(() => {
      setRestante((r) => {
        if (r <= 1) { clearInterval(timer.current!); setFase('fila'); return 0; }
        return r - 1;
      });
    }, 1000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [fase]);

  useEffect(() => {
    if (fase !== 'aberto') return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && recusar();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [fase]);

  function recusar() {
    try { localStorage.setItem(CHAVE, String(Date.now() + SILENCIO_DIAS * 86400000)); } catch { /* */ }
    setFase('fila');
  }

  function aceitar() {
    try { localStorage.setItem(CHAVE, String(Date.now() + SILENCIO_DIAS * 86400000)); } catch { /* */ }
  }

  if (fase === 'oculto') return null;

  if (fase === 'fila') {
    return (
      <Link href="/tigre-fc#time-dos-sonhos" onClick={aceitar}
        className="pe-fila fixed right-4 z-[55] flex items-center gap-3 border border-[#c89b3c] bg-[#0a141c]/95 py-2 pl-2 pr-4 backdrop-blur"
        style={{ bottom: 'calc(var(--shell-bottom) + 16px)', clipPath: 'polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)' }}>
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#c89b3c]/60">
          <img src="/img/tigre-fc-logo-128.webp" alt="" className="h-7 w-7 object-contain" />
          <span className="pe-radar absolute inset-0 rounded-full border border-[#c89b3c]" />
        </span>
        <span className="leading-tight">
          <span className="block text-[9px] font-black uppercase tracking-[0.25em] text-[#c89b3c]">Na fila</span>
          <span className="block text-xs font-black uppercase italic text-[#f0e6d2]">Tigre FC 2027</span>
        </span>
      </Link>
    );
  }

  const pct = restante / TEMPO_ACEITE;
  const R = 54, C = 2 * Math.PI * R;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="pe-titulo"
      className="fixed inset-0 z-[3000] flex items-center justify-center p-4"
      onClick={recusar}>
      {/* Fundo: escurecido + malha hexagonal + scanlines */}
      <div className="pe-fundo absolute inset-0 bg-[#03070b]/60 backdrop-blur-[3px]" />

      <div onClick={(e) => e.stopPropagation()}
        className="pe-painel relative w-full max-w-[440px] text-center"
        style={{ clipPath: 'polygon(22px 0,calc(100% - 22px) 0,100% 22px,100% calc(100% - 22px),calc(100% - 22px) 100%,22px 100%,0 calc(100% - 22px),0 22px)' }}>
        {/* Moldura dourada fina (Hextech) */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#f0e6d2] via-[#c89b3c] to-[#785a28]" />
        <div className="absolute inset-[1.5px] bg-[linear-gradient(180deg,#0f1923_0%,#0a141c_55%,#05090d_100%)]"
          style={{ clipPath: 'polygon(21px 0,calc(100% - 21px) 0,100% 21px,100% calc(100% - 21px),calc(100% - 21px) 100%,21px 100%,0 calc(100% - 21px),0 21px)' }} />

        <div className="relative px-6 pb-6 pt-7">
          <div className="text-[10px] font-black uppercase tracking-[0.45em] text-[#c89b3c]">Tigre FC · Temporada 2027</div>
          <h2 id="pe-titulo" className="pe-titulo mt-2 font-[family-name:var(--font-barlow)] text-[2.6rem] font-black uppercase italic leading-none tracking-tight text-[#f0e6d2]" data-texto="PARTIDA ENCONTRADA">
            Partida encontrada
          </h2>
          <p className="mt-2 text-sm text-[#a09b8c]">
            <b className="text-[#f0e6d2]">Desafio Tigre FC:</b> acerte a escalação da próxima rodada. Na pré-temporada, escolha os jogadores que vão compor o time do FURIA Novorizontino na Série A.
          </p>

          {/* Aro circular com cronômetro (aceite estilo LoL/CS2) */}
          <div className="relative mx-auto my-5 h-[132px] w-[132px]">
            <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90">
              <circle cx="60" cy="60" r={R} fill="none" stroke="#1e2328" strokeWidth="6" />
              <circle cx="60" cy="60" r={R} fill="none" stroke="url(#pe-ouro)" strokeWidth="6" strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: 'stroke-dashoffset 1s linear' }} />
              <defs><linearGradient id="pe-ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0e6d2" /><stop offset=".5" stopColor="#c89b3c" /><stop offset="1" stopColor="#785a28" /></linearGradient></defs>
            </svg>
            <div className="absolute inset-[14px] flex items-center justify-center rounded-full border border-[#c89b3c]/40 bg-black/60">
              <img src="/img/tigre-fc-logo-128.webp" alt="" className="pe-logo h-16 w-16 object-contain" />
            </div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border border-[#c89b3c] bg-[#0a141c] px-2 text-xs font-black tabular-nums text-[#f0e6d2]">
              0:{String(restante).padStart(2, '0')}
            </div>
          </div>

          {/* Cartas secretas (Kings League) */}
          <div className="grid grid-cols-3 gap-2">
            {CARTAS.map((c, i) => (
              <div key={c.titulo} className="pe-carta border bg-black/40 px-2 py-2.5 text-left"
                style={{ borderColor: `${c.cor}55`, animationDelay: `${0.15 + i * 0.12}s`, clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)' }}>
                <div className="text-[7px] font-black uppercase tracking-[0.2em]" style={{ color: c.cor }}>{c.tag}</div>
                <div className="mt-1 text-[11px] font-black uppercase leading-tight text-[#f0e6d2]">{c.titulo}</div>
                <div className="mt-1 text-[9px] leading-snug text-[#a09b8c]">{c.texto}</div>
              </div>
            ))}
          </div>

          {/* Ações */}
          <Link href="/tigre-fc#time-dos-sonhos" onClick={aceitar}
            className="pe-aceitar mt-5 flex h-14 w-full items-center justify-center bg-gradient-to-b from-[#5bd66f] to-[#2e9e45] text-base font-black uppercase tracking-[0.18em] text-[#04140a] shadow-[0_0_28px_rgba(74,222,128,.45)] transition-transform active:scale-[.98]"
            style={{ clipPath: 'polygon(12px 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,12px 100%,0 50%)' }}>
            Aceitar desafio
          </Link>
          <button type="button" onClick={recusar}
            className="mt-3 text-[11px] font-black uppercase tracking-[0.3em] text-[#5b5a56] hover:text-[#a09b8c]">
            Recusar
          </button>
        </div>
      </div>
    </div>
  );
}
