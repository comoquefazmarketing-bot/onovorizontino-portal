// Pênalti no Jorjão: gol, rede, bola e goleiro somados à Arena3D (mesmo gramado, arquibancada e refletores).
// Física própria e leve: curva de Magnus no voo, rebote em trave e luva, rede que estufa no ponto da batida.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { Arena3D } from './arena3d';
import { carregarGoleiro, type Goleiro } from './goleiro3d';

const ARRASTO = .0133, MAGNUS = .0058, PASSO = .09, DISPERSAO: Record<'verde' | 'amarelo' | 'vermelho', number> = { verde: .18, amarelo: .55, vermelho: 1.3 };
const Z = -52.5, MEIA = 4.6, ALT = 3, FUNDO = 2.6, R = .22, MARCA = Z + 11;
export type Qualidade = 'verde' | 'amarelo' | 'vermelho';
export type Chute = { x: number; y: number; curva: number; kmh: number; q: Qualidade };
export type Fim = 'gol' | 'defesa' | 'trave' | 'fora';
export type Som = 'trave' | 'luva' | 'rede';

function texturaBola() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!;
  g.fillStyle = '#fafafa'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#14161a';
  for (let l = 0; l < 3; l++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 43 + (l % 2) * 21, 22 + l * 42, 10, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Penalti {
  private bola: THREE.Mesh; private rastro: THREE.Mesh[] = []; private rede: THREE.LineSegments; private base: Float32Array; private gkX = 0;
  private fogos: THREE.Points; private vel = new THREE.Vector3(); private fase: 'parado' | 'voo' | 'solto' = 'parado';
  private chute!: Chute; private t = 0; private dur = .6; private pulo = { x: 0, y: 1, espera: .1, olha: false }; private tempos = { relogio: 0, passo: 0, vai: 0, queda: 0 }; private giro = 0;
  private batida = { x: 0, y: 1, t: 99 }; private fim: Fim | null = null; private jaBateu = false; private fogoT = 99;
  private defende = false; private dificil = false; private lenta = 0; private jaLenta = false; private tremor = 0;
  private ajuste = new THREE.Vector3(); private composer: EffectComposer | null = null; private tela = '';
  /** -1 a 1: lado que o batedor está mirando há tempo (o goleiro dá um passo). */
  mira = 0; nivel = 0;
  aoFim: (f: Fim) => void = () => {}; aoSom: (s: Som) => void = () => {};

  static async criar(arena: Arena3D) { return new Penalti(arena, await carregarGoleiro()); }

  /** Tom de cinema, sombras suaves e brilho nos refletores e LEDs (sem brilho em aparelho fraco). */
  private cinema() {
    const r = this.arena.render; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .95;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    if ((navigator.hardwareConcurrency ?? 4) <= 4) return;
    const c = new EffectComposer(r, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    c.addPass(new RenderPass(this.arena.cena, this.arena.cam)); c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), .26, .4, .96)); c.addPass(new OutputPass());
    this.composer = c;
    this.arena.pintar = () => {
      const t = r.getSize(new THREE.Vector2()), dpr = r.getPixelRatio(), chave = `${t.x}x${t.y}@${dpr}`;
      if (chave !== this.tela) { this.tela = chave; c.setPixelRatio(dpr); c.setSize(t.x, t.y); }
      c.render();
    };
  }
  destruir() { this.arena.pintar = null; this.composer?.passes.forEach((q) => q.dispose()); this.composer?.dispose(); }

  private constructor(private arena: Arena3D, private gk: Goleiro) {
    this.cinema();
    const cena = arena.cena;
    cena.children.filter((o) => (o as THREE.LineSegments).isLineSegments).forEach((o) => cena.remove(o));
    cena.add(new THREE.HemisphereLight(0xdfeaff, 0x1d3a1d, 1.5));
    const sol = new THREE.DirectionalLight(0xfff2d8, 2.2); sol.position.set(7, 14, Z + 16); sol.target.position.set(0, 0, Z + 4); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 4; sol.shadow.bias = -.0004; Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 }); cena.add(sol, sol.target);
    // Luz de recorte: os refletores atrás do gol contornam o goleiro
    for (const x of [-14, 14]) { const l = new THREE.DirectionalLight(0xbfdcff, 2.6); l.position.set(x, 9, Z - 10); l.target.position.set(0, 1, Z); cena.add(l, l.target); }
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(20, 18), new THREE.ShadowMaterial({ opacity: .42 })); chao.rotation.x = -Math.PI / 2; chao.position.set(0, .04, Z + 7); chao.receiveShadow = true; cena.add(chao);
    const branco = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x777777, roughness: .25, metalness: .35 });
    const trave = (comp: number, x: number, y: number, deitada = false) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, comp, 20), branco); q.position.set(x, y, Z); q.castShadow = true; if (deitada) q.rotation.z = Math.PI / 2; cena.add(q); };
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
    this.bola = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 20), new THREE.MeshLambertMaterial({ map: texturaBola(), emissive: 0x333333 })); this.bola.castShadow = true; cena.add(this.bola);
    for (let i = 0; i < 16; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(R * (1 - i / 18), 8, 6), new THREE.MeshBasicMaterial({ color: 0xf5c400, transparent: true, opacity: .4 * (1 - i / 16), blending: THREE.AdditiveBlending, depthWrite: false })); q.visible = false; this.rastro.push(q); cena.add(q); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(360 * 3), 3));
    this.fogos = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xffd21f, size: .22, transparent: true })); this.fogos.visible = false; this.fogos.frustumCulled = false; cena.add(this.fogos);
    this.repor();
  }

  repor() { this.fase = 'parado'; this.fim = null; this.t = 0; this.mira = 0; this.jaBateu = false; this.defende = this.dificil = this.jaLenta = false; this.tempos = { relogio: 0, passo: 0, vai: 0, queda: 0 }; this.lenta = 0; this.ajuste.set(0, 0, 0); this.bola.position.set(0, R, MARCA); this.rastro.forEach((q) => (q.visible = false)); this.gkX = 0; }

  /** Um passo da bola: gravidade 9,81, arrasto do ar, Magnus (rotação × velocidade) e quique no gramado. */
  private integrar(p: THREE.Vector3, v: THREE.Vector3, giro: number, h: number) {
    const s = v.length(), ax = -ARRASTO * s * v.x + MAGNUS * giro * v.z, az = -ARRASTO * s * v.z - MAGNUS * giro * v.x;
    v.x += ax * h; v.y += (-9.81 - ARRASTO * s * v.y) * h; v.z += az * h; p.addScaledVector(v, h);
    if (p.y < R) { p.y = R; if (v.y < 0) v.y *= -.45; v.x *= .985; v.z *= .985; }
  }
  /** Acha a velocidade de saída que leva a bola ao ponto mirado; depois do pé, só a física manda. */
  private lancar(x: number, y: number, curva: number, rapidez: number) {
    const inicio = new THREE.Vector3(0, R, MARCA), mira = new THREE.Vector3(x, y, Z), v0 = new THREE.Vector3(), p = new THREE.Vector3(), v = new THREE.Vector3();
    const tempo = 11 / rapidez, giro = Math.max(-75, Math.min(75, (8 * curva) / (tempo * tempo) / (MAGNUS * rapidez)));
    let chega = 0;
    for (let n = 0; n < 9; n++) {
      v0.subVectors(mira, inicio).setLength(rapidez); p.copy(inicio); v.copy(v0); chega = 0;
      while (p.z > Z && chega < 3) { this.integrar(p, v, giro, 1 / 240); chega += 1 / 240; }
      if (n < 8) { mira.x += x - p.x; mira.y += y - p.y; }
    }
    return { v0, giro, dur: chega, x: p.x, y: p.y };
  }

  chutar(c: Chute) {
    if (this.fase !== 'parado') return;
    // Cone de dispersão: depende do tempo do toque e cresce com a potência
    const forca = Math.max(0, Math.min(1, (c.kmh - 58) / 70)), raio = DISPERSAO[c.q] * (.7 + .3 * forca) * Math.sqrt(Math.random()), ang = Math.random() * Math.PI * 2;
    const tiro = this.lancar(c.x + Math.cos(ang) * raio, Math.max(R, c.y + Math.sin(ang) * raio), c.curva, c.kmh / 3.6);
    this.chute = { ...c, x: tiro.x, y: tiro.y }; this.vel.copy(tiro.v0); this.giro = tiro.giro; this.dur = tiro.dur; this.fase = 'voo'; this.t = 0;
    const { x, y } = tiro;
    this.rastro.forEach((q) => (q.material as THREE.MeshBasicMaterial).color.setHex(c.q === 'verde' ? 0x00f0ff : 0xf5c400));
    // Goleiro paredão: chute fraco, no meio ou fora do verde é defendido 8 em cada 10
    const noGol = Math.abs(x) < MEIA - R && y < ALT - R, angulo = Math.abs(x) > 3.2 && y > 2, ruim = c.q !== 'verde' || c.kmh < 80 || Math.abs(x) < 1.8;
    this.defende = noGol && Math.random() < (ruim ? .8 : angulo ? .12 : .22 + this.nivel * .06);
    this.dificil = this.defende ? !ruim || Math.abs(x) > 3 || c.kmh >= 90 : noGol && angulo;
    // Vai na bola se for defender; se não, chega curto ou cai para o outro lado
    const fora = !noGol && (Math.abs(x) > MEIA + .5 || y > ALT + .4), curto = Math.abs(x) > 2 ? x - Math.sign(x) * 1.8 : -Math.sign(x || 1) * 2.4;
    this.pulo = { x: this.defende ? x : curto, y: this.defende ? y : .5 + Math.random() * 1.6, espera: Math.max(.03, .1 - this.nivel * .015), olha: fora && Math.random() < .8 };
  }

  private estufar(x: number, y: number) { this.batida = { x, y, t: 0 }; this.aoSom('rede'); }
  private terminar(f: Fim) { if (this.fim) return; this.fim = f; if (f === 'gol') this.fogoT = 0; this.aoFim(f); }

  /** Chegada na linha do gol: trave, goleiro, rede ou fora. A velocidade já é a da física. */
  private chegar() {
    const b = this.bola.position; this.fase = 'solto'; this.t = 0;
    const gk = this.gk.raiz.position;
    const poste = Math.abs(Math.abs(b.x) - MEIA) < R + .13 && b.y < ALT + R, travessao = Math.abs(b.y - ALT) < R + .13 && Math.abs(b.x) < MEIA + R;
    if (poste || travessao) {
      const n = new THREE.Vector3(poste ? b.x - Math.sign(b.x) * MEIA : 0, poste ? 0 : b.y - ALT, .16).normalize();
      this.vel.addScaledVector(n, -1.65 * this.vel.dot(n)).multiplyScalar(.62); b.addScaledVector(n, .1); this.jaBateu = true; this.tremor = .14; this.aoSom('trave'); return;
    }
    if (this.defende) {
      this.tremor = .09; this.vel.set((b.x - gk.x) * 3 + (Math.random() - .5) * 3, 2 + Math.random() * 3, Math.abs(this.vel.z) * .35); this.aoSom('luva'); this.terminar('defesa'); }
  }

  quadro(t: number, real: number) {
    const b = this.bola.position, k = this.gk;
    // Câmera lenta (0,35x por 0,8 s) na defesa difícil ou na bola no ângulo
    if (this.fase === 'voo' && this.dificil && !this.jaLenta && this.t / this.dur > .68) { this.jaLenta = true; this.lenta = .8; }
    const dt = this.lenta > 0 ? real * .35 : real; this.lenta -= real;
    if (this.fase === 'voo') {
      for (let i = 0; i < 6 && this.fase === 'voo'; i++) {
        const h = dt / 6; this.t += h; this.integrar(b, this.vel, this.giro, h);
        if (b.z <= Z) this.chegar();
      }
      this.bola.rotation.x -= dt * 14; this.bola.rotation.y += dt * this.giro;
    } else if (this.fase === 'solto') {
      this.t += dt;
      for (let i = 0; i < 4; i++) {
        const zAntes = b.z; this.integrar(b, this.vel, 0, dt / 4);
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

    // Goleiro em 3 fases: posição base; passo de impulsão e salto diagonal; queda amortecida no gramado
    const voando = this.fase !== 'parado', p = this.pulo, g = this.tempos;
    const lado = Math.sign(p.x) || 1, longe = Math.min(1, Math.abs(p.x) / 2.6), baixo = p.y < 1;
    if (voando && !p.olha) {
      g.relogio += dt;
      const salto = Math.max(.16, Math.min(.32, this.dur - p.espera - PASSO));
      g.passo = Math.max(0, Math.min(1, (g.relogio - p.espera) / PASSO));
      g.vai = Math.max(0, Math.min(1, (g.relogio - p.espera - PASSO) / salto));
      // Só cai depois que a bola já passou ou bateu nele
      if (g.vai >= 1 && this.fase === 'solto') g.queda = Math.min(1, g.queda + dt / .5);
    }
    const v = 1 - Math.pow(1 - g.vai, 2.2), q = g.queda, cai = q * q * (3 - 2 * q), passo = Math.sin(g.passo * Math.PI / 2);
    const rot = v * longe * (baixo ? 1.45 : p.y > 2 ? .85 : 1.15), rotFim = rot + (1.52 * longe - rot) * cai;
    const ginga = voando ? this.gkX : Math.sin(t * 2.6) * .35 + this.mira * .45;
    this.gkX += (ginga - this.gkX) * Math.min(1, dt * 5);
    const apoio = this.gkX + lado * .4 * passo * longe;
    k.raiz.position.set(
      apoio * (1 - v) + (p.x - lado * 2 * Math.sin(rot)) * v + lado * .35 * longe * cai,
      v * Math.max(0, p.y - 2.3 * Math.cos(rot)) * longe * (1 - q * q), Z + .35);
    k.raiz.rotation.set(0, 0, -lado * rotFim);
    const dobra = (1 - v) * (.6 + Math.sin(t * 5.2) * .04 * (voando ? 0 : 1) + Math.sin(g.passo * Math.PI) * .3) + Math.sin(q * Math.PI) * .7;
    k.posar({ t, v, longe, lado, baixo, altura: p.y, dobra, passo: Math.sin(g.passo * Math.PI) * (1 - v), queda: cai });
    if (this.defende) {
      // Garante a luva na bola no instante da defesa; o ajuste some conforme ele cai
      if (this.fase === 'voo') { const u = Math.max(0, Math.min(1, (this.t / this.dur - .45) / .55)); this.ajuste.set(this.chute.x, this.chute.y, Z + .1).sub(k.maos(new THREE.Vector3())).multiplyScalar(u * u * (3 - 2 * u)); }
      k.raiz.position.addScaledVector(this.ajuste, 1 - cai);
    }
    // Nada atravessa o gramado
    const baixou = k.maisBaixo(); if (baixou < 0) k.raiz.position.y -= baixou;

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
    const f = this.tremor; this.tremor *= Math.exp(-real * 7);
    this.arena.camera({ pos: [Math.sin(t * .9) * .04 + Math.sin(t * 71) * f, (retrato ? 2.7 : 2.1) + Math.sin(t * 1.7) * .025 + Math.sin(t * 93) * f * .7, MARCA + (retrato ? 8.2 : 6.4)], olha: [0, retrato ? .7 : 1.1, Z] });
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
