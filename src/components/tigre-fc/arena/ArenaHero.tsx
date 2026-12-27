'use client';
// Topo do Tigre FC: a câmera sai do túnel, os refletores acendem um a um e o drone fica rodando a arena.
// Rolar a página sobe a câmera. Sem WebGL, com "reduzir movimento" ou economia de dados, fica a foto da arena.
import { useEffect, useRef, useState } from 'react';

export default function ArenaHero() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [pronto, setPronto] = useState(false);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const rede = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || rede?.saveData) return;
    let vivo = true, limpar = () => {};
    const ligar = async () => {
      try {
        const { Arena3D, trilho, misturar, suave } = await import('@/lib/tigre-fc/arena3d');
        if (!vivo) return;
        const a = new Arena3D(canvas);
        // Quem já viu a abertura nesta visita entra direto no voo do drone
        let visto = false; try { visto = sessionStorage.getItem('tfc27:abertura') === '1'; sessionStorage.setItem('tfc27:abertura', '1'); } catch { /* */ }
        const atraso = visto ? 6 : 0;
        const retrato = canvas.clientHeight > canvas.clientWidth;
        a.aoQuadro = (t0) => {
          const t = t0 + atraso;
          const acende = (s: number) => { const k = t - s; return k < 0 ? 0 : k < .22 ? (Math.sin(k * 95) > 0 ? .75 : .1) : 1; };
          a.luzes([acende(1.0), acende(1.35), acende(1.7), acende(2.0)]);
          a.festa(t > 2 ? .35 + .65 * Math.exp(-(t - 2) * .5) : 0);
          // Do lado da marquise a volta é mais curta, para a cobertura não tapar o campo
          const ang = Math.PI * .5 - .22 + Math.sin((t - 5) * .1) * .72;
          const drone = { pos: [Math.cos(ang) * 60, 33 + Math.sin(t * .17) * 4, Math.sin(ang) * 84] as [number, number, number], olha: [retrato ? -Math.cos(ang) * (Math.cos(ang) > 0 ? 45 : 85) : 0, retrato ? -16 : -4, -12] as [number, number, number] };
          let q = drone;
          if (t < 6) q = misturar(trilho([
            [0, { pos: [0, 1.5, 60], olha: [0, 3, 0] }], [1.6, { pos: [0, 2, 46], olha: [0, 9, -40] }], [3.6, { pos: [0, 10, 44], olha: [0, 14, -80] }], [6, { pos: [0, 32, 82], olha: [0, 2, -24] }],
          ], t), drone, suave((t - 4) / 2));
          const r = canvas.getBoundingClientRect(); const rol = Math.min(1, Math.max(0, (90 - r.top) / (r.height * .9)));
          a.camera(misturar(q, { pos: [0, 118, 56], olha: [0, 0, -4] }, suave(rol)));
        };
        a.iniciar(); setPronto(true);
        const io = new IntersectionObserver(([e]) => a.pausar(!e.isIntersecting)); io.observe(canvas);
        limpar = () => { io.disconnect(); a.destruir(); };
      } catch { /* sem WebGL: fica a foto */ }
    };
    const t = setTimeout(ligar, 150);
    return () => { vivo = false; clearTimeout(t); limpar(); };
  }, []);
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-black">
      <img src="/tigre-fc/arena-tigre-fc.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-top opacity-40" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full transition-opacity duration-500" style={{ opacity: pronto ? 1 : 0 }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/10" />
    </div>
  );
}
