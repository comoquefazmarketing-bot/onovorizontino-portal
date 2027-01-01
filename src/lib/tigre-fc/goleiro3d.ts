// Goleiro humanoide (public/models/goalkeeper.glb: "Xbot" dos exemplos do three.js, esqueleto Mixamo;
// sem as animações e comprimido com meshopt (281 KB, mesma forma; decodificador leve do three, sem wasm externo),
// o original está no histórico do git).
// O uniforme é pintado por osso com materiais PBR; as poses apontam cada osso para uma direção no espaço do goleiro.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as clonar } from 'three/examples/jsm/utils/SkeletonUtils.js';

const ALTURA = 2.05;
export type Passada = { quadrilD: number; joelhoD: number; quadrilE: number; joelhoE: number; tronco: number; bracoE: number; bracoD: number };
export type Pose = {
  t: number; v: number; longe: number; lado: number; baixo: boolean; altura: number; dobra: number; passo: number; queda: number;
};

const MATERIAIS = () => [
  new THREE.MeshPhysicalMaterial({ color: 0x00a870, roughness: .78, sheen: .6, sheenColor: new THREE.Color(0x7dffd0), sheenRoughness: .5 }), // 0 camisa
  new THREE.MeshStandardMaterial({ color: 0x0c0e12, roughness: .85 }), // 1 calção
  new THREE.MeshStandardMaterial({ color: 0xb57a55, roughness: .62 }), // 2 pele
  new THREE.MeshPhysicalMaterial({ color: 0xf4f6f8, roughness: .5, clearcoat: .35, clearcoatRoughness: .55 }), // 3 luva de látex
  new THREE.MeshStandardMaterial({ color: 0xf2bd00, roughness: .9 }), // 4 meia
  new THREE.MeshPhysicalMaterial({ color: 0x111216, roughness: .28, clearcoat: 1, clearcoatRoughness: .2 }), // 5 chuteira
  new THREE.MeshStandardMaterial({ color: 0x1b120c, roughness: .9 }), // 6 cabelo
];
/** Ossos que podem tocar o chão e a espessura de cada parte. */
const APOIOS: [string, number][] = [['Head', .1], ['Spine1', .2], ['Hips', .18], ['LeftHand', .08], ['RightHand', .08], ['LeftForeArm', .08], ['RightForeArm', .08], ['LeftLeg', .1], ['RightLeg', .1], ['LeftToeBase', .03], ['RightToeBase', .03]];
const parte = (osso: string) => /Hand/.test(osso) ? 3 : /Head|Neck|Eye/.test(osso) ? 2 : /Foot|Toe/.test(osso) ? 5 : /UpLeg|Hips/.test(osso) ? 1 : /Leg/.test(osso) ? 4 : 0;

/** Reparte os triângulos em grupos de material conforme o osso que mais pesa em cada um. */
function vestir(m: THREE.SkinnedMesh, mats: THREE.Material[]) {
  const g = m.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = g.attributes.position.count;
  const por = new Array<number>(n), cabeca: [number, number][] = [], v = new THREE.Vector3();
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < n; i++) {
    let k = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, k)) k = j;
    por[i] = parte(m.skeleton.bones[si.getComponent(i, k)].name);
    if (por[i] === 2) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); cabeca.push([i, v.y]); min = Math.min(min, v.y); max = Math.max(max, v.y); }
  }
  for (const [i, y] of cabeca) if (y > min + (max - min) * .72) por[i] = 6;
  const idx = g.index!, grupos: number[][] = mats.map(() => []);
  for (let i = 0; i < idx.count; i += 3) { const a = idx.getX(i); grupos[por[a]].push(a, idx.getX(i + 1), idx.getX(i + 2)); }
  g.setIndex(grupos.flat()); g.clearGroups();
  let ini = 0; grupos.forEach((l, k) => { g.addGroup(ini, l.length, k); ini += l.length; });
  m.material = mats; m.castShadow = true; m.frustumCulled = false;
}

let arquivo: ReturnType<GLTFLoader['loadAsync']> | null = null;
export type Cores = { camisa: number; calcao: number; meia: number; luva: number };
export async function carregarGoleiro(cores?: Cores) {
  arquivo ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/models/goalkeeper.glb').catch((e) => { arquivo = null; throw e; });
  const gltf = await arquivo, modelo = clonar(gltf.scene), raiz = new THREE.Group(), corpo = new THREE.Group();
  corpo.add(modelo); raiz.add(corpo);
  modelo.updateMatrixWorld(true);
  const caixa = new THREE.Box3().setFromObject(modelo);
  modelo.scale.multiplyScalar(ALTURA / (caixa.max.y - caixa.min.y)); modelo.updateMatrixWorld(true);
  modelo.position.y -= new THREE.Box3().setFromObject(modelo).min.y;
  raiz.updateMatrixWorld(true);
  const mats = MATERIAIS(), ossos: Record<string, THREE.Bone> = {};
  if (cores) [cores.camisa, cores.calcao, null, cores.luva, cores.meia].forEach((c, i) => { if (c !== null) mats[i].color.setHex(c); });
  modelo.traverse((o) => {
    const m = o as THREE.SkinnedMesh; if (m.isSkinnedMesh) m.geometry = m.geometry.clone(); // cada um reparte os próprios triângulos
    if ((o as THREE.Bone).isBone) ossos[o.name.replace(/^mixamorig:?/, '')] = o as THREE.Bone;
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) vestir(o as THREE.SkinnedMesh, mats);
  });
  // Antropometria masculina: ombros mais largos que o quadril (o manequim de origem tem o inverso)
  for (const lado of ['Left', 'Right']) { ossos[`${lado}Arm`]?.position.multiplyScalar(1.12); const q = ossos[`${lado}UpLeg`]; if (q) q.position.x *= .86; }
  const repouso = Object.values(ossos).map((b) => [b, b.quaternion.clone()] as const);

  const a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), qm = new THREE.Quaternion(), qp = new THREE.Quaternion(), qr = new THREE.Quaternion();
  /** Gira o osso até o filho apontar para (x, y, z) no espaço do goleiro. */
  const apontar = (osso: string, filho: string, x: number, y: number, z: number) => {
    const o = ossos[osso], f = ossos[filho]; if (!o || !f) return;
    o.updateWorldMatrix(true, true);
    const atual = f.getWorldPosition(b).sub(o.getWorldPosition(a)).normalize();
    q.setFromUnitVectors(atual, new THREE.Vector3(x, y, z).normalize().applyQuaternion(raiz.getWorldQuaternion(qr)));
    o.quaternion.copy(o.parent!.getWorldQuaternion(qp).invert().multiply(q.multiply(o.getWorldQuaternion(qm))));
  };
  const mix = (x: number, y: number, k: number) => x + (y - x) * k;

  return {
    raiz,
    posar({ t, v, longe, lado, baixo, altura, dobra, passo, queda }: Pose) {
      for (const [o, r] of repouso) o.quaternion.copy(r);
      const pes = v * (1 - longe) * (baixo ? 1 : 0), ginga = Math.sin(t * 5.2) * .05 * (1 - v);
      corpo.position.y = -dobra * .24 - pes * .2;
      // Tronco inclinado à frente; na queda, gira junto com o quadril
      corpo.rotation.y = -lado * queda * longe * .55;
      apontar('Spine', 'Spine1', 0, 1, dobra * .7 + queda * .25);
      // Braços: prontos à frente; no salto, esticados acima da cabeça (ou na altura da bola, no meio)
      const meioY = Math.max(-.9, Math.min(1, (altura - 1.5) * 1.4)), frente = (1 - longe) * (1 - pes);
      for (const [nome, l] of [['Left', 1], ['Right', -1]] as const) {
        const sx = mix(l * mix(.14, .22, frente), l * .8, pes), sy = mix(mix(1, meioY, frente), -.55, pes), sz = mix(.08, .75, frente);
        const solta = l === lado ? 0 : v * longe, abre = l === lado ? passo * longe : 0, mole = queda * .35;
        // Set position: cotovelos junto ao corpo e mãos à frente, na altura da cintura
        apontar(`${nome}Arm`, `${nome}ForeArm`, mix(l * .45, sx, v) + l * mole, mix(-.85 + ginga, sy, v) - mole, mix(.22, sz, v) + mole);
        apontar(`${nome}ForeArm`, `${nome}Hand`, mix(l * .12, sx * .7, v), mix(-.12, sy, v) - mole, mix(1, sz + .1, v) + mole);
        apontar(`${nome}UpLeg`, `${nome}Leg`, l * (.22 + pes * .9 + solta * .15) + lado * abre * .65, -1, dobra * .85 + solta * .35 + queda * (l === lado ? .2 : .7));
        apontar(`${nome}Leg`, `${nome}Foot`, l * (.03 + pes * .2) + lado * abre * .15, -1, -dobra * .95 - solta * .9 - queda * (l === lado ? .2 : .6));
      }
      raiz.updateMatrixWorld(true);
    },
    /** Jogador de barreira: mãos protegendo à frente; `salto` 0 a 1 dobra um pouco os joelhos no ar. */
    barreira(salto: number) {
      for (const [o, r] of repouso) o.quaternion.copy(r);
      for (const [nome, l] of [['Left', 1], ['Right', -1]] as const) {
        apontar(`${nome}Arm`, `${nome}ForeArm`, l * .12, -1, .2);
        apontar(`${nome}ForeArm`, `${nome}Hand`, -l * .55, -.75, .3);
        apontar(`${nome}UpLeg`, `${nome}Leg`, l * .12, -1, salto * .25);
        apontar(`${nome}Leg`, `${nome}Foot`, l * .02, -1, -salto * .5);
      }
    },
    /** Batedor: ângulos articulares em graus (quadril + à frente, joelho = flexão), tronco e abertura dos braços. */
    cobrar({ quadrilD, joelhoD, quadrilE, joelhoE, tronco, bracoE, bracoD }: Passada) {
      for (const [o, r] of repouso) o.quaternion.copy(r);
      const rad = Math.PI / 180, sen = (g: number) => Math.sin(g * rad), cos = (g: number) => Math.cos(g * rad);
      apontar('Spine', 'Spine1', 0, cos(tronco), sen(tronco));
      for (const [nome, l, quadril, joelho, braco] of [['Left', 1, quadrilE, joelhoE, bracoE], ['Right', -1, quadrilD, joelhoD, bracoD]] as const) {
        apontar(`${nome}UpLeg`, `${nome}Leg`, l * .06, -cos(quadril), sen(quadril));
        apontar(`${nome}Leg`, `${nome}Foot`, l * .02, -cos(quadril - joelho), sen(quadril - joelho));
        // Braço abre para equilibrar e acompanha a passada (oposto à perna do mesmo lado); cotovelo fletido
        const balanco = -quadril * .5;
        apontar(`${nome}Arm`, `${nome}ForeArm`, l * sen(braco), -cos(braco) * cos(balanco), sen(balanco));
        apontar(`${nome}ForeArm`, `${nome}Hand`, l * sen(braco) * .7, -cos(braco) * cos(balanco + 35), sen(balanco + 35));
      }
      raiz.updateMatrixWorld(true);
    },
    /** Prende uma peça (nome na camisa) ao tronco; a posição vem no espaço do jogador em repouso. */
    nasCostas(peca: THREE.Object3D) { raiz.add(peca); raiz.updateMatrixWorld(true); (ossos.Spine2 ?? ossos.Spine1).attach(peca); },
    /** Altura do ponto mais baixo do corpo (negativa = dentro do gramado). */
    maisBaixo() {
      raiz.updateMatrixWorld(true);
      let y = Infinity;
      for (const [osso, folga] of APOIOS) if (ossos[osso]) y = Math.min(y, ossos[osso].getWorldPosition(a).y - folga);
      return y;
    },
    /** Ponto entre as duas mãos, no mundo. */
    maos(alvo: THREE.Vector3) {
      ossos.LeftHand.getWorldPosition(a); ossos.RightHand.getWorldPosition(b);
      return alvo.addVectors(a, b).multiplyScalar(.5);
    },
  };
}
export type Goleiro = Awaited<ReturnType<typeof carregarGoleiro>>;
