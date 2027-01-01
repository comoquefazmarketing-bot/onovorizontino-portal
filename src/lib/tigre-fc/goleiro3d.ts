// Jogador humanoide (public/models/jogador.glb: personagem "Remy" e animações do Mixamo, comprimido com meshopt).
// O uniforme troca a cor das roupas; as poses calculadas apontam cada osso, e os clipes dão a corrida, o chute e a espera.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as clonar } from 'three/examples/jsm/utils/SkeletonUtils.js';

const ALTURA = 2.05;
export type Pose = {
  t: number; v: number; longe: number; lado: number; baixo: boolean; altura: number; dobra: number; passo: number; queda: number;
};

/** Ossos que podem tocar o chão e a espessura de cada parte. */
const APOIOS: [string, number][] = [['Head', .1], ['Spine1', .2], ['Hips', .18], ['LeftHand', .08], ['RightHand', .08], ['LeftForeArm', .08], ['RightForeArm', .08], ['LeftLeg', .1], ['RightLeg', .1], ['LeftToeBase', .03], ['RightToeBase', .03]];
/** Troca a textura das roupas pela cor do uniforme, mantendo o relevo do tecido. */
function vestir(m: THREE.SkinnedMesh, cores: Cores) {
  const mat = (m.material as THREE.MeshStandardMaterial).clone();
  const cor = /^Top/.test(mat.name) ? cores.camisa : /^Bottom/.test(mat.name) ? cores.calcao : /^Shoes/.test(mat.name) ? 0x111216 : null;
  if (cor !== null) { mat.map = null; mat.color.setHex(cor); mat.roughness = .75; mat.metalness = 0; }
  m.material = mat; m.castShadow = true; m.frustumCulled = false;
}

const PADRAO: Cores = { camisa: 0x00a870, calcao: 0x0c0e12, meia: 0xf2bd00, luva: 0xf4f6f8 };
export type Clipe = 'parado' | 'corrida' | 'chute' | 'espera' | 'defesaA' | 'defesaB' | 'vitoria' | 'pulo' | 'cabeceio';
/** Espelha um clipe (esquerda↔direita): o chute do Mixamo é de canhoto e o batedor é destro. */
function espelhar(c: THREE.AnimationClip) {
  for (const t of c.tracks) {
    t.name = t.name.replace(/Left|Right/, (l) => l === 'Left' ? 'Right' : 'Left');
    const v = t.values;
    if (t.name.endsWith('.quaternion')) for (let i = 0; i < v.length; i += 4) { v[i + 1] = -v[i + 1]; v[i + 2] = -v[i + 2]; }
    else if (t.name.endsWith('.position')) for (let i = 0; i < v.length; i += 3) v[i] = -v[i];
  }
}

let arquivo: ReturnType<GLTFLoader['loadAsync']> | null = null;
export type Cores = { camisa: number; calcao: number; meia: number; luva: number };
export async function carregarGoleiro(cores?: Cores) {
  arquivo ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/models/jogador.glb').then((g) => { const chute = THREE.AnimationClip.findByName(g.animations, 'chute'); if (chute) espelhar(chute); return g; }).catch((e) => { arquivo = null; throw e; });
  const gltf = await arquivo, modelo = clonar(gltf.scene), raiz = new THREE.Group(), corpo = new THREE.Group();
  corpo.add(modelo); raiz.add(corpo);
  modelo.updateMatrixWorld(true);
  const caixa = new THREE.Box3().setFromObject(modelo);
  modelo.scale.multiplyScalar(ALTURA / (caixa.max.y - caixa.min.y)); modelo.updateMatrixWorld(true);
  modelo.position.y -= new THREE.Box3().setFromObject(modelo).min.y;
  raiz.updateMatrixWorld(true);
  const ossos: Record<string, THREE.Bone> = {};
  modelo.traverse((o) => {
    if ((o as THREE.Bone).isBone) ossos[o.name.replace(/^mixamorig:?/, '')] = o as THREE.Bone;
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) vestir(o as THREE.SkinnedMesh, cores ?? PADRAO);
  });
  const repouso = Object.values(ossos).map((b) => [b, b.quaternion.clone()] as const), base = ossos.Hips.position.clone();
  const repousar = () => { for (const [o, r] of repouso) o.quaternion.copy(r); ossos.Hips.position.copy(base); };
  const mixer = new THREE.AnimationMixer(modelo);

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
      repousar();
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
      repousar();
      for (const [nome, l] of [['Left', 1], ['Right', -1]] as const) {
        apontar(`${nome}Arm`, `${nome}ForeArm`, l * .12, -1, .2);
        apontar(`${nome}ForeArm`, `${nome}Hand`, -l * .55, -.75, .3);
        apontar(`${nome}UpLeg`, `${nome}Leg`, l * .12, -1, salto * .25);
        apontar(`${nome}Leg`, `${nome}Foot`, l * .02, -1, -salto * .5);
      }
    },
    /** Mostra o instante `t` de um clipe, sem sair do lugar (o deslocamento é do jogo). */
    tocar(nome: Clipe, t: number, repete = false) {
      const clipe = THREE.AnimationClip.findByName(gltf.animations, nome); if (!clipe) return;
      mixer.stopAllAction(); repousar();
      const acao = mixer.clipAction(clipe); acao.play(); acao.time = repete ? t % clipe.duration : Math.min(t, clipe.duration - .001); mixer.update(0);
      ossos.Hips.position.x = base.x; ossos.Hips.position.z = base.z;
      raiz.updateMatrixWorld(true);
    },
    peDoChute(alvo: THREE.Vector3) { return ossos.RightToeBase.getWorldPosition(alvo); },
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
