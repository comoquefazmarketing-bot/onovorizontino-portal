// Mezanino do Game Studio (28/12): laboratório holográfico suspenso sobre a parede esquerda, espelho do mezanino de Marketing.
// Só entra 0,8 m sobre o andar (o resto se apoia num anexo ao lado do prédio): não cobre nenhuma mesa nem pessoa.
import * as THREE from 'three';
import type { AgenteEscritorio } from '@/data/escritorio';
import { GAME_STUDIO } from '@/data/escritorio-base';

type Posto = { grupo: THREE.Group; corpo: THREE.Group; cabeca: THREE.Group; bracoE: THREE.Mesh; bracoD: THREE.Mesh; olhos: THREE.Mesh[]; tela: THREE.Mesh; fase: number; alvoClique: THREE.Mesh; ancora: THREE.Object3D };
/** Peças que a cena principal empresta. */
type Kit = {
  mat: (cor: number | string, o?: { em?: number; ri?: number; me?: number }) => THREE.MeshStandardMaterial;
  aco: () => THREE.MeshStandardMaterial;
  canvasTex: (w: number, h: number, d: (c: CanvasRenderingContext2D) => void) => { tex: THREE.CanvasTexture };
  montarPosto: (a: AgenteEscritorio, i: number, u?: 'branco' | 'listrado') => Posto;
  G: Record<string, THREE.BufferGeometry>;
  fachada: THREE.Texture; solo: number; logo: THREE.Texture | null;
};

const CIANO = 0x00f0ff, OURO = 0xf5c400, C = '#00f0ff', O = '#f5c400';
const L = 11.3, P = 7.8, Y = 3.95, AP = 2.7; // comprimento, profundidade, altura do piso e das paredes

export function montarGameStudio(cena: THREE.Object3D, k: Kit) {
  const { mat, aco, canvasTex, G } = k;
  // x local corre pela parede (da frente para o fundo do prédio) e z local aponta para dentro do andar
  const g = new THREE.Group(); g.position.set(-22.2, Y, 5.4); g.rotation.y = Math.PI / 2; cena.add(g);
  const ciano = mat(CIANO, { em: 0.85, ri: 0.5 }), ouro = mat(OURO, { em: 0.8, ri: 0.5 }), grafite = mat(0x10141b, { ri: 0.45, me: 0.45 });
  const bloco = (w: number, h: number, p: number, x: number, y: number, z: number, m: THREE.Material, pai: THREE.Object3D = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), m); b.position.set(x, y, z); pai.add(b); return b; };
  const led = (w: number, h: number, p: number, x: number, y: number, z: number, m: THREE.Material, pai: THREE.Object3D = g) => { const b = bloco(w, h, p, x, y, z, m, pai); b.userData.semSombra = true; return b; };
  /** Material de holograma: só soma luz, sem sombra. */
  const holo = (cor: number, opacidade: number, map?: THREE.Texture) => new THREE.MeshBasicMaterial({ color: cor, map: map ?? null, transparent: true, opacity: opacidade, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });

  // ── Laje, piso escuro com malha hexagonal, pilares rentes à parede e o anexo que segura tudo ──
  bloco(L, 0.3, P, L / 2, -0.16, -P / 2, grafite);
  const hex = canvasTex(1024, 704, (c) => {
    c.fillStyle = '#0c1118'; c.fillRect(0, 0, 1024, 704); c.lineWidth = 2; const r = 34;
    for (let l = -1; l < 16; l++) for (let q = -1; q < 20; q++) {
      const cx = q * r * 1.732 + (l % 2 ? r * 0.866 : 0), cy = l * r * 1.5; c.beginPath();
      for (let i = 0; i < 6; i++) c.lineTo(cx + r * Math.sin((i * Math.PI) / 3), cy + r * Math.cos((i * Math.PI) / 3));
      c.closePath(); c.strokeStyle = 'rgba(0,240,255,.2)'; c.stroke(); if ((q * 7 + l * 13) % 17 === 0) { c.fillStyle = 'rgba(0,240,255,.1)'; c.fill(); }
    }
  });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(L, P), new THREE.MeshStandardMaterial({ map: hex.tex, roughness: 0.3, metalness: 0.2 })); piso.rotation.x = -Math.PI / 2; piso.position.set(L / 2, 0.004, -P / 2); piso.userData.soRecebe = true; g.add(piso);
  for (const x of [0.2, 3.9, 7.6, L - 0.2]) { bloco(0.18, Y - 0.3, 0.18, x, -Y / 2 - 0.15, -0.66, aco()); bloco(0.18, Y - 0.3, 0.18, x, -Y / 2 - 0.15, -P + 0.3, aco()); }
  const ft = k.fachada.clone(); ft.repeat.set(L / 7.2, -k.solo / 14.4); ft.needsUpdate = true;
  const pele = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.22, metalness: 0.35 }), topo = mat(0xe9e6e0, { ri: 0.9 });
  const anexo: THREE.Mesh = bloco(L + 0.4, -k.solo, P - 1, L / 2, k.solo / 2 - Y, -1.3 - (P - 1) / 2, topo); anexo.material = [pele, pele, topo, topo, pele, pele];

  // ── Paredes do fundo e da direita, com as linhas de luz ──
  bloco(L, AP, 0.16, L / 2, AP / 2, -P + 0.08, grafite); bloco(0.16, AP, P, L - 0.08, AP / 2, -P / 2, mat(0x0b1a26, { ri: 0.5, me: 0.3 }));
  led(L, 0.05, 0.05, L / 2, AP + 0.03, -P + 0.14, ciano); led(0.05, 0.05, P, L - 0.14, AP + 0.03, -P / 2, ouro);
  for (const x of [3.95, 7.25]) led(0.04, AP - 0.2, 0.03, x, AP / 2, -P + 0.18, ciano);

  // ── Guarda-corpo de vidro: ciano no corrimão, dourado no pé ──
  const vidro = new THREE.MeshStandardMaterial({ color: 0xb8f7ff, transparent: true, opacity: 0.2, roughness: 0.03, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const guarda = (x0: number, z0: number, x1: number, z1: number) => {
    const comp = Math.hypot(x1 - x0, z1 - z0), gg = new THREE.Group(); gg.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); gg.rotation.y = -Math.atan2(z1 - z0, x1 - x0); g.add(gg);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(comp, 1), vidro); v.position.y = 0.54; gg.add(v);
    led(comp, 0.05, 0.06, 0, 1.06, 0, ciano, gg); led(comp, 0.05, 0.07, 0, 0.03, 0, ouro, gg);
    const n = Math.max(1, Math.round(comp / 1.9)); for (let i = 0; i <= n; i++) bloco(0.04, 1.04, 0.04, -comp / 2 + (i * comp) / n, 0.52, 0, aco(), gg);
  };
  const E0 = 9.72, E1 = 10.8, RUN = 4.9; // a escada desce no vão livre entre o organograma e a marca do Tigre FC
  guarda(0, 0, E0, 0); guarda(E1, 0, L, 0); guarda(0, -P, 0, 0);
  led(L, 0.06, 0.04, L / 2, -0.16, 0.02, ciano); led(0.04, 0.06, P, -0.02, -0.16, -P / 2, ouro);

  // ── Escada: longarinas de aço, degraus vazados com fio de luz e vidro inclinado ──
  const N = 20, ex = (E0 + E1) / 2, comp = Math.hypot(RUN, Y), inc = Math.atan2(Y, RUN);
  for (let i = 1; i < N; i++) { const y = (i / N) * Y - Y, z = RUN - ((i - 0.5) / N) * RUN; bloco(E1 - E0, 0.045, 0.3, ex, y, z, mat(0x2a3440, { me: 0.75, ri: 0.3 })); led(E1 - E0 - 0.1, 0.018, 0.018, ex, y + 0.012, z + 0.15, i % 2 ? ciano : ouro); }
  for (const x of [E0, E1]) {
    bloco(0.06, 0.24, comp, x, -Y / 2, RUN / 2, aco()).rotation.x = inc;
    led(0.05, 0.05, comp, x, -Y / 2 + 1.07, RUN / 2, ciano).rotation.x = inc;
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute([x, 0.1 - Y, RUN, x, 0.05, 0, x, 1.05, 0, x, 1.1 - Y, RUN], 3)); f.setIndex([0, 1, 2, 0, 2, 3]); f.computeVertexNormals(); g.add(new THREE.Mesh(f, vidro));
    for (let i = 0; i <= 4; i++) bloco(0.035, 1.05, 0.035, x, (i / 4) * Y - Y + 0.55, RUN - (i / 4) * RUN, aco());
  }

  // ── Letreiros ──
  const neon = (texto: string, cor: string, w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: canvasTex(1024, Math.round((1024 * h) / w), (c) => {
    const H = (1024 * h) / w; c.textAlign = 'center'; c.textBaseline = 'middle'; let t = H * 0.62; do { c.font = `italic 900 ${t}px Arial Black, Arial`; t -= 4; } while (c.measureText(texto).width > 940);
    c.shadowColor = cor; c.fillStyle = cor; for (const b of [46, 24]) { c.shadowBlur = b; c.fillText(texto, 512, H / 2); }
    c.shadowBlur = 0; c.fillStyle = '#fff'; c.globalAlpha = 0.75; c.fillText(texto, 512, H / 2);
  }).tex }));
  const n1 = neon('GAME STUDIO', C, 3.4, 0.62); n1.position.set(2, 2.15, -P + 0.19); g.add(n1);
  const n2 = neon('TIGRE FC LAB', O, 2.6, 0.46); n2.position.set(L - 0.19, 2.25, -2); n2.rotation.y = -Math.PI / 2; g.add(n2);

  // ── Painéis flutuantes: desenho de interface, sem número inventado ──
  type Desenho = (c: CanvasRenderingContext2D) => void;
  const painel = (titulo: string, w: number, h: number, desenho: Desenho) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), holo(0xffffff, 0.95, canvasTex(768, 480, (c) => {
    c.fillStyle = 'rgba(0,90,120,.45)'; c.fillRect(0, 0, 768, 480); c.strokeStyle = C; c.lineWidth = 6;
    for (const [x, y, a, b] of [[8, 8, 1, 1], [760, 8, -1, 1], [8, 472, 1, -1], [760, 472, -1, -1]]) { c.beginPath(); c.moveTo(x + a * 90, y); c.lineTo(x, y); c.lineTo(x, y + b * 60); c.stroke(); }
    c.fillStyle = O; c.font = '900 46px Arial Black, Arial'; c.fillText(titulo, 40, 74); c.fillStyle = C; c.fillRect(40, 94, 688, 3);
    c.strokeStyle = C; c.fillStyle = C; c.lineWidth = 4; desenho(c);
  }).tex));
  const arcos = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => { [1, 0.78, 0.55].forEach((f, i) => { c.lineWidth = 12 - i * 3; c.strokeStyle = i === 1 ? O : C; for (let j = 0; j < 3; j++) { const a = i * 0.7 + (j * Math.PI * 2) / 3; c.beginPath(); c.arc(x, y, r * f, a, a + 1.5); c.stroke(); } }); };
  const campo: Desenho = (c) => { c.strokeRect(150, 140, 468, 290); c.beginPath(); c.moveTo(384, 140); c.lineTo(384, 430); c.stroke(); c.beginPath(); c.arc(384, 285, 58, 0, 7); c.stroke(); c.strokeRect(150, 215, 76, 140); c.strokeRect(542, 215, 76, 140); c.strokeStyle = O; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(230, 390); c.quadraticCurveTo(400, 180, 600, 285); c.stroke(); c.setLineDash([]); };
  const ciclo = (...passos: string[]): Desenho => (c) => { arcos(c, 200, 285, 135); c.font = '900 44px Arial Black, Arial'; passos.forEach((t, i) => { c.fillStyle = i === 1 ? O : C; c.fillText(`▸ ${t}`, 390, 215 + i * 85); }); };
  const cartas: Desenho = (c) => { [0, 1, 2].forEach((i) => { const x = 80 + i * 216; c.strokeStyle = i === 1 ? O : C; c.fillStyle = i === 1 ? O : C; c.strokeRect(x, 130, 176, 300); c.beginPath(); c.arc(x + 88, 225, 36, 0, 7); c.fill(); c.beginPath(); c.arc(x + 88, 345, 66, Math.PI, 0); c.fill(); c.fillRect(x + 28, 378, 120, 8); c.fillRect(x + 48, 398, 80, 8); }); };
  const flutuam: THREE.Mesh[] = [];
  const por = (m: THREE.Mesh, x: number, y: number, z: number, ry = 0, rx = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); m.userData.y = y; g.add(m); flutuam.push(m); };
  por(painel('JORJÃO 3D', 2.5, 1.56, campo), 5.6, 1.62, -P + 0.45);
  por(painel('CARTAS DO TIGRE', 2.5, 1.56, cartas), 9.1, 1.62, -P + 0.45);
  por(painel('MINIGAME 30 s', 1.6, 1, ciclo('JOGAR', 'VIBRAR', 'VOLTAR')), 2.7, 1.75, -1.7, 0.35, -0.15);
  por(painel('LIVE-OPS', 1.6, 1, ciclo('MISSÃO', 'PASSE', 'RANKING')), 8.3, 1.75, -1.7, -0.2, -0.15);

  // reator de luz na parede da direita: anéis que giram em sentidos opostos
  const reator = new THREE.Group(); reator.position.set(L - 0.22, 1.35, -5); reator.rotation.y = -Math.PI / 2; g.add(reator);
  const aneis = [0.85, 0.62, 0.38].map((r, i) => {
    const a = new THREE.Group(); reator.add(a);
    for (let j = 0; j < 3; j++) { const s = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 28, 1.7), i === 1 ? ouro : ciano); s.rotation.z = (j * Math.PI * 2) / 3; s.userData.semSombra = true; a.add(s); }
    return a;
  });
  const nucleo = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), mat(0xd8fdff, { em: 2.4 })); nucleo.userData.semSombra = true; reator.add(nucleo);

  // ── Mesa central com o holograma do Jorjão e a marca do Tigre FC ──
  const mesa = new THREE.Group(); mesa.position.set(L / 2, 0, -2.05); g.add(mesa);
  const cil = (r0: number, r1: number, h: number, y: number, m: THREE.Material) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 48), m); c.position.y = y; mesa.add(c); return c; };
  cil(0.5, 0.8, 0.7, 0.35, grafite); cil(1.1, 1.0, 0.12, 0.76, grafite);
  for (const [r, m] of [[1.06, ciano], [0.72, ouro]] as const) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 8, 64), m); t.rotation.x = Math.PI / 2; t.position.y = 0.83; t.userData.semSombra = true; mesa.add(t); }
  const feixe = canvasTex(8, 128, (c) => { const d = c.createLinearGradient(0, 0, 0, 128); d.addColorStop(0, '#000'); d.addColorStop(1, '#fff'); c.fillStyle = d; c.fillRect(0, 0, 8, 128); });
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 0.65, 0.75, 48, 1, true), holo(CIANO, 0.45, feixe.tex)); cone.position.y = 1.2; mesa.add(cone);
  const estadio = new THREE.Group(); estadio.position.y = 1.55; mesa.add(estadio);
  const fio = (cor: number, op: number) => new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const linhas = (pts: number[], m: THREE.Material, pai: THREE.Object3D) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); pai.add(new THREE.LineSegments(b, m)); };
  const fc = fio(CIANO, 0.95), fo = fio(OURO, 1);
  { const a = 0.95, b = 0.62; // gramado e marcações
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(a * 2, b * 2), holo(0x00b86b, 0.45)); gr.rotation.x = -Math.PI / 2; estadio.add(gr);
    const ret = (x0: number, z0: number, x1: number, z1: number) => [x0, 0.01, z0, x1, 0.01, z0, x1, 0.01, z0, x1, 0.01, z1, x1, 0.01, z1, x0, 0.01, z1, x0, 0.01, z1, x0, 0.01, z0];
    const p = [...ret(-0.88, -0.55, 0.88, 0.55), ...ret(-0.88, -0.27, -0.62, 0.27), ...ret(0.62, -0.27, 0.88, 0.27), 0, 0.01, -0.55, 0, 0.01, 0.55];
    for (let i = 0; i < 28; i++) for (const q of [i, i + 1]) p.push(Math.cos((q / 28) * Math.PI * 2) * 0.18, 0.01, Math.sin((q / 28) * Math.PI * 2) * 0.18);
    linhas(p, fo, estadio);
    // arquibancadas inclinadas nos quatro lados, com marquise nas laterais
    for (const [meio, dist, rot, teto] of [[a, b, 0, 1], [a, b, Math.PI, 1], [b, a, Math.PI / 2, 0], [b, a, -Math.PI / 2, 0]]) {
      const s = new THREE.Group(); s.rotation.y = rot; estadio.add(s); const q: number[] = [], D = 0.42, A = 0.42;
      for (let i = 0; i <= 6; i++) q.push(-meio, (i / 6) * A, dist + 0.06 + (i / 6) * D, meio, (i / 6) * A, dist + 0.06 + (i / 6) * D);
      const n = Math.round(meio * 12); for (let i = 0; i <= n; i++) { const x = -meio + (i / n) * meio * 2; q.push(x, 0, dist + 0.06, x, A, dist + 0.06 + D, x, A, dist + 0.06 + D, x, 0, dist + 0.06 + D); }
      linhas(q, fc, s);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(meio * 2, Math.hypot(D, A)), holo(CIANO, 0.22)); pl.position.set(0, A / 2, dist + 0.06 + D / 2); pl.rotation.x = -Math.PI / 2 - Math.atan2(A, D); s.add(pl);
      if (teto) { const t = new THREE.Mesh(new THREE.PlaneGeometry(meio * 2, 0.36), holo(OURO, 0.4)); t.rotation.x = -Math.PI / 2 + 0.12; t.position.set(0, 0.64, dist + 0.34); s.add(t); linhas([-meio, 0.42, dist + 0.48, -meio, 0.66, dist + 0.48, meio, 0.42, dist + 0.48, meio, 0.66, dist + 0.48], fo, s); }
    }
    for (const x of [-1.32, 1.32]) for (const z of [-1, 1]) { linhas([x, 0, z, x, 0.95, z], fc, estadio); const r = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.12), holo(0xffffff, 0.95)); r.position.set(x, 0.98, z); r.lookAt(estadio.localToWorld(new THREE.Vector3(0, 0, 0))); estadio.add(r); }
  }
  let marca: THREE.Sprite | null = null;
  if (k.logo) { marca = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.logo, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); marca.scale.set(0.8, (0.8 * 262) / 480, 1); marca.position.y = 2.15; mesa.add(marca); }

  // ── Três estações com monitor ultrawide curvo ──
  const telaDe: Desenho[] = [
    (c) => { c.fillStyle = '#0d5c2f'; c.fillRect(0, 150, 1024, 106); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(362, 50, 300, 130); c.fillStyle = O; c.beginPath(); c.arc(430, 90, 16, 0, 7); c.fill(); c.fillStyle = C; c.fillRect(490, 110, 46, 70); },
    (c) => { ['#0b0b0c', O, '#fff', C, '#ec4899'].forEach((x, i) => { c.fillStyle = x; c.fillRect(40 + i * 70, 60, 56, 140); }); c.fillStyle = O; c.fillRect(560, 40, 220, 180); c.fillStyle = '#0b0b0c'; for (let i = 0; i < 3; i++) c.fillRect(590 + i * 64, 40, 30, 180); },
    (c) => { c.fillStyle = C; for (let i = 0; i < 9; i++) { c.globalAlpha = 0.4 + (i % 3) * 0.3; c.fillRect(60, 24 + i * 24, 220 + ((i * 97) % 300), 12); } c.globalAlpha = 1; c.strokeStyle = O; c.lineWidth = 16; c.beginPath(); c.arc(800, 128, 80, 0, 4.4); c.stroke(); },
  ];
  const equipe: Posto[] = GAME_STUDIO.map((e, i) => {
    const p = k.montarPosto({ id: 'studio', nome: e.nome, cargo: e.cargo, cor: e.cor, numero: 41 + i, acessorio: (['fone', 'oculos', 'fone'] as const)[i], status: 'trabalhando' } as AgenteEscritorio, [7, 8, 5][i], i === 1 ? 'branco' : 'listrado');
    p.grupo.position.set(2.3 + i * 3.3, 0, -P + 3.3);
    for (const o of p.grupo.children as THREE.Mesh[]) { if (o.geometry === G.monitor || o.geometry === G.tela) o.visible = false; if (o.geometry === G.tampo) o.material = grafite; }
    const mon = new THREE.Group(); mon.position.set(0, 1.18, -1.65); p.grupo.add(mon);
    const arco = (r: number, h: number, m: THREE.Material, y = 0, a = 0.68) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32, 1, true, -a, a * 2), m); t.position.y = y; mon.add(t); return t; };
    const tx = canvasTex(1024, 256, (c) => { c.fillStyle = '#04121a'; c.fillRect(0, 0, 1024, 256); telaDe[i](c); }).tex; tx.wrapS = THREE.RepeatWrapping; tx.repeat.x = -1; // vista por dentro da curva
    arco(1.24, 0.46, mat(0x0a0d12, { ri: 0.3, me: 0.5 })); arco(1.22, 0.46, new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, toneMapped: false }), 0, 0.66);
    arco(1.25, 0.03, ciano, 0.17).userData.semSombra = true; arco(1.25, 0.03, ouro, -0.17).userData.semSombra = true;
    led(2.2, 0.03, 0.03, 0, 0.73, 0.21, i === 1 ? ouro : ciano, p.grupo);
    const cracha = led(0.15, 0.2, 0.012, 0.02, -0.1, 0.165, mat(e.cor, { em: 0.7 }), p.corpo); bloco(0.09, 0.05, 0.014, 0, -0.03, 0.002, mat(0xffffff, { ri: 0.5 }), cracha);
    p.ancora.userData.id = e.id; p.alvoClique.userData.id = e.id; g.add(p.grupo);
    return p;
  });

  const luz = new THREE.PointLight(CIANO, 9, 10, 2); luz.position.set(L / 2, 2.2, -2.6); g.add(luz);
  const alvo = new THREE.Mesh(new THREE.BoxGeometry(L, AP + 0.3, P), new THREE.MeshBasicMaterial({ visible: false })); alvo.position.set(L / 2, AP / 2, -P / 2); alvo.userData.id = 'studio'; g.add(alvo);

  return {
    equipe, alvo,
    animar: (t: number) => {
      estadio.rotation.y = t * 0.25; estadio.position.y = 1.55 + Math.sin(t * 1.1) * 0.03; (cone.material as THREE.MeshBasicMaterial).opacity = 0.42 + Math.sin(t * 5) * 0.05;
      if (marca) marca.position.y = 2.15 + Math.sin(t * 1.3) * 0.05;
      flutuam.forEach((m, i) => { m.position.y = m.userData.y + Math.sin(t * 0.9 + i * 1.7) * 0.05; });
      aneis.forEach((a, i) => { a.rotation.z = t * (0.35 + i * 0.25) * (i % 2 ? -1 : 1); });
      for (const p of equipe) {
        const f = t + p.fase; p.bracoE.rotation.x = -1.2 + Math.sin(f * 14) * 0.12; p.bracoD.rotation.x = -1.2 + Math.cos(f * 13) * 0.12;
        p.cabeca.rotation.y = Math.sin(f * 0.6) * 0.35; p.olhos.forEach((o) => (o.scale.y = f % 4.3 < 0.12 ? 0.1 : 1));
      }
    },
  };
}
