// Arena Tigre FC em 3D (three.js). Carregado só quando a tela precisa (import dinâmico).
// Planta do Jorjão (Estádio Dr. Jorge Ismael de Biasi) em metros: setor coberto a oeste (x < 0) com marquise no terço central e um
// prédio em cada ponta; Geral em "U" a leste e atrás dos gols, com fundos que afinam para oeste e três camarotes sobre a laje.
// Vidro no lugar do alambrado, LED da Trident e quatro mastros. Poucas chamadas de desenho: a torcida inteira é UM InstancedMesh
// animado na placa de vídeo; nada usa luz em tempo real.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type JogadorArena = { nome: string; posicao: string; foto?: string; x: number; y: number; capitao?: boolean };
export type Quadro = { pos: [number, number, number]; olha: [number, number, number] };

const MW = 34, ML = 52.5; // meio-campo: metade da largura e do comprimento
export const noCampo = (x: number, y: number) => new THREE.Vector3((x - 50) * 0.62, 0, (y - 50) * 0.92);
export const suave = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
export const saida = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** Contorno do estádio: `s` (0–1) dá a volta no campo, `d` é a distância da primeira fileira. Os lados retos ocupam sempre o
 *  mesmo trecho de `s`, em qualquer fileira, para dar para cortar a arquibancada em setores. */
const RETA_X = 26, RETA_Z = 46, CURVA = 39, VOLTA = 4 * RETA_X + 4 * RETA_Z + 4 * CURVA;
function anel(d: number, s: number): [number, number] {
  const a = RETA_X, b = RETA_Z, r = 14 + d, w = a + r, l = b + r, g = Math.PI / 2 / CURVA;
  let t = (((s % 1) + 1) % 1) * VOLTA;
  const seg: [number, (u: number) => [number, number]][] = [
    [2 * b, (u) => [w, -b + u]], [CURVA, (u) => [a + r * Math.cos(u * g), b + r * Math.sin(u * g)]],
    [2 * a, (u) => [a - u, l]], [CURVA, (u) => [-a - r * Math.sin(u * g), b + r * Math.cos(u * g)]],
    [2 * b, (u) => [-w, b - u]], [CURVA, (u) => [-a - r * Math.cos(u * g), -b - r * Math.sin(u * g)]],
    [2 * a, (u) => [-a + u, -l]], [CURVA, (u) => [a + r * Math.sin(u * g), -b - r * Math.cos(u * g)]],
  ];
  for (const [c, f] of seg) { if (t <= c) return f(t); t -= c; }
  return [w, -b];
}

// ----- Geral em "U": fundo norte, canto, leste, canto, fundo sul. `u` em metros ao longo da primeira fileira, `d` a distância dela.
const FUNDO = 64, LESTE = 2 * RETA_Z, U1 = FUNDO, U2 = U1 + CURVA, U3 = U2 + LESTE, U4 = U3 + CURVA, LU = U4 + FUNDO;
function pontoU(d: number, u: number): [number, number] {
  const r = 14 + d, g = Math.PI / 2 / CURVA;
  if (u <= U1) return [RETA_X - (U1 - u), -(RETA_Z + r)];
  if (u <= U2) { const a = (u - U1) * g; return [RETA_X + r * Math.sin(a), -RETA_Z - r * Math.cos(a)]; }
  if (u <= U3) return [RETA_X + r, u - U2 - RETA_Z];
  if (u <= U4) { const a = (u - U3) * g; return [RETA_X + r * Math.cos(a), RETA_Z + r * Math.sin(a)]; }
  return [RETA_X - (u - U4), RETA_Z + r];
}
const D0 = 1.4, FILA = .82, SOBE = .36, FILAS_U = 22, FILAS_O = 16, SOBE_O = .43, Y_U = 1, Y_O = 1.7, OESTE = 50, X_O = -41.4;
/** Fileiras em cada ponto do "U": 22 na Geral e nos cantos; atrás dos gols vão sumindo até 8, na ponta oeste. */
const filasEm = (u: number) => { const f = Math.min(1, Math.min(u, LU - u) / FUNDO); return 8 + (FILAS_U - 8) * f; };
// Blocos de cor da arquibancada real: pontas pretas, fundos amarelos, cantos pretos e a Geral em amarelo, preto e amarelo
const BLOCOS: [number, boolean][] = [[18, false], [U1, true], [U2, false], [U2 + 31, true], [U2 + 61, false], [U3, true], [U4, false], [LU - 18, true], [LU, false]];
const amareloEm = (u: number) => BLOCOS.find(([f]) => u <= f)![1];
const ESCADAS_U = [18, 41, U1, U1 + 19.5, U2, U2 + 15.5, U2 + 31, U2 + 46, U2 + 61, U2 + 76.5, U3, U3 + 19.5, U4, LU - 41, LU - 18], ESCADAS_O = [-34, -17, 0, 17, 34];
const naEscada = (l: number[], v: number) => l.some((e) => Math.abs(e - v) < .75);

type Q = [number, number, number][];
/** Junta quadriláteros numa malha só, com uma cor por quadrilátero. */
function malha(quads: [Q, number][]) {
  const p: number[] = [], c: number[] = [], k = new THREE.Color();
  for (const [[a, b, e, d], cor] of quads) { p.push(...a, ...b, ...e, ...a, ...e, ...d); k.setHex(cor); for (let i = 0; i < 6; i++) c.push(k.r, k.g, k.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}
/** Degraus de concreto pintados, com escadas claras entre os blocos. */
function degraus() {
  const q: [Q, number][] = [], degrau = (P: (d: number, y: number, i: 0 | 1) => [number, number, number], r: number, y0: number, sobe: number, cor: number, espelho: number) => {
    const d = D0 + r * FILA, y = y0 + r * sobe;
    q.push([[P(d, y - sobe, 0), P(d, y, 0), P(d, y, 1), P(d, y - sobe, 1)], espelho], [[P(d, y, 0), P(d + FILA, y, 0), P(d + FILA, y, 1), P(d, y, 1)], cor]);
  };
  const us = [...new Set([...Array.from({ length: Math.ceil(LU / 2) + 1 }, (_, i) => Math.min(LU, i * 2)), ...ESCADAS_U.flatMap((e) => [e - .75, e + .75]), ...BLOCOS.map(([f]) => f)])].sort((a, b) => a - b);
  for (let i = 0; i < us.length - 1; i++) {
    const a = us[i], b = us[i + 1], m = (a + b) / 2, esc = naEscada(ESCADAS_U, m), am = amareloEm(m), n = Math.round(filasEm(m));
    for (let r = 0; r < n; r++) degrau((d, y, k) => { const [x, z] = pontoU(d, k ? b : a); return [x, y, z]; }, r, Y_U, SOBE, esc ? (r % 2 ? 0x9a9689 : 0x7d796d) : am ? 0xb98a10 : 0x24262c, esc ? 0x55524a : am ? 0x6e5208 : 0x121318);
  }
  for (let z = -OESTE; z < OESTE; z += 1) {
    const m = z + .5, esc = naEscada(ESCADAS_O, m), centro = Math.abs(m) < 26, faixaCor = Math.floor((m + 26) / 6.5) % 2;
    for (let r = 0; r < FILAS_O; r++) degrau((d, y, k) => [X_O + D0 - d, y, z + k], r, Y_O, SOBE_O, esc ? 0x8c887c : centro && r > 5 ? (faixaCor ? 0xc99710 : 0xa9a79f) : 0x1d1f25, 0x0f1014);
  }
  return malha(q);
}
/** Muro de fundo amarelo com pilares pretos, passarela no alto e laterais de concreto. */
function muros() {
  const q: [Q, number][] = [], n = 150, P = (dd: number, y: number, u: number): [number, number, number] => { const [x, z] = pontoU(dd, u); return [x, y, z]; };
  for (let i = 0; i < n; i++) {
    const a = (i / n) * LU, b = ((i + 1) / n) * LU, da = D0 + filasEm(a) * FILA, db = D0 + filasEm(b) * FILA, ya = Y_U + (filasEm(a) - 1) * SOBE, yb = Y_U + (filasEm(b) - 1) * SOBE, pilar = i % 5 === 0;
    q.push([[P(da - FILA, ya, a), P(da + 2, ya, a), P(db + 2, yb, b), P(db - FILA, yb, b)], 0x34363d], [[P(da + 2, 0, a), P(da + 2, ya + 1.5, a), P(db + 2, yb + 1.5, b), P(db + 2, 0, b)], pilar ? 0x141519 : 0xa67c0c],
      [[P(da + 1.97, ya + 1.25, a), P(da + 1.97, ya + 1.6, a), P(db + 1.97, yb + 1.6, b), P(db + 1.97, yb + 1.25, b)], 0xf5c400]);
  }
  for (const u of [0, LU]) { const d = D0 + 8 * FILA, y = Y_U + 7 * SOBE; q.push([[P(D0, 0, u), P(D0, Y_U, u), P(d, y, u), P(d, 0, u)], 0x4a4538], [[P(d, 0, u), P(d, y, u), P(d + 2, y + 1.5, u), P(d + 2, 0, u)], 0x4a4538]); }
  const xo = X_O - FILAS_O * FILA, yo = Y_O + (FILAS_O - 1) * SOBE_O;
  for (const z of [-OESTE, OESTE]) q.push([[[X_O, 0, z], [X_O, Y_O, z], [xo, yo, z], [xo, 0, z]], 0xa67c0c]);
  q.push([[[xo + FILA, yo, -OESTE], [xo - 5, yo, -OESTE], [xo - 5, yo, OESTE], [xo + FILA, yo, OESTE]], 0x34363d], [[[X_O, 0, -OESTE], [X_O, Y_O, -OESTE], [X_O, Y_O, OESTE], [X_O, 0, OESTE]], 0x17181d]);
  return malha(q);
}

function faixa(d0: number, y0: number, d1: number, y1: number, cor: number, n = 96) {
  const  p: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let i = 0; i <= n; i++) {
    const [x0, z0] = anel(d0, i / n), [x1, z1] = anel(d1, i / n);
    p.push(x0, y0, z0, x1, y1, z1); uv.push(i / n, 0, i / n, 1);
    if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide }));
}

const tela = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
function textura(c: HTMLCanvasElement) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

/** Gramado oficial 105 x 68 m com corte em xadrez, linhas de 12 cm e as poças de luz dos quatro mastros. */
function gramado() {
  const E = 16, LW = MW * 2 + 8.6, LH = ML * 2 + 11.6, W = Math.round(LW * E), H = Math.round(LH * E), [c, g] = tela(W, H);
  g.translate(W / 2, H / 2); g.scale(E, E);
  const cx = 68 / 12, cz = 105 / 20;
  // Corte cruzado: a faixa horizontal soma com a vertical. Sem faixa = claro, uma faixa = médio, cruzamento = bem escuro
  const TONS = ['#4dbb2a', '#2f9120', '#125a10'];
  for (let i = -8; i < 8; i++) for (let j = -12; j < 12; j++) { g.fillStyle = TONS[(i & 1) + (j & 1)]; g.fillRect(i * cx, j * cz, cx + .02, cz + .02); }
  // Textura da grama, mais fina no sentido do corte
  for (let i = 0; i < 26000; i++) { g.fillStyle = Math.random() > .5 ? 'rgba(210,255,150,.05)' : 'rgba(0,20,0,.08)'; g.fillRect((Math.random() - .5) * LW, (Math.random() - .5) * LH, .07, .34); }
  const poca = (x: number, z: number, r: number, cor: string, fim: string, modo: GlobalCompositeOperation) => { const l = g.createRadialGradient(x, z, 0, x, z, r); l.addColorStop(0, cor); l.addColorStop(1, fim); g.globalCompositeOperation = modo; g.fillStyle = l; g.fillRect(-LW / 2, -LH / 2, LW, LH); };
  for (const [x, z] of [[-15, -27], [15, -27], [-15, 27], [15, 27]]) poca(x, z, 34, 'rgba(235,255,170,.34)', 'rgba(235,255,170,0)', 'soft-light');
  poca(0, 0, 78, 'rgba(255,255,255,0)', 'rgba(0,8,14,.62)', 'source-over');
  poca(-40, -60, 52, 'rgba(150,60,255,.24)', 'rgba(150,60,255,0)', 'screen'); poca(40, 60, 52, 'rgba(150,60,255,.2)', 'rgba(150,60,255,0)', 'screen');
  poca(40, -60, 52, 'rgba(40,255,140,.13)', 'rgba(40,255,140,0)', 'screen'); poca(-40, 60, 52, 'rgba(40,255,140,.13)', 'rgba(40,255,140,0)', 'screen');
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff'; g.lineWidth = .17;
  g.strokeRect(-MW, -ML, MW * 2, ML * 2); g.beginPath(); g.moveTo(-MW, 0); g.lineTo(MW, 0); g.stroke();
  g.beginPath(); g.arc(0, 0, 9.15, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, .3, 0, 7); g.fill();
  const abre = Math.acos(5.5 / 9.15);
  for (const l of [-1, 1]) {
    g.save(); g.scale(1, l); g.strokeRect(-20.16, ML - 16.5, 40.32, 16.5); g.strokeRect(-9.16, ML - 5.5, 18.32, 5.5);
    g.beginPath(); g.arc(0, ML - 11, 9.15, -Math.PI / 2 - abre, -Math.PI / 2 + abre); g.stroke(); g.beginPath(); g.arc(0, ML - 11, .22, 0, 7); g.fill();
    for (const x of [-1, 1]) { g.beginPath(); g.arc(x * MW, ML, 1, x > 0 ? Math.PI : -Math.PI / 2, x > 0 ? Math.PI * 1.5 : 0); g.stroke(); } g.restore();
  }
  const t = textura(c); t.anisotropy = 16;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(LW, LH), new THREE.MeshBasicMaterial({ map: t })); m.rotation.x = -Math.PI / 2; m.position.y = .02; return m;
}

type UniTorcida = { t: { value: number }; luz: { value: number }; esc: { value: number }; festa: { value: number } };
/** Um torcedor de ~1,75 m, sem quinas: tronco, cabeça, cabelo e braços. `parte`: 0 tronco, 1 cabeça, 2 cabelo, 3 braço. */
const LUGARES = 14000;
function corpoTorcedor() {
  // aPartId: 0 tronco, 1 rosto, 2 cabelo/boné, 3 braço esquerdo, 4 braço direito, 5 pernas
  const parte = (g: THREE.BufferGeometry, id: number) => { g.deleteAttribute('uv'); g.setAttribute('aPartId', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(id), 1)); return g; };
  const tronco = new THREE.LatheGeometry([[.135, .78], [.15, 1.0], [.215, 1.3], [.06, 1.46]].map(([x, y]) => new THREE.Vector2(x, y)), 5); tronco.scale(1, 1, .6);
  const cabeca = new THREE.SphereGeometry(.105, 5, 3); cabeca.scale(1, 1.2, 1.05); cabeca.translate(0, 1.6, 0);
  const cabelo = new THREE.SphereGeometry(.118, 5, 2, 0, Math.PI * 2, 0, Math.PI * .5); cabelo.scale(1, 1.2, 1.08); cabelo.translate(0, 1.62, -.01);
  const membro = (x: number, y: number, h: number, cima: number, baixo: number) => { const g = new THREE.CylinderGeometry(cima, baixo, h, 3, 1, true); g.translate(x, y + h / 2, 0); return g; };
  return mergeGeometries([parte(tronco, 0), parte(cabeca, 1), parte(cabelo, 2), parte(membro(-.21, 1.3, .62, .034, .052), 3), parte(membro(.21, 1.3, .62, .034, .052), 4), parte(membro(-.085, 0, .84, .08, .055), 5), parte(membro(.085, 0, .84, .08, .055), 5)]);
}

/** Torcida em escala humana (InstancedMesh, um lugar a cada ~55 cm) e flashes das câmeras, com os mesmos controles de luz e festa. */
function torcida(leve: boolean, uniforms: UniTorcida) {
  const lugar: number[] = [], cor: number[] = [], fase: number[] = [], volta: number[] = [], fPos: number[] = [], fFase: number[] = [];
  const passo = .43, total = LU + OESTE * 2 + 40;
  const C = [[1, .7, .02], [1, .78, .1], [.9, .6, 0], [.035, .035, .042], [.07, .07, .085], [.85, .84, .8]];
  const senta = (x: number, y: number, z: number, giro: number, v: number, amarelo: number) => {
    const k = Math.random(), c = C[k < amarelo ? Math.floor(Math.random() * 3) : k < .95 ? 3 + Math.floor(Math.random() * 2) : 5], b = .8 + Math.random() * .3;
    lugar.push(x, y, z, giro + (Math.random() - .5) * .6); cor.push(c[0] * b, c[1] * b, c[2] * b); fase.push(Math.random()); volta.push(v / total);
    if (Math.random() < .045) { fPos.push(x * .992, y + 1.75, z * .992); fFase.push(Math.random()); }
  };
  for (let r = 0; r < FILAS_U; r++) {
    const d = D0 + (r + .55) * FILA, y = Y_U + r * SOBE; let u = Math.random() * passo;
    while (u < LU) {
      const curva = (u > U1 && u < U2) || (u > U3 && u < U4), du = passo * (.82 + Math.random() * .36) * (curva ? CURVA / ((Math.PI / 2) * (14 + d)) : 1); u += du;
      if (u >= LU || r > filasEm(u) - 1.6 || naEscada(ESCADAS_U, u) || Math.random() < .02) continue;
      const [x, z] = pontoU(d + (Math.random() - .5) * .2, u); senta(x, y, z, Math.atan2(-x, -z * .5), u, amareloEm(u) ? .66 : .42);
    }
  }
  for (let r = 0; r < FILAS_O; r++) for (let z = -OESTE + .5; z < OESTE - .4; z += passo * (.82 + Math.random() * .36)) {
    if (naEscada(ESCADAS_O, z) || Math.random() < .02) continue;
    senta(X_O - (r + .55) * FILA, Y_O + r * SOBE_O, z, Math.PI / 2, LU + 20 + OESTE - z, .5);
  }
  // Todos os lugares do Jorjão num InstancedMesh só; ordem sorteada para aparelho fraco desenhar uma parte sem abrir buraco
  const ordem = fase.map((_, i) => i); for (let i = ordem.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
  const n = Math.min(LUGARES, ordem.length), g = corpoTorcedor(), o = new THREE.Object3D();
  const pega = (v: number[], k: number) => { const f = new Float32Array(n * k); for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) f[i * k + c] = v[ordem[i] * k + c]; return new THREE.InstancedBufferAttribute(f, k); };
  g.setAttribute('cor', pega(cor, 3)); g.setAttribute('fase', pega(fase, 1)); g.setAttribute('volta', pega(volta, 1));
  const m = new THREE.MeshBasicMaterial({ fog: false });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec3 cor; attribute float fase, volta, aPartId; uniform float t, festa; varying vec3 vTom;`).replace('#include <begin_vertex>', `
      vec3 transformed = position; vec3 nv = normal; float ola = smoothstep(.93, 1., cos((volta - t*.06)*6.2831));
      float anima = clamp(festa*(.3+fract(fase*37.3)*.8) + ola, 0., 1.);
      if (aPartId > 2.5 && aPartId < 4.5) { // braços: giram no ombro, do lado do corpo até o alto, ou batem palma na frente
        float l = aPartId < 3.5 ? -1. : 1.; vec3 ombro = vec3(l*.21, 1.3, 0.); vec3 q = transformed - ombro;
        float k = smoothstep(.35, .75, anima); vec3 d = mix(vec3(l*.18,-1.,.08), vec3(l*(.28+.2*sin(t*(3.+fase*2.)+fase*20.)),1.,.1), k) + vec3(0.,0.,1.)*sin(k*3.1416);
        float palma = step(.62, fract(fase*61.7))*(1.-ola); d = mix(d, vec3(-l*(.02+.32*abs(sin(t*(5.+fase*2.)+fase*30.))), .3, .9), palma);
        d = normalize(d); vec3 dz = normalize(cross(vec3(1.,0.,0.), d)); vec3 dx = cross(d, dz);
        transformed = ombro + dx*q.x + d*q.y + dz*q.z; nv = dx*nv.x + d*nv.y + dz*nv.z; }
      if (aPartId < 4.5) { // da cintura para cima balança; as pernas ficam firmes no degrau
        float alto = max(position.y - .78, 0.); transformed.x += sin(t*(.9+fase*.8)+fase*6.28)*.07*alto; transformed.z += cos(t*(.7+fase)+fase*9.)*.05*alto;
        transformed.y += (.5+.5*sin(t*(4.+fase*1.6)+fase*6.28))*.045*anima*step(.01, alto) + ola*.06*step(.01, alto); }
      vec4 noMundo = instanceMatrix*vec4(transformed, 1.); vec3 n = normalize(mat3(instanceMatrix)*nv);
      float sombra = (.34 + .42*max(n.y,0.) + .34*max(dot(n, normalize(vec3(-noMundo.x, 26., -noMundo.z))),0.))*mix(.45, 1., smoothstep(.5,1.25,position.y));
      vec3 pele = mix(vec3(.2,.1,.06), vec3(.72,.48,.34), fract(fase*53.1)); vec3 cabelo = fract(fase*29.3) > .8 ? cor : mix(vec3(.02,.015,.012), vec3(.16,.09,.04), fract(fase*71.7));
      vec3 calca = mix(vec3(.02,.025,.045), vec3(.09,.1,.14), fract(fase*41.3));
      vTom = aPartId < .5 ? cor*.86 : aPartId < 1.5 ? pele : aPartId < 2.5 ? cabelo : aPartId < 4.5 ? mix(cor, pele, step(1.5, position.y)) : calca;
      vTom *= sombra*(.82+.26*(.5+.5*sin(volta*50. - t*.9)))*(1.+ola*.5);
      vTom *= 1. + .08*vec3(.45,-.35,1.)*smoothstep(20.,70.,-noMundo.x*sign(noMundo.z)) + .06*vec3(-.4,.7,.1)*smoothstep(20.,70.,noMundo.x*sign(noMundo.z)); // tons roxo e verde dos mastros`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n uniform float luz; varying vec3 vTom;').replace('#include <color_fragment>', 'diffuseColor.rgb = vTom*(.05+luz*.95);');
  };
  const gente = new THREE.InstancedMesh(g, m, n); gente.frustumCulled = false;
  for (let i = 0; i < n; i++) { const k = ordem[i] * 4, e = 1.03 * (.92 + Math.random() * .12); o.position.set(lugar[k], lugar[k + 1], lugar[k + 2]); o.rotation.y = lugar[k + 3]; o.scale.set(e * (.95 + Math.random() * .2), e, e); o.updateMatrix(); gente.setMatrixAt(i, o.matrix); }
  if (leve) gente.count = Math.round(n * .6);
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3)); fg.setAttribute('fase', new THREE.Float32BufferAttribute(fFase, 1));
  const flashes = new THREE.Points(fg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: `attribute float fase; uniform float t, esc, festa, luz; varying float va; varying vec3 vc;
      void main(){ float ciclo = t*(.2+fase*.16) + fase*91.7; float k = fract(ciclo); float sorte = fract(sin(floor(ciclo)*12.99+fase*78.2)*43758.5);
        va = step(sorte, .4+festa*.6)*smoothstep(0.,.008,k)*(1.-smoothstep(.012,.075,k))*(.25+.75*luz); vc = fract(fase*37.7) > .62 ? vec3(1.,.8,.36) : vec3(.92,.96,1.);
        vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; gl_PointSize = va > .01 ? clamp((2.+fract(fase*13.1)*2.4)*esc/-mv.z, 6., 80.) : 0.; }`,
    fragmentShader: `varying float va; varying vec3 vc; void main(){ vec2 q = gl_PointCoord-.5; float d = length(q); float raio = max(0., 1.-abs(q.x)*24.)*max(0.,1.-abs(q.y)*2.2) + max(0.,1.-abs(q.y)*24.)*max(0.,1.-abs(q.x)*2.2);
        float a = (smoothstep(.5,0.,d)*.35 + smoothstep(.12,.02,d) + raio*.45)*va; if (a < .01) discard; gl_FragColor = vec4(mix(vc, vec3(1.), smoothstep(.12,.0,d)), min(a,1.)); }`,
  })); flashes.frustumCulled = false;
  return { gente, flashes };
}

// ---------------------------------------------------------------------------------------------------------------
// NOVO JORJÃO
const liso = (cor: number, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color: cor, ...extra });
function caixa(w: number, h: number, p: number, x: number, y: number, z: number, m: THREE.Material | THREE.Material[]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), m); q.position.set(x, y, z); return q; }

/** Fachada de vidro acesa: módulos com gente dentro, montantes escuros e friso amarelo. */
function vidraca(modulos: number, andares: number, neon: string) {
  const M = 128, A = 128, [c, g] = tela(modulos * M, andares * A);
  for (let a = 0; a < andares; a++) for (let i = 0; i < modulos; i++) {
    const x = i * M, y = a * A, l = g.createLinearGradient(0, y, 0, y + A), quente = (i + a) % 3 !== 1;
    l.addColorStop(0, quente ? '#ffe3a0' : '#cdeaff'); l.addColorStop(.55, quente ? '#a8741c' : '#3c6d92'); l.addColorStop(1, '#141009'); g.fillStyle = l; g.fillRect(x, y, M, A);
    for (let k = 0; k < 4; k++) { const px = x + 20 + k * 28 + ((i * 7 + k * 5) % 9), h = 44 + ((i * 13 + k * 11) % 14); g.fillStyle = 'rgba(8,8,10,.88)'; g.beginPath(); g.arc(px, y + A - h - 7, 7.5, 0, 7); g.fill(); g.beginPath(); g.roundRect(px - 11, y + A - h, 22, h, 9); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x + 14, y); g.lineTo(x + 44, y); g.lineTo(x + 8, y + A); g.lineTo(x, y + A); g.lineTo(x, y + 40); g.fill();
    g.strokeStyle = '#0c0d10'; g.lineWidth = 9; g.strokeRect(x, y, M, A);
  }
  for (let a = 0; a < andares; a++) { g.fillStyle = neon; g.fillRect(0, a * A + A - 9, c.width, 6); }
  return textura(c);
}

function letreiro(txt: string, w: number, h: number, cor: string, fundo = '#0a0b0e') {
  const H = 96, W = Math.min(4096, Math.round((H * w) / h)), [c, g] = tela(W, H); g.fillStyle = fundo; g.fillRect(0, 0, W, H);
  let s = 66; do { g.font = `italic 900 ${s}px Inter, Arial, sans-serif`; s -= 3; } while (g.measureText(txt).width > W * .92 && s > 14);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = cor; g.shadowBlur = 16; g.fillStyle = cor; g.fillText(txt, W / 2, H / 2 + 4);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textura(c) }));
}

/** Faixa luminosa dos prédios: "EM FRENTE, TIGRE VALENTE" entre dois escudos. */
function comEscudo(c: HTMLCanvasElement, t: THREE.Texture, onde: [number, number, number][]) {
  carregarImg('/img/escudo-furia-novorizontino.webp').then((i) => { if (!i) return; const g = c.getContext('2d')!; g.shadowBlur = 0; for (const [x, y, h] of onde) { const w = (h * i.width) / i.height; g.drawImage(i, x - w / 2, y - h / 2, w, h); } t.needsUpdate = true; });
  return t;
}
function letreiroTigre() {
  const [c, g] = tela(1536, 254), l = g.createLinearGradient(0, 0, 0, 254); l.addColorStop(0, '#ffe04a'); l.addColorStop(.5, '#ffd21f'); l.addColorStop(1, '#f0b400'); g.fillStyle = l; g.fillRect(0, 0, 1536, 254);
  g.fillStyle = '#0a0a0a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 104px Inter, Arial, sans-serif'; g.fillText('EM FRENTE,', 768, 72, 1080); g.fillText('TIGRE VALENTE', 768, 186, 1080);
  return comEscudo(c, textura(c), [[128, 127, 200], [1408, 127, 200]]);
}
/** Dois andares de janelas acesas na parede amarela. */
function janelas() {
  const [c, g] = tela(1024, 408); g.fillStyle = '#b98a06'; g.fillRect(0, 0, 1024, 408);
  for (let a = 0; a < 2; a++) { const y = 14 + a * 204; g.fillStyle = '#121317'; g.fillRect(0, y, 1024, 172);
    for (let i = 0; i < 7; i++) { const x = 14 + i * 144, l = g.createLinearGradient(0, y, 0, y + 172), aceso = (i * 5 + a * 3) % 4 !== 0; l.addColorStop(0, aceso ? '#ffe9b0' : '#2c3a48'); l.addColorStop(1, aceso ? '#8a5c14' : '#11161c'); g.fillStyle = l; g.fillRect(x, y + 14, 132, 144);
      if (aceso) for (let k = 0; k < 3; k++) { const px = x + 28 + k * 38, h = 62 + ((i * 7 + k * 13) % 20); g.fillStyle = 'rgba(8,8,10,.9)'; g.beginPath(); g.arc(px, y + 158 - h, 11, 0, 7); g.fill(); g.beginPath(); g.roundRect(px - 16, y + 170 - h, 32, h - 12, 12); g.fill(); } } }
  return textura(c);
}
/** Interior dos camarotes laterais: cinco ambientes quentes com convidados na sacada. */
function sacadas() {
  const [c, g] = tela(1650, 250);
  for (let i = 0; i < 5; i++) { const x = i * 330, l = g.createLinearGradient(0, 0, 0, 250); l.addColorStop(0, '#fff0c4'); l.addColorStop(.35, '#e0a84a'); l.addColorStop(1, '#4a3010'); g.fillStyle = l; g.fillRect(x, 0, 330, 250);
    g.fillStyle = '#fffbe8'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + 40 + k * 62, 16, 13, 5, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(60,36,10,.55)'; g.fillRect(x + 120, 60, 100, 60); g.fillStyle = i % 2 ? '#f5c400' : '#111'; g.fillRect(x + 126, 66, 88, 48);
    for (let k = 0; k < 9; k++) { const px = x + 26 + k * 35 + ((i * 11 + k * 7) % 12), h = 118 + ((i * 17 + k * 23) % 26); g.fillStyle = '#3a2418'; g.beginPath(); g.arc(px, 250 - h, 11, 0, 7); g.fill(); g.fillStyle = ['#15151a', '#f0bd14', '#15151a', '#e9e4d8'][(i + k * 3) % 4]; g.beginPath(); g.roundRect(px - 16, 262 - h, 32, h, 12); g.fill(); } }
  return textura(c);
}
/** Frente do camarote central: preto, raios dourados e o escudo do clube. */
function painelFuria() {
  const [c, g] = tela(896, 512); g.fillStyle = '#08080a'; g.fillRect(0, 0, 896, 512);
  g.fillStyle = 'rgba(245,196,0,.2)'; for (let i = 0; i < 16; i += 2) { const a = (i / 16) * Math.PI * 2, b = a + .2; g.beginPath(); g.moveTo(448, 215); g.lineTo(448 + Math.cos(a) * 700, 215 + Math.sin(a) * 700); g.lineTo(448 + Math.cos(b) * 700, 215 + Math.sin(b) * 700); g.fill(); }
  const r = g.createRadialGradient(448, 215, 20, 448, 215, 300); r.addColorStop(0, 'rgba(255,210,31,.5)'); r.addColorStop(1, 'rgba(255,210,31,0)'); g.fillStyle = r; g.fillRect(0, 0, 896, 512);
  g.fillStyle = '#ffd21f'; g.fillRect(0, 418, 896, 94); g.fillStyle = '#0a0a0a'; g.font = 'italic 900 66px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FURIA NOVORIZONTINO', 448, 468, 850);
  return comEscudo(c, textura(c), [[448, 212, 370]]);
}
/** Novo Horizonte ao fundo, vista pelos cantos abertos: árvores, casas e janelas acesas. */
function cidade() {
  const [c, g] = tela(2048, 128); g.clearRect(0, 0, 2048, 128); const r = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < 120; i++) { const x = i * 17, h = 24 + r(i) * 44; g.fillStyle = '#0b0e14'; if (r(i + 9) > .5) { g.beginPath(); g.arc(x, 128 - h * .6, h * .5, 0, 7); g.fill(); g.fillRect(x - h * .5, 128 - h * .6, h, h); } else g.fillRect(x, 128 - h, 26, h);
    if (r(i + 9) <= .5) for (let k = 0; k < 5; k++) if (r(i * 7 + k) > .55) { g.fillStyle = r(i + k * 3) > .3 ? '#d99a3c' : '#9fc4e8'; g.fillRect(x + 4 + (k % 3) * 7, 134 - h + Math.floor(k / 3) * 11, 3, 4); } }
  const t = textura(c); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(205, 205, 26, 64, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false })); m.position.y = 12.5; return m;
}
/** Cabeça do refletor: grade de lâmpadas virada para o gramado. */
function refletores() {
  const [c, g] = tela(256, 192); g.fillStyle = '#1b1d22'; g.fillRect(0, 0, 256, 192); for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { const r = g.createRadialGradient(22 + x * 42, 24 + y * 48, 2, 22 + x * 42, 24 + y * 48, 19); r.addColorStop(0, '#ffffff'); r.addColorStop(.6, '#fff1c0'); r.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = r; g.fillRect(x * 42, y * 48, 44, 48); }
  return textura(c);
}

/** Fachada externa: painéis amarelos entre pilares pretos, escudo no centro e o nome do estádio. */
function fachada() {
  const [c, g] = tela(2048, 256); g.fillStyle = '#d9a514'; g.fillRect(0, 0, 2048, 256); g.fillStyle = '#15161a';
  for (let i = 0; i <= 24; i++) g.fillRect(i * 85 - 5, 0, 10, 256); for (const y of [0, 84, 168, 246]) g.fillRect(0, y, 2048, 10);
  g.fillRect(890, 10, 268, 150); g.fillStyle = '#ffd21f'; g.fillRect(560, 172, 928, 70); g.fillStyle = '#0a0a0a'; g.font = '900 46px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ESTÁDIO DR. JORGE ISMAEL DE BIASI', 1024, 209, 900);
  return comEscudo(c, textura(c), [[1024, 86, 132]]);
}
/** Copas de árvore em volta do estádio, como na rua da fachada. */
function arvores() {
  const n = 90, m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), liso(0xffffff), n), o = new THREE.Object3D(), k = new THREE.Color();
  for (let i = 0; i < n; i++) { const oeste = i < 50, a = Math.random() * 6.28, r = 3.5 + Math.random() * 3.5; o.position.set(oeste ? -84 - Math.random() * 34 : Math.cos(a) * (118 + Math.random() * 30), r * .8, oeste ? (Math.random() - .5) * 190 : Math.sin(a) * (128 + Math.random() * 30)); o.scale.set(r, r * .85, r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, k.setRGB(.004 + Math.random() * .004, .009 + Math.random() * .01, .006)); }
  m.frustumCulled = false; return m;
}

function novoJorjao() {
  const g = new THREE.Group(), escuro = liso(0x15161b), medio = liso(0x23252c), ouro = liso(0xf5c400), o = new THREE.Object3D();
  // 1. Setor coberto: cabines envidraçadas de ponta a ponta, fachada amarela e marquise metálica de ponta a ponta, apoiada nos dois prédios amarelos
  const fundo = X_O - FILAS_O * FILA, piso = Y_O + (FILAS_O - 1) * SOBE_O; // ~ -54,5 e 8,2
  const cabines = new THREE.Mesh(new THREE.PlaneGeometry(OESTE * 2, 3), new THREE.MeshBasicMaterial({ map: vidraca(34, 1, '#f5c400') })); cabines.rotation.y = Math.PI / 2; cabines.position.set(fundo - 1.6, piso + 1.9, 0);
  const rua = new THREE.Mesh(new THREE.PlaneGeometry(OESTE * 2, 12.4), new THREE.MeshBasicMaterial({ map: fachada() })); rua.rotation.y = -Math.PI / 2; rua.position.set(fundo - 7.05, 6.2, 0);
  g.add(cabines, rua, caixa(5.3, 12.3, OESTE * 2, fundo - 4.35, 6.15, 0, escuro), caixa(6.6, .3, OESTE * 2 + 1, fundo - 3.9, 12.45, 0, liso(0x8f949c)), caixa(.16, .3, OESTE * 2, fundo - .6, 12.4, 0, ouro));
  const Z = 54, teto = new THREE.Group(); teto.position.set(fundo - 7, 17.2, 0); teto.rotation.z = .07;
  const [rc, rg] = tela(64, 512); rg.fillStyle = '#a4aab3'; rg.fillRect(0, 0, 64, 512); for (let y = 0; y < 512; y += 8) { rg.fillStyle = '#7d838d'; rg.fillRect(0, y, 64, 3); }
  const ondulada = textura(rc); ondulada.wrapS = ondulada.wrapT = THREE.RepeatWrapping; ondulada.repeat.set(2.5, 1);
  const telha = new THREE.MeshBasicMaterial({ map: ondulada }), sombra = liso(0x2b2e36);
  teto.add(caixa(19.5, .35, Z * 2, 9.75, 0, 0, [sombra, sombra, telha, sombra, sombra, sombra]), caixa(.4, 1.5, Z * 2, 19.5, -.35, 0, escuro), caixa(.2, .16, Z * 2, 19.7, -1.12, 0, ouro));
  for (const x of [6, 13]) teto.add(caixa(.3, .1, Z * 2 - 3, x, -.95, 0, liso(0xfff0c0)));
  const nome = letreiro('ESTÁDIO DR. JORGE ISMAEL DE BIASI', 40, 1.35, '#ffd21f'); nome.rotation.y = Math.PI / 2; nome.position.set(19.76, -.33, 0); teto.add(nome);
  const nT = 21, trelica = new THREE.InstancedMesh(new THREE.BoxGeometry(19, .55, .25), medio, nT), colunas = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, 5.4, .5), medio, nT * 2);
  for (let i = 0; i < nT; i++) { const z = -Z + .6 + (i * (Z * 2 - 1.2)) / (nT - 1); o.position.set(9.6, -.5, z); o.updateMatrix(); trelica.setMatrixAt(i, o.matrix); for (const k of [0, 1]) { o.position.set(fundo - (k ? 6.6 : .4), 14.6, z); o.updateMatrix(); colunas.setMatrixAt(i * 2 + k, o.matrix); } }
  teto.add(trelica); g.add(teto, colunas, arvores());
  // 2. Prédios das pontas, mais altos que o setor coberto e levemente virados para o campo
  const frente = letreiroTigre();
  for (const l of [-1, 1]) {
    const b = new THREE.Group(); b.position.set(-54, 0, l * 60.5); b.rotation.y = Math.PI / 2 + l * .3;
    b.add(caixa(18, 16, 11, 0, 8, 0, liso(0xb98a06)), caixa(18.8, .4, 11.8, 0, 16.2, 0, escuro), caixa(18.3, .7, 11.3, 0, 3.4, 0, escuro), caixa(18.4, 3.6, 11.4, 0, 14, 0, escuro));
    for (const x of [-9.05, 9.05]) for (const z of [-5.5, 0, 5.5]) b.add(caixa(.4, 16, .5, x, 8, z, escuro));
    const v = new THREE.Mesh(new THREE.PlaneGeometry(16.6, 6.6), new THREE.MeshBasicMaterial({ map: janelas() })); v.position.set(0, 7.6, 5.62); b.add(v);
    const n = new THREE.Mesh(new THREE.PlaneGeometry(18, 3), new THREE.MeshBasicMaterial({ map: frente, fog: false })); n.position.set(0, 14, 5.8); b.add(n, caixa(18.4, .12, .12, 0, 15.7, 5.85, liso(0xfff3b0)), caixa(18.4, .12, .12, 0, 12.35, 5.85, liso(0xfff3b0)));
    g.add(b);
  }
  // 3. Geral: laje sobre pilares com o corredor aceso embaixo e três camarotes em cima (a laje fica 3 m acima da última fileira)
  const geral = new THREE.Group(); geral.position.set(-2.6, -7.6, 0); g.add(geral);
  const nP = 14, pilares = new THREE.InstancedMesh(new THREE.BoxGeometry(.9, 19, .9), liso(0x6b6455), nP);
  for (let i = 0; i < nP; i++) { o.rotation.set(0, 0, 0); o.position.set(63.2, 9.5, -45 + (i * 90) / (nP - 1)); o.updateMatrix(); pilares.setMatrixAt(i, o.matrix); }
  const corredor = new THREE.Mesh(new THREE.PlaneGeometry(92, 3.4), new THREE.MeshBasicMaterial({ map: vidraca(28, 1, '#f5c400') })); corredor.rotation.y = -Math.PI / 2; corredor.position.set(69, 17.6, 0); corredor.material.color.setScalar(.55);
  geral.add(pilares, corredor, caixa(15, .9, 94, 69, 19.6, 0, liso(0x5d574b)), caixa(.12, .22, 94, 61.4, 19.3, 0, ouro));
  const interior = sacadas();
  for (const l of [-1, 1]) {
    const c = new THREE.Group(); c.position.set(68, 20, l * 27.5);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(33, 5), new THREE.MeshBasicMaterial({ map: interior })); f.rotation.y = -Math.PI / 2; f.position.set(-4.4, 2.6, 0);
    const vidro = new THREE.Mesh(new THREE.PlaneGeometry(33.6, 1.5), liso(0xbfe6ff, { transparent: true, opacity: .28, depthWrite: false })); vidro.rotation.y = -Math.PI / 2; vidro.position.set(-6.1, .85, 0);
    c.add(caixa(9, 5.6, 34.4, .2, 2.8, 0, liso(0x7c7566)), f, vidro, caixa(.1, .1, 33.6, -6.1, 1.62, 0, liso(0xe8f7ff)), caixa(1.8, .3, 34.4, -5.3, .05, 0, liso(0x6b6455)));
    // Montantes de concreto e brise ripado em balanço
    for (let i = 0; i <= 5; i++) c.add(caixa(1.4, 5.4, .55, -4.9, 2.7, -16.8 + i * 6.72, liso(0x8a8272)));
    for (let i = 0; i < 6; i++) c.add(caixa(.35, .16, 34.8, -4.6 - i * .62, 5.75 - i * .07, 0, medio)); c.add(caixa(.12, .12, 33, -4.7, 5.2, 0, liso(0xffe2a0)));
    geral.add(c);
  }
  // Camarote central preto, suspenso à frente da laje, com o escudo do clube
  const pal = new THREE.Group(); pal.position.set(64, 20, 0);
  const preto = liso(0x0b0b0d), painel = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({ map: painelFuria(), fog: false })); painel.rotation.y = -Math.PI / 2; painel.position.set(-5.05, 3.4, 0);
  pal.add(caixa(10, 8.4, 14.6, 0, 3.4, 0, preto), painel, caixa(12.5, .35, 16, -.8, 8, 0, preto), caixa(.16, .16, 16, -7, 7.8, 0, ouro), caixa(.16, .16, 14.8, -5.1, -.75, 0, ouro));
  for (const z of [-7.35, 7.35]) pal.add(caixa(.16, 8.4, .16, -5.1, 3.4, z, ouro)); for (const z of [-6, 0, 6]) { const m = caixa(6.5, .3, .3, -2.6, -2, z, medio); m.rotation.z = -.42; pal.add(m); }
  geral.add(pal);
  for (const i of [pilares, trelica, colunas]) i.frustumCulled = false;
  return g;
}

/** Vidro no lugar do alambrado: painéis quase invisíveis, montantes finos e corrimão claro. */
function barreiraVidro() {
  const g = new THREE.Group(), [c, x] = tela(64, 64); x.fillStyle = 'rgba(170,225,255,.13)'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.moveTo(20, 0); x.lineTo(36, 0); x.lineTo(16, 64); x.lineTo(0, 64); x.fill(); x.fillStyle = 'rgba(225,245,255,.7)'; x.fillRect(0, 0, 2, 64);
  const t = textura(c); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 130; const p = faixa(.7, .1, .7, 2.1, 0xffffff);
  p.material = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }); p.renderOrder = 3; g.add(p, faixa(.7, 2.1, .7, 2.17, 0xd8f3ff)); return g;
}

/** Poeira e torrões que sobem quando a carta bate no gramado. Um Points só, animado na placa de vídeo. */
const POR_IMPACTO = 60, IMPACTOS = 12;
function poeira() {
  const n = POR_IMPACTO * IMPACTOS, g = new THREE.BufferGeometry();
  const nova = (k: number) => new THREE.BufferAttribute(new Float32Array(n * k), k);
  g.setAttribute('position', nova(3)); g.setAttribute('vel', nova(3)); g.setAttribute('dado', nova(4)); // dado: nascimento, vida, tamanho, tipo (0 poeira, 1 torrão)
  const d = g.attributes.dado as THREE.BufferAttribute; for (let i = 0; i < n; i++) d.setXYZW(i, -99, 1, 0, 0);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, esc: { value: 600 }, luz: { value: 1 } },
    vertexShader: `attribute vec3 vel; attribute vec4 dado; uniform float t, esc; varying float va; varying float tipo; varying float semente;
      void main(){ float k = t - dado.x; float u = k / dado.y; tipo = dado.w; semente = fract(dado.z*7.13);
        if (u < 0. || u > 1.) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; va = 0.; return; }
        float ar = tipo > .5 ? k : (1. - exp(-3.2*k))/3.2; vec3 p = position + vel*ar; p.y += tipo > .5 ? -13.*k*k : .9*k; p.y = max(p.y, .06);
        va = tipo > .5 ? 1. - smoothstep(.7,1.,u) : smoothstep(0.,.06,u)*pow(1.-u,1.4)*.72;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((tipo > .5 ? dado.z : dado.z*(.55+2.1*sqrt(u)))*esc/-mv.z, 0., 420.); }`,
    fragmentShader: `uniform float luz; varying float va; varying float tipo; varying float semente;
      void main(){ vec2 q = gl_PointCoord - .5; float d = length(q);
        if (tipo > .5) { if (max(abs(q.x),abs(q.y)) > .42) discard; gl_FragColor = vec4(mix(vec3(.16,.30,.08), vec3(.30,.20,.10), step(.5,semente))*(.3+.7*luz), va); }
        else { float a = smoothstep(.5,.04,d)*va; if (a < .01) discard; gl_FragColor = vec4(mix(vec3(.66,.57,.40), vec3(.86,.80,.62), semente)*(.25+.75*luz), a); }
        #include <colorspace_fragment>
      }`,
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 5; return p;
}

function brilho() {
  const [c, g] = tela(128, 128); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,252,235,1)'); r.addColorStop(.18, 'rgba(255,245,205,.75)'); r.addColorStop(.5, 'rgba(255,230,150,.16)'); r.addColorStop(1, 'rgba(255,230,150,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return textura(c);
}

function carregarImg(src: string) {
  return new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
}

async function cartaJogador(j: JogadorArena) {
  const W = 360, H = 500; const [c, g] = tela(W, H);
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const o = g.createLinearGradient(0, 0, W, H); o.addColorStop(0, '#fff6c8'); o.addColorStop(.4, '#f5c400'); o.addColorStop(.7, '#8a6500'); o.addColorStop(1, '#fff1a8');
  g.fillStyle = o; rr(0, 0, W, H, 34); g.fill();
  g.save(); rr(9, 9, W - 18, H - 18, 27); g.clip();
  const f = g.createRadialGradient(W / 2, H * .3, 10, W / 2, H * .35, H * .7); f.addColorStop(0, '#fff3bd'); f.addColorStop(.55, '#f0bd14'); f.addColorStop(1, '#9a7000');
  g.fillStyle = f; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 6; for (let i = -H; i < W; i += 26) { g.beginPath(); g.moveTo(i, H); g.lineTo(i + H, 0); g.stroke(); }
  // Recorte transparente em cores naturais; sem recorte, a foto original
  const img = j.foto ? (j.foto.startsWith('/tigre-fc/atletas/') && await carregarImg(j.foto.replace('/tigre-fc/atletas/', '/tigre-fc/atletas-recorte/'))) || await carregarImg(j.foto) : null;
  if (img) { const e = Math.max(W / img.width, (H * .86) / img.height); g.drawImage(img, (W - img.width * e) / 2, 16, img.width * e, img.height * e); }
  else { g.fillStyle = 'rgba(0,0,0,.72)'; g.font = 'italic 900 150px Inter, Arial'; g.textAlign = 'center'; g.fillText(j.nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase(), W / 2, H * .52); }
  const s = g.createLinearGradient(0, H * .52, 0, H * .82); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.95)'); g.fillStyle = s; g.fillRect(0, H * .5, W, H * .5);
  g.fillStyle = '#0a0a0a'; g.textAlign = 'left'; g.font = '900 38px Inter, Arial'; g.fillText(j.posicao, 26, 56);
  g.textAlign = 'center'; g.fillStyle = '#fff'; let tam = 54; const nome = j.nome.toUpperCase();
  do { g.font = `italic 900 ${tam}px Inter, Arial`; tam -= 3; } while (g.measureText(nome).width > W - 44 && tam > 20);
  g.fillText(nome, W / 2, H - 44);
  if (j.capitao) { g.fillStyle = '#0a0a0a'; g.beginPath(); g.arc(W - 54, 54, 28, 0, 7); g.fill(); g.fillStyle = '#ffd21f'; g.font = '900 36px Inter, Arial'; g.fillText('C', W - 54, 67); }
  g.restore(); return textura(c);
}

export class Arena3D {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(52, 1, .5, 520); render: THREE.WebGLRenderer;
  private uni: UniTorcida = { t: { value: 0 }, luz: { value: 0 }, esc: { value: 600 }, festa: { value: .35 } }; private campo: THREE.Mesh; private arq: THREE.Mesh; private estrutura: THREE.Mesh[] = [];
  private torres: { luz: THREE.Sprite; feixe: THREE.Mesh; v: number }[] = []; private led: THREE.Texture; private telao: { c: HTMLCanvasElement; g: CanvasRenderingContext2D; t: THREE.Texture; chave: string };
  private tigre: HTMLImageElement | null = null; private papel?: THREE.Points; private cartas: { m: THREE.Mesh; onda: THREE.Mesh; em: number; base: THREE.Vector3; bateu: boolean }[] = [];
  private po = poeira(); private vez = 0; private tremor = 0;
  /** Chamado no quadro exato em que a carta toca o gramado. */
  aoImpacto: (i: number) => void = () => {};
  private anterior = 0; private lentos = 0; private medidos = 0; private quadros = 0; private raf = 0; private vivo = true; private ativo = true; private tam = [0, 0]; private dpr: number;
  /** A placa de vídeo desistiu (memória, driver): quem usa troca a cena pela foto. */
  aoFalhar: () => void = () => {}; falhou = false; private povo: THREE.InstancedMesh;
  private falhar = () => { if (this.falhou || !this.vivo) return; this.falhou = true; cancelAnimationFrame(this.raf); this.aoFalhar(); };
  aoQuadro: (t: number, dt: number) => void = () => {};
  tempo = 0;
  /** Quem usa a cena pode desenhar por conta própria (pós-processamento). */
  pintar: (() => void) | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    const leve = (navigator.hardwareConcurrency ?? 4) <= 4;
    this.dpr = Math.min(window.devicePixelRatio || 1, leve ? 1.25 : 1.5);
    this.render = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    canvas.addEventListener('webglcontextlost', this.falhar);
    this.render.debug.onShaderError = () => { this.falhar(); };
    this.cena.background = new THREE.Color(0x04060a); this.cena.fog = new THREE.Fog(0x04060a, 190, 420);
    this.campo = gramado(); this.cena.add(this.campo);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), new THREE.MeshBasicMaterial({ color: 0x0c0d0f })); chao.rotation.x = -Math.PI / 2; chao.position.y = -.08; this.cena.add(chao); this.estrutura.push(chao);
    this.arq = degraus(); const povo = torcida(leve || window.matchMedia('(pointer: coarse)').matches, this.uni); this.povo = povo.gente; this.cena.add(this.arq, muros(), povo.gente, povo.flashes);
    // Pista de terra entre o vidro e a arquibancada
    const pista = faixa(-4.5, -.02, 1.6, -.02, 0x3a2015); this.estrutura.push(pista); this.cena.add(pista);
    const mureta = faixa(1.38, 0, 1.38, 1, 0x222329); this.estrutura.push(mureta); this.cena.add(mureta, cidade());
    this.cena.add(novoJorjao(), barreiraVidro(), this.po);
    // Placas de LED em volta do campo
    const [lc, lg] = tela(3072, 64); lg.fillStyle = '#0a0a0a'; lg.fillRect(0, 0, 3072, 64); lg.font = 'italic 900 46px Inter, Arial'; lg.textBaseline = 'middle';
    // Bonani (patrocinadora do portal) em painel sim, painel não, intercalada com a Trident, o clube e o jogo
    ([['BONANI PIZZAS & ESFIHAS', '#c8140c', '#ffe14a'], ['TRIDENT', '#0b4fd6', '#ffffff'], ['BONANI PIZZAS & ESFIHAS', '#c8140c', '#ffe14a'], ['FURIA NOVORIZONTINO', '#0a0a0a', '#ffd21f'], ['BONANI PIZZAS & ESFIHAS', '#c8140c', '#ffe14a'], ['TIGRE FC', '#f5c400', '#0a0a0a']] as const).forEach(([x, f, cor], i) => { lg.fillStyle = f; lg.fillRect(i * 512, 0, 512, 64); lg.fillStyle = cor; lg.textAlign = 'center'; lg.fillText(x, i * 512 + 256, 35, 480); });
    this.led = textura(lc); this.led.wrapS = THREE.RepeatWrapping; this.led.repeat.x = 5;
    const placa = faixa(-1.6, .1, -1.6, 1.15, 0xffffff); (placa.material as THREE.MeshBasicMaterial).map = this.led; this.cena.add(placa, faixa(-1.5, .1, -1.5, 1.15, 0x15161b)); // verso escuro: por trás não se lê o letreiro ao contrário
    // Refletores
    const tex = brilho(), lampadas = refletores();
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const p = new THREE.Vector3(x < 0 ? -66 : 64, 38, z * (x < 0 ? 72 : 80)), tom = x * z > 0 ? 0xdcc4ff : 0xc8ffdb;
      const poste = new THREE.Mesh(new THREE.CylinderGeometry(.3, .6, 38, 6), new THREE.MeshBasicMaterial({ color: 0x25272d })); poste.position.set(p.x, 19, p.z); this.cena.add(poste);
      const cabeca = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshBasicMaterial({ map: lampadas, side: THREE.DoubleSide, fog: false })); cabeca.position.copy(p); cabeca.lookAt(0, 0, 0); this.cena.add(cabeca);
      const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: tom, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); luz.position.copy(p); luz.scale.setScalar(20); this.cena.add(luz);
      const g = new THREE.ConeGeometry(16, 100, 28, 6, true); g.translate(0, -50, 0); g.rotateX(-Math.PI / 2);
      const n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const d = Math.min(1, Math.max(0, Math.abs(g.attributes.position.getZ(i)) / 100)); const k = Math.pow(1 - d, 1.7) * .085; col.set([k, k * .93, k * .7], i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const feixe = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: tom, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.FrontSide, fog: false })); // só a face de fora: dentro do feixe não vira névoa
      feixe.position.copy(p); this.cena.add(feixe); this.torres.push({ luz, feixe, v: 0 });
    }
    // Telão atrás do gol do fundo
    const [tc, tg] = tela(768, 432); this.telao = { c: tc, g: tg, t: textura(tc), chave: '' };
    const quadro = new THREE.Mesh(new THREE.BoxGeometry(25.4, 14.6, 1.2), new THREE.MeshBasicMaterial({ color: 0x1b1d22 })); quadro.position.set(0, 18.6, -84); this.cena.add(quadro);
    const vis = new THREE.Mesh(new THREE.PlaneGeometry(24, 13.5), new THREE.MeshBasicMaterial({ map: this.telao.t, fog: false })); vis.position.set(0, 18.6, -83.3); this.cena.add(vis);
    for (const x of [-8, 8]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.9, 12, .9), new THREE.MeshBasicMaterial({ color: 0x1b1d22 })); p.position.set(x, 6, -84.2); this.cena.add(p); }
    this.mostrarTelao('ARENA TIGRE FC'); carregarImg('/tigre-fc/arena-tigre-fc.webp').then((i) => { this.tigre = i; this.telao.chave = ''; this.mostrarTelao('ARENA TIGRE FC'); });
    // Traves
    for (const s of [-1, 1]) {
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff }); const b = (w: number, h: number, x: number, y: number, z: number, p = .22) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), m); q.position.set(x, y, z); this.cena.add(q); };
      b(.22, 3, -4.6, 1.5, s * ML); b(.22, 3, 4.6, 1.5, s * ML); b(9.4, .22, 0, 3, s * ML);
      const pts: number[] = []; for (let i = 0; i <= 18; i++) { const x = -4.6 + i * .511; pts.push(x, 3, s * ML, x, 0, s * (ML + 2.6)); } for (let i = 1; i < 8; i++) { const k = i / 8; pts.push(-4.6, 3 - 3 * k, s * (ML + 2.6 * k), 4.6, 3 - 3 * k, s * (ML + 2.6 * k)); }
      const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); this.cena.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35 })));
    }
    this.luzes([0, 0, 0, 0]);
  }

  /** Intensidade de cada torre (0–1); gramado e torcida acompanham a soma. */
  luzes(v: number[]) {
    let soma = 0;
    this.torres.forEach((t, i) => { t.v = v[i] ?? 0; soma += t.v; t.luz.material.opacity = t.v; (t.feixe.material as THREE.MeshBasicMaterial).opacity = t.v * .42; t.feixe.visible = t.v > .01; });
    const l = soma / this.torres.length; (this.campo.material as THREE.MeshBasicMaterial).color.setScalar(.06 + l * .94);
    this.uni.luz.value = l; (this.arq.material as THREE.MeshBasicMaterial).color.setScalar(.05 + l * .6); (this.po.material as THREE.ShaderMaterial).uniforms.luz.value = l;
  }
  festa(v: number) { this.uni.festa.value = v; }

  mostrarTelao(titulo: string, sub = '') {
    const { c, g, t } = this.telao; const chave = titulo + sub; if (chave === this.telao.chave) return; this.telao.chave = chave;
    const f = g.createRadialGradient(384, 160, 20, 384, 200, 460); f.addColorStop(0, '#3a2c00'); f.addColorStop(1, '#050505'); g.fillStyle = f; g.fillRect(0, 0, c.width, c.height);
    if (this.tigre && !sub) { const k = this.tigre.width / 559; g.globalCompositeOperation = 'lighten'; g.drawImage(this.tigre, 236 * k, 33 * k, 88 * k, 76 * k, 224, 14, 320, 276); g.globalCompositeOperation = 'source-over'; }
    g.textAlign = 'center'; g.fillStyle = '#ffd21f'; let s = sub ? 150 : 74;
    do { g.font = `italic 900 ${s}px Inter, Arial`; s -= 4; } while (g.measureText(titulo).width > 700 && s > 24);
    g.fillText(titulo, 384, sub ? 235 : 368); if (sub) { g.fillStyle = '#fff'; g.font = '900 46px Inter, Arial'; g.fillText(sub, 384, 320); }
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < c.height; y += 5) g.fillRect(0, y, c.width, 2);
    t.needsUpdate = true;
  }

  async porJogadores(js: JogadorArena[]) {
    const tx = await Promise.all(js.map(cartaJogador)); if (!this.vivo) return;
    js.forEach((j, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 8.33), new THREE.MeshBasicMaterial({ map: tx[i], transparent: true, alphaTest: .4, side: THREE.DoubleSide, fog: false })); m.geometry.translate(0, 4.2, 0);
      const base = noCampo(j.x, j.y); m.position.copy(base); m.visible = false; this.cena.add(m);
      const onda = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); onda.rotation.x = -Math.PI / 2; onda.position.set(base.x, .12, base.z); this.cena.add(onda);
      this.cartas.push({ m, onda, em: Infinity, base, bateu: false });
    });
  }
  entrar(i: number, em = this.tempo) { if (this.cartas[i] && this.cartas[i].em === Infinity) this.cartas[i].em = em; }

  /** Levanta a nuvem de poeira em volta da carta e treme a câmera. */
  private bater(b: THREE.Vector3) {
    const g = this.po.geometry, pos = g.attributes.position as THREE.BufferAttribute, vel = g.attributes.vel as THREE.BufferAttribute, d = g.attributes.dado as THREE.BufferAttribute;
    const z = (this.vez++ % IMPACTOS) * POR_IMPACTO;
    for (let i = 0; i < POR_IMPACTO; i++) {
      const a = (i / POR_IMPACTO) * Math.PI * 2 * 3 + Math.random() * .5, torrao = i % 3 === 0, r = 2 + Math.random() * 1.6, f = torrao ? 3 + Math.random() * 7 : 9 + Math.random() * 12;
      pos.setXYZ(z + i, b.x + Math.cos(a) * r, .2, b.z + Math.sin(a) * r * .7);
      vel.setXYZ(z + i, Math.cos(a) * f, torrao ? 8 + Math.random() * 9 : 1.5 + Math.random() * 11, Math.sin(a) * f * .8);
      d.setXYZW(z + i, this.tempo, torrao ? .8 + Math.random() * .4 : .9 + Math.random() * .8, torrao ? .22 + Math.random() * .28 : 1.7 + Math.random() * 2.1, torrao ? 1 : 0);
    }
    pos.needsUpdate = vel.needsUpdate = d.needsUpdate = true; this.tremor = Math.min(1.4, this.tremor + .9);
  }

  chuva() {
    if (this.papel) return; const n = 700, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p.set([(Math.random() - .5) * 90, 6 + Math.random() * 55, (Math.random() - .5) * 120], i * 3); const k = i % 3; c.set(k === 0 ? [1, .8, .1] : k === 1 ? [1, 1, 1] : [.16, .16, .16], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    this.papel = new THREE.Points(g, new THREE.PointsMaterial({ size: .42, vertexColors: true })); this.cena.add(this.papel);
  }

  camera(q: Quadro) { this.cam.position.set(...q.pos); this.cam.lookAt(...q.olha); }

  private medir() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || (w === this.tam[0] && h === this.tam[1])) return;
    this.tam = [w, h]; this.render.setPixelRatio(this.dpr); this.render.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 62 : 48; this.cam.updateProjectionMatrix();
    const esc = (h * this.dpr) / (2 * Math.tan((this.cam.fov * Math.PI) / 360));
    this.uni.esc.value = esc; (this.po.material as THREE.ShaderMaterial).uniforms.esc.value = esc;
  }

  desenhar(dt: number) {
    this.tempo += dt; this.medir(); const t = this.tempo;
    this.uni.t.value = t; this.led.offset.x = t * .035;
    (this.po.material as THREE.ShaderMaterial).uniforms.t.value = t;
    this.aoQuadro(t, dt);
    if (this.tremor > .01) { const f = this.tremor * .42; this.cam.position.x += Math.sin(t * 71) * f; this.cam.position.y += Math.sin(t * 93 + 1) * f * .8; this.cam.rotation.z += Math.sin(t * 58) * f * .022; this.tremor *= Math.exp(-dt * 7.5); }
    this.torres.forEach((o, i) => o.feixe.lookAt(Math.sin(t * .42 + i * 1.7) * 20, 0, Math.cos(t * .34 + i * 2.1) * 30));
    for (const c of this.cartas) {
      const k = t - c.em; if (k < 0 || c.em === Infinity) continue;
      if (k >= .42 && !c.bateu) { c.bateu = true; this.bater(c.base); this.aoImpacto(this.cartas.indexOf(c)); }
      c.m.visible = true; const q = Math.min(1, k / .42); const y = k < .42 ? 26 * (1 - q * q) : Math.abs(Math.sin((k - .42) * 9)) * 1.5 * Math.exp(-(k - .42) * 5.5);
      // amassa ao bater e volta
      const am = k > .42 ? Math.exp(-(k - .42) * 13) * .2 : 0; c.m.scale.set(1 + am, 1 - am * 1.25, 1);
      c.m.position.y = y; c.m.rotation.y = Math.atan2(this.cam.position.x - c.base.x, this.cam.position.z - c.base.z) + (1 - q) * Math.PI * 2;
      const o = k - .42; const mat = c.onda.material as THREE.MeshBasicMaterial; if (o > 0 && o < .9) { c.onda.scale.setScalar(2 + saida(o / .9) * 13); mat.opacity = 1 - o / .9; } else mat.opacity = 0;
    }
    if (this.papel) { const p = this.papel.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * (5 + (i % 7)); if (y < 0) y = 55; p.setXYZ(i, p.getX(i) + Math.sin(t * 2 + i) * dt * 2.4, y, p.getZ(i)); } p.needsUpdate = true; }
    if (this.pintar) this.pintar(); else this.render.render(this.cena, this.cam);
  }

  iniciar() {
    const passo = (ms: number) => {
      if (!this.vivo || this.falhou) return; this.raf = requestAnimationFrame(passo);
      if (!this.ativo || document.hidden) { this.anterior = 0; return; }
      const bruto = this.anterior ? (ms - this.anterior) / 1000 : 1 / 60; this.anterior = ms;
      // Aparelho lento: baixa a resolução e depois a torcida. Abaixo de ~11 fps a decisão sai em 12 quadros, não em 45
      if (++this.quadros > 5) {
        const janela = bruto > .09 ? 12 : 45; this.medidos++; if (bruto > .031) this.lentos++;
        if (this.medidos >= janela) {
          if (this.lentos > this.medidos * .55) { if (this.dpr > .55) { this.dpr = Math.max(.55, this.dpr * (janela === 12 ? .6 : .75)); this.tam = [0, 0]; } else this.povo.count = Math.min(this.povo.count, Math.max(2500, Math.ceil(this.povo.count * .6))); }
          this.lentos = this.medidos = 0;
        }
      }
      try { this.desenhar(Math.min(bruto, .3)); } catch { this.falhar(); }
    };
    this.raf = requestAnimationFrame(passo);
  }
  pausar(p: boolean) { this.ativo = !p; }
  destruir() {
    this.vivo = false; cancelAnimationFrame(this.raf);
    this.cena.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mt = m.material as (THREE.Material & { map?: THREE.Texture }) | undefined; mt?.map?.dispose?.(); mt?.dispose?.(); });
    this.render.dispose(); this.render.forceContextLoss();
  }
}

/** Percorre quadros-chave de câmera: [segundo, posição, alvo]. */
export function trilho(chaves: [number, Quadro][], t: number): Quadro {
  if (t <= chaves[0][0]) return chaves[0][1];
  for (let i = 1; i < chaves.length; i++) if (t <= chaves[i][0]) {
    const [t0, a] = chaves[i - 1], [t1, b] = chaves[i]; const k = suave((t - t0) / (t1 - t0)); const m = (x: number, y: number) => x + (y - x) * k;
    return { pos: [m(a.pos[0], b.pos[0]), m(a.pos[1], b.pos[1]), m(a.pos[2], b.pos[2])], olha: [m(a.olha[0], b.olha[0]), m(a.olha[1], b.olha[1]), m(a.olha[2], b.olha[2])] };
  }
  return chaves[chaves.length - 1][1];
}
export const misturar = (a: Quadro, b: Quadro, k: number): Quadro => ({ pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as Quadro['pos'], olha: a.olha.map((v, i) => v + (b.olha[i] - v) * k) as Quadro['olha'] });
