'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PISTAS, lerProgresso, salvarProgresso, resolvidas, dePrimeira, type Progresso } from '@/data/desafio';
import { registrarEvento } from '@/lib/analytics';
import { comOrigem } from '@/lib/origem';
import { destravar, som } from '@/lib/tigre-fc/som';

/** Cronômetro da partida: só visual, não vale ponto nem fica salvo. */
function Cronometro({ correndo }: { correndo: boolean }) {
  const [seg, setSeg] = useState(0);
  useEffect(() => {
    if (!correndo) return;
    const t = setInterval(() => setSeg((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [correndo]);
  return (
    <span role="timer" aria-label="Tempo de jogo" className="tfc-crono tfc-vidro text-sm font-black" data-correndo={correndo}>
      <i aria-hidden />{String(Math.floor(seg / 60)).padStart(2, '0')}:{String(seg % 60).padStart(2, '0')}
    </span>
  );
}

export default function DesafioPistas() {
  const [partida, setPartida] = useState(0);
  const [p, setP] = useState<Progresso | null>(null);
  // O progresso mora no aparelho: só dá para ler depois de montar (evita diferença entre servidor e navegador).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setP(lerProgresso()); }, []);
  const prog = p ?? {};
  const feitas = resolvidas(prog), cravadas = dePrimeira(prog), fim = feitas === PISTAS.length;

  const chutar = (id: string, i: number, certa: number) => {
    if (!p || p[id]?.ok) return;
    const antes = p[id] ?? { erros: [], ok: false };
    const novo: Progresso = { ...p, [id]: i === certa ? { ...antes, ok: true } : { ...antes, erros: [...new Set([...antes.erros, i])] } };
    setP(novo); salvarProgresso(novo);
    destravar(); if (i !== certa) som.errado(); else if (resolvidas(novo) === PISTAS.length) som.confirmar(); else som.rede();
    registrarEvento('desafio_chute', { pista: id, acertou: i === certa });
    if (resolvidas(novo) === PISTAS.length) registrarEvento('desafio_fim', { cravadas: dePrimeira(novo) });
    if (resolvidas(novo) === PISTAS.length) import('canvas-confetti').then((m) => m.default({ particleCount: 140, spread: 85, origin: { y: .6 }, colors: ['#F5C400', '#FFE27A', '#B8860B', '#ffffff'], disableForReducedMotion: true })).catch(() => undefined);
  };
  const recomecar = () => { setP({}); setPartida((n) => n + 1); salvarProgresso({}); window.scrollTo({ top: 0 }); };
  const zap = `Cravei ${cravadas} de ${PISTAS.length} no Desafio das 7 pistas do Tigre 🐯\nE você, acerta quantas de primeira?\n\n${comOrigem('https://www.onovorizontino.com.br/desafio', 'whatsapp', 'desafio-7-pistas')}`;

  return (
    <>
      <div className="sticky z-20 -mx-4 mt-6 border-y border-white/10 bg-[#070707]/75 backdrop-blur-xl px-4 py-3" style={{ top: 'var(--shell-top, 0px)' }}>
        <div className="flex items-center justify-between text-xs font-black uppercase tracking-widest" aria-live="polite">
          <span>{feitas} de {PISTAS.length} resolvidas</span><span className="text-[#F5C400]">{cravadas} de primeira</span>
        </div>
        <div className="mt-2 flex items-center gap-3">
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {PISTAS.map((x) => <span key={x.id} className={`h-1.5 flex-1 ${prog[x.id]?.ok ? (prog[x.id].erros.length ? 'bg-zinc-400' : 'bg-[#F5C400]') : 'bg-white/15'}`} />)}
        </div>
        <Cronometro key={partida} correndo={Boolean(p) && !fim} />
        </div>
      </div>

      <ol className="mt-6 space-y-5">
        {PISTAS.map((x, n) => {
          const r = prog[x.id]; const ok = Boolean(r?.ok); const errou = Boolean(r?.erros.length);
          return (
            <li key={x.id} id={`pista-${x.id}`} className={`scroll-mt-36 rounded-2xl border p-5 ${ok ? 'border-[#F5C400]/60 bg-[#F5C400]/[.07]' : 'border-white/12 bg-white/[.03]'}`}>
              <p className="text-[11px] font-black uppercase tracking-widest text-[#F5C400]">Pista {n + 1} · {x.tema}</p>
              <h2 className="mt-1 text-xl font-black leading-snug">{x.pergunta}</h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                {x.opcoes.map((o, i) => {
                  const certa = ok && i === x.certa; const errada = r?.erros.includes(i);
                  return (
                    <button key={o} type="button" disabled={!p || ok || errada} onClick={() => chutar(x.id, i, x.certa)}
                      className={`min-h-12 rounded-lg border px-3 py-2 text-sm font-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C400] ${certa ? 'border-[#F5C400] bg-[#F5C400] text-black' : errada ? 'border-red-400/40 text-zinc-500 line-through' : ok ? 'border-white/10 text-zinc-500' : 'border-white/20 hover:border-[#F5C400] hover:bg-white/5'}`}>
                      {certa ? '✓ ' : ''}{o}
                    </button>
                  );
                })}
              </div>
              <p role="status" className="mt-3 text-sm leading-relaxed text-zinc-300">{ok ? x.explica : errou ? 'Não foi essa. A resposta está na matéria aqui embaixo.' : ''}</p>
              <Link href={`/noticias/${x.slug}`} onClick={() => registrarEvento('desafio_materia', { pista: x.id, resolvida: ok })}
                className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-[#F5C400] underline decoration-[#F5C400]/40 underline-offset-4 hover:decoration-[#F5C400]">
                {ok ? 'Ler a história toda' : 'Achar a resposta'}: {x.materia} →
              </Link>
            </li>
          );
        })}
      </ol>

      {fim && (
        <section className="mt-8 rounded-2xl bg-[#F5C400] p-6 text-black">
          <p className="text-5xl font-black italic">{cravadas}/{PISTAS.length}</p>
          <h2 className="mt-1 text-2xl font-black uppercase italic leading-tight">{cravadas === PISTAS.length ? 'Gabaritou. Esse conhece o Tigre.' : cravadas >= 4 ? 'Mandou bem. Falta pouco para gabaritar.' : 'Agora você já sabe todas.'}</h2>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(zap)}`} target="_blank" rel="noopener noreferrer" onClick={() => registrarEvento('share', { method: 'whatsapp', content_type: 'desafio', item_id: '7-pistas' })}
              className="flex min-h-12 items-center justify-center rounded-xl bg-black px-4 text-sm font-black uppercase text-white">Desafiar no WhatsApp</a>
            <Link href="/tigre-fc/quem-e" className="flex min-h-12 items-center justify-center rounded-xl border-2 border-black px-4 text-sm font-black uppercase">Jogar o Quem é o Tigre?</Link>
          </div>
          <button type="button" onClick={recomecar} className="mt-3 min-h-11 text-sm font-bold underline underline-offset-4">Jogar de novo</button>
        </section>
      )}
    </>
  );
}
