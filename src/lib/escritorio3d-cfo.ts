// Sala Executiva do CFO (29/12): anexo privativo de vidro fumê no canto superior direito, fora do andar, sem cobrir nada.
// Vai também para a vitrine pública: o painel da parede é só desenho, sem nenhum número.
import * as THREE from 'three';
import type { AgenteEscritorio } from '@/data/escritorio';
import { CFO } from '@/data/escritorio-base';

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
  const animar = (t: number) => {
    p.bracoE.rotation.x = -1.2 + Math.sin(t * 11) * 0.08; p.bracoD.rotation.x = -1.2 + Math.cos(t * 10) * 0.08;
    p.cabeca.rotation.y = Math.sin(t * 0.5) * 0.3; p.olhos.forEach((o) => (o.scale.y = (t % 4.3) < 0.12 ? 0.1 : 1));
  };
  return { posto: p, alvo, animar };
}
