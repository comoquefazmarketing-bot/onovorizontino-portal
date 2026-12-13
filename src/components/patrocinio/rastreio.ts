'use client';
// Rastreio de patrocínio no navegador: impressão quando o espaço fica ≥50% visível por 1 s (uma vez por
// montagem) e link de clique que passa pelo contador do servidor.
import { useEffect, type RefObject } from 'react';

export const linkClique = (p: string, e: string) => `/api/patrocinio/ir?p=${encodeURIComponent(p)}&e=${encodeURIComponent(e)}`;

function enviar(p: string, e: string) {
  const corpo = JSON.stringify({ p, e });
  try {
    if (navigator.sendBeacon?.('/api/patrocinio/evento', new Blob([corpo], { type: 'text/plain' }))) return;
  } catch { /* cai no fetch */ }
  fetch('/api/patrocinio/evento', { method: 'POST', body: corpo, keepalive: true }).catch(() => null);
}

export function useImpressao(ref: RefObject<Element | null>, p: string | null | undefined, e: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !p) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let feito = false;
    const io = new IntersectionObserver(([en]) => {
      if (feito) return;
      if (en.isIntersecting && en.intersectionRatio >= 0.5 && document.visibilityState === 'visible') {
        timer = setTimeout(() => { feito = true; enviar(p, e); io.disconnect(); }, 1000);
      } else if (timer) { clearTimeout(timer); timer = null; }
    }, { threshold: [0, 0.5, 1] });
    io.observe(el);
    return () => { io.disconnect(); if (timer) clearTimeout(timer); };
  }, [ref, p, e]);
}
