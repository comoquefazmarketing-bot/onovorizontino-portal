// Escritório 3D dos agentes (three.js puro, carregado só na página /admin/escritorio por import dinâmico).
// Versão realista: sombras de verdade, reflexos do ambiente, madeira, porcelanato, plantas e o prédio
// numa cidade em volta. Só o Felipe usa, então a qualidade vem antes do peso no celular.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { AgenteEscritorio, Acessorio, SetorId, Uniforme } from '@/data/escritorio';
import { MARKETING, uniformeDe } from '@/data/escritorio-base';
import { montarGameStudio } from './escritorio3d-studio';
import { montarArena } from './escritorio3d-arena';
import { montarSalaCfo } from './escritorio3d-cfo';

/** escala (25/12): agente que só espera a vez (rotina com horário, jogo marcado); conta como em campo. Amarelo (aguardando) fica só para o que espera o Felipe. */
export type StatusAgente = 'trabalhando' | 'escala' | 'parado' | 'erro' | 'aguardando';
export type Vista = string;
export type Escritorio = {
  telao: (d: Telao) => void;
  mover: (ids: string[], destino: Destino) => void;
  diaDeJogo: (ligado: boolean, placar?: { adversario: string; nov: number; adv: number } | null) => void;
  gol: () => void;
  pausar: (ids: string[], sim: boolean) => void;
  destruir: () => void;
  definirStatus: (id: string, s: StatusAgente) => void;
  definirDirecoes: (contagem: Record<string, number>) => void;
  focar: (id: string | null) => void;
  vista: (v: Vista) => void;
  placar: (trabalhando: number, total: number, direcoes: number) => void;
  /** Acende a luz da Sala de Reunião quando há ata não lida (só existe no 3D). */ ataNova?: (sim: boolean) => void;
};
type Opcoes = { aoTocar: (id: string) => void; posicao2d: (id: string, x: number, y: number, visivel: boolean) => void; vagas?: { setor: SetorId; titulo: string }[]; /** Uma leitura por patrocinador, na ordem Bonani e GR Imports. */ metricas?: () => Promise<(MetricasPainel | null)[]>; /** Modo visita (/escritorio): só olhar (sem toque, arraste ou zoom, câmera automática), telas sem número interno e mais leve no celular. */ publico?: boolean };
type MetricasPainel = { impressoes: number; cliques: number; horas: { impressoes: number }[] };

const AMARELO = 0xf5c400, PRETO = 0x0b0b0c;
export const COR_STATUS: Record<StatusAgente, number> = { trabalhando: 0x22c55e, escala: 0x6b8fbf, aguardando: 0xf59e0b, parado: 0x6b7280, erro: 0xef4444 };

// ─── Texturas desenhadas em canvas (nada externo além das logos do próprio portal) ──────────────────────
function canvasTex(w: number, h: number, desenhar: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!; desenhar(c);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { tex: t, cv, c };
}

function ruido(c: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, cor = '0,0,0') {
  for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${cor},${Math.random() * a})`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
}

function texturaPiso() {
  // concreto polido cinza (reforma de 23/12): manchas suaves, poros e juntas de dilatação a cada 4,8 m
  const r = canvasTex(1024, 1024, (c) => {
    c.fillStyle = '#8d9094'; c.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 90; k++) {
      const x = Math.random() * 1024, y = Math.random() * 1024, rr = 60 + Math.random() * 220, v = Math.random() < 0.5 ? '255,255,255' : '20,22,26';
      const g = c.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(${v},${0.04 + Math.random() * 0.05})`); g.addColorStop(1, `rgba(${v},0)`);
      c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    ruido(c, 1024, 1024, 26000, 0.05);
    ruido(c, 1024, 1024, 6000, 0.06, '255,255,255');
    c.strokeStyle = 'rgba(40,42,46,.55)'; c.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 512) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(1024, i); c.stroke(); }
  });
  r.tex.wrapS = r.tex.wrapT = THREE.RepeatWrapping; r.tex.repeat.set(46 / 9.6, 31 / 9.6);
  return r.tex;
}

function texturaMadeira(base: [number, number, number] = [196, 152, 106]) {
  // carvalho claro: quatro tábuas com veios
  const r = canvasTex(512, 512, (c) => {
    const [R, Gr, B] = base;
    for (let i = 0; i < 4; i++) {
      const d = Math.random() * 18 - 9; c.fillStyle = `rgb(${R + d},${Gr + d},${B + d})`; c.fillRect(0, i * 128, 512, 128);
      for (let k = 0; k < 34; k++) {
        const y = i * 128 + Math.random() * 128; c.strokeStyle = `rgba(95,58,28,${0.05 + Math.random() * 0.11})`; c.lineWidth = 0.6 + Math.random() * 1.6;
        c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= 512; x += 32) c.lineTo(x, y + Math.sin(x / 47 + k) * 2.4); c.stroke();
      }
      c.fillStyle = 'rgba(60,35,15,.25)'; c.fillRect(0, i * 128, 512, 2);
    }
    ruido(c, 512, 512, 3000, 0.05);
  });
  r.tex.wrapS = r.tex.wrapT = THREE.RepeatWrapping; return r.tex;
}

function texturaRipado(larg: number) {
  // ripado de madeira na parede, com frestas escuras
  const r = canvasTex(512, 512, (c) => {
    c.fillStyle = '#3a2819'; c.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 32) {
      const d = Math.random() * 16 - 8; c.fillStyle = `rgb(${182 + d},${136 + d},${92 + d})`; c.fillRect(x + 5, 0, 22, 512);
      for (let k = 0; k < 7; k++) { c.strokeStyle = `rgba(95,58,28,${0.08 + Math.random() * 0.12})`; c.lineWidth = 1; const xx = x + 7 + Math.random() * 18; c.beginPath(); c.moveTo(xx, 0); c.lineTo(xx + Math.random() * 4 - 2, 512); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x + 5, 0, 3, 512);
    }
  });
  r.tex.wrapS = r.tex.wrapT = THREE.RepeatWrapping; r.tex.repeat.set(larg / 1.6, 1); return r.tex;
}

function texturaFachada() {
  // pele de vidro do prédio: painéis azulados com reflexo do céu e as lajes brancas
  const r = canvasTex(512, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, '#7891a3'); g.addColorStop(1, '#4d6577');
    c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(225,238,248,${0.05 + Math.random() * 0.09})`; const x = Math.random() * 512; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 90, 0); c.lineTo(x - 50, 512); c.lineTo(x - 140, 512); c.fill(); }
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (Math.random() < 0.6) { c.fillStyle = 'rgba(245,236,214,.16)'; c.fillRect(x * 128 + 12, y * 128 + 74, 104, 26); }
    c.fillStyle = '#1f2327'; for (let x = 0; x <= 512; x += 128) c.fillRect(x - 3, 0, 6, 512);
    c.fillStyle = '#ecebe6'; for (let y = 0; y <= 512; y += 128) c.fillRect(0, y - 8, 512, 16);
  });
  r.tex.wrapS = r.tex.wrapT = THREE.RepeatWrapping; return r.tex;
}

function texturaPredio(tipo: number) {
  const r = canvasTex(256, 256, (c) => {
    const cores = [['#93abbd', '#5b7387'], ['#d2d3cf', '#aeb2ae'], ['#7c93a5', '#3e5465'], ['#dcd5c6', '#bdb4a2']][tipo % 4];
    const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, cores[0]); g.addColorStop(1, cores[1]); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    const vidro = tipo % 2 === 0;
    for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) {
      c.fillStyle = vidro ? `rgba(18,32,48,${0.22 + Math.random() * 0.22})` : `rgba(45,54,64,${0.5 + Math.random() * 0.3})`;
      const wx = vidro ? 30 : 18, wy = vidro ? 28 : 18; c.fillRect(x + (32 - wx) / 2, y + (vidro ? 2 : 8), wx, wy);
      if (Math.random() < 0.07) { c.fillStyle = 'rgba(255,240,205,.35)'; c.fillRect(x + (32 - wx) / 2, y + (vidro ? 2 : 8), wx, wy); }
    }
    if (vidro) { c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, 0, 256, 256); }
  });
  r.tex.wrapS = r.tex.wrapT = THREE.RepeatWrapping; return r.tex;
}

function texturaCidade() {
  // quarteirões de 64 m: asfalto, calçadas, lotes e praças
  const r = canvasTex(1024, 1024, (c) => {
    c.fillStyle = '#55595d'; c.fillRect(0, 0, 1024, 1024);
    const Q = 256, rua = 44;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const x0 = x * Q + rua / 2, y0 = y * Q + rua / 2, s = Q - rua;
      c.fillStyle = '#cbc8c1'; c.fillRect(x0, y0, s, s);
      c.fillStyle = (x + y) % 3 === 0 ? '#7b9658' : '#b8b4aa'; c.fillRect(x0 + 10, y0 + 10, s - 20, s - 20);
    }
    c.strokeStyle = 'rgba(245,245,245,.85)'; c.lineWidth = 2; c.setLineDash([14, 12]);
    for (let i = 0; i < 4; i++) { const m = i * Q; c.beginPath(); c.moveTo(0, m); c.lineTo(1024, m); c.stroke(); c.beginPath(); c.moveTo(m, 0); c.lineTo(m, 1024); c.stroke(); }
    c.setLineDash([]);
    c.fillStyle = 'rgba(245,245,245,.8)';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) { c.fillRect(i * Q + rua / 2 + 2 + k * 6, j * Q - 16, 3, 32); }
    ruido(c, 1024, 1024, 22000, 0.07);
  });
  r.tex.wrapS = r.tex.wrapT = THREE.RepeatWrapping; return r.tex;
}

function texturaCeu() {
  return canvasTex(16, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#80b3df'); g.addColorStop(0.55, '#cde2f1'); g.addColorStop(1, '#eef2f2');
    c.fillStyle = g; c.fillRect(0, 0, 16, 512);
  }).tex;
}

function texturaGrama() {
  const r = canvasTex(256, 256, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#3f8f3c' : '#4b9e45'; c.fillRect(i * 32, 0, 32, 256); } ruido(c, 256, 256, 5000, 0.14); });
  return r.tex;
}

function texturaMarmore() {
  const r = canvasTex(512, 512, (c) => {
    c.fillStyle = '#f2f1ee'; c.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 22; k++) {
      c.strokeStyle = `rgba(120,120,125,${0.05 + Math.random() * 0.18})`; c.lineWidth = 0.6 + Math.random() * 2.2;
      let x = Math.random() * 512, y = Math.random() * 512; c.beginPath(); c.moveTo(x, y);
      for (let i = 0; i < 9; i++) { x += 30 + Math.random() * 50; y += Math.random() * 60 - 30; c.lineTo(x, y); }
      c.stroke();
    }
    ruido(c, 512, 512, 4000, 0.03);
  });
  r.tex.wrapS = r.tex.wrapT = THREE.RepeatWrapping; return r.tex;
}

function texturaAcustica(larg: number, alt: number) {
  // painéis acústicos de feltro cinza (um amarelo) na parede da reunião
  return canvasTex(1024, 512, (c) => {
    c.fillStyle = '#f6f5f2'; c.fillRect(0, 0, 1024, 512);
    const cols = Math.max(3, Math.round(larg / 0.9)), lin = Math.max(2, Math.round(alt / 0.9)), w = 1024 / cols, h = 512 / lin;
    for (let i = 0; i < cols; i++) for (let j = 0; j < lin; j++) {
      const am = (i + j * 3) % 7 === 2; const v = 120 + Math.floor(Math.random() * 30);
      c.fillStyle = am ? '#e3b500' : `rgb(${v},${v + 2},${v + 4})`; c.fillRect(i * w + 6, j * h + 6, w - 12, h - 12);
      ruido(c, 1024, 512, 0, 0);
      c.fillStyle = 'rgba(255,255,255,.07)'; for (let k = 0; k < 200; k++) c.fillRect(i * w + 6 + Math.random() * (w - 12), j * h + 6 + Math.random() * (h - 12), 2, 2);
    }
  }).tex;
}

function texturaQuadro(semente: number) {
  // quadro abstrato em preto, amarelo e areia
  return canvasTex(256, 320, (c) => {
    c.fillStyle = '#f4efe6'; c.fillRect(0, 0, 256, 320);
    const cores = ['#0b0b0c', '#f5c400', '#c9b79c', '#6b7280'];
    for (let i = 0; i < 6; i++) { c.fillStyle = cores[(i + semente) % 4]; c.globalAlpha = 0.85; c.beginPath(); c.arc(40 + ((i * 67 + semente * 31) % 180), 50 + ((i * 89 + semente * 17) % 220), 20 + ((i * 13 + semente) % 60), 0, Math.PI * 2); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = '#0b0b0c'; c.fillRect(0, 160 + (semente % 3) * 20, 256, 6);
  }).tex;
}

function texturaCamisa(cor: string, numero: number, uniforme?: Uniforme) {
  if (uniforme === 'listrado') {
    // titular: amarela com listras pretas verticais, ombros pretos
    return canvasTex(256, 256, (c) => {
      c.fillStyle = '#F5C400'; c.fillRect(0, 0, 256, 256);
      c.fillStyle = '#111111';
      for (const [x, w] of [[14, 14], [52, 6], [76, 14], [112, 6], [138, 6], [166, 14], [198, 6], [228, 14]]) c.fillRect(x, 0, w, 256);
      c.fillRect(0, 0, 256, 22);
      ruido(c, 256, 256, 2200, 0.06);
      c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0, 236, 256, 20);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.font = '900 88px Arial Black, Arial'; c.lineWidth = 10; c.strokeStyle = '#F5C400'; c.strokeText(String(numero), 128, 120);
      c.fillStyle = '#111111'; c.fillText(String(numero), 128, 120);
    }).tex;
  }
  if (uniforme === 'branco') {
    // reserva: branca com gola e friso preto e amarelo
    return canvasTex(256, 256, (c) => {
      c.fillStyle = '#F4F4F5'; c.fillRect(0, 0, 256, 256);
      ruido(c, 256, 256, 2200, 0.05);
      c.fillStyle = '#111111'; c.fillRect(0, 0, 256, 16);
      c.fillStyle = '#F5C400'; c.fillRect(0, 16, 256, 7);
      c.fillStyle = '#111111'; c.fillRect(0, 238, 256, 6);
      c.fillStyle = '#F5C400'; c.fillRect(0, 244, 256, 6);
      c.fillStyle = '#111111'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '900 88px Arial Black, Arial'; c.fillText(String(numero), 128, 120);
      c.font = '900 28px Arial Black, Arial'; c.fillStyle = '#C9A100'; c.fillText(String(numero), 226, 74);
    }).tex;
  }
  const n = parseInt(cor.replace('#', ''), 16);
  const claro = Number.isFinite(n) && ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 150;
  return canvasTex(256, 256, (c) => {
    c.fillStyle = cor; c.fillRect(0, 0, 256, 256);
    ruido(c, 256, 256, 2600, 0.07);
    c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, 0, 256, 20);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, 236, 256, 20);
    c.fillStyle = claro ? '#0b0b0c' : '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 88px Arial Black, Arial'; c.fillText(String(numero), 128, 118);
    c.font = '900 28px Arial Black, Arial'; c.fillText(String(numero), 226, 74);
  }).tex;
}

function texturaTela(nome: string, cor: string) {
  const r = canvasTex(256, 160, (c) => {
    c.fillStyle = '#0a0f14'; c.fillRect(0, 0, 256, 160);
    c.fillStyle = cor; c.font = '900 22px Arial Black, Arial'; c.fillText(nome.toUpperCase().slice(0, 16), 12, 30);
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 3 ? 'rgba(255,255,255,.35)' : cor; c.fillRect(12, 46 + i * 12, 40 + ((i * 53) % 180), 5); }
  });
  r.tex.wrapT = THREE.RepeatWrapping; return r.tex;
}

function texturaPlaca(nome: string, cargo: string) {
  return canvasTex(512, 128, (c) => {
    c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, 512, 128);
    c.fillStyle = '#f5c400'; c.fillRect(0, 0, 12, 128);
    c.fillStyle = '#fff'; c.font = '900 52px Arial Black, Arial'; c.fillText(nome.toUpperCase().slice(0, 14), 30, 62);
    c.fillStyle = '#f5c400'; c.font = '700 26px Arial'; c.fillText(cargo.slice(0, 32), 30, 104);
  }).tex;
}

function texturaPainelDados(semente: number) {
  // telas azuis de sala de controle: gráficos, mapas e números (só decoração, nada lido do site)
  return canvasTex(512, 288, (c) => {
    c.fillStyle = '#04121f'; c.fillRect(0, 0, 512, 288);
    let x = semente * 9301 + 49297;
    const rnd = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
    c.strokeStyle = 'rgba(56,189,248,.18)'; c.lineWidth = 1;
    for (let i = 0; i < 512; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 288); c.stroke(); }
    for (let j = 0; j < 288; j += 32) { c.beginPath(); c.moveTo(0, j); c.lineTo(512, j); c.stroke(); }
    c.strokeStyle = '#38bdf8'; c.lineWidth = 3; c.beginPath();
    for (let i = 0; i <= 16; i++) { const yy = 200 - rnd() * 120 - i * 4; if (i) c.lineTo(20 + i * 18, yy); else c.moveTo(20, yy); } c.stroke();
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 3 ? 'rgba(56,189,248,.7)' : 'rgba(245,196,0,.85)'; const h = 30 + rnd() * 90; c.fillRect(340 + i * 19, 250 - h, 12, h); }
    c.strokeStyle = 'rgba(125,211,252,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(430, 80, 44, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (0.4 + rnd() * 0.5)); c.stroke();
    c.fillStyle = '#e0f2fe'; c.font = '900 22px Arial'; c.fillText(String(Math.floor(1000 + rnd() * 8000)), 404, 88);
    c.fillStyle = 'rgba(224,242,254,.75)'; c.font = '700 13px Arial'; c.fillText('TIGRE · AO VIVO', 20, 24);
  }).tex;
}

function texturaFliperama(titulo: string, cor: string) {
  return canvasTex(256, 320, (c) => {
    c.fillStyle = '#05050a'; c.fillRect(0, 0, 256, 320);
    c.fillStyle = cor; c.fillRect(0, 0, 256, 56);
    c.fillStyle = '#0b0b0c'; c.font = '900 30px Arial Black, Arial'; c.textAlign = 'center'; c.fillText(titulo, 128, 40);
    for (let i = 0; i < 40; i++) { c.fillStyle = ['#f5c400', '#38bdf8', '#f43f5e', '#a3e635'][i % 4]; c.fillRect(20 + (i * 47) % 216, 80 + ((i * 29) % 200), 10, 10); }
    c.fillStyle = '#f5c400'; c.beginPath(); c.arc(128, 250, 18, 0.25 * Math.PI, 1.75 * Math.PI); c.lineTo(128, 250); c.fill();
  }).tex;
}

function texturaLetreiro(texto: string, fundo = '#0b0b0c', cor = '#f5c400', w = 1024, h = 128) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = fundo; c.fillRect(0, 0, w, h);
    c.fillStyle = cor; c.font = `900 ${Math.round(h * 0.55)}px Arial Black, Arial`; c.textBaseline = 'middle'; c.fillText(texto, 24, h / 2 + 4);
  }).tex;
}

function texturaChao(texto: string) {
  // nome do setor pintado no piso, com o filete amarelo
  return canvasTex(1024, 128, (c) => {
    c.clearRect(0, 0, 1024, 128);
    c.fillStyle = '#f5c400'; c.fillRect(0, 18, 14, 92);
    c.fillStyle = 'rgba(11,11,12,.88)'; c.font = '900 70px Arial Black, Arial'; c.textBaseline = 'middle'; c.fillText(texto, 34, 68);
  }).tex;
}

// ─── Peças compartilhadas ───────────────────────────────────────────────────────────────────────────
const G = {
  tampo: new THREE.BoxGeometry(2.2, 0.045, 1.1),
  borda: new THREE.BoxGeometry(2.2, 0.014, 0.014),
  pernaMesa: new THREE.BoxGeometry(0.05, 0.74, 0.05),
  travessa: new THREE.BoxGeometry(0.05, 0.05, 1.0),
  monitor: new THREE.BoxGeometry(0.92, 0.54, 0.03),
  tela: new THREE.PlaneGeometry(0.86, 0.48),
  haste: new THREE.BoxGeometry(0.06, 0.34, 0.04),
  peMonitor: new THREE.BoxGeometry(0.3, 0.015, 0.2),
  teclado: new THREE.BoxGeometry(0.46, 0.018, 0.15),
  mouse: new THREE.BoxGeometry(0.06, 0.02, 0.1),
  assento: new THREE.BoxGeometry(0.56, 0.09, 0.54),
  encosto: new THREE.BoxGeometry(0.54, 0.62, 0.06),
  apoio: new THREE.BoxGeometry(0.06, 0.05, 0.36),
  pe: new THREE.CylinderGeometry(0.035, 0.035, 0.42, 10),
  raioBase: new THREE.BoxGeometry(0.05, 0.04, 0.32),
  corpo: (() => { const g = new THREE.CapsuleGeometry(0.17, 0.3, 10, 24); g.scale(1.28, 1, 0.74); return g; })(),
  quadril: (() => { const g = new THREE.CapsuleGeometry(0.15, 0.06, 8, 18); g.rotateZ(Math.PI / 2); g.scale(1, 1, 0.72); return g; })(),
  coxa: (() => { const g = new THREE.CapsuleGeometry(0.068, 0.34, 6, 12); g.translate(0, -0.23, 0); return g; })(),
  canela: (() => { const g = new THREE.CapsuleGeometry(0.052, 0.34, 6, 12); g.translate(0, -0.22, 0); return g; })(),
  bracoSup: (() => { const g = new THREE.CapsuleGeometry(0.05, 0.2, 6, 12); g.translate(0, -0.14, 0); return g; })(),
  antebraco: (() => { const g = new THREE.CapsuleGeometry(0.04, 0.22, 6, 12); g.translate(0, -0.14, 0); return g; })(),
  cabeca: new THREE.SphereGeometry(0.19, 28, 20),
  cabelo: new THREE.SphereGeometry(0.205, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
  cabeloLongo: (() => { const g = new THREE.CapsuleGeometry(0.15, 0.16, 4, 12); g.scale(1.15, 1, 0.55); return g; })(),
  coque: new THREE.SphereGeometry(0.08, 14, 10),
  pescoco: new THREE.CylinderGeometry(0.07, 0.08, 0.16, 12),
  olho: new THREE.SphereGeometry(0.022, 10, 8),
  sobrancelha: new THREE.BoxGeometry(0.07, 0.012, 0.012),
  nariz: new THREE.SphereGeometry(0.026, 10, 8),
  boca: new THREE.BoxGeometry(0.06, 0.009, 0.008),
  orelha: new THREE.SphereGeometry(0.038, 10, 8),
  braco: new THREE.CapsuleGeometry(0.065, 0.32, 4, 10),
  mao: new THREE.SphereGeometry(0.058, 12, 10),
  perna: new THREE.CapsuleGeometry(0.085, 0.4, 4, 10),
  sapato: (() => { const g = new THREE.CapsuleGeometry(0.05, 0.16, 4, 10); g.rotateX(Math.PI / 2); g.scale(1.1, 0.8, 1); return g; })(),
  halo: new THREE.TorusGeometry(0.17, 0.02, 8, 36),
  placa: new THREE.PlaneGeometry(1.4, 0.35),
  nota: new THREE.PlaneGeometry(0.16, 0.16),
  folha: (() => { const g = new THREE.SphereGeometry(1, 10, 6); g.scale(0.085, 0.016, 0.3); g.translate(0, 0, 0.27); return g; })(),
  arbusto: new THREE.IcosahedronGeometry(1, 2),
};

const matCache = new Map<string, THREE.MeshStandardMaterial>();
const mat = (cor: number | string, o: { em?: number; ri?: number; me?: number } = {}) => {
  const k = `${cor}|${o.em ?? 0}|${o.ri ?? 0.6}|${o.me ?? 0.1}`;
  let m = matCache.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: cor, roughness: o.ri ?? 0.6, metalness: o.me ?? 0.1 });
    if (o.em) { m.emissive = new THREE.Color(cor); m.emissiveIntensity = o.em; }
    matCache.set(k, m);
  }
  return m;
};
let _madeira: THREE.MeshStandardMaterial | null = null;
const madeira = () => (_madeira ??= new THREE.MeshStandardMaterial({ map: texturaMadeira(), roughness: 0.5, metalness: 0 }));
const aco = () => mat(0x1c1c1f, { me: 0.65, ri: 0.32 });

// folhagem das jardineiras: tudo vira poucas instâncias no fim da montagem
const VERDES = [0x3e6b33, 0x527f3d, 0x2f5a2c];
let FOLHAS: THREE.Matrix4[][] = [[], [], []];
const _o = new THREE.Object3D();
function arbusto(x: number, y: number, z: number, s: number) {
  _o.position.set(x, y, z); _o.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
  _o.scale.set(s, s * (0.75 + Math.random() * 0.4), s); _o.updateMatrix();
  FOLHAS[Math.floor(Math.random() * 3)].push(_o.matrix.clone());
}

function acessorio(tipo: Acessorio, cor: string): THREE.Object3D {
  const g = new THREE.Group();
  const ouro = mat(AMARELO, { me: 0.7, ri: 0.3, em: 0.15 });
  switch (tipo) {
    case 'fone': {
      const arco = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.025, 6, 24, Math.PI), mat(0x111111)); arco.position.y = 0.02; g.add(arco);
      for (const x of [-0.27, 0.27]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 14), mat(cor, { em: 0.2 })); c.rotation.z = Math.PI / 2; c.position.set(x, 0, 0); g.add(c); }
      const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), mat(0x111111)); mic.rotation.set(1.35, 0, 0.5); mic.position.set(-0.2, -0.12, 0.12); g.add(mic);
      break;
    }
    case 'bone': {
      const copa = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(PRETO, { ri: 0.8 })); copa.position.y = 0.04; g.add(copa);
      const aba = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 18, 1, false, -Math.PI / 2, Math.PI), mat(AMARELO)); aba.position.set(0, 0.06, 0.18); g.add(aba);
      break;
    }
    case 'coroa': {
      const anel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.1, 16, 1, true), ouro); anel.position.y = 0.26; g.add(anel);
      for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), ouro); const a = (i / 6) * Math.PI * 2; p.position.set(Math.cos(a) * 0.2, 0.36, Math.sin(a) * 0.2); g.add(p); }
      break;
    }
    case 'apito': {
      const ap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.06), mat(0xe5e7eb, { me: 0.8, ri: 0.2 })); ap.position.set(0.05, -0.45, 0.3); g.add(ap);
      const cordao = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.008, 4, 24), mat(AMARELO)); cordao.rotation.x = 1.2; cordao.position.set(0, -0.36, 0.1); g.add(cordao);
      break;
    }
    case 'oculos': {
      for (const x of [-0.085, 0.085]) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.01, 6, 18), mat(0x111111, { me: 0.5 })); o.position.set(x, 0.03, 0.235); g.add(o); }
      const ponte = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.01), mat(0x111111)); ponte.position.set(0, 0.035, 0.24); g.add(ponte);
      break;
    }
    case 'microfone': {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), mat(0x9ca3af, { me: 0.7 })); m.position.set(0.22, -0.3, 0.36); g.add(m);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 6), mat(0x111111)); c.position.set(0.22, -0.4, 0.34); c.rotation.x = 0.3; g.add(c);
      break;
    }
    case 'luneta': {
      // crachá amarelo no peito (o "olheiro" do escritório)
      const cr = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.01), mat(AMARELO)); cr.position.set(-0.12, -0.55, 0.3); g.add(cr);
      break;
    }
    default: break; // antena, radar e termômetro eram dos robôs: no escritório realista, nada na cabeça
  }
  return g;
}

type Posto = {
  id: string; grupo: THREE.Group; corpo: THREE.Group; cabeca: THREE.Group; bracoE: THREE.Mesh; bracoD: THREE.Mesh;
  olhos: THREE.Mesh[]; halo: THREE.Mesh; haloMat: THREE.MeshStandardMaterial; tela: THREE.Mesh; nota: THREE.Mesh;
  status: StatusAgente; fase: number; alvoClique: THREE.Mesh; acc: THREE.Object3D; ancora: THREE.Object3D;
  tronco: THREE.Mesh; camisaOrig: THREE.Material; numero: number; pernas: THREE.Mesh[]; modo: 'mesa' | 'andando' | 'fora'; caminho: THREE.Vector3[]; rotAlvo: number; pausado: boolean;
  destino: Destino; vaga: THREE.Vector3 | null; manual: boolean; autoVolta: number;
};

export type Destino = 'mesa' | 'telao' | 'reuniao' | 'chefe' | 'lounge' | 'cafe';
const BASE_CORPO = new THREE.Vector3(0, 0.95, -1.42);
const BRANCO = 0xfafafa;
const PELE = [0xf1c7a5, 0xe0ac85, 0xc68c63, 0x8d5a3c, 0xf3d2b8, 0xa86f4c, 0xd9a47f];
const CABELO = [0x2b1d14, 0x0f0d0c, 0x6b4a2b, 0xb08a52, 0x3a2a20, 0x8f8f8f, 0x5a3216];
const CALCA = [0x1f2a3a, 0x2b2b2e, 0x3b3f46, 0x23324a];

/** Cadeira de escritório preta com braços e base de cinco pés, virada para +z. */
function cadeira(listra?: string) {
  const c = new THREE.Group();
  const estofado = mat(0x1b1b1d, { ri: 0.78 });
  const assento = new THREE.Mesh(G.assento, estofado); assento.position.y = 0.5; c.add(assento);
  const encosto = new THREE.Mesh(G.encosto, mat(0x232326, { ri: 0.88 })); encosto.position.set(0, 0.95, -0.3); encosto.rotation.x = -0.08; c.add(encosto);
  if (listra) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.065), mat(listra, { em: 0.15 })); l.position.set(0, 0.95, -0.3); l.rotation.x = -0.08; c.add(l); }
  for (const s of [-1, 1]) { const b = new THREE.Mesh(G.apoio, estofado); b.position.set(s * 0.32, 0.72, -0.02); c.add(b); const h = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.03), aco()); h.position.set(s * 0.32, 0.6, -0.08); c.add(h); }
  const pe = new THREE.Mesh(G.pe, mat(0xa1a1aa, { me: 0.85, ri: 0.22 })); pe.position.y = 0.27; c.add(pe);
  for (let k = 0; k < 5; k++) { const r = new THREE.Mesh(G.raioBase, aco()); const a = (k / 5) * Math.PI * 2; r.position.set(Math.sin(a) * 0.15, 0.06, Math.cos(a) * 0.15); r.rotation.y = a; c.add(r); }
  return c;
}

/** Mesa de madeira com estrutura preta, filete amarelo na frente, monitor, teclado e caneca. */
function mesa(g: THREE.Group, tela?: THREE.Texture) {
  const tampo = new THREE.Mesh(G.tampo, madeira()); tampo.position.set(0, 0.76, -0.35); g.add(tampo);
  const borda = new THREE.Mesh(G.borda, mat(AMARELO, { em: 0.2 })); borda.position.set(0, 0.76, 0.205); g.add(borda);
  for (const x of [-1.02, 1.02]) {
    for (const z of [-0.82, 0.12]) { const p = new THREE.Mesh(G.pernaMesa, aco()); p.position.set(x, 0.37, z); g.add(p); }
    const t = new THREE.Mesh(G.travessa, aco()); t.position.set(x, 0.03, -0.35); g.add(t);
  }
  const mon = new THREE.Mesh(G.monitor, mat(0x101012, { ri: 0.35, me: 0.3 })); mon.position.set(0, 1.25, -0.45); g.add(mon);
  const haste = new THREE.Mesh(G.haste, aco()); haste.position.set(0, 0.95, -0.42); g.add(haste);
  const peMon = new THREE.Mesh(G.peMonitor, aco()); peMon.position.set(0, 0.79, -0.4); g.add(peMon);
  let telaM: THREE.Mesh | null = null;
  if (tela) { telaM = new THREE.Mesh(G.tela, new THREE.MeshBasicMaterial({ map: tela })); telaM.position.set(0, 1.25, -0.467); telaM.rotation.y = Math.PI; g.add(telaM); }
  const teclado = new THREE.Mesh(G.teclado, mat(0xe7e5e4, { ri: 0.5 })); teclado.position.set(0, 0.792, -0.76); g.add(teclado);
  const mouse = new THREE.Mesh(G.mouse, mat(0xe7e5e4, { ri: 0.4 })); mouse.position.set(0.38, 0.792, -0.76); g.add(mouse);
  return telaM;
}

/** Uma baia: mesa de madeira, monitor, cadeira e a pessoa (o agente), sentada de frente para a câmera. */
function montarPosto(a: AgenteEscritorio, i: number, uniforme?: Uniforme): Posto {
  const grupo = new THREE.Group(); grupo.name = a.id;
  const tela = mesa(grupo, texturaTela(a.nome, a.cor))!;
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.035), mat(a.cor, { em: 0.5 })); faixa.position.set(0, 1.0, -0.434); grupo.add(faixa);
  const caneca = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 14), mat(i % 2 ? PRETO : 0xf4f4f5, { ri: 0.35 })); caneca.position.set(-0.72, 0.83, -0.7); grupo.add(caneca);
  if (i % 3 === 0) { const vaso = planta(0.82, -0.2, 0.32); vaso.position.y = 0.78; grupo.add(vaso); }
  const nota = new THREE.Mesh(G.nota, new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide }));
  nota.position.set(0.34, 1.58, -0.45); nota.rotation.z = 0.15; nota.visible = false; grupo.add(nota);
  const placa = new THREE.Mesh(G.placa, new THREE.MeshBasicMaterial({ map: texturaPlaca(a.nome, a.cargo) }));
  placa.position.set(0, 0.5, 0.22); grupo.add(placa);
  const cad = cadeira(a.cor); cad.position.set(0, 0, -1.45); grupo.add(cad);

  // a pessoa
  const pele = mat(PELE[i % PELE.length], { ri: 0.62 });
  const corCabelo = mat(CABELO[(i * 3) % CABELO.length], { ri: 0.75 });
  const corpo = new THREE.Group(); corpo.position.copy(BASE_CORPO);
  // uniforme do clube para a equipe; o Felipe segue de preto com a coroa
  const uni: Uniforme | undefined = a.id === 'felipe' ? undefined : uniforme ?? uniformeDe(a.id);
  // proporção de gente (23/12): tronco, quadril, pescoço e cabeça em tamanho real; a origem fica uns 42 cm acima do quadril
  const tronco = new THREE.Mesh(G.corpo, new THREE.MeshStandardMaterial({ map: texturaCamisa(a.cor, a.numero, uni), roughness: 0.88 })); tronco.position.y = -0.1; corpo.add(tronco);
  const calca = mat(CALCA[i % CALCA.length], { ri: 0.85 });
  const quadril = new THREE.Mesh(G.quadril, calca); quadril.position.y = -0.4; corpo.add(quadril);
  const pescoco = new THREE.Mesh(G.pescoco, pele); pescoco.scale.set(0.62, 0.7, 0.62); pescoco.position.y = 0.19; corpo.add(pescoco);
  const cabeca = new THREE.Group(); cabeca.position.y = 0.33; cabeca.scale.setScalar(0.6); corpo.add(cabeca);
  const rosto = new THREE.Mesh(G.cabeca, pele); rosto.scale.set(0.9, 1.12, 0.98); cabeca.add(rosto);
  const queixo = new THREE.Mesh(G.cabeca, pele); queixo.scale.set(0.62, 0.5, 0.7); queixo.position.set(0, -0.1, 0.03); cabeca.add(queixo);
  const cab = new THREE.Mesh(G.cabelo, corCabelo); cab.position.set(0, 0.03, -0.012); cab.rotation.x = -0.28; cabeca.add(cab);
  const estilo = uni === 'branco' ? (i % 3 === 0 ? 2 : 1) : i % 3 === 0 ? 3 : 0;
  if (estilo === 1) { const tras = new THREE.Mesh(G.cabeloLongo, corCabelo); tras.position.set(0, -0.1, -0.11); cabeca.add(tras); }
  if (estilo === 2) { const coque = new THREE.Mesh(G.coque, corCabelo); coque.position.set(0, 0.12, -0.16); cabeca.add(coque); }
  const olhos: THREE.Mesh[] = [];
  for (const x of [-0.064, 0.064]) {
    const o = new THREE.Mesh(G.olho, new THREE.MeshBasicMaterial({ color: 0x1b1612 })); o.position.set(x, 0.025, 0.168); cabeca.add(o); olhos.push(o);
    const s = new THREE.Mesh(G.sobrancelha, corCabelo); s.position.set(x, 0.07, 0.17); cabeca.add(s);
    const or = new THREE.Mesh(G.orelha, pele); or.position.set(x * 2.8, 0.0, 0.0); or.scale.set(0.6, 1, 0.9); cabeca.add(or);
  }
  const nariz = new THREE.Mesh(G.nariz, pele); nariz.position.set(0, -0.015, 0.185); cabeca.add(nariz);
  const boca = new THREE.Mesh(G.boca, mat(0x8a4a42, { ri: 0.6 })); boca.position.set(0, -0.075, 0.172); cabeca.add(boca);
  const acc = acessorio(a.acessorio, a.cor); acc.scale.setScalar(0.78); cabeca.add(acc);
  const manga = mat(uni === 'listrado' ? '#F5C400' : uni === 'branco' ? '#F4F4F5' : a.cor, { ri: 0.88 });
  const bracoE = new THREE.Mesh(G.bracoSup, manga); bracoE.position.set(-0.235, 0.1, 0); bracoE.rotation.x = -1.2; corpo.add(bracoE);
  const bracoD = new THREE.Mesh(G.bracoSup, manga); bracoD.position.set(0.235, 0.1, 0); bracoD.rotation.x = -1.2; corpo.add(bracoD);
  for (const b of [bracoE, bracoD]) {
    const ante = new THREE.Mesh(G.antebraco, pele); ante.position.y = -0.27; ante.rotation.x = -0.35; b.add(ante);
    const m = new THREE.Mesh(G.mao, pele); m.scale.set(0.7, 0.85, 0.55); m.position.y = -0.3; ante.add(m);
  }
  const haloMat = new THREE.MeshStandardMaterial({ color: COR_STATUS[a.status], emissive: new THREE.Color(COR_STATUS[a.status]), emissiveIntensity: 1 });
  const halo = new THREE.Mesh(G.halo, haloMat); halo.position.y = 0.58; halo.scale.setScalar(0.6); halo.rotation.x = Math.PI / 2; halo.visible = a.status !== 'trabalhando'; corpo.add(halo);
  const pernas: THREE.Mesh[] = [];
  const sapatoM = mat(0x161616, { ri: 0.45 });
  for (const x of [-0.095, 0.095]) {
    const l = new THREE.Mesh(G.coxa, calca); l.position.set(x, -0.42, 0); l.rotation.x = -1.5;
    const canela = new THREE.Mesh(G.canela, calca); canela.position.y = -0.46; canela.rotation.x = 1.5; l.add(canela); l.userData.canela = canela;
    const s = new THREE.Mesh(G.sapato, sapatoM); s.position.set(0, -0.45, 0.06); canela.add(s);
    corpo.add(l); pernas.push(l);
  }
  grupo.add(corpo);
  const ancora = new THREE.Object3D(); ancora.position.set(0, 0.85, 0); corpo.add(ancora);
  const alvoClique = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), new THREE.MeshBasicMaterial({ visible: false }));
  alvoClique.position.set(0, 1.1, -0.7); alvoClique.userData.id = a.id; grupo.add(alvoClique);
  return { id: a.id, grupo, corpo, cabeca, bracoE, bracoD, olhos, halo, haloMat, tela, nota, status: a.status, fase: i * 0.77, alvoClique, acc, ancora,
    tronco, camisaOrig: tronco.material as THREE.Material, numero: a.numero,
    pernas, modo: 'mesa', caminho: [], rotAlvo: 0, pausado: false, destino: 'mesa', vaga: null, manual: false, autoVolta: 0 };
}

/** Mesa vazia de uma vaga aberta: cadeira encostada e a placa com a função proposta. */
function montarVaga(titulo: string) {
  const g = new THREE.Group();
  mesa(g);
  const cad = cadeira(); cad.position.set(0, 0, -1.25); g.add(cad);
  const placa = new THREE.Mesh(G.placa, new THREE.MeshBasicMaterial({ map: texturaPlaca('VAGA ABERTA', titulo) })); placa.position.set(0, 0.5, 0.22); g.add(placa);
  const aviso = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), new THREE.MeshBasicMaterial({ map: texturaLetreiro('VAGA ABERTA', '#f5c400', '#0b0b0c', 512, 128), side: THREE.DoubleSide }));
  aviso.position.set(0, 1.62, -0.45); g.add(aviso);
  return g;
}

/** Sala de vidro com caixilho preto fino, faixa colorida e placa com o nome. Abre para a frente (+z), com vão de porta. */
function salaDeVidro(larg: number, prof: number, placaTexto: string, corFaixa: number | string = AMARELO, altura = 2.7, o: { ripado?: boolean; pisoMadeira?: boolean; forro?: boolean; acustico?: boolean; quadros?: number } = {}) {
  const g = new THREE.Group();
  const vidro = new THREE.MeshStandardMaterial({ color: 0xdcecf3, transparent: true, opacity: 0.14, roughness: 0.03, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const perfil = mat(0x1c1d20, { me: 0.6, ri: 0.3 });
  if (o.pisoMadeira) {
    const t = texturaMadeira([176, 132, 92]); t.repeat.set(larg / 2.4, prof / 2.4);
    const piso = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.03, prof), new THREE.MeshStandardMaterial({ map: t, roughness: 0.42 })); piso.position.y = 0.015; g.add(piso);
  }
  const vao = 1.3, lado = (larg - vao) / 2;
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(lado, altura), vidro); p.position.set(s * (vao / 2 + lado / 2), altura / 2, prof / 2); g.add(p);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.045, altura, 0.06), perfil); m.position.set(s * vao / 2, altura / 2, prof / 2); g.add(m);
  }
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(prof, altura), vidro); p.rotation.y = Math.PI / 2; p.position.set(s * larg / 2, altura / 2, 0); g.add(p);
    for (const z of [-prof / 2, prof / 2]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.045, altura, 0.06), perfil); m.position.set(s * larg / 2, altura / 2, z); g.add(m); }
    const topoL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, prof), perfil); topoL.position.set(s * larg / 2, altura, 0); g.add(topoL);
    const pisoL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, prof), perfil); pisoL.position.set(s * larg / 2, 0.02, 0); g.add(pisoL);
  }
  const fundoMat = o.ripado ? new THREE.MeshStandardMaterial({ map: texturaRipado(larg), roughness: 0.7 }) : o.acustico ? new THREE.MeshStandardMaterial({ map: texturaAcustica(larg, altura), roughness: 0.95 }) : mat(0xf8f7f4, { ri: 0.92 });
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(larg, altura), fundoMat); fundo.position.set(0, altura / 2, -prof / 2 + 0.01); g.add(fundo);
  if (o.ripado) for (const x of [-larg / 2 + 0.5, larg / 2 - 0.5]) { const fita = new THREE.Mesh(new THREE.BoxGeometry(0.035, altura - 0.3, 0.02), mat(0xfff3d6, { em: 1.6 })); fita.position.set(x, altura / 2, -prof / 2 + 0.03); g.add(fita); }
  for (let q = 0; q < (o.quadros ?? 0); q++) {
    const x = -((o.quadros ?? 1) - 1) * 0.65 + q * 1.3;
    const moldura = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.12, 0.04), mat(0x161618, { ri: 0.4 })); moldura.position.set(x, 1.65, -prof / 2 + 0.04); g.add(moldura);
    const arte = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshStandardMaterial({ map: texturaQuadro(q + Math.round(larg)), roughness: 0.8 })); arte.position.set(x, 1.65, -prof / 2 + 0.065); g.add(arte);
  }
  if (o.forro) {
    // forro de ripas de madeira cobrindo o fundo da sala (o resto fica aberto para a vista de cima)
    const t = texturaRipado(prof * 0.4); t.rotation = Math.PI / 2;
    const forro = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.06, prof * 0.25), new THREE.MeshStandardMaterial({ map: t, roughness: 0.65 }));
    forro.position.set(0, altura - 0.03, -prof / 2 + prof * 0.125); g.add(forro);
    for (const x of [-larg / 4, larg / 4]) { const luz = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, prof * 0.22), mat(0xfff3d6, { em: 1.6 })); luz.position.set(x, altura - 0.07, -prof / 2 + prof * 0.125); g.add(luz); }
  }
  const topo = new THREE.Mesh(new THREE.BoxGeometry(larg + 0.06, 0.07, 0.07), perfil); topo.position.set(0, altura, prof / 2); g.add(topo);
  const base = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.04, 0.06), perfil); base.position.set(0, 0.02, prof / 2); g.add(base);
  const faixa = new THREE.Mesh(new THREE.BoxGeometry(larg - vao, 0.05, 0.012), mat(corFaixa, { em: 0.3 })); faixa.position.set(0, 1.05, prof / 2 + 0.01); faixa.scale.x = 1; g.add(faixa);
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(larg - 0.4, 3.4), 0.42), new THREE.MeshBasicMaterial({ map: texturaLetreiro(placaTexto, '#0b0b0c', '#f5c400', 1024, 128) }));
  placa.position.set(0, altura - 0.3, prof / 2 + 0.02); g.add(placa);
  return g;
}

/** Biombo baixo de vidro jateado entre duas mesas, com o filete amarelo em cima. */
function divisoria(comp: number, rotY = 0) {
  const g = new THREE.Group();
  const painel = new THREE.Mesh(new THREE.BoxGeometry(comp, 0.95, 0.02), new THREE.MeshStandardMaterial({ color: 0xf1f4f4, roughness: 0.35, transparent: true, opacity: 0.6 }));
  painel.position.y = 0.82; g.add(painel);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.3, 0.035), aco()); p.position.set(s * comp / 2, 0.65, 0); g.add(p); }
  const capa = new THREE.Mesh(new THREE.BoxGeometry(comp, 0.025, 0.035), mat(AMARELO, { em: 0.2 })); capa.position.y = 1.3; g.add(capa);
  g.rotation.y = rotY; return g;
}

/** Jardineira de madeira cheia de folhagem, no lugar da divisória das costas de cada fileira. */
function jardineira(cena: THREE.Object3D, x: number, z: number, comp: number) {
  const caixa = new THREE.Mesh(new THREE.BoxGeometry(comp, 0.6, 0.5), madeira()); caixa.position.set(x, 0.3, z); cena.add(caixa);
  const terra = new THREE.Mesh(new THREE.BoxGeometry(comp - 0.08, 0.02, 0.42), mat(0x3b2a1e, { ri: 1 })); terra.position.set(x, 0.6, z); cena.add(terra);
  for (let k = 0; k < comp * 6; k++) arbusto(x - comp / 2 + 0.2 + Math.random() * (comp - 0.4), 0.72 + Math.random() * 0.22, z + (Math.random() - 0.5) * 0.28, 0.16 + Math.random() * 0.13);
  for (let k = 0; k < comp * 1.6; k++) arbusto(x - comp / 2 + 0.3 + Math.random() * (comp - 0.6), 1.0 + Math.random() * 0.3, z + (Math.random() - 0.5) * 0.2, 0.1 + Math.random() * 0.1);
}

/** Planta em vaso: folhagem de folhas longas, ou uma figueira alta. */
function planta(x: number, z: number, esc = 1, alta = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(esc);
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.2, 0.55, 20), mat(alta ? 0xe9e5dd : 0x2a2a2c, { ri: 0.55 })); vaso.position.y = 0.275; g.add(vaso);
  const terra = new THREE.Mesh(new THREE.CircleGeometry(0.25, 18), mat(0x3b2a1e, { ri: 1 })); terra.rotation.x = -Math.PI / 2; terra.position.y = 0.545; g.add(terra);
  if (alta) {
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 1.3, 8), mat(0x6b4f3a, { ri: 0.9 })); tronco.position.y = 1.15; g.add(tronco);
    for (let k = 0; k < 11; k++) { const b = new THREE.Mesh(G.arbusto, mat(VERDES[k % 3], { ri: 0.82 })); const s = 0.22 + Math.random() * 0.16; b.scale.set(s, s * 0.85, s); b.position.set((Math.random() - 0.5) * 0.6, 1.6 + Math.random() * 0.9, (Math.random() - 0.5) * 0.6); g.add(b); }
  } else {
    for (let k = 0; k < 18; k++) {
      const f = new THREE.Mesh(G.folha, mat(VERDES[k % 3], { ri: 0.7 })); f.position.y = 0.55; f.rotation.order = 'YXZ';
      f.rotation.y = (k / 18) * Math.PI * 2 + Math.random() * 0.4; f.rotation.x = -(0.3 + Math.random() * 0.95); f.scale.setScalar(0.85 + Math.random() * 0.7); g.add(f);
    }
  }
  return g;
}

/** Sofá de tecido claro com almofadas preta e amarela. */
function sofa(cor = 0xd6ccbd) {
  const g = new THREE.Group(); const m = mat(cor, { ri: 0.96, me: 0 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.26, 0.9), m); base.position.y = 0.24; g.add(base);
  for (const s of [-0.53, 0.53]) { const a = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.15, 0.74), m); a.position.set(s, 0.44, 0.06); g.add(a); }
  const e = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.55, 0.22), m); e.position.set(0, 0.64, -0.34); g.add(e);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.9), m); b.position.set(s * 1.1, 0.4, 0); g.add(b); }
  for (const [x, z] of [[-1, -0.35], [1, -0.35], [-1, 0.35], [1, 0.35]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.12, 8), aco()); p.position.set(x, 0.06, z); g.add(p); }
  const al1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.12), mat(AMARELO, { ri: 0.95 })); al1.position.set(0.62, 0.66, -0.17); al1.rotation.z = 0.18; g.add(al1);
  const al2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.12), mat(0x1f1f22, { ri: 0.95 })); al2.position.set(-0.62, 0.66, -0.17); al2.rotation.z = -0.15; g.add(al2);
  return g;
}

const camisaTime = new Map<number, THREE.Material>();
const materialCamisaTime = (n: number) => {
  let m = camisaTime.get(n);
  if (!m) { m = new THREE.MeshStandardMaterial({ map: texturaCamisa('#F5C400', n), roughness: 0.7 }); camisaTime.set(n, m); }
  return m;
};

export type Telao = { hojeVisitantes: number | null; hojePaginas: number | null; semanaVisitantes: number | null; semanaPaginas: number | null;
  metaVisitantes: number; metaPaginas: number; diasParaEstreia: number; materias: string[]; previa?: boolean;
  jogo?: { adversario: string; mando: string; nov: number; adv: number } | null };

export async function montarEscritorio(el: HTMLDivElement, agentes: AgenteEscritorio[], setores: { id: SetorId; nome: string; cor: string }[], op: Opcoes): Promise<Escritorio> {
  const W = () => el.clientWidth || 360, H = () => el.clientHeight || 560;
  const celular = W() < 700;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  const leve = !!op.publico && celular;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, leve ? 1.5 : 2));
  renderer.setSize(W(), H()); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  el.appendChild(renderer.domElement); renderer.domElement.style.touchAction = op.publico ? 'auto' : 'none';
  FOLHAS = [[], [], []];

  const cena = new THREE.Scene();
  cena.background = texturaCeu();
  cena.fog = new THREE.Fog(0xe3eaef, 260, 900);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; pmrem.dispose();
  cena.environment = ambiente; cena.environmentIntensity = 0.35;
  const FOV = celular ? 58 : 44;
  const camera = new THREE.PerspectiveCamera(FOV, W() / H(), 0.4, 1200); // perto demais (0,1) faz o piso listrar na visão geral
  const controles = new OrbitControls(camera, renderer.domElement);
  if (op.publico) { controles.dispose(); controles.enabled = false; controles.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches; controles.autoRotateSpeed = 0.25; }
  controles.enableDamping = true; controles.dampingFactor = 0.08;
  controles.maxPolarAngle = Math.PI * 0.46; controles.minDistance = 4; controles.maxDistance = 190;

  // luz do dia: céu, sol com sombra macia e o reflexo do ambiente nos materiais
  cena.add(new THREE.HemisphereLight(0xeaf3ff, 0xbfae95, 0.45));
  const sol = new THREE.DirectionalLight(0xffeed4, 3.9); sol.position.set(-26, 34, 12); sol.target.position.set(0, 0, -1); cena.add(sol, sol.target);
  sol.castShadow = true; sol.shadow.mapSize.setScalar(leve ? 2048 : 4096);
  Object.assign(sol.shadow.camera, { left: -36, right: 36, top: 30, bottom: -30, near: 5, far: 110 }); sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.025; sol.shadow.radius = 3;

  // ── Planta do andar (x: -23 a 23 · z: -16 a 15), pé-direito de 3,6 m, sem teto (vista em corte) ──
  const LARG = 46, Z0 = -16, Z1 = 15, ALT = 3.6;
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(LARG, Z1 - Z0), new THREE.MeshStandardMaterial({ map: texturaPiso(), roughness: 0.17, metalness: 0.12, envMapIntensity: 1.6 }));
  chao.rotation.x = -Math.PI / 2; chao.position.z = (Z0 + Z1) / 2; chao.receiveShadow = true; chao.userData.soRecebe = true; cena.add(chao);
  const laje = new THREE.Mesh(new THREE.BoxGeometry(LARG + 0.9, 0.45, Z1 - Z0 + 0.9), mat(0xe9e6e0, { ri: 0.9 })); laje.position.set(0, -0.231, (Z0 + Z1) / 2); laje.userData.semSombra = true; cena.add(laje);
  // corredor com faixa preta e amarela e o meio-campo pintado no chão (o toque de futebol)
  const corredor = new THREE.Mesh(new THREE.PlaneGeometry(LARG - 2, 0.12), mat(AMARELO, { em: 0.1, ri: 0.4 })); corredor.rotation.x = -Math.PI / 2; corredor.position.set(0, 0.006, -3.6); cena.add(corredor);
  const corredor2 = new THREE.Mesh(new THREE.PlaneGeometry(LARG - 2, 0.12), mat(PRETO, { ri: 0.4 })); corredor2.rotation.x = -Math.PI / 2; corredor2.position.set(0, 0.006, -3.38); cena.add(corredor2);
  const circulo = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.22, 96), mat(AMARELO, { em: 0.1, ri: 0.4 })); circulo.rotation.x = -Math.PI / 2; circulo.position.set(0, 0.007, -3.5); cena.add(circulo);
  const marca = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), mat(PRETO)); marca.rotation.x = -Math.PI / 2; marca.position.set(0, 0.008, -3.5); cena.add(marca);
  for (const m of [corredor, corredor2, circulo, marca]) m.userData.soRecebe = true;

  // paredes brancas grossas (o corte mostra o concreto em cima) no fundo e na esquerda
  const concreto = mat(0xcac6bf, { ri: 0.95 });
  const branco = mat(0x222326, { ri: 0.72 }); // paredes grafite (reforma de 23/12)
  const parede = (larg: number, prof: number, x: number, z: number, m: THREE.Material = branco) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(larg, ALT, prof), [m, m, concreto, m, m, m]); p.position.set(x, ALT / 2, z); cena.add(p); return p;
  };
  parede(LARG - 16 + 0.42, 0.42, 8.21, Z0 - 0.21);
  parede(0.42, Z1 - Z0 + 0.42, -LARG / 2 - 0.21, (Z0 + Z1) / 2 - 0.21);
  const rodapeF = new THREE.Mesh(new THREE.BoxGeometry(LARG - 16, 0.08, 0.02), mat(0x2a2a2c)); rodapeF.position.set(8, 0.04, Z0 + 0.01); cena.add(rodapeF);
  const rodapeE = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.08, Z1 - Z0), mat(0x2a2a2c)); rodapeE.position.set(-LARG / 2 + 0.01, 0.04, (Z0 + Z1) / 2); cena.add(rodapeE);
  // fachada de vidro com caixilhos pretos na frente e na direita (a vista da avenida)
  const vidroFach = new THREE.MeshStandardMaterial({ color: 0xd6e6ee, transparent: true, opacity: 0.12, roughness: 0.03, metalness: 0.35, depthWrite: false, side: THREE.DoubleSide });
  const caixilho = mat(0x1d1f22, { me: 0.6, ri: 0.35 });
  const fachadaVidro = (comp: number, x: number, z: number, rot: number) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; cena.add(g);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(comp, ALT), vidroFach); v.position.y = ALT / 2; g.add(v);
    const n = Math.round(comp / 1.8);
    for (let k = 0; k <= n; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, ALT, 0.1), caixilho); m.position.set(-comp / 2 + (k * comp) / n, ALT / 2, 0); g.add(m); }
    for (const y of [0.04, 1.1, ALT - 0.04]) { const t = new THREE.Mesh(new THREE.BoxGeometry(comp, 0.07, 0.11), caixilho); t.position.y = y; g.add(t); }
  };
  fachadaVidro(LARG, 0, Z1 + 0.05, 0);
  fachadaVidro(Z1 - Z0, LARG / 2 + 0.05, (Z0 + Z1) / 2, Math.PI / 2);

  // o prédio embaixo do andar: pele de vidro descendo até a rua
  const SOLO = -48;
  const fachadaTex = texturaFachada();
  const fachada = (comp: number, x: number, z: number, rot: number) => {
    const t = fachadaTex.clone(); t.repeat.set(comp / 7.2, -SOLO / 14.4); t.needsUpdate = true;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(comp + 0.9, -SOLO - 0.45), new THREE.MeshStandardMaterial({ map: t, roughness: 0.22, metalness: 0.35 }));
    p.position.set(x, SOLO / 2 - 0.23, z); p.rotation.y = rot; p.userData.semSombra = true; cena.add(p);
  };
  fachada(LARG, 0, Z1 + 0.45, 0); fachada(LARG, 0, Z0 - 0.45, Math.PI);
  fachada(Z1 - Z0, LARG / 2 + 0.45, (Z0 + Z1) / 2, Math.PI / 2); fachada(Z1 - Z0, -LARG / 2 - 0.45, (Z0 + Z1) / 2, -Math.PI / 2);

  // a cidade em volta: ruas, calçadas arborizadas e prédios (mais altos atrás, para não tapar o andar)
  const cidadeTex = texturaCidade(); cidadeTex.repeat.set(1100 / 256, 1100 / 256);
  const solo = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100), new THREE.MeshStandardMaterial({ map: cidadeTex, roughness: 0.95 }));
  solo.rotation.x = -Math.PI / 2; solo.position.set(-18, SOLO, 18); solo.userData.semSombra = true; cena.add(solo);
  let semente = 11; const rnd = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  const texPredios = [0, 1, 2, 3].map(texturaPredio);
  const telhado = mat(0x9c9b96, { ri: 0.9 });
  const troncos: THREE.Matrix4[] = [], copas: THREE.Matrix4[] = [], coresCopa: THREE.Color[] = [];
  const oo = new THREE.Object3D();
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) {
    if (Math.hypot(i, j) > 6.3) continue;
    const bx = i * 64, bz = j * 64;
    for (let lado = 0; lado < 4; lado++) for (let k = -3; k <= 3; k++) {
      const sx = lado < 2 ? bx + k * 8 : bx + (lado === 2 ? -1 : 1) * 25.8;
      const sz = lado < 2 ? bz + (lado === 0 ? -1 : 1) * 25.8 : bz + k * 8;
      const h = 3.5 + rnd() * 2.5, r = 2 + rnd() * 1.3;
      oo.position.set(sx, SOLO + h / 2, sz); oo.rotation.set(0, 0, 0); oo.scale.set(1, h, 1); oo.updateMatrix(); troncos.push(oo.matrix.clone());
      oo.position.set(sx, SOLO + h + r * 0.55, sz); oo.rotation.set(rnd(), rnd(), rnd()); oo.scale.set(r, r * 0.9, r); oo.updateMatrix(); copas.push(oo.matrix.clone());
      coresCopa.push(new THREE.Color().setHSL(0.26 + rnd() * 0.06, 0.45, 0.2 + rnd() * 0.08));
    }
    if (i === 0 && j === 0) continue;
    const n = rnd() < 0.45 ? 2 : 1;
    for (let q = 0; q < n; q++) {
      const w = 13 + rnd() * 15, p = 13 + rnd() * 15;
      const ox = n === 2 ? (q ? 1 : -1) * (23 - w / 2) : (rnd() - 0.5) * (46 - w), oz = (rnd() - 0.5) * (46 - p);
      const frente = i + j;
      const h = frente > 1 ? 10 + rnd() * 30 : frente >= 0 ? 22 + rnd() * 45 : 45 + rnd() * 95;
      const tipo = Math.floor(rnd() * 4), vid = tipo % 2 === 0;
      const t = texPredios[tipo].clone(); t.repeat.set(Math.max(1, Math.round(w / 8)), Math.max(1, Math.round(h / 28))); t.needsUpdate = true;
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: vid ? 0.18 : 0.8, metalness: vid ? 0.4 : 0.05 });
      const pr = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), [m, m, telhado, telhado, m, m]);
      pr.position.set(bx + ox, SOLO + h / 2, bz + oz); pr.userData.semSombra = true; cena.add(pr);
    }
  }
  const arvT = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.26, 1, 6), mat(0x6b4f3a, { ri: 0.9 }), troncos.length);
  troncos.forEach((mm, k) => arvT.setMatrixAt(k, mm));
  const arvC = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), mat(0xffffff, { ri: 0.9 }), copas.length);
  copas.forEach((mm, k) => { arvC.setMatrixAt(k, mm); arvC.setColorAt(k, coresCopa[k]); });
  arvT.userData.semSombra = arvC.userData.semSombra = true; cena.add(arvT, arvC);

  // ── Entrada: parede preta com a logo, telão de redação e o organograma ──
  const pretoParede = mat(0x121214, { ri: 0.5 });
  const paredePreta = new THREE.Mesh(new THREE.BoxGeometry(16, ALT, 0.46), [pretoParede, pretoParede, concreto, pretoParede, pretoParede, pretoParede]); paredePreta.position.set(-15, ALT / 2, Z0 - 0.2); cena.add(paredePreta);
  const filete = new THREE.Mesh(new THREE.BoxGeometry(16, 0.06, 0.04), mat(AMARELO, { em: 0.9 })); filete.position.set(-15, 0.35, Z0 + 0.04); cena.add(filete);
  const loader = new THREE.TextureLoader();
  const carregar = (url: string) => new Promise<THREE.Texture | null>((ok) => loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; ok(t); }, undefined, () => ok(null)));
  const [logo, logoTfc] = await Promise.all([carregar('/img/logo-o-novorizontino-transparente.png'), carregar('/img/tigre-fc-logo-480.webp')]);
  if (logo) { const l = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 4.8 * 427 / 900), new THREE.MeshBasicMaterial({ map: logo, transparent: true })); l.position.set(-18.7, 2.15, Z0 + 0.05); cena.add(l); }
  // telão
  const telaoTex = canvasTex(1280, 640, () => null);
  const telao = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 3.1), new THREE.MeshBasicMaterial({ map: telaoTex.tex }));
  telao.position.set(-11.2, 2.0, Z0 + 0.09); cena.add(telao);
  const molduraT = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.3, 0.07), mat(0x1f1f22, { me: 0.6, ri: 0.3 })); molduraT.position.set(-11.2, 2.0, Z0 + 0.05); cena.add(molduraT);
  const alvoTelao = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.3, 0.6), new THREE.MeshBasicMaterial({ visible: false })); alvoTelao.position.copy(telao.position); alvoTelao.userData.id = 'telao'; cena.add(alvoTelao);
  let telaoDados: Telao | null = null;
  let placarJogo: { adversario: string; nov: number; adv: number } | null = null;
  const fmtN = (n: number | null) => (n === null ? '—' : n.toLocaleString('pt-BR'));
  const desenharTelao = (t: number) => {
    const c = telaoTex.c, d = telaoDados;
    c.fillStyle = '#050506'; c.fillRect(0, 0, 1280, 640);
    if (op.publico) {
      c.fillStyle = '#f5c400'; c.fillRect(0, 0, 1280, 64); c.fillStyle = '#0b0b0c'; c.font = '900 38px Arial Black, Arial'; c.fillText('O NOVORIZONTINO · POR DENTRO DA REDAÇÃO', 28, 46);
      ['NOTÍCIAS', 'TIGRE FC', 'MÍDIA'].forEach((x, i) => { c.fillStyle = '#fff'; c.font = '900 84px Arial Black, Arial'; c.fillText(x, 60, 210 + i * 130); c.fillStyle = '#f5c400'; c.fillRect(60, 232 + i * 130, 420 + Math.sin(t * 1.2 + i * 2) * 140, 10); });
      telaoTex.tex.needsUpdate = true; return;
    }
    c.fillStyle = '#f5c400'; c.fillRect(0, 0, 1280, 64);
    c.fillStyle = '#0b0b0c'; c.font = '900 38px Arial Black, Arial';
    c.fillText(placarJogo ? `AO VIVO · FURIA NOVORIZONTINO ${placarJogo.nov} x ${placarJogo.adv} ${placarJogo.adversario.toUpperCase()}`.slice(0, 52) : 'FOCO: BATER A META ATÉ A ESTREIA · 09/01', 28, 46);
    c.fillStyle = Math.sin(t * 4) > 0 ? '#ef4444' : '#7f1d1d'; c.beginPath(); c.arc(1236, 32, 13, 0, Math.PI * 2); c.fill();
    const bloco = (x: number, titulo: string, n1: string, r1: string, n2: string, r2: string) => {
      c.fillStyle = '#9ca3af'; c.font = '700 26px Arial'; c.fillText(titulo, x, 118);
      c.fillStyle = '#fff'; c.font = '900 76px Arial Black, Arial'; c.fillText(n1, x, 200);
      c.fillStyle = '#f5c400'; c.font = '700 24px Arial'; c.fillText(r1, x, 232);
      c.fillStyle = '#fff'; c.font = '900 52px Arial Black, Arial'; c.fillText(n2, x, 300);
      c.fillStyle = '#9ca3af'; c.font = '700 22px Arial'; c.fillText(r2, x, 328);
    };
    bloco(30, 'HOJE', fmtN(d?.hojeVisitantes ?? null), 'visitantes', fmtN(d?.hojePaginas ?? null), 'páginas vistas');
    bloco(420, 'ÚLTIMOS 7 DIAS', fmtN(d?.semanaVisitantes ?? null), 'visitantes (soma dos dias)', fmtN(d?.semanaPaginas ?? null), 'páginas vistas');
    // meta da semana da estreia
    const mx = 820;
    c.fillStyle = '#9ca3af'; c.font = '700 26px Arial'; c.fillText(`META DA ESTREIA · FALTAM ${d ? d.diasParaEstreia : '—'} DIAS`, mx, 118);
    const barra = (y: number, atual: number | null, meta: number, rot: string) => {
      const p = atual === null ? 0 : Math.min(1, atual / meta);
      c.fillStyle = '#1f2937'; c.fillRect(mx, y, 420, 34);
      c.fillStyle = '#f5c400'; c.fillRect(mx, y, 420 * p * (0.98 + Math.sin(t * 2) * 0.02), 34);
      c.fillStyle = '#fff'; c.font = '700 24px Arial'; c.fillText(`${rot}: ${fmtN(atual)} de ${meta.toLocaleString('pt-BR')}`, mx, y - 10);
      c.fillStyle = '#9ca3af'; c.font = '700 20px Arial'; c.fillText(atual === null ? 'aguardando leitura' : atual >= meta ? 'meta batida!' : `faltam ${(meta - atual).toLocaleString('pt-BR')}`, mx, y + 60);
    };
    barra(178, d?.semanaVisitantes ?? null, d?.metaVisitantes ?? 750, 'Visitantes');
    barra(282, d?.semanaPaginas ?? null, d?.metaPaginas ?? 4000, 'Páginas');
    // matérias do dia
    c.fillStyle = '#f5c400'; c.fillRect(0, 372, 1280, 4);
    c.fillStyle = '#9ca3af'; c.font = '700 26px Arial'; c.fillText(`MATÉRIAS DE HOJE · ${d ? d.materias.length : '—'}`, 30, 420);
    const lista = d?.previa ? ['Na prévia os números ficam vazios: aparecem no site, com o seu login.'] : d?.materias.length ? d.materias.slice(0, 4) : [d ? 'Nenhuma matéria publicada hoje até agora.' : 'Lendo…'];
    c.fillStyle = '#fff'; c.font = '700 30px Arial';
    lista.forEach((m, i) => c.fillText(`${d?.previa ? '' : '▸ '}${m.length > 70 ? m.slice(0, 68) + '…' : m}`, 30, 470 + i * 44));
    telaoTex.tex.needsUpdate = true;
  };
  desenharTelao(0);
  // organograma na parede lateral esquerda
  const orgTex = canvasTex(1024, 720, () => null);
  const org = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.24), new THREE.MeshBasicMaterial({ map: orgTex.tex }));
  org.position.set(-LARG / 2 + 0.03, 1.95, -8.5); org.rotation.y = Math.PI / 2; cena.add(org);
  const alvoOrg = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.3, 4.7), new THREE.MeshBasicMaterial({ visible: false })); alvoOrg.position.copy(org.position); alvoOrg.userData.id = 'organograma'; cena.add(alvoOrg);
  {
    const c = orgTex.c;
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 1024, 720); c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, 1024, 70);
    c.fillStyle = '#f5c400'; c.font = '900 40px Arial Black, Arial'; c.fillText('ORGANOGRAMA', 30, 50);
    const caixa = (x: number, y: number, w: number, t1: string, t2: string, fundo: string, cor: string) => {
      c.fillStyle = fundo; c.fillRect(x, y, w, 76); c.strokeStyle = '#0b0b0c'; c.lineWidth = 3; c.strokeRect(x, y, w, 76);
      c.fillStyle = cor; c.font = '900 26px Arial Black, Arial'; c.fillText(t1, x + 12, y + 34); c.font = '700 19px Arial'; c.fillText(t2, x + 12, y + 62);
    };
    const linha = (x1: number, y1: number, x2: number, y2: number) => { c.strokeStyle = '#0b0b0c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
    caixa(362, 96, 300, 'FELIPE', 'Presidente · chefe', '#f5c400', '#0b0b0c');
    linha(512, 172, 512, 206);
    const dir = agentes.find((a) => a.setor === 'diretoria' && a.supervisor);
    caixa(362, 206, 300, (dir?.nome ?? 'Diretoria').toUpperCase(), 'Diretor executivo', '#0b0b0c', '#f5c400');
    const outros = setores.filter((s) => s.id !== 'diretoria');
    linha(512, 282, 512, 318); linha(128, 318, 896, 318);
    outros.forEach((s, i) => {
      const x = 16 + i * 252; const sup = agentes.find((a) => a.setor === s.id && a.supervisor);
      linha(x + 112, 318, x + 112, 340);
      caixa(x, 340, 224, s.nome.toUpperCase().slice(0, 14), `★ ${sup?.nome ?? ''}`, '#ffffff', '#0b0b0c');
      c.fillStyle = s.cor; c.fillRect(x, 340, 10, 76);
      const time = agentes.filter((a) => a.setor === s.id && !a.supervisor);
      c.fillStyle = '#374151'; c.font = '700 21px Arial';
      time.forEach((a, j) => c.fillText(`• ${a.nome}`, x + 14, 450 + j * 32));
      c.fillStyle = '#9ca3af'; c.font = 'italic 700 18px Arial';
      (op.vagas ?? []).filter((v) => v.setor === s.id).forEach((v, k) => c.fillText(`○ ${v.titulo} (vaga)`.slice(0, 26), x + 14, 450 + (time.length + k) * 32));
    });
    const gab = agentes.filter((a) => a.setor === 'diretoria' && !a.supervisor).map((a) => a.nome).join(' · ');
    c.fillStyle = '#6b7280'; c.font = '700 20px Arial'; c.fillText(`Gabinete: ${gab}`, 690, 250);
    orgTex.tex.needsUpdate = true;
  }

  // ── Lounge da entrada: grama, mini-gol, bola, sofás ──
  const grama = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.4), new THREE.MeshStandardMaterial({ map: texturaGrama(), roughness: 1 })); grama.rotation.x = -Math.PI / 2; grama.position.set(-17.5, 0.015, -9.2); cena.add(grama);
  const linhaG = new THREE.Mesh(new THREE.RingGeometry(0.9, 0.98, 40), mat(0xffffff)); linhaG.rotation.x = -Math.PI / 2; linhaG.position.set(-17.5, 0.02, -9.2); cena.add(linhaG);
  const golMini = new THREE.Group(); golMini.position.set(-20.2, 0, -9.2); golMini.rotation.y = Math.PI / 2; cena.add(golMini);
  { const b = mat(0xffffff, { ri: 0.3 }); for (const x of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), b); p.position.set(x, 0.6, 0); golMini.add(p); }
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.08, 8), b); t.rotation.z = Math.PI / 2; t.position.y = 1.2; golMini.add(t);
    const rede = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.BoxGeometry(2, 1.2, 0.7, 8, 5, 3)), new THREE.LineBasicMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.5 })); rede.position.set(0, 0.6, -0.35); golMini.add(rede); }
  const bola = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.5 }));
  bola.add(new THREE.LineSegments(new THREE.EdgesGeometry(bola.geometry), new THREE.LineBasicMaterial({ color: 0x111111 }))); cena.add(bola);
  bola.position.set(-16.6, 0.2, -9.0); bola.rotation.set(0.4, 0.8, 0); // a bola fica parada no gramado (pedido de 23/12)
  const s1 = sofa(AMARELO); s1.position.set(-15.4, 0, -12.4); cena.add(s1);
  const tapeteL = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.8), mat(0xe2dccf, { ri: 1 })); tapeteL.rotation.x = -Math.PI / 2; tapeteL.position.set(-14.6, 0.009, -11.9); tapeteL.userData.soRecebe = true; cena.add(tapeteL);
  const mesinha = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.5), madeira()); mesinha.position.set(-14.6, 0.4, -11.2); cena.add(mesinha);
  for (const [x, z] of [[-0.45, -0.2], [0.45, -0.2], [-0.45, 0.2], [0.45, 0.2]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 6), aco()); p.position.set(-14.6 + x, 0.19, -11.2 + z); cena.add(p); }
  const livro = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.22), mat(AMARELO)); livro.position.set(-14.75, 0.445, -11.2); livro.rotation.y = 0.3; cena.add(livro);
  // Sala de descompressão: videogame com futebol na TV, puffs pretos e amarelos
  const piso2 = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.4), mat(0x2c2d30, { ri: 1 })); piso2.rotation.x = -Math.PI / 2; piso2.position.set(-18.2, 0.008, -13.6); piso2.userData.soRecebe = true; cena.add(piso2);
  const bordaDesc = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 0.08), mat(AMARELO, { em: 0.15 })); bordaDesc.rotation.x = -Math.PI / 2; bordaDesc.position.set(-18.2, 0.01, -11.42); bordaDesc.userData.soRecebe = true; cena.add(bordaDesc);
  const placaDesc = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.42), new THREE.MeshBasicMaterial({ map: texturaLetreiro('DESCOMPRESSÃO', '#f5c400', '#0b0b0c', 1024, 136) })); placaDesc.position.set(-18.4, 3.05, -15.95); cena.add(placaDesc);
  const jogoTex = canvasTex(512, 288, () => null);
  const tvJogo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.46), new THREE.MeshBasicMaterial({ map: jogoTex.tex })); tvJogo.position.set(-19.6, 1.55, -15.6); cena.add(tvJogo);
  const rack = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 0.5), madeira()); rack.position.set(-19.6, 0.23, -15.45); cena.add(rack);
  const console_ = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.32), mat(PRETO, { me: 0.4 })); console_.position.set(-19.6, 0.5, -15.4); cena.add(console_);
  const desenharJogo = (t: number) => {
    const c = jogoTex.c; c.fillStyle = '#2e7d32'; c.fillRect(0, 0, 512, 288);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.strokeRect(10, 10, 492, 268); c.beginPath(); c.moveTo(256, 10); c.lineTo(256, 278); c.stroke();
    c.beginPath(); c.arc(256, 144, 40, 0, Math.PI * 2); c.stroke();
    const bx = 256 + Math.sin(t * 1.7) * 200, by = 144 + Math.sin(t * 2.9) * 100;
    for (let i = 0; i < 5; i++) { c.fillStyle = '#f5c400'; c.beginPath(); c.arc(120 + Math.sin(t + i) * 30 + i * 18, 40 + i * 50, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(390 - Math.sin(t * 1.2 + i) * 30 - i * 18, 40 + i * 50, 9, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#000'; c.fillRect(196, 0, 120, 26); c.fillStyle = '#f5c400'; c.font = '900 20px Arial'; c.fillText(`TIG ${Math.floor(t / 9) % 5} x ${Math.floor(t / 13) % 4} ADV`, 202, 19);
    jogoTex.tex.needsUpdate = true;
  };
  const puffGeo = new THREE.SphereGeometry(0.42, 16, 10); puffGeo.scale(1, 0.55, 1);
  const PUFFS = [[-20.8, -13.4], [-19.6, -13.1], [-18.4, -13.4], [-21.4, -12.2], [-17.8, -12.2]];
  PUFFS.forEach(([x, z], i) => { const pf = new THREE.Mesh(puffGeo, mat(i % 2 ? AMARELO : PRETO, { ri: 0.8 })); pf.position.set(x, 0.24, z); cena.add(pf); });
  // Copa: ripado de madeira, bancada com armários, máquina de café e ilha escura com banquetas
  const painelCopa = new THREE.Mesh(new THREE.PlaneGeometry(4.2, ALT), new THREE.MeshStandardMaterial({ map: texturaRipado(4.2), roughness: 0.7 })); painelCopa.position.set(3.9, ALT / 2, Z0 + 0.012); cena.add(painelCopa);
  const bancada = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.62), madeira()); bancada.position.set(3.6, 0.45, -15.67); cena.add(bancada);
  const tampoC = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.05, 0.66), mat(0x1c1c1e, { ri: 0.22, me: 0.2 })); tampoC.position.set(3.6, 0.925, -15.66); cena.add(tampoC);
  const armario = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.75, 0.36), madeira()); armario.position.set(3.6, 2.3, -15.8); cena.add(armario);
  const geladeira = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.9, 0.66), mat(0xc9ccd0, { me: 0.85, ri: 0.28 })); geladeira.position.set(5.2, 0.95, -15.65); cena.add(geladeira);
  for (const y of [1.55, 0.7]) { const pux = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.4, 0.04), aco()); pux.position.set(4.92, y, -15.3); cena.add(pux); }
  const frisoG = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.012, 0.012), aco()); frisoG.position.set(5.2, 1.25, -15.31); cena.add(frisoG);
  for (const x of [2.0, 5.8]) { const fita = new THREE.Mesh(new THREE.BoxGeometry(0.035, ALT - 0.4, 0.02), mat(0xfff3d6, { em: 1.6 })); fita.position.set(x, ALT / 2, Z0 + 0.03); cena.add(fita); }
  const maquina = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.38), mat(0x27272a, { me: 0.75, ri: 0.28 })); maquina.position.set(2.75, 1.21, -15.7); cena.add(maquina);
  const luzMaq = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.02), mat(AMARELO, { em: 1.2 })); luzMaq.position.set(2.75, 1.36, -15.5); cena.add(luzMaq);
  for (let i = 0; i < 3; i++) { const x = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 14), mat(i % 2 ? AMARELO : BRANCO, { ri: 0.3 })); x.position.set(4.0 + i * 0.25, 1.0, -15.6); cena.add(x); }
  const ilha = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.92, 0.85), mat(0x232326, { ri: 0.55 })); ilha.position.set(3.9, 0.46, -13.5); cena.add(ilha);
  const tampoI = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 0.95), mat(0x2e2e31, { ri: 0.18, me: 0.1 })); tampoI.position.set(3.9, 0.945, -13.5); cena.add(tampoI);
  const fruteira = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.08, 18), mat(0xf4f4f5, { ri: 0.3 })); fruteira.position.set(3.7, 1.01, -13.5); cena.add(fruteira);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), mat(i % 2 ? 0xf59e0b : 0x84cc16, { ri: 0.5 })); f.position.set(3.64 + (i % 2) * 0.1, 1.07, -13.55 + Math.floor(i / 2) * 0.1); cena.add(f); }
  for (const x of [3.2, 3.9, 4.6]) {
    const b = new THREE.Group(); b.position.set(x, 0, -12.85); cena.add(b);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 20), mat(0x1b1b1d, { ri: 0.7 })); a.position.y = 0.72; b.add(a);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), mat(0xa1a1aa, { me: 0.85, ri: 0.22 })); h.position.y = 0.36; b.add(h);
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 20), mat(0xa1a1aa, { me: 0.85, ri: 0.22 })); pe.position.y = 0.01; b.add(pe);
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 20), mat(0xa1a1aa, { me: 0.85, ri: 0.22 })); anel.rotation.x = Math.PI / 2; anel.position.y = 0.3; b.add(anel);
  }
  const placaCopa = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.38), new THREE.MeshBasicMaterial({ map: texturaLetreiro('☕ COPA', '#0b0b0c', '#f5c400', 512, 136) })); placaCopa.position.set(3.9, 3.1, Z0 + 0.03); cena.add(placaCopa);
  // ── Decoração de convivência (referências do Felipe, 22/12) ──
  {
    const branco = mat(BRANCO, { ri: 0.4 });
    const corda = mat(0xf4f1ea, { ri: 0.9 });
    // 1) gramado com balanços de madeira e pufes cinza, na frente da sala de reunião
    const gram = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.06, 3.2), new THREE.MeshStandardMaterial({ map: texturaGrama(), roughness: 1 }));
    gram.position.set(-5.9, 0.03, -6.6); cena.add(gram);
    for (const [dx, dz] of [[-1.5, -0.5], [0.2, 0.6]]) {
      const b = new THREE.Group(); b.position.set(-5.9 + dx, 0, -6.6 + dz); cena.add(b);
      for (const sx of [-0.7, 0.7]) { const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, ALT, 8), branco); poste.position.set(sx, ALT / 2, 0); b.add(poste); }
      const trave = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), branco); trave.rotation.z = Math.PI / 2; trave.position.y = ALT - 0.05; b.add(trave);
      for (const sx of [-0.42, 0.42]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, ALT - 0.55, 5), corda); c.position.set(sx, (ALT + 0.5) / 2, 0); b.add(c); }
      const assento = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.38), madeira()); assento.position.y = 0.5; b.add(assento);
    }
    const pufeGeo = new THREE.SphereGeometry(0.4, 18, 12); pufeGeo.scale(1, 0.8, 1);
    for (const [x, z] of [[-7.9, -7.6], [-7.6, -5.7], [-4.0, -7.4]]) { const pf = new THREE.Mesh(pufeGeo, mat(0x6b7280, { ri: 0.75 })); pf.position.set(x, 0.32, z); pf.rotation.y = x; cena.add(pf); }
    // 2) arquibancada de madeira com almofadas, virada para o telão
    for (let i = 0; i < 3; i++) {
      const deg = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.42, 0.62), madeira()); deg.position.set(-11.3, 0.21 + i * 0.42, -7.2 + i * 0.62); deg.scale.y = 1 + i; deg.position.y = (0.42 * (i + 1)) / 2; cena.add(deg);
      for (let k = 0; k < 4; k++) { const alm = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.42), mat([AMARELO, 0xf97316, 0x9ca3af, PRETO][(k + i) % 4], { ri: 0.85 })); alm.position.set(-13.2 + k * 1.25, 0.42 * (i + 1) + 0.04, -7.2 + i * 0.62); cena.add(alm); }
    }
    // 3) cabine de madeira com banco amarelo (para conversar ou ligar)
    { const cab = new THREE.Group(); cab.position.set(-16.6, 0, -6.4); cena.add(cab);
      const mad = madeira();
      for (const sx of [-0.85, 0.85]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 1.3), mad); p.position.set(sx, 1.15, 0); cab.add(p); }
      const fundo = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.3, 0.08), mad); fundo.position.set(0, 1.15, -0.62); cab.add(fundo);
      const teto = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 1.3), mad); teto.position.set(0, 2.3, 0); cab.add(teto);
      const banco = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.5), mat(AMARELO, { ri: 0.6 })); banco.position.set(0, 0.48, -0.32); cab.add(banco);
      const enc = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 0.1), mat(AMARELO, { ri: 0.6 })); enc.position.set(0, 0.8, -0.55); cab.add(enc);
      const lum = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.12, 16), mat(0xfff3d6, { em: 1.4 })); lum.position.set(0, 2.2, 0); cab.add(lum); }
    // 4) jardim vertical na parede do fundo, entre o telão e a sala de reunião
    { const jv = new THREE.Group(); jv.position.set(-6.8, 0, Z0 + 0.06); cena.add(jv);
      const base = new THREE.Mesh(new THREE.PlaneGeometry(2.4, ALT - 0.3), mat(0x1f3d1f, { ri: 1 })); base.position.y = (ALT - 0.3) / 2 + 0.15; jv.add(base);
      const folhaGeo = new THREE.SphereGeometry(0.16, 8, 6); folhaGeo.scale(1, 0.8, 0.5);
      const folhas = new THREE.InstancedMesh(folhaGeo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), 130); const m4 = new THREE.Matrix4(); const cor = new THREE.Color();
      for (let i = 0; i < 130; i++) { m4.makeTranslation(-1.1 + Math.random() * 2.2, 0.3 + Math.random() * (ALT - 0.6), 0.05 + Math.random() * 0.08); folhas.setMatrixAt(i, m4); folhas.setColorAt(i, cor.setHSL(0.25 + Math.random() * 0.1, 0.5, 0.22 + Math.random() * 0.15)); }
      jv.add(folhas); }
    // 5) plantas penduradas sobre a ilha da copa
    for (const x of [3.2, 3.9, 4.6]) {
      const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.1, 4), aco()); fio.position.set(x, ALT - 0.55, -13.5); cena.add(fio);
      const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.2, 14), mat(x === 3.9 ? AMARELO : BRANCO, { ri: 0.5 })); vaso.position.set(x, ALT - 1.15, -13.5); cena.add(vaso);
      for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.5, 5), mat(0x3f7d3a, { ri: 0.8 })); f.position.set(x + Math.cos(k) * 0.12, ALT - 1.45, -13.5 + Math.sin(k) * 0.12); f.rotation.x = Math.PI; f.rotation.z = Math.cos(k) * 0.4; cena.add(f); }
    }
    // 6) sofás laranja e cinza com pufes coloridos, ao lado do gramado
    { const sl = sofa(AMARELO); sl.position.set(0.9, 0, -7.6); sl.rotation.y = Math.PI; cena.add(sl);
      const sc = sofa(0x1f1f22); sc.position.set(1.9, 0, -5.6); sc.rotation.y = -Math.PI / 2; cena.add(sc);
      const ab = new THREE.SphereGeometry(0.26, 14, 10); ab.scale(1, 0.75, 1);
      for (const [x, z, c] of [[0.4, -6.1, 0xf97316], [-0.4, -6.6, 0x84cc16], [0.2, -5.2, AMARELO]] as [number, number, number][]) { const pf = new THREE.Mesh(ab, mat(c, { ri: 0.85 })); pf.position.set(x, 0.2, z); cena.add(pf); } }
  }
  if (logoTfc) { const t = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4 * 262 / 480), new THREE.MeshBasicMaterial({ map: logoTfc, transparent: true })); t.position.set(-LARG / 2 + 0.03, 2.45, -3); t.rotation.y = Math.PI / 2; cena.add(t); }
  [[-21.8, -14.8], [-8, -14.8], [1.2, -14.6]].forEach(([x, z]) => cena.add(planta(x, z, 1.2)));
  [[-21.9, 13.9], [21.9, 13.9], [-11, 13.9], [0, 13.9], [11, 13.9], [-5.5, 14], [5.5, 14]].forEach(([x, z], k) => cena.add(planta(x, z, k < 2 ? 1.3 : 1.15, k % 2 === 0)));
  // ── Reforma de 23/12 (referências do Felipe): luz em LED, telas azuis, plantas grandes e descompressão com jogos ──
  {
    const led = mat(0xfff7e6, { em: 2.2, ri: 0.4 });
    const ledAm = mat(AMARELO, { em: 1.6, ri: 0.4 });
    const barra = (comp: number, x: number, y: number, z: number, rotY = 0, rotZ = 0, m: THREE.Material = led) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(comp, 0.05, 0.05), m); b.position.set(x, y, z); b.rotation.set(0, rotY, rotZ); b.userData.semSombra = true; cena.add(b); return b;
    };
    // linhas de luz nas paredes grafite: uma corrida no alto e traços em ângulo, como nas fotos
    barra(LARG - 16, 8, ALT - 0.25, Z0 + 0.04);
    barra(Z1 - Z0, -LARG / 2 + 0.04, ALT - 0.25, (Z0 + Z1) / 2, Math.PI / 2);
    for (const [x, y, r] of [[10.5, 2.2, 0.5], [13.4, 1.6, -0.5], [-3.4, 2.4, 0.42]]) barra(2.6, x, y, Z0 + 0.04, 0, r, ledAm);
    for (const [z, y, r] of [[9.5, 2.3, 0.45], [12.2, 1.5, -0.45]]) { const b = barra(2.4, -LARG / 2 + 0.04, y, z, Math.PI / 2); b.rotation.x = r; }
    // trilhos de luz suspensos sobre o corredor (de cima parecem as linhas de LED do teto)
    for (const z of [-4.6, -2.4]) { const b = barra(LARG - 6, 0, ALT - 0.1, z); b.scale.set(1, 0.5, 0.6); }
    // parede de telas azuis (sala de controle) na lateral esquerda, perto da fachada
    const telas = new THREE.Group(); telas.position.set(-LARG / 2 + 0.06, 0, 11.0); telas.rotation.y = Math.PI / 2; cena.add(telas);
    const moldura = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.1, 0.06), mat(0x0a0a0c, { ri: 0.4 })); moldura.position.y = 1.85; telas.add(moldura);
    for (let i = 0; i < 6; i++) {
      const t = new THREE.Mesh(new THREE.PlaneGeometry(1.68, 0.94), new THREE.MeshBasicMaterial({ map: texturaPainelDados(i + 3) }));
      t.position.set(-1.75 + (i % 3) * 1.75, 2.35 - Math.floor(i / 3) * 1.0, 0.035); telas.add(t);
    }
    const brilho = new THREE.PointLight(0x38bdf8, 3, 6, 2); brilho.position.set(-LARG / 2 + 1.2, 1.9, 11); cena.add(brilho);
    // plantas grandes em vasos junto à fachada e nos cantos
    [[-22, 7], [-22, 3.4], [22, -1], [22, 4], [22, 9], [-7.5, 13.9], [7.5, 13.9], [16.5, 13.9]].forEach(([x, z], k) => cena.add(planta(x, z, 1.45, k % 2 === 1)));

    // Descompressão moderna: fliperamas, pebolim, geladeira de bebidas, máquina de lanches e letreiro em neon
    const fliperama = (x: number, z: number, rot: number, titulo: string, cor: string) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; cena.add(g);
      const corpo = mat(0x111114, { ri: 0.45, me: 0.2 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.05, 0.7), corpo); base.position.y = 0.525; g.add(base);
      const topo = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 0.5), corpo); topo.position.set(0, 1.47, -0.1); g.add(topo);
      const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.7), new THREE.MeshBasicMaterial({ map: texturaFliperama(titulo, cor) })); tela.position.set(0, 1.45, 0.155); tela.rotation.x = -0.18; g.add(tela);
      const painel = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.34), mat(cor, { ri: 0.4, em: 0.25 })); painel.position.set(0, 1.08, 0.2); painel.rotation.x = 0.3; g.add(painel);
      for (const [bx, bc] of [[-0.16, 0xf43f5e], [0.06, 0x38bdf8], [0.18, AMARELO]] as const) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 12), mat(bc, { em: 0.6 })); bt.position.set(bx, 1.12, 0.22); g.add(bt); }
      for (const sx of [-0.36, 0.36]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.9, 0.02), mat(cor, { em: 1.8 })); l.position.set(sx, 0.95, 0.35); l.userData.semSombra = true; g.add(l); }
    };
    fliperama(-22.35, -14.9, Math.PI / 2, 'TIGRE', '#f5c400');
    fliperama(-22.35, -13.95, Math.PI / 2, 'GOL!', '#38bdf8');
    fliperama(-16.95, -15.45, 0, 'RETRÔ', '#f43f5e');
    // pebolim
    { const p = new THREE.Group(); p.position.set(-16.3, 0, -13.9); cena.add(p);
      const caixa = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.28, 0.72), madeira()); caixa.position.y = 0.82; p.add(caixa);
      const campo = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.6), new THREE.MeshStandardMaterial({ map: texturaGrama(), roughness: 0.9 })); campo.rotation.x = -Math.PI / 2; campo.position.y = 0.97; p.add(campo);
      for (const [x, z] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) { const pe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), mat(PRETO)); pe.position.set(x, 0.35, z); p.add(pe); }
      for (let i = 0; i < 6; i++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 6), aco()); v.rotation.x = Math.PI / 2; v.position.set(-0.5 + i * 0.2, 1.0, 0); p.add(v);
        for (let j = 0; j < 3; j++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.04), mat(i % 2 ? AMARELO : PRETO)); b.position.set(-0.5 + i * 0.2, 0.95, -0.18 + j * 0.18); p.add(b); }
        const pu = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 8), mat(PRETO)); pu.rotation.x = Math.PI / 2; pu.position.set(-0.5 + i * 0.2, 1.0, i % 2 ? 0.55 : -0.55); p.add(pu); } }
    // geladeira de bebidas com porta de vidro e máquina de lanches
    { const gel = new THREE.Group(); gel.position.set(-15.95, 0, -15.5); cena.add(gel);
      const caixa = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.0, 0.7), mat(0x0f0f12, { ri: 0.4, me: 0.3 })); caixa.position.y = 1.0; gel.add(caixa);
      const dentro = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1.7), mat(0xeaf6ff, { em: 0.9 })); dentro.position.set(0, 1.02, 0.352); gel.add(dentro);
      for (let f = 0; f < 5; f++) for (let k = 0; k < 5; k++) { const lt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.17, 10), mat([AMARELO, 0xef4444, 0x22c55e, 0x0ea5e9, PRETO][(f + k) % 5], { ri: 0.3, me: 0.5 })); lt.position.set(-0.24 + k * 0.12, 0.35 + f * 0.33, 0.3); gel.add(lt); }
      const vid = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.8), new THREE.MeshStandardMaterial({ color: 0xdcecf3, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.3 })); vid.position.set(0, 1.0, 0.362); gel.add(vid);
      const vend = new THREE.Group(); vend.position.set(-15.0, 0, -15.5); cena.add(vend);
      const cv = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.95, 0.75), mat(AMARELO, { ri: 0.45 })); cv.position.y = 0.975; vend.add(cv);
      const vit = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 1.3), mat(0x1b1b1f, { ri: 0.2 })); vit.position.set(-0.1, 1.15, 0.377); vend.add(vit);
      for (let f = 0; f < 5; f++) for (let k = 0; k < 4; k++) { const sn = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.04), mat([0xf97316, 0xef4444, 0x3b82f6, 0xa3e635][(f * 3 + k) % 4], { ri: 0.5 })); sn.position.set(-0.3 + k * 0.135, 0.62 + f * 0.24, 0.36); vend.add(sn); }
      const tecl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.5), mat(0x111114, { em: 0.2 })); tecl.position.set(0.3, 1.25, 0.378); vend.add(tecl); }
    // mesinha de lanches com pipoca e pizza perto dos pufes
    { const ml = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 28), mat(PRETO, { ri: 0.35 })); ml.position.set(-19.0, 0.42, -12.3); cena.add(ml);
      const pm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.4, 10), aco()); pm.position.set(-19.0, 0.2, -12.3); cena.add(pm);
      const pipoca = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.18, 14), mat(0xef4444, { ri: 0.6 })); pipoca.position.set(-19.15, 0.53, -12.25); cena.add(pipoca);
      const pip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xfff3c4, { ri: 0.9 })); pip.position.set(-19.15, 0.62, -12.25); cena.add(pip);
      const pizza = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.025, 24), mat(0xf59e0b, { ri: 0.8 })); pizza.position.set(-18.85, 0.455, -12.4); cena.add(pizza); }
    // letreiro em neon sobre os fliperamas
    const neon = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.5), new THREE.MeshBasicMaterial({ map: texturaLetreiro('GAME ON ⚡', '#0b0b0c', '#f5c400', 1024, 232) }));
    neon.position.set(-LARG / 2 + 0.05, 2.75, -14.4); neon.rotation.y = Math.PI / 2; cena.add(neon);
    const luzGame = new THREE.PointLight(0xf5c400, 2.2, 6, 2); luzGame.position.set(-20.5, 2.4, -14); cena.add(luzGame);
  }
  // Recepção: balcão de mármore com o filete amarelo, poltronas e mesinha (perto da fachada, à esquerda)
  { const marmore = new THREE.MeshStandardMaterial({ map: texturaMarmore(), roughness: 0.18, metalness: 0.02 });
    const balcao = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.08, 0.75), marmore); balcao.position.set(-17.6, 0.54, 13.6); cena.add(balcao);
    const tampoB = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.05, 0.85), marmore); tampoB.position.set(-17.6, 1.1, 13.6); cena.add(tampoB);
    const filB = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.04, 0.01), mat(AMARELO, { em: 0.4 })); filB.position.set(-17.6, 0.9, 13.22); cena.add(filB);
    const monB = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.38, 0.03), mat(0x101012, { ri: 0.35 })); monB.position.set(-18.1, 1.35, 13.75); cena.add(monB);
    const vasoB = planta(-16.6, 13.6, 0.4); vasoB.position.y = 1.12; cena.add(vasoB);
    const tapeteR = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.0), mat(0xd8d0c2, { ri: 1 })); tapeteR.rotation.x = -Math.PI / 2; tapeteR.position.set(-13.4, 0.009, 13.6); tapeteR.userData.soRecebe = true; cena.add(tapeteR);
    const poltrona = (x: number, rot: number) => {
      const g = new THREE.Group(); g.position.set(x, 0, 13.6); g.rotation.y = rot; cena.add(g);
      const m = mat(AMARELO, { ri: 0.9, me: 0 });
      const as = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.3, 0.78), m); as.position.y = 0.32; g.add(as);
      const enc = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.16), m); enc.position.set(0, 0.62, -0.32); g.add(enc);
      for (const sx of [-0.4, 0.4]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.78), m); b.position.set(sx, 0.4, 0); g.add(b); }
      for (const [px, pz] of [[-0.33, -0.3], [0.33, -0.3], [-0.33, 0.3], [0.33, 0.3]]) { const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.17, 6), madeira()); pe.position.set(px, 0.085, pz); g.add(pe); }
    };
    poltrona(-14.4, Math.PI / 2); poltrona(-12.4, -Math.PI / 2);
    const mesaR = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 28), madeira()); mesaR.position.set(-13.4, 0.45, 13.6); cena.add(mesaR);
    const peR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.43, 10), aco()); peR.position.set(-13.4, 0.22, 13.6); cena.add(peR);
    const xic = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.08, 12), mat(0xffffff, { ri: 0.3 })); xic.position.set(-13.3, 0.51, 13.55); cena.add(xic);
  }
  // mesinha lateral do sofá do lounge
  { const ml = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 24), madeira()); ml.position.set(-13.95, 0.5, -12.4); cena.add(ml);
    const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.48, 8), aco()); pl.position.set(-13.95, 0.24, -12.4); cena.add(pl); }
  // raio do logo em grande, preso na parede branca da esquerda
  { const forma = new THREE.Shape([[0, 0.5], [0.22, 0.05], [0.08, 0.05], [0.18, -0.5], [-0.12, -0.02], [0.03, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)));
    const raioP = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.08, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01 }), mat(AMARELO, { me: 0.3, ri: 0.35, em: 0.1 }));
    raioP.scale.setScalar(2.4); raioP.position.set(-LARG / 2 + 0.02, 1.9, 6.5); raioP.rotation.y = Math.PI / 2; cena.add(raioP); }

  // ── Postos ──
  const postos: Posto[] = [];
  // quem tem aparência fixa não entra na contagem, para não mudar o visual (e o retrato) de quem já estava
  const fixos = new Set(agentes.filter((x) => x.aparencia !== undefined).map((x) => x.id));
  const colocar = (a: AgenteEscritorio, x: number, z: number) => { const p = montarPosto(a, a.id === 'claude' ? 8 : a.aparencia ?? postos.filter((x) => x.id !== 'claude' && !fixos.has(x.id)).length); p.grupo.position.set(x, 0, z); postos.push(p); cena.add(p.grupo); return p; };
  const salasAlvo: THREE.Mesh[] = [];
  const centrosSetor: Record<string, THREE.Vector3> = {};

  // Presidência (canto do fundo, à direita): a sala do Felipe
  const pres = salaDeVidro(9, 7.4, 'PRESIDÊNCIA · FELIPE', AMARELO, 3.2, { ripado: true, pisoMadeira: true, forro: true }); pres.position.set(17.8, 0, -12.2); cena.add(pres);
  const salaChefe = new THREE.Group(); salaChefe.position.set(17.8, 0, -12.2); cena.add(salaChefe);
  const tapete = new THREE.Mesh(new THREE.CircleGeometry(2, 48), mat(0x111111, { ri: 0.9 })); tapete.rotation.x = -Math.PI / 2; tapete.position.set(0, 0.035, 0.6); salaChefe.add(tapete);
  const anelTap = new THREE.Mesh(new THREE.RingGeometry(1.86, 2, 48), mat(AMARELO, { em: 0.4 })); anelTap.rotation.x = -Math.PI / 2; anelTap.position.set(0, 0.055, 0.6); salaChefe.add(anelTap);
  const mesaChefe = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.1, 1.3), mat(PRETO, { ri: 0.2, me: 0.5 })); mesaChefe.position.set(0, 0.95, 0.4); salaChefe.add(mesaChefe);
  const frenteMesa = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.85, 0.06), mat(AMARELO, { me: 0.6, ri: 0.3, em: 0.1 })); frenteMesa.position.set(0, 0.48, 1.04); salaChefe.add(frenteMesa);
  for (const x of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 1.2), mat(PRETO)); p.position.set(x, 0.45, 0.4); salaChefe.add(p); }
  const trono = new THREE.Group(); trono.position.set(0, 0, -0.75); salaChefe.add(trono);
  { const tm = mat(PRETO, { ri: 0.4 });
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.85), tm); a.position.y = 0.55; trono.add(a);
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.35, 0.14), tm); e.position.set(0, 1.2, -0.38); trono.add(e);
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.35, 0.15), mat(AMARELO, { em: 0.3 })); f.position.set(0, 1.2, -0.38); trono.add(f);
    const pe = new THREE.Mesh(G.pe, mat(0x9ca3af, { me: 0.7 })); pe.position.y = 0.3; trono.add(pe);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 20), mat(0x27272a)); b.position.y = 0.05; trono.add(b); }
  const ouro = mat(AMARELO, { me: 0.85, ri: 0.25, em: 0.15 });
  const taca = new THREE.Group(); taca.position.set(1.25, 1.0, 0.3); salaChefe.add(taca);
  { const copo = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.08, 0.32, 16, 1, true), ouro); copo.position.y = 0.36; taca.add(copo);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), ouro); h.position.y = 0.12; taca.add(h);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.22), mat(PRETO)); p.position.y = 0.03; taca.add(p);
    for (const s of [-1, 1]) { const al = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 6, 12, Math.PI), ouro); al.position.set(s * 0.22, 0.38, 0); al.rotation.z = s * Math.PI / 2; taca.add(al); } }
  const bolaMesa = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true })); bolaMesa.position.set(-1.25, 1.14, 0.3); salaChefe.add(bolaMesa);
  const placarTex = canvasTex(768, 300, () => null);
  const placar = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.59), new THREE.MeshBasicMaterial({ map: placarTex.tex })); placar.position.set(0, 1.4, 0.05); salaChefe.add(placar);
  const desenharPlacar = (trab: number, total: number, dir: number) => {
    const c = placarTex.c; c.fillStyle = '#050505'; c.fillRect(0, 0, 768, 300);
    c.strokeStyle = '#f5c400'; c.lineWidth = 8; c.strokeRect(6, 6, 756, 288);
    c.fillStyle = '#f5c400'; c.font = '900 34px Arial Black, Arial'; c.fillText('PLACAR DA EQUIPE', 32, 58);
    c.fillStyle = '#fff'; c.font = '900 120px Arial Black, Arial'; c.fillText(`${trab}/${total}`, 32, 190);
    c.fillStyle = '#22c55e'; c.font = '700 30px Arial'; c.fillText('trabalhando agora', 36, 240);
    if (!op.publico) { c.fillStyle = '#fde047'; c.font = '900 84px Arial Black, Arial'; c.fillText(String(dir), 560, 190);
      c.font = '700 28px Arial'; c.fillText('direções', 540, 240); c.fillText('abertas', 552, 272); }
    placarTex.tex.needsUpdate = true;
  };
  desenharPlacar(op.publico ? agentes.length : 0, agentes.length, 0);
  const sofaChefe = sofa(); sofaChefe.position.set(-3, 0, -2.6); salaChefe.add(sofaChefe);
  salaChefe.add(planta(3.8, -3, 1.1));
  // camisa emoldurada (número 1, preta e amarela)
  const quadro = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), new THREE.MeshBasicMaterial({ map: texturaCamisa('#0b0b0c', 1) })); quadro.position.set(4.46, 1.9, 0.5); quadro.rotation.y = -Math.PI / 2; salaChefe.add(quadro);
  // Felipe sentado no trono, atrás da mesa (só a pessoa: a mesa dele já é a da presidência)
  const felipe = montarPosto({ id: 'felipe', nome: 'Felipe', cargo: 'Chefe da redação', cor: '#0b0b0c', numero: 1, acessorio: 'coroa', status: 'trabalhando' } as AgenteEscritorio, 5);
  felipe.grupo.children.forEach((c) => { if (c !== felipe.corpo) c.visible = false; });
  felipe.halo.visible = false;
  felipe.grupo.position.set(17.8, 0, -12.2 + 0.67); cena.add(felipe.grupo);
  felipe.corpo.position.y = 1.0;
  const alvoChefe = new THREE.Mesh(new THREE.BoxGeometry(9, 3.2, 7.4), new THREE.MeshBasicMaterial({ visible: false })); alvoChefe.position.set(17.8, 1.6, -12.2); alvoChefe.userData.id = 'chefe'; cena.add(alvoChefe); salasAlvo.push(alvoChefe);
  const ancoraChefe = new THREE.Object3D(); ancoraChefe.position.set(17.8, 0.3, -7.9); cena.add(ancoraChefe);

  // Diretoria (ao lado da presidência) + gabinete em baias na frente
  const dirSup = agentes.find((a) => a.setor === 'diretoria' && a.supervisor);
  const salaDir = salaDeVidro(6.4, 5.4, 'DIRETORIA', AMARELO, 2.9, { quadros: 3, pisoMadeira: true }); salaDir.position.set(8.8, 0, -13.2); cena.add(salaDir);
  // 01/01/2027: Helena senta na mesa ao lado do Guto, dentro da sala da Diretoria (duas mesas lado a lado)
  const helena = agentes.find((a) => a.id === 'helena');
  if (dirSup) colocar(dirSup, helena ? 7.4 : 8.8, -11.6);
  if (helena) colocar(helena, 10.2, -11.6);
  const gabinete = agentes.filter((a) => a.setor === 'diretoria' && !a.supervisor && a.id !== 'helena');
  gabinete.forEach((a, i) => colocar(a, 6.6 + i * 4.4, -6.2));
  if (gabinete.length > 1) { const d = divisoria(2.6, Math.PI / 2); d.position.set(8.8, 0, -7); cena.add(d); }
  centrosSetor.diretoria = new THREE.Vector3(8.8, 0, -9);

  // Sala de reunião (vidro), entre o lounge e a diretoria
  const REU = new THREE.Vector3(-1.6, 0, -12.4);
  const salaReu = salaDeVidro(7.6, 6.4, 'SALA DE REUNIÃO', AMARELO, 2.9, { acustico: true, forro: true }); salaReu.position.copy(REU); cena.add(salaReu);
  const mesaReu = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.07, 1.6), madeira()); mesaReu.position.set(REU.x, 0.76, REU.z); cena.add(mesaReu);
  const tiraReu = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.012, 0.18), mat(AMARELO, { em: 0.2 })); tiraReu.position.set(REU.x, 0.81, REU.z); cena.add(tiraReu);
  for (const x of [-1.9, 1.9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 1.2), mat(PRETO)); p.position.set(REU.x + x, 0.37, REU.z); cena.add(p); }
  const tvReu = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.35), new THREE.MeshBasicMaterial({ map: texturaLetreiro('  PAUTA DO DIA ⚡', '#0b0b0c', '#f5c400', 1024, 576) })); tvReu.position.set(REU.x, 1.8, REU.z - 3.15); cena.add(tvReu);

  // Reunião Executiva: a sala inteira abre as atas; a moldura de luz no teto pulsa quando há ata não lida
  const alvoReu = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3, 6.4), new THREE.MeshBasicMaterial({ visible: false })); alvoReu.position.set(REU.x, 1.5, REU.z); alvoReu.userData.id = 'reuniao'; cena.add(alvoReu); salasAlvo.push(alvoReu);
  const ancoraReu = new THREE.Object3D(); ancoraReu.position.set(REU.x, 3.5, REU.z + 3.2); cena.add(ancoraReu);
  const luzAtaMat = mat(0x7cff3a, { em: 2 }).clone(), luzAta = new THREE.Group(); luzAta.visible = false; cena.add(luzAta);
  for (const [w, d, x, z] of [[7.8, 0.12, 0, 3.25], [7.8, 0.12, 0, -3.25], [0.12, 6.6, 3.85, 0], [0.12, 6.6, -3.85, 0]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), luzAtaMat); b.position.set(REU.x + x, 3.05, REU.z + z); b.userData.semSombra = true; luzAta.add(b);
  }

  // aquário amarelo (reforma de 23/12): piso e parede do fundo da sala de reunião em amarelo, com luminárias pendentes
  { const pisoA = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 6.2), mat(AMARELO, { ri: 0.55 })); pisoA.rotation.x = -Math.PI / 2; pisoA.position.set(REU.x, 0.011, REU.z); pisoA.userData.soRecebe = true; cena.add(pisoA);
    const tapA = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.6), mat(0x2a2a2d, { ri: 1 })); tapA.rotation.x = -Math.PI / 2; tapA.position.set(REU.x, 0.013, REU.z); tapA.userData.soRecebe = true; cena.add(tapA);
    for (const dx of [-1.4, 0, 1.4]) {
      const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.4, 4), mat(PRETO)); fio.position.set(REU.x + dx, 2.75, REU.z); fio.userData.semSombra = true; cena.add(fio);
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide })); cup.position.set(REU.x + dx, 2.05, REU.z); cup.userData.semSombra = true; cena.add(cup);
      const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.2, 18), mat(0xffe9b0, { em: 2.5 })); lamp.rotation.x = Math.PI / 2; lamp.position.set(REU.x + dx, 2.04, REU.z); cena.add(lamp);
    }
  }
  // Pontos para onde as equipes vão quando você manda (cada um com a direção para onde olham)
  const vagas: Record<Exclude<Destino, 'mesa'>, { p: THREE.Vector3; rot: number; senta?: boolean }[]> = { telao: [], reuniao: [], chefe: [], lounge: [], cafe: [] };
  for (let i = 0; i < 21; i++) { const f = Math.floor(i / 7), c = i % 7; vagas.telao.push({ p: new THREE.Vector3(-14.6 + c * 1.15 + (f % 2) * 0.5, 0, -11.6 + f * 1.2), rot: Math.PI }); }
  for (let i = 0; i < 5; i++) { vagas.reuniao.push({ p: new THREE.Vector3(REU.x - 1.8 + i * 0.9, 0, REU.z - 1.2), rot: 0, senta: true }); vagas.reuniao.push({ p: new THREE.Vector3(REU.x - 1.8 + i * 0.9, 0, REU.z + 1.2), rot: Math.PI, senta: true }); }
  vagas.reuniao.push({ p: new THREE.Vector3(REU.x - 2.8, 0, REU.z), rot: Math.PI / 2 }, { p: new THREE.Vector3(REU.x + 2.8, 0, REU.z), rot: -Math.PI / 2 });
  for (const v of vagas.reuniao.slice(0, 10)) { const c = cadeira(); c.position.set(v.p.x, 0, v.p.z - Math.cos(v.rot) * 0.03); c.rotation.y = v.rot; cena.add(c); }
  for (let i = 0; i < 9; i++) vagas.reuniao.push({ p: new THREE.Vector3(REU.x - 3 + i * 0.75, 0, REU.z + 4.2), rot: Math.PI });
  // Sala do Felipe: quem você chama entra pela porta e senta nas cadeiras de frente para a sua mesa
  for (const x of [-1.35, -0.45, 0.45, 1.35]) vagas.chefe.push({ p: new THREE.Vector3(17.8 + x, 0, -12.2 + 2.05), rot: Math.PI, senta: true });
  for (const v of vagas.chefe.slice(0, 4)) { const c = cadeira(); c.position.set(v.p.x, 0, v.p.z + 0.03); c.rotation.y = v.rot; cena.add(c); }
  for (const [x, z] of [[-3.4, 1.4], [-3.4, 2.4], [3.4, 1.4], [3.4, 2.4], [-2.4, 3.0], [2.4, 3.0], [-3.6, -0.4], [3.6, -0.4]]) {
    vagas.chefe.push({ p: new THREE.Vector3(17.8 + x, 0, -12.2 + z), rot: Math.atan2(-x, -(z - 0.4)) });
  }
  for (let i = 0; i < 12; i++) { const f = Math.floor(i / 6), c = i % 6; vagas.chefe.push({ p: new THREE.Vector3(14.8 + c * 1.1 + (f % 2) * 0.5, 0, -7 + f * 1.15), rot: Math.PI }); }
  for (const [x, z] of [[-20.8, -13.4], [-19.6, -13.1], [-18.4, -13.4], [-21.4, -12.2], [-17.8, -12.2]]) vagas.lounge.push({ p: new THREE.Vector3(x, 0, z), rot: Math.PI, senta: true });
  for (const x of [-16, -15.4, -14.8]) vagas.lounge.push({ p: new THREE.Vector3(x, 0, -12.2), rot: 0, senta: true });
  for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2; vagas.lounge.push({ p: new THREE.Vector3(-17.5 + Math.cos(a) * 2.3, 0, -9.2 + Math.sin(a) * 1.7), rot: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
  for (const x of [3.2, 3.9, 4.6]) vagas.cafe.push({ p: new THREE.Vector3(x, 0, -12.3), rot: Math.PI });
  for (const x of [2.9, 3.55, 4.25, 4.9]) vagas.cafe.push({ p: new THREE.Vector3(x, 0, -11.4), rot: Math.PI });
  for (const z of [-13.1, -13.9]) { vagas.cafe.push({ p: new THREE.Vector3(2.5, 0, z), rot: Math.PI / 2 }); vagas.cafe.push({ p: new THREE.Vector3(5.3, 0, z), rot: -Math.PI / 2 }); }
  for (const x of [3.2, 4.6]) vagas.cafe.push({ p: new THREE.Vector3(x, 0, -10.5), rot: Math.PI });


  // Setores: sala do supervisor ao fundo, baias com divisórias baixas na frente
  const outros = setores.filter((s) => s.id !== 'diretoria');
  outros.forEach((s, i) => {
    const cx = -16.5 + i * 11;
    const sup = agentes.find((a) => a.setor === s.id && a.supervisor);
    const sala = salaDeVidro(5.2, 4, `SUPERVISÃO · ${s.nome.toUpperCase()}`.slice(0, 30), s.cor, 2.7); sala.position.set(cx, 0, 0.6); cena.add(sala);
    if (sup) colocar(sup, cx, 1.7);
    const time = agentes.filter((a) => a.setor === s.id && !a.supervisor);
    // com 7 ou mais na equipe, as fileiras ficam mais juntas para caber a terceira antes da fachada
    const passoFila = time.length + (op.vagas ?? []).filter((v) => v.setor === s.id).length > 6 ? 3.4 : 4.4;
    // com passo de 3,4 a primeira fileira começa mais perto da divisória e a última fica longe da parede da frente (z 15)
    const zFila0 = passoFila === 3.4 ? 5.6 : 6.6;
    const vagasSetor = (op.vagas ?? []).filter((v) => v.setor === s.id).slice(0, Math.max(0, 6 - time.length));
    // 10 ou mais no setor: quatro colunas mais juntas, senão a última fileira passa da parede da frente (z 15)
    const colunas = time.length + vagasSetor.length > 9 ? 4 : 3;
    const passoCol = colunas === 4 ? 2.5 : 3.4;
    const postoSetor = (j: number) => ({ x: cx + ((j % colunas) - (colunas - 1) / 2) * passoCol, z: zFila0 + Math.floor(j / colunas) * passoFila });
    time.forEach((a, j) => { const p = postoSetor(j); colocar(a, p.x, p.z); });
    vagasSetor.forEach((v, k) => { const p = postoSetor(time.length + k); const m = montarVaga(v.titulo); m.position.set(p.x, 0, p.z); cena.add(m); });
    // divisórias baixas: entre as colunas e nas costas de cada fileira
    const filas = Math.max(1, Math.ceil((time.length + vagasSetor.length) / colunas));
    for (let f = 0; f < filas; f++) {
      const zf = zFila0 + f * passoFila;
      jardineira(cena, cx, zf - 2.35, 10.2);
      { const l = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.022, 0.03), mat(0xfff7e6, { em: 1.4, ri: 0.4 })); l.position.set(cx, ALT - 0.35, zf - 0.2); l.userData.semSombra = true; cena.add(l); }
      for (const dx of [-1.7, 1.7]) { const d = divisoria(2.4, Math.PI / 2); d.position.set(cx + dx, 0, zf - 0.95); cena.add(d); }
    }
    const nomeChao = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.7), new THREE.MeshStandardMaterial({ map: texturaChao(s.nome.toUpperCase()), transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 }));
    nomeChao.rotation.x = -Math.PI / 2; nomeChao.position.set(cx + 0.2, 0.01, 3.25); cena.add(nomeChao);
    centrosSetor[s.id] = new THREE.Vector3(cx, 0, 5);
  });

  // ── Mezanino de Marketing & Patrocínios (27/12): 2º pavimento sobre a parede do fundo, entre a sala de reunião e a Sala do Felipe ──
  // Só entra 0,8 m sobre o andar (o resto se apoia num anexo atrás do prédio): não cobre nenhuma sala, mesa nem pessoa.
  const VAO_CFO: [number, number] = [-17.95, -16.25]; // passarela para a Diretoria Financeira, no alto da escada
  const MZ = { x0: 2.4, x1: 13.7, z0: -23, z1: -15.2, y: 3.95 };
  const equipeMkt: Posto[] = [];
  {
    const ROXO = 0x9d2bff, LIMAO = 0xb6ff1a;
    const g = new THREE.Group(); g.position.y = MZ.y; cena.add(g);
    const larg = MZ.x1 - MZ.x0, prof = MZ.z1 - MZ.z0, mx = (MZ.x0 + MZ.x1) / 2, mz = (MZ.z0 + MZ.z1) / 2;
    const roxo = mat(ROXO, { em: 1.9, ri: 0.4 }), limao = mat(LIMAO, { em: 1.5, ri: 0.4 }), grafite = mat(0x17171b, { ri: 0.55, me: 0.3 });
    const bloco = (w: number, h: number, p: number, x: number, y: number, z: number, m: THREE.Material, pai: THREE.Object3D = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), m); b.position.set(x, y, z); pai.add(b); return b; };
    const led = (w: number, h: number, p: number, x: number, y: number, z: number, m: THREE.Material, pai: THREE.Object3D = g) => { const b = bloco(w, h, p, x, y, z, m, pai); b.userData.semSombra = true; return b; };
    // laje grafite, piso de madeira clara com o tapete grafite do lounge, pilares pretos e o anexo do prédio que segura tudo
    bloco(larg, 0.3, prof, mx, -0.16, mz, grafite);
    const tabua = texturaMadeira([214, 178, 134]); tabua.repeat.set(larg / 2.4, prof / 2.4);
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(larg, prof), new THREE.MeshStandardMaterial({ map: tabua, roughness: 0.42 })); piso.rotation.x = -Math.PI / 2; piso.position.set(mx, 0.004, mz); piso.userData.soRecebe = true; g.add(piso);
    const tapeteM = new THREE.Mesh(new THREE.PlaneGeometry(larg - 2.6, 3), mat(0x2b2c31, { ri: 0.95 })); tapeteM.rotation.x = -Math.PI / 2; tapeteM.position.set(mx - 1.1, 0.012, MZ.z1 - 1.75); tapeteM.userData.soRecebe = true; g.add(tapeteM);
    for (const x of [MZ.x0 + 0.2, 5.45, 9, MZ.x1 - 0.2]) { bloco(0.18, MZ.y - 0.3, 0.18, x, -MZ.y / 2 - 0.15, MZ.z1 + 0.12, aco()); bloco(0.18, MZ.y - 0.3, 0.18, x, -MZ.y / 2 - 0.15, MZ.z0 + 0.3, aco()); }
    const anexoT = fachadaTex.clone(); anexoT.repeat.set(larg / 7.2, -SOLO / 14.4); anexoT.needsUpdate = true;
    const anexoM = new THREE.MeshStandardMaterial({ map: anexoT, roughness: 0.22, metalness: 0.35 }), topoM = mat(0xe9e6e0, { ri: 0.9 }), zA = Z0 - 0.5;
    const anexo: THREE.Mesh = bloco(larg + 0.4, -SOLO, zA - MZ.z0 + 0.3, mx, SOLO / 2 - MZ.y, (zA + MZ.z0 - 0.3) / 2, topoM); anexo.material = [anexoM, anexoM, topoM, topoM, anexoM, anexoM];
    // paredes do fundo (norte e oeste), baixas o bastante para a vista de cima entrar
    const AP = 2.7;
    bloco(larg, AP, 0.16, mx, AP / 2, MZ.z0 + 0.08, grafite); bloco(0.16, AP, prof, MZ.x0 + 0.08, AP / 2, mz, mat(0x2b1450, { ri: 0.6 }));
    led(larg, 0.05, 0.05, mx, AP + 0.03, MZ.z0 + 0.14, roxo); led(0.05, 0.05, prof, MZ.x0 + 0.14, AP + 0.03, mz, limao);
    // guarda-corpo de vidro com fita roxa em cima e limão no pé; na frente há o vão da escada
    const vidro = new THREE.MeshStandardMaterial({ color: 0xd9c8ff, transparent: true, opacity: 0.2, roughness: 0.03, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
    const guarda = (x0: number, z0: number, x1: number, z1: number, pai: THREE.Object3D = g) => {
      const comp = Math.hypot(x1 - x0, z1 - z0), gg = new THREE.Group(); gg.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); gg.rotation.y = -Math.atan2(z1 - z0, x1 - x0); pai.add(gg);
      const v = new THREE.Mesh(new THREE.PlaneGeometry(comp, 1), vidro); v.position.y = 0.54; gg.add(v);
      led(comp, 0.05, 0.06, 0, 1.06, 0, roxo, gg); led(comp, 0.05, 0.07, 0, 0.03, 0, limao, gg);
      const n = Math.max(1, Math.round(comp / 1.9)); for (let k = 0; k <= n; k++) bloco(0.04, 1.04, 0.04, -comp / 2 + (k * comp) / n, 0.52, 0, aco(), gg);
    };
    const ESC = { x0: 12.12, x1: 13.2, z0: -10.3, z1: MZ.z1 }; // no corredor livre entre a Diretoria e a Sala do Felipe
    guarda(MZ.x0, MZ.z1, ESC.x0, MZ.z1); guarda(ESC.x1, MZ.z1, MZ.x1, MZ.z1); guarda(MZ.x1, MZ.z0, MZ.x1, VAO_CFO[0]); guarda(MZ.x1, VAO_CFO[1], MZ.x1, MZ.z1);
    led(larg, 0.06, 0.04, mx, -0.16, MZ.z1 + 0.02, limao); led(0.04, 0.06, prof, MZ.x1 + 0.02, -0.16, mz, roxo);

    // escada metálica: longarinas de aço, degraus vazados com fio de luz e guarda-corpo de vidro inclinado
    const ex = (ESC.x0 + ESC.x1) / 2, el_ = ESC.x1 - ESC.x0, N = 20, run = ESC.z1 - ESC.z0, comp = Math.hypot(run, MZ.y), inc = Math.atan2(MZ.y, run); // run negativo: a escada sobe para o fundo
    const esc = new THREE.Group(); cena.add(esc);
    for (let k = 1; k < N; k++) { const y = (k / N) * MZ.y, z = ESC.z0 + ((k - 0.5) / N) * run; bloco(el_, 0.045, 0.3, ex, y, z, mat(0x3a3b40, { me: 0.75, ri: 0.3 }), esc); led(el_ - 0.1, 0.018, 0.018, ex, y + 0.012, z + 0.15, k % 2 ? roxo : limao, esc); }
    for (const x of [ESC.x0, ESC.x1]) {
      const inclinado = new THREE.Group(); inclinado.position.set(x, MZ.y / 2, (ESC.z0 + ESC.z1) / 2); inclinado.rotation.x = -inc; esc.add(inclinado);
      bloco(0.06, 0.24, comp, 0, 0, 0, aco(), inclinado);
      // o vidro é um paralelogramo: base e corrimão acompanham a subida
      const f = new THREE.BufferGeometry(), a = [ESC.z0, 0.1], b = [ESC.z1, MZ.y + 0.05];
      f.setAttribute('position', new THREE.Float32BufferAttribute([x, a[1], a[0], x, b[1], b[0], x, b[1] + 1, b[0], x, a[1] + 1, a[0]], 3)); f.setIndex([0, 1, 2, 0, 2, 3]); f.computeVertexNormals();
      esc.add(new THREE.Mesh(f, vidro));
      const cor = led(0.05, 0.05, comp, x, MZ.y / 2 + 1.07, (ESC.z0 + ESC.z1) / 2, roxo, esc); cor.rotation.x = -inc;
      for (let k = 0; k <= 4; k++) bloco(0.035, 1.05, 0.035, x, (k / 4) * MZ.y + 0.55, ESC.z0 + (k / 4) * run, aco(), esc);
    }

    // neons: o texto brilha sozinho, sem fundo
    const neon = (texto: string, cor: string, w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: canvasTex(1024, Math.round((1024 * h) / w), (c) => {
      const H2 = (1024 * h) / w; c.textAlign = 'center'; c.textBaseline = 'middle'; let t = H2 * 0.62; do { c.font = `italic 900 ${t}px Arial Black, Arial`; t -= 4; } while (c.measureText(texto).width > 940);
      c.shadowColor = cor; c.fillStyle = cor; for (const b of [46, 24]) { c.shadowBlur = b; c.fillText(texto, 512, H2 / 2); }
      c.shadowBlur = 0; c.fillStyle = '#fff'; c.globalAlpha = 0.75; c.fillText(texto, 512, H2 / 2);
    }).tex }));
    const n1 = neon('MARKETING & PATROCÍNIOS', '#b6ff1a', 5.2, 0.62); n1.position.set(MZ.x0 + 3.2, 2.2, MZ.z0 + 0.19); g.add(n1);
    const n2 = neon('FURIA', '#b04bff', 3.4, 1.1); n2.position.set(MZ.x0 + 0.19, 1.75, MZ.z0 + 2.6); n2.rotation.y = Math.PI / 2; g.add(n2);
    const n3 = neon('IDEIAS SEM TETO', '#b6ff1a', 2.8, 0.45); n3.position.set(MZ.x0 + 0.19, 1.65, MZ.z0 + 5.9); n3.rotation.y = Math.PI / 2; g.add(n3);

    // painel de métricas: só número real da campanha; sem leitura, fica no traço
    const px = canvasTex(1024, 512, () => null);
    const desenharPainel = (ms: (MetricasPainel | null)[]) => {
      const c = px.c, num = (v?: number) => (v === undefined ? '—' : v.toLocaleString('pt-BR'));
      c.fillStyle = '#0d0818'; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#b6ff1a'; c.font = '900 40px Arial Black, Arial'; if (op.publico) c.fillText('INTELIGÊNCIA DE MÍDIA', 36, 62);
      if (op.publico) { // só desenho: número de campanha é interno
        ['EXPOSIÇÃO', 'CONVERSÃO', 'PARCERIAS'].forEach((x, i) => { c.fillStyle = i === 1 ? '#b6ff1a' : '#c9a6ff'; c.font = '900 38px Arial Black, Arial'; c.fillText(x, 36 + i * 335, 150, 300); c.fillRect(36 + i * 335, 172, 260, 8); });
        c.strokeStyle = '#b6ff1a'; c.lineWidth = 10; c.beginPath(); c.moveTo(36, 440); c.bezierCurveTo(330, 420, 520, 260, 988, 250); c.stroke(); px.tex.needsUpdate = true; return;
      }
      // Metade da parede para cada patrocinador, com o mesmo desenho
      [['BONANI · 7 DIAS', '#f5c400'], ['GR IMPORTS · 7 DIAS', '#b07cff']].forEach(([nome, cor], k) => {
        const m = ms[k], x0 = 30 + k * 512, ctr = m?.impressoes ? `${((m.cliques / m.impressoes) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%` : '—';
        c.fillStyle = cor; c.font = '900 36px Arial Black, Arial'; c.fillText(nome, x0, 62, 450);
        [['IMPRESSÕES', num(m?.impressoes)], ['CLIQUES', num(m?.cliques)], ['CTR', ctr]].forEach(([r, v], i) => { c.fillStyle = '#c9a6ff'; c.font = '700 22px Arial'; c.fillText(r, x0 + i * 158, 120, 145); c.fillStyle = '#fff'; c.font = '900 54px Arial Black, Arial'; c.fillText(v, x0 + i * 158, 184, 145); });
        const maior = Math.max(1, ...(m?.horas ?? []).map((h) => h.impressoes));
        for (let h = 0; h < 24; h++) { const a = 6 + ((m?.horas[h]?.impressoes ?? 0) / maior) * 200; c.fillStyle = h >= 18 ? '#b6ff1a' : '#9d2bff'; c.fillRect(x0 + h * 19, 450 - a, 13, a); }
        c.fillStyle = '#c9a6ff'; c.font = '700 22px Arial'; ['0h', '6h', '12h', '18h'].forEach((t, i) => c.fillText(t, x0 + i * 114, 486));
      });
      c.fillStyle = '#3a2a5c'; c.fillRect(510, 30, 3, 450); px.tex.needsUpdate = true;
    };
    desenharPainel([]); op.metricas?.().then(desenharPainel).catch(() => undefined);
    bloco(4.3, 2.2, 0.06, MZ.x1 - 3.3, 1.4, MZ.z0 + 0.19, mat(0x050507, { ri: 0.3 }));
    const painel = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.05), new THREE.MeshBasicMaterial({ map: px.tex, toneMapped: false })); painel.position.set(MZ.x1 - 3.3, 1.4, MZ.z0 + 0.225); g.add(painel);

    // lounge de brainstorming: sofás, pufes, mesa redonda e plantas
    const s1 = sofa(0x7c3aed); s1.position.set(MZ.x0 + 3.5, 0, MZ.z0 + 7.05); s1.rotation.y = Math.PI; g.add(s1);
    const s2 = sofa(0x84cc16); s2.position.set(MZ.x0 + 0.8, 0, MZ.z0 + 5.4); s2.rotation.y = Math.PI / 2; g.add(s2);
    const pufe = new THREE.SphereGeometry(0.42, 20, 14); pufe.scale(1, 0.72, 1);
    for (const [x, z, c] of [[5.8, 6.7, 0xec4899], [6.9, 5.9, 0xf97316], [7.9, 6.9, 0x22d3ee], [9, 6.1, 0xb6ff1a]] as [number, number, number][]) { const p = new THREE.Mesh(pufe, mat(c, { ri: 0.85 })); p.position.set(MZ.x0 + x, 0.3, MZ.z0 + z); g.add(p); }
    const mr = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 32), mat(0xf5f3ff, { ri: 0.3 })); mr.position.set(MZ.x0 + 3.1, 0.42, MZ.z0 + 5.5); g.add(mr);
    const pr = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 0.4, 16), aco()); pr.position.set(MZ.x0 + 3.1, 0.2, MZ.z0 + 5.5); g.add(pr);
    for (const [x, z, e] of [[MZ.x0 + 0.7, MZ.z0 + 0.8, 1.2], [MZ.x1 - 0.5, MZ.z0 + 0.7, 1]]) g.add(planta(x, z, e));

    // as três estações: dois monitores, faixa de luz e o crachá colorido no peito
    MARKETING.forEach((e, i) => {
      const p = montarPosto({ id: 'marketing', nome: e.nome, cargo: e.cargo, cor: e.cor, numero: 31 + i, acessorio: (['oculos', 'fone', 'microfone'] as const)[i], status: 'trabalhando' } as AgenteEscritorio, [1, 4, 10][i], i === 0 ? 'branco' : 'listrado');
      p.grupo.position.set(MZ.x0 + 2.3 + i * 3.3, 0, MZ.z0 + 3.3);
      const pecas = p.grupo.children.filter((o) => { const q = (o as THREE.Mesh).geometry; return q === G.monitor || q === G.tela || q === G.haste || q === G.peMonitor; });
      for (const o of pecas) { const c = o.clone(); for (const [q, l] of [[o, -1], [c, 1]] as const) { q.position.x += l * 0.6; if ((q as THREE.Mesh).geometry !== G.peMonitor) q.position.y -= 0.14; } p.grupo.add(c); }
      led(2.2, 0.03, 0.03, 0, 0.73, 0.21, i % 2 ? limao : roxo, p.grupo);
      const cracha = led(0.15, 0.2, 0.012, 0.02, -0.1, 0.165, mat(e.cor, { em: 0.7 }), p.corpo); bloco(0.09, 0.05, 0.014, 0, -0.03, 0.002, mat(0xffffff, { ri: 0.5 }), cracha);
      equipeMkt.push(p); p.ancora.userData.id = e.id; p.alvoClique.userData.id = e.id; g.add(p.grupo);
    });
    for (const [x, c] of [[MZ.x0 + 2.9, ROXO], [MZ.x0 + 8.4, LIMAO]]) { const l = new THREE.PointLight(c, 5, 8, 2); l.position.set(x, 2.3, MZ.z0 + 5); g.add(l); }
    const alvo = new THREE.Mesh(new THREE.BoxGeometry(larg, AP + 0.3, prof), new THREE.MeshBasicMaterial({ visible: false })); alvo.position.set(mx, AP / 2, mz); alvo.userData.id = 'marketing'; g.add(alvo); salasAlvo.push(alvo);
  }

  // ── Mezanino do Game Studio (28/12), na parede esquerda: escritorio3d-studio.ts ──
  const studio = montarGameStudio(cena, { mat, aco, canvasTex, montarPosto, G, fachada: fachadaTex, solo: SOLO, logo: logoTfc }); salasAlvo.push(studio.alvo);
  const cfo = montarSalaCfo(cena, { mat, canvasTex, montarPosto, G, solo: SOLO, fachada: fachadaTex, y: MZ.y, xMkt: MZ.x1, vao: VAO_CFO });
  salasAlvo.push(cfo.alvo);

  const raios: THREE.Mesh[] = [];

  // ── Movimento: rotas pelo corredor central (z = -3,5) e pelos vãos entre os setores ──
  const CORR = -3.5;
  const EM_PE = 1.36; // quadril a ~94 cm do chão com a perna esticada
  const dobra = (l: THREE.Mesh, coxa: number, joelho: number) => { l.visible = true; l.rotation.x = coxa; (l.userData.canela as THREE.Mesh).rotation.x = joelho; };
  const vao = (x: number) => Math.max(-22, Math.min(22, Math.round(x / 11) * 11));
  const V = (x: number, z: number) => new THREE.Vector3(x, 0, z);
  const casa = (p: Posto) => V(p.grupo.position.x, p.grupo.position.z - 1.42);
  const saidaDe = (p: Posto) => { const c = casa(p); return [V(c.x + 1.45, c.z), V(c.x + 1.45, c.z + 2.3)]; };
  const ateCorredor = (de: THREE.Vector3) => (de.z > -2 ? [V(vao(de.x), de.z), V(vao(de.x), CORR)] : [V(de.x, CORR)]);
  const doCorredor = (para: THREE.Vector3) => (para.z > -2 ? [V(vao(para.x), CORR), V(vao(para.x), para.z)] : [V(para.x, CORR)]);
  const ondeEsta = (p: Posto) => V(p.grupo.position.x + p.corpo.position.x, p.grupo.position.z + p.corpo.position.z);
  const dentroDaSala = (v: THREE.Vector3) => v.x > 13.3 && v.x < 22.3 && v.z > -15.9 && v.z < -8.5;
  const PORTA_ENTRA = [V(17.8, CORR), V(17.8, -8.0), V(17.8, -9.2)];
  const PORTA_SAI = [V(17.8, -9.2), V(17.8, -8.0), V(17.8, CORR)];
  const ocupadas = new Set<THREE.Vector3>();
  const sentaEm = new Map<string, boolean>();
  function mover(ids: string[], destino: Destino) {
    for (const id of ids) {
      const p = postos.find((x) => x.id === id); if (!p) continue;
      if (p.destino === destino && destino !== 'mesa') continue;
      if (p.vaga) { ocupadas.delete(p.vaga); p.vaga = null; }
      const de = ondeEsta(p);
      const rota: THREE.Vector3[] = p.modo === 'mesa' ? saidaDe(p) : [];
      if (p.modo !== 'mesa' && dentroDaSala(de)) rota.push(...PORTA_SAI);
      const inicio = rota.length ? rota[rota.length - 1] : de;
      if (destino === 'mesa') {
        if (p.modo === 'mesa') continue;
        const s = saidaDe(p);
        rota.push(...ateCorredor(inicio), ...doCorredor(s[1]), s[1], s[0], casa(p));
        p.rotAlvo = 0;
      } else {
        const livre = vagas[destino].find((v) => !ocupadas.has(v.p)) ?? vagas[destino][0];
        ocupadas.add(livre.p); p.vaga = livre.p; sentaEm.set(p.id, !!livre.senta);
        if (dentroDaSala(livre.p)) rota.push(...ateCorredor(inicio), ...PORTA_ENTRA, livre.p.clone());
        else rota.push(...ateCorredor(inicio), ...doCorredor(livre.p), livre.p.clone());
        p.rotAlvo = livre.rot;
      }
      p.caminho = rota; p.destino = destino; p.modo = 'andando';
    }
  }

  // ── Câmera e vistas ──
  type Pose = { pos: THREE.Vector3; alvo: THREE.Vector3; fov?: number };
  const iso = (dist: number, az: number, el: number, alvo: THREE.Vector3) => alvo.clone().add(new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist));
  const CENTRO = new THREE.Vector3(celular ? 0.5 : -2.5, 1.5, celular ? -7 : -5.5); // puxado para os dois mezaninos caberem na visão geral
  const VISTAS: Record<string, Pose> = {
    geral: celular ? { pos: iso(138, 1.2, 0.9, CENTRO), alvo: CENTRO, fov: 40 } : { pos: iso(81 * Math.min(1.22, Math.max(1, (1.6 * H()) / W())), 0.72, 0.74, CENTRO), alvo: CENTRO, fov: 30 },
    chefe: { pos: new THREE.Vector3(19.5, 3.0, -15.2), alvo: new THREE.Vector3(10, celular ? -1.5 : 0.6, 4) },
    telao: { pos: new THREE.Vector3(-11.2, 2.6, -8), alvo: new THREE.Vector3(-11.2, 1.9, -16) },
    organograma: { pos: new THREE.Vector3(-17, 2.4, -8.5), alvo: new THREE.Vector3(-23, 1.9, -8.5) },
    reuniao: { pos: new THREE.Vector3(-1.6, celular ? 12 : 8, celular ? -1 : -3), alvo: new THREE.Vector3(-1.6, 0.5, -12.4) },
    lounge: { pos: new THREE.Vector3(-14.5, celular ? 11 : 7.5, -2.5), alvo: new THREE.Vector3(-18, 0.5, -12) },
    copa: { pos: new THREE.Vector3(3.9, celular ? 10 : 6.5, -5), alvo: new THREE.Vector3(3.9, 0.8, -14) },
    entrada: { pos: new THREE.Vector3(-9, celular ? 9 : 6, celular ? 3 : 1.5), alvo: new THREE.Vector3(-11.2, celular ? 0.3 : 1.2, -13) },
    marketing: { pos: new THREE.Vector3(celular ? 12.8 : 18.3, celular ? 19 : 16, celular ? -2 : -4.5), alvo: new THREE.Vector3(celular ? 8.6 : 12.8, celular ? -1.5 : 3.6, celular ? -18 : -20.6) },
    studio: { pos: new THREE.Vector3(celular ? -9 : -10.5, celular ? 19 : 16, celular ? 2.5 : 1), alvo: new THREE.Vector3(celular ? -25 : -27.6, celular ? -1.5 : 3.6, celular ? -0.5 : -5) },
    cfo: { pos: new THREE.Vector3(celular ? 19.5 : op.publico ? 21.8 : 27.6, celular ? 19 : 15.5, celular ? -2 : -4.5), alvo: new THREE.Vector3(celular ? 19 : op.publico ? 18.4 : 24.2, celular ? -1.5 : 4.4, celular ? -18 : -19.4) },
    clara: { pos: new THREE.Vector3(celular ? 16.6 : 19.6, celular ? 13 : 9.6, celular ? -9 : -11.2), alvo: new THREE.Vector3(celular ? 16.4 : 17.4, celular ? 2.6 : 4.8, -19.8) },
    frentechefe: { pos: new THREE.Vector3(16, celular ? 12 : 8, 1.5), alvo: new THREE.Vector3(17, 0.8, -9) },
  };
  for (const [id, c] of Object.entries(centrosSetor)) VISTAS[id] = { pos: new THREE.Vector3(c.x, celular ? 15 : 9.5, c.z + (celular ? 9 : 11)), alvo: new THREE.Vector3(c.x, celular ? -1 : 0.8, c.z - 2) };
  camera.position.copy(iso(240, 0.9, 0.75, CENTRO));
  controles.target.copy(VISTAS.geral.alvo);
  let voo: { de: THREE.Vector3; para: THREE.Vector3; alvoDe: THREE.Vector3; alvoPara: THREE.Vector3; fovDe: number; fovPara: number; t: number } | null = null;
  const voar = (p: Pose) => { voo = { de: camera.position.clone(), para: p.pos.clone(), alvoDe: controles.target.clone(), alvoPara: p.alvo.clone(), fovDe: camera.fov, fovPara: p.fov ?? FOV, t: 0 }; };
  voar(VISTAS.geral);

  // ── Acabamento: folhagem das jardineiras em instâncias e sombras de verdade em tudo que é sólido ──
  FOLHAS.forEach((lista, k) => {
    if (!lista.length) return;
    const im = new THREE.InstancedMesh(G.arbusto, mat(VERDES[k], { ri: 0.82 }), lista.length);
    lista.forEach((m, j) => im.setMatrixAt(j, m)); cena.add(im);
  });
  cena.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.userData.semSombra) return;
    if (m.userData.soRecebe) { m.receiveShadow = true; return; }
    const mats = (Array.isArray(m.material) ? m.material : [m.material]) as THREE.Material[];
    if (mats.some((x) => x.transparent || (x as THREE.MeshBasicMaterial).isMeshBasicMaterial)) return;
    m.castShadow = true; m.receiveShadow = true;
  });
  renderer.shadowMap.needsUpdate = true;

  // ── Toque ──
  const ray = new THREE.Raycaster(); const ponteiro = new THREE.Vector2();
  const alvos = [...postos.map((p) => p.alvoClique), ...equipeMkt.map((p) => p.alvoClique), ...studio.equipe.map((p) => p.alvoClique), cfo.posto.alvoClique, cfo.clara.alvoClique, ...salasAlvo, alvoTelao, alvoOrg];
  let toqueIni: { x: number; y: number; t: number } | null = null;
  const onDown = (e: PointerEvent) => { toqueIni = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onUp = (e: PointerEvent) => {
    if (!toqueIni) return;
    const moveu = Math.hypot(e.clientX - toqueIni.x, e.clientY - toqueIni.y) > 8 || performance.now() - toqueIni.t > 600;
    toqueIni = null; if (moveu) return;
    const r = renderer.domElement.getBoundingClientRect();
    ponteiro.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ponteiro, camera);
    const hits = ray.intersectObjects(alvos, false);
    // a caixa de cada mezanino envolve os três: se o toque pega um deles, vale a pessoa, não a sala
    const prefixo = { marketing: 'mkt-', studio: 'gs-' }[String(hits[0]?.object.userData.id)];
    const hit = (prefixo && hits.find((h) => String(h.object.userData.id).startsWith(prefixo))) || hits[0];
    if (hit) op.aoTocar(String(hit.object.userData.id));
  };
  if (!op.publico) { renderer.domElement.addEventListener('pointerdown', onDown); renderer.domElement.addEventListener('pointerup', onUp); }

  const arena = montarArena(cena);

  // ── Animação ──
  const relogio = new THREE.Clock(); let rodando = true; let quadroN = 0; let proxAuto = 6; let festaAte = 0; let modoJogo = false;
  const v3 = new THREE.Vector3();
  const animar = () => {
    if (!rodando) return;
    requestAnimationFrame(animar);
    if (document.hidden) return;
    const real = relogio.getDelta(), dt = Math.min(real, 0.05), t = relogio.elapsedTime;
    if (voo) {
      voo.t = Math.min(1, voo.t + (op.publico ? Math.min(real, 0.4) / 3.5 : dt / 1.4)); const k = 1 - Math.pow(1 - voo.t, 3);
      camera.position.lerpVectors(voo.de, voo.para, k); controles.target.lerpVectors(voo.alvoDe, voo.alvoPara, k);
      camera.fov = voo.fovDe + (voo.fovPara - voo.fovDe) * k; camera.updateProjectionMatrix();
      if (voo.t >= 1) voo = null;
    }
    controles.update(op.publico ? dt : undefined);
    {
      const visitas = postos.filter((p) => p.destino === 'chefe' && p.modo === 'fora').length;
      felipe.cabeca.rotation.y = visitas ? Math.sin(t * 0.9) * 0.45 : Math.sin(t * 0.4) * 0.15;
      felipe.cabeca.rotation.x = visitas ? 0 : 0.12;
      felipe.bracoE.rotation.x = visitas ? -0.9 + Math.sin(t * 2.2) * 0.35 : -1.2 + Math.sin(t * 13) * 0.1;
      felipe.bracoD.rotation.x = visitas ? -1.0 + Math.cos(t * 1.7) * 0.3 : -1.2 + Math.cos(t * 12) * 0.1;
    }
    if (quadroN % 6 === 0) desenharTelao(t);
    if (luzAta.visible) luzAtaMat.emissiveIntensity = 1.4 + Math.sin(t * 3) * 1.1;
    if (quadroN % 4 === 0) desenharJogo(t);
    // vida própria: de vez em quando alguém levanta para um café ou uma pausa na descompressão (seus comandos mandam mais)
    if (!modoJogo && t > proxAuto) {
      // menos circulação à toa: a cada ~40 s, de preferência uma reunião curta de trabalho do setor; café é raro
      proxAuto = t + 35 + Math.random() * 25;
      const fora = postos.filter((p) => !p.manual && p.destino !== 'mesa').length;
      const livres = postos.filter((p) => !p.manual && !p.pausado && p.modo === 'mesa' && p.status !== 'parado' && p.status !== 'erro');
      if (fora < (celular ? 2 : 3) && livres.length) {
        const p = livres[Math.floor(Math.random() * livres.length)];
        const ag = agentes.find((a) => a.id === p.id);
        const colega = livres.find((q) => q !== p && agentes.find((a) => a.id === q.id)?.setor === ag?.setor);
        if (colega && Math.random() < 0.7) {
          mover([p.id, colega.id], 'reuniao'); const volta = t + 40 + Math.random() * 20; p.autoVolta = volta; colega.autoVolta = volta;
        } else { mover([p.id], 'cafe'); p.autoVolta = t + 14 + Math.random() * 10; }
      }
    }
    for (const p of postos) if (!p.manual && p.autoVolta && t > p.autoVolta && p.modo === 'fora') { p.autoVolta = 0; mover([p.id], 'mesa'); }
    bolaMesa.rotation.y += dt * 0.8; taca.rotation.y = Math.sin(t * 0.5) * 0.3;
    for (const r of raios) { const f = r.userData.f as number; r.rotation.y = t * (0.5 + (f % 3) * 0.2); r.position.y += Math.sin(t * 1.1 + f) * 0.002; }
    studio.animar(t);
    arena.animar(t);
    cfo.animar(t);
    for (const p of equipeMkt) {
      const f = t + p.fase; p.bracoE.rotation.x = -1.2 + Math.sin(f * 14) * 0.12; p.bracoD.rotation.x = -1.2 + Math.cos(f * 13) * 0.12;
      p.cabeca.rotation.y = Math.sin(f * 0.6) * 0.35; p.olhos.forEach((o) => (o.scale.y = (f % 4.3) < 0.12 ? 0.1 : 1));
      (p.tela.material as THREE.MeshBasicMaterial).map!.offset.y = (f * 0.25) % 1;
    }
    for (const p of postos) {
      const f = t + p.fase;
      p.halo.rotation.z = t * 1.5;
      if (p.modo === 'andando') {
        const alvo = p.caminho[0];
        const mundo = ondeEsta(p);
        const dx = alvo ? alvo.x - mundo.x : 0, dz = alvo ? alvo.z - mundo.z : 0, dist = Math.hypot(dx, dz);
        const passo = (modoJogo ? 7 : 5.5) * dt;
        if (!alvo || dist <= passo) {
          if (alvo) { p.corpo.position.x = alvo.x - p.grupo.position.x; p.corpo.position.z = alvo.z - p.grupo.position.z; p.caminho.shift(); }
          if (!p.caminho.length) { p.modo = p.destino === 'mesa' ? 'mesa' : 'fora'; p.corpo.rotation.y = p.rotAlvo; if (p.modo === 'mesa') p.corpo.position.copy(BASE_CORPO); }
        } else {
          p.corpo.position.x += (dx / dist) * passo; p.corpo.position.z += (dz / dist) * passo;
          const ang = Math.atan2(dx, dz); let d = ang - p.corpo.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); p.corpo.rotation.y += d * Math.min(1, dt * 10);
        }
        p.corpo.position.y = EM_PE + Math.abs(Math.sin(t * 10 + p.fase)) * 0.03;
        p.pernas.forEach((l, k) => { const sw = Math.sin(t * 10 + p.fase + k * Math.PI); dobra(l, sw * 0.5, Math.max(0, -sw) * 0.6); });
        p.bracoE.rotation.x = Math.sin(t * 10 + p.fase) * 0.7; p.bracoD.rotation.x = -Math.sin(t * 10 + p.fase) * 0.7;
        p.cabeca.rotation.set(0, 0, 0);
        continue;
      }
      if (p.modo === 'fora' && t < festaAte && p.destino === 'telao') {
        p.pernas.forEach((l) => dobra(l, 0, 0));
        p.corpo.position.y = EM_PE + Math.abs(Math.sin(t * 9 + p.fase)) * 0.4;
        p.bracoE.rotation.x = -2.9 + Math.sin(t * 14 + p.fase) * 0.25; p.bracoD.rotation.x = -2.9 + Math.cos(t * 14 + p.fase) * 0.25;
        p.cabeca.rotation.x = -0.3; continue;
      }
      if (p.modo === 'fora') {
        const senta = sentaEm.get(p.id);
        p.pernas.forEach((l) => (senta ? dobra(l, -1.45, 1.45) : dobra(l, 0, 0)));
        p.corpo.position.y = senta ? (p.destino === 'lounge' ? 0.84 : 0.93) : EM_PE + Math.sin(f * 2) * 0.008;
        if (p.pausado) { p.bracoE.rotation.x = 0.05; p.bracoD.rotation.x = 0.05; p.cabeca.rotation.x = 0.5; }
        else { p.bracoE.rotation.x = p.destino === 'lounge' && senta ? -1.1 + Math.sin(f * 12) * 0.08 : 0.1 + Math.sin(f * 1.3) * 0.15;
          p.bracoD.rotation.x = p.destino === 'reuniao' ? -1.4 + Math.sin(f * 3) * 0.5 : p.destino === 'cafe' ? -1.6 + Math.sin(f * 0.9) * 0.4 : p.destino === 'lounge' && senta ? -1.1 + Math.cos(f * 12) * 0.08 : 0.1; p.cabeca.rotation.x = 0; p.cabeca.rotation.y = Math.sin(f * 0.8) * 0.4; }
        continue;
      }
      p.pernas.forEach((l) => dobra(l, -1.5, 1.5));
      if (p.pausado) {
        p.bracoE.rotation.x = 0.1; p.bracoD.rotation.x = 0.1; p.cabeca.rotation.x = 0.55; p.cabeca.rotation.y = 0; p.corpo.position.y = 0.92;
        continue;
      }
      if (p.status === 'trabalhando') {
        p.bracoE.rotation.x = -1.2 + Math.sin(f * 14) * 0.12; p.bracoD.rotation.x = -1.2 + Math.cos(f * 13) * 0.12;
        p.cabeca.rotation.y = Math.sin(f * 0.7) * 0.18; p.cabeca.rotation.x = 0.12 + Math.sin(f * 2) * 0.03; p.corpo.position.y = 0.95 + Math.sin(f * 4) * 0.01;
        (p.tela.material as THREE.MeshBasicMaterial).map!.offset.y = (f * 0.25) % 1;
      } else if (p.status === 'escala') {
        // na escala: na mesa, calmo, mexendo de leve (espera a vez sem pedir nada)
        p.bracoE.rotation.x = -1.0; p.bracoD.rotation.x = -1.0 + Math.sin(f * 1.2) * 0.08;
        p.cabeca.rotation.y = Math.sin(f * 0.4) * 0.15; p.cabeca.rotation.x = 0.08; p.corpo.position.y = 0.95;
      } else if (p.status === 'aguardando') {
        p.bracoE.rotation.x = -0.4; p.bracoD.rotation.x = -1.2 + Math.sin(f * 1.5) * 0.4;
        p.cabeca.rotation.y = Math.sin(f * 0.9) * 0.7; p.cabeca.rotation.x = 0; p.corpo.position.y = 0.95;
      } else if (p.status === 'parado') {
        p.bracoE.rotation.x = 0.1; p.bracoD.rotation.x = 0.1; p.cabeca.rotation.x = 0.45 + Math.sin(f * 0.8) * 0.04; p.cabeca.rotation.y = 0.2;
        p.corpo.position.y = 0.92;
      } else {
        p.bracoE.rotation.x = -2.6 + Math.sin(f * 9) * 0.3; p.bracoD.rotation.x = -2.6 + Math.cos(f * 9) * 0.3;
        p.cabeca.rotation.y = Math.sin(f * 6) * 0.25; p.corpo.position.y = 0.95 + Math.abs(Math.sin(f * 6)) * 0.05;
        p.haloMat.emissiveIntensity = 0.6 + Math.abs(Math.sin(f * 6)) * 1.6;
      }
      const piscar = (f % 4.3) < 0.12 ? 0.1 : 1; p.olhos.forEach((o) => (o.scale.y = piscar));
      const pisca = p.acc.getObjectByName('pisca'); if (pisca) pisca.visible = Math.sin(f * 5) > -0.3;
      const gira = p.acc.getObjectByName('gira'); if (gira) gira.rotation.y = f * 2;
      const col = p.acc.getObjectByName('coluna'); if (col) col.scale.y = 0.6 + Math.abs(Math.sin(f * 0.8)) * 0.6;
      p.nota.rotation.z = 0.15 + Math.sin(f * 2) * 0.05;
    }
    if (quadroN % (leve ? 6 : 2) === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(cena, camera);
    if (!celular || quadroN % 2 === 0) {
      const r = renderer.domElement.getBoundingClientRect();
      const projetar = (id: string, o: THREE.Object3D, limite: number, dx = 0, dy = 0) => {
        o.getWorldPosition(v3); const d = v3.distanceTo(camera.position); v3.project(camera);
        const vis = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 && d < limite;
        op.posicao2d(id, (v3.x * 0.5 + 0.5) * r.width + dx, (-v3.y * 0.5 + 0.5) * r.height + dy, vis);
      };
      for (const p of postos) projetar(p.id, p.ancora, 200);
      projetar('chefe', ancoraChefe, 200);
      projetar('reuniao', ancoraReu, 200);
      // de longe os três crachás de cada mezanino se abrem para não ficar um sobre o outro
      const longe = camera.position.distanceTo(controles.target) > 45;
      projetar('clara', cfo.clara.ancora, 200, longe && celular ? -46 : 0); projetar('cfo', cfo.posto.ancora, 200, longe && celular ? -52 : 0, longe ? 28 : 0);
      equipeMkt.forEach((p, i) => projetar(p.ancora.userData.id, p.ancora, 200, longe && !celular ? (i - 1) * 62 : 0, longe && celular ? (i - 1) * 12 : 0));
      studio.equipe.forEach((p, i) => projetar(p.ancora.userData.id, p.ancora, 200, longe ? (celular ? 34 : (i - 1) * 68) : 0, longe && celular ? (1 - i) * 22 : 0));
    }
    quadroN++;
  };
  animar();

  const ro = new ResizeObserver(() => { camera.aspect = W() / H(); camera.updateProjectionMatrix(); renderer.setSize(W(), H()); }); ro.observe(el);

  return {
    destruir: () => {
      rodando = false; ro.disconnect(); controles.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp);
      cena.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const mm = m.material as THREE.Material & { map?: THREE.Texture | null }; mm.map?.dispose?.(); } });
      renderer.dispose(); renderer.domElement.remove();
    },
    definirStatus: (id, s) => {
      const p = postos.find((x) => x.id === id); if (!p) return;
      p.status = s; p.halo.visible = s !== 'trabalhando' || p.pausado; p.haloMat.color.setHex(COR_STATUS[s]); p.haloMat.emissive.setHex(COR_STATUS[s]); p.haloMat.emissiveIntensity = 1;
    },
    definirDirecoes: (cont) => { for (const p of postos) p.nota.visible = (cont[p.id] ?? 0) > 0; },
    focar: (id) => {
      if (!id) return;
      if (VISTAS[id]) { voar(VISTAS[id]); return; }
      const p = postos.find((x) => x.id === id); if (!p) return;
      const b = p.grupo.position;
      const sup = agentes.find((a) => a.id === id)?.supervisor ? 2.6 : 0; // supervisores ficam em sala de vidro: câmera mais alta, por cima da placa
      // no celular o painel cobre a metade de baixo: a câmera mira abaixo do agente para ele ficar no alto da tela
      voar({ pos: new THREE.Vector3(b.x + (celular ? 0 : 1.2), (celular ? 4.6 : 3.4) + sup, b.z + (celular ? 5.2 : 5)), alvo: new THREE.Vector3(b.x, celular ? -1.6 : 1.2, b.z - 1) });
    },
    vista: (v) => { voar(VISTAS[v] ?? VISTAS.geral); },
    placar: desenharPlacar,
    ataNova: (sim) => { luzAta.visible = sim; },
    telao: (d) => { telaoDados = d; desenharTelao(relogio.elapsedTime); },
    mover: (ids, destino) => {
      for (const id of ids) { const p = postos.find((x) => x.id === id); if (p) { p.manual = destino !== 'mesa'; p.autoVolta = 0; } }
      mover(ids, destino);
      const v = destino === 'telao' ? 'entrada' : destino === 'chefe' ? 'frentechefe' : destino === 'mesa' ? 'geral' : destino === 'cafe' ? 'copa' : destino;
      voar(VISTAS[v] ?? VISTAS.geral);
    },
    diaDeJogo: (ligado, placar) => {
      placarJogo = ligado ? placar ?? { adversario: 'adversário', nov: 0, adv: 0 } : null;
      if (ligado === modoJogo) { desenharTelao(relogio.elapsedTime); return; }
      modoJogo = ligado;
      for (const p of postos) { p.tronco.material = ligado ? materialCamisaTime(p.numero) : p.camisaOrig; p.manual = ligado; p.autoVolta = 0; p.pausado = false; }
      mover(postos.map((p) => p.id), ligado ? 'telao' : 'mesa');
      voar(VISTAS[ligado ? 'entrada' : 'geral']);
      desenharTelao(relogio.elapsedTime);
    },
    gol: () => { festaAte = relogio.elapsedTime + 4.5; if (placarJogo) desenharTelao(relogio.elapsedTime); },
    pausar: (ids, sim) => {
      for (const id of ids) {
        const p = postos.find((x) => x.id === id); if (!p) continue;
        p.pausado = sim; p.halo.visible = sim || p.status !== 'trabalhando';
        const cor = sim ? 0x60a5fa : COR_STATUS[p.status];
        p.haloMat.color.setHex(cor); p.haloMat.emissive.setHex(cor);
      }
    },
  };
}

/** Retratos de crachá a partir do boneco 3D (23/12): mesma pele, cabelo e uniforme do escritório, fundo de estúdio.
 *  Usado só para gerar as imagens estáticas de /img/escritorio/retratos; não roda na página. */
export async function renderizarRetratos(agentes: AgenteEscritorio[], setores: { id: SetorId }[], tamanho = 320): Promise<Record<string, string>> {
  // a mesma ordem em que o escritório monta os postos (é ela que escolhe a pele e o cabelo de cada um)
  const ordem: AgenteEscritorio[] = [];
  const dirSup = agentes.find((a) => a.setor === 'diretoria' && a.supervisor); if (dirSup) ordem.push(dirSup);
  ordem.push(...agentes.filter((a) => a.setor === 'diretoria' && !a.supervisor));
  for (const s of setores.filter((x) => x.id !== 'diretoria')) {
    const sup = agentes.find((a) => a.setor === s.id && a.supervisor); if (sup) ordem.push(sup);
    ordem.push(...agentes.filter((a) => a.setor === s.id && !a.supervisor));
  }
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(tamanho, tamanho); renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const cena = new THREE.Scene();
  const fundo = canvasTex(4, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#d9dde2'); g.addColorStop(1, '#aeb4bb'); c.fillStyle = g; c.fillRect(0, 0, 4, 256); });
  cena.background = fundo.tex;
  const pmrem = new THREE.PMREMGenerator(renderer); cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; cena.environmentIntensity = 0.5; pmrem.dispose();
  const chave = new THREE.DirectionalLight(0xfff2e2, 2.6); chave.position.set(1.2, 1.6, 2.4); cena.add(chave);
  const recorte = new THREE.DirectionalLight(0xdbe8ff, 1.2); recorte.position.set(-1.6, 1.2, -1.4); cena.add(recorte);
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8a8f96, 0.6));
  const camera = new THREE.PerspectiveCamera(24, 1, 0.05, 20);
  const saida: Record<string, string> = {};
  for (const a of agentes) {
    const i = a.id === 'claude' ? 8 : a.aparencia ?? Math.max(0, ordem.filter((x) => x.id !== 'claude' && x.aparencia === undefined).findIndex((x) => x.id === a.id)); // o Claude não muda a aparência dos outros
    const p = montarPosto(a, i);
    p.grupo.children.forEach((c) => { if (c !== p.corpo) c.visible = false; });
    p.halo.visible = false; p.pernas.forEach((l) => (l.visible = false));
    p.corpo.position.set(0, 1.3, 0); p.corpo.rotation.set(0, 0, 0);
    p.bracoE.rotation.x = 0.12; p.bracoD.rotation.x = 0.12; p.bracoE.rotation.z = -0.08; p.bracoD.rotation.z = 0.08;
    cena.add(p.grupo);
    const cabecaY = 1.3 + 0.33;
    camera.position.set(0.24, cabecaY + 0.03, 1.3); camera.lookAt(0, cabecaY - 0.1, 0);
    renderer.render(cena, camera);
    saida[a.id] = renderer.domElement.toDataURL('image/png');
    cena.remove(p.grupo);
  }
  renderer.dispose();
  return saida;
}
