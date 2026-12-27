// Arena Tigre FC em 3D (three.js). Carregado só quando a tela precisa (import dinâmico).
// Arquitetura inspirada nas projeções do Novo Jorjão (matéria do portal): marquise nas Cadeiras Inferiores (x < 0), blocos de
// canto, camarotes suspensos na Geral (x > 0), vidro no lugar do alambrado e LED da Trident.
// Poucas chamadas de desenho: a torcida inteira é UM InstancedMesh animado na placa de vídeo; nada usa luz em tempo real.
import * as THREE from 'three';

export type JogadorArena = { nome: string; posicao: string; foto?: string; x: number; y: number; capitao?: boolean };
export type Quadro = { pos: [number, number, number]; olha: [number, number, number] };

const MW = 34, ML = 52.5; // meio-campo: metade da largura e do comprimento
export const noCampo = (x: number, y: number) => new THREE.Vector3((x - 50) * 0.62, 0, (y - 50) * 0.92);
export const suave = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
export const saida = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** Ponto e perímetro de um retângulo arredondado (as fileiras da arquibancada dão a volta no campo). */
function anel(d: number, s: number): [number, number] {
  const w = 40 + d, l = 60 + d, r = 14 + d, a = w - r, b = l - r, q = (Math.PI / 2) * r;
  let t = ((s % 1) + 1) % 1 * (4 * a + 4 * b + 4 * q);
  const seg: [number, (u: number) => [number, number]][] = [
    [2 * b, (u) => [w, -b + u]], [q, (u) => [a + r * Math.cos(u / r), b + r * Math.sin(u / r)]],
    [2 * a, (u) => [a - u, l]], [q, (u) => [-a - r * Math.sin(u / r), b + r * Math.cos(u / r)]],
    [2 * b, (u) => [-w, b - u]], [q, (u) => [-a - r * Math.cos(u / r), -b - r * Math.sin(u / r)]],
    [2 * a, (u) => [-a + u, -l]], [q, (u) => [a + r * Math.sin(u / r), -b - r * Math.cos(u / r)]],
  ];
  for (const [c, f] of seg) { if (t <= c) return f(t); t -= c; }
  return [w, -b];
}
const perimetro = (d: number) => 4 * (40 + d - 14 - d) + 4 * (60 + d - 14 - d) + 2 * Math.PI * (14 + d);

function faixa(d0: number, y0: number, d1: number, y1: number, cor: number) {
  const n = 96, p: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let i = 0; i <= n; i++) {
    const [x0, z0] = anel(d0, i / n), [x1, z1] = anel(d1, i / n);
    p.push(x0, y0, z0, x1, y1, z1); uv.push(i / n, 0, i / n, 1);
    if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide }));
}

const tela = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
function textura(c: HTMLCanvasElement) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

function gramado() {
  const E = 9, W = (MW * 2 + 12) * E, H = (ML * 2 + 14) * E;
  const [c, g] = tela(W, H);
  g.fillStyle = '#1f6b1d'; g.fillRect(0, 0, W, H);
  const faixas = 18;
  for (let i = 0; i < faixas; i++) if (i % 2) { g.fillStyle = '#2d8427'; g.fillRect(0, (H / faixas) * i, W, H / faixas); }
  for (let i = 0; i < 9000; i++) { g.fillStyle = Math.random() > .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)'; g.fillRect(Math.random() * W, Math.random() * H, 2, 5); }
  g.translate(W / 2, H / 2); g.scale(E, E); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = .32;
  g.strokeRect(-MW, -ML, MW * 2, ML * 2);
  g.beginPath(); g.moveTo(-MW, 0); g.lineTo(MW, 0); g.stroke();
  g.beginPath(); g.arc(0, 0, 9.15, 0, 7); g.stroke();
  for (const s of [-1, 1]) {
    g.save(); g.scale(1, s); g.strokeRect(-20.15, ML - 16.5, 40.3, 16.5); g.strokeRect(-9.15, ML - 5.5, 18.3, 5.5);
    g.beginPath(); g.arc(0, ML - 11, 9.15, Math.PI * 1.205, Math.PI * 1.795); g.stroke();
    g.beginPath(); g.arc(0, ML - 11, .4, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore();
  }
  // Letreiro neon do círculo central
  g.shadowColor = '#ffd21f'; g.shadowBlur = 26; g.lineWidth = .3; g.strokeStyle = '#ffe34d'; g.font = 'italic 900 4.6px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeText('TIGRE FC', 0, .3); g.strokeText('TIGRE FC', 0, .3);
  const t = textura(c); t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(MW * 2 + 12, ML * 2 + 14), new THREE.MeshBasicMaterial({ map: t }));
  m.rotation.x = -Math.PI / 2; return m;
}

/** Torcedor de corpo arredondado: tronco, cabeça, cabelo e braços numa geometria só. `parte`: 0 tronco, 1 cabeça, 2 cabelo, 3 braço. */
function corpoTorcedor(leve: boolean) {
  const pos: number[] = [], nor: number[] = [], parte: number[] = [], ix: number[] = [];
  const junta = (g: THREE.BufferGeometry, p: number) => {
    const b = pos.length / 3; pos.push(...(g.attributes.position.array as Float32Array)); nor.push(...(g.attributes.normal.array as Float32Array));
    for (let i = 0; i < g.attributes.position.count; i++) parte.push(p);
    const x = g.index!; for (let i = 0; i < x.count; i++) ix.push(b + x.getX(i)); g.dispose();
  };
  const lados = leve ? 5 : 7;
  const perfil = [[.2, 0], [.27, .3], [.34, .72], [.27, .92], [.09, 1.02]].map(([x, y]) => new THREE.Vector2(x, y));
  const tronco = new THREE.LatheGeometry(perfil, lados); tronco.scale(1, 1, .72); junta(tronco, 0);
  const cabeca = new THREE.SphereGeometry(.17, lados, 4); cabeca.scale(1, 1.2, 1); cabeca.translate(0, 1.2, 0); junta(cabeca, 1);
  const cabelo = new THREE.SphereGeometry(.186, lados, 2, 0, Math.PI * 2, 0, Math.PI * .48); cabelo.scale(1, 1.2, 1); cabelo.translate(0, 1.22, -.02); junta(cabelo, 2);
  for (const l of [-1, 1]) { const b = new THREE.CylinderGeometry(.055, .085, .62, 4, 1, true); b.translate(0, .31, 0); b.rotateZ(-l * .22); b.translate(l * .3, .8, 0); junta(b, 3); }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('parte', new THREE.Float32BufferAttribute(parte, 1)); g.setIndex(ix); return g;
}

type UniTorcida = { t: { value: number }; luz: { value: number }; esc: { value: number }; festa: { value: number } };
/** Torcida (InstancedMesh) e flashes das câmeras (Points de brilho macio), com os mesmos controles de luz e festa. */
function torcida(leve: boolean, uniforms: UniTorcida) {
  const mats: THREE.Matrix4[] = [], cor: number[] = [], fase: number[] = [], volta: number[] = [], fPos: number[] = [], fFase: number[] = [];
  const passo = leve ? 1.6 : 1.2, o = new THREE.Object3D();
  const C = [[1, .76, .03], [1, .84, .16], [.94, .68, 0], [.05, .05, .06], [.11, .11, .13], [.92, .92, .9]];
  for (let r = 0; r < 17; r++) {
    if (r === 8) continue; // corredor entre os anéis
    const d = 2.4 + r * 1.15, y = 1.75 + r * .82, n = Math.floor(perimetro(d) / passo);
    for (let i = 0; i < n; i++) {
      const s = (i + (Math.random() - .5) * .45) / n; if ((((s * 34) % 1) + 1) % 1 < .07 || Math.random() < .06) continue; // escadas e lugares vazios
      const [x, z] = anel(d, s), setor = Math.sin(s * 34 * 1.9 + 1), k = Math.random();
      const c = C[k < .5 + setor * .2 ? Math.floor(Math.random() * 3) : k < .93 ? 3 + Math.floor(Math.random() * 2) : 5], b = .85 + Math.random() * .25;
      o.position.set(x, y, z); o.rotation.y = Math.atan2(-x, -z * .6) + (Math.random() - .5) * .7; const e = 1 + Math.random() * .22; o.scale.set(e * (.92 + Math.random() * .2), e, e); o.updateMatrix();
      mats.push(o.matrix.clone()); cor.push(c[0] * b, c[1] * b, c[2] * b); fase.push(Math.random()); volta.push(s);
      if (Math.random() < (leve ? .13 : .12)) { fPos.push(x * .985, y + 2, z * .985); fFase.push(Math.random()); }
    }
  }
  const g = corpoTorcedor(leve);
  g.setAttribute('cor', new THREE.InstancedBufferAttribute(new Float32Array(cor), 3)); g.setAttribute('fase', new THREE.InstancedBufferAttribute(new Float32Array(fase), 1)); g.setAttribute('volta', new THREE.InstancedBufferAttribute(new Float32Array(volta), 1));
  const m = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `attribute vec3 cor; attribute float fase, volta, parte; uniform float t, festa; varying vec3 vc; varying float vs;
      void main(){ float ola = smoothstep(.93, 1., cos((volta - t*.075)*6.2831)); vec3 p = position;
        float anima = clamp(festa*(.35+fract(fase*37.3)) + ola, 0., 1.);
        if (parte > 2.5) { float l = sign(p.x); vec3 q = p - vec3(l*.3,.8,0.); // braço: gira do lado do corpo até o alto, no ombro
          float a = mix(-2.7, .1 + sin(t*(3.+fase*2.)+fase*20.)*.32, smoothstep(.25,.7,anima)) * -l; float c = cos(a), s = sin(a); q.xy = mat2(c,s,-s,c)*q.xy; p = q + vec3(l*.3,.8,0.); }
        float alto = p.y; p.x += sin(t*(1.1+fase*.9)+fase*6.28)*.1*alto*(.5+festa); p.z += cos(t*(.9+fase)+fase*9.)*.05*alto;
        float pulo = .5+.5*sin(t*(4.2+fase*1.6)+fase*6.28); p.y += pulo*pulo*(.05+festa*.42)*step(.3,fract(fase*17.)) + ola*.55;
        vec4 w = instanceMatrix*vec4(p,1.); vec3 n = normalize(mat3(instanceMatrix)*normal);
        vs = .5 + .38*max(n.y,0.) + .22*max(dot(n, normalize(vec3(-w.x, 14., -w.z))),0.);
        float pele = fract(fase*53.1); vec3 cp = mix(vec3(.24,.13,.08), vec3(.78,.55,.41), pele); vec3 cc = mix(vec3(.03,.02,.02), vec3(.22,.13,.06), fract(fase*71.7)); if (fract(fase*29.3) > .72) cc = cor; // parte da torcida de boné
        vc = parte < .5 ? cor : parte < 1.5 ? cp : parte < 2.5 ? cc : mix(cor, cp, smoothstep(.2,.3,position.y-.8)); vc *= 1.+ola*.3;
        gl_Position = projectionMatrix*viewMatrix*modelMatrix*w; }`,
    fragmentShader: `uniform float luz; varying vec3 vc; varying float vs;
      void main(){ gl_FragColor = vec4(vc*vs*(.07+luz*.93), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const gente = new THREE.InstancedMesh(g, m, mats.length); mats.forEach((x, i) => gente.setMatrixAt(i, x)); gente.frustumCulled = false;
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3)); fg.setAttribute('fase', new THREE.Float32BufferAttribute(fFase, 1));
  const flashes = new THREE.Points(fg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: `attribute float fase; uniform float t, esc, festa; varying float va;
      void main(){ float ciclo = t*(.16+fase*.12) + fase*91.7; float k = fract(ciclo); float liga = step(fract(sin(floor(ciclo)*12.99+fase*78.2)*43758.5), .3+festa*.6);
        va = liga*smoothstep(0.,.006,k)*(1.-smoothstep(.006,.045,k)); vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = va > .01 ? clamp(7.*esc/-mv.z, 8., 120.) : 0.; }`,
    fragmentShader: `varying float va; void main(){ vec2 q = gl_PointCoord-.5; float d = length(q); float raio = max(0., 1.-abs(q.x)*22.)*max(0.,1.-abs(q.y)*2.2) + max(0.,1.-abs(q.y)*22.)*max(0.,1.-abs(q.x)*2.2);
        float a = (smoothstep(.5,0.,d)*.45 + smoothstep(.13,.03,d) + raio*.5)*va; if (a < .01) discard; gl_FragColor = vec4(.9,.96,1., min(a,1.)); }`,
  })); flashes.frustumCulled = false;
  return { gente, flashes };
}

// ---------------------------------------------------------------------------------------------------------------
// NOVO JORJÃO
const liso = (cor: number, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color: cor, ...extra });
function caixa(w: number, h: number, p: number, x: number, y: number, z: number, m: THREE.Material | THREE.Material[]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), m); q.position.set(x, y, z); return q; }

/** Cadeiras em blocos amarelos e pretos, com degraus e escadas alinhados à torcida. */
function cadeiras() {
  const [c, g] = tela(2176, 340), bloco = 64;
  for (let i = 0; i < 34; i++) {
    g.fillStyle = i % 5 === 1 || i % 5 === 3 ? '#1b1c21' : '#c99a08'; g.fillRect(i * bloco, 0, bloco, 340);
    g.fillStyle = '#6d6f78'; g.fillRect(i * bloco, 0, bloco * .07, 340);
  }
  for (let r = 0; r < 17; r++) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, r * 20, 2176, 7); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, r * 20 + 7, 2176, 2); }
  g.fillStyle = '#34363d'; g.fillRect(0, 340 - 9 * 20, 2176, 20); return textura(c);
}

/** Fachada de vidro acesa: módulos com gente dentro, montantes escuros e friso amarelo. */
function vidraca(modulos: number, andares: number, neon: string) {
  const M = 128, A = 128, [c, g] = tela(modulos * M, andares * A);
  for (let a = 0; a < andares; a++) for (let i = 0; i < modulos; i++) {
    const x = i * M, y = a * A, l = g.createLinearGradient(0, y, 0, y + A), quente = (i + a) % 3 !== 1;
    l.addColorStop(0, quente ? '#ffe3a0' : '#cdeaff'); l.addColorStop(.55, quente ? '#a8741c' : '#3c6d92'); l.addColorStop(1, '#141009'); g.fillStyle = l; g.fillRect(x, y, M, A);
    for (let k = 0; k < 4; k++) { const px = x + 20 + k * 28 + ((i * 7 + k * 5) % 9), h = 44 + ((i * 13 + k * 11) % 14); g.fillStyle = 'rgba(8,8,10,.88)'; g.beginPath(); g.arc(px, y + A - h - 7, 7.5, 0, 7); g.fill(); g.beginPath(); g.roundRect(px - 11, y + A - h, 22, h, 9); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x + 14, y); g.lineTo(x + 44, y); g.lineTo(x + 8, y + A); g.lineTo(x, y + A); g.lineTo(x, y + 40); g.fill();
    g.strokeStyle = '#0c0d10'; g.lineWidth = 9; g.strokeRect(x, y, M, A);
  }
  for (let a = 0; a < andares; a++) { g.fillStyle = neon; g.fillRect(0, a * A + A - 9, c.width, 6); }
  return textura(c);
}

function letreiro(txt: string, w: number, h: number, cor: string, fundo = '#0a0b0e') {
  const H = 96, W = Math.min(4096, Math.round((H * w) / h)), [c, g] = tela(W, H); g.fillStyle = fundo; g.fillRect(0, 0, W, H);
  let s = 66; do { g.font = `italic 900 ${s}px Inter, Arial, sans-serif`; s -= 3; } while (g.measureText(txt).width > W * .92 && s > 14);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = cor; g.shadowBlur = 16; g.fillStyle = cor; g.fillText(txt, W / 2, H / 2 + 4);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textura(c) }));
}

function novoJorjao() {
  const g = new THREE.Group(), escuro = liso(0x15161b), medio = liso(0x23252c), ouro = liso(0xf5c400), roxo = liso(0xb829ff), Z = 52;
  // 1. Marquise das Cadeiras Inferiores: cobertura de ponta a ponta em balanço, treliças e imprensa envidraçada
  const teto = new THREE.Group(); teto.position.set(-69, 29, 0); teto.rotation.z = .09;
  const [rc, rg] = tela(64, 512); rg.fillStyle = '#24262d'; rg.fillRect(0, 0, 64, 512); for (let y = 0; y < 512; y += 8) { rg.fillStyle = '#181a1f'; rg.fillRect(0, y, 64, 3); }
  teto.add(caixa(29, .7, Z * 2, 14.5, 0, 0, new THREE.MeshBasicMaterial({ map: textura(rc) })), caixa(.5, 2.4, Z * 2, 29, -.4, 0, escuro), caixa(.3, .28, Z * 2, 29.2, -1.75, 0, ouro));
  const nT = 16, trelica = new THREE.InstancedMesh(new THREE.BoxGeometry(28, .8, .35), medio, nT), colunas = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 29, 1), medio, nT), o = new THREE.Object3D();
  for (let i = 0; i < nT; i++) { const z = -Z + 2 + (i * (Z * 2 - 4)) / (nT - 1); o.position.set(14.5, -.8, z); o.updateMatrix(); trelica.setMatrixAt(i, o.matrix); o.position.set(-68, 14.5, z); o.updateMatrix(); colunas.setMatrixAt(i, o.matrix); }
  teto.add(trelica);
  // Luz embutida sob a cobertura
  for (const x of [9, 19]) teto.add(caixa(.35, .12, Z * 2 - 6, x, -1.25, 0, liso(0xfff0c0)));
  const nome = letreiro('ESTÁDIO DR. JORGE ISMAEL DE BIASI   ·   JORJÃO', 88, 2.2, '#ffd21f'); nome.rotation.y = Math.PI / 2; nome.position.set(29.32, -.4, 0); teto.add(nome);
  g.add(teto, colunas);
  const imprensa = new THREE.Mesh(new THREE.PlaneGeometry(98, 6.4), new THREE.MeshBasicMaterial({ map: vidraca(20, 1, '#f5c400') })); imprensa.rotation.y = Math.PI / 2; imprensa.position.set(-63.4, 21.6, 0);
  g.add(imprensa, caixa(4, 7.6, 100, -65.6, 21.4, 0, escuro));
  // Brises da fachada, em preto e amarelo
  const nB = 24, brises = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, 15, 4.4), liso(0xffffff), nB);
  for (let i = 0; i < nB; i++) { o.position.set(-69.6, 13, -Z + 3 + (i * (Z * 2 - 6)) / (nB - 1)); o.updateMatrix(); brises.setMatrixAt(i, o.matrix); brises.setColorAt(i, new THREE.Color(i % 2 ? 0x17181c : 0xc99a08)); }
  g.add(brises);
  // 2. Blocos de canto: dois andares de camarotes, mais altos que a arquibancada, ligados à marquise
  for (const l of [-1, 1]) {
    const b = new THREE.Group(); b.position.set(-57, 0, l * 77); b.rotation.y = Math.atan2(1, -l);
    b.add(caixa(28, 35, 13, 0, 17.5, 0, escuro), caixa(30, .9, 16, 0, 35.4, .8, medio), caixa(30, .3, .3, 0, 34.8, 8.8, ouro), caixa(28.4, .35, .4, 0, 18, 6.7, roxo));
    const v = new THREE.Mesh(new THREE.PlaneGeometry(26, 12.6), new THREE.MeshBasicMaterial({ map: vidraca(6, 2, '#b829ff') })); v.position.set(0, 24.8, 6.56); b.add(v);
    const n = letreiro('FURIA NOVORIZONTINO', 24, 2.4, '#ffd21f'); n.position.set(0, 32.8, 6.6); b.add(n); g.add(b);
  }
  // 3. Camarotes modulares suspensos sobre a Geral
  const nM = 13, mod = 8.4, mz = (i: number) => (i - (nM - 1) / 2) * mod;
  const casulo = new THREE.InstancedMesh(new THREE.BoxGeometry(9, 5.6, mod - .7), escuro, nM), pes = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, 20, .6), medio, nM), friso = new THREE.InstancedMesh(new THREE.BoxGeometry(.25, .3, mod - .7), liso(0xffffff), nM), vidros = new THREE.InstancedMesh(new THREE.PlaneGeometry(mod - 1.2, 4.5), new THREE.MeshBasicMaterial({ map: vidraca(2, 1, '#f5c400') }), nM);
  for (let i = 0; i < nM; i++) {
    o.rotation.set(0, 0, 0); o.position.set(62.5, 22.3, mz(i)); o.updateMatrix(); casulo.setMatrixAt(i, o.matrix);
    o.position.set(65.5, 10, mz(i)); o.updateMatrix(); pes.setMatrixAt(i, o.matrix);
    o.position.set(57.95, 19.6, mz(i)); o.updateMatrix(); friso.setMatrixAt(i, o.matrix); friso.setColorAt(i, new THREE.Color(i % 2 ? 0xb829ff : 0xf5c400));
    o.position.set(57.94, 22.4, mz(i)); o.rotation.y = -Math.PI / 2; o.updateMatrix(); vidros.setMatrixAt(i, o.matrix);
  }
  o.rotation.set(0, 0, 0);
  const furia = letreiro('FURIA NOVORIZONTINO   ·   CAMAROTES   ·   FURIA NOVORIZONTINO', 100, 2.3, '#ffffff'); furia.rotation.y = -Math.PI / 2; furia.position.set(56.4, 26.9, 0);
  g.add(casulo, pes, friso, vidros, caixa(12.5, .6, nM * mod + 2, 62.7, 25.5, 0, medio), caixa(.4, 2.6, nM * mod + 2, 56.7, 26.9, 0, escuro), caixa(.3, .25, nM * mod + 2, 56.4, 25.5, 0, ouro), furia);
  for (const i of [casulo, pes, friso, vidros, trelica, colunas, brises]) i.frustumCulled = false;
  return g;
}

/** Vidro no lugar do alambrado: painéis quase invisíveis, montantes finos e corrimão claro. */
function barreiraVidro() {
  const g = new THREE.Group(), [c, x] = tela(64, 64); x.fillStyle = 'rgba(170,225,255,.13)'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.moveTo(20, 0); x.lineTo(36, 0); x.lineTo(16, 64); x.lineTo(0, 64); x.fill(); x.fillStyle = 'rgba(225,245,255,.7)'; x.fillRect(0, 0, 2, 64);
  const t = textura(c); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 130; const p = faixa(.7, .1, .7, 2.7, 0xffffff);
  p.material = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }); p.renderOrder = 3; g.add(p, faixa(.7, 2.7, .7, 2.82, 0xd8f3ff)); return g;
}

/** Poeira e torrões que sobem quando a carta bate no gramado. Um Points só, animado na placa de vídeo. */
const POR_IMPACTO = 60, IMPACTOS = 12;
function poeira() {
  const n = POR_IMPACTO * IMPACTOS, g = new THREE.BufferGeometry();
  const nova = (k: number) => new THREE.BufferAttribute(new Float32Array(n * k), k);
  g.setAttribute('position', nova(3)); g.setAttribute('vel', nova(3)); g.setAttribute('dado', nova(4)); // dado: nascimento, vida, tamanho, tipo (0 poeira, 1 torrão)
  const d = g.attributes.dado as THREE.BufferAttribute; for (let i = 0; i < n; i++) d.setXYZW(i, -99, 1, 0, 0);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, esc: { value: 600 }, luz: { value: 1 } },
    vertexShader: `attribute vec3 vel; attribute vec4 dado; uniform float t, esc; varying float va; varying float tipo; varying float semente;
      void main(){ float k = t - dado.x; float u = k / dado.y; tipo = dado.w; semente = fract(dado.z*7.13);
        if (u < 0. || u > 1.) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; va = 0.; return; }
        float ar = tipo > .5 ? k : (1. - exp(-3.2*k))/3.2; vec3 p = position + vel*ar; p.y += tipo > .5 ? -13.*k*k : .9*k; p.y = max(p.y, .06);
        va = tipo > .5 ? 1. - smoothstep(.7,1.,u) : smoothstep(0.,.06,u)*pow(1.-u,1.4)*.72;
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = clamp((tipo > .5 ? dado.z : dado.z*(.55+2.1*sqrt(u)))*esc/-mv.z, 0., 420.); }`,
    fragmentShader: `uniform float luz; varying float va; varying float tipo; varying float semente;
      void main(){ vec2 q = gl_PointCoord - .5; float d = length(q);
        if (tipo > .5) { if (max(abs(q.x),abs(q.y)) > .42) discard; gl_FragColor = vec4(mix(vec3(.16,.30,.08), vec3(.30,.20,.10), step(.5,semente))*(.3+.7*luz), va); }
        else { float a = smoothstep(.5,.04,d)*va; if (a < .01) discard; gl_FragColor = vec4(mix(vec3(.66,.57,.40), vec3(.86,.80,.62), semente)*(.25+.75*luz), a); }
        #include <colorspace_fragment>
      }`,
  });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 5; return p;
}

function brilho() {
  const [c, g] = tela(128, 128); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,252,235,1)'); r.addColorStop(.18, 'rgba(255,245,205,.75)'); r.addColorStop(.5, 'rgba(255,230,150,.16)'); r.addColorStop(1, 'rgba(255,230,150,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return textura(c);
}

function carregarImg(src: string) {
  return new Promise<HTMLImageElement | null>((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
}

async function cartaJogador(j: JogadorArena) {
  const W = 360, H = 500; const [c, g] = tela(W, H);
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const o = g.createLinearGradient(0, 0, W, H); o.addColorStop(0, '#fff6c8'); o.addColorStop(.4, '#f5c400'); o.addColorStop(.7, '#8a6500'); o.addColorStop(1, '#fff1a8');
  g.fillStyle = o; rr(0, 0, W, H, 34); g.fill();
  g.save(); rr(9, 9, W - 18, H - 18, 27); g.clip();
  const f = g.createRadialGradient(W / 2, H * .3, 10, W / 2, H * .35, H * .7); f.addColorStop(0, '#fff3bd'); f.addColorStop(.55, '#f0bd14'); f.addColorStop(1, '#9a7000');
  g.fillStyle = f; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 6; for (let i = -H; i < W; i += 26) { g.beginPath(); g.moveTo(i, H); g.lineTo(i + H, 0); g.stroke(); }
  // Recorte transparente em cores naturais; sem recorte, a foto original
  const img = j.foto ? (j.foto.startsWith('/tigre-fc/atletas/') && await carregarImg(j.foto.replace('/tigre-fc/atletas/', '/tigre-fc/atletas-recorte/'))) || await carregarImg(j.foto) : null;
  if (img) { const e = Math.max(W / img.width, (H * .86) / img.height); g.drawImage(img, (W - img.width * e) / 2, 16, img.width * e, img.height * e); }
  else { g.fillStyle = 'rgba(0,0,0,.72)'; g.font = 'italic 900 150px Inter, Arial'; g.textAlign = 'center'; g.fillText(j.nome.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase(), W / 2, H * .52); }
  const s = g.createLinearGradient(0, H * .52, 0, H * .82); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,.95)'); g.fillStyle = s; g.fillRect(0, H * .5, W, H * .5);
  g.fillStyle = '#0a0a0a'; g.textAlign = 'left'; g.font = '900 38px Inter, Arial'; g.fillText(j.posicao, 26, 56);
  g.textAlign = 'center'; g.fillStyle = '#fff'; let tam = 54; const nome = j.nome.toUpperCase();
  do { g.font = `italic 900 ${tam}px Inter, Arial`; tam -= 3; } while (g.measureText(nome).width > W - 44 && tam > 20);
  g.fillText(nome, W / 2, H - 44);
  if (j.capitao) { g.fillStyle = '#0a0a0a'; g.beginPath(); g.arc(W - 54, 54, 28, 0, 7); g.fill(); g.fillStyle = '#ffd21f'; g.font = '900 36px Inter, Arial'; g.fillText('C', W - 54, 67); }
  g.restore(); return textura(c);
}

export class Arena3D {
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(52, 1, .5, 420); render: THREE.WebGLRenderer;
  private uni: UniTorcida = { t: { value: 0 }, luz: { value: 0 }, esc: { value: 600 }, festa: { value: .35 } }; private arq: THREE.Mesh; private campo: THREE.Mesh; private estrutura: THREE.Mesh[] = [];
  private torres: { luz: THREE.Sprite; feixe: THREE.Mesh; v: number }[] = []; private led: THREE.Texture; private telao: { c: HTMLCanvasElement; g: CanvasRenderingContext2D; t: THREE.Texture; chave: string };
  private tigre: HTMLImageElement | null = null; private papel?: THREE.Points; private cartas: { m: THREE.Mesh; onda: THREE.Mesh; em: number; base: THREE.Vector3; bateu: boolean }[] = [];
  private po = poeira(); private vez = 0; private tremor = 0;
  /** Chamado no quadro exato em que a carta toca o gramado. */
  aoImpacto: (i: number) => void = () => {};
  private anterior = 0; private lentos = 0; private quadros = 0; private raf = 0; private vivo = true; private ativo = true; private tam = [0, 0]; private dpr: number;
  aoQuadro: (t: number, dt: number) => void = () => {};
  tempo = 0;

  constructor(private canvas: HTMLCanvasElement) {
    const leve = (navigator.hardwareConcurrency ?? 4) <= 4;
    this.dpr = Math.min(window.devicePixelRatio || 1, leve ? 1.25 : 1.6);
    this.render = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
    this.cena.background = new THREE.Color(0x04060a); this.cena.fog = new THREE.Fog(0x04060a, 120, 300);
    this.campo = gramado(); this.cena.add(this.campo);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(300, 340), new THREE.MeshBasicMaterial({ color: 0x0c0d0f })); chao.rotation.x = -Math.PI / 2; chao.position.y = -.08; this.cena.add(chao); this.estrutura.push(chao);
    this.arq = faixa(1.4, 1.2, 22.5, 16, 0xffffff); (this.arq.material as THREE.MeshBasicMaterial).map = cadeiras(); this.cena.add(this.arq);
    for (const f of [faixa(1.4, 0, 1.4, 1.2, 0x222329), faixa(22.5, 16, 24, 16, 0x2a2c33), faixa(24, 0, 24, 17.6, 0x3a3c44), faixa(23.98, 17.3, 23.98, 17.7, 0xf5c400)]) { this.estrutura.push(f); this.cena.add(f); }
    const povo = torcida(leve || window.matchMedia('(pointer: coarse)').matches, this.uni); this.cena.add(povo.gente, povo.flashes, novoJorjao(), barreiraVidro(), this.po);
    // Placas de LED em volta do campo
    const [lc, lg] = tela(2048, 64); lg.fillStyle = '#0a0a0a'; lg.fillRect(0, 0, 2048, 64); lg.font = 'italic 900 46px Inter, Arial'; lg.textBaseline = 'middle';
    // Trident em azul, intercalada com o clube e o jogo
    ([['TRIDENT', '#0b4fd6', '#ffffff'], ['FURIA NOVORIZONTINO', '#0a0a0a', '#ffd21f'], ['TRIDENT', '#0b4fd6', '#ffffff'], ['TIGRE FC', '#f5c400', '#0a0a0a']] as const).forEach(([x, f, cor], i) => { lg.fillStyle = f; lg.fillRect(i * 512, 0, 512, 64); lg.fillStyle = cor; lg.textAlign = 'center'; lg.fillText(x, i * 512 + 256, 35, 480); });
    this.led = textura(lc); this.led.wrapS = THREE.RepeatWrapping; this.led.repeat.x = 5;
    const placa = faixa(-1.6, .1, -1.6, 1.5, 0xffffff); (placa.material as THREE.MeshBasicMaterial).map = this.led; this.cena.add(placa);
    // Refletores
    const tex = brilho();
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const p = new THREE.Vector3(x * 68, 46, z * 86);
      const poste = new THREE.Mesh(new THREE.CylinderGeometry(.5, .9, 46, 6), new THREE.MeshBasicMaterial({ color: 0x25272d })); poste.position.set(p.x, 23, p.z); this.cena.add(poste);
      const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); luz.position.copy(p); luz.scale.setScalar(26); this.cena.add(luz);
      const g = new THREE.ConeGeometry(16, 100, 28, 6, true); g.translate(0, -50, 0); g.rotateX(-Math.PI / 2);
      const n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const d = Math.min(1, Math.max(0, Math.abs(g.attributes.position.getZ(i)) / 100)); const k = Math.pow(1 - d, 1.7) * .085; col.set([k, k * .93, k * .7], i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const feixe = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      feixe.position.copy(p); this.cena.add(feixe); this.torres.push({ luz, feixe, v: 0 });
    }
    // Telão atrás do gol do fundo
    const [tc, tg] = tela(768, 432); this.telao = { c: tc, g: tg, t: textura(tc), chave: '' };
    const quadro = new THREE.Mesh(new THREE.BoxGeometry(47, 27, 1.5), new THREE.MeshBasicMaterial({ color: 0x1b1d22 })); quadro.position.set(0, 35, -80); this.cena.add(quadro);
    const vis = new THREE.Mesh(new THREE.PlaneGeometry(44.4, 25), new THREE.MeshBasicMaterial({ map: this.telao.t, fog: false })); vis.position.set(0, 35, -79.1); this.cena.add(vis);
    for (const x of [-15, 15]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.6, 24, 1.6), new THREE.MeshBasicMaterial({ color: 0x1b1d22 })); p.position.set(x, 12, -80); this.cena.add(p); }
    this.mostrarTelao('ARENA TIGRE FC'); carregarImg('/tigre-fc/arena-tigre-fc.webp').then((i) => { this.tigre = i; this.telao.chave = ''; this.mostrarTelao('ARENA TIGRE FC'); });
    // Traves
    for (const s of [-1, 1]) {
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff }); const b = (w: number, h: number, x: number, y: number, z: number, p = .22) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), m); q.position.set(x, y, z); this.cena.add(q); };
      b(.22, 3, -4.6, 1.5, s * ML); b(.22, 3, 4.6, 1.5, s * ML); b(9.4, .22, 0, 3, s * ML);
      const pts: number[] = []; for (let i = 0; i <= 18; i++) { const x = -4.6 + i * .511; pts.push(x, 3, s * ML, x, 0, s * (ML + 2.6)); } for (let i = 1; i < 8; i++) { const k = i / 8; pts.push(-4.6, 3 - 3 * k, s * (ML + 2.6 * k), 4.6, 3 - 3 * k, s * (ML + 2.6 * k)); }
      const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); this.cena.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35 })));
    }
    this.luzes([0, 0, 0, 0]);
  }

  /** Intensidade de cada torre (0–1); gramado e torcida acompanham a soma. */
  luzes(v: number[]) {
    let soma = 0;
    this.torres.forEach((t, i) => { t.v = v[i] ?? 0; soma += t.v; t.luz.material.opacity = t.v; (t.feixe.material as THREE.MeshBasicMaterial).opacity = t.v * .8; t.feixe.visible = t.v > .01; });
    const l = soma / this.torres.length; (this.campo.material as THREE.MeshBasicMaterial).color.setScalar(.06 + l * .94);
    (this.arq.material as THREE.MeshBasicMaterial).color.setScalar(.05 + l * .6); this.uni.luz.value = l; (this.po.material as THREE.ShaderMaterial).uniforms.luz.value = l;
  }
  festa(v: number) { this.uni.festa.value = v; }

  mostrarTelao(titulo: string, sub = '') {
    const { c, g, t } = this.telao; const chave = titulo + sub; if (chave === this.telao.chave) return; this.telao.chave = chave;
    const f = g.createRadialGradient(384, 160, 20, 384, 200, 460); f.addColorStop(0, '#3a2c00'); f.addColorStop(1, '#050505'); g.fillStyle = f; g.fillRect(0, 0, c.width, c.height);
    if (this.tigre && !sub) { const k = this.tigre.width / 559; g.globalCompositeOperation = 'lighten'; g.drawImage(this.tigre, 236 * k, 33 * k, 88 * k, 76 * k, 224, 14, 320, 276); g.globalCompositeOperation = 'source-over'; }
    g.textAlign = 'center'; g.fillStyle = '#ffd21f'; let s = sub ? 150 : 74;
    do { g.font = `italic 900 ${s}px Inter, Arial`; s -= 4; } while (g.measureText(titulo).width > 700 && s > 24);
    g.fillText(titulo, 384, sub ? 235 : 368); if (sub) { g.fillStyle = '#fff'; g.font = '900 46px Inter, Arial'; g.fillText(sub, 384, 320); }
    g.fillStyle = 'rgba(0,0,0,.28)'; for (let y = 0; y < c.height; y += 5) g.fillRect(0, y, c.width, 2);
    t.needsUpdate = true;
  }

  async porJogadores(js: JogadorArena[]) {
    const tx = await Promise.all(js.map(cartaJogador)); if (!this.vivo) return;
    js.forEach((j, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 10.55), new THREE.MeshBasicMaterial({ map: tx[i], transparent: true, alphaTest: .4, side: THREE.DoubleSide, fog: false })); m.geometry.translate(0, 5.3, 0);
      const base = noCampo(j.x, j.y); m.position.copy(base); m.visible = false; this.cena.add(m);
      const onda = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); onda.rotation.x = -Math.PI / 2; onda.position.set(base.x, .12, base.z); this.cena.add(onda);
      this.cartas.push({ m, onda, em: Infinity, base, bateu: false });
    });
  }
  entrar(i: number, em = this.tempo) { if (this.cartas[i] && this.cartas[i].em === Infinity) this.cartas[i].em = em; }

  /** Levanta a nuvem de poeira em volta da carta e treme a câmera. */
  private bater(b: THREE.Vector3) {
    const g = this.po.geometry, pos = g.attributes.position as THREE.BufferAttribute, vel = g.attributes.vel as THREE.BufferAttribute, d = g.attributes.dado as THREE.BufferAttribute;
    const z = (this.vez++ % IMPACTOS) * POR_IMPACTO;
    for (let i = 0; i < POR_IMPACTO; i++) {
      const a = (i / POR_IMPACTO) * Math.PI * 2 * 3 + Math.random() * .5, torrao = i % 3 === 0, r = 2 + Math.random() * 1.6, f = torrao ? 3 + Math.random() * 7 : 9 + Math.random() * 12;
      pos.setXYZ(z + i, b.x + Math.cos(a) * r, .2, b.z + Math.sin(a) * r * .7);
      vel.setXYZ(z + i, Math.cos(a) * f, torrao ? 8 + Math.random() * 9 : 1.5 + Math.random() * 11, Math.sin(a) * f * .8);
      d.setXYZW(z + i, this.tempo, torrao ? .8 + Math.random() * .4 : .9 + Math.random() * .8, torrao ? .22 + Math.random() * .28 : 1.7 + Math.random() * 2.1, torrao ? 1 : 0);
    }
    pos.needsUpdate = vel.needsUpdate = d.needsUpdate = true; this.tremor = Math.min(1.4, this.tremor + .9);
  }

  chuva() {
    if (this.papel) return; const n = 700, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { p.set([(Math.random() - .5) * 90, 6 + Math.random() * 55, (Math.random() - .5) * 120], i * 3); const k = i % 3; c.set(k === 0 ? [1, .8, .1] : k === 1 ? [1, 1, 1] : [.16, .16, .16], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    this.papel = new THREE.Points(g, new THREE.PointsMaterial({ size: .42, vertexColors: true })); this.cena.add(this.papel);
  }

  camera(q: Quadro) { this.cam.position.set(...q.pos); this.cam.lookAt(...q.olha); }

  private medir() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || (w === this.tam[0] && h === this.tam[1])) return;
    this.tam = [w, h]; this.render.setPixelRatio(this.dpr); this.render.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 62 : 46; this.cam.updateProjectionMatrix();
    const esc = (h * this.dpr) / (2 * Math.tan((this.cam.fov * Math.PI) / 360));
    this.uni.esc.value = esc; (this.po.material as THREE.ShaderMaterial).uniforms.esc.value = esc;
  }

  desenhar(dt: number) {
    this.tempo += dt; this.medir(); const t = this.tempo;
    this.uni.t.value = t; this.led.offset.x = t * .035;
    (this.po.material as THREE.ShaderMaterial).uniforms.t.value = t;
    this.aoQuadro(t, dt);
    if (this.tremor > .01) { const f = this.tremor * .42; this.cam.position.x += Math.sin(t * 71) * f; this.cam.position.y += Math.sin(t * 93 + 1) * f * .8; this.cam.rotation.z += Math.sin(t * 58) * f * .022; this.tremor *= Math.exp(-dt * 7.5); }
    this.torres.forEach((o, i) => o.feixe.lookAt(Math.sin(t * .42 + i * 1.7) * 20, 0, Math.cos(t * .34 + i * 2.1) * 30));
    for (const c of this.cartas) {
      const k = t - c.em; if (k < 0 || c.em === Infinity) continue;
      if (k >= .42 && !c.bateu) { c.bateu = true; this.bater(c.base); this.aoImpacto(this.cartas.indexOf(c)); }
      c.m.visible = true; const q = Math.min(1, k / .42); const y = k < .42 ? 26 * (1 - q * q) : Math.abs(Math.sin((k - .42) * 9)) * 1.5 * Math.exp(-(k - .42) * 5.5);
      // amassa ao bater e volta
      const am = k > .42 ? Math.exp(-(k - .42) * 13) * .2 : 0; c.m.scale.set(1 + am, 1 - am * 1.25, 1);
      c.m.position.y = y; c.m.rotation.y = Math.atan2(this.cam.position.x - c.base.x, this.cam.position.z - c.base.z) + (1 - q) * Math.PI * 2;
      const o = k - .42; const mat = c.onda.material as THREE.MeshBasicMaterial; if (o > 0 && o < .9) { c.onda.scale.setScalar(2 + saida(o / .9) * 13); mat.opacity = 1 - o / .9; } else mat.opacity = 0;
    }
    if (this.papel) { const p = this.papel.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * (5 + (i % 7)); if (y < 0) y = 55; p.setXYZ(i, p.getX(i) + Math.sin(t * 2 + i) * dt * 2.4, y, p.getZ(i)); } p.needsUpdate = true; }
    this.render.render(this.cena, this.cam);
  }

  iniciar() {
    const passo = (ms: number) => {
      if (!this.vivo) return; this.raf = requestAnimationFrame(passo);
      if (!this.ativo || document.hidden) { this.anterior = 0; return; }
      const bruto = this.anterior ? (ms - this.anterior) / 1000 : 1 / 60; this.anterior = ms;
      // Celular fraco: se a média ficar abaixo de ~32 fps, baixa a resolução em vez de engasgar
      if (++this.quadros > 20) { if (bruto > .031) this.lentos++; if (this.quadros % 45 === 0) { if (this.lentos > 25 && this.dpr > .7) { this.dpr = Math.max(.7, this.dpr * .75); this.tam = [0, 0]; } this.lentos = 0; } }
      this.desenhar(Math.min(bruto, .06));
    };
    this.raf = requestAnimationFrame(passo);
  }
  pausar(p: boolean) { this.ativo = !p; }
  destruir() {
    this.vivo = false; cancelAnimationFrame(this.raf);
    this.cena.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mt = m.material as (THREE.Material & { map?: THREE.Texture }) | undefined; mt?.map?.dispose?.(); mt?.dispose?.(); });
    this.render.dispose(); this.render.forceContextLoss();
  }
}

/** Percorre quadros-chave de câmera: [segundo, posição, alvo]. */
export function trilho(chaves: [number, Quadro][], t: number): Quadro {
  if (t <= chaves[0][0]) return chaves[0][1];
  for (let i = 1; i < chaves.length; i++) if (t <= chaves[i][0]) {
    const [t0, a] = chaves[i - 1], [t1, b] = chaves[i]; const k = suave((t - t0) / (t1 - t0)); const m = (x: number, y: number) => x + (y - x) * k;
    return { pos: [m(a.pos[0], b.pos[0]), m(a.pos[1], b.pos[1]), m(a.pos[2], b.pos[2])], olha: [m(a.olha[0], b.olha[0]), m(a.olha[1], b.olha[1]), m(a.olha[2], b.olha[2])] };
  }
  return chaves[chaves.length - 1][1];
}
export const misturar = (a: Quadro, b: Quadro, k: number): Quadro => ({ pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as Quadro['pos'], olha: a.olha.map((v, i) => v + (b.olha[i] - v) * k) as Quadro['olha'] });
