'use client';

// Portão do Tigre FC: navegar e ver é livre; qualquer ação (tocar em botão, arrastar jogador, digitar,
// votar, palpitar, montar time) pede login com Google. Links continuam funcionando.
// Fica de fora: navegação (nav/header/footer), diálogos, e o que estiver marcado com data-livre.
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import BotaoGoogle from './jogador/BotaoGoogle';

const ACAO = 'button, input, select, textarea, label, summary, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [contenteditable="true"], [data-arrastar], [data-interativo]';
const LIVRE = '[data-livre], [data-portao], [data-shell-header], nav, body > footer, footer.bg-black, [role="dialog"], [aria-modal="true"]';
// Escalar é livre: a pessoa monta o time antes e o login só vem na hora de salvar (o servidor exige a conta).
const ROTAS_LIVRES = ['/tigre-fc/escalar', '/tigre-fc/entrar', '/tigre-fc/sobre', '/tigre-fc/temporada-2026'];

export default function PortaoLogin() {
  const pathname = usePathname() ?? '';
  const [logado, setLogado] = useState<boolean | null>(null);
  const [aberto, setAberto] = useState(false);
  const [volta, setVolta] = useState('/tigre-fc');
  const botao = useRef<HTMLDivElement>(null);
  const livre = ROTAS_LIVRES.some((r) => pathname.startsWith(r));

  useEffect(() => {
    let vivo = true;
    fetch('/api/tigre-fc/nuvem', { cache: 'no-store' })
      .then((r) => r.json()).then((d) => { if (vivo) setLogado(Boolean(d.logado)); })
      .catch(() => { if (vivo) setLogado(null); });
    return () => { vivo = false; };
  }, [pathname]);

  const abrir = useCallback(() => {
    setVolta(window.location.pathname + window.location.search + window.location.hash);
    setAberto(true);
  }, []);

  useEffect(() => {
    if (logado !== false || livre) return;
    const precisa = (alvo: EventTarget | null) => {
      const el = alvo instanceof Element ? alvo : null;
      if (!el || el.closest(LIVRE)) return false;
      const acao = el.closest(ACAO);
      if (!acao) return false;
      const link = el.closest('a[href]');
      if (link && link.contains(acao) === false) return false; // o próprio link (navegação)
      return true;
    };
    const barrar = (e: Event) => {
      if (!precisa(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.target instanceof HTMLElement) e.target.blur();
      abrir();
    };
    const arrastar = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (el && !el.closest(LIVRE) && el.closest('[data-arrastar]')) { e.preventDefault(); e.stopPropagation(); abrir(); }
    };
    const foco = (e: FocusEvent) => {
      const el = e.target instanceof HTMLElement ? e.target : null;
      if (el && el.matches('input, textarea, select, [contenteditable="true"]') && !el.closest(LIVRE)) { el.blur(); abrir(); }
    };
    document.addEventListener('click', barrar, true);
    document.addEventListener('pointerdown', arrastar, true);
    document.addEventListener('focusin', foco, true);
    document.addEventListener('submit', barrar, true);
    return () => {
      document.removeEventListener('click', barrar, true);
      document.removeEventListener('pointerdown', arrastar, true);
      document.removeEventListener('focusin', foco, true);
      document.removeEventListener('submit', barrar, true);
    };
  }, [logado, livre, abrir]);

  useEffect(() => {
    if (!aberto) return;
    botao.current?.querySelector('a')?.focus();
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [aberto]);

  if (!aberto) return null;
  return (
    <div data-portao role="dialog" aria-modal="true" aria-labelledby="portao-titulo"
      className="tfc-portao fixed inset-0 z-[4000] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center"
      onClick={(e) => { if (e.target === e.currentTarget) setAberto(false); }}>
      <div className="tfc-portao-caixa relative w-full max-w-md overflow-hidden rounded-t-3xl border border-yellow-500/40 bg-zinc-950 px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-7 text-center text-white shadow-[0_0_80px_rgba(245,196,0,.25)] sm:rounded-3xl">
        <div aria-hidden="true" className="tfc-portao-brilho pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-yellow-500/25 blur-3xl" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/tigre-fc-icone-192.webp" alt="" className="relative mx-auto h-20 w-20 rounded-full shadow-[0_0_40px_rgba(245,196,0,.45)]" />
        <p className="relative mt-4 text-[10px] font-black uppercase tracking-[0.45em] text-yellow-500">Tigre FC · Temporada 2027</p>
        <h2 id="portao-titulo" className="relative mt-2 text-3xl font-black uppercase italic leading-none tracking-tighter">Entre em campo</h2>
        <p className="relative mt-3 text-sm text-zinc-300">
          Para jogar, entre com sua conta Google. Assim seu time, seus pontos, o XP e a patente ficam salvos em qualquer aparelho.
        </p>
        <div ref={botao} className="relative mt-6"><BotaoGoogle volta={volta} className="w-full" /></div>
        <button type="button" onClick={() => setAberto(false)} className="relative mt-3 w-full rounded-xl px-4 py-3 text-[11px] font-black uppercase tracking-widest text-zinc-400 hover:text-white">
          Agora não, só quero olhar
        </button>
        <p className="relative mt-2 text-[10px] text-zinc-600">Usamos só nome, e-mail e foto do Google. O e-mail nunca aparece no jogo.</p>
      </div>
    </div>
  );
}
