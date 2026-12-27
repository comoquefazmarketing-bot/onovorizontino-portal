'use client';
// Topo do Tigre FC: a câmera sai do túnel, os refletores acendem um a um e o drone fica rodando a arena.
// Rolar a página sobe a câmera. Sem WebGL, com "reduzir movimento" ou economia de dados, fica a foto da arena.
import { useEffect, useRef, useState } from 'react';
import { useExposicao } from '@/components/patrocinio/sponsor';

export default function ArenaHero() {
  const ref = useRef<HTMLDivElement>(null);
  const [pronto, setPronto] = useState(false);
  useExposicao(ref, 'arena_3d', pronto); // placas de LED da Bonani: só conta com o 3D aberto
  useEffect(() => {
    const caixa = ref.current; if (!caixa) return;
    const rede = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || rede?.saveData) return;
    let vivo = true, limpar = () => {};
    const ligar = async () => {
      // Canvas novo a cada montagem: um que já perdeu o contexto da placa de vídeo ficaria vazio para sempre
      const canvas = document.createElement('canvas'); canvas.className = 'absolute inset-0 h-full w-full';
      const desistir = () => { setPronto(false); limpar(); limpar = () => {}; canvas.remove(); };
      try {
        const { Arena3D, trilho, misturar, suave } = await import('@/lib/tigre-fc/arena3d');
        if (!vivo) return;
        caixa.appendChild(canvas); const a = new Arena3D(canvas); limpar = () => a.destruir(); a.aoFalhar = desistir;
        // Quem já viu a abertura nesta visita entra direto no voo do drone
        let visto = false; try { visto = sessionStorage.getItem('tfc27:abertura') === '1'; sessionStorage.setItem('tfc27:abertura', '1'); } catch { /* */ }
        const atraso = visto ? 6 : 0;
        const retrato = canvas.clientHeight > canvas.clientWidth;
        a.aoQuadro = (t0) => {
          const t = t0 + atraso;
          const acende = (s: number) => { const k = t - s; return k < 0 ? 0 : k < .22 ? (Math.sin(k * 95) > 0 ? .75 : .1) : 1; };
          a.luzes([acende(1.0), acende(1.35), acende(1.7), acende(2.0)]);
          a.festa(t > 2 ? .35 + .65 * Math.exp(-(t - 2) * .5) : 0);
          // Interna elevada, atrás do gol: gramado inteiro, marquise à esquerda e camarotes à direita. No celular sobe para caber a largura
          const bal = Math.sin((t - 5) * .1);
          const drone = { pos: [bal * (retrato ? 40 : 34), (retrato ? 66 : 35) + Math.sin(t * .17) * 3, (retrato ? 122 : 97) - Math.abs(bal) * 8] as [number, number, number], olha: [-bal * (retrato ? 14 : 4), retrato ? -14 : 0, -6] as [number, number, number] };
          let q = drone;
          if (t < 6) q = misturar(trilho([
            [0, { pos: [0, 1.5, 60], olha: [0, 3, 0] }], [1.6, { pos: [0, 2, 46], olha: [0, 9, -40] }], [3.6, { pos: [0, 10, 44], olha: [0, 14, -80] }], [6, { pos: [0, 35, 95], olha: [0, 1, -14] }],
          ], t), drone, suave((t - 4) / 2));
          const r = canvas.getBoundingClientRect(); const rol = Math.min(1, Math.max(0, (90 - r.top) / (r.height * .9)));
          a.camera(misturar(q, { pos: [0, 118, 56], olha: [0, 0, -4] }, suave(rol)));
        };
        a.desenhar(0); if (a.falhou) return desistir();
        a.iniciar(); setPronto(true);
        const io = new IntersectionObserver((es) => a.pausar(!es[es.length - 1].isIntersecting)); io.observe(canvas);
        limpar = () => { io.disconnect(); a.destruir(); canvas.remove(); };
      } catch { desistir(); /* sem WebGL: fica a foto */ }
    };
    const t = setTimeout(ligar, 150);
    return () => { vivo = false; clearTimeout(t); limpar(); };
  }, []);
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-black">
      <img src="/tigre-fc/arena-tigre-fc.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-top opacity-40" />
      <div ref={ref} className="absolute inset-0 transition-opacity duration-500" style={{ opacity: pronto ? 1 : 0 }} />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/10" />
    </div>
  );
}
