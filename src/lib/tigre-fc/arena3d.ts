// Arena Tigre FC em 3D (three.js). Carregado só quando a tela precisa (import dinâmico).
// Arquitetura do projeto do Novo Jorjão: Cadeiras Inferiores cobertas (x < 0) com um prédio amarelo em cada ponta, Geral (x > 0)
// com três camarotes sobre a laje, setores baixos atrás dos gols, cantos abertos, vidro no lugar do alambrado e LED da Trident.
// Poucas chamadas de desenho: a torcida é pintada por shader na arquibancada; nada usa luz em tempo real.
import * as THREE from 'three';

export type JogadorArena = { nome: string; posicao: string; foto?: string; x: number; y: number; capitao?: boolean };
export type Quadro = { pos: [number, number, number]; olha: [number, number, number] };

const MW = 34, ML = 52.5; // meio-campo: metade da largura e do comprimento
export const noCampo = (x: number, y: number) => new THREE.Vector3((x - 50) * 0.62, 0, (y - 50) * 0.92);
export const suave = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
export const saida = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/** Contorno do estádio: `s` (0–1) dá a volta no campo, `d` é a distância da primeira fileira. Os lados retos ocupam sempre o
 *  mesmo trecho de `s`, em qualquer fileira, para dar para cortar a arquibancada em setores. */
const RETA_X = 26, RETA_Z = 46, CURVA = 39, VOLTA = 4 * RETA_X + 4 * RETA_Z + 4 * CURVA;
function anel(d: number, s: number): [number, number] {
  const a = RETA_X, b = RETA_Z, r = 14 + d, w = a + r, l = b + r, g = Math.PI / 2 / CURVA;
  let t = (((s % 1) + 1) % 1) * VOLTA;
  const seg: [number, (u: number) => [number, number]][] = [
    [2 * b, (u) => [w, -b + u]], [CURVA, (u) => [a + r * Math.cos(u * g), b + r * Math.sin(u * g)]],
    [2 * a, (u) => [a - u, l]], [CURVA, (u) => [-a - r * Math.sin(u * g), b + r * Math.cos(u * g)]],
    [2 * b, (u) => [-w, b - u]], [CURVA, (u) => [-a - r * Math.cos(u * g), -b - r * Math.sin(u * g)]],
    [2 * a, (u) => [-a + u, -l]], [CURVA, (u) => [a + r * Math.sin(u * g), -b - r * Math.cos(u * g)]],
  ];
  for (const [c, f] of seg) { if (t <= c) return f(t); t -= c; }
  return [w, -b];
}

// Setores: [início, fim, altura]. Laterais inteiras, atrás dos gols só o anel de baixo e cantos rebaixados (céu e torres à vista).
const D0 = 1.4, D1 = 22.5, Y0 = 1.2, Y1 = 16, ATRAS = .452, CANTO = .17;
const SETORES = [[92, 1], [CURVA, CANTO], [52, ATRAS], [CURVA, CANTO], [92, 1], [CURVA, CANTO], [52, ATRAS], [CURVA, CANTO]]
  .reduce<[number, number, number][]>((o, [c, k]) => { const i = o.length ? o[o.length - 1][1] : 0; o.push([i, i + c / VOLTA, k]); return o; }, []);
const alturaEm = (s: number) => SETORES.find(([a, b]) => s >= a && s <= b)?.[2] ?? CANTO;

/** Junta tiras de quadriláteros numa malha só. */
function malha(quads: [number, number, number][][], cor: number) {
  const p = quads.flatMap(([a, b, c, d]) => [...a, ...b, ...c, ...a, ...c, ...d]), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide }));
}
/** Degraus da torcida por setor (uv.y vai até a altura do setor, então a multidão é a mesma, só cortada). */
function degraus() {
  const p: number[] = [], uv: number[] = [], ix: number[] = [];
  for (const [s0, s1, k] of SETORES) {
    const n = 32, base = p.length / 3;
    for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * (i / n) * .99999, [x0, z0] = anel(D0, s), [x1, z1] = anel(D0 + (D1 - D0) * k, s); p.push(x0, Y0, z0, x1, Y0 + (Y1 - Y0) * k, z1); uv.push(s, 0, s, k); if (i < n) { const b = base + i * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
/** Muros de fundo, passarela, laterais de concreto e guarda-corpo de cada setor. */
function concreto() {
  const muro: [number, number, number][][] = [], piso: typeof muro = [], lado: typeof muro = [], friso: typeof muro = [];
  for (const [s0, s1, k] of SETORES) {
    const d = D0 + (D1 - D0) * k, y = Y0 + (Y1 - Y0) * k, n = 24, P = (dd: number, yy: number, i: number): [number, number, number] => { const [x, z] = anel(dd, s0 + (s1 - s0) * (i / n) * .99999); return [x, yy, z]; };
    for (let i = 0; i < n; i++) {
      piso.push([P(d, y, i), P(d + 1.8, y, i), P(d + 1.8, y, i + 1), P(d, y, i + 1)]); muro.push([P(d + 1.8, 0, i), P(d + 1.8, y + 1.1, i), P(d + 1.8, y + 1.1, i + 1), P(d + 1.8, 0, i + 1)]);
      friso.push([P(d + 1.78, y + .85, i), P(d + 1.78, y + 1.15, i), P(d + 1.78, y + 1.15, i + 1), P(d + 1.78, y + .85, i + 1)]);
    }
    for (const i of [0, n]) { lado.push([P(D0, 0, i), P(D0, Y0, i), P(d, y, i), P(d, 0, i)], [P(d, 0, i), P(d, y, i), P(d + 1.8, y + 1.1, i), P(d + 1.8, 0, i)]); }
  }
  const g = new THREE.Group(); g.add(malha(muro, 0x3a3c44), malha(piso, 0x2a2c33), malha(lado, 0x4a4334), malha(friso, 0xf5c400)); return g;
}

function faixa(d0: number, y0: number, d1: number, y1: number, cor: number, n = 96) {
  const  p: number[] = [], uv: number[] = [], ix: number[] = [];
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
  g.translate(W / 2, H / 2); g.scale(E, E); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = .2;
  g.strokeRect(-MW, -ML, MW * 2, ML * 2);
  g.beginPath(); g.moveTo(-MW, 0); g.lineTo(MW, 0); g.stroke();
  g.beginPath(); g.arc(0, 0, 9.15, 0, 7); g.stroke();
  for (const s of [-1, 1]) {
    g.save(); g.scale(1, s); g.strokeRect(-20.15, ML - 16.5, 40.3, 16.5); g.strokeRect(-9.15, ML - 5.5, 18.3, 5.5);
    g.beginPath(); g.arc(0, ML - 11, 9.15, Math.PI * 1.205, Math.PI * 1.795); g.stroke();
    g.beginPath(); g.arc(0, ML - 11, .4, 0, 7); g.fillStyle = '#fff'; g.fill(); g.restore();
  }
  // Letreiro neon do círculo central
  g.shadowColor = '#ffd21f'; g.shadowBlur = 20; g.lineWidth = .2; g.strokeStyle = '#ffe34d'; g.font = 'italic 900 3.1px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeText('TIGRE FC', 0, .3); g.strokeText('TIGRE FC', 0, .3);
  const t = textura(c); t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(MW * 2 + 12, ML * 2 + 14), new THREE.MeshBasicMaterial({ map: t }));
  m.rotation.x = -Math.PI / 2; return m;
}

type UniTorcida = { t: { value: number }; luz: { value: number }; esc: { value: number }; festa: { value: number } };
/** Arquibancada lotada à noite: a multidão é pintada por shader na própria arquibancada (~24 mil lugares), sem bonecos em 3D.
 *  De perto aparecem cabeças e ombros; de longe vira grão de cor, na medida do pixel, para não cintilar. */
function multidao(uniforms: UniTorcida) {
  const m = new THREE.Mesh(degraus(), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms,
    vertexShader: 'varying vec2 vu; void main(){ vu = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float t, luz, festa; varying vec2 vu;
      const vec2 N = vec2(748., 32.); // lugares por fileira e fileiras
      float h(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x*7.31+p.y); }
      float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      vec3 roupa(float k, float amarelo){ return k < amarelo ? mix(vec3(.78,.47,.01), vec3(1.,.74,.08), fract(k*17.)) : k < .95 ? mix(vec3(.012,.012,.016), vec3(.06,.06,.075), fract(k*23.)) : vec3(.6,.58,.52); }
      // Uma mancha macia de gente (ombros e cabeça desfocados), fora de alinhamento para não formar grade
      void vulto(inout vec3 c, vec2 g, float cam, float am, float ola){
        vec2 id = floor(g), p = fract(g)-.5; float a = h(id+cam*17.3), f = h(id+cam*31.1+4.); if (a > .93) return;
        float anima = clamp(festa*.7 + ola, 0., 1.);
        p -= vec2((a-.46)*.36 + sin(t*(.7+f)+f*40.)*.04, (f-.5)*.24 + pow(.5+.5*sin(t*(3.+f*1.6)+f*50.), 2.)*.09*anima);
        float aa = fwidth(g.x)*1.2; float lado = .24 + .07*f; vec3 r = roupa(h(id+cam*7.7), am)*(.32+.75*fract(a*9.7));
        float corpo = 1.-smoothstep(.62-aa, 1.12+aa, length((p+vec2(0.,.15))/vec2(lado,.27)));
        c = mix(c, r*smoothstep(-.42,.08,p.y), corpo*.96);
        float cab = 1.-smoothstep(.6-aa*2., 1.15+aa*2., length((p-vec2((f-.5)*.06,.17))/vec2(.095,.125)));
        vec3 pele = mix(vec3(.1,.05,.03), vec3(.44,.27,.17), fract(f*5.3)); c = mix(c, mix(pele, vec3(.02,.015,.012), smoothstep(.16,.25,p.y)), cab);
      }
      void main(){
        vec2 g = vu*N; vec2 fw = fwidth(g); float px = max(fw.x, fw.y);
        float setor = vu.x*34., bloco = h(vec2(floor(setor), 5.)); float am = .5 + (bloco-.5)*.5; // blocos mais amarelos ou mais pretos
        float ola = smoothstep(.9, 1., cos((vu.x - t*.06)*6.2831));
        // Perto: três camadas de vultos sobrepostos, da mais funda para a mais próxima
        vec3 perto = vec3(.008);
        if (px < 1.1) { vec2 w = g + vec2(ruido(g*.21)*.9, ruido(g*.17+40.)*.7); vulto(perto, w+vec2(.37,.66), 1., am, ola); perto *= .55; vulto(perto, w+vec2(.71,.31), 2., am, ola); perto *= .8; vulto(perto, w, 3., am, ola); }
        // Longe: grão de cor do tamanho do pixel
        float nv = max(0., log2(max(px,.0001)*1.3)); float e0 = exp2(floor(nv)), e1 = e0*2.;
        vec3 l0 = roupa(h(floor(g/e0)), am), l1 = roupa(h(floor(g/e1)+9.), am); vec3 media = mix(vec3(.035,.034,.036), vec3(.86,.58,.04), am*.82);
        vec3 longe = mix(media, mix(l0, l1, fract(nv)), .62)*.62;
        vec3 c = mix(perto, longe, smoothstep(.35, 1., px));
        // Escadas e corredor entre os anéis
        float esc = fract(setor), fe = fwidth(setor); float escada = 1.-smoothstep(.045, .045+fe, esc); c = mix(c, vec3(.075,.075,.085)*(.6+.8*step(.5,fract(g.y))), escada);
        float cor = smoothstep(.455,.462,vu.y)*(1.-smoothstep(.49,.497,vu.y)); c = mix(c, vec3(.03,.03,.036), cor);
        // Noite: manchas de luz, fundo mais escuro no alto e onda de luz que percorre a torcida
        float mancha = .32 + .95*ruido(vec2(vu.x*46., vu.y*3. + t*.05)); float alto = mix(1., .3, smoothstep(.1,1.,vu.y));
        float onda = .5+.5*sin(vu.x*50.26 - t*.9 + vu.y*3.);
        c *= mancha*alto*(.78 + .22*onda + ola*.75 + festa*.12);
        gl_FragColor = vec4(c*(.05+luz*.95), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  return m;
}

/** Flashes das câmeras: pontos brancos e dourados que piscam ao acaso na arquibancada. */
function flashesTorcida(uniforms: UniTorcida) {
  const pos: number[] = [], fase: number[] = [];
  for (let i = 0; i < 1100; i++) { const s = Math.random(), v = Math.random() * alturaEm(s), [x, z] = anel(1.4 + v * 21.1, s); pos.push(x * .99, 2.3 + v * 14.8, z * .99); fase.push(Math.random()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('fase', new THREE.Float32BufferAttribute(fase, 1));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms,
    vertexShader: `attribute float fase; uniform float t, esc, festa, luz; varying float va; varying vec3 vc;
      void main(){ float ciclo = t*(.2+fase*.16) + fase*91.7; float k = fract(ciclo); float sorte = fract(sin(floor(ciclo)*12.99+fase*78.2)*43758.5);
        va = step(sorte, .4+festa*.6)*smoothstep(0.,.008,k)*(1.-smoothstep(.012,.075,k))*(.25+.75*luz); vc = fract(fase*37.7) > .62 ? vec3(1.,.8,.36) : vec3(.92,.96,1.);
        vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; gl_PointSize = va > .01 ? clamp((2.6+fract(fase*13.1)*3.)*esc/-mv.z, 6., 80.) : 0.; }`,
    fragmentShader: `varying float va; varying vec3 vc; void main(){ vec2 q = gl_PointCoord-.5; float d = length(q); float raio = max(0., 1.-abs(q.x)*24.)*max(0.,1.-abs(q.y)*2.2) + max(0.,1.-abs(q.y)*24.)*max(0.,1.-abs(q.x)*2.2);
        float a = (smoothstep(.5,0.,d)*.35 + smoothstep(.12,.02,d) + raio*.45)*va; if (a < .01) discard; gl_FragColor = vec4(mix(vc, vec3(1.), smoothstep(.12,.0,d)), min(a,1.)); }`,
  })); p.frustumCulled = false; return p;
}

// ---------------------------------------------------------------------------------------------------------------
// NOVO JORJÃO
const liso = (cor: number, extra: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color: cor, ...extra });
function caixa(w: number, h: number, p: number, x: number, y: number, z: number, m: THREE.Material | THREE.Material[]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, p), m); q.position.set(x, y, z); return q; }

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

/** Faixa luminosa dos prédios: "EM FRENTE, TIGRE VALENTE" entre dois escudos. */
function comEscudo(c: HTMLCanvasElement, t: THREE.Texture, onde: [number, number, number][]) {
  carregarImg('/img/escudo-furia-novorizontino.webp').then((i) => { if (!i) return; const g = c.getContext('2d')!; g.shadowBlur = 0; for (const [x, y, h] of onde) { const w = (h * i.width) / i.height; g.drawImage(i, x - w / 2, y - h / 2, w, h); } t.needsUpdate = true; });
  return t;
}
function letreiroTigre() {
  const [c, g] = tela(1536, 254), l = g.createLinearGradient(0, 0, 0, 254); l.addColorStop(0, '#ffe04a'); l.addColorStop(.5, '#ffd21f'); l.addColorStop(1, '#f0b400'); g.fillStyle = l; g.fillRect(0, 0, 1536, 254);
  g.fillStyle = '#0a0a0a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 104px Inter, Arial, sans-serif'; g.fillText('EM FRENTE,', 768, 72, 1080); g.fillText('TIGRE VALENTE', 768, 186, 1080);
  return comEscudo(c, textura(c), [[128, 127, 200], [1408, 127, 200]]);
}
/** Dois andares de janelas acesas na parede amarela. */
function janelas() {
  const [c, g] = tela(1024, 408); g.fillStyle = '#b98a06'; g.fillRect(0, 0, 1024, 408);
  for (let a = 0; a < 2; a++) { const y = 14 + a * 204; g.fillStyle = '#121317'; g.fillRect(0, y, 1024, 172);
    for (let i = 0; i < 7; i++) { const x = 14 + i * 144, l = g.createLinearGradient(0, y, 0, y + 172), aceso = (i * 5 + a * 3) % 4 !== 0; l.addColorStop(0, aceso ? '#ffe9b0' : '#2c3a48'); l.addColorStop(1, aceso ? '#8a5c14' : '#11161c'); g.fillStyle = l; g.fillRect(x, y + 14, 132, 144);
      if (aceso) for (let k = 0; k < 3; k++) { const px = x + 28 + k * 38, h = 62 + ((i * 7 + k * 13) % 20); g.fillStyle = 'rgba(8,8,10,.9)'; g.beginPath(); g.arc(px, y + 158 - h, 11, 0, 7); g.fill(); g.beginPath(); g.roundRect(px - 16, y + 170 - h, 32, h - 12, 12); g.fill(); } } }
  return textura(c);
}
/** Interior dos camarotes laterais: cinco ambientes quentes com convidados na sacada. */
function sacadas() {
  const [c, g] = tela(1650, 250);
  for (let i = 0; i < 5; i++) { const x = i * 330, l = g.createLinearGradient(0, 0, 0, 250); l.addColorStop(0, '#fff0c4'); l.addColorStop(.35, '#e0a84a'); l.addColorStop(1, '#4a3010'); g.fillStyle = l; g.fillRect(x, 0, 330, 250);
    g.fillStyle = '#fffbe8'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + 40 + k * 62, 16, 13, 5, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(60,36,10,.55)'; g.fillRect(x + 120, 60, 100, 60); g.fillStyle = i % 2 ? '#f5c400' : '#111'; g.fillRect(x + 126, 66, 88, 48);
    for (let k = 0; k < 9; k++) { const px = x + 26 + k * 35 + ((i * 11 + k * 7) % 12), h = 118 + ((i * 17 + k * 23) % 26); g.fillStyle = '#3a2418'; g.beginPath(); g.arc(px, 250 - h, 11, 0, 7); g.fill(); g.fillStyle = ['#15151a', '#f0bd14', '#15151a', '#e9e4d8'][(i + k * 3) % 4]; g.beginPath(); g.roundRect(px - 16, 262 - h, 32, h, 12); g.fill(); } }
  return textura(c);
}
/** Frente do camarote central: preto, raios dourados e o escudo do clube. */
function painelFuria() {
  const [c, g] = tela(896, 512); g.fillStyle = '#08080a'; g.fillRect(0, 0, 896, 512);
  g.fillStyle = 'rgba(245,196,0,.2)'; for (let i = 0; i < 16; i += 2) { const a = (i / 16) * Math.PI * 2, b = a + .2; g.beginPath(); g.moveTo(448, 215); g.lineTo(448 + Math.cos(a) * 700, 215 + Math.sin(a) * 700); g.lineTo(448 + Math.cos(b) * 700, 215 + Math.sin(b) * 700); g.fill(); }
  const r = g.createRadialGradient(448, 215, 20, 448, 215, 300); r.addColorStop(0, 'rgba(255,210,31,.5)'); r.addColorStop(1, 'rgba(255,210,31,0)'); g.fillStyle = r; g.fillRect(0, 0, 896, 512);
  g.fillStyle = '#ffd21f'; g.fillRect(0, 418, 896, 94); g.fillStyle = '#0a0a0a'; g.font = 'italic 900 66px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FURIA NOVORIZONTINO', 448, 468, 850);
  return comEscudo(c, textura(c), [[448, 212, 370]]);
}
/** Novo Horizonte ao fundo, vista pelos cantos abertos: árvores, casas e janelas acesas. */
function cidade() {
  const [c, g] = tela(2048, 128); g.clearRect(0, 0, 2048, 128); const r = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < 120; i++) { const x = i * 17, h = 24 + r(i) * 44; g.fillStyle = '#0b0e14'; if (r(i + 9) > .5) { g.beginPath(); g.arc(x, 128 - h * .6, h * .5, 0, 7); g.fill(); g.fillRect(x - h * .5, 128 - h * .6, h, h); } else g.fillRect(x, 128 - h, 26, h);
    if (r(i + 9) <= .5) for (let k = 0; k < 5; k++) if (r(i * 7 + k) > .55) { g.fillStyle = r(i + k * 3) > .3 ? '#d99a3c' : '#9fc4e8'; g.fillRect(x + 4 + (k % 3) * 7, 134 - h + Math.floor(k / 3) * 11, 3, 4); } }
  const t = textura(c); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 2;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(205, 205, 26, 64, 1, true), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false })); m.position.y = 12.5; return m;
}
/** Cabeça do refletor: grade de lâmpadas virada para o gramado. */
function refletores() {
  const [c, g] = tela(256, 192); g.fillStyle = '#1b1d22'; g.fillRect(0, 0, 256, 192); for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { const r = g.createRadialGradient(22 + x * 42, 24 + y * 48, 2, 22 + x * 42, 24 + y * 48, 19); r.addColorStop(0, '#ffffff'); r.addColorStop(.6, '#fff1c0'); r.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = r; g.fillRect(x * 42, y * 48, 44, 48); }
  return textura(c);
}

function novoJorjao() {
  const g = new THREE.Group(), escuro = liso(0x15161b), medio = liso(0x23252c), ouro = liso(0xf5c400), Z = 48;
  // 1. Marquise das Cadeiras Inferiores: cobertura de ponta a ponta em balanço, treliças e imprensa envidraçada
  const teto = new THREE.Group(); teto.position.set(-69, 25.5, 0); teto.rotation.z = .09;
  const [rc, rg] = tela(64, 512); rg.fillStyle = '#24262d'; rg.fillRect(0, 0, 64, 512); for (let y = 0; y < 512; y += 8) { rg.fillStyle = '#181a1f'; rg.fillRect(0, y, 64, 3); }
  teto.add(caixa(29, .7, Z * 2, 14.5, 0, 0, new THREE.MeshBasicMaterial({ map: textura(rc) })), caixa(.5, 1.7, Z * 2, 29, -.3, 0, escuro), caixa(.3, .2, Z * 2, 29.2, -1.25, 0, ouro));
  const nT = 16, trelica = new THREE.InstancedMesh(new THREE.BoxGeometry(28, .8, .35), medio, nT), colunas = new THREE.InstancedMesh(new THREE.BoxGeometry(.8, 25.5, .8), medio, nT), o = new THREE.Object3D();
  for (let i = 0; i < nT; i++) { const z = -Z + 2 + (i * (Z * 2 - 4)) / (nT - 1); o.position.set(14.5, -.8, z); o.updateMatrix(); trelica.setMatrixAt(i, o.matrix); o.position.set(-68, 12.7, z); o.updateMatrix(); colunas.setMatrixAt(i, o.matrix); }
  teto.add(trelica);
  // Luz embutida sob a cobertura
  for (const x of [9, 19]) teto.add(caixa(.35, .12, Z * 2 - 6, x, -1.25, 0, liso(0xfff0c0)));
  const nome = letreiro('ESTÁDIO DR. JORGE ISMAEL DE BIASI   ·   JORJÃO', 62, 1.45, '#ffd21f'); nome.rotation.y = Math.PI / 2; nome.position.set(29.32, -.3, 0); teto.add(nome);
  g.add(teto, colunas);
  const imprensa = new THREE.Mesh(new THREE.PlaneGeometry(92, 3.4), new THREE.MeshBasicMaterial({ map: vidraca(30, 1, '#f5c400') })); imprensa.rotation.y = Math.PI / 2; imprensa.position.set(-63.4, 20.2, 0);
  g.add(imprensa, caixa(4, 4.8, 94, -65.6, 20, 0, escuro));
  // Brises da fachada, em preto e amarelo
  const nB = 24, brises = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, 15, 4.4), liso(0xffffff), nB);
  for (let i = 0; i < nB; i++) { o.position.set(-69.6, 13, -Z + 3 + (i * (Z * 2 - 6)) / (nB - 1)); o.updateMatrix(); brises.setMatrixAt(i, o.matrix); brises.setColorAt(i, new THREE.Color(i % 2 ? 0x17181c : 0xc99a08)); }
  g.add(brises);
  // 2. Prédios amarelos nas pontas da arquibancada coberta, levemente virados para o campo
  const frente = letreiroTigre();
  for (const l of [-1, 1]) {
    const b = new THREE.Group(); b.position.set(-58, 0, l * 62.5); b.rotation.y = Math.PI / 2 + l * .42;
    b.add(caixa(24, 21, 12, 0, 10.5, 0, liso(0xb98a06)), caixa(25, .5, 13, 0, 21.2, 0, escuro), caixa(24.3, .9, 12.3, 0, 4.2, 0, escuro), caixa(24.3, .5, 12.3, 0, 10.4, 0, escuro), caixa(24.5, 4.6, 12.5, 0, 18.4, 0, escuro));
    const v = new THREE.Mesh(new THREE.PlaneGeometry(21.6, 8.6), new THREE.MeshBasicMaterial({ map: janelas() })); v.position.set(0, 10.4, 6.2); b.add(v);
    const n = new THREE.Mesh(new THREE.PlaneGeometry(23.6, 3.9), new THREE.MeshBasicMaterial({ map: frente, fog: false })); n.position.set(0, 18.4, 6.32); b.add(n, caixa(24.4, .14, .14, 0, 20.6, 6.36, liso(0xfff3b0)), caixa(24.4, .14, .14, 0, 16.2, 6.36, liso(0xfff3b0)));
    g.add(b);
  }
  // 3. Geral: laje sobre pilares com o corredor aceso embaixo e três camarotes em cima
  const nP = 14, pilares = new THREE.InstancedMesh(new THREE.BoxGeometry(.9, 19, .9), liso(0x6b6455), nP);
  for (let i = 0; i < nP; i++) { o.rotation.set(0, 0, 0); o.position.set(63.2, 9.5, -45 + (i * 90) / (nP - 1)); o.updateMatrix(); pilares.setMatrixAt(i, o.matrix); }
  const corredor = new THREE.Mesh(new THREE.PlaneGeometry(92, 3.4), new THREE.MeshBasicMaterial({ map: vidraca(28, 1, '#f5c400') })); corredor.rotation.y = -Math.PI / 2; corredor.position.set(69, 17.6, 0); corredor.material.color.setScalar(.55);
  g.add(pilares, corredor, caixa(15, .9, 94, 69, 19.6, 0, liso(0x5d574b)), caixa(.12, .22, 94, 61.4, 19.3, 0, ouro));
  const interior = sacadas();
  for (const l of [-1, 1]) {
    const c = new THREE.Group(); c.position.set(68, 20, l * 27.5);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(33, 5), new THREE.MeshBasicMaterial({ map: interior })); f.rotation.y = -Math.PI / 2; f.position.set(-4.4, 2.6, 0);
    const vidro = new THREE.Mesh(new THREE.PlaneGeometry(33.6, 1.5), liso(0xbfe6ff, { transparent: true, opacity: .28, depthWrite: false })); vidro.rotation.y = -Math.PI / 2; vidro.position.set(-6.1, .85, 0);
    c.add(caixa(9, 5.6, 34.4, .2, 2.8, 0, liso(0x7c7566)), f, vidro, caixa(.1, .1, 33.6, -6.1, 1.62, 0, liso(0xe8f7ff)), caixa(1.8, .3, 34.4, -5.3, .05, 0, liso(0x6b6455)));
    // Montantes de concreto e brise ripado em balanço
    for (let i = 0; i <= 5; i++) c.add(caixa(1.4, 5.4, .55, -4.9, 2.7, -16.8 + i * 6.72, liso(0x8a8272)));
    for (let i = 0; i < 6; i++) c.add(caixa(.35, .16, 34.8, -4.6 - i * .62, 5.75 - i * .07, 0, medio)); c.add(caixa(.12, .12, 33, -4.7, 5.2, 0, liso(0xffe2a0)));
    g.add(c);
  }
  // Camarote central preto, suspenso à frente da laje, com o escudo do clube
  const pal = new THREE.Group(); pal.position.set(64, 20, 0);
  const preto = liso(0x0b0b0d), painel = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.MeshBasicMaterial({ map: painelFuria(), fog: false })); painel.rotation.y = -Math.PI / 2; painel.position.set(-5.05, 3.4, 0);
  pal.add(caixa(10, 8.4, 14.6, 0, 3.4, 0, preto), painel, caixa(12.5, .35, 16, -.8, 8, 0, preto), caixa(.16, .16, 16, -7, 7.8, 0, ouro), caixa(.16, .16, 14.8, -5.1, -.75, 0, ouro));
  for (const z of [-7.35, 7.35]) pal.add(caixa(.16, 8.4, .16, -5.1, 3.4, z, ouro)); for (const z of [-6, 0, 6]) { const m = caixa(6.5, .3, .3, -2.6, -2, z, medio); m.rotation.z = -.42; pal.add(m); }
  g.add(pal);
  for (const i of [pilares, trelica, colunas, brises]) i.frustumCulled = false;
  return g;
}

/** Vidro no lugar do alambrado: painéis quase invisíveis, montantes finos e corrimão claro. */
function barreiraVidro() {
  const g = new THREE.Group(), [c, x] = tela(64, 64); x.fillStyle = 'rgba(170,225,255,.13)'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.moveTo(20, 0); x.lineTo(36, 0); x.lineTo(16, 64); x.lineTo(0, 64); x.fill(); x.fillStyle = 'rgba(225,245,255,.7)'; x.fillRect(0, 0, 2, 64);
  const t = textura(c); t.wrapS = THREE.RepeatWrapping; t.repeat.x = 130; const p = faixa(.7, .1, .7, 2.1, 0xffffff);
  p.material = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }); p.renderOrder = 3; g.add(p, faixa(.7, 2.1, .7, 2.17, 0xd8f3ff)); return g;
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
  cena = new THREE.Scene(); cam = new THREE.PerspectiveCamera(52, 1, .5, 520); render: THREE.WebGLRenderer;
  private uni: UniTorcida = { t: { value: 0 }, luz: { value: 0 }, esc: { value: 600 }, festa: { value: .35 } }; private campo: THREE.Mesh; private estrutura: THREE.Mesh[] = [];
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
    this.cena.background = new THREE.Color(0x04060a); this.cena.fog = new THREE.Fog(0x04060a, 190, 420);
    this.campo = gramado(); this.cena.add(this.campo);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), new THREE.MeshBasicMaterial({ color: 0x0c0d0f })); chao.rotation.x = -Math.PI / 2; chao.position.y = -.08; this.cena.add(chao); this.estrutura.push(chao);
    this.cena.add(multidao(this.uni), flashesTorcida(this.uni));
    const mureta = faixa(1.4, 0, 1.4, 1.2, 0x222329); this.estrutura.push(mureta); this.cena.add(mureta, concreto(), cidade());
    this.cena.add(novoJorjao(), barreiraVidro(), this.po);
    // Placas de LED em volta do campo
    const [lc, lg] = tela(2048, 64); lg.fillStyle = '#0a0a0a'; lg.fillRect(0, 0, 2048, 64); lg.font = 'italic 900 46px Inter, Arial'; lg.textBaseline = 'middle';
    // Trident em azul, intercalada com o clube e o jogo
    ([['TRIDENT', '#0b4fd6', '#ffffff'], ['FURIA NOVORIZONTINO', '#0a0a0a', '#ffd21f'], ['TRIDENT', '#0b4fd6', '#ffffff'], ['TIGRE FC', '#f5c400', '#0a0a0a']] as const).forEach(([x, f, cor], i) => { lg.fillStyle = f; lg.fillRect(i * 512, 0, 512, 64); lg.fillStyle = cor; lg.textAlign = 'center'; lg.fillText(x, i * 512 + 256, 35, 480); });
    this.led = textura(lc); this.led.wrapS = THREE.RepeatWrapping; this.led.repeat.x = 8;
    const placa = faixa(-1.6, .1, -1.6, 1.15, 0xffffff); (placa.material as THREE.MeshBasicMaterial).map = this.led; this.cena.add(placa, faixa(-1.5, .1, -1.5, 1.15, 0x15161b)); // verso escuro: por trás não se lê o letreiro ao contrário
    // Refletores
    const tex = brilho(), lampadas = refletores();
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
      const p = new THREE.Vector3(x * 63, 44, z * 84);
      const poste = new THREE.Mesh(new THREE.CylinderGeometry(.35, .7, 46, 6), new THREE.MeshBasicMaterial({ color: 0x25272d })); poste.position.set(p.x, 23, p.z); this.cena.add(poste);
      const cabeca = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshBasicMaterial({ map: lampadas, side: THREE.DoubleSide, fog: false })); cabeca.position.copy(p); cabeca.lookAt(0, 0, 0); this.cena.add(cabeca);
      const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true })); luz.position.copy(p); luz.scale.setScalar(20); this.cena.add(luz);
      const g = new THREE.ConeGeometry(16, 100, 28, 6, true); g.translate(0, -50, 0); g.rotateX(-Math.PI / 2);
      const n = g.attributes.position.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const d = Math.min(1, Math.max(0, Math.abs(g.attributes.position.getZ(i)) / 100)); const k = Math.pow(1 - d, 1.7) * .085; col.set([k, k * .93, k * .7], i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const feixe = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      feixe.position.copy(p); this.cena.add(feixe); this.torres.push({ luz, feixe, v: 0 });
    }
    // Telão atrás do gol do fundo
    const [tc, tg] = tela(768, 432); this.telao = { c: tc, g: tg, t: textura(tc), chave: '' };
    const quadro = new THREE.Mesh(new THREE.BoxGeometry(25.4, 14.6, 1.2), new THREE.MeshBasicMaterial({ color: 0x1b1d22 })); quadro.position.set(0, 20.5, -84); this.cena.add(quadro);
    const vis = new THREE.Mesh(new THREE.PlaneGeometry(24, 13.5), new THREE.MeshBasicMaterial({ map: this.telao.t, fog: false })); vis.position.set(0, 20.5, -83.3); this.cena.add(vis);
    for (const x of [-8, 8]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.9, 14, .9), new THREE.MeshBasicMaterial({ color: 0x1b1d22 })); p.position.set(x, 7, -84.2); this.cena.add(p); }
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
    this.uni.luz.value = l; (this.po.material as THREE.ShaderMaterial).uniforms.luz.value = l;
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
      const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 8.33), new THREE.MeshBasicMaterial({ map: tx[i], transparent: true, alphaTest: .4, side: THREE.DoubleSide, fog: false })); m.geometry.translate(0, 4.2, 0);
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
