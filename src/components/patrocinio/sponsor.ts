'use client';
// Rastreio da campanha no navegador: impressão sem clique (50% visível por 1 s, uma vez por carregamento), tempo de tela e
// cliques. Tudo por sendBeacon: o link abre na hora, sem esperar o servidor.
import { useEffect, type RefObject } from 'react';
import type { Evento, Local } from '@/lib/sponsor';

export function enviarEvento(event_type: Evento, placement: Local, extra: { visible_seconds?: number; carga?: string } = {}) {
  const corpo = JSON.stringify({ sponsor: 'bonani', event_type, placement, ...extra });
  try { if (navigator.sendBeacon?.('/api/sponsor-track', new Blob([corpo], { type: 'text/plain' }))) return; } catch { /* cai no fetch */ }
  fetch('/api/sponsor-track', { method: 'POST', body: corpo, keepalive: true }).catch(() => null);
}
const sortear = () => {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const h = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

/** `ligado`: só começa a medir quando o anúncio está mesmo na tela (ex.: o estádio 3D já abriu). */
export function useExposicao(ref: RefObject<Element | null>, local: Local, ligado = true) {
  useEffect(() => {
    const el = ref.current; if (!el || !ligado) return;
    const carga = sortear();
    let total = 0, desde: number | null = null, naTela = false, contou = false, enviado = 0, espera: ReturnType<typeof setTimeout> | null = null;
    const soma = () => total + (desde === null ? 0 : performance.now() - desde);
    const mandar = () => { const s = Math.round(soma() / 1000); if (contou && s > enviado) { enviado = s; enviarEvento('impression', local, { visible_seconds: s, carga }); } };
    const ajustar = () => {
      // Janela por cima (tutorial, gaveta, celebração): o anúncio está na página, mas ninguém está vendo
      const vendo = naTela && document.visibilityState === 'visible' && !document.querySelector('[role="dialog"][aria-modal="true"]');
      if (vendo && desde === null) {
        desde = performance.now();
        if (!contou) espera = setTimeout(() => { contou = true; mandar(); }, 1000);
      } else if (!vendo && desde !== null) {
        if (espera) { clearTimeout(espera); espera = null; }
        // Passada de menos de 1 s antes da impressão não conta como exposição
        if (contou) total += performance.now() - desde;
        desde = null; mandar();
      }
    };
    const io = new IntersectionObserver((es) => { const e = es[es.length - 1]; naTela = e.isIntersecting && e.intersectionRatio >= .5; ajustar(); }, { threshold: [0, .5, 1] });
    io.observe(el);
    const ronda = setInterval(ajustar, 500);
    document.addEventListener('visibilitychange', ajustar); window.addEventListener('pagehide', mandar);
    return () => { io.disconnect(); clearInterval(ronda); if (espera) clearTimeout(espera); mandar(); document.removeEventListener('visibilitychange', ajustar); window.removeEventListener('pagehide', mandar); };
  }, [ref, local, ligado]);
}
