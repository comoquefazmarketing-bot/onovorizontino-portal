'use client';
// Carrossel de Reels do Instagram na home. Os players só carregam quando o carrossel entra na tela.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { REELS } from '@/data/reels';
import { registrarEvento } from '@/lib/analytics';

export default function CarrosselReels() {
  const secao = useRef<HTMLElement>(null);
  const trilho = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = secao.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisivel(true); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(el); return () => io.disconnect();
  }, []);

  const rolar = (dir: number) => {
    const t = trilho.current; if (!t) return;
    t.scrollBy({ left: dir * Math.min(360, t.clientWidth * 0.9), behavior: 'smooth' });
  };

  if (!REELS.length) return null;

  return (
    <section ref={secao} className="relative w-full overflow-hidden bg-bg" aria-labelledby="reels-titulo">
      <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">No Instagram</span>
            <h2 id="reels-titulo" className="mt-2 font-black uppercase italic leading-none tracking-tighter text-white" style={{ fontSize: 'clamp(1.8rem, 5vw, 3.2rem)' }}>
              Reels do <span className="text-yellow-500">Tigre</span>
            </h2>
          </div>
          {REELS.length > 3 && (
            <div className="hidden gap-2 md:flex">
              <button type="button" onClick={() => rolar(-1)} aria-label="Reels anteriores" className="h-11 w-11 rounded-full border border-white/15 text-white hover:border-yellow-500 hover:text-yellow-500">←</button>
              <button type="button" onClick={() => rolar(1)} aria-label="Próximos Reels" className="h-11 w-11 rounded-full border border-white/15 text-white hover:border-yellow-500 hover:text-yellow-500">→</button>
            </div>
          )}
        </div>

        <div ref={trilho} className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]">
          {REELS.map((r) => (
            <article key={r.id} className="w-[300px] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-panel sm:w-[326px]">
              <div className="relative h-[560px] bg-black sm:h-[600px]">
                {visivel ? (
                  <iframe
                    src={`https://www.instagram.com/reel/${r.id}/embed/`}
                    title={r.titulo}
                    loading="lazy"
                    allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
                    allowFullScreen
                    className="absolute inset-0 h-full w-full"
                    style={{ border: 0 }}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-zinc-600">Carregando…</div>
                )}
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-black uppercase italic text-white">{r.titulo}</p>
                  <a href={`https://www.instagram.com/${r.perfil}/`} target="_blank" rel="noopener" className="text-xs text-zinc-400 hover:text-yellow-500">@{r.perfil}</a>
                </div>
                {r.materia && (
                  <Link href={`/noticias/${r.materia}`} onClick={() => registrarEvento('reels_para_materia', { reel: r.id })}
                    className="shrink-0 rounded-full border border-yellow-500/40 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-yellow-400 hover:bg-yellow-500 hover:text-black">
                    Ler
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 text-center">
          <a href="https://www.instagram.com/o_novorizontino/" target="_blank" rel="noopener"
            onClick={() => registrarEvento('reels_seguir_insta')}
            className="inline-block bg-yellow-500 px-6 py-4 text-[11px] font-black uppercase tracking-widest text-black transition-colors hover:bg-white">
            Siga o portal no Instagram →
          </a>
        </div>
      </div>
    </section>
  );
}
