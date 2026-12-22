// Escritório 3D dos agentes (three.js puro, carregado só na página /admin/escritorio por import dinâmico).
// Leve para celular: sem sombra em tempo real (sombra "pintada" no chão), materiais simples e geometrias
// compartilhadas, pixel ratio no máximo 1,5 e o desenho para quando a aba fica escondida.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { AgenteEscritorio, Acessorio, SetorId } from '@/data/escritorio';

export type StatusAgente = 'trabalhando' | 'parado' | 'erro' | 'aguardando';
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
};
type Opcoes = { aoTocar: (id: string) => void; posicao2d: (id: string, x: number, y: number, visivel: boolean) => void; vagas?: { setor: SetorId; titulo: string }[] };

const AMARELO = 0xf5c400, PRETO = 0x0b0b0c;
export const COR_STATUS: Record<StatusAgente, number> = { trabalhando: 0x22c55e, aguardando: 0xf59e0b, parado: 0x6b7280, erro: 0xef4444 };

// ─── Texturas desenhadas em canvas (nada externo além das logos do próprio portal) ──────────────────────
function canvasTex(w: number, h: number, desenhar: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!; desenhar(c);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { tex: t, cv, c };
}

function texturaPiso() {
  // concreto claro polido em placas grandes, com a faixa amarela e preta dos corredores
  const r = canvasTex(1024, 1024, (c) => {
    c.fillStyle = '#ecebe7'; c.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.025})`; c.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
    c.strokeStyle = 'rgba(0,0,0,.06)'; c.lineWidth = 2;
    for (let i = 0; i <= 1024; i += 128) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 1024); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(1024, i); c.stroke(); }
  });
  r.tex.wrapS = r.tex.wrapT = THREE.RepeatWrapping; r.tex.repeat.set(5, 4);
  return r.tex;
}

function texturaJanela() {
  // skyline da Faria Lima ao fundo, de dia
  return canvasTex(2048, 512, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#9cc9ec'); g.addColorStop(1, '#e8f3fb');
    c.fillStyle = g; c.fillRect(0, 0, 2048, 512);
    let x = 0, i = 0;
    while (x < 2048) {
      const w = 60 + ((i * 37) % 90), h = 140 + ((i * 71) % 300); const y = 512 - h;
      c.fillStyle = i % 3 ? '#5d6f80' : '#46586a'; c.fillRect(x, y, w, h);
      c.fillStyle = 'rgba(255,255,255,.25)';
      for (let yy = y + 10; yy < 512; yy += 16) for (let xx = x + 6; xx < x + w - 6; xx += 12) if ((xx + yy + i) % 5) c.fillRect(xx, yy, 6, 8);
      x += w + 6; i++;
    }
  }).tex;
}

function texturaCamisa(cor: string, numero: number) {
  return canvasTex(256, 256, (c) => {
    c.fillStyle = cor; c.fillRect(0, 0, 256, 256);
    c.fillStyle = 'rgba(0,0,0,.28)'; for (let i = 0; i < 256; i += 32) c.fillRect(i, 0, 12, 256);
    c.fillStyle = '#0b0b0c'; c.font = '900 120px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(numero), 128, 140);
    c.strokeStyle = '#fff'; c.lineWidth = 5; c.strokeText(String(numero), 128, 140);
    c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, 256, 22);
  }).tex;
}

function texturaTela(nome: string, cor: string) {
  const r = canvasTex(256, 160, (c) => {
    c.fillStyle = '#05080a'; c.fillRect(0, 0, 256, 160);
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

function texturaLetreiro(texto: string, fundo = '#0b0b0c', cor = '#f5c400', w = 1024, h = 128) {
  return canvasTex(w, h, (c) => {
    c.fillStyle = fundo; c.fillRect(0, 0, w, h);
    c.fillStyle = cor; c.font = `900 ${Math.round(h * 0.55)}px Arial Black, Arial`; c.textBaseline = 'middle'; c.fillText(texto, 24, h / 2 + 4);
  }).tex;
}

function texturaSombra() {
  return canvasTex(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  }).tex;
}

// ─── Peças compartilhadas ───────────────────────────────────────────────────────────────────────────
const G = {
  tampo: new THREE.BoxGeometry(2.2, 0.08, 1.1),
  perna: new THREE.BoxGeometry(0.07, 0.74, 0.07),
  monitor: new THREE.BoxGeometry(0.95, 0.58, 0.05),
  tela: new THREE.PlaneGeometry(0.88, 0.5),
  haste: new THREE.CylinderGeometry(0.03, 0.05, 0.3, 8),
  teclado: new THREE.BoxGeometry(0.6, 0.03, 0.2),
  assento: new THREE.BoxGeometry(0.62, 0.1, 0.6),
  encosto: new THREE.BoxGeometry(0.62, 0.72, 0.09),
  pe: new THREE.CylinderGeometry(0.04, 0.04, 0.38, 8),
  base: new THREE.CylinderGeometry(0.32, 0.32, 0.05, 16),
  corpo: new THREE.CapsuleGeometry(0.27, 0.42, 6, 14),
  cabeca: new THREE.SphereGeometry(0.25, 20, 16),
  visor: new THREE.BoxGeometry(0.36, 0.16, 0.1),
  olho: new THREE.SphereGeometry(0.035, 8, 8),
  braco: new THREE.CapsuleGeometry(0.07, 0.32, 4, 8),
  halo: new THREE.TorusGeometry(0.26, 0.035, 8, 32),
  placa: new THREE.PlaneGeometry(1.4, 0.35),
  sombra: new THREE.PlaneGeometry(3, 2.2),
  nota: new THREE.PlaneGeometry(0.18, 0.18),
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

function acessorio(tipo: Acessorio, cor: string): THREE.Object3D {
  const g = new THREE.Group();
  const ouro = mat(AMARELO, { me: 0.7, ri: 0.3, em: 0.15 });
  switch (tipo) {
    case 'fone': {
      const arco = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.025, 6, 24, Math.PI), mat(0x111111));
      arco.position.y = 0.02; g.add(arco);
      for (const x of [-0.27, 0.27]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), mat(cor, { em: 0.4 })); c.rotation.z = Math.PI / 2; c.position.set(x, 0, 0); g.add(c); }
      break;
    }
    case 'antena': {
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), mat(0xdddddd)); h.position.y = 0.38; g.add(h);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), mat(cor, { em: 1 })); b.position.y = 0.55; b.name = 'pisca'; g.add(b);
      break;
    }
    case 'bone': {
      const copa = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(PRETO)); copa.position.y = 0.04; g.add(copa);
      const aba = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16, 1, false, -Math.PI / 2, Math.PI), mat(AMARELO)); aba.position.set(0, 0.06, 0.18); g.add(aba);
      break;
    }
    case 'coroa': {
      const anel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.1, 16, 1, true), ouro); anel.position.y = 0.26; g.add(anel);
      for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), ouro); const a = (i / 6) * Math.PI * 2; p.position.set(Math.cos(a) * 0.2, 0.36, Math.sin(a) * 0.2); g.add(p); }
      break;
    }
    case 'apito': {
      const ap = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.06), mat(0xe5e7eb, { me: 0.8, ri: 0.2 })); ap.position.set(0.05, -0.33, 0.24); g.add(ap);
      break;
    }
    case 'oculos': {
      for (const x of [-0.09, 0.09]) { const o = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 16), mat(AMARELO, { me: 0.6 })); o.position.set(x, 0.02, 0.255); g.add(o); }
      break;
    }
    case 'radar': {
      const prato = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 8, 0, Math.PI * 2, 0, Math.PI / 3), mat(0xcbd5e1, { me: 0.6, ri: 0.3 }));
      prato.position.y = 0.42; prato.rotation.x = Math.PI; prato.name = 'gira'; g.add(prato);
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.18, 6), mat(0xcbd5e1)); h.position.y = 0.3; g.add(h);
      break;
    }
    case 'termometro': {
      const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), mat(0xffffff, { ri: 0.1 })); tubo.position.set(0.36, 0.05, 0); g.add(tubo);
      const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), mat(0xef4444, { em: 0.8 })); bulbo.position.set(0.36, -0.18, 0); g.add(bulbo);
      const coluna = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 6), mat(0xef4444, { em: 0.8 })); coluna.position.set(0.36, 0, 0.01); coluna.name = 'coluna'; g.add(coluna);
      break;
    }
    case 'microfone': {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), mat(0x9ca3af, { me: 0.7 })); m.position.set(0.18, -0.1, 0.3); g.add(m);
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 6), mat(0x111111)); c.position.set(0.18, -0.2, 0.28); c.rotation.x = 0.3; g.add(c);
      break;
    }
    case 'luneta': {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.34, 10), mat(AMARELO, { me: 0.6, ri: 0.3 })); l.rotation.x = Math.PI / 2.3; l.position.set(0.2, 0.0, 0.3); g.add(l);
      break;
    }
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

/** Uma baia: mesa branca com borda amarela, monitor, cadeira preta com listra da cor do agente e o avatar. */
function montarPosto(a: AgenteEscritorio, i: number): Posto {
  const grupo = new THREE.Group(); grupo.name = a.id;
  const cor = new THREE.Color(a.cor);
  const sombra = new THREE.Mesh(G.sombra, new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false, opacity: 0.5 }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.set(0, 0.01, -0.6); grupo.add(sombra);
  const tampo = new THREE.Mesh(G.tampo, mat(BRANCO, { ri: 0.35 })); tampo.position.set(0, 0.78, -0.35); grupo.add(tampo);
  const borda = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.03, 0.03), mat(AMARELO, { em: 0.3 })); borda.position.set(0, 0.78, 0.21); grupo.add(borda);
  for (const [x, z] of [[-1.02, -0.85], [1.02, -0.85], [-1.02, 0.15], [1.02, 0.15]]) { const p = new THREE.Mesh(G.perna, mat(PRETO, { me: 0.4 })); p.position.set(x, 0.39, z); grupo.add(p); }
  const mon = new THREE.Mesh(G.monitor, mat(0x111114, { ri: 0.3 })); mon.position.set(0, 1.28, -0.7); grupo.add(mon);
  const haste = new THREE.Mesh(G.haste, mat(0x2a2a30)); haste.position.set(0, 0.96, -0.7); grupo.add(haste);
  const tela = new THREE.Mesh(G.tela, new THREE.MeshBasicMaterial({ map: texturaTela(a.nome, a.cor) }));
  tela.position.set(0, 1.28, -0.73); tela.rotation.y = Math.PI; grupo.add(tela);
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.05), mat(a.cor, { em: 0.6 })); faixa.position.set(0, 1.04, -0.673); grupo.add(faixa);
  const teclado = new THREE.Mesh(G.teclado, mat(0x222228)); teclado.position.set(0, 0.835, -0.25); grupo.add(teclado);
  const caneca = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 10), mat(PRETO)); caneca.position.set(-0.7, 0.87, -0.2); grupo.add(caneca);
  const nota = new THREE.Mesh(G.nota, new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide }));
  nota.position.set(0.42, 1.48, -0.66); nota.rotation.z = 0.15; nota.visible = false; grupo.add(nota);
  const placa = new THREE.Mesh(G.placa, new THREE.MeshBasicMaterial({ map: texturaPlaca(a.nome, a.cargo) }));
  placa.position.set(0, 0.5, 0.22); grupo.add(placa);
  const cadeira = new THREE.Group(); cadeira.position.set(0, 0, -1.45);
  const assento = new THREE.Mesh(G.assento, mat(PRETO, { ri: 0.5 })); assento.position.y = 0.48; cadeira.add(assento);
  const encosto = new THREE.Mesh(G.encosto, mat(PRETO, { ri: 0.5 })); encosto.position.set(0, 0.9, -0.3); cadeira.add(encosto);
  const listra = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.092), mat(a.cor, { em: 0.25 })); listra.position.set(0, 0.9, -0.3); cadeira.add(listra);
  const pe = new THREE.Mesh(G.pe, mat(0x9ca3af, { me: 0.7, ri: 0.3 })); pe.position.y = 0.24; cadeira.add(pe);
  const base = new THREE.Mesh(G.base, mat(0x27272a, { me: 0.5 })); base.position.y = 0.04; cadeira.add(base);
  grupo.add(cadeira);
  const corpo = new THREE.Group(); corpo.position.set(0, 0.95, -1.42);
  const tronco = new THREE.Mesh(G.corpo, new THREE.MeshStandardMaterial({ map: texturaCamisa(a.cor, a.numero), roughness: 0.7 })); corpo.add(tronco);
  const cabeca = new THREE.Group(); cabeca.position.y = 0.55; corpo.add(cabeca);
  const cranio = new THREE.Mesh(G.cabeca, mat(0xf4f4f5, { ri: 0.35 })); cabeca.add(cranio);
  const visor = new THREE.Mesh(G.visor, mat(0x050505, { ri: 0.1, me: 0.4 })); visor.position.set(0, 0.02, 0.2); cabeca.add(visor);
  const olhos: THREE.Mesh[] = [];
  for (const x of [-0.08, 0.08]) { const o = new THREE.Mesh(G.olho, new THREE.MeshBasicMaterial({ color: cor })); o.position.set(x, 0.03, 0.255); cabeca.add(o); olhos.push(o); }
  const acc = acessorio(a.acessorio, a.cor); cabeca.add(acc);
  const bracoE = new THREE.Mesh(G.braco, mat(a.cor)); bracoE.position.set(-0.33, 0.05, 0.25); bracoE.rotation.x = -1.2; corpo.add(bracoE);
  const bracoD = new THREE.Mesh(G.braco, mat(a.cor)); bracoD.position.set(0.33, 0.05, 0.25); bracoD.rotation.x = -1.2; corpo.add(bracoD);
  const haloMat = new THREE.MeshStandardMaterial({ color: COR_STATUS[a.status], emissive: new THREE.Color(COR_STATUS[a.status]), emissiveIntensity: 1 });
  const halo = new THREE.Mesh(G.halo, haloMat); halo.position.y = 0.95; halo.rotation.x = Math.PI / 2; corpo.add(halo);
  const pernas: THREE.Mesh[] = [];
  for (const x of [-0.12, 0.12]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.34, 4, 8), mat(0x1f2937)); l.position.set(x, -0.62, 0); l.visible = false; corpo.add(l); pernas.push(l); }
  grupo.add(corpo);
  const ancora = new THREE.Object3D(); ancora.position.set(0, 1.4, 0); corpo.add(ancora);
  const alvoClique = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), new THREE.MeshBasicMaterial({ visible: false }));
  alvoClique.position.set(0, 1.1, -0.7); alvoClique.userData.id = a.id; grupo.add(alvoClique);
  return { id: a.id, grupo, corpo, cabeca, bracoE, bracoD, olhos, halo, haloMat, tela, nota, status: a.status, fase: i * 0.77, alvoClique, acc, ancora,
    tronco, camisaOrig: tronco.material as THREE.Material, numero: a.numero,
    pernas, modo: 'mesa', caminho: [], rotAlvo: 0, pausado: false, destino: 'mesa', vaga: null, manual: false, autoVolta: 0 };
}

/** Mesa vazia de uma vaga aberta: cadeira encostada e a placa com a função proposta. */
function montarVaga(titulo: string) {
  const g = new THREE.Group();
  const tampo = new THREE.Mesh(G.tampo, mat(BRANCO, { ri: 0.35 })); tampo.position.set(0, 0.78, -0.35); g.add(tampo);
  for (const [x, z] of [[-1.02, -0.85], [1.02, -0.85], [-1.02, 0.15], [1.02, 0.15]]) { const p = new THREE.Mesh(G.perna, mat(PRETO, { me: 0.4 })); p.position.set(x, 0.39, z); g.add(p); }
  const cadeira = new THREE.Group(); cadeira.position.set(0, 0, -1.25);
  const assento = new THREE.Mesh(G.assento, mat(PRETO, { ri: 0.5 })); assento.position.y = 0.48; cadeira.add(assento);
  const encosto = new THREE.Mesh(G.encosto, mat(PRETO, { ri: 0.5 })); encosto.position.set(0, 0.9, -0.3); cadeira.add(encosto);
  const pe = new THREE.Mesh(G.pe, mat(0x9ca3af, { me: 0.7, ri: 0.3 })); pe.position.y = 0.24; cadeira.add(pe);
  g.add(cadeira);
  const placa = new THREE.Mesh(G.placa, new THREE.MeshBasicMaterial({ map: texturaPlaca('VAGA ABERTA', titulo) })); placa.position.set(0, 0.5, 0.22); g.add(placa);
  const aviso = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.38), new THREE.MeshBasicMaterial({ map: texturaLetreiro('VAGA ABERTA', '#f5c400', '#0b0b0c', 512, 128), side: THREE.DoubleSide }));
  aviso.position.set(0, 1.25, -0.6); aviso.rotation.x = -0.2; g.add(aviso);
  return g;
}

/** Sala de vidro com caixilho preto, faixa amarela e placa com o nome. Abre para a frente (+z), com vão de porta. */
function salaDeVidro(larg: number, prof: number, placaTexto: string, corFaixa: number | string = AMARELO, altura = 2.7) {
  const g = new THREE.Group();
  const vidro = new THREE.MeshStandardMaterial({ color: 0xcfe8f7, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const perfil = mat(PRETO, { me: 0.5, ri: 0.3 });
  const piso = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.04, prof), mat(0xf4f1ea, { ri: 0.4 })); piso.position.y = 0.02; g.add(piso);
  // frente: dois painéis com vão de porta no meio
  const vao = 1.3, lado = (larg - vao) / 2;
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(lado, altura), vidro); p.position.set(s * (vao / 2 + lado / 2), altura / 2, prof / 2); g.add(p);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, altura, 0.06), perfil); m.position.set(s * vao / 2, altura / 2, prof / 2); g.add(m);
  }
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(prof, altura), vidro); p.rotation.y = Math.PI / 2; p.position.set(s * larg / 2, altura / 2, 0); g.add(p);
    for (const z of [-prof / 2, prof / 2]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, altura, 0.06), perfil); m.position.set(s * larg / 2, altura / 2, z); g.add(m); }
  }
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(larg, altura), mat(0xffffff, { ri: 0.9 })); fundo.position.set(0, altura / 2, -prof / 2); g.add(fundo);
  // faixa e testeira com o nome
  const topo = new THREE.Mesh(new THREE.BoxGeometry(larg + 0.06, 0.08, 0.08), perfil); topo.position.set(0, altura, prof / 2); g.add(topo);
  const faixa = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.06, 0.02), mat(corFaixa, { em: 0.4 })); faixa.position.set(0, 1.05, prof / 2 + 0.01); g.add(faixa);
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(larg - 0.4, 3.4), 0.42), new THREE.MeshBasicMaterial({ map: texturaLetreiro(placaTexto, '#0b0b0c', '#f5c400', 1024, 128) }));
  placa.position.set(0, altura - 0.3, prof / 2 + 0.02); g.add(placa);
  return g;
}

function divisoria(comp: number, rotY = 0) {
  const g = new THREE.Group();
  const painel = new THREE.Mesh(new THREE.BoxGeometry(comp, 1.15, 0.05), mat(0xe7e5e0, { ri: 0.8 })); painel.position.y = 0.575; g.add(painel);
  const capa = new THREE.Mesh(new THREE.BoxGeometry(comp, 0.04, 0.07), mat(AMARELO, { em: 0.2 })); capa.position.y = 1.17; g.add(capa);
  g.rotation.y = rotY; return g;
}

function planta(x: number, z: number, esc = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(esc);
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.5, 14), mat(PRETO, { ri: 0.4 })); vaso.position.y = 0.25; g.add(vaso);
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32 - i * 0.04, 0), mat(i % 2 ? 0x2f7d32 : 0x3f9d43, { ri: 0.8 })); f.position.set(Math.sin(i * 2) * 0.12, 0.75 + i * 0.28, Math.cos(i * 2) * 0.12); g.add(f); }
  return g;
}

function sofa(cor = PRETO) {
  const g = new THREE.Group(); const m = mat(cor, { ri: 0.7 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 0.85), m); a.position.y = 0.3; g.add(a);
  const e = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 0.2), m); e.position.set(0, 0.7, -0.33); g.add(e);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.55, 0.85), m); b.position.set(s * 1.1, 0.45, 0); g.add(b); }
  const almof = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 0.12), mat(AMARELO)); almof.position.set(0.6, 0.68, -0.18); almof.rotation.z = 0.2; g.add(almof);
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
  const renderer = new THREE.WebGLRenderer({ antialias: !celular, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, celular ? 1.25 : 1.5));
  renderer.setSize(W(), H()); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  el.appendChild(renderer.domElement); renderer.domElement.style.touchAction = 'none';

  const cena = new THREE.Scene();
  cena.background = new THREE.Color(0xf2f4f6);
  cena.fog = new THREE.Fog(0xf2f4f6, 55, 95);
  const camera = new THREE.PerspectiveCamera(celular ? 58 : 44, W() / H(), 0.1, 200);
  const controles = new OrbitControls(camera, renderer.domElement);
  controles.enableDamping = true; controles.dampingFactor = 0.08;
  controles.maxPolarAngle = Math.PI * 0.46; controles.minDistance = 4; controles.maxDistance = 60;

  cena.add(new THREE.HemisphereLight(0xffffff, 0xd9d4c7, 1.9));
  const sol = new THREE.DirectionalLight(0xfff8ea, 1.5); sol.position.set(-10, 20, 14); cena.add(sol);
  const janelaLuz = new THREE.DirectionalLight(0xdbeafe, 0.6); janelaLuz.position.set(0, 10, -30); cena.add(janelaLuz);

  // ── Planta do andar (x: -23 a 23 · z: -16 a 15) ──
  const LARG = 46, Z0 = -16, Z1 = 15;
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(LARG, Z1 - Z0), new THREE.MeshStandardMaterial({ map: texturaPiso(), roughness: 0.55, metalness: 0.05 }));
  chao.rotation.x = -Math.PI / 2; chao.position.z = (Z0 + Z1) / 2; cena.add(chao);
  // corredor com faixa preta e amarela e o meio-campo pintado no chão (o toque de futebol)
  const corredor = new THREE.Mesh(new THREE.PlaneGeometry(LARG - 2, 0.14), mat(AMARELO, { em: 0.15 })); corredor.rotation.x = -Math.PI / 2; corredor.position.set(0, 0.012, -3.6); cena.add(corredor);
  const corredor2 = new THREE.Mesh(new THREE.PlaneGeometry(LARG - 2, 0.14), mat(PRETO)); corredor2.rotation.x = -Math.PI / 2; corredor2.position.set(0, 0.012, -3.35); cena.add(corredor2);
  const circulo = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.24, 64), mat(AMARELO, { em: 0.15 })); circulo.rotation.x = -Math.PI / 2; circulo.position.set(0, 0.013, -3.5); cena.add(circulo);
  const marca = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), mat(PRETO)); marca.rotation.x = -Math.PI / 2; marca.position.set(0, 0.014, -3.5); cena.add(marca);

  // paredes brancas + janelão com a vista da Faria Lima
  const paredeMat = mat(0xffffff, { ri: 0.95 });
  const vista = new THREE.Mesh(new THREE.PlaneGeometry(LARG + 20, 14), new THREE.MeshBasicMaterial({ map: texturaJanela() })); vista.position.set(0, 4, Z0 - 7); cena.add(vista);
  const vidroJ = new THREE.Mesh(new THREE.PlaneGeometry(LARG - 16, 4.2), new THREE.MeshStandardMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.12, roughness: 0.05 }));
  vidroJ.position.set(8, 2.4, Z0); cena.add(vidroJ);
  for (let x = -7; x <= 23; x += 3.75) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.4, 0.12), mat(PRETO, { me: 0.5 })); m.position.set(x, 2.4, Z0); cena.add(m); }
  const peitoril = new THREE.Mesh(new THREE.BoxGeometry(30, 0.3, 0.3), paredeMat); peitoril.position.set(8, 0.15, Z0); cena.add(peitoril);
  const vigaJ = new THREE.Mesh(new THREE.BoxGeometry(30, 0.5, 0.3), paredeMat); vigaJ.position.set(8, 4.75, Z0); cena.add(vigaJ);
  const latE = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5, Z1 - Z0), paredeMat); latE.position.set(-LARG / 2, 2.5, (Z0 + Z1) / 2); cena.add(latE);
  const rodape = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, Z1 - Z0), mat(PRETO)); rodape.position.set(-LARG / 2, 0.06, (Z0 + Z1) / 2); cena.add(rodape);

  // ── Entrada: parede preta com a logo, telão de redação e o organograma ──
  const paredePreta = new THREE.Mesh(new THREE.BoxGeometry(16, 5, 0.3), mat(0x0b0b0c, { ri: 0.6 })); paredePreta.position.set(-15, 2.5, Z0); cena.add(paredePreta);
  const filete = new THREE.Mesh(new THREE.BoxGeometry(16, 0.08, 0.32), mat(AMARELO, { em: 0.9 })); filete.position.set(-15, 0.4, Z0 + 0.01); cena.add(filete);
  const loader = new THREE.TextureLoader();
  const carregar = (url: string) => new Promise<THREE.Texture | null>((ok) => loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; ok(t); }, undefined, () => ok(null)));
  const [logo, logoTfc] = await Promise.all([carregar('/img/logo-o-novorizontino-transparente.png'), carregar('/img/tigre-fc-logo-480.webp')]);
  if (logo) { const l = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4 * 427 / 900), new THREE.MeshBasicMaterial({ map: logo, transparent: true })); l.position.set(-18.6, 3.25, Z0 + 0.17); cena.add(l); }
  // telão
  const telaoTex = canvasTex(1280, 640, () => null);
  const telao = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 3.6), new THREE.MeshBasicMaterial({ map: telaoTex.tex }));
  telao.position.set(-11.2, 2.55, Z0 + 0.17); cena.add(telao);
  const molduraT = new THREE.Mesh(new THREE.BoxGeometry(7.4, 3.8, 0.08), mat(0x1f1f22, { me: 0.6, ri: 0.3 })); molduraT.position.set(-11.2, 2.55, Z0 + 0.12); cena.add(molduraT);
  const alvoTelao = new THREE.Mesh(new THREE.BoxGeometry(7.4, 3.8, 0.6), new THREE.MeshBasicMaterial({ visible: false })); alvoTelao.position.copy(telao.position); alvoTelao.userData.id = 'telao'; cena.add(alvoTelao);
  let telaoDados: Telao | null = null;
  let placarJogo: { adversario: string; nov: number; adv: number } | null = null;
  const fmtN = (n: number | null) => (n === null ? '—' : n.toLocaleString('pt-BR'));
  const desenharTelao = (t: number) => {
    const c = telaoTex.c, d = telaoDados;
    c.fillStyle = '#050506'; c.fillRect(0, 0, 1280, 640);
    c.fillStyle = '#f5c400'; c.fillRect(0, 0, 1280, 64);
    c.fillStyle = '#0b0b0c'; c.font = '900 38px Arial Black, Arial';
    c.fillText(placarJogo ? `AO VIVO · FURIA NOVORIZONTINO ${placarJogo.nov} x ${placarJogo.adv} ${placarJogo.adversario.toUpperCase()}`.slice(0, 52) : 'FOCO: BATER A META ATÉ A ESTREIA · 10/01', 28, 46);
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
  const org = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.5), new THREE.MeshBasicMaterial({ map: orgTex.tex }));
  org.position.set(-LARG / 2 + 0.17, 2.6, -8.5); org.rotation.y = Math.PI / 2; cena.add(org);
  const alvoOrg = new THREE.Mesh(new THREE.BoxGeometry(0.6, 4.6, 6.5), new THREE.MeshBasicMaterial({ visible: false })); alvoOrg.position.copy(org.position); alvoOrg.userData.id = 'organograma'; cena.add(alvoOrg);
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
  const grama = new THREE.Mesh(new THREE.PlaneGeometry(6, 4.4), mat(0x3f9d43, { ri: 1 })); grama.rotation.x = -Math.PI / 2; grama.position.set(-17.5, 0.015, -9.2); cena.add(grama);
  const linhaG = new THREE.Mesh(new THREE.RingGeometry(0.9, 0.98, 40), mat(0xffffff)); linhaG.rotation.x = -Math.PI / 2; linhaG.position.set(-17.5, 0.02, -9.2); cena.add(linhaG);
  const golMini = new THREE.Group(); golMini.position.set(-20.2, 0, -9.2); golMini.rotation.y = Math.PI / 2; cena.add(golMini);
  { const b = mat(0xffffff, { ri: 0.3 }); for (const x of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8), b); p.position.set(x, 0.6, 0); golMini.add(p); }
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.08, 8), b); t.rotation.z = Math.PI / 2; t.position.y = 1.2; golMini.add(t);
    const rede = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.BoxGeometry(2, 1.2, 0.7, 8, 5, 3)), new THREE.LineBasicMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.5 })); rede.position.set(0, 0.6, -0.35); golMini.add(rede); }
  const bola = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.5 }));
  bola.add(new THREE.LineSegments(new THREE.EdgesGeometry(bola.geometry), new THREE.LineBasicMaterial({ color: 0x111111 }))); cena.add(bola);
  const s1 = sofa(); s1.position.set(-15.4, 0, -12.4); cena.add(s1);
  // Sala de descompressão: videogame com futebol na TV, puffs pretos e amarelos
  const piso2 = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.4), mat(0x111111, { ri: 0.95 })); piso2.rotation.x = -Math.PI / 2; piso2.position.set(-18.2, 0.014, -13.6); cena.add(piso2);
  const placaDesc = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.42), new THREE.MeshBasicMaterial({ map: texturaLetreiro('DESCOMPRESSÃO', '#f5c400', '#0b0b0c', 1024, 136) })); placaDesc.position.set(-18.4, 4.3, -15.82); cena.add(placaDesc);
  const jogoTex = canvasTex(512, 288, () => null);
  const tvJogo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.46), new THREE.MeshBasicMaterial({ map: jogoTex.tex })); tvJogo.position.set(-19.6, 1.55, -15.6); cena.add(tvJogo);
  const rack = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.45, 0.5), mat(BRANCO)); rack.position.set(-19.6, 0.23, -15.45); cena.add(rack);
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
  // Copa: bancada branca com máquina de café, entre a sala de reunião e a diretoria
  const bancada = new THREE.Mesh(new THREE.BoxGeometry(3, 0.95, 0.7), mat(BRANCO, { ri: 0.4 })); bancada.position.set(3.9, 0.475, -15.4); cena.add(bancada);
  const tampoC = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.05, 0.74), mat(PRETO, { ri: 0.2, me: 0.4 })); tampoC.position.set(3.9, 0.97, -15.4); cena.add(tampoC);
  const maquina = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.45), mat(0x27272a, { me: 0.7, ri: 0.3 })); maquina.position.set(3.2, 1.3, -15.45); cena.add(maquina);
  const luzMaq = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.02), mat(AMARELO, { em: 1.2 })); luzMaq.position.set(3.2, 1.45, -15.21); cena.add(luzMaq);
  for (let i = 0; i < 3; i++) { const x = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 10), mat(i % 2 ? AMARELO : BRANCO)); x.position.set(4.1 + i * 0.25, 1.05, -15.3); cena.add(x); }
  const mesaAlta = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 20), mat(PRETO)); mesaAlta.position.set(3.9, 1.05, -13.3); cena.add(mesaAlta);
  const pAlta = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.05, 8), mat(0x9ca3af, { me: 0.7 })); pAlta.position.set(3.9, 0.52, -13.3); cena.add(pAlta);
  const placaCopa = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.42), new THREE.MeshBasicMaterial({ map: texturaLetreiro('☕ COPA', '#0b0b0c', '#f5c400', 512, 136) })); placaCopa.position.set(3.9, 2.4, -15.82); cena.add(placaCopa);
  if (logoTfc) { const t = new THREE.Mesh(new THREE.PlaneGeometry(3, 3 * 262 / 480), new THREE.MeshBasicMaterial({ map: logoTfc, transparent: true })); t.position.set(-LARG / 2 + 0.17, 3.1, -3); t.rotation.y = Math.PI / 2; cena.add(t); }
  [[-21.8, -14.8], [-8, -14.8], [-21.8, 13.5], [21.5, 13.5], [1.2, -14.6]].forEach(([x, z]) => cena.add(planta(x, z, 1.2)));

  // ── Postos ──
  const postos: Posto[] = [];
  const colocar = (a: AgenteEscritorio, x: number, z: number) => { const p = montarPosto(a, postos.length); p.grupo.position.set(x, 0, z); postos.push(p); cena.add(p.grupo); return p; };
  const salasAlvo: THREE.Mesh[] = [];
  const centrosSetor: Record<string, THREE.Vector3> = {};

  // Presidência (canto do fundo, à direita): a sala do Felipe
  const pres = salaDeVidro(9, 7.4, 'PRESIDÊNCIA · FELIPE', AMARELO, 3.2); pres.position.set(17.8, 0, -12.2); cena.add(pres);
  const salaChefe = new THREE.Group(); salaChefe.position.set(17.8, 0, -12.2); cena.add(salaChefe);
  const tapete = new THREE.Mesh(new THREE.CircleGeometry(2, 48), mat(0x111111, { ri: 0.9 })); tapete.rotation.x = -Math.PI / 2; tapete.position.set(0, 0.05, 0.6); salaChefe.add(tapete);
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
    const b = new THREE.Mesh(G.base, mat(0x27272a)); b.position.y = 0.05; trono.add(b); }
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
    c.fillStyle = '#fde047'; c.font = '900 84px Arial Black, Arial'; c.fillText(String(dir), 560, 190);
    c.font = '700 28px Arial'; c.fillText('direções', 540, 240); c.fillText('abertas', 552, 272);
    placarTex.tex.needsUpdate = true;
  };
  desenharPlacar(0, agentes.length, 0);
  const sofaChefe = sofa(); sofaChefe.position.set(-3, 0, -2.6); salaChefe.add(sofaChefe);
  salaChefe.add(planta(3.8, -3, 1.1));
  // camisa emoldurada (número 1, preta e amarela)
  const quadro = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.4), new THREE.MeshBasicMaterial({ map: texturaCamisa('#0b0b0c', 1) })); quadro.position.set(4.46, 1.9, 0.5); quadro.rotation.y = -Math.PI / 2; salaChefe.add(quadro);
  const alvoChefe = new THREE.Mesh(new THREE.BoxGeometry(9, 3.2, 7.4), new THREE.MeshBasicMaterial({ visible: false })); alvoChefe.position.set(17.8, 1.6, -12.2); alvoChefe.userData.id = 'chefe'; cena.add(alvoChefe); salasAlvo.push(alvoChefe);
  const ancoraChefe = new THREE.Object3D(); ancoraChefe.position.set(17.8, 3.7, -8.6); cena.add(ancoraChefe);

  // Diretoria (ao lado da presidência) + gabinete em baias na frente
  const dirSup = agentes.find((a) => a.setor === 'diretoria' && a.supervisor);
  const salaDir = salaDeVidro(6.4, 5.4, 'DIRETORIA', AMARELO, 2.9); salaDir.position.set(8.8, 0, -13.2); cena.add(salaDir);
  if (dirSup) colocar(dirSup, 8.8, -11.6);
  const gabinete = agentes.filter((a) => a.setor === 'diretoria' && !a.supervisor);
  gabinete.forEach((a, i) => colocar(a, 6.6 + i * 4.4, -6.2));
  if (gabinete.length > 1) { const d = divisoria(2.6, Math.PI / 2); d.position.set(8.8, 0, -7); cena.add(d); }
  centrosSetor.diretoria = new THREE.Vector3(8.8, 0, -9);

  // Sala de reunião (vidro), entre o lounge e a diretoria
  const REU = new THREE.Vector3(-1.6, 0, -12.4);
  const salaReu = salaDeVidro(7.6, 6.4, 'SALA DE REUNIÃO', AMARELO, 2.9); salaReu.position.copy(REU); cena.add(salaReu);
  const mesaReu = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.08, 1.6), mat(BRANCO, { ri: 0.3 })); mesaReu.position.set(REU.x, 0.76, REU.z); cena.add(mesaReu);
  const tiraReu = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.012, 0.18), mat(AMARELO, { em: 0.2 })); tiraReu.position.set(REU.x, 0.81, REU.z); cena.add(tiraReu);
  for (const x of [-1.9, 1.9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 1.2), mat(PRETO)); p.position.set(REU.x + x, 0.37, REU.z); cena.add(p); }
  const tvReu = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.35), new THREE.MeshBasicMaterial({ map: texturaLetreiro('  PAUTA DO DIA ⚡', '#0b0b0c', '#f5c400', 1024, 576) })); tvReu.position.set(REU.x, 1.8, REU.z - 3.15); cena.add(tvReu);

  // Pontos para onde as equipes vão quando você manda (cada um com a direção para onde olham)
  const vagas: Record<Exclude<Destino, 'mesa'>, { p: THREE.Vector3; rot: number; senta?: boolean }[]> = { telao: [], reuniao: [], chefe: [], lounge: [], cafe: [] };
  for (let i = 0; i < 21; i++) { const f = Math.floor(i / 7), c = i % 7; vagas.telao.push({ p: new THREE.Vector3(-14.6 + c * 1.15 + (f % 2) * 0.5, 0, -11.6 + f * 1.2), rot: Math.PI }); }
  for (let i = 0; i < 5; i++) { vagas.reuniao.push({ p: new THREE.Vector3(REU.x - 1.8 + i * 0.9, 0, REU.z - 1.25), rot: 0 }); vagas.reuniao.push({ p: new THREE.Vector3(REU.x - 1.8 + i * 0.9, 0, REU.z + 1.25), rot: Math.PI }); }
  vagas.reuniao.push({ p: new THREE.Vector3(REU.x - 2.8, 0, REU.z), rot: Math.PI / 2 }, { p: new THREE.Vector3(REU.x + 2.8, 0, REU.z), rot: -Math.PI / 2 });
  for (let i = 0; i < 9; i++) vagas.reuniao.push({ p: new THREE.Vector3(REU.x - 3 + i * 0.75, 0, REU.z + 4.2), rot: Math.PI });
  for (let i = 0; i < 21; i++) { const f = Math.floor(i / 7), c = i % 7; vagas.chefe.push({ p: new THREE.Vector3(14.4 + c * 1.1 + (f % 2) * 0.5, 0, -7 + f * 1.15), rot: Math.PI }); }
  for (const [x, z] of [[-20.8, -13.4], [-19.6, -13.1], [-18.4, -13.4], [-21.4, -12.2], [-17.8, -12.2]]) vagas.lounge.push({ p: new THREE.Vector3(x, 0, z), rot: Math.PI, senta: true });
  for (const x of [-16, -15.4, -14.8]) vagas.lounge.push({ p: new THREE.Vector3(x, 0, -12.2), rot: 0, senta: true });
  for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2; vagas.lounge.push({ p: new THREE.Vector3(-17.5 + Math.cos(a) * 2.3, 0, -9.2 + Math.sin(a) * 1.7), rot: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = 0.9 + Math.floor(i / 6) * 0.9; vagas.cafe.push({ p: new THREE.Vector3(3.9 + Math.cos(a) * r, 0, -13.3 + Math.sin(a) * r), rot: Math.atan2(-Math.cos(a), -Math.sin(a)) }); }


  // Setores: sala do supervisor ao fundo, baias com divisórias baixas na frente
  const outros = setores.filter((s) => s.id !== 'diretoria');
  outros.forEach((s, i) => {
    const cx = -16.5 + i * 11;
    const sup = agentes.find((a) => a.setor === s.id && a.supervisor);
    const sala = salaDeVidro(5.2, 4, `SUPERVISÃO · ${s.nome.toUpperCase()}`.slice(0, 30), s.cor, 2.7); sala.position.set(cx, 0, 0.6); cena.add(sala);
    if (sup) colocar(sup, cx, 1.7);
    const time = agentes.filter((a) => a.setor === s.id && !a.supervisor);
    time.forEach((a, j) => colocar(a, cx + ((j % 3) - 1) * 3.4, 6.6 + Math.floor(j / 3) * 4.4));
    const vagasSetor = (op.vagas ?? []).filter((v) => v.setor === s.id).slice(0, Math.max(0, 6 - time.length));
    vagasSetor.forEach((v, k) => { const j = time.length + k; const m = montarVaga(v.titulo); m.position.set(cx + ((j % 3) - 1) * 3.4, 0, 6.6 + Math.floor(j / 3) * 4.4); cena.add(m); });
    // divisórias baixas: entre as colunas e nas costas de cada fileira
    const filas = Math.max(1, Math.ceil((time.length + vagasSetor.length) / 3));
    for (const dx of [-1.7, 1.7]) { const esp = divisoria(filas * 4.4 - 0.4, Math.PI / 2); esp.position.set(cx + dx, 0, 6.6 + (filas - 1) * 2.2 - 0.6); cena.add(esp); }
    for (let f = 0; f < filas; f++) { const d = divisoria(10.2, 0); d.position.set(cx, 0, 6.6 + f * 4.4 - 2.35); cena.add(d); }
    // letreiro pendurado do setor
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.62), new THREE.MeshBasicMaterial({ map: texturaLetreiro(s.nome.toUpperCase(), '#f5c400', '#0b0b0c', 1024, 136), side: THREE.DoubleSide }));
    placa.position.set(cx, 4.4, 4.2); cena.add(placa);
    for (const x of [-1.8, 1.8]) { const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.2, 4), mat(PRETO)); cabo.position.set(cx + x, 5.3, 4.2); cena.add(cabo); }
    // luminária linear
    const luz = new THREE.Mesh(new THREE.BoxGeometry(8, 0.06, 0.25), mat(0xffffff, { em: 1.2 })); luz.position.set(cx, 5.6, 8.6); cena.add(luz);
    centrosSetor[s.id] = new THREE.Vector3(cx, 0, 5);
  });

  // raios do logo flutuando perto do teto (amarelos, com rotação lenta)
  const raioForma = new THREE.Shape([[0, 0.5], [0.22, 0.05], [0.08, 0.05], [0.18, -0.5], [-0.12, -0.02], [0.03, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)));
  const raioGeo = new THREE.ExtrudeGeometry(raioForma, { depth: 0.06, bevelEnabled: false });
  const raios: THREE.Mesh[] = [];
  for (let i = 0; i < (celular ? 5 : 9); i++) {
    const r = new THREE.Mesh(raioGeo, mat(AMARELO, { em: 0.6, me: 0.4 }));
    r.position.set(-20 + ((i * 7.3) % 40), 5.2 + (i % 3) * 0.6, -12 + ((i * 5.1) % 24)); r.userData.f = i; cena.add(r); raios.push(r);
  }

  // ── Movimento: rotas pelo corredor central (z = -3,5) e pelos vãos entre os setores ──
  const CORR = -3.5;
  const vao = (x: number) => Math.max(-22, Math.min(22, Math.round(x / 11) * 11));
  const V = (x: number, z: number) => new THREE.Vector3(x, 0, z);
  const casa = (p: Posto) => V(p.grupo.position.x, p.grupo.position.z - 1.42);
  const saidaDe = (p: Posto) => { const c = casa(p); return [V(c.x + 1.45, c.z), V(c.x + 1.45, c.z + 2.3)]; };
  const ateCorredor = (de: THREE.Vector3) => (de.z > -2 ? [V(vao(de.x), de.z), V(vao(de.x), CORR)] : [V(de.x, CORR)]);
  const doCorredor = (para: THREE.Vector3) => (para.z > -2 ? [V(vao(para.x), CORR), V(vao(para.x), para.z)] : [V(para.x, CORR)]);
  const ondeEsta = (p: Posto) => V(p.grupo.position.x + p.corpo.position.x, p.grupo.position.z + p.corpo.position.z);
  const ocupadas = new Set<THREE.Vector3>();
  const sentaEm = new Map<string, boolean>();
  function mover(ids: string[], destino: Destino) {
    for (const id of ids) {
      const p = postos.find((x) => x.id === id); if (!p) continue;
      if (p.destino === destino && destino !== 'mesa') continue;
      if (p.vaga) { ocupadas.delete(p.vaga); p.vaga = null; }
      const de = ondeEsta(p);
      const rota: THREE.Vector3[] = p.modo === 'mesa' ? saidaDe(p) : [];
      const inicio = rota.length ? rota[rota.length - 1] : de;
      if (destino === 'mesa') {
        if (p.modo === 'mesa') continue;
        const s = saidaDe(p);
        rota.push(...ateCorredor(inicio), ...doCorredor(s[1]), s[1], s[0], casa(p));
        p.rotAlvo = 0;
      } else {
        const livre = vagas[destino].find((v) => !ocupadas.has(v.p)) ?? vagas[destino][0];
        ocupadas.add(livre.p); p.vaga = livre.p; sentaEm.set(p.id, !!livre.senta);
        rota.push(...ateCorredor(inicio), ...doCorredor(livre.p), livre.p.clone());
        p.rotAlvo = livre.rot;
      }
      p.caminho = rota; p.destino = destino; p.modo = 'andando';
    }
  }

  // ── Câmera e vistas ──
  type Pose = { pos: THREE.Vector3; alvo: THREE.Vector3 };
  const VISTAS: Record<string, Pose> = {
    geral: { pos: new THREE.Vector3(0, celular ? 46 : 30, celular ? 30 : 31), alvo: new THREE.Vector3(0, 0, celular ? -1 : -2) },
    chefe: { pos: new THREE.Vector3(17.8, 3.4, -16.8), alvo: new THREE.Vector3(10, celular ? -1.5 : 0.6, 4) },
    telao: { pos: new THREE.Vector3(-11.2, 3.2, -6.5), alvo: new THREE.Vector3(-11.2, 2.4, -16) },
    organograma: { pos: new THREE.Vector3(-15.5, 3.2, -8.5), alvo: new THREE.Vector3(-23, 2.5, -8.5) },
    reuniao: { pos: new THREE.Vector3(-1.6, celular ? 12 : 8, celular ? -1 : -3), alvo: new THREE.Vector3(-1.6, 0.5, -12.4) },
    lounge: { pos: new THREE.Vector3(-14.5, celular ? 11 : 7.5, -2.5), alvo: new THREE.Vector3(-18, 0.5, -12) },
    copa: { pos: new THREE.Vector3(3.9, celular ? 10 : 6.5, -5), alvo: new THREE.Vector3(3.9, 0.8, -14) },
    entrada: { pos: new THREE.Vector3(-11.2, celular ? 9 : 5.2, celular ? 3 : 1.5), alvo: new THREE.Vector3(-11.2, celular ? 0.5 : 2, -13) },
    frentechefe: { pos: new THREE.Vector3(16, celular ? 12 : 8, 1.5), alvo: new THREE.Vector3(17, 0.8, -9) },
  };
  for (const [id, c] of Object.entries(centrosSetor)) VISTAS[id] = { pos: new THREE.Vector3(c.x, celular ? 15 : 9.5, c.z + (celular ? 9 : 11)), alvo: new THREE.Vector3(c.x, celular ? -1 : 0.8, c.z - 2) };
  camera.position.set(0, 50, 48);
  controles.target.copy(VISTAS.geral.alvo);
  let voo: { de: THREE.Vector3; para: THREE.Vector3; alvoDe: THREE.Vector3; alvoPara: THREE.Vector3; t: number } | null = null;
  const voar = (p: Pose) => { voo = { de: camera.position.clone(), para: p.pos.clone(), alvoDe: controles.target.clone(), alvoPara: p.alvo.clone(), t: 0 }; };
  voar(VISTAS.geral);

  // ── Toque ──
  const ray = new THREE.Raycaster(); const ponteiro = new THREE.Vector2();
  const alvos = [...postos.map((p) => p.alvoClique), ...salasAlvo, alvoTelao, alvoOrg];
  let toqueIni: { x: number; y: number; t: number } | null = null;
  const onDown = (e: PointerEvent) => { toqueIni = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onUp = (e: PointerEvent) => {
    if (!toqueIni) return;
    const moveu = Math.hypot(e.clientX - toqueIni.x, e.clientY - toqueIni.y) > 8 || performance.now() - toqueIni.t > 600;
    toqueIni = null; if (moveu) return;
    const r = renderer.domElement.getBoundingClientRect();
    ponteiro.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ponteiro, camera);
    const hit = ray.intersectObjects(alvos, false)[0];
    if (hit) op.aoTocar(String(hit.object.userData.id));
  };
  renderer.domElement.addEventListener('pointerdown', onDown);
  renderer.domElement.addEventListener('pointerup', onUp);

  // ── Animação ──
  const relogio = new THREE.Clock(); let rodando = true; let quadroN = 0; let proxAuto = 6; let festaAte = 0; let modoJogo = false;
  const v3 = new THREE.Vector3();
  const animar = () => {
    if (!rodando) return;
    requestAnimationFrame(animar);
    if (document.hidden) return;
    const dt = Math.min(relogio.getDelta(), 0.05), t = relogio.elapsedTime;
    if (voo) {
      voo.t = Math.min(1, voo.t + dt / 1.4); const k = 1 - Math.pow(1 - voo.t, 3);
      camera.position.lerpVectors(voo.de, voo.para, k); controles.target.lerpVectors(voo.alvoDe, voo.alvoPara, k);
      if (voo.t >= 1) voo = null;
    }
    controles.update();
    if (quadroN % 6 === 0) desenharTelao(t);
    if (quadroN % 4 === 0) desenharJogo(t);
    // vida própria: de vez em quando alguém levanta para um café ou uma pausa na descompressão (seus comandos mandam mais)
    if (!modoJogo && t > proxAuto) {
      proxAuto = t + 9 + Math.random() * 9;
      const fora = postos.filter((p) => !p.manual && p.destino !== 'mesa').length;
      const livres = postos.filter((p) => !p.manual && !p.pausado && p.modo === 'mesa' && p.status !== 'parado' && p.status !== 'erro');
      if (fora < (celular ? 2 : 4) && livres.length) {
        const p = livres[Math.floor(Math.random() * livres.length)];
        mover([p.id], Math.random() < 0.5 ? 'cafe' : 'lounge'); p.autoVolta = t + 16 + Math.random() * 18;
      }
    }
    for (const p of postos) if (!p.manual && p.autoVolta && t > p.autoVolta && p.modo === 'fora') { p.autoVolta = 0; mover([p.id], 'mesa'); }
    // bola no lounge: chute ao gol e volta
    const ciclo = (t * 0.45) % 1; const ida = ciclo < 0.5 ? ciclo * 2 : 2 - ciclo * 2;
    bola.position.set(-15.8 - ida * 3.6, 0.2 + Math.abs(Math.sin(ida * Math.PI)) * 0.7, -9.2 + Math.sin(ida * 3) * 0.3);
    bola.rotation.x += dt * 5; bola.rotation.z += dt * 3;
    bolaMesa.rotation.y += dt * 0.8; taca.rotation.y = Math.sin(t * 0.5) * 0.3;
    for (const r of raios) { const f = r.userData.f as number; r.rotation.y = t * (0.5 + (f % 3) * 0.2); r.position.y += Math.sin(t * 1.1 + f) * 0.002; }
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
        p.corpo.position.y = 1.02 + Math.abs(Math.sin(t * 10 + p.fase)) * 0.06;
        p.pernas.forEach((l, k) => { l.visible = true; l.rotation.x = Math.sin(t * 10 + p.fase + k * Math.PI) * 0.6; });
        p.bracoE.rotation.x = Math.sin(t * 10 + p.fase) * 0.7; p.bracoD.rotation.x = -Math.sin(t * 10 + p.fase) * 0.7;
        p.cabeca.rotation.set(0, 0, 0);
        continue;
      }
      if (p.modo === 'fora' && t < festaAte && p.destino === 'telao') {
        p.pernas.forEach((l) => { l.visible = true; l.rotation.x = 0; });
        p.corpo.position.y = 1.02 + Math.abs(Math.sin(t * 9 + p.fase)) * 0.55;
        p.bracoE.rotation.x = -2.9 + Math.sin(t * 14 + p.fase) * 0.25; p.bracoD.rotation.x = -2.9 + Math.cos(t * 14 + p.fase) * 0.25;
        p.cabeca.rotation.x = -0.3; continue;
      }
      if (p.modo === 'fora') {
        const senta = sentaEm.get(p.id);
        p.pernas.forEach((l) => { l.visible = true; l.rotation.x = senta ? -1.3 : 0; });
        p.corpo.position.y = senta ? 0.82 : 1.02 + Math.sin(f * 2) * 0.01;
        if (p.pausado) { p.bracoE.rotation.x = 0.05; p.bracoD.rotation.x = 0.05; p.cabeca.rotation.x = 0.5; }
        else { p.bracoE.rotation.x = p.destino === 'lounge' && senta ? -1.1 + Math.sin(f * 12) * 0.08 : 0.1 + Math.sin(f * 1.3) * 0.15;
          p.bracoD.rotation.x = p.destino === 'reuniao' ? -1.4 + Math.sin(f * 3) * 0.5 : p.destino === 'cafe' ? -1.6 + Math.sin(f * 0.9) * 0.4 : p.destino === 'lounge' && senta ? -1.1 + Math.cos(f * 12) * 0.08 : 0.1; p.cabeca.rotation.x = 0; p.cabeca.rotation.y = Math.sin(f * 0.8) * 0.4; }
        continue;
      }
      p.pernas.forEach((l) => (l.visible = false));
      if (p.pausado) {
        p.bracoE.rotation.x = 0.1; p.bracoD.rotation.x = 0.1; p.cabeca.rotation.x = 0.55; p.cabeca.rotation.y = 0; p.corpo.position.y = 0.92;
        continue;
      }
      if (p.status === 'trabalhando') {
        p.bracoE.rotation.x = -1.2 + Math.sin(f * 14) * 0.12; p.bracoD.rotation.x = -1.2 + Math.cos(f * 13) * 0.12;
        p.cabeca.rotation.y = Math.sin(f * 0.7) * 0.18; p.cabeca.rotation.x = 0.12 + Math.sin(f * 2) * 0.03; p.corpo.position.y = 0.95 + Math.sin(f * 4) * 0.01;
        (p.tela.material as THREE.MeshBasicMaterial).map!.offset.y = (f * 0.25) % 1;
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
    renderer.render(cena, camera);
    if (!celular || quadroN % 2 === 0) {
      const r = renderer.domElement.getBoundingClientRect();
      const projetar = (id: string, o: THREE.Object3D, limite: number) => {
        o.getWorldPosition(v3); const d = v3.distanceTo(camera.position); v3.project(camera);
        const vis = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 && d < limite;
        op.posicao2d(id, (v3.x * 0.5 + 0.5) * r.width, (-v3.y * 0.5 + 0.5) * r.height, vis);
      };
      for (const p of postos) projetar(p.id, p.ancora, celular ? 70 : 60);
      projetar('chefe', ancoraChefe, 90);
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
      p.status = s; p.haloMat.color.setHex(COR_STATUS[s]); p.haloMat.emissive.setHex(COR_STATUS[s]); p.haloMat.emissiveIntensity = 1;
      p.olhos.forEach((o) => ((o.material as THREE.MeshBasicMaterial).color.set(s === 'parado' ? 0x374151 : s === 'erro' ? 0xef4444 : (agentes.find((a) => a.id === id)?.cor ?? '#fff'))));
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
        p.pausado = sim;
        const cor = sim ? 0x60a5fa : COR_STATUS[p.status];
        p.haloMat.color.setHex(cor); p.haloMat.emissive.setHex(cor);
      }
    },
  };
}
