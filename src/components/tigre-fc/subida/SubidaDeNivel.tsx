'use client';
// "Subiu de nível / Nova patente!" em tela cheia, com animação de game:
// raios girando, onda de choque, flash, emblema antigo trincando e o novo caindo com impacto,
// confete dourado, contador de nível rolando, nome da patente letra por letra e card para o story.
// Detecta sozinho: compara o nível atual com o último que o torcedor viu (guardado no aparelho).
// Para ver agora: abra qualquer página do Tigre FC com ?tfc-subida=1 (patente), =divisao ou =nivel
import { useCallback, useEffect, useRef, useState } from 'react';
import EmblemaPatente from '../jogador/EmblemaPatente';
import ArtePatente from './ArtePatente';
import { PATENTES, patenteDe, divisaoDe, rotuloPatente } from '@/lib/tigre-fc/progresso';
import { som } from '@/lib/tigre-fc/som';
import { capturarPng } from '@/lib/tigre-fc/captura';

type Subida = { de: number; para: number; patenteAntes: string; patente: string; cor: string; nome: string; mudouPatente: boolean; mudouDivisao?: boolean };

const corDe = (nome: string) => PATENTES.find((p) => p.nome === nome)?.cor ?? '#F5C400';

const CSS = `
@keyframes tfcup-fundo { from { opacity: 0 } to { opacity: 1 } }
@keyframes tfcup-gira { to { transform: translate(-50%,-50%) rotate(360deg) } }
@keyframes tfcup-onda { 0% { transform: translate(-50%,-50%) scale(.2); opacity: 0 } 6% { opacity: .9 } 100% { transform: translate(-50%,-50%) scale(3.2); opacity: 0 } }
@keyframes tfcup-flash { 0%,100% { opacity: 0 } 12% { opacity: .85 } }
@keyframes tfcup-treme { 0%,100% { transform: translate(0,0) rotate(0) } 20% { transform: translate(-4px,2px) rotate(-3deg) } 40% { transform: translate(5px,-2px) rotate(3deg) } 60% { transform: translate(-5px,1px) rotate(-2deg) } 80% { transform: translate(4px,-1px) rotate(2deg) } }
@keyframes tfcup-some { 0% { transform: scale(1); filter: blur(0) brightness(1); opacity: 1 } 100% { transform: scale(.2) rotate(-25deg); filter: blur(10px) brightness(3); opacity: 0 } }
@keyframes tfcup-cai { 0% { transform: scale(3.4) rotate(-12deg); opacity: 0; filter: blur(14px) brightness(2.5) } 55% { transform: scale(.86) rotate(2deg); opacity: 1; filter: blur(0) brightness(1.6) } 75% { transform: scale(1.08) } 100% { transform: scale(1); filter: brightness(1) } }
@keyframes tfcup-flutua { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
@keyframes tfcup-brilho { 0% { transform: translateX(-160%) skewX(-20deg) } 100% { transform: translateX(260%) skewX(-20deg) } }
@keyframes tfcup-pulso { 0%,100% { opacity: .55; transform: translate(-50%,-50%) scale(1) } 50% { opacity: 1; transform: translate(-50%,-50%) scale(1.15) } }
@keyframes tfcup-titulo { 0% { transform: translateX(-120%) skewX(-18deg); opacity: 0 } 70% { transform: translateX(6%) skewX(-18deg); opacity: 1 } 100% { transform: translateX(0) skewX(-12deg); opacity: 1 } }
@keyframes tfcup-letra { 0% { transform: translateY(40px) scale(.5); opacity: 0; filter: blur(6px) } 100% { transform: none; opacity: 1; filter: none } }
@keyframes tfcup-sobe { from { transform: translateY(24px); opacity: 0 } to { transform: none; opacity: 1 } }
@keyframes tfcup-barra { from { width: 0 } to { width: 100% } }
@keyframes tfcup-faisca { 0% { transform: translate(0,0) scale(1); opacity: 0 } 6% { opacity: 1 } 100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0 } }
.tfcup * { box-sizing: border-box }
@media (prefers-reduced-motion: reduce) { .tfcup-mov { animation: none !important } }
`;

function useContador(de: number, para: number, inicioMs: number, ativo: boolean) {
  const [v, setV] = useState(de);
  useEffect(() => {
    if (!ativo) return;
    setV(de);
    const t0 = setTimeout(() => {
      const passos = Math.max(1, para - de), dur = 700;
      let k = 0;
      const it = setInterval(() => { k++; setV(Math.min(para, de + k)); if (k >= passos) clearInterval(it); }, dur / passos);
    }, inicioMs);
    return () => clearTimeout(t0);
  }, [de, para, inicioMs, ativo]);
  return v;
}

function Tela({ s, onFechar }: { s: Subida; onFechar: () => void }) {
  const arteRef = useRef<HTMLDivElement>(null);
  const [gerando, setGerando] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const IMPACTO = s.mudouPatente ? 0.95 : 0.35; // segundos até o emblema novo bater
  const nivel = useContador(s.de, s.para, (IMPACTO + 0.4) * 1000, true);

  useEffect(() => {
    const t = setTimeout(() => {
      navigator.vibrate?.(s.mudouPatente ? [40, 60, 120] : 40);
      som.encaixe(1.3); if (s.mudouPatente) som.patente(); else som.moeda();
      if (s.mudouPatente && s.patente.startsWith('Imortal')) setTimeout(() => som.tigre(), 1200); // topo: o rugido do Tigre
      import('canvas-confetti').then(({ default: confete }) => {
        const cores = ['#F5C400', '#fff1a8', '#ffffff', corDe(s.patente)];
        confete({ particleCount: s.mudouPatente ? 160 : 70, spread: 100, startVelocity: 55, origin: { y: 0.45 }, colors: cores, zIndex: 3600 });
        if (s.mudouPatente) {
          setTimeout(() => confete({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0, y: 0.7 }, colors: cores, zIndex: 3600 }), 250);
          setTimeout(() => confete({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1, y: 0.7 }, colors: cores, zIndex: 3600 }), 400);
        }
      }).catch(() => undefined);
    }, IMPACTO * 1000);
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onFechar(); };
    window.addEventListener('keydown', esc);
    return () => { clearTimeout(t); window.removeEventListener('keydown', esc); };
  }, [IMPACTO, s, onFechar]);

  async function compartilhar() {
    if (!arteRef.current) return;
    setGerando(true); setMsg(null);
    try {
      const url = await capturarPng(arteRef.current, { width: 1080, height: 1920, backgroundColor: '#000' });
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], 'tigre-fc-nova-patente.png', { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
      if (nav.canShare?.({ files: [file] })) await nav.share({ files: [file], title: 'Nova patente no Tigre FC', text: `Subi para ${s.patente} no Tigre FC! Bora me alcançar? https://www.onovorizontino.com.br/tigre-fc` });
      else { const a = document.createElement('a'); a.href = url; a.download = 'tigre-fc-nova-patente.png'; a.click(); setMsg('Card salvo! Poste no story e marque @o_novorizontino.'); }
    } catch (e) { if ((e as Error)?.name !== 'AbortError') setMsg('Não consegui gerar o card agora.'); }
    setGerando(false);
  }

  const cor = corDe(s.patente);
  const faiscas = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2, r = 180 + (i % 3) * 60;
    return { dx: `${Math.cos(a) * r}px`, dy: `${Math.sin(a) * r}px`, d: (i % 4) * 0.04 };
  });
  const atraso = (t: number) => ({ animationDelay: `${t}s` });

  return (
    <div className="tfcup fixed inset-0 z-[3500] flex items-center justify-center overflow-hidden text-white" role="dialog" aria-modal="true"
      aria-label={s.mudouPatente ? `Nova patente: ${s.patente}` : `Subiu para o nível ${s.para}`}
      style={{ background: 'radial-gradient(circle at 50% 42%, rgba(20,16,4,.94), rgba(0,0,0,.97) 70%)', animation: 'tfcup-fundo .25s ease-out both' }}>
      <style>{CSS}</style>

      {/* flash do impacto */}
      <div aria-hidden className="tfcup-mov pointer-events-none absolute inset-0 bg-white" style={{ opacity: 0, animation: `tfcup-flash .5s ${IMPACTO}s ease-out both` }} />

      <div className="relative flex w-full max-w-md flex-col items-center px-6 text-center">
        <p className="tfcup-mov text-[11px] font-black uppercase tracking-[0.5em] text-yellow-500" style={{ animation: 'tfcup-sobe .4s .1s both' }}>Tigre FC</p>

        {/* emblemas */}
        <div className="relative mt-4 flex h-[220px] w-[220px] items-center justify-center">
        {/* raios girando */}
        <div aria-hidden className="tfcup-mov pointer-events-none absolute left-1/2 top-1/2" style={{
          width: '220vmax', height: '220vmax', transform: 'translate(-50%,-50%)',
          background: `repeating-conic-gradient(from 0deg, ${cor}40 0deg 5deg, transparent 5deg 15deg)`,
          WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 38%)', maskImage: 'radial-gradient(circle, #000 0%, transparent 38%)',
          animation: `tfcup-fundo .6s ${IMPACTO}s both, tfcup-gira 14s linear infinite`,
        }} />
        {/* brilho pulsando atrás do emblema */}
        <div aria-hidden className="tfcup-mov pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] rounded-full"
          style={{ background: `radial-gradient(circle, ${cor}88, transparent 62%)`, animation: `tfcup-fundo .3s ${IMPACTO}s both, tfcup-pulso 2.4s ${IMPACTO}s ease-in-out infinite` }} />
        {/* ondas de choque */}
        {[0, 0.12, 0.26].map((d) => (
          <div key={d} aria-hidden className="tfcup-mov pointer-events-none absolute left-1/2 top-1/2 h-[260px] w-[260px] rounded-full"
            style={{ border: `3px solid ${cor}`, boxShadow: `0 0 30px ${cor}`, opacity: 0, animation: `tfcup-onda 1.1s ${IMPACTO + d}s cubic-bezier(.1,.7,.3,1) both` }} />
        ))}
        {/* faíscas */}
        {faiscas.map((f, i) => (
          <span key={i} aria-hidden className="tfcup-mov pointer-events-none absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full"
            style={{ background: i % 2 ? '#fff' : cor, boxShadow: `0 0 10px ${cor}`, ['--dx' as string]: f.dx, ['--dy' as string]: f.dy, opacity: 0,
              animation: `tfcup-faisca .9s ${IMPACTO + f.d}s ease-out both` }} />
        ))}
          {s.mudouPatente && (
            <div className="tfcup-mov absolute" style={{ animation: `tfcup-treme .45s .1s both, tfcup-some .35s ${IMPACTO - 0.35}s ease-in both` }}>
              <EmblemaPatente patente={s.patenteAntes} nivel={s.de} tamanho={150} />
            </div>
          )}
          <div className="tfcup-mov relative" style={{ opacity: 0, animation: `tfcup-cai .7s ${IMPACTO - 0.05}s cubic-bezier(.2,.9,.3,1.2) both` }}>
            <div className="tfcup-mov" style={{ animation: `tfcup-flutua 3s ${IMPACTO + 0.8}s ease-in-out infinite` }}>
              <div className="relative overflow-hidden" style={{ filter: `drop-shadow(0 0 28px ${cor})` }}>
                <EmblemaPatente patente={s.patente} nivel={s.para} tamanho={s.mudouPatente ? 210 : 170} />
                <span aria-hidden className="tfcup-mov pointer-events-none absolute inset-y-0 left-0 w-1/3"
                  style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)', animation: `tfcup-brilho 1.1s ${IMPACTO + 0.6}s ease-in-out both` }} />
              </div>
            </div>
          </div>
        </div>

        {/* título */}
        <h2 className="tfcup-mov mt-4 text-[clamp(2.6rem,13vw,4.4rem)] font-black uppercase italic leading-[.85]"
          style={{ animation: `tfcup-titulo .55s ${IMPACTO + 0.15}s cubic-bezier(.2,.9,.3,1.1) both`, textShadow: `0 0 34px ${cor}` }}>
          {s.mudouPatente ? <>Nova<br />patente!</> : s.mudouDivisao ? <>Subiu de<br />divisão!</> : <>Subiu de<br />nível!</>}
        </h2>

        {(s.mudouPatente || s.mudouDivisao) && (
          <p className="mt-3 text-[clamp(1.4rem,7vw,2.2rem)] font-black uppercase italic leading-none" style={{ color: cor }} aria-label={rotuloPatente(s.para)}>
            {(() => { let k = 0; const rot = rotuloPatente(s.para); return rot.split(' ').map((palavra, w) => (
              <span key={w} aria-hidden className="inline-block whitespace-nowrap">
                {palavra.split('').map((c) => { const i = k++; return (
                  <span key={i} className="tfcup-mov inline-block" style={{ opacity: 0, animation: `tfcup-letra .35s ${IMPACTO + 0.45 + i * 0.035}s cubic-bezier(.2,.9,.3,1.3) both` }}>{c}</span>
                ); })}
                {w < rot.split(' ').length - 1 && <span className="inline-block w-[.3em]" />}
              </span>
            )); })()}
          </p>
        )}

        {/* nível */}
        <div className="tfcup-mov mt-5 flex items-end gap-3" style={{ animation: `tfcup-sobe .4s ${IMPACTO + 0.35}s both` }}>
          <span className="pb-2 text-[11px] font-black uppercase tracking-[0.35em] text-zinc-400">Nível</span>
          <span className="text-6xl font-black italic tabular-nums leading-none text-yellow-400 [text-shadow:0_0_24px_rgba(245,196,0,.6)]">{nivel}</span>
        </div>
        <div className="mt-3 h-2 w-56 overflow-hidden bg-white/10" style={{ clipPath: 'polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)' }}>
          <div className="tfcup-mov h-full bg-gradient-to-r from-yellow-600 via-yellow-300 to-white" style={{ animation: `tfcup-barra .9s ${IMPACTO + 0.3}s ease-out both` }} />
        </div>

        {/* ações */}
        <div className="tfcup-mov mt-8 grid w-full gap-2" style={{ animation: `tfcup-sobe .4s ${IMPACTO + 1}s both` }}>
          {s.mudouPatente && (
            <button type="button" onClick={compartilhar} disabled={gerando}
              className="w-full bg-yellow-500 py-4 text-sm font-black uppercase italic tracking-widest text-black disabled:opacity-60"
              style={{ clipPath: 'polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)' }}>
              {gerando ? 'Gerando card…' : '📸 Postar no story'}
            </button>
          )}
          <button type="button" onClick={onFechar}
            className={`w-full py-4 text-sm font-black uppercase italic tracking-widest ${s.mudouPatente ? 'border border-white/20 text-white' : 'bg-yellow-500 text-black'}`}
            style={{ clipPath: 'polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)' }}>
            Continuar
          </button>
          {msg && <p className="text-xs text-zinc-300">{msg}</p>}
        </div>
      </div>

      {s.mudouPatente && (
        <div aria-hidden style={{ position: 'fixed', left: -99999, top: 0, pointerEvents: 'none' }}>
          <ArtePatente ref={arteRef} d={{ patente: s.patente, cor, nivel: s.para, nome: s.nome }} />
        </div>
      )}
    </div>
  );
}

/** Detector: monte uma vez (layout do Tigre FC). Mostra a comemoração quando o nível sobe. */
export default function SubidaDeNivel() {
  const [s, setS] = useState<Subida | null>(null);

  const checar = useCallback(async () => {
    try {
      const d = await fetch('/api/tigre-fc/ranking-xp?eu=1', { cache: 'no-store' }).then((r) => r.json());
      const eu = d?.eu;
      if (!eu?.id || !eu.nivel) return;
      const chave = `tfc:nivelVisto:${eu.id}`;
      let visto: number | null = null;
      try { const v = localStorage.getItem(chave); visto = v ? Number(v) : null; } catch { return; }
      try { localStorage.setItem(chave, String(eu.nivel)); } catch { /* sem storage */ }
      if (visto === null || eu.nivel <= visto) return; // primeira vez neste aparelho: só registra
      const antes = patenteDe(visto).nome;
      setS({ de: visto, para: eu.nivel, patenteAntes: antes, patente: eu.patente, cor: corDe(eu.patente), nome: eu.nome ?? 'Torcedor',
        mudouPatente: antes !== eu.patente, mudouDivisao: antes === eu.patente && divisaoDe(visto) !== divisaoDe(eu.nivel) });
    } catch { /* offline */ }
  }, []);

  useEffect(() => {
    // Demonstração: ?tfc-subida=1 (subiu de patente) ou ?tfc-subida=nivel
    const demo = new URLSearchParams(window.location.search).get('tfc-subida');
    if (demo) {
      setS(demo === 'nivel'
        ? { de: 5, para: 6, patenteAntes: 'Tigre de Várzea', patente: 'Tigre de Várzea', cor: corDe('Tigre de Várzea'), nome: 'Torcedor', mudouPatente: false }
        : demo === 'divisao'
        ? { de: 2, para: 3, patenteAntes: 'Filhote', patente: 'Filhote', cor: corDe('Filhote'), nome: 'Torcedor', mudouPatente: false, mudouDivisao: true }
        : { de: 4, para: 5, patenteAntes: 'Filhote', patente: 'Tigre de Várzea', cor: corDe('Tigre de Várzea'), nome: 'Torcedor', mudouPatente: true });
      return;
    }
    checar();
    let t: ReturnType<typeof setTimeout> | undefined;
    const ouvir = () => { clearTimeout(t); t = setTimeout(checar, 900); };
    window.addEventListener('tfc:xp', ouvir);
    return () => { window.removeEventListener('tfc:xp', ouvir); clearTimeout(t); };
  }, [checar]);

  if (!s) return null;
  return <Tela s={s} onFechar={() => setS(null)} />;
}
