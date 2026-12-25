// Arte de Natal em SVG (sem imagem externa): gorro para avatares e fichas, e a árvore do escritório no modo foto.
// Cores do portal (preto e amarelo) nos detalhes; o vermelho fica só no gorro, que é o símbolo.

let seq = 0;
const novoId = (p: string) => `${p}${(seq = (seq + 1) % 1e6).toString(36)}`;

/** Gorro de Papai Noel com a ponta caída para a direita. viewBox 0 0 100 90: a faixa de pelo fica embaixo (y 58–82). */
export function gorroSvg(id = novoId('gn')): string {
  return `<svg viewBox="0 0 100 90" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" aria-hidden="true" focusable="false" style="overflow:visible;display:block">
<defs>
<linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff4a4f"/><stop offset=".45" stop-color="#d4142b"/><stop offset="1" stop-color="#7c0714"/></linearGradient>
<linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1f1f3"/><stop offset="1" stop-color="#c9c9d0"/></linearGradient>
<radialGradient id="${id}b" cx=".38" cy=".34" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#ececef"/><stop offset="1" stop-color="#bdbdc6"/></radialGradient>
<filter id="${id}s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.2" stdDeviation="1.6" flood-color="#000" flood-opacity=".38"/></filter>
</defs>
<g filter="url(#${id}s)">
<path d="M15 68 C17 43 31 19 56 11 C72 6 87 12 92 27 C94 33 93 39 90 44 C86 35 78 31 70 33 C74 45 78 57 85 68 Z" fill="url(#${id}c)"/>
<path d="M70 33 C78 31 86 35 90 44 C88 38 82 34 75 35 Z" fill="#5e0510" opacity=".55"/>
<path d="M24 62 C25 44 35 26 52 17 C40 28 33 44 31 63 Z" fill="#fff" opacity=".22"/>
<path d="M7 65 C31 57 69 57 94 65 C98 67 99 75 96 81 C72 73 31 73 6 82 C2 79 2 68 7 65 Z" fill="url(#${id}p)"/>
<path d="M8 66.5 C31 58.6 69 58.6 93 66.5" fill="none" stroke="#F5C400" stroke-width="1.6" stroke-linecap="round" opacity=".95"/>
<g fill="#fff" opacity=".9"><circle cx="12" cy="79" r="3.2"/><circle cx="24" cy="76.5" r="3"/><circle cx="37" cy="75" r="3.1"/><circle cx="50" cy="74.6" r="3"/><circle cx="63" cy="75" r="3.1"/><circle cx="76" cy="76" r="3"/><circle cx="88" cy="78" r="3"/></g>
<circle cx="90" cy="47" r="9.5" fill="url(#${id}b)"/>
<g fill="#fff" opacity=".85"><circle cx="84" cy="43" r="2.4"/><circle cx="95" cy="44" r="2.2"/><circle cx="91" cy="54" r="2.3"/><circle cx="84.5" cy="51" r="2"/></g>
</g>
</svg>`;
}

/**
 * Árvore de Natal do escritório (modo foto), em perspectiva para combinar com a imagem isométrica.
 * viewBox 0 0 200 300; a base do tronco fica em (100, 278). As luzes piscam por CSS (respeita "reduzir movimento").
 */
export function arvoreSvg(id = novoId('an')): string {
  const camadas = [
    { y: 238, w: 92, h: 60 }, { y: 206, w: 80, h: 56 }, { y: 176, w: 68, h: 52 },
    { y: 148, w: 56, h: 48 }, { y: 122, w: 44, h: 44 }, { y: 98, w: 32, h: 40 }, { y: 76, w: 20, h: 34 },
  ];
  // cada camada é uma saia de galhos com a borda ondulada, mais clara em cima à esquerda (luz da janela)
  const saia = (cx: number, y: number, w: number, h: number, k: number) => {
    const topo = y - h, n = Math.max(5, Math.round(w / 9));
    let borda = '';
    for (let i = 0; i <= n; i++) {
      const x = cx - w + (2 * w * i) / n; const yy = y + Math.sin((i / n) * Math.PI) * (w * 0.16) + (i % 2 ? 3.5 : 0);
      borda += `${i === 0 ? 'L' : 'L'}${x.toFixed(1)} ${yy.toFixed(1)} `;
    }
    return `<path d="M${cx} ${topo} C${cx - w * 0.35} ${topo + h * 0.45} ${cx - w * 0.7} ${y - h * 0.2} ${cx - w} ${y} ${borda} C${cx + w * 0.7} ${y - h * 0.2} ${cx + w * 0.35} ${topo + h * 0.45} ${cx} ${topo} Z" fill="url(#${id}g${k % 2})"/>
<path d="M${cx} ${topo + 2} C${cx - w * 0.3} ${topo + h * 0.5} ${cx - w * 0.6} ${y - h * 0.15} ${cx - w * 0.86} ${y + 1} C${cx - w * 0.5} ${y + w * 0.08} ${cx - w * 0.2} ${y + w * 0.1} ${cx - w * 0.05} ${y + w * 0.12} Z" fill="#9be38a" opacity=".16"/>
<path d="M${cx + w * 0.15} ${y + w * 0.12} C${cx + w * 0.45} ${y + w * 0.1} ${cx + w * 0.75} ${y + w * 0.05} ${cx + w} ${y} C${cx + w * 0.7} ${y - h * 0.15} ${cx + w * 0.45} ${topo + h * 0.55} ${cx + w * 0.1} ${topo + h * 0.3} Z" fill="#021a0d" opacity=".32"/>`;
  };
  let galhos = '';
  camadas.forEach((c, k) => { galhos += saia(100, c.y, c.w, c.h, k); });

  // festão dourado em espiral e as bolas (amarelo do portal, preto brilhante, vermelho e branco)
  let festao = '';
  camadas.forEach((c, k) => {
    if (k === camadas.length - 1) return;
    const w = c.w * 0.86, y = c.y - c.h * 0.28;
    festao += `<path d="M${100 - w} ${y - 6} Q100 ${y + w * 0.28} ${100 + w} ${y - 10}" fill="none" stroke="url(#${id}o)" stroke-width="2.6" stroke-linecap="round" opacity=".95"/>`;
  });
  const bolas: [number, number, number, string][] = [
    [62, 228, 6, 'o'], [100, 238, 6.5, 'v'], [138, 226, 6, 'p'], [78, 246, 5, 'p'], [124, 248, 5, 'o'],
    [72, 196, 5.5, 'v'], [116, 202, 5.8, 'o'], [92, 210, 4.6, 'b'], [140, 192, 4.8, 'b'],
    [80, 168, 5, 'o'], [120, 170, 5, 'p'], [100, 180, 4.4, 'v'], [64, 176, 4.2, 'b'],
    [88, 142, 4.6, 'p'], [114, 146, 4.6, 'v'], [72, 150, 3.8, 'o'], [128, 140, 3.8, 'o'],
    [96, 118, 4, 'o'], [110, 122, 3.6, 'b'], [84, 124, 3.6, 'v'], [102, 96, 3.4, 'v'], [92, 100, 3, 'o'],
  ];
  const corBola: Record<string, string> = { o: `url(#${id}bo)`, v: `url(#${id}bv)`, p: `url(#${id}bp)`, b: `url(#${id}bb)` };
  const enfeites = bolas.map(([x, y, r, c]) => `<line x1="${x}" y1="${y - r - 3}" x2="${x}" y2="${y - r}" stroke="#d4a900" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="${r}" fill="${corBola[c]}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.38}" r="${r * 0.28}" fill="#fff" opacity=".75"/>`).join('');

  // pisca-pisca: três grupos que acendem em tempos diferentes
  const luzes: [number, number][] = [];
  camadas.forEach((c) => { const n = Math.round(c.w / 10); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; luzes.push([100 - c.w * 0.8 + t * c.w * 1.6, c.y - c.h * 0.12 + Math.sin(t * Math.PI) * c.w * 0.1 - (i % 2) * 5]); } });
  const grupoLuz = (g: number) => luzes.filter((_, i) => i % 3 === g).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="url(#${id}l)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5" fill="#fffbe6"/>`).join('');

  // estrela com brilho
  const estrela = (() => { const pts: string[] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 6.5 : 15; pts.push(`${(100 + Math.cos(a) * r).toFixed(1)},${(36 + Math.sin(a) * r).toFixed(1)}`); } return pts.join(' '); })();

  // presentes na base, embrulhados nas cores do clube
  const presente = (x: number, y: number, w: number, h: number, cor: string, fita: string) => `
<g><path d="M${x} ${y} l${w} 0 l0 ${-h} l${-w} 0 Z" fill="${cor}"/><path d="M${x + w} ${y} l${w * 0.45} ${-w * 0.22} l0 ${-h} l${-w * 0.45} ${w * 0.22} Z" fill="${cor}" opacity=".72" style="mix-blend-mode:multiply"/>
<path d="M${x} ${y - h} l${w} 0 l${w * 0.45} ${-w * 0.22} l${-w} 0 Z" fill="${cor}" opacity=".9"/>
<rect x="${x + w * 0.42}" y="${y - h}" width="${w * 0.16}" height="${h}" fill="${fita}"/><path d="M${x + w * 0.5} ${y - h} l${w * 0.45 * 0.5} ${-w * 0.11}" stroke="${fita}" stroke-width="${w * 0.14}"/>
<path d="M${x + w * 0.62} ${y - h - w * 0.06} c-6 -8 -12 -2 -6 2 c-6 -6 -10 2 -2 2 Z" fill="${fita}"/></g>`;

  return `<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" aria-hidden="true" focusable="false" style="overflow:visible;display:block">
<defs>
<linearGradient id="${id}g0" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#2f8a4a"/><stop offset=".55" stop-color="#145c30"/><stop offset="1" stop-color="#073a1d"/></linearGradient>
<linearGradient id="${id}g1" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#287d42"/><stop offset=".55" stop-color="#11532b"/><stop offset="1" stop-color="#06341a"/></linearGradient>
<linearGradient id="${id}o" x1="0" x2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".5" stop-color="#F5C400"/><stop offset="1" stop-color="#a87f00"/></linearGradient>
<radialGradient id="${id}bo" cx=".35" cy=".3"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#F5C400"/><stop offset="1" stop-color="#8a6700"/></radialGradient>
<radialGradient id="${id}bv" cx=".35" cy=".3"><stop offset="0" stop-color="#ff8a8a"/><stop offset=".5" stop-color="#d4142b"/><stop offset="1" stop-color="#5e0510"/></radialGradient>
<radialGradient id="${id}bp" cx=".35" cy=".3"><stop offset="0" stop-color="#6b6b72"/><stop offset=".45" stop-color="#18181b"/><stop offset="1" stop-color="#000"/></radialGradient>
<radialGradient id="${id}bb" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#e9e9ee"/><stop offset="1" stop-color="#a1a1aa"/></radialGradient>
<radialGradient id="${id}l"><stop offset="0" stop-color="#fff6c8" stop-opacity="1"/><stop offset=".35" stop-color="#ffd84d" stop-opacity=".85"/><stop offset="1" stop-color="#ffb800" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}h"><stop offset="0" stop-color="#fff8d6" stop-opacity=".95"/><stop offset=".3" stop-color="#F5C400" stop-opacity=".55"/><stop offset="1" stop-color="#F5C400" stop-opacity="0"/></radialGradient>
<radialGradient id="${id}sb"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}t" x1="0" x2="1"><stop offset="0" stop-color="#7a5232"/><stop offset="1" stop-color="#3f2814"/></linearGradient>
<linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".5" stop-color="#F5C400"/><stop offset="1" stop-color="#b38900"/></linearGradient>
</defs>
<style>
.${id}a{animation:${id}pisca 1.8s ease-in-out infinite}.${id}b{animation:${id}pisca 1.8s ease-in-out .6s infinite}.${id}c{animation:${id}pisca 1.8s ease-in-out 1.2s infinite}
.${id}halo{animation:${id}brilho 3.2s ease-in-out infinite;transform-origin:100px 36px}
@keyframes ${id}pisca{0%,100%{opacity:1}50%{opacity:.25}}@keyframes ${id}brilho{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}
@media (prefers-reduced-motion: reduce){.${id}a,.${id}b,.${id}c,.${id}halo{animation:none}}
</style>
<ellipse cx="78" cy="284" rx="96" ry="20" fill="url(#${id}sb)"/>
<ellipse cx="100" cy="280" rx="70" ry="15" fill="#0b0b0c"/>
<ellipse cx="100" cy="278" rx="70" ry="15" fill="none" stroke="#F5C400" stroke-width="2.2"/>
<path d="M92 262 L92 281 Q100 284 108 281 L108 262 Z" fill="url(#${id}t)"/>
${galhos}
${festao}
${enfeites}
<g class="${id}a">${grupoLuz(0)}</g><g class="${id}b">${grupoLuz(1)}</g><g class="${id}c">${grupoLuz(2)}</g>
<circle class="${id}halo" cx="100" cy="36" r="34" fill="url(#${id}h)"/>
<polygon points="${estrela}" fill="url(#${id}e)" stroke="#8a6700" stroke-width=".8" stroke-linejoin="round"/>
${presente(44, 290, 26, 20, '#F5C400', '#0b0b0c')}${presente(70, 296, 20, 15, '#0b0b0c', '#F5C400')}${presente(118, 293, 24, 22, '#d4142b', '#F5C400')}${presente(144, 286, 18, 13, '#f4f4f5', '#d4142b')}
</svg>`;
}
