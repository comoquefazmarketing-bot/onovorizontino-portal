// Projeção do campo 3D "câmera atrás do gol".
// Coordenadas do campo: x 0–100 (esquerda→direita), y 0–100 (ataque no fundo → gol perto da câmera).
// Coordenadas de tela: % do container. O fundo do campo é mais estreito (trapézio) e os cards
// encolhem com a distância, dando a sensação de profundidade.

// Calibrado para a foto da Arena Tigre FC (câmera baixa atrás do gol): o gramado começa
// em ~32% da altura (acima é arquibancada/telão) e o gol fica em ~94%.
export const FUNDO_LARGURA = 0.6;   // largura relativa da linha de fundo (ataque)
export const TOPO_TELA = 32;         // % onde fica a linha mais distante usada pelos cards
export const ALTURA_TELA = 60;       // % de altura ocupada pelos cards até o goleiro
export const ESCALA_LONGE = 0.7;      // escala do card no fundo do campo
export const ESCALA_PERTO = 1.0;     // escala do card perto do gol
const CURVA = 1.0;                   // >1 = mais compressão ao fundo

/** Fator de profundidade 0 (fundo) → 1 (perto), com leve curva para parecer lente real. */
function profundidade(y: number) {
  const t = Math.min(1, Math.max(0, y / 100));
  return Math.pow(t, CURVA);
}

export function larguraNaLinha(y: number) {
  return FUNDO_LARGURA + (1 - FUNDO_LARGURA) * profundidade(y);
}

export function projetar(x: number, y: number) {
  const p = profundidade(y);
  return {
    left: 50 + (x - 50) * larguraNaLinha(y),
    top: TOPO_TELA + p * ALTURA_TELA,
    escala: ESCALA_LONGE + (ESCALA_PERTO - ESCALA_LONGE) * p,
    z: Math.round(p * 100),
  };
}

/** Inverso de projetar: ponto na tela (%) → coordenada do campo, limitada às bordas. */
export function desprojetar(left: number, top: number) {
  const p = Math.min(1, Math.max(0, (top - TOPO_TELA) / ALTURA_TELA));
  const y = Math.pow(p, 1 / CURVA) * 100;
  const x = 50 + (left - 50) / larguraNaLinha(y);
  return { x: Math.min(96, Math.max(4, x)), y: Math.min(97, Math.max(3, y)) };
}

/** Pontos do contorno do campo em % de tela, para desenhar o gramado e as linhas em SVG. */
export function contorno() {
  const a = projetar(0, 0), b = projetar(100, 0), c = projetar(100, 100), d = projetar(0, 100);
  return [a, b, c, d];
}
