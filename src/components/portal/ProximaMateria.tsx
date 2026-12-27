'use client';
// "A seguir" no fim da matéria, como o autoplay do YouTube: card com a capa da próxima matéria do mesmo assunto
// e contagem de 8 segundos. A contagem só corre com o card na tela e a aba aberta; se o leitor rolar para longe,
// ela para. "Cancelar" desliga o automático pelo resto da visita (o card continua, para abrir no toque).
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { registrarEvento } from '@/lib/analytics';

const SEGUNDOS = 8;
const CHAVE_DESLIGADO = 'on_proxima_auto'; // sessionStorage: 'nao' depois que o leitor cancela

type Props = { origem: string; slug: string; titulo: string; categoria: string; capa: string | null };

export default function ProximaMateria({ origem, slug, titulo, categoria, capa }: Props) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);
  const [restante, setRestante] = useState(SEGUNDOS * 1000);
  const [cancelado, setCancelado] = useState(false);
  const [indo, setIndo] = useState(false);
  const href = `/noticias/${slug}`;

  useEffect(() => {
    try { if (sessionStorage.getItem(CHAVE_DESLIGADO) === 'nao') setCancelado(true); } catch { /* sem storage */ }
  }, []);

  // Só conta com o card quase todo na tela.
  useEffect(() => {
    const el = ref.current; if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setVisivel(e.intersectionRatio >= 0.7), { threshold: [0, 0.7, 1] });
    io.observe(el); return () => io.disconnect();
  }, []);

  const abrir = useCallback((modo: 'auto' | 'toque') => {
    if (indo) return;
    setIndo(true);
    registrarEvento('proxima_materia', { modo, de: origem, para: slug });
    router.push(href);
  }, [indo, origem, slug, href, router]);

  // Contagem: corre em passos de 100 ms enquanto o card está visível e a aba está aberta. Saiu da tela, volta ao início.
  useEffect(() => {
    if (cancelado || indo) return;
    if (!visivel) { setRestante(SEGUNDOS * 1000); return; }
    let ultimo = performance.now();
    const t = window.setInterval(() => {
      const agora = performance.now();
      const passo = document.visibilityState === 'visible' ? agora - ultimo : 0;
      ultimo = agora;
      setRestante((r) => Math.max(0, r - passo));
    }, 100);
    return () => window.clearInterval(t);
  }, [visivel, cancelado, indo]);

  useEffect(() => { if (restante <= 0 && !cancelado && !indo) abrir('auto'); }, [restante, cancelado, indo, abrir]);

  const cancelar = () => {
    setCancelado(true);
    try { sessionStorage.setItem(CHAVE_DESLIGADO, 'nao'); } catch { /* sem storage */ }
    registrarEvento('proxima_materia_cancelar', { de: origem, para: slug });
  };

  const automatico = !cancelado && !indo;
  const segundos = Math.ceil(restante / 1000);
  const progresso = 1 - restante / (SEGUNDOS * 1000);
  const R = 15, VOLTA = 2 * Math.PI * R;

  return (
    <div ref={ref} className="mt-10 overflow-hidden rounded-xl border border-[#F5C400]/40 bg-gradient-to-b from-zinc-900 to-black shadow-[0_20px_60px_-20px_rgba(245,196,0,.25)]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          {/* Anel de contagem, como o do YouTube, com os segundos no meio */}
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center" aria-hidden="true">
            <svg viewBox="0 0 36 36" className="absolute inset-0 h-full w-full -rotate-90">
              <circle cx="18" cy="18" r={R} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="3" />
              {automatico && (
                <circle cx="18" cy="18" r={R} fill="none" stroke="#F5C400" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={VOLTA} strokeDashoffset={VOLTA * (1 - progresso)} />
              )}
            </svg>
            {automatico
              ? <b className="relative text-[13px] font-black tabular-nums text-white">{segundos}</b>
              : <svg viewBox="0 0 24 24" className="relative ml-0.5 h-4 w-4 fill-[#F5C400]"><path d="M8 5.5v13l10.5-6.5z" /></svg>}
          </span>
          <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]" aria-live="polite">
            {indo ? 'Abrindo…' : automatico ? 'A seguir' : 'Próxima matéria'}
          </p>
        </div>
        {automatico && (
          <button type="button" onClick={cancelar} className="rounded-full border border-white/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-300 hover:border-white hover:text-white">
            Cancelar
          </button>
        )}
      </div>

      <Link href={href} onClick={(e) => { e.preventDefault(); abrir('toque'); }} className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F5C400]">
        {/* Capa limpa: muitas capas do portal são artes com texto, então nada vai por cima dela */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-800">
          {capa && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={capa} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
          )}
        </div>
        {/* Barra de progresso embaixo da capa */}
        <div className="h-1 w-full bg-white/10">
          <div className="h-full bg-[#F5C400]" style={{ width: `${automatico ? progresso * 100 : 0}%` }} />
        </div>
        <div className="px-4 pt-4">
          <span className="inline-block bg-[#F5C400] px-2 py-0.5 text-[9px] font-black uppercase italic tracking-wider text-black">{categoria || 'Tigre'}</span>
          <h2 className="mt-2 line-clamp-3 text-xl font-black uppercase italic leading-[0.95] tracking-tighter text-white transition-colors group-hover:text-[#F5C400] sm:text-2xl">
            {titulo}
          </h2>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-3 px-4 pb-4 pt-3">
        <p className="text-[11px] font-bold text-zinc-400">
          {automatico ? `Abre sozinha em ${segundos}s se você não fizer nada.` : 'Toque para ler a próxima.'}
        </p>
        <Link href={href} onClick={(e) => { e.preventDefault(); abrir('toque'); }}
          className="shrink-0 bg-[#F5C400] px-4 py-2.5 text-[11px] font-black uppercase tracking-widest text-black hover:bg-white">
          Ler agora
        </Link>
      </div>
    </div>
  );
}
