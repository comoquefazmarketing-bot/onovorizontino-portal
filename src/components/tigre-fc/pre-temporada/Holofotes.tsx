// Luz de estádio: 4 torres de holofote nos cantos. Cada jogador projeta 4 sombras fracas no gramado,
// em leque e achatadas pela perspectiva da câmera, e ganha um reflexo de luz por cima da carta.
// Só divs com gradiente e transform (funciona na tela e na captura da imagem de compartilhar).

/** Sombras no gramado, na base da carta. `x` é a posição no campo (0–100): quem está de lado tem sombras mais longas para dentro. */
export function SombrasHolofote({ w, x = 50, forca = 1 }: { w: number; x?: number; forca?: number }) {
  const lado = (x - 50) / 50; // -1 esquerda … 1 direita
  // Ângulos na tela (graus, 0 = direita): torres do fundo jogam a sombra para perto da câmera; as de perto, para o fundo.
  const sombras = [
    { ang: 165 + lado * 8, comp: 1.7 - lado * 0.3, op: 0.62 },   // torre do fundo à direita
    { ang: 15 + lado * 8, comp: 1.7 + lado * 0.3, op: 0.62 },    // torre do fundo à esquerda
    { ang: 196 + lado * 5, comp: 1.05, op: 0.4 },                // torre de perto à direita
    { ang: -16 + lado * 5, comp: 1.05, op: 0.4 },                // torre de perto à esquerda
  ];
  return (
    <div aria-hidden style={{ position: 'absolute', left: '50%', bottom: 0, width: 0, height: 0, pointerEvents: 'none', zIndex: -1 }}>
      {/* contato com o chão */}
      <div style={{ position: 'absolute', left: -w * 0.42, top: -w * 0.07, width: w * 0.84, height: w * 0.18, borderRadius: '50%', background: `rgba(0,0,0,${0.75 * forca})`, filter: `blur(${Math.max(2, w * 0.035)}px)` }} />
      {sombras.map((s, i) => (
        <div key={i} style={{
          position: 'absolute', left: 0, top: -w * 0.11, width: w * s.comp, height: w * 0.22,
          transformOrigin: '0 50%', transform: `scaleY(.6) rotate(${s.ang}deg)`,
          borderRadius: '50%', background: `linear-gradient(to right, rgba(0,0,0,${s.op * forca}) 25%, rgba(0,0,0,0) 95%)`,
          filter: `blur(${Math.max(1.5, w * 0.025)}px)`,
        }} />
      ))}
    </div>
  );
}

/** Reflexo dos refletores por cima da carta (faixa de luz diagonal + brilho no topo). Ocupa o pai inteiro. */
export function BrilhoHolofote({ raio = 16 }: { raio?: number }) {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, borderRadius: raio, overflow: 'hidden', pointerEvents: 'none', zIndex: 5 }}>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,250,225,.26) 44%, rgba(255,255,255,0) 58%)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(120% 55% at 50% -10%, rgba(255,248,214,.30), rgba(255,255,255,0) 60%)' }} />
    </div>
  );
}

/** Brilho das 4 torres nos cantos do campo + feixes de luz descendo. Ocupa o pai inteiro, atrás dos jogadores. */
export function TorresHolofote() {
  const torre = (pos: React.CSSProperties) => (
    <div style={{ position: 'absolute', width: '34%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,250,220,.55) 0%, rgba(255,240,190,.18) 30%, rgba(255,240,190,0) 65%)', ...pos }} />
  );
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {torre({ left: '-12%', top: '-10%' })}
      {torre({ right: '-12%', top: '-10%' })}
      {/* feixes */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(155deg, rgba(255,248,214,.16) 0%, rgba(255,248,214,0) 38%), linear-gradient(205deg, rgba(255,248,214,.16) 0%, rgba(255,248,214,0) 38%)' }} />
      {/* luz batendo no gramado do meio */}
      <div style={{ position: 'absolute', left: '10%', right: '10%', top: '38%', height: '50%', background: 'radial-gradient(ellipse at 50% 50%, rgba(255,250,225,.10), rgba(255,250,225,0) 70%)' }} />
    </div>
  );
}
