// Arena Tigre (01/01/2027): o jeito do escritório. Campo holográfico com o núcleo da IA no meio-campo,
// telão de arena, placas de LED de estádio junto à fachada e robôs de apoio no corredor.
import * as THREE from 'three';

const AMARELO = 0xf5c400, CIANO = 0x22d3ee, Z_MEIO = -3.5;
const dias = () => Math.max(0, Math.ceil((Date.parse('2027-01-09T00:00:00-03:00') - Date.now()) / 86_400_000));

function letreiro(texto: string, w: number, h: number) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#0b0b0c'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#f5c400'; c.font = `900 ${Math.round(h * 0.5)}px Arial`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(texto, w / 2, h / 2, w - 40);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function montarArena(cena: THREE.Scene) {
  const holo = (cor: number, opacity: number) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const linha = (cor: number) => new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: 0.9 });
  const led = (cor: number) => new THREE.MeshBasicMaterial({ color: cor });
  const grupo = (x: number, y: number, z: number, pai: THREE.Object3D = cena) => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); return g; };
  const peca = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, pai: THREE.Object3D) => { const p = new THREE.Mesh(geo, m); p.position.set(x, y, z); pai.add(p); return p; };

  // ── Mesa tática holográfica no meio-campo ──
  const mesa = grupo(0, 0, Z_MEIO);
  peca(new THREE.CylinderGeometry(1.9, 2.05, 0.5, 48), new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.3, metalness: 0.7 }), 0, 0.25, 0, mesa);
  peca(new THREE.TorusGeometry(1.92, 0.035, 8, 64), led(AMARELO), 0, 0.51, 0, mesa).rotation.x = Math.PI / 2;
  const campo = grupo(0, 0.9, 0, mesa);
  peca(new THREE.PlaneGeometry(2.8, 1.8), holo(CIANO, 0.12), 0, 0, 0, campo).rotation.x = -Math.PI / 2;
  const traco = (pts: [number, number][]) => campo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => new THREE.Vector3(x, 0.01, z))), linha(CIANO)));
  traco([[-1.4, -0.9], [1.4, -0.9], [1.4, 0.9], [-1.4, 0.9], [-1.4, -0.9]]);
  traco([[0, -0.9], [0, 0.9]]);
  traco([[-1.4, -0.45], [-0.95, -0.45], [-0.95, 0.45], [-1.4, 0.45]]);
  traco([[1.4, -0.45], [0.95, -0.45], [0.95, 0.45], [1.4, 0.45]]);
  traco(Array.from({ length: 33 }, (_, i) => [Math.cos((i / 32) * Math.PI * 2) * 0.35, Math.sin((i / 32) * Math.PI * 2) * 0.35] as [number, number]));
  // onze jogadores de holograma (4-3-3)
  const onze: [number, number][] = [[-1.28, 0], [-0.85, -0.6], [-0.9, -0.2], [-0.9, 0.2], [-0.85, 0.6], [-0.35, -0.4], [-0.45, 0], [-0.35, 0.4], [0.45, -0.55], [0.6, 0], [0.45, 0.55]];
  const jogadores = onze.map(([x, z]) => peca(new THREE.ConeGeometry(0.07, 0.24, 12), holo(AMARELO, 0.85), x, 0.14, z, campo));
  const bola = peca(new THREE.IcosahedronGeometry(0.07, 1), led(0xffffff), 0, 0.12, 0, campo);

  // ── Núcleo da IA (TIGRÃO) flutuando sobre a mesa ──
  const nucleo = grupo(0, 2.25, 0, mesa);
  const orbe = peca(new THREE.IcosahedronGeometry(0.34, 1), new THREE.MeshBasicMaterial({ color: CIANO, wireframe: true }), 0, 0, 0, nucleo);
  const miolo = peca(new THREE.SphereGeometry(0.17, 24, 16), holo(AMARELO, 0.9), 0, 0, 0, nucleo);
  const aneis = [0.5, 0.66, 0.82].map((r, i) => peca(new THREE.TorusGeometry(r, 0.012, 6, 64), holo(i === 1 ? AMARELO : CIANO, 0.8), 0, 0, 0, nucleo));
  peca(new THREE.CylinderGeometry(0.5, 1.7, 1.7, 40, 1, true), holo(CIANO, 0.06), 0, 1.4, 0, mesa);

  // ── Telão de arena, quatro faces, acima das salas ──
  const cubo = grupo(0, 5.1, Z_MEIO);
  const textos = ['TIGRE FC', `ESTREIA EM ${dias()} DIAS`, 'O NOVORIZONTINO', 'FURIA NOVORIZONTINO'];
  textos.forEach((txt, i) => {
    const a = (i * Math.PI) / 2;
    peca(new THREE.PlaneGeometry(3.2, 0.9), new THREE.MeshBasicMaterial({ map: letreiro(txt, 900, 254) }), Math.sin(a) * 1.6, 0, Math.cos(a) * 1.6, cubo).rotation.y = a;
  });
  for (const y of [-0.5, 0.5]) peca(new THREE.TorusGeometry(2.28, 0.04, 4, 4), led(AMARELO), 0, y, 0, cubo).rotation.set(Math.PI / 2, 0, Math.PI / 4);

  // ── Placas de LED de beira de campo, por dentro da fachada ──
  const faixa = letreiro('O NOVORIZONTINO  •  TIGRE FC  •  PAULISTÃO 2027  •', 2048, 128);
  faixa.wrapS = THREE.RepeatWrapping; faixa.repeat.set(3, 1);
  peca(new THREE.PlaneGeometry(44, 0.55), new THREE.MeshBasicMaterial({ map: faixa, side: THREE.DoubleSide }), 0, 0.3, 14.7, cena);

  // ── Robôs de apoio patrulhando o corredor ──
  const casco = new THREE.MeshStandardMaterial({ color: 0xe9e6e0, roughness: 0.25, metalness: 0.6 });
  const robos = [{ z: -2.45, vel: 0.11, fase: 0 }, { z: -4.75, vel: 0.08, fase: 2.4 }, { z: 4.0, vel: 0.06, fase: 4.4 }].map((cfg) => {
    const g = grupo(0, 0, cfg.z);
    peca(new THREE.CylinderGeometry(0.22, 0.3, 0.55, 20), casco, 0, 0.36, 0, g);
    peca(new THREE.SphereGeometry(0.2, 20, 14), casco, 0, 0.83, 0, g);
    peca(new THREE.BoxGeometry(0.24, 0.07, 0.04), led(CIANO), 0, 0.85, 0.185, g);
    peca(new THREE.TorusGeometry(0.31, 0.02, 6, 32), led(AMARELO), 0, 0.1, 0, g).rotation.x = Math.PI / 2;
    return { g, ...cfg };
  });

  return {
    animar(t: number) {
      campo.rotation.y = t * 0.18;
      jogadores.forEach((j, i) => { j.position.y = 0.14 + Math.sin(t * 2 + i) * 0.025; });
      bola.position.set(Math.sin(t * 0.9) * 1.1, 0.12 + Math.abs(Math.sin(t * 3)) * 0.12, Math.sin(t * 1.4) * 0.6);
      orbe.rotation.set(t * 0.4, t * 0.7, 0); miolo.scale.setScalar(1 + Math.sin(t * 2.6) * 0.12);
      aneis.forEach((a, i) => a.rotation.set(t * (0.5 + i * 0.25), t * (0.35 - i * 0.12), i));
      cubo.rotation.y = t * 0.15;
      faixa.offset.x = (t * 0.03) % 1;
      for (const r of robos) {
        const a = t * r.vel + r.fase;
        r.g.position.x = Math.sin(a) * 19;
        r.g.rotation.y = Math.cos(a) >= 0 ? Math.PI / 2 : -Math.PI / 2;
      }
    },
  };
}
