// Escritório 3D dos agentes (three.js puro, carregado só na página /admin/escritorio por import dinâmico).
// Leve para celular: sem sombra em tempo real (sombra "pintada" no chão), materiais simples e geometrias
// compartilhadas, pixel ratio no máximo 1,5 e o desenho para quando a aba fica escondida.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { AgenteEscritorio, Acessorio } from '@/data/escritorio';

export type StatusAgente = 'trabalhando' | 'parado' | 'erro' | 'aguardando';
export type Vista = 'geral' | 'chefe' | 'site' | 'claude';
export type Escritorio = {
  destruir: () => void;
  definirStatus: (id: string, s: StatusAgente) => void;
  definirDirecoes: (contagem: Record<string, number>) => void;
  focar: (id: string | null) => void;
  vista: (v: Vista) => void;
  placar: (trabalhando: number, total: number, direcoes: number) => void;
};
type Opcoes = { aoTocar: (id: string) => void; posicao2d: (id: string, x: number, y: number, visivel: boolean) => void };

const AMARELO = 0xf5c400, PRETO = 0x0b0b0c;
export const COR_STATUS: Record<StatusAgente, number> = { trabalhando: 0x22c55e, aguardando: 0xf59e0b, parado: 0x6b7280, erro: 0xef4444 };

// ─── Texturas desenhadas em canvas (nada externo além das logos do próprio portal) ──────────────────────
function canvasTex(w: number, h: number, desenhar: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!; desenhar(c);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return { tex: t, cv, c };
}

function texturaGramado() {
  return canvasTex(1024, 720, (c) => {
    // listras de gramado escuras (o escritório inteiro é um campo)
    for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#0e1a12' : '#112016'; c.fillRect((i * 1024) / 12, 0, 1024 / 12 + 1, 720); }
    c.strokeStyle = 'rgba(245,196,0,.55)'; c.lineWidth = 5;
    c.strokeRect(24, 24, 976, 672);
    c.beginPath(); c.moveTo(512, 24); c.lineTo(512, 696); c.stroke();
    c.beginPath(); c.arc(512, 360, 92, 0, Math.PI * 2); c.stroke();
    c.fillStyle = 'rgba(245,196,0,.8)'; c.beginPath(); c.arc(512, 360, 7, 0, Math.PI * 2); c.fill();
    for (const lado of [0, 1]) {
      const x = lado ? 1000 : 24, d = lado ? -1 : 1;
      c.strokeRect(lado ? x - 150 : x, 190, 150, 340);
      c.strokeRect(lado ? x - 55 : x, 280, 55, 160);
      c.beginPath(); c.arc(x + d * 110, 360, 6, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x + d * 110, 360, 92, lado ? Math.PI * 0.6 : -Math.PI * 0.4, lado ? Math.PI * 1.4 : Math.PI * 0.4); c.stroke();
    }
    // raios do logo espalhados pelo gramado
    c.fillStyle = 'rgba(245,196,0,.07)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 397) % 1000, y = (i * 241) % 700, s = 18 + (i % 4) * 6;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 0.5, y + s); c.lineTo(x + s * 0.2, y + s); c.lineTo(x + s * 0.6, y + s * 2); c.lineTo(x - s * 0.1, y + s * 0.8); c.lineTo(x + s * 0.2, y + s * 0.8); c.closePath(); c.fill();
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
};

function montarPosto(a: AgenteEscritorio, i: number): Posto {
  const grupo = new THREE.Group(); grupo.name = a.id;
  const cor = new THREE.Color(a.cor);
  // sombra pintada
  const sombra = new THREE.Mesh(G.sombra, new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.01; grupo.add(sombra);
  // mesa (preta com borda amarela)
  const tampo = new THREE.Mesh(G.tampo, mat(0x16161a, { ri: 0.4 })); tampo.position.set(0, 0.78, -0.35); grupo.add(tampo);
  const borda = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.03, 0.03), mat(AMARELO, { em: 0.6 })); borda.position.set(0, 0.78, 0.21); grupo.add(borda);
  for (const [x, z] of [[-1.02, -0.85], [1.02, -0.85], [-1.02, 0.15], [1.02, 0.15]]) { const p = new THREE.Mesh(G.perna, mat(0x2a2a30)); p.position.set(x, 0.39, z); grupo.add(p); }
  // monitor virado para o agente (o agente fica de frente para a câmera; o monitor, de costas)
  const mon = new THREE.Mesh(G.monitor, mat(0x0f0f12, { ri: 0.3 })); mon.position.set(0, 1.28, -0.7); grupo.add(mon);
  const haste = new THREE.Mesh(G.haste, mat(0x2a2a30)); haste.position.set(0, 0.96, -0.7); grupo.add(haste);
  const tela = new THREE.Mesh(G.tela, new THREE.MeshBasicMaterial({ map: texturaTela(a.nome, a.cor) }));
  tela.position.set(0, 1.28, -0.73); tela.rotation.y = Math.PI; grupo.add(tela);
  // logo-faixa nas costas do monitor (lado que a câmera vê)
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.06), mat(a.cor, { em: 0.9 })); faixa.position.set(0, 1.04, -0.673); grupo.add(faixa);
  const teclado = new THREE.Mesh(G.teclado, mat(0x222228)); teclado.position.set(0, 0.835, -0.25); grupo.add(teclado);
  // post-it de direção (aparece quando há direção aberta)
  const nota = new THREE.Mesh(G.nota, new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide }));
  nota.position.set(0.42, 1.48, -0.66); nota.rotation.z = 0.15; nota.visible = false; grupo.add(nota);
  // placa com nome na frente da mesa
  const placa = new THREE.Mesh(G.placa, new THREE.MeshBasicMaterial({ map: texturaPlaca(a.nome, a.cargo) }));
  placa.position.set(0, 0.5, 0.22); grupo.add(placa);
  // cadeira (atrás da mesa, do lado da parede)
  const cadeira = new THREE.Group(); cadeira.position.set(0, 0, -1.45);
  const assento = new THREE.Mesh(G.assento, mat(0x1d1d22)); assento.position.y = 0.48; cadeira.add(assento);
  const encosto = new THREE.Mesh(G.encosto, mat(PRETO)); encosto.position.set(0, 0.9, -0.3); cadeira.add(encosto);
  const listra = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.092), mat(a.cor, { em: 0.35 })); listra.position.set(0, 0.9, -0.3); cadeira.add(listra);
  const pe = new THREE.Mesh(G.pe, mat(0x3f3f46, { me: 0.6 })); pe.position.y = 0.24; cadeira.add(pe);
  const base = new THREE.Mesh(G.base, mat(0x27272a, { me: 0.5 })); base.position.y = 0.04; cadeira.add(base);
  grupo.add(cadeira);
  // avatar: jogador-robô com a camisa da cor do agente e o número
  const corpo = new THREE.Group(); corpo.position.set(0, 0.95, -1.42);
  const tronco = new THREE.Mesh(G.corpo, new THREE.MeshStandardMaterial({ map: texturaCamisa(a.cor, a.numero), roughness: 0.7 }));
  tronco.rotation.y = 0; corpo.add(tronco);
  const cabeca = new THREE.Group(); cabeca.position.y = 0.55; corpo.add(cabeca);
  const cranio = new THREE.Mesh(G.cabeca, mat(0xf4f4f5, { ri: 0.35 })); cabeca.add(cranio);
  const visor = new THREE.Mesh(G.visor, mat(0x050505, { ri: 0.1, me: 0.4 })); visor.position.set(0, 0.02, 0.2); cabeca.add(visor);
  const olhos: THREE.Mesh[] = [];
  for (const x of [-0.08, 0.08]) { const o = new THREE.Mesh(G.olho, new THREE.MeshBasicMaterial({ color: cor })); o.position.set(x, 0.03, 0.255); cabeca.add(o); olhos.push(o); }
  const acc = acessorio(a.acessorio, a.cor); cabeca.add(acc);
  const bracoE = new THREE.Mesh(G.braco, mat(a.cor)); bracoE.position.set(-0.33, 0.05, 0.25); bracoE.rotation.x = -1.2; corpo.add(bracoE);
  const bracoD = new THREE.Mesh(G.braco, mat(a.cor)); bracoD.position.set(0.33, 0.05, 0.25); bracoD.rotation.x = -1.2; corpo.add(bracoD);
  const haloMat = new THREE.MeshStandardMaterial({ color: COR_STATUS[a.status], emissive: new THREE.Color(COR_STATUS[a.status]), emissiveIntensity: 1.2 });
  const halo = new THREE.Mesh(G.halo, haloMat); halo.position.y = 0.95; halo.rotation.x = Math.PI / 2; corpo.add(halo);
  grupo.add(corpo);
  const ancora = new THREE.Object3D(); ancora.position.set(0, 2.35, -1.2); grupo.add(ancora);
  // área invisível de toque (pega mesa + agente)
  const alvoClique = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 2.4), new THREE.MeshBasicMaterial({ visible: false }));
  alvoClique.position.set(0, 1.1, -0.7); alvoClique.userData.id = a.id; grupo.add(alvoClique);
  return { id: a.id, grupo, corpo, cabeca, bracoE, bracoD, olhos, halo, haloMat, tela, nota, status: a.status, fase: i * 0.77, alvoClique, acc, ancora };
}

function golDecorativo(x: number, lado: number) {
  const g = new THREE.Group(); const branco = mat(0xffffff, { ri: 0.3, em: 0.2 });
  const poste = new THREE.CylinderGeometry(0.06, 0.06, 2.4, 10);
  for (const z of [-2.4, 2.4]) { const p = new THREE.Mesh(poste, branco); p.position.set(0, 1.2, z); g.add(p); }
  const trave = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.9, 10), branco); trave.rotation.x = Math.PI / 2; trave.position.y = 2.4; g.add(trave);
  const rede = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.BoxGeometry(1.2, 2.4, 4.8, 4, 8, 16)), new THREE.LineBasicMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.35 }));
  rede.position.set(lado * 0.6, 1.2, 0); g.add(rede);
  g.position.x = x; return g;
}

export async function montarEscritorio(el: HTMLDivElement, agentes: AgenteEscritorio[], op: Opcoes): Promise<Escritorio> {
  const W = () => el.clientWidth || 360, H = () => el.clientHeight || 560;
  const celular = W() < 700;
  const renderer = new THREE.WebGLRenderer({ antialias: !celular, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, celular ? 1.25 : 1.5));
  renderer.setSize(W(), H()); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  el.appendChild(renderer.domElement); renderer.domElement.style.touchAction = 'none';

  const cena = new THREE.Scene();
  cena.background = new THREE.Color(0x07070a);
  cena.fog = new THREE.Fog(0x07070a, 38, 70);
  const camera = new THREE.PerspectiveCamera(celular ? 58 : 46, W() / H(), 0.1, 200);
  const controles = new OrbitControls(camera, renderer.domElement);
  controles.enableDamping = true; controles.dampingFactor = 0.08;
  controles.maxPolarAngle = Math.PI * 0.46; controles.minDistance = 4; controles.maxDistance = 46;
  controles.target.set(0, 1, -2);

  cena.add(new THREE.HemisphereLight(0xfff6d6, 0x101014, 1.25));
  const sol = new THREE.DirectionalLight(0xffffff, 1.4); sol.position.set(8, 18, 12); cena.add(sol);
  const contra = new THREE.DirectionalLight(0xf5c400, 0.6); contra.position.set(-10, 8, -14); cena.add(contra);

  // ── Chão: o escritório é um campo de futebol ──
  const LARG = 40, PROF = 28;
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(LARG, PROF), new THREE.MeshStandardMaterial({ map: texturaGramado(), roughness: 0.9 }));
  chao.rotation.x = -Math.PI / 2; chao.position.z = -1; cena.add(chao);
  cena.add(golDecorativo(-LARG / 2 + 0.6, -1), golDecorativo(LARG / 2 - 0.6, 1));

  // ── Paredes, logo gigante e letreiro de LED ──
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(LARG, 9), mat(0x0d0d10, { ri: 0.8 })); parede.position.set(0, 4.5, -15); cena.add(parede);
  const listraLed = new THREE.Mesh(new THREE.PlaneGeometry(LARG, 0.12), mat(AMARELO, { em: 1.4 })); listraLed.position.set(0, 0.6, -14.98); cena.add(listraLed);
  const loader = new THREE.TextureLoader();
  const carregar = (url: string) => new Promise<THREE.Texture | null>((ok) => loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; ok(t); }, undefined, () => ok(null)));
  const [logo, logoTfc] = await Promise.all([carregar('/img/logo-o-novorizontino-transparente.png'), carregar('/img/tigre-fc-logo-480.webp')]);
  if (logo) {
    const placaLogo = new THREE.Mesh(new THREE.PlaneGeometry(14, 14 * 427 / 900), new THREE.MeshBasicMaterial({ map: logo, transparent: true }));
    placaLogo.position.set(0, 5.4, -14.9); cena.add(placaLogo);
  }
  const led = texturaLetreiro('  FURIA NOVORIZONTINO  ⚡  ESTREIA 10/01 · CORINTHIANS x FURIA  ⚡  TIGRE FC 2027  ⚡  O MAIOR PORTAL DO TIGRE  ⚡', '#050505', '#f5c400', 2048, 96);
  led.wrapS = THREE.RepeatWrapping; led.repeat.set(1.4, 1);
  const painelLed = new THREE.Mesh(new THREE.PlaneGeometry(LARG - 2, 0.9), new THREE.MeshBasicMaterial({ map: led })); painelLed.position.set(0, 1.35, -14.9); cena.add(painelLed);
  // letreiros das alas
  const alaSite = new THREE.Mesh(new THREE.PlaneGeometry(7, 0.9), new THREE.MeshBasicMaterial({ map: texturaLetreiro('ROBÔS DO SITE', '#f5c400', '#0b0b0c', 1024, 128) }));
  alaSite.position.set(-13.6, 7.4, -14.85); cena.add(alaSite);
  const alaClaude = new THREE.Mesh(new THREE.PlaneGeometry(7, 0.9), new THREE.MeshBasicMaterial({ map: texturaLetreiro('ALA DO CLAUDE', '#0b0b0c', '#f5c400', 1024, 128) }));
  alaClaude.position.set(13.6, 7.4, -14.85); cena.add(alaClaude);
  if (logoTfc) {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(4, 4 * 262 / 480), new THREE.MeshBasicMaterial({ map: logoTfc, transparent: true }));
    t.position.set(-LARG / 2 + 0.05, 3.6, -6); t.rotation.y = Math.PI / 2; cena.add(t);
    const lat = new THREE.Mesh(new THREE.PlaneGeometry(PROF, 7), mat(0x0d0d10, { ri: 0.8 })); lat.position.set(-LARG / 2, 3.5, -1); lat.rotation.y = Math.PI / 2; cena.add(lat);
  }

  // ── Holograma no círculo central + bola quicando ──
  const holo = new THREE.Group(); holo.position.set(0, 0, 0.5); cena.add(holo);
  const anelHolo = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.04, 8, 64), mat(AMARELO, { em: 1.6 })); anelHolo.rotation.x = Math.PI / 2; anelHolo.position.y = 0.05; holo.add(anelHolo);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 1.6, 3.2, 32, 1, true), new THREE.MeshBasicMaterial({ color: AMARELO, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }));
  cone.position.y = 1.6; holo.add(cone);
  let holoLogo: THREE.Group | null = null;
  if (logo) {
    // duas faces de costas uma para a outra: a logo nunca aparece espelhada enquanto gira
    holoLogo = new THREE.Group(); holoLogo.position.y = 2.6; holo.add(holoLogo);
    for (const r of [0, Math.PI]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(3, 3 * 427 / 900), new THREE.MeshBasicMaterial({ map: logo, transparent: true, opacity: 0.92, depthWrite: false })); f.rotation.y = r; holoLogo.add(f); }
  }
  const bola = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.5 }));
  const bolaGomos = new THREE.LineSegments(new THREE.EdgesGeometry(bola.geometry), new THREE.LineBasicMaterial({ color: 0x111111 })); bola.add(bolaGomos); cena.add(bola);

  // ── Postos dos agentes: 2 fileiras de 5 em cada ala ──
  const postos: Posto[] = [];
  const doSite = agentes.filter((a) => a.ala === 'site'), doClaude = agentes.filter((a) => a.ala === 'claude');
  const colocar = (lista: AgenteEscritorio[], x0: number) => lista.forEach((a, i) => {
    const p = montarPosto(a, postos.length);
    p.grupo.position.set(x0 + (i % 5) * 3.3, 0, -9.5 + Math.floor(i / 5) * 4.6);
    postos.push(p); cena.add(p.grupo);
  });
  colocar(doSite, -16.6);   // ala esquerda: de -16,6 até -3,4
  colocar(doClaude, 3.4);   // ala direita: de 3,4 até 16,6

  // ── Sala do chefe (frente, ao centro): vidro, tablado, mesa grande, telão e troféu ──
  const sala = new THREE.Group(); sala.position.set(0, 0, 8.2); cena.add(sala);
  const tablado = new THREE.Mesh(new THREE.BoxGeometry(9, 0.25, 5.2), mat(0x111114, { ri: 0.3, me: 0.3 })); tablado.position.y = 0.125; sala.add(tablado);
  for (const [w, d, x, z] of [[9.05, 0.06, 0, -2.6], [9.05, 0.06, 0, 2.6], [0.06, 5.25, -4.5, 0], [0.06, 5.25, 4.5, 0]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), mat(AMARELO, { em: 1.2 })); b.position.set(x, 0.27, z); sala.add(b);
  }
  // tapete com a garra do Tigre (círculo amarelo no tablado)
  const tapete = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), mat(0x1a1608, { ri: 0.9 })); tapete.rotation.x = -Math.PI / 2; tapete.position.set(0, 0.26, 0.4); sala.add(tapete);
  const anelTap = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.6, 40), mat(AMARELO, { em: 0.8 })); anelTap.rotation.x = -Math.PI / 2; anelTap.position.set(0, 0.265, 0.4); sala.add(anelTap);
  const vidroMat = new THREE.MeshStandardMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.2, depthWrite: false });
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.8), vidroMat); vidro.position.set(0, 1.65, -2.6); sala.add(vidro);
  for (const x of [-4.5, 4.5]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.8), vidroMat); v.position.set(x, 1.65, 0); v.rotation.y = Math.PI / 2; sala.add(v); }
  const caixilho = new THREE.Mesh(new THREE.BoxGeometry(9, 0.08, 0.08), mat(AMARELO, { em: 0.8 })); caixilho.position.set(0, 3.05, -2.6); sala.add(caixilho);
  const placaChefe = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.5), new THREE.MeshBasicMaterial({ map: texturaLetreiro('SALA DO CHEFE', '#f5c400', '#0b0b0c', 1024, 140), transparent: false }));
  placaChefe.position.set(0, 2.75, 2.62); sala.add(placaChefe);
  const vigaFundo = new THREE.Mesh(new THREE.BoxGeometry(9, 0.08, 0.08), mat(AMARELO, { em: 0.8 })); vigaFundo.position.set(0, 3.05, 2.6); sala.add(vigaFundo);
  const mesaChefe = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 1.4), mat(0x0b0b0c, { ri: 0.2, me: 0.5 })); mesaChefe.position.set(0, 1.0, -0.6); sala.add(mesaChefe);
  const frenteMesa = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.75, 0.06), mat(AMARELO, { me: 0.6, ri: 0.3, em: 0.15 })); frenteMesa.position.set(0, 0.62, -1.28); sala.add(frenteMesa);
  const nomeChefe = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.42), new THREE.MeshBasicMaterial({ map: texturaLetreiro('FELIPE · CHEFE', '#0b0b0c', '#f5c400', 1024, 180) }));
  nomeChefe.position.set(0, 0.64, -1.315); nomeChefe.rotation.y = Math.PI; sala.add(nomeChefe);
  // cadeira do chefe (vazia, de frente para a equipe: o lugar é seu)
  const tronoMat = mat(0x0b0b0c, { ri: 0.4 });
  const trono = new THREE.Group(); trono.position.set(0, 0.25, 0.55); sala.add(trono);
  const tAss = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.85), tronoMat); tAss.position.y = 0.55; trono.add(tAss);
  const tEnc = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.3, 0.14), tronoMat); tEnc.position.set(0, 1.2, 0.38); trono.add(tEnc);
  const tFaixa = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.3, 0.15), mat(AMARELO, { em: 0.5 })); tFaixa.position.set(0, 1.2, 0.38); trono.add(tFaixa);
  const tPe = new THREE.Mesh(G.pe, mat(0x3f3f46, { me: 0.6 })); tPe.position.y = 0.3; trono.add(tPe);
  const tBase = new THREE.Mesh(G.base, mat(0x27272a, { me: 0.5 })); tBase.position.y = 0.05; trono.add(tBase);
  // troféu, bola e telão de placar
  const ouro = mat(AMARELO, { me: 0.85, ri: 0.25, em: 0.2 });
  const taca = new THREE.Group(); taca.position.set(1.3, 1.06, -0.7); sala.add(taca);
  const copo = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.08, 0.32, 16, 1, true), ouro); copo.position.y = 0.36; taca.add(copo);
  const hasteT = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 8), ouro); hasteT.position.y = 0.12; taca.add(hasteT);
  const peT = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.22), mat(PRETO)); peT.position.y = 0.03; taca.add(peT);
  for (const s of [-1, 1]) { const al = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 6, 12, Math.PI), ouro); al.position.set(s * 0.22, 0.38, 0); al.rotation.z = s * Math.PI / 2; taca.add(al); }
  const bolaMesa = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true }));
  bolaMesa.position.set(-1.35, 1.2, -0.7); sala.add(bolaMesa);
  const placarTex = canvasTex(768, 300, () => null);
  const placarMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.66), new THREE.MeshBasicMaterial({ map: placarTex.tex }));
  placarMesh.position.set(0, 1.45, -0.85); placarMesh.rotation.y = Math.PI; sala.add(placarMesh);
  const placarCostas = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.66), new THREE.MeshBasicMaterial({ map: placarTex.tex }));
  placarCostas.position.set(0, 1.45, -0.87); sala.add(placarCostas);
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
  const alvoChefe = new THREE.Mesh(new THREE.BoxGeometry(9, 3.2, 5.2), new THREE.MeshBasicMaterial({ visible: false }));
  alvoChefe.position.y = 1.6; alvoChefe.userData.id = 'chefe'; sala.add(alvoChefe);
  const ancoraChefe = new THREE.Object3D(); ancoraChefe.position.set(0, 3.5, -1); sala.add(ancoraChefe);

  // ── Raios flutuando (o raio do logo do portal) ──
  const raioForma = new THREE.Shape([[0, 0.5], [0.22, 0.05], [0.08, 0.05], [0.18, -0.5], [-0.12, -0.02], [0.03, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)));
  const raioGeo = new THREE.ExtrudeGeometry(raioForma, { depth: 0.06, bevelEnabled: false });
  const raios: THREE.Mesh[] = [];
  for (let i = 0; i < (celular ? 6 : 12); i++) {
    const r = new THREE.Mesh(raioGeo, mat(AMARELO, { em: 1.1, me: 0.4 }));
    r.position.set(-17 + ((i * 7.3) % 34), 5 + (i % 3) * 1.1, -12 + ((i * 5.1) % 18)); r.userData.f = i; cena.add(r); raios.push(r);
  }

  // ── Câmera, vistas e foco ──
  const VISTAS: Record<Vista, { pos: THREE.Vector3; alvo: THREE.Vector3 }> = {
    geral: { pos: new THREE.Vector3(0, celular ? 36 : 22, celular ? 22 : 17), alvo: new THREE.Vector3(0, 0, celular ? -2 : -4) },
    chefe: { pos: new THREE.Vector3(0, celular ? 5.4 : 4.2, celular ? 12.4 : 11.4), alvo: new THREE.Vector3(0, celular ? -2.6 : -2, -4) },
    site: { pos: new THREE.Vector3(-10, celular ? 16 : 9, celular ? 9 : 8), alvo: new THREE.Vector3(-10, 1, -7.5) },
    claude: { pos: new THREE.Vector3(10, celular ? 16 : 9, celular ? 9 : 8), alvo: new THREE.Vector3(10, 1, -7.5) },
  };
  camera.position.copy(VISTAS.geral.pos).add(new THREE.Vector3(0, 10, 14)); // entra voando
  let voo: { de: THREE.Vector3; para: THREE.Vector3; alvoDe: THREE.Vector3; alvoPara: THREE.Vector3; t: number } | null = null;
  const voar = (pos: THREE.Vector3, alvo: THREE.Vector3) => { voo = { de: camera.position.clone(), para: pos.clone(), alvoDe: controles.target.clone(), alvoPara: alvo.clone(), t: 0 }; };
  voar(VISTAS.geral.pos, VISTAS.geral.alvo);

  // ── Toque/clique ──
  const ray = new THREE.Raycaster(); const ponteiro = new THREE.Vector2();
  const alvos = [...postos.map((p) => p.alvoClique), alvoChefe];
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
  const relogio = new THREE.Clock(); let rodando = true; let quadro = 0;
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
    led.offset.x = (t * 0.04) % 1;
    anelHolo.rotation.z = t * 0.6; if (holoLogo) { holoLogo.rotation.y = t * 0.8; holoLogo.position.y = 2.6 + Math.sin(t * 1.5) * 0.12; }
    // bola dando volta no círculo central e quicando
    const ang = t * 0.7; bola.position.set(Math.cos(ang) * 2.6, 0.26 + Math.abs(Math.sin(t * 3.2)) * 1.1, 0.5 + Math.sin(ang) * 2.6);
    bola.rotation.x += dt * 4; bola.rotation.z += dt * 3;
    bolaMesa.rotation.y += dt * 0.8; taca.rotation.y = Math.sin(t * 0.5) * 0.3;
    for (const r of raios) { const f = r.userData.f as number; r.rotation.y = t * (0.6 + (f % 3) * 0.2); r.position.y += Math.sin(t * 1.2 + f) * 0.003; }
    for (const p of postos) {
      const f = t + p.fase;
      p.halo.rotation.z = t * 1.5;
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
        p.bracoE.rotation.x = -2.6 + Math.sin(f * 9) * 0.3; p.bracoD.rotation.x = -2.6 + Math.cos(f * 9) * 0.3; // mãos pra cima: socorro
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
    // etiquetas HTML seguem os agentes (a cada 2 quadros no celular)
    if (!celular || quadro++ % 2 === 0) {
      const r = renderer.domElement.getBoundingClientRect();
      const projetar = (id: string, o: THREE.Object3D) => {
        o.getWorldPosition(v3); const d = v3.distanceTo(camera.position); v3.project(camera);
        const vis = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 && (id === 'chefe' || d < (celular ? 24 : 44));
        op.posicao2d(id, (v3.x * 0.5 + 0.5) * r.width, (-v3.y * 0.5 + 0.5) * r.height, vis);
      };
      for (const p of postos) projetar(p.id, p.ancora);
      projetar('chefe', ancoraChefe);
    }
  };
  animar();

  const aoRedimensionar = () => { camera.aspect = W() / H(); camera.updateProjectionMatrix(); renderer.setSize(W(), H()); };
  const ro = new ResizeObserver(aoRedimensionar); ro.observe(el);

  return {
    destruir: () => {
      rodando = false; ro.disconnect(); controles.dispose();
      renderer.domElement.removeEventListener('pointerdown', onDown); renderer.domElement.removeEventListener('pointerup', onUp);
      cena.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const mm = m.material as THREE.Material & { map?: THREE.Texture | null }; mm.map?.dispose?.(); } });
      renderer.dispose(); renderer.domElement.remove();
    },
    definirStatus: (id, s) => {
      const p = postos.find((x) => x.id === id); if (!p) return;
      p.status = s; p.haloMat.color.setHex(COR_STATUS[s]); p.haloMat.emissive.setHex(COR_STATUS[s]); p.haloMat.emissiveIntensity = 1.2;
      p.olhos.forEach((o) => ((o.material as THREE.MeshBasicMaterial).color.set(s === 'parado' ? 0x374151 : s === 'erro' ? 0xef4444 : (agentes.find((a) => a.id === id)?.cor ?? '#fff'))));
    },
    definirDirecoes: (cont) => { for (const p of postos) p.nota.visible = (cont[p.id] ?? 0) > 0; },
    focar: (id) => {
      if (!id) return;
      if (id === 'chefe') { voar(VISTAS.chefe.pos, VISTAS.chefe.alvo); return; }
      const p = postos.find((x) => x.id === id); if (!p) return;
      const base = p.grupo.position;
      // no celular o painel cobre a metade de baixo: a câmera mira abaixo do agente para ele ficar no alto da tela
      voar(new THREE.Vector3(base.x + (celular ? 0 : 1.2), celular ? 4.6 : 3.4, base.z + (celular ? 5.2 : 5)), new THREE.Vector3(base.x, celular ? -1.6 : 1.2, base.z - 1));
    },
    vista: (v) => { voar(VISTAS[v].pos, VISTAS[v].alvo); },
    placar: desenharPlacar,
  };
}
