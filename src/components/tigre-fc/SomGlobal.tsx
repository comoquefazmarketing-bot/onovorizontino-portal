'use client';
// Som que vale para todas as telas do Tigre FC: libera o áudio no iPhone (inclusive no silencioso) a cada toque,
// dá o micro-clique tátil em todo botão (e um bem baixinho ao passar o mouse, no computador), o deslize de card ao trocar de aba,
// o whoosh ao trocar de tela e pausa tudo quando a aba do navegador vai para o fundo.
// Para um elemento ficar sem o clique (porque já tem som próprio), marque-o com data-sem-som.
import { useEffect } from 'react';
import { fundo, instalarDestrave, som } from '@/lib/tigre-fc/som';

const INTERATIVO = 'button, [role="button"], [role="tab"], a[href], summary, select, input[type="checkbox"], input[type="radio"], label';

export default function SomGlobal() {
  useEffect(() => {
    const tira = instalarDestrave();
    const alvo = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.(INTERATIVO);
      if (!el || el.closest('[data-sem-som]') || (el as HTMLButtonElement).disabled) return null;
      return el;
    };
    const clique = (e: MouseEvent) => {
      const el = alvo(e); if (!el) return;
      const a = el.closest('a[href]') as HTMLAnchorElement | null;
      if (a && a.origin === location.origin && a.pathname !== location.pathname && a.target !== '_blank') som.transicao();
      else if (el.getAttribute('role') === 'tab' || el.closest('[role="tablist"]')) som.aba();
      else som.toque();
    };
    // micro-clique bem baixinho ao passar o mouse: só em computador (mouse de verdade), uma vez por elemento
    const temMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let ultimoHover: Element | null = null;
    const passou = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const el = alvo(e); if (!el || el === ultimoHover) return;
      ultimoHover = el; som.hover();
    };
    const visivel = () => fundo(document.hidden);
    document.addEventListener('click', clique, true);
    if (temMouse) document.addEventListener('pointerover', passou, true);
    document.addEventListener('visibilitychange', visivel);
    return () => { tira(); document.removeEventListener('click', clique, true); document.removeEventListener('pointerover', passou, true); document.removeEventListener('visibilitychange', visivel); };
  }, []);
  return null;
}
