'use client';
// Rastreio da GR Imports no navegador, separado do da Bonani: vai para /api/gr-imports/evento e grava em gr_imports_eventos.
// Mesma régua da Bonani (metade visível por 1 s, uma vez por carregamento, tempo de tela somado), para a comparação ser justa.
import { useEffect, type RefObject } from 'react';
import type { GrEvento, GrLocal } from '@/lib/gr-imports';

export function enviarGr(evento: GrEvento, local: GrLocal, pagina: string | null, extra: { segundos?: number; carga?: string } = {}) {
  const corpo = JSON.stringify({ evento, local, pagina, ...extra });
  try { if (navigator.sendBeacon?.('/api/gr-imports/evento', new Blob([corpo], { type: 'text/plain' }))) return; } catch { /* cai no fetch */ }
  fetch('/api/gr-imports/evento', { method: 'POST', body: corpo, keepalive: true }).catch(() => null);
}
const sortear = () => {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const h = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

/** Convite de newsletter do Google (GoogleRrm) aberto por cima da página. */
export const conviteAberto = () => Boolean(document.querySelector('swg-popup-background'));

export function useExposicaoGr(ref: RefObject<Element | null>, local: GrLocal, pagina: string | null, ligado = true) {
  useEffect(() => {
    const el = ref.current; if (!el || !ligado) return;
    const carga = sortear();
    let total = 0, desde: number | null = null, naTela = false, contou = false, enviado = 0, espera: ReturnType<typeof setTimeout> | null = null;
    const soma = () => total + (desde === null ? 0 : performance.now() - desde);
    const mandar = () => { const s = Math.round(soma() / 1000); if (contou && s > enviado) { enviado = s; enviarGr('impressao', local, pagina, { segundos: s, carga }); } };
    const ajustar = () => {
      const vendo = naTela && document.visibilityState === 'visible' && !conviteAberto() && !document.querySelector('[role="dialog"][aria-modal="true"]');
      if (vendo && desde === null) {
        desde = performance.now();
        if (!contou) espera = setTimeout(() => { contou = true; mandar(); }, 1000);
      } else if (!vendo && desde !== null) {
        if (espera) { clearTimeout(espera); espera = null; }
        if (contou) total += performance.now() - desde;
        desde = null; mandar();
      }
    };
    const io = new IntersectionObserver((es) => { const e = es[es.length - 1]; naTela = e.isIntersecting && e.intersectionRatio >= .5; ajustar(); }, { threshold: [0, .5, 1] });
    io.observe(el);
    const ronda = setInterval(ajustar, 500);
    document.addEventListener('visibilitychange', ajustar); window.addEventListener('pagehide', mandar);
    return () => { io.disconnect(); clearInterval(ronda); if (espera) clearTimeout(espera); mandar(); document.removeEventListener('visibilitychange', ajustar); window.removeEventListener('pagehide', mandar); };
  }, [ref, local, pagina, ligado]);
}
