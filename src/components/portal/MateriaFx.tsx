'use client';

// Efeitos das matérias: revelação ao rolar, contagem dos números e cards que inclinam no toque.
// Só enfeita o HTML que já está na página; sem JS (ou com "reduzir movimento") tudo aparece normal.
import { useEffect } from 'react';

export default function MateriaFx() {
  useEffect(() => {
    // A matéria pode vir em duas partes (o card da GR Imports fica no meio)
    const raizes = Array.from(document.querySelectorAll<HTMLElement>('.materia'));
    if (!raizes.length) return;
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calmo || !('IntersectionObserver' in window)) return;

    raizes.forEach((r) => r.classList.add('m-fx'));
    const alvos = raizes.flatMap((r) => Array.from(r.querySelectorAll<HTMLElement>(':scope > *, .m-cards > *, .m-stats > div, .m-linha > li, .m-chips > *')));
    alvos.forEach((el) => {
      const irmaos = el.parentElement ? Array.from(el.parentElement.children) : [];
      const i = el.parentElement && raizes.includes(el.parentElement) ? 0 : irmaos.indexOf(el);
      el.style.setProperty('--m-i', String(Math.min(i, 14)));
    });

    const contar = (b: HTMLElement) => {
      const alvo = Number(b.dataset.valor ?? b.textContent?.replace(/\D/g, ''));
      if (!Number.isFinite(alvo) || alvo <= 0 || !/^\d+$/.test((b.textContent ?? '').trim())) return;
      b.dataset.valor = String(alvo);
      const ini = performance.now();
      const dur = 900 + Math.min(alvo, 60) * 12;
      const passo = (t: number) => {
        const p = Math.min(1, Math.max(0, (t - ini) / dur));
        b.textContent = String(Math.round(alvo * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(passo);
      };
      b.textContent = '0';
      requestAnimationFrame(passo);
    };

    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target as HTMLElement;
        el.classList.add('m-in');
        if (el.matches('.m-stats > div')) el.querySelectorAll<HTMLElement>('b').forEach(contar);
        obs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    alvos.forEach((el) => obs.observe(el));

    const cards = raizes.flatMap((r) => Array.from(r.querySelectorAll<HTMLElement>('.m-card')));
    const mover = (ev: PointerEvent) => {
      const c = ev.currentTarget as HTMLElement;
      const r = c.getBoundingClientRect();
      const x = (ev.clientX - r.left) / r.width - 0.5;
      const y = (ev.clientY - r.top) / r.height - 0.5;
      c.style.setProperty('--rx', `${(-y * 14).toFixed(1)}deg`);
      c.style.setProperty('--ry', `${(x * 16).toFixed(1)}deg`);
      c.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(0)}%`);
    };
    const soltar = (ev: PointerEvent) => {
      const c = ev.currentTarget as HTMLElement;
      c.style.setProperty('--rx', '0deg');
      c.style.setProperty('--ry', '0deg');
    };
    cards.forEach((c) => {
      c.addEventListener('pointermove', mover);
      c.addEventListener('pointerleave', soltar);
    });

    return () => {
      obs.disconnect();
      cards.forEach((c) => {
        c.removeEventListener('pointermove', mover);
        c.removeEventListener('pointerleave', soltar);
      });
    };
  }, []);

  return null;
}
