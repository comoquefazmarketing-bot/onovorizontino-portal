// Sala Executiva do CFO (29/12): sala de vidro fumê no mezanino ao lado do Marketing (30/12), ligado por passarela.
// Vai também para a vitrine pública: o painel da parede é só desenho, sem nenhum número.
import * as THREE from 'three';
import type { AgenteEscritorio } from '@/data/escritorio';
import { CFO, CLARA } from '@/data/escritorio-base';

type Posto = { grupo: THREE.Group; corpo: THREE.Group; cabeca: THREE.Group; bracoE: THREE.Mesh; bracoD: THREE.Mesh; olhos: THREE.Mesh[]; tela: THREE.Mesh; fase: number; alvoClique: THREE.Mesh; ancora: THREE.Object3D };
type Kit = {
  mat: (cor: number | string, o?: { em?: number; ri?: number; me?: number }) => THREE.MeshStandardMaterial;
  canvasTex: (w: number, h: number, d: (c: CanvasRenderingContext2D) => void) => { tex: THREE.CanvasTexture };
  montarPosto: (a: AgenteEscritorio, i: number, u?: 'branco' | 'listrado') => Posto;
  G: Record<string, THREE.BufferGeometry>;
  solo: number;
  fachada: THREE.Texture;
  /** Altura do piso, borda direita do mezanino de Marketing e o vão da passarela (z) */
  y: number; xMkt: number; vao: [number, number];
};

const VERDE = '#10b981', OURO = '#f5b800';
// Medidas do mundo: mesma linha e altura do mezanino de Marketing, sem passar da parede direita (x = 23)
const X0 = 14.7, XD = 17.9, X1 = 22.9, Z0 = -23, Z1 = -15.2, PROF = Z1 - Z0, ZC = (Z0 + Z1) / 2, XV = (XD + X1) / 2, XC = 16.3, AP = 2.7;

export function montarSalaCfo(cena: THREE.Object3D, k: Kit) {
  const { mat, canvasTex, G } = k;
  const g = new THREE.Group(); g.position.y = k.y; cena.add(g);
  const verde = mat(VERDE, { em: 0.5, ri: 0.4 }), ouro = mat(OURO, { me: 0.7, ri: 0.3, em: 0.15 }), grafite = mat(0x14181a, { ri: 0.3, me: 0.4 });
  const fume = new THREE.MeshStandardMaterial({ color: 0x1f2a2a, transparent: true, opacity: 0.3, roughness: 0.04, metalness: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const bloco = (w: number, h: number, p: number, x: number, y: number, z: number, m: THREE.Material, pai: THREE.Object3D = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), m); b.position.set(x, y, z); pai.add(b); return b; };
  const vidro = (w: number, x: number, z: number, ry = 0, pai: THREE.Object3D = g, h = AP) => { const v = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fume); v.position.set(x, h / 2, z); v.rotation.y = ry; pai.add(v); };

  // laje na mesma altura do mezanino de Marketing, pilares e o anexo do prédio que segura tudo (mesma pele de vidro)
  bloco(X1 - X0, 0.3, PROF, (X0 + X1) / 2, -0.16, ZC, grafite);
  bloco(X1 - XD - 0.5, 0.012, PROF - 0.8, (XD + X1) / 2, 0.006, ZC, mat(0x0f3d2e, { ri: 0.9 }));
  bloco(XD - X0 - 0.3, 0.012, PROF - 0.5, (X0 + XD) / 2, 0.006, ZC, mat(0x1b2624, { ri: 0.85 }));
  for (const x of [X0 + 0.2, XD, X1 - 0.15]) bloco(0.18, k.y - 0.3, 0.18, x, -k.y / 2 - 0.15, Z0 + 0.3, grafite);
  bloco(0.18, k.y - 0.3, 0.18, X1 - 0.15, -k.y / 2 - 0.15, Z1 + 0.12, grafite);
  const ax0 = k.xMkt + 0.2, ax1 = 23.45, az0 = Z0 - 0.3, az1 = -16.5, pele = k.fachada.clone(); pele.repeat.set((ax1 - ax0) / 7.2, -k.solo / 14.4); pele.needsUpdate = true;
  const peleM = new THREE.MeshStandardMaterial({ map: pele, roughness: 0.22, metalness: 0.35 }), topoM = mat(0xe9e6e0, { ri: 0.9 });
  (bloco(ax1 - ax0, -k.solo, az1 - az0, (ax0 + ax1) / 2, k.solo / 2 - k.y, (az0 + az1) / 2, topoM) as THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>).material = [peleM, peleM, topoM, topoM, peleM, peleM];

  // passarela que sai do mezanino de Marketing, no alto da escada, com guarda-corpo de vidro dos dois lados
  const pl = X0 - k.xMkt, px = (k.xMkt + X0) / 2, zp = (k.vao[0] + k.vao[1]) / 2, lv = k.vao[1] - k.vao[0];
  bloco(pl, 0.2, lv, px, -0.11, zp, grafite); bloco(XD - k.xMkt + 1.6, 0.014, lv - 0.5, (k.xMkt + XD + 1.6) / 2, 0.012, zp, mat(0x3a2f0c, { ri: 0.9 }));
  for (const z of k.vao) { vidro(pl, px, z, 0, g, 1.05); bloco(pl, 0.05, 0.05, px, 1.06, z, ouro); bloco(pl, 0.04, 0.05, px, 0.02, z, verde); }

  // parede do fundo; antessala com guarda-corpo baixo; sala do Victor fechada em vidro fumê
  bloco(X1 - X0, AP, 0.12, (X0 + X1) / 2, AP / 2, Z0 + 0.06, grafite); bloco(X1 - X0, 0.05, 0.05, (X0 + X1) / 2, AP + 0.03, Z0 + 0.12, verde);
  const baixo = (x0: number, z0: number, x1: number, z1: number) => { const c = Math.hypot(x1 - x0, z1 - z0), ry = x0 === x1 ? Math.PI / 2 : 0, x = (x0 + x1) / 2, z = (z0 + z1) / 2; vidro(c, x, z, ry, g, 1.05); const t = bloco(c, 0.05, 0.06, x, 1.06, z, ouro); t.rotation.y = ry; };
  baixo(X0, Z0, X0, k.vao[0]); baixo(X0, k.vao[1], X0, Z1); baixo(X0, Z1, XD, Z1);
  vidro(PROF, X1, ZC, Math.PI / 2); vidro(X1 - XD, (XD + X1) / 2, Z1);
  vidro(zp - 0.65 - Z0, XD, (Z0 + zp - 0.65) / 2, Math.PI / 2); vidro(Z1 - zp - 0.65, XD, (Z1 + zp + 0.65) / 2, Math.PI / 2);
  for (const [x, z] of [[X1, Z0], [X1, Z1], [XD, Z1], [XD, zp - 0.65], [XD, zp + 0.65]]) bloco(0.07, AP, 0.07, x, AP / 2, z, ouro);
  for (const x of [XD, X1]) bloco(0.06, 0.07, PROF, x, AP, ZC, ouro);
  bloco(X1 - XD, 0.07, 0.07, XV, AP, Z1, ouro); bloco(X1 - XD, 0.05, 0.04, XV, AP - 0.09, Z1, verde); bloco(X1 - X0, 0.06, 0.04, (X0 + X1) / 2, -0.16, Z1 + 0.02, verde);
  // porta de vidro entreaberta entre a Clara e o Victor
  const porta = new THREE.Group(); porta.position.set(XD, 0, zp - 0.65); porta.rotation.y = -Math.PI / 2 + 0.75; g.add(porta);
  vidro(1.28, 0.64, 0, 0, porta); bloco(0.04, 0.5, 0.08, 1.14, 1.1, 0, ouro, porta); bloco(1.28, 0.04, 0.04, 0.64, 0.04, 0, ouro, porta);

  const letreiro = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.42), new THREE.MeshBasicMaterial({ map: canvasTex(1152, 128, (c) => {
    c.fillStyle = '#0b1210'; c.fillRect(0, 0, 1152, 128); c.fillStyle = OURO; c.font = '900 58px Arial Black, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DIRETORIA FINANCEIRA · ROI', 576, 66, 1100);
  }).tex })); letreiro.position.set(XV, AP - 0.36, Z1 + 0.05); g.add(letreiro);

  // monitor de ROI e Fluxo de Caixa (só gráfico, sem números)
  const painel = canvasTex(1024, 576, (c) => {
    c.fillStyle = '#06110d'; c.fillRect(0, 0, 1024, 576); c.strokeStyle = VERDE; c.lineWidth = 6; c.strokeRect(10, 10, 1004, 556);
    c.fillStyle = OURO; c.font = '900 52px Arial Black, Arial'; c.fillText('ROI & FLUXO DE CAIXA', 48, 92);
    [90, 130, 120, 190, 230, 210, 300, 360].forEach((h, i) => { c.fillStyle = i % 2 ? '#0b7a58' : VERDE; c.fillRect(64 + i * 116, 530 - h, 72, h); });
    c.strokeStyle = OURO; c.lineWidth = 9; c.beginPath(); [400, 370, 385, 300, 280, 290, 190, 140].forEach((y, i) => (i ? c.lineTo(100 + i * 116, y) : c.moveTo(100, y))); c.stroke();
  });
  bloco(3.5, 2.02, 0.06, XV, 1.6, Z0 + 0.15, ouro);
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(3.38, 1.9), new THREE.MeshBasicMaterial({ map: painel.tex, toneMapped: false })); tv.position.set(XV, 1.6, Z0 + 0.19); g.add(tv);

  // Victor sentado à mesa executiva
  const p = k.montarPosto({ id: 'cfo', nome: CFO.nome, cargo: CFO.cargo, cor: CFO.cor, numero: 100, acessorio: 'oculos', status: 'trabalhando' } as AgenteEscritorio, 2, 'listrado');
  p.grupo.position.set(XV, 0, -19.6);
  for (const o of p.grupo.children as THREE.Mesh[]) if (o.geometry === G.tampo) o.material = grafite;
  bloco(2.5, 0.04, 0.05, 0, 0.78, 0.07, ouro, p.grupo); bloco(2.3, 0.1, 0.03, 0, 0.66, 0.07, verde, p.grupo);
  const cracha = bloco(0.15, 0.2, 0.012, 0.02, -0.1, 0.165, mat(VERDE, { em: 0.7 }), p.corpo); bloco(0.09, 0.05, 0.014, 0, -0.03, 0.002, mat(0xffffff, { ri: 0.5 }), cracha);
  p.ancora.userData.id = 'cfo'; p.alvoClique.userData.id = 'cfo'; g.add(p.grupo);

  const alvo = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, AP, PROF), new THREE.MeshBasicMaterial({ visible: false })); alvo.position.set((X0 + X1) / 2, AP / 2, ZC); alvo.userData.id = 'cfo'; g.add(alvo);

  // Antessala da Clara (30/12): mesa de apoio na chegada da passarela, com arquivo, bandeja de notas e quadro de prazos (só desenho, sem números)
  const c = k.montarPosto({ id: 'clara', nome: CLARA.nome, cargo: CLARA.cargo, cor: CLARA.cor, numero: 101, acessorio: 'fone', status: 'trabalhando' } as AgenteEscritorio, 4, 'branco');
  c.grupo.position.set(XC, 0, -19.6);
  for (const o of c.grupo.children as THREE.Mesh[]) if (o.geometry === G.tampo) o.material = grafite;
  bloco(2.3, 0.05, 0.03, 0, 0.68, 0.07, verde, c.grupo);
  bloco(0.42, 0.03, 0.32, 0.72, 0.81, -0.15, ouro, c.grupo); // bandeja de notas
  for (let i = 0; i < 4; i++) { const n = bloco(0.3, 0.008, 0.22, 0.72 + (i % 2) * 0.02, 0.835 + i * 0.01, -0.15, mat(i % 2 ? 0xf4f4f5 : 0xfef3c7, { ri: 0.9 }), c.grupo); n.rotation.y = (i - 1.5) * 0.12; }
  c.ancora.userData.id = 'clara'; c.alvoClique.userData.id = 'clara'; g.add(c.grupo);
  // arquivo com pastas e quadro de prazos na parede atrás da Clara
  bloco(1.7, 0.9, 0.45, XC + 0.55, 0.45, Z0 + 0.4, grafite); bloco(1.7, 0.03, 0.47, XC + 0.55, 0.91, Z0 + 0.4, ouro);
  for (let i = 0; i < 7; i++) bloco(0.14, 0.34, 0.28, XC - 0.05 + i * 0.2, 1.09, Z0 + 0.4, i % 3 === 0 ? ouro : i % 3 === 1 ? verde : mat(0xe5e7eb, { ri: 0.7 }));
  const quadro = canvasTex(640, 400, (q) => {
    q.fillStyle = '#06110d'; q.fillRect(0, 0, 640, 400); q.strokeStyle = OURO; q.lineWidth = 6; q.strokeRect(8, 8, 624, 384);
    q.fillStyle = OURO; q.font = '900 44px Arial Black, Arial'; q.fillText('NOTAS & PRAZOS', 36, 74, 560);
    for (let i = 0; i < 4; i++) { q.strokeStyle = VERDE; q.lineWidth = 5; q.strokeRect(40, 112 + i * 66, 36, 36); if (i < 3) { q.beginPath(); q.moveTo(47, 130 + i * 66); q.lineTo(56, 140 + i * 66); q.lineTo(72, 116 + i * 66); q.stroke(); } q.fillStyle = i < 3 ? '#0b7a58' : '#d4d4d8'; q.fillRect(100, 122 + i * 66, 460 - i * 60, 16); }
  });
  const lousa = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.94), new THREE.MeshBasicMaterial({ map: quadro.tex, toneMapped: false })); lousa.position.set(XC, 1.95, Z0 + 0.14); g.add(lousa);

  const animar = (t: number) => {
    p.bracoE.rotation.x = -1.2 + Math.sin(t * 11) * 0.08; p.bracoD.rotation.x = -1.2 + Math.cos(t * 10) * 0.08;
    p.cabeca.rotation.y = Math.sin(t * 0.5) * 0.3; p.olhos.forEach((o) => (o.scale.y = (t % 4.3) < 0.12 ? 0.1 : 1));
    c.bracoE.rotation.x = -1.2 + Math.sin(t * 13) * 0.1; c.bracoD.rotation.x = -1.2 + Math.cos(t * 12) * 0.1;
    c.cabeca.rotation.y = Math.sin(t * 0.6 + 1) * 0.3; c.olhos.forEach((o) => (o.scale.y = ((t + 2) % 4.7) < 0.12 ? 0.1 : 1));
  };
  return { posto: p, clara: c, alvo, animar };

}
