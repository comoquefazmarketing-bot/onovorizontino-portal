'use client';
// Som que vale para todas as telas do Tigre FC: libera o áudio no iPhone (inclusive no silencioso) a cada toque,
// dá o "clique" de interface em todo botão, o "vush" ao trocar de tela e pausa tudo quando a aba vai para o fundo.
// Para um botão ficar sem o clique (porque já tem som próprio), marque-o com data-sem-som.
import { useEffect } from 'react';
import { fundo, instalarDestrave, som } from '@/lib/tigre-fc/som';

export default function SomGlobal() {
  useEffect(() => {
    const tira = instalarDestrave();
    const clique = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('button, [role="button"], a[href], summary, select, input[type="checkbox"], input[type="radio"], label');
      if (!el || el.closest('[data-sem-som]') || (el as HTMLButtonElement).disabled) return;
      const a = el.closest('a[href]') as HTMLAnchorElement | null;
      if (a && a.origin === location.origin && a.pathname !== location.pathname && a.target !== '_blank') som.transicao();
      else som.toque();
    };
    const visivel = () => fundo(document.hidden);
    document.addEventListener('click', clique, true);
    document.addEventListener('visibilitychange', visivel);
    return () => { tira(); document.removeEventListener('click', clique, true); document.removeEventListener('visibilitychange', visivel); };
  }, []);
  return null;
}
