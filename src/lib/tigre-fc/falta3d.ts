// Faltas no Jorjão: 5 posições, spray, barreira a 9,15 m que salta, colisão no corpo, goleiro no canto aberto e replay.
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import type { Arena3D } from './arena3d';
import { carregarGoleiro, type Goleiro } from './goleiro3d';
import { Penalti, Z, MEIA, ALT, R, alcance, type Chute, type Fim } from './penalti3d';

/** [distância do gol, deslocamento lateral] em metros. */
const POSICOES: [number, number][] = [[19, 0], [21, -7], [22, 8], [24, -3], [26, 5]];
const DIST = 9.15, ESCALA = .9, CAMISA = { camisa: 0xf1f3f5, calcao: 0xb3121d, meia: 0xf1f3f5, luva: 0xb57a55 };
type Jogador = { g: Goleiro; x: number; z: number; atraso: number; altura: number; y: number };
type Quadro = { t: number; batida: { x: number; y: number; t: number }; dados: Float32Array };

export class Falta extends Penalti {
  private jogadores: Jogador[] = []; private n = 5; private lateral = new THREE.Vector3(1, 0, 0); private relogio = 0; private desviou = false;
  private marcas = new THREE.Group(); private guia: Line2; private fita: Quadro[] = []; private nos: THREE.Object3D[] = [];
  private rep: { t: number; fim: () => void } | null = null;

  static async criar(arena: Arena3D) {
    const [gk, ...muro] = await Promise.all([carregarGoleiro(), ...Array.from({ length: 5 }, () => carregarGoleiro(CAMISA))]);
    const p = new Falta(arena, gk, muro); p.lugarDoBatedor = { atras: .25, lado: .9 }; await p.chamarBatedor(); return p;
  }
  private constructor(arena: Arena3D, gk: Goleiro, muro: Goleiro[]) {
    super(arena, gk);
    this.jogadores = muro.map((g) => { g.raiz.scale.setScalar(ESCALA); arena.cena.add(g.raiz); return { g, x: 0, z: 0, atraso: 0, altura: 0, y: 0 }; });
    Object.assign(this.sol.shadow.camera, { left: -16, right: 16, top: 24, bottom: -24, far: 60 }); this.sol.shadow.camera.updateProjectionMatrix();
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(34, 14), new THREE.ShadowMaterial({ opacity: .42 })); chao.rotation.x = -Math.PI / 2; chao.position.set(0, .04, Z + 23); chao.receiveShadow = true;
    this.guia = new Line2(new LineGeometry(), new LineMaterial({ color: 0x7fe7ff, linewidth: 4, dashed: true, dashSize: .45, gapSize: .28, transparent: true, opacity: .95, depthWrite: false }));
    this.guia.frustumCulled = false; this.guia.visible = false;
    arena.cena.add(chao, this.marcas, this.guia);
    for (const o of [this.bola, gk.raiz, ...muro.map((g) => g.raiz)]) o.traverse((q) => this.nos.push(q));
    this.repor();
  }

  repor() {
    if (!this.jogadores?.length) return super.repor(); // ainda montando
    const [dist, x] = POSICOES[this.indice % 5];
    this.origem.set(x, R, Z + dist);
    // Barreira cobre o primeiro pau; goleiro no canto aberto
    const lado = Math.sign(x) || (Math.random() < .5 ? -1 : 1);
    this.posto = -lado * 1.6; this.n = dist <= 22 ? 5 : 4; this.relogio = 0; this.desviou = false; this.rep = null; this.fita = [];
    super.repor();
    const u = new THREE.Vector3(lado * (MEIA - .5) - x, 0, -dist).normalize(), centro = this.origem.clone().addScaledVector(u, DIST);
    this.lateral.set(-u.z, 0, u.x); if (this.lateral.x * lado > 0) this.lateral.negate();
    this.jogadores.forEach((j, i) => {
      const p = centro.clone().addScaledVector(this.lateral, (i - 1) * .56);
      j.x = p.x; j.z = p.z; j.y = 0; j.atraso = .12 + (Math.random() - .5) * .12; j.altura = .45 + Math.random() * .17;
      j.g.raiz.visible = i < this.n; j.g.raiz.position.set(p.x, 0, p.z); j.g.raiz.rotation.set(0, Math.atan2(x - p.x, this.origem.z - p.z), 0);
      j.g.barreira(0);
    });
    // Spray: meia-lua atrás da bola e a linha na frente da barreira
    this.marcas.children.forEach((m) => (m as THREE.Mesh).geometry.dispose()); this.marcas.clear();
    const branco = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85 });
    const arco = new THREE.Mesh(new THREE.RingGeometry(.34, .4, 32), branco); arco.rotation.x = -Math.PI / 2; arco.position.set(x, .045, this.origem.z);
    const linha = new THREE.Mesh(new THREE.PlaneGeometry(this.n * .56 + .5, .09), branco), m = centro.clone().addScaledVector(this.lateral, ((this.n - 1) / 2 - 1) * .56).addScaledVector(u, -.35);
    linha.rotation.set(-Math.PI / 2, 0, Math.atan2(-this.lateral.z, this.lateral.x)); linha.position.set(m.x, .045, m.z);
    this.marcas.add(arco, linha);
  }

  protected decidir(c: Chute, x: number, y: number) {
    const noGol = Math.abs(x) < MEIA - R && y < ALT - R && y > 0, d = Math.hypot(x - this.posto, y - 1.1);
    // 250 ms de reação e mais o tempo em que a barreira esconde a bola
    const alc = alcance(this.dur - Math.max(.3, .43 - this.nivel * .03));
    this.defende = noGol && d <= alc;
    this.dificil = this.defende && (d > alc * .7 || c.kmh >= 100);
    // 180 ms sem ver a bola atrás da barreira; depois vai nela (ou chega curto)
    const fora = !noGol && (Math.abs(x) > MEIA + .5 || y > ALT + .4), dele = x - this.posto;
    this.pulo = { x: this.defende ? x : x - (Math.sign(dele) || 1) * 1.7, y: this.defende ? y : .5 + Math.random() * 1.6, espera: Math.max(.18, this.dur - .5), olha: fora };
  }

  /** Cabeça, ombros, tronco e pernas de cada um, como cápsulas; a bola desvia pela normal do contato. */
  protected colidir() {
    const b = this.bola.position, a = new THREE.Vector3(), z = new THREE.Vector3(), perto = new THREE.Vector3(), linha = new THREE.Line3();
    for (let i = 0; i < this.n; i++) {
      const j = this.jogadores[i]; if (Math.abs(b.x - j.x) > 1 || Math.abs(b.z - j.z) > 1) continue;
      const y = j.y, l = this.lateral;
      for (const [y0, y1, meio, raio] of [[1.7, 1.7, 0, .13], [1.47, 1.47, .25, .1], [.92, 1.42, 0, .19], [.12, .9, 0, .15]]) {
        a.set(j.x - l.x * meio, y0 + y, j.z - l.z * meio); z.set(j.x + l.x * meio, y1 + y, j.z + l.z * meio);
        if (a.equals(z)) perto.copy(a); else linha.set(a, z).closestPointToPoint(b, true, perto);
        const d = perto.distanceTo(b); if (d >= raio + R) continue;
        const n = b.clone().sub(perto).normalize(), vn = this.vel.dot(n); b.addScaledVector(n, raio + R - d);
        if (vn >= 0) continue;
        this.vel.addScaledVector(n, -1.55 * vn).multiplyScalar(.72); this.giro.multiplyScalar(.3);
        if (!this.desviou) { this.desviou = true; this.defende = false; this.tremor = .06; this.aoSom('luva'); }
        return;
      }
    }
  }
  /** Depois do desvio não há defesa combinada: vale onde o goleiro está. */
  protected pega() { return this.desviou ? Math.abs(this.bola.position.x - this.gk.raiz.position.x) < 1.2 && this.bola.position.y < 2.3 && Math.random() < .6 : this.defende; }
  protected semGol(): Fim { return this.desviou && this.bola.position.z > Z + 2 ? 'barreira' : super.semGol(); }

  /** Linha tracejada com o arco inicial do chute (primeiros 45% da trajetória). */
  previa(c: Omit<Chute, 'q'> | null) {
    this.guia.visible = !!c && this.fase === 'parado'; if (!c || this.fase !== 'parado') return;
    const tiro = this.lancar(c.x, c.y, c.curva, c.top ?? 0, c.kmh / 3.6), p = this.origem.clone(), v = tiro.v0.clone(), passo = (tiro.dur * .45) / 40 / 4;
    const pos = p.toArray() as number[];
    for (let i = 0; i < 40; i++) { for (let k = 0; k < 4; k++) this.integrar(p, v, tiro.giro, passo); pos.push(p.x, p.y, p.z); }
    this.guia.geometry.dispose(); this.guia.geometry = new LineGeometry().setPositions(pos); this.guia.computeLineDistances();
  }

  replay(fim: () => void) { if (this.fita.length < 2) return fim(); this.rep = { t: this.fita[0].t, fim }; this.fogoT = 99; }

  quadro(t: number, real: number) {
    if (this.rep) return this.reproduzir(real);
    super.quadro(t, real);
    if (this.fase === 'parado') { this.relogio = 0; return; }
    this.relogio += this.dtJogo;
    for (let i = 0; i < this.n; i++) {
      const j = this.jogadores[i], dura = 2 * Math.sqrt((2 * j.altura) / 9.81), s = Math.max(0, Math.min(1, (this.relogio - j.atraso) / dura));
      j.y = 4 * j.altura * s * (1 - s); j.g.raiz.position.y = j.y; j.g.barreira(j.y / j.altura);
    }
    // Grava do chute até pouco depois do gol
    if (this.relogio < this.dur + .7) {
      const dados = new Float32Array(this.nos.length * 7);
      this.nos.forEach((o, i) => { o.position.toArray(dados, i * 7); o.quaternion.toArray(dados, i * 7 + 3); });
      this.fita.push({ t: this.relogio, batida: { ...this.batida }, dados });
    }
  }
  private reproduzir(real: number) {
    const r = this.rep!; r.t += real * .35;
    const q = this.fita.find((f) => f.t >= r.t) ?? this.fita[this.fita.length - 1];
    this.nos.forEach((o, i) => { o.position.fromArray(q.dados, i * 7); o.quaternion.fromArray(q.dados, i * 7 + 3); });
    Object.assign(this.batida, q.batida); this.moverRede();
    this.rastro.forEach((m) => (m.visible = false));
    // Câmera lateral acompanhando a bola
    const b = this.bola.position, lado = this.posto > 0 ? -1 : 1;
    this.arena.camera({ pos: [b.x + lado * 7, 2.4, Math.max(Z + 3, b.z + 4)], olha: [b.x, Math.max(1, b.y * .7), Math.max(Z, b.z - 2)] });
    if (r.t > this.fita[this.fita.length - 1].t) { this.rep = null; r.fim(); }
  }
  protected enquadrar(t: number, real: number) {
    // Câmera baixa, rente à grama, atrás da bola: barreira no meio e gol ao fundo
    const retrato = this.arena.cam.aspect < 1, o = this.origem, ux = o.x, uz = o.z - Z, m = Math.hypot(ux, uz), recuo = 4.2;
    const f = this.tremor; this.tremor *= Math.exp(-real * 7);
    this.arena.camera({ pos: [o.x + (ux / m) * recuo + Math.sin(t * 71) * f, (retrato ? 1.5 : 1.4) + Math.sin(t * 93) * f * .7, o.z + (uz / m) * recuo], olha: [o.x * .15, .2, Z] });
  }
}
