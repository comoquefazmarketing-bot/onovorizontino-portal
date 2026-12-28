// Pênalti no Jorjão: gol, rede, bola e goleiro somados à Arena3D (mesmo gramado, arquibancada e refletores).
// Física própria e leve: curva de Magnus no voo, rebote em trave e luva, rede que estufa no ponto da batida.
import * as THREE from 'three';
import type { Arena3D } from './arena3d';

const Z = -52.5, MEIA = 4.6, ALT = 3, FUNDO = 2.6, R = .22, MARCA = Z + 11;
export type Qualidade = 'verde' | 'amarelo' | 'vermelho';
export type Chute = { x: number; y: number; curva: number; kmh: number; q: Qualidade };
export type Fim = 'gol' | 'defesa' | 'trave' | 'fora';
export type Som = 'trave' | 'luva' | 'rede';

const pbr = (cor: number) => new THREE.MeshLambertMaterial({ color: cor, emissive: cor, emissiveIntensity: .28 });
function capsula(r: number, comp: number, m: THREE.Material, y = -comp / 2) { const q = new THREE.Mesh(new THREE.CapsuleGeometry(r, comp, 4, 12), m); q.position.y = y; return q; }
const junta = (pai: THREE.Object3D, x: number, y: number, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); return g; };
function bola(r: number, m: THREE.Material, pai: THREE.Object3D, x = 0, y = 0, z = 0) { const q = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); q.position.set(x, y, z); pai.add(q); return q; }

/** Goleiro articulado (~1,9 m): ombro, cotovelo, quadril e joelho em pivôs. */
function goleiro() {
  const camisa = pbr(0x00b37a), calcao = pbr(0x0b0d10), pele = pbr(0xb9825c), luva = pbr(0xf5f5f5), meia = pbr(0xf5c400);
  const raiz = new THREE.Group(), corpo = junta(raiz, 0, 1.0);
  const tronco = new THREE.Mesh(new THREE.LatheGeometry([[0, -.02], [.17, 0], [.18, .2], [.27, .5], [.2, .62], [.07, .68], [0, .68]].map(([x, y]) => new THREE.Vector2(x, y)), 18), camisa); tronco.scale.z = .62; corpo.add(tronco);
  bola(.14, pele, corpo, 0, .86).scale.set(.95, 1.12, 1); bola(.147, calcao, corpo, 0, .9, -.02).scale.set(.98, .9, 1.02);
  bola(.18, calcao, corpo).scale.set(1, .75, .7);
  const braco = [-1, 1].map((l) => {
    const ombro = junta(corpo, l * .27, .54); bola(.1, camisa, ombro); ombro.add(capsula(.07, .28, camisa));
    const cotovelo = junta(ombro, 0, -.33); cotovelo.add(capsula(.058, .26, camisa));
    const mao = junta(cotovelo, 0, -.33); bola(.1, luva, mao).scale.set(.9, 1.35, .55); bola(.045, luva, mao, -l * .09, .03).scale.set(1, 1.5, .8);
    return { ombro, cotovelo, mao, l };
  });
  const perna = [-1, 1].map((l) => {
    const quadril = junta(corpo, l * .13, -.04); quadril.add(capsula(.1, .3, calcao));
    const joelho = junta(quadril, 0, -.46); joelho.add(capsula(.075, .32, meia));
    bola(.09, luva, joelho, 0, -.47, .06).scale.set(.95, .7, 1.7);
    return { quadril, joelho, l };
  });
  raiz.scale.setScalar(1.12);
  return { raiz, corpo, braco, perna };
}

function texturaBola() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!;
  g.fillStyle = '#fafafa'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#14161a';
  for (let l = 0; l < 3; l++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 43 + (l % 2) * 21, 22 + l * 42, 10, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Penalti {
  private gk = goleiro(); private bola: THREE.Mesh; private rastro: THREE.Mesh[] = []; private rede: THREE.LineSegments; private base: Float32Array;
  private fogos: THREE.Points; private vel = new THREE.Vector3(); private fase: 'parado' | 'voo' | 'solto' = 'parado';
  private chute!: Chute; private t = 0; private dur = .6; private pulo = { x: 0, y: 1, espera: .2, vai: 0, olha: false };
  private batida = { x: 0, y: 1, t: 99 }; private fim: Fim | null = null; private jaBateu = false; private fogoT = 99;
  /** -1 a 1: lado que o batedor está mirando há tempo (o goleiro dá um passo). */
  mira = 0; nivel = 0;
  aoFim: (f: Fim) => void = () => {}; aoSom: (s: Som) => void = () => {};

  constructor(private arena: Arena3D) {
    const cena = arena.cena;
    cena.children.filter((o) => (o as THREE.LineSegments).isLineSegments).forEach((o) => cena.remove(o));
    cena.add(new THREE.HemisphereLight(0xffffff, 0x1d3a1d, 2.1)); const sol = new THREE.DirectionalLight(0xfff2cc, 1.4); sol.position.set(6, 12, -30); cena.add(sol);
    const branco = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x777777, roughness: .25, metalness: .35 });
    const trave = (comp: number, x: number, y: number, deitada = false) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, comp, 20), branco); q.position.set(x, y, Z); if (deitada) q.rotation.z = Math.PI / 2; cena.add(q); };
    trave(ALT, -MEIA, ALT / 2); trave(ALT, MEIA, ALT / 2); trave(MEIA * 2 + .26, 0, ALT, true);
    // Rede: fundo, teto e laterais em malha de linhas
    const p: number[] = [], passo = .24;
    const painel = (nu: number, nv: number, f: (u: number, v: number) => number[]) => {
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { if (i < nu) p.push(...f(i / nu, j / nv), ...f((i + 1) / nu, j / nv)); if (j < nv) p.push(...f(i / nu, j / nv), ...f(i / nu, (j + 1) / nv)); }
    };
    const W = MEIA * 2, zf = Z - FUNDO;
    painel(Math.round(W / passo), Math.round(ALT / passo), (u, v) => [-MEIA + u * W, v * ALT, zf]);
    painel(Math.round(W / passo), 10, (u, v) => [-MEIA + u * W, ALT, Z - v * FUNDO]);
    for (const s of [-MEIA, MEIA]) painel(10, Math.round(ALT / passo), (u, v) => [s, v * ALT, Z - u * FUNDO]);
    this.base = new Float32Array(p);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3));
    this.rede = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .42 })); this.rede.frustumCulled = false; cena.add(this.rede);
    // Placas de LED logo atrás do gol
    const c = document.createElement('canvas'); c.width = 2048; c.height = 96; const x = c.getContext('2d')!; x.font = 'italic 900 58px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
    ([['BONANI PIZZAS & ESFIHAS', '#c8140c', '#ffe14a'], ['O NOVORIZONTINO', '#0a0a0a', '#ffd21f']] as const).forEach(([txt, f, cor], i) => { x.fillStyle = f; x.fillRect(i * 1024, 0, 1024, 96); x.fillStyle = cor; x.fillText(txt, i * 1024 + 512, 52, 960); });
    const tl = new THREE.CanvasTexture(c); tl.colorSpace = THREE.SRGBColorSpace; tl.anisotropy = 8;
    const led = new THREE.Mesh(new THREE.PlaneGeometry(17, .8), new THREE.MeshBasicMaterial({ map: tl, fog: false })); led.position.set(0, .75, Z - 4.6); cena.add(led);
    this.gk.raiz.position.set(0, 0, Z + .35); cena.add(this.gk.raiz);
    this.bola = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 20), new THREE.MeshLambertMaterial({ map: texturaBola(), emissive: 0x333333 })); cena.add(this.bola);
    for (let i = 0; i < 16; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(R * (1 - i / 18), 8, 6), new THREE.MeshBasicMaterial({ color: 0xf5c400, transparent: true, opacity: .4 * (1 - i / 16), blending: THREE.AdditiveBlending, depthWrite: false })); q.visible = false; this.rastro.push(q); cena.add(q); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(360 * 3), 3));
    this.fogos = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xffd21f, size: .22, transparent: true })); this.fogos.visible = false; this.fogos.frustumCulled = false; cena.add(this.fogos);
    this.repor();
  }

  repor() { this.fase = 'parado'; this.fim = null; this.t = 0; this.mira = 0; this.jaBateu = false; this.bola.position.set(0, R, MARCA); this.rastro.forEach((q) => (q.visible = false)); this.gk.raiz.position.x = 0; }

  chutar(c: Chute) {
    if (this.fase !== 'parado') return;
    this.chute = c; this.fase = 'voo'; this.t = 0; this.dur = (11 / (c.kmh / 3.6)) * 1.5;
    this.rastro.forEach((q) => (q.material as THREE.MeshBasicMaterial).color.setHex(c.q === 'verde' ? 0x00f0ff : 0xf5c400));
    // IA: acerta o canto com mais frequência a cada gol; se errar, cai para o outro lado ou fica
    const fora = Math.abs(c.x) > MEIA + .5 || c.y > ALT + .4, leu = Math.random() < .34 + this.nivel * .09 + (this.mira && Math.sign(c.x) === Math.sign(this.mira) ? .12 : 0);
    const x = leu ? c.x + (Math.random() - .5) * .8 : (Math.random() < .3 ? 0 : -Math.sign(c.x || 1) * (1.6 + Math.random() * 2));
    this.pulo = { x: Math.max(-4, Math.min(4, x)), y: leu ? Math.min(2.7, c.y) : .5 + Math.random() * 1.8, espera: Math.max(.05, .2 - this.nivel * .03), vai: 0, olha: fora && Math.random() < .8 };
  }

  private caminho(u: number, v: THREE.Vector3) {
    const c = this.chute, sino = 4 * u * (1 - u), arco = .15 + Math.max(0, (90 - c.kmh) / 35);
    return v.set(c.x * u + c.curva * sino, R + (c.y - R) * u + sino * arco, MARCA + (Z - MARCA) * u);
  }
  private estufar(x: number, y: number) { this.batida = { x, y, t: 0 }; this.aoSom('rede'); }
  private terminar(f: Fim) { if (this.fim) return; this.fim = f; if (f === 'gol') this.fogoT = 0; this.aoFim(f); }

  /** Chegada na linha do gol: trave, goleiro, rede ou fora. */
  private chegar() {
    const b = this.bola.position, antes = this.caminho(.96, new THREE.Vector3());
    this.vel.subVectors(b, antes).divideScalar(.04 * this.dur); this.fase = 'solto'; this.t = 0;
    const gk = this.gk.raiz.position, mao = new THREE.Vector3(), perto = this.gk.braco.some((a) => a.mao.getWorldPosition(mao).distanceTo(b) < .55)
      || (() => { const l = new THREE.Line3(new THREE.Vector3(gk.x, gk.y + .2, b.z), this.gk.braco[0].mao.getWorldPosition(mao).clone().lerp(this.gk.braco[1].mao.getWorldPosition(new THREE.Vector3()), .5).setZ(b.z)); return l.closestPointToPoint(b, true, new THREE.Vector3()).distanceTo(b) < .5; })();
    const poste = Math.abs(Math.abs(b.x) - MEIA) < R + .13 && b.y < ALT + R, travessao = Math.abs(b.y - ALT) < R + .13 && Math.abs(b.x) < MEIA + R;
    if (poste || travessao) {
      const n = new THREE.Vector3(poste ? b.x - Math.sign(b.x) * MEIA : 0, poste ? 0 : b.y - ALT, .16).normalize();
      this.vel.addScaledVector(n, -1.65 * this.vel.dot(n)).multiplyScalar(.62); b.addScaledVector(n, .1); this.jaBateu = true; this.aoSom('trave'); return;
    }
    const dentro = Math.abs(b.x) < MEIA && b.y < ALT;
    if (perto && dentro) { this.vel.set((b.x - gk.x) * 3 + (Math.random() - .5) * 3, 2 + Math.random() * 3, Math.abs(this.vel.z) * .35); this.aoSom('luva'); this.terminar('defesa'); }
  }

  quadro(t: number, dt: number) {
    const b = this.bola.position, k = this.gk;
    if (this.fase === 'voo') {
      this.t += dt; const u = Math.min(1, this.t / this.dur); this.caminho(u, b);
      this.bola.rotation.x -= dt * 14; this.bola.rotation.y += dt * this.chute.curva * 6;
      if (u >= 1) this.chegar();
    } else if (this.fase === 'solto') {
      this.t += dt;
      for (let i = 0; i < 4; i++) {
        const h = dt / 4, zAntes = b.z; this.vel.y -= 9.8 * h; b.addScaledVector(this.vel, h);
        if (b.y < R) { b.y = R; this.vel.y *= -.45; this.vel.x *= .97; this.vel.z *= .97; }
        const noGol = Math.abs(b.x) < MEIA && b.y < ALT;
        if (zAntes >= Z - R && b.z < Z - R && noGol && !this.fim) this.terminar('gol');
        if (this.fim === 'gol') {
          if (b.z < Z - FUNDO + R) { b.z = Z - FUNDO + R; if (this.vel.z < -2) this.estufar(b.x, b.y); this.vel.multiplyScalar(.25); this.vel.z = Math.abs(this.vel.z) * .3; }
          if (Math.abs(b.x) > MEIA - R) { b.x = Math.sign(b.x) * (MEIA - R); this.vel.x *= -.2; }
        }
      }
      this.bola.rotation.x -= dt * this.vel.length() * 2;
      if (!this.fim && (this.t > 1 || (b.z < Z - 1.5 && !(Math.abs(b.x) < MEIA && b.y < ALT)))) this.terminar(this.jaBateu ? 'trave' : 'fora');
    }
    for (let i = this.rastro.length - 1; i >= 0; i--) { const q = this.rastro[i]; if (this.fase === 'voo') { q.position.copy(i ? this.rastro[i - 1].position : b); q.visible = true; } else q.visible = false; }

    // Goleiro: base flexionada gingando; no chute, salta conforme altura e distância
    const voando = this.fase !== 'parado', p = this.pulo;
    if (voando && !p.olha) p.vai = Math.min(1, p.vai + Math.max(0, dt) / (.34 - this.nivel * .025) * (this.t > p.espera || this.fase === 'solto' ? 1 : 0));
    if (!voando) p.vai = Math.max(0, p.vai - dt * 3);
    const v = 1 - Math.pow(1 - p.vai, 2.2), lado = Math.sign(p.x) || 1, longe = Math.min(1, Math.abs(p.x) / 2.6), baixo = p.y < 1;
    const rot = v * longe * (baixo ? 1.45 : p.y > 2 ? .85 : 1.15);
    const ginga = voando ? 0 : Math.sin(t * 2.6) * .35 + this.mira * .45;
    k.raiz.position.x = voando ? (p.vai ? (p.x - lado * 2.2 * Math.sin(rot)) * v : k.raiz.position.x) : k.raiz.position.x + (ginga - k.raiz.position.x) * Math.min(1, dt * 5);
    k.raiz.position.y = v * Math.max(0, p.y - 2.3 * Math.cos(rot));
    k.raiz.rotation.z = -lado * rot;
    const dobra = (1 - v) * (.55 + Math.sin(t * 5.2) * .06), pes = v * (1 - longe) * (baixo ? 1 : 0);
    k.corpo.position.y = 1.0 - dobra * .16 - pes * .3; k.corpo.rotation.x = dobra * .4;
    for (const a of k.braco) { a.ombro.rotation.z = a.l * ((1 - v) * .95 + v * (longe * 2.85 + (1 - longe) * (baixo ? .8 : 2.7))); a.cotovelo.rotation.z = a.l * (1 - v) * .5; a.cotovelo.rotation.x = -(1 - v) * .9; }
    for (const q of k.perna) { q.quadril.rotation.x = -dobra * .9; q.quadril.rotation.z = q.l * (.18 + pes * .9 + (q.l === lado ? 0 : v * longe * .35)); q.joelho.rotation.x = dobra * 1.5 + v * longe * (q.l === lado ? .1 : .7); }

    // Rede estufa onde a bola bateu e balança até parar
    this.batida.t += dt;
    const pos = this.rede.geometry.attributes.position as THREE.BufferAttribute;
    if (this.batida.t < 2.5) {
      const amp = .9 * Math.exp(-this.batida.t * 2.2) * Math.cos(this.batida.t * 13);
      for (let i = 0; i < pos.count; i++) {
        const x = this.base[i * 3], y = this.base[i * 3 + 1], z = this.base[i * 3 + 2], fundo = (Z - z) / FUNDO;
        const d = (x - this.batida.x) ** 2 + (y - this.batida.y) ** 2;
        pos.setZ(i, z - amp * Math.exp(-d / .7) * fundo * fundo);
      }
      pos.needsUpdate = true;
    }
    // Fogos amarelos e pretos no gol
    if (this.fogoT < 1.6) {
      this.fogoT += dt; const f = this.fogos.geometry.attributes.position as THREE.BufferAttribute, r = this.fogoT * 4;
      for (let i = 0; i < f.count; i++) { const lado = i % 2 ? 1 : -1, a = i * 2.4, e = Math.acos(1 - 2 * ((i * .618) % 1)); f.setXYZ(i, lado * 5.6 + Math.sin(e) * Math.cos(a) * r, 4 + Math.cos(e) * r - this.fogoT ** 2 * 2, Z - 3 + Math.sin(e) * Math.sin(a) * r * .4); }
      f.needsUpdate = true; this.fogos.visible = true; (this.fogos.material as THREE.PointsMaterial).opacity = 1 - this.fogoT / 1.6;
    } else this.fogos.visible = false;

    const retrato = this.arena.cam.aspect < 1;
    this.arena.camera({ pos: [Math.sin(t * .9) * .04, (retrato ? 2.7 : 2.1) + Math.sin(t * 1.7) * .025, MARCA + (retrato ? 8.2 : 6.4)], olha: [0, retrato ? .7 : 1.1, Z] });
  }

  /** Ponto da tela (-1 a 1) levado ao plano do gol. */
  alvo(nx: number, ny: number) {
    const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(nx, ny), this.arena.cam);
    const v = r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -Z), new THREE.Vector3());
    return { x: Math.max(-7, Math.min(7, v?.x ?? 0)), y: Math.max(R, Math.min(5.5, v?.y ?? R)) };
  }
  /** Posição da bola na tela (0 a 1). */
  naTela() { const v = this.bola.position.clone().project(this.arena.cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; }
}
