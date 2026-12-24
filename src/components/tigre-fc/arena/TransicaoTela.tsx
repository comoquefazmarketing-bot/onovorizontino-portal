'use client';
// Vinheta entre as telas do Tigre FC: listras aurinegras varrem a tela enquanto a próxima página carrega.
// Não atrasa nada: a navegação começa no mesmo toque; a vinheta só cobre a espera.
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { som } from '@/lib/tigre-fc/som';

export default function TransicaoTela() {
  const pathname = usePathname();
  const [fase, setFase] = useState<'off' | 'cobre' | 'abre'>('off');
  const inicio = useRef(0); const faseRef = useRef(fase); faseRef.current = fase;

  useEffect(() => {
    const clique = (e: MouseEvent) => {
      if (e.defaultPrevented && !(e.target as Element)?.closest?.('a')) return;
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return;
      if (!a.pathname.startsWith('/tigre-fc') || a.pathname === location.pathname) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      inicio.current = performance.now(); setFase('cobre');
    };
    const voltou = () => setFase('off'); // botão voltar do navegador com página em cache
    document.addEventListener('click', clique); window.addEventListener('pageshow', voltou);
    return () => { document.removeEventListener('click', clique); window.removeEventListener('pageshow', voltou); };
  }, []);

  // A página trocou: abre a cortina (com um mínimo para a varrida se completar)
  useEffect(() => {
    if (faseRef.current !== 'cobre') return;
    const t = setTimeout(() => { setFase('abre'); som.chegada(); }, Math.max(0, 430 - (performance.now() - inicio.current)));
    return () => clearTimeout(t);
  }, [pathname]);
  useEffect(() => {
    if (fase === 'off') return;
    const t = setTimeout(() => setFase(fase === 'cobre' ? 'abre' : 'off'), fase === 'cobre' ? 3500 : 560);
    return () => clearTimeout(t);
  }, [fase]);

  if (fase === 'off') return null;
  return (
    <div aria-hidden className="tfc-vinheta" data-fase={fase}>
      {[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ ['--i' as string]: i }} />)}
      <img src="/img/tigre-fc-logo-480.webp" alt="" />
    </div>
  );
}
