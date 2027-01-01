// Pênalti no Jorjão: gol, rede, bola e goleiro somados à Arena3D (mesmo gramado, arquibancada e refletores).
// Física própria e leve: curva de Magnus no voo, rebote em trave e luva, rede que estufa no ponto da batida.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { Arena3D } from './arena3d';
import { carregarGoleiro, type Goleiro, type Passada } from './goleiro3d';
import { BONANI } from '@/data/bonani';

// Bola oficial: massa 0,43 kg, raio 0,11 m, ar a 1,2 kg/m³ → K = ρ·A/(2m)
const K = .053, RAIO_REAL = .11, CL_MAX = .33;
/** Crise do arrasto: Cd cai de 0,47 (lenta) para 0,22 (acima de ~20 m/s). */
const cd = (v: number) => .22 + .25 / (1 + Math.exp((v - 14) / 1.8));
/** Até onde o goleiro chega com `t` segundos de movimento: envergadura + arrancada de 14 m/s² até 5,5 m/s. */
export const alcance = (t: number) => { const u = Math.max(0, t), ta = .39; return 1.1 + (u < ta ? 7 * u * u : 7 * ta * ta + 5.5 * (u - ta)); };
const PASSO = .09, DISPERSAO: Record<'verde' | 'amarelo' | 'vermelho', number> = { verde: .18, amarelo: .55, vermelho: 1.3 };
export const Z = -52.5, MEIA = 4.6, ALT = 3, R = .22;
const FUNDO = 2.6, MARCA = Z + 11;
/** Instantes da cobrança, em segundos: fim da corrida, fim da armada, toque na bola e fim do movimento. */
const T_APOIO = .66, T_ARMADA = .8, T_IMPACTO = .9, T_FIM = 1.35;
const PARADO: Passada = { quadrilD: -6, joelhoD: 8, quadrilE: 8, joelhoE: 10, tronco: 6, bracoE: 12, bracoD: 12 };
// Quadros-chave da batida (pé direito): apoio, armada (joelho a 105°), impacto e continuação
const CHAVES: [number, Passada][] = [
  [T_APOIO, { quadrilD: -15, joelhoD: 70, quadrilE: 28, joelhoE: 20, tronco: 8, bracoE: 45, bracoD: 25 }],
  [T_ARMADA, { quadrilD: -28, joelhoD: 105, quadrilE: 18, joelhoE: 30, tronco: 10, bracoE: 75, bracoD: 35 }],
  [T_IMPACTO, { quadrilD: 22, joelhoD: 30, quadrilE: 4, joelhoE: 28, tronco: 12, bracoE: 65, bracoD: 30 }],
  [1.1, { quadrilD: 70, joelhoD: 22, quadrilE: -6, joelhoE: 12, tronco: 2, bracoE: 40, bracoD: 45 }],
  [T_FIM, { quadrilD: 25, joelhoD: 25, quadrilE: 2, joelhoE: 10, tronco: 6, bracoE: 20, bracoD: 20 }],
];
const suave = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
const misturar = (a: Passada, b: Passada, k: number) => Object.fromEntries((Object.keys(a) as (keyof Passada)[]).map((n) => [n, a[n] + (b[n] - a[n]) * k])) as Passada;
const TIGRE = { camisa: 0xffd21f, calcao: 0x0c0e12, meia: 0x0c0e12, luva: 0xb57a55 };
export type Qualidade = 'verde' | 'amarelo' | 'vermelho';
export type Chute = { x: number; y: number; curva: number; kmh: number; q: Qualidade; top?: number };
export type Fim = 'gol' | 'defesa' | 'trave' | 'fora' | 'barreira';
export type Som = 'chute' | 'trave' | 'luva' | 'rede';

function texturaBola() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d')!;
  g.fillStyle = '#fafafa'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#14161a';
  for (let l = 0; l < 3; l++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(i * 43 + (l % 2) * 21, 22 + l * 42, 10, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const SEM_GIRO = new THREE.Vector3();

export class Penalti {
  protected bola: THREE.Mesh; protected rastro: THREE.Mesh[] = []; private rede: THREE.LineSegments; private base: Float32Array; protected gkX = 0;
  private fogos: THREE.Points; protected vel = new THREE.Vector3(); protected fase: 'parado' | 'voo' | 'solto' = 'parado';
  protected chute!: Chute; protected t = 0; protected dur = .6; protected pulo = { x: 0, y: 1, espera: .1, olha: false }; protected tempos = { relogio: 0, passo: 0, vai: 0, queda: 0 }; protected giro = new THREE.Vector3();
  protected batida = { x: 0, y: 1, t: 99 }; protected fim: Fim | null = null; private jaBateu = false; protected fogoT = 99;
  protected defende = false; protected dificil = false; private lenta = 0; private jaLenta = false; protected tremor = 0;
  private ajuste = new THREE.Vector3(); private composer: EffectComposer | null = null; private tela = '';
  /** Onde a bola é batida e onde o goleiro se posta. */
  protected origem = new THREE.Vector3(0, R, Z + 11); protected posto = 0;
  protected sol!: THREE.DirectionalLight; protected dtJogo = 0;
  /** -1 a 1: lado que o batedor está mirando há tempo (o goleiro dá um passo). */
  mira = 0; nivel = 0;
  private placa!: THREE.Mesh; private placaT = 99;
  aoFim: (f: Fim) => void = () => {}; aoSom: (s: Som) => void = () => {};

  static async criar(arena: Arena3D) { const p = new Penalti(arena, await carregarGoleiro()); await p.chamarBatedor(); return p; }

  /** O batedor é o próprio jogador, com o nome dele nas costas. */
  private batedor: Goleiro | null = null; private camisa: { c: HTMLCanvasElement; t: THREE.CanvasTexture } | null = null;
  private cobranca: { c: Chute; t: number; bateu: boolean } | null = null; private saida = new THREE.Vector3();
  /** Distância atrás e ao lado da bola, em metros. */
  protected lugarDoBatedor = { atras: 2.6, lado: 1.4 };
  protected async chamarBatedor() {
    const b = await carregarGoleiro(TIGRE), c = document.createElement('canvas'); c.width = 512; c.height = 384;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.camisa = { c, t };
    const nome = new THREE.Mesh(new THREE.PlaneGeometry(.62, .46), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    nome.position.set(0, 1.45, -.29); nome.rotation.y = Math.PI; b.nasCostas(nome);
    b.raiz.scale.setScalar(.92); this.arena.cena.add(b.raiz); this.batedor = b; this.nomear('VOCÊ'); this.posicionarBatedor();
  }
  nomear(nome: string) {
    if (!this.camisa) return;
    const g = this.camisa.c.getContext('2d')!, n = nome.trim().toUpperCase().slice(0, 12) || 'VOCÊ';
    g.clearRect(0, 0, 512, 384); g.fillStyle = '#0a0a0a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 130px Inter, Arial'; g.fillText(n, 256, 80, 500); g.font = '900 250px Inter, Arial'; g.fillText('10', 256, 255);
    this.camisa.t.needsUpdate = true;
  }
  private posicionarBatedor() {
    const b = this.batedor; if (!b) return;
    const o = this.origem, dx = o.x, dz = o.z - Z, m = Math.hypot(dx, dz), ux = dx / m, uz = dz / m, { atras, lado } = this.lugarDoBatedor;
    b.raiz.position.set(o.x + ux * atras - uz * lado, 0, o.z + uz * atras + ux * lado); this.saida.copy(b.raiz.position);
    b.raiz.rotation.set(0, Math.atan2(-b.raiz.position.x, Z - b.raiz.position.z), 0);
    this.cobranca = null; b.cobrar(PARADO); this.assentar(b);
  }
  /** Encosta o pé de apoio no gramado. */
  private assentar(b: Goleiro) { b.raiz.position.y = 0; b.raiz.position.y = -b.maisBaixo(); }
  /** Corrida, apoio ao lado da bola, armada, impacto e continuação; a bola só sai no toque do pé. */
  private animarBatedor(dt: number) {
    const b = this.batedor, k = this.cobranca; if (!b || !k) return;
    k.t += dt;
    const o = this.origem, f = new THREE.Vector3(-o.x, 0, Z - o.z).normalize(), esquerda = new THREE.Vector3(f.z, 0, -f.x);
    const apoio = new THREE.Vector3(o.x, 0, o.z).addScaledVector(f, -.15).addScaledVector(esquerda, .27);
    const u = Math.min(1, k.t / T_APOIO), vindo = apoio.clone().sub(this.saida);
    let pose: Passada;
    if (k.t < T_APOIO) {
      // Três passadas acelerando: quadril de -25° a 45°, joelho até 95° na perna que vem à frente
      b.raiz.position.lerpVectors(this.saida, apoio, u * u * .4 + u * .6);
      const fase = u * Math.PI * 3, s = Math.sin(fase), c = Math.cos(fase);
      const corrida: Passada = { quadrilD: 10 + 35 * s, joelhoD: 20 + 75 * Math.max(0, c), quadrilE: 10 - 35 * s, joelhoE: 20 + 75 * Math.max(0, -c), tronco: 12, bracoE: 18, bracoD: 18 };
      pose = misturar(misturar(PARADO, corrida, suave(u * 5)), CHAVES[0][1], suave((u - .75) * 4));
    } else {
      b.raiz.position.copy(apoio).addScaledVector(f, suave((k.t - T_IMPACTO) / (T_FIM - T_IMPACTO)) * .5);
      const i = CHAVES.findIndex(([t]) => t >= k.t), [t1, p1] = CHAVES[i < 0 ? CHAVES.length - 1 : i], [t0, p0] = CHAVES[Math.max(0, (i < 0 ? CHAVES.length : i) - 1)];
      pose = t1 > t0 ? misturar(p0, p1, Math.max(0, Math.min(1, (k.t - t0) / (t1 - t0)))) : p1;
    }
    const rumo = k.t < T_APOIO ? Math.atan2(vindo.x, vindo.z) : Math.atan2(f.x, f.z);
    b.raiz.rotation.y += Math.atan2(Math.sin(rumo - b.raiz.rotation.y), Math.cos(rumo - b.raiz.rotation.y)) * Math.min(1, dt * 12);
    b.cobrar(pose); this.assentar(b);
    if (!k.bateu && k.t >= T_IMPACTO) { k.bateu = true; this.aoSom('chute'); this.disparar(k.c); }
    if (k.t >= T_FIM) this.cobranca = null;
  }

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

  protected constructor(protected arena: Arena3D, protected gk: Goleiro) {
    this.cinema();
    const cena = arena.cena;
    cena.children.filter((o) => (o as THREE.LineSegments).isLineSegments).forEach((o) => cena.remove(o));
    cena.add(new THREE.HemisphereLight(0xdfeaff, 0x1d3a1d, 1.5));
    const sol = new THREE.DirectionalLight(0xfff2d8, 2.2); sol.position.set(7, 14, Z + 16); sol.target.position.set(0, 0, Z + 4); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 4; sol.shadow.bias = -.0004; Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 }); cena.add(sol, sol.target); this.sol = sol;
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
    this.erguerPlaca();
    this.gk.raiz.position.set(0, 0, Z + .35); cena.add(this.gk.raiz);
    this.bola = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 20), new THREE.MeshLambertMaterial({ map: texturaBola(), emissive: 0x333333 })); this.bola.castShadow = true; cena.add(this.bola);
    for (let i = 0; i < 16; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(R * (1 - i / 18), 8, 6), new THREE.MeshBasicMaterial({ color: 0xf5c400, transparent: true, opacity: .4 * (1 - i / 16), blending: THREE.AdditiveBlending, depthWrite: false })); q.visible = false; this.rastro.push(q); cena.add(q); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(360 * 3), 3));
    this.fogos = new THREE.Points(fg, new THREE.PointsMaterial({ color: 0xffd21f, size: .22, transparent: true })); this.fogos.visible = false; this.fogos.frustumCulled = false; cena.add(this.fogos);
    this.repor();
  }

  /** Placa alta da Bonani acima do travessão, onde rede e goleiro não cobrem. Duas faixas no desenho: normal e destaque. */
  private erguerPlaca() {
    const c = document.createElement('canvas'); c.width = 1536; c.height = 384; const x = c.getContext('2d')!, t = new THREE.CanvasTexture(c);
    const pintar = (logo?: HTMLImageElement) => {
      [['#c8140c', '#ffe14a'], ['#ffe14a', '#c8140c']].forEach(([f, cor], i) => {
        const y = i * 192; x.fillStyle = f; x.fillRect(0, y, 1536, 192); x.strokeStyle = cor; x.lineWidth = 10; x.strokeRect(5, y + 5, 1526, 182);
        if (logo) { x.fillStyle = '#fff'; x.beginPath(); x.arc(104, y + 96, 78, 0, 7); x.fill(); const k = 140 / Math.max(logo.width, logo.height); x.drawImage(logo, 104 - logo.width * k / 2, y + 96 - logo.height * k / 2, logo.width * k, logo.height * k); }
        x.fillStyle = cor; x.font = 'italic 900 104px Inter, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BONANI PIZZAS & ESFIHAS', logo ? 850 : 768, y + 100, logo ? 1290 : 1440);
      });
      t.needsUpdate = true;
    };
    pintar(); const img = new Image(); img.onload = () => pintar(img); img.src = BONANI.logo;
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.y = .5; t.offset.y = .5;
    this.placa = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.5), new THREE.MeshBasicMaterial({ map: t, fog: false })); this.placa.position.set(0, ALT + 1.4, Z - 4.7);
    const pe = new THREE.MeshBasicMaterial({ color: 0x15161b });
    for (const px of [-5, 5]) { const q = new THREE.Mesh(new THREE.BoxGeometry(.18, ALT + .7, .18), pe); q.position.set(px, (ALT + .7) / 2, Z - 4.8); this.arena.cena.add(q); }
    this.arena.cena.add(this.placa);
  }
  /** Depois do lance a placa troca de cor por 2,4 s, devagar (menos de duas trocas por segundo). */
  private acenderPlaca(dt: number) {
    this.placaT += dt; const viva = this.placaT < 2.4 && !this.parado;
    (this.placa.material as THREE.MeshBasicMaterial).map!.offset.y = viva && Math.floor(this.placaT / .6) % 2 === 0 ? 0 : .5;
  }
  private parado = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** A placa inteira está no quadro e as letras têm tamanho de leitura? `altura` = altura do jogo na tela, em px. */
  placaLegivel(altura: number) {
    const p = this.placa.position, v = new THREE.Vector3(); let alto = -2, baixo = 2;
    for (const [dx, dy] of [[-6, -.75], [6, -.75], [-6, .75], [6, .75]]) {
      v.set(p.x + dx, p.y + dy, p.z).project(this.arena.cam);
      if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) return false;
      alto = Math.max(alto, v.y); baixo = Math.min(baixo, v.y);
    }
    return ((alto - baixo) / 2) * altura >= 22;
  }

  repor() { this.fase = 'parado'; this.fim = null; this.t = 0; this.mira = 0; this.jaBateu = false; this.defende = this.dificil = this.jaLenta = false; this.tempos = { relogio: 0, passo: 0, vai: 0, queda: 0 }; this.lenta = 0; this.ajuste.set(0, 0, 0); this.bola.position.copy(this.origem); this.rastro.forEach((q) => (q.visible = false)); this.gkX = this.posto; this.posicionarBatedor(); }

  /** Um passo da bola: gravidade 9,81, arrasto ½ρCdAv², sustentação de Magnus ½ρClAv² (Cl cresce com ωr/v) e quique. */
  protected integrar(p: THREE.Vector3, v: THREE.Vector3, w: THREE.Vector3, h: number) {
    const s = v.length(), arrasto = K * cd(s) * s, m = new THREE.Vector3().crossVectors(w, v), giro = w.length();
    if (giro > 0 && s > 0) m.multiplyScalar(K * Math.min(CL_MAX, 1.1 * giro * RAIO_REAL / s) * s / giro); else m.set(0, 0, 0);
    v.x += (m.x - arrasto * v.x) * h; v.y += (m.y - 9.81 - arrasto * v.y) * h; v.z += (m.z - arrasto * v.z) * h; p.addScaledVector(v, h);
    if (p.y < R) { p.y = R; if (v.y < 0) v.y *= -.6; v.x *= .985; v.z *= .985; }
  }
  /** Acha a velocidade de saída que leva a bola ao ponto mirado; depois do pé, só a física manda. */
  protected lancar(x: number, y: number, curva: number, top: number, rapidez: number) {
    const inicio = this.origem, mira = new THREE.Vector3(x, y, Z), v0 = new THREE.Vector3(), p = new THREE.Vector3(), v = new THREE.Vector3(), w = new THREE.Vector3();
    const tempo = Math.hypot(x - inicio.x, Z - inicio.z) / rapidez;
    // Rotação vertical curva para o lado; horizontal, atravessada ao chute, é o topspin (folha seca)
    w.set(x - inicio.x, 0, Z - inicio.z).normalize(); w.crossVectors(new THREE.Vector3(0, 1, 0), w).multiplyScalar(top * 60);
    // ω necessário para o desvio pedido: a = 8·curva/t², Cl = a/(K·v²), ω = (Cl/1,1)·v/r
    w.y = Math.max(-75, Math.min(75, (8 * curva) / (tempo * tempo) / (K * rapidez * 1.1 * RAIO_REAL)));
    let chega = 0;
    for (let n = 0; n < 9; n++) {
      v0.subVectors(mira, inicio).setLength(rapidez); p.copy(inicio); v.copy(v0); chega = 0;
      while (p.z > Z && chega < 3) { this.integrar(p, v, w, 1 / 240); chega += 1 / 240; }
      if (n < 8) { mira.x += x - p.x; mira.y = Math.min(inicio.y + Math.hypot(x - inicio.x, Z - inicio.z) * .5, mira.y + y - p.y); }
    }
    return { v0, giro: w, dur: chega, x: p.x, y: p.y };
  }

  /** Com batedor, o lance começa na corrida e a bola sai no impacto. */
  chutar(c: Chute) {
    if (this.fase !== 'parado' || this.cobranca) return;
    if (this.batedor) this.cobranca = { c, t: 0, bateu: false }; else this.disparar(c);
  }
  private disparar(c: Chute) {
    // Cone de dispersão: depende do tempo do toque, cresce com a potência e com a distância
    const forca = Math.max(0, Math.min(1, (c.kmh - 58) / 70)), longe = Math.sqrt(Math.hypot(this.origem.x, this.origem.z - Z) / 11);
    const raio = DISPERSAO[c.q] * (.7 + .3 * forca) * longe * Math.sqrt(Math.random()), ang = Math.random() * Math.PI * 2;
    const tiro = this.lancar(c.x + Math.cos(ang) * raio, Math.max(R, c.y + Math.sin(ang) * raio), c.curva, c.top ?? 0, c.kmh / 3.6);
    this.chute = { ...c, x: tiro.x, y: tiro.y }; this.vel.copy(tiro.v0); this.giro.copy(tiro.giro); this.dur = tiro.dur; this.fase = 'voo'; this.t = 0;
    this.rastro.forEach((q) => (q.material as THREE.MeshBasicMaterial).color.setHex(c.q === 'verde' ? 0x00f0ff : 0xf5c400));
    this.decidir(c, tiro.x, tiro.y);
  }

  /** Defesa por cinemática: o goleiro só pega o que alcança no tempo de voo da bola. */
  protected decidir(c: Chute, x: number, y: number) {
    const noGol = Math.abs(x) < MEIA - R && y < ALT - R, angulo = Math.abs(x) > 3.2 && y > 2, d = Math.hypot(x - this.posto, y - 1.1);
    // No pênalti ele precisa adivinhar o lado; mira parada no mesmo canto entrega o chute
    const leu = Math.random() < Math.min(.8, .45 + this.nivel * .06 + (this.mira && Math.sign(x) === this.mira ? .2 : 0));
    const alc = leu ? alcance(this.dur + .05) : 1.3;
    this.defende = noGol && d <= alc;
    this.dificil = this.defende ? d > alc * .7 || c.kmh >= 95 : noGol && angulo;
    // Vai na bola se for defender; se não, chega curto ou cai para o outro lado
    const fora = !noGol && (Math.abs(x) > MEIA + .5 || y > ALT + .4), curto = Math.abs(x) > 2 ? x - Math.sign(x) * 1.8 : -Math.sign(x || 1) * 2.4;
    this.pulo = { x: this.defende ? x : curto, y: this.defende ? y : .5 + Math.random() * 1.6, espera: Math.max(.03, .1 - this.nivel * .015), olha: fora && Math.random() < .8 };
  }

  /** Obstáculos entre a bola e o gol (nas faltas, a barreira). */
  protected colidir() {}
  protected pega() { return this.defende; }
  protected semGol(): Fim { return this.jaBateu ? 'trave' : 'fora'; }

  protected estufar(x: number, y: number) { this.batida = { x, y, t: 0 }; this.aoSom('rede'); }
  protected terminar(f: Fim) { if (this.fim) return; this.fim = f; this.placaT = 0; if (f === 'gol') this.fogoT = 0; this.aoFim(f); }

  /** Chegada na linha do gol: trave, goleiro, rede ou fora. A velocidade já é a da física. */
  private chegar() {
    const b = this.bola.position; this.fase = 'solto'; this.t = 0;
    const gk = this.gk.raiz.position;
    const poste = Math.abs(Math.abs(b.x) - MEIA) < R + .13 && b.y < ALT + R, travessao = Math.abs(b.y - ALT) < R + .13 && Math.abs(b.x) < MEIA + R;
    if (poste || travessao) {
      const n = new THREE.Vector3(poste ? b.x - Math.sign(b.x) * MEIA : 0, poste ? 0 : b.y - ALT, .16).normalize();
      this.vel.addScaledVector(n, -1.65 * this.vel.dot(n)).multiplyScalar(.62); b.addScaledVector(n, .1); this.jaBateu = true; this.tremor = .14; this.aoSom('trave'); return;
    }
    if (this.pega()) {
      this.tremor = .09; this.vel.set((b.x - gk.x) * 3 + (Math.random() - .5) * 3, 2 + Math.random() * 3, Math.abs(this.vel.z) * .35); this.aoSom('luva'); this.terminar('defesa'); }
  }

  quadro(t: number, real: number) {
    const b = this.bola.position, k = this.gk;
    // Câmera lenta (0,35x por 0,8 s) na defesa difícil ou na bola no ângulo
    if (this.fase === 'voo' && this.dificil && !this.jaLenta && this.t / this.dur > .68) { this.jaLenta = true; this.lenta = .8; }
    const dt = this.lenta > 0 ? real * .35 : real; this.lenta -= real; this.dtJogo = dt;
    if (this.fase === 'voo') {
      for (let i = 0; i < 6 && this.fase === 'voo'; i++) {
        const h = dt / 6; this.t += h; this.integrar(b, this.vel, this.giro, h); this.colidir();
        if (b.z <= Z) this.chegar();
        else if (this.t > 3.5 || this.vel.z > .5) { this.fase = 'solto'; this.t = 0; }
      }
      this.bola.rotation.x -= dt * 14; this.bola.rotation.y += dt * this.giro.y;
    } else if (this.fase === 'solto') {
      this.t += dt;
      for (let i = 0; i < 4; i++) {
        const zAntes = b.z; this.integrar(b, this.vel, SEM_GIRO, dt / 4); this.colidir();
        const noGol = Math.abs(b.x) < MEIA && b.y < ALT;
        if (zAntes >= Z - R && b.z < Z - R && noGol && !this.fim) this.terminar('gol');
        if (this.fim === 'gol') {
          if (b.z < Z - FUNDO + R) { b.z = Z - FUNDO + R; if (this.vel.z < -2) this.estufar(b.x, b.y); this.vel.multiplyScalar(.25); this.vel.z = Math.abs(this.vel.z) * .3; }
          if (Math.abs(b.x) > MEIA - R) { b.x = Math.sign(b.x) * (MEIA - R); this.vel.x *= -.2; }
        }
      }
      this.bola.rotation.x -= dt * this.vel.length() * 2;
      if (!this.fim && (this.t > 1 || (b.z < Z - 1.5 && !(Math.abs(b.x) < MEIA && b.y < ALT)))) this.terminar(this.semGol());
    }
    for (let i = this.rastro.length - 1; i >= 0; i--) { const q = this.rastro[i]; if (this.fase === 'voo') { q.position.copy(i ? this.rastro[i - 1].position : b); q.visible = true; } else q.visible = false; }

    // Goleiro em 3 fases: posição base; passo de impulsão e salto diagonal; queda amortecida no gramado
    const voando = this.fase !== 'parado', p = this.pulo, g = this.tempos;
    const lado = Math.sign(p.x - this.posto) || 1, longe = Math.min(1, Math.abs(p.x - this.posto) / 2.6), baixo = p.y < 1;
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
    const ginga = voando ? this.gkX : this.posto + Math.sin(t * 2.6) * .35 + this.mira * .45;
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

    this.batida.t += dt; this.moverRede(); this.animarBatedor(dt);
    // Fogos amarelos e pretos no gol
    this.soltarFogos(dt); this.acenderPlaca(real);
    this.enquadrar(t, real);
  }

  /** Rede estufa onde a bola bateu e balança até parar. */
  protected moverRede() {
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
  }
  private soltarFogos(dt: number) {
    if (this.fogoT < 1.6) {
      this.fogoT += dt; const f = this.fogos.geometry.attributes.position as THREE.BufferAttribute, r = this.fogoT * 4;
      for (let i = 0; i < f.count; i++) { const lado = i % 2 ? 1 : -1, a = i * 2.4, e = Math.acos(1 - 2 * ((i * .618) % 1)); f.setXYZ(i, lado * 5.6 + Math.sin(e) * Math.cos(a) * r, 4 + Math.cos(e) * r - this.fogoT ** 2 * 2, Z - 3 + Math.sin(e) * Math.sin(a) * r * .4); }
      f.needsUpdate = true; this.fogos.visible = true; (this.fogos.material as THREE.PointsMaterial).opacity = 1 - this.fogoT / 1.6;
    } else this.fogos.visible = false;

  }
  protected enquadrar(t: number, real: number) {
    const retrato = this.arena.cam.aspect < 1;
    const f = this.tremor; this.tremor *= Math.exp(-real * 7);
    this.arena.camera({ pos: [Math.sin(t * .9) * .04 + Math.sin(t * 71) * f, (retrato ? 2.7 : 2.1) + Math.sin(t * 1.7) * .025 + Math.sin(t * 93) * f * .7, this.origem.z + (retrato ? 8.2 : 6.4)], olha: [0, retrato ? .7 : 1.1, Z] });
  }

  /** Cobrança da série (usada nas faltas), prévia da saída e replay: no pênalti não fazem nada. */
  indice = 0;
  previa(_c: Omit<Chute, 'q'> | null) {}
  replay(fim: () => void) { fim(); }
  /** Ponto da tela (-1 a 1) levado ao plano do gol. */
  alvo(nx: number, ny: number) {
    const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(nx, ny), this.arena.cam);
    const v = r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -Z), new THREE.Vector3());
    return { x: Math.max(-7, Math.min(7, v?.x ?? 0)), y: Math.max(R, Math.min(5.5, v?.y ?? R)) };
  }
  /** Posição da bola na tela (0 a 1). */
  naTela() { const v = this.bola.position.clone().project(this.arena.cam); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 }; }
}
