'use client';
// Marca a matéria como lida (XP) quando o torcedor chega ao fim do texto depois de pelo menos 20 s na página.
import { useEffect, useRef } from 'react';
import { ganharXp } from '@/lib/tigre-fc/xp-cliente';

export default function LeituraXp({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const inicio = Date.now();
    let feito = false, visivel = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const el = ref.current;
    if (!el) return;
    const tentar = () => {
      if (feito || !visivel) return;
      const falta = 20000 - (Date.now() - inicio);
      if (falta > 0) { clearTimeout(timer); timer = setTimeout(tentar, falta + 50); return; }
      feito = true; obs.disconnect();
      ganharXp('leitura', slug);
    };
    const obs = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; tentar(); });
    obs.observe(el);
    return () => { obs.disconnect(); clearTimeout(timer); };
  }, [slug]);
  return <div ref={ref} aria-hidden className="h-px" />;
}
