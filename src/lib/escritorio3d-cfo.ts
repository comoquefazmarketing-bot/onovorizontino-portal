// Sala Executiva do CFO (29/12): anexo privativo de vidro fumê no canto superior direito, fora do andar, sem cobrir nada.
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
};

const VERDE = '#10b981', OURO = '#f5b800';
const L = 7, P = 6.4, AP = 2.9, X = 26.9, Z = -12.8;

export function montarSalaCfo(cena: THREE.Object3D, k: Kit) {
  const { mat, canvasTex, G } = k;
  const g = new THREE.Group(); g.position.set(X, 0, Z); cena.add(g);
  const verde = mat(VERDE, { em: 0.5, ri: 0.4 }), ouro = mat(OURO, { me: 0.7, ri: 0.3, em: 0.15 }), grafite = mat(0x14181a, { ri: 0.3, me: 0.4 });
  const fume = new THREE.MeshStandardMaterial({ color: 0x1f2a2a, transparent: true, opacity: 0.3, roughness: 0.04, metalness: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const bloco = (w: number, h: number, p: number, x: number, y: number, z: number, m: THREE.Material, pai: THREE.Object3D = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), m); b.position.set(x, y, z); pai.add(b); return b; };
  const vidro = (w: number, x: number, z: number, ry = 0, pai: THREE.Object3D = g) => { const v = new THREE.Mesh(new THREE.PlaneGeometry(w, AP), fume); v.position.set(x, AP / 2, z); v.rotation.y = ry; pai.add(v); };

  // laje, piso escuro e a base que sustenta o anexo
  bloco(L, 0.3, P, 0, -0.16, 0, grafite);
  bloco(L - 0.6, -k.solo, P - 0.6, 0, k.solo / 2 - 0.3, 0, mat(0x1f2a2a, { ri: 0.3, me: 0.4 }));
  bloco(L - 1.6, 0.012, P - 1.6, 0, 0.006, 0, mat(0x0f3d2e, { ri: 0.9 }));
  // parede do fundo, vidro fumê nas laterais e na frente, com porta de vidro entreaberta
  bloco(L, AP, 0.12, 0, AP / 2, -P / 2 + 0.06, grafite);
  for (const s of [-1, 1]) { vidro(P, (s * L) / 2, 0, Math.PI / 2); vidro((L - 1.3) / 2, s * (0.65 + (L - 1.3) / 4), P / 2); bloco(0.05, AP, 0.07, s * 0.65, AP / 2, P / 2, ouro); bloco(0.07, AP, 0.07, (s * L) / 2, AP / 2, P / 2, ouro); bloco(0.05, 0.06, P, (s * L) / 2, AP, 0, ouro); }
  bloco(L, 0.07, 0.07, 0, AP, P / 2, ouro); bloco(L, 0.05, 0.04, 0, AP - 0.09, P / 2, verde);
  const porta = new THREE.Group(); porta.position.set(-0.65, 0, P / 2); porta.rotation.y = -0.55; g.add(porta);
  vidro(1.28, 0.65, 0, 0, porta); bloco(0.04, 0.5, 0.08, 1.14, 1.1, 0, ouro, porta); bloco(1.28, 0.04, 0.04, 0.65, 0.04, 0, ouro, porta);

  const letreiro = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.42), new THREE.MeshBasicMaterial({ map: canvasTex(1152, 128, (c) => {
    c.fillStyle = '#0b1210'; c.fillRect(0, 0, 1152, 128); c.fillStyle = OURO; c.font = '900 58px Arial Black, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DIRETORIA FINANCEIRA · ROI', 576, 66, 1100);
  }).tex })); letreiro.position.set(0, AP - 0.36, P / 2 + 0.04); g.add(letreiro);

  // monitor de ROI e Fluxo de Caixa (só gráfico, sem números)
  const painel = canvasTex(1024, 576, (c) => {
    c.fillStyle = '#06110d'; c.fillRect(0, 0, 1024, 576); c.strokeStyle = VERDE; c.lineWidth = 6; c.strokeRect(10, 10, 1004, 556);
    c.fillStyle = OURO; c.font = '900 52px Arial Black, Arial'; c.fillText('ROI & FLUXO DE CAIXA', 48, 92);
    [90, 130, 120, 190, 230, 210, 300, 360].forEach((h, i) => { c.fillStyle = i % 2 ? '#0b7a58' : VERDE; c.fillRect(64 + i * 116, 530 - h, 72, h); });
    c.strokeStyle = OURO; c.lineWidth = 9; c.beginPath(); [400, 370, 385, 300, 280, 290, 190, 140].forEach((y, i) => (i ? c.lineTo(100 + i * 116, y) : c.moveTo(100, y))); c.stroke();
  });
  bloco(3.5, 2.02, 0.06, 0, 1.75, -P / 2 + 0.14, ouro);
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(3.38, 1.9), new THREE.MeshBasicMaterial({ map: painel.tex, toneMapped: false })); tv.position.set(0, 1.75, -P / 2 + 0.18); g.add(tv);

  // Victor sentado à mesa executiva
  const p = k.montarPosto({ id: 'cfo', nome: CFO.nome, cargo: CFO.cargo, cor: CFO.cor, numero: 100, acessorio: 'oculos', status: 'trabalhando' } as AgenteEscritorio, 2, 'listrado');
  p.grupo.position.set(0, 0, 0.3);
  for (const o of p.grupo.children as THREE.Mesh[]) if (o.geometry === G.tampo) o.material = grafite;
  bloco(2.5, 0.04, 0.05, 0, 0.78, 0.07, ouro, p.grupo); bloco(2.3, 0.1, 0.03, 0, 0.66, 0.07, verde, p.grupo);
  const cracha = bloco(0.15, 0.2, 0.012, 0.02, -0.1, 0.165, mat(VERDE, { em: 0.7 }), p.corpo); bloco(0.09, 0.05, 0.014, 0, -0.03, 0.002, mat(0xffffff, { ri: 0.5 }), cracha);
  p.ancora.userData.id = 'cfo'; p.alvoClique.userData.id = 'cfo'; g.add(p.grupo);

  const alvo = new THREE.Mesh(new THREE.BoxGeometry(L, AP, P), new THREE.MeshBasicMaterial({ visible: false })); alvo.position.y = AP / 2; alvo.userData.id = 'cfo'; g.add(alvo);

  // Antessala da Clara (30/12): mesa de apoio na frente da porta, com arquivo, bandeja de notas e quadro de prazos (só desenho, sem números)
  const PA = 4, zA = P / 2 + PA / 2;
  bloco(L, 0.3, PA, 0, -0.16, zA, grafite);
  bloco(L - 0.6, -k.solo, PA - 0.6, 0, k.solo / 2 - 0.3, zA, mat(0x1f2a2a, { ri: 0.3, me: 0.4 }));
  bloco(L - 1.6, 0.012, PA - 1, 0, 0.006, zA, mat(0x0f3d2e, { ri: 0.9 }));
  bloco(1.3, 0.014, PA, 0, 0.01, zA, mat(0x3a2f0c, { ri: 0.9 }));
  for (const s of [-1, 1]) {
    const v = new THREE.Mesh(new THREE.PlaneGeometry(PA, 1.1), fume); v.position.set((s * L) / 2, 0.55, zA); v.rotation.y = Math.PI / 2; g.add(v);
    bloco(0.05, 0.05, PA, (s * L) / 2, 1.1, zA, ouro); bloco(0.07, 1.1, 0.07, (s * L) / 2, 0.55, P / 2 + PA, ouro);
  }
  const c = k.montarPosto({ id: 'clara', nome: CLARA.nome, cargo: CLARA.cargo, cor: CLARA.cor, numero: 101, acessorio: 'fone', status: 'trabalhando' } as AgenteEscritorio, 4, 'branco');
  c.grupo.position.set(1.95, 0, P / 2 + 2.5);
  for (const o of c.grupo.children as THREE.Mesh[]) if (o.geometry === G.tampo) o.material = grafite;
  bloco(2.3, 0.05, 0.03, 0, 0.68, 0.07, verde, c.grupo);
  bloco(0.42, 0.03, 0.32, 0.72, 0.81, -0.15, ouro, c.grupo); // bandeja de notas
  for (let i = 0; i < 4; i++) { const n = bloco(0.3, 0.008, 0.22, 0.72 + (i % 2) * 0.02, 0.835 + i * 0.01, -0.15, mat(i % 2 ? 0xf4f4f5 : 0xfef3c7, { ri: 0.9 }), c.grupo); n.rotation.y = (i - 1.5) * 0.12; }
  c.ancora.userData.id = 'clara'; c.alvoClique.userData.id = 'clara'; g.add(c.grupo);
  // arquivo com pastas e quadro de prazos do outro lado da passagem
  bloco(1.7, 0.9, 0.45, -2.35, 0.45, P / 2 + 0.6, grafite); bloco(1.7, 0.03, 0.47, -2.35, 0.91, P / 2 + 0.6, ouro);
  for (let i = 0; i < 7; i++) bloco(0.14, 0.34, 0.28, -2.95 + i * 0.2, 1.09, P / 2 + 0.6, i % 3 === 0 ? ouro : i % 3 === 1 ? verde : mat(0xe5e7eb, { ri: 0.7 }));
  const quadro = canvasTex(640, 400, (q) => {
    q.fillStyle = '#06110d'; q.fillRect(0, 0, 640, 400); q.strokeStyle = OURO; q.lineWidth = 6; q.strokeRect(8, 8, 624, 384);
    q.fillStyle = OURO; q.font = '900 44px Arial Black, Arial'; q.fillText('NOTAS & PRAZOS', 36, 74, 560);
    for (let i = 0; i < 4; i++) { q.strokeStyle = VERDE; q.lineWidth = 5; q.strokeRect(40, 112 + i * 66, 36, 36); if (i < 3) { q.beginPath(); q.moveTo(47, 130 + i * 66); q.lineTo(56, 140 + i * 66); q.lineTo(72, 116 + i * 66); q.stroke(); } q.fillStyle = i < 3 ? '#0b7a58' : '#d4d4d8'; q.fillRect(100, 122 + i * 66, 460 - i * 60, 16); }
  });
  const lousa = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.94), new THREE.MeshBasicMaterial({ map: quadro.tex, toneMapped: false })); lousa.position.set(-2.35, 1.85, P / 2 + 0.08); g.add(lousa);

  const animar = (t: number) => {
    p.bracoE.rotation.x = -1.2 + Math.sin(t * 11) * 0.08; p.bracoD.rotation.x = -1.2 + Math.cos(t * 10) * 0.08;
    p.cabeca.rotation.y = Math.sin(t * 0.5) * 0.3; p.olhos.forEach((o) => (o.scale.y = (t % 4.3) < 0.12 ? 0.1 : 1));
    c.bracoE.rotation.x = -1.2 + Math.sin(t * 13) * 0.1; c.bracoD.rotation.x = -1.2 + Math.cos(t * 12) * 0.1;
    c.cabeca.rotation.y = Math.sin(t * 0.6 + 1) * 0.3; c.olhos.forEach((o) => (o.scale.y = ((t + 2) % 4.7) < 0.12 ? 0.1 : 1));
  };
  return { posto: p, clara: c, alvo, animar };

}
