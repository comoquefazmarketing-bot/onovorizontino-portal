// Motor de som do Tigre FC (4ª geração, dez/2026). Tudo é criado no próprio código com a Web Audio API: nenhum arquivo
// para baixar, nenhuma gravação de terceiros, nenhuma licença a pagar. Regras: só toca depois do primeiro toque do
// torcedor (exigência do navegador), um botão desliga tudo e a escolha fica guardada no aparelho. Se algo falhar, o
// jogo segue mudo.
//
// Técnicas de áudio de jogo usadas aqui:
// - Banco de amostras: os sons pesados (explosões, vozes da torcida, charanga, fanfarra) são "gravados" uma vez em
//   segundo plano, logo depois do primeiro toque, com um OfflineAudioContext. Depois cada disparo só toca o buffer,
//   leve até em celular simples.
// - Variações: cada som tem 2 ou 3 versões e cada disparo sorteia uma diferente da anterior, com altura, volume e
//   posição no estéreo levemente diferentes. O ouvido não percebe repetição.
// - Vozes da torcida por síntese de formantes: cada "pessoa" é uma fonte vocal (com vibrato e desafinação próprios)
//   passando pelos filtros das vogais da fala (ô, é, i, u...). Dezenas delas, espalhadas no estéreo e fora de tempo
//   uma da outra, formam o coro: "UÔÔ", "GOOOL", "OLÉ", "TI-GRE", o "UUUH" do quase.
// - Mixagem por canais (interface, efeitos, torcida, música), cada um com seu volume, e "ducking": quando cai um card,
//   a torcida abaixa por um instante para o impacto bater no peito, e volta.
// - Espaço: dois ecos gerados no código, uma sala curta para a interface e um estádio aberto (reflexões das
//   arquibancadas + cauda longa e escura) para impactos e torcida. Os cards soam do lado do campo onde caem.
// - Masterização: compressor de "cola", presença para caixinha de celular, saturação macia e limitador no fim.
const CHAVE = 'tfc27:som';
// Volume geral (dez/2026, pedido do Felipe: estava alto demais). 1 = o volume antigo.
const VOLUME_GERAL = .65;
let ligado: boolean | null = null;
let ctx: AudioContext | null = null;
type Canal = 'ui' | 'sfx' | 'torcida' | 'musica';
let mix: { canais: Record<Canal, GainNode>; abaixo: GainNode; sala: GainNode; estadio: GainNode; saida: GainNode } | null = null;
const ultimo: Record<string, number> = {};

const sorte = (a: number, b: number) => a + Math.random() * (b - a);
const varia = (f: number, quanto = .02) => f * (1 + (Math.random() * 2 - 1) * quanto);

export function somLigado() {
  if (ligado === null) { try { ligado = localStorage.getItem(CHAVE) !== 'off'; } catch { ligado = true; } }
  return ligado;
}
export function ligarSom(v: boolean) {
  ligado = v;
  try { localStorage.setItem(CHAVE, v ? 'on' : 'off'); } catch { /* modo privado */ }
  if (ctx && mix) mix.saida.gain.setTargetAtTime(v ? VOLUME_GERAL : 0, ctx.currentTime, .02);
  if (!v) { arquibancada(null); ambiente(null); sessao('auto'); }
  window.dispatchEvent(new CustomEvent('tfc:som', { detail: v }));
  if (v) { destravar(); som.moeda(); }
}

// --- iPhone: a chave lateral de silencioso cala a Web Audio. Duas travas para o som tocar mesmo assim:
// 1) Safari 17+: navigator.audioSession em modo "playback"; 2) iOS antigo: tocar um áudio HTML mudo num toque.
const SILENCIO = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
let silencio: HTMLAudioElement | null = null, silencioOk = false;
function sessao(tipo: 'playback' | 'auto') {
  try { const s = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (s && s.type !== tipo) s.type = tipo; } catch { /* navegador sem suporte */ }
}
/** Chamar dentro de um toque: libera o áudio no iPhone (inclusive no silencioso) e no Android. */
export function destravar() {
  if (typeof window === 'undefined' || !somLigado()) return;
  sessao('playback');
  try {
    if (!silencio) { silencio = new Audio(SILENCIO); silencio.setAttribute('playsinline', ''); silencio.setAttribute('x-webkit-airplay', 'deny'); silencio.preload = 'auto'; }
    if (!silencioOk) silencio.play().then(() => { silencioOk = true; }).catch(() => {});
  } catch { /* segue */ }
  acordar();
}
/** Escuta os toques da página para liberar o áudio sempre que o aparelho o pausar. Devolve a função que desliga. */
export function instalarDestrave() {
  if (typeof window === 'undefined') return () => {};
  const eventos = ['touchend', 'click', 'pointerup', 'keydown'] as const;
  const f = () => { if (!ctx || ctx.state !== 'running' || !silencioOk) destravar(); };
  eventos.forEach((e) => window.addEventListener(e, f, { capture: true, passive: true }));
  return () => eventos.forEach((e) => window.removeEventListener(e, f, true));
}

// ---------------------------------------------------------------------------------------------------------------
// PEÇAS BÁSICAS: funcionam em qualquer contexto de áudio (o do jogo ou o de "gravação" em segundo plano).
type Ctx = BaseAudioContext;
const ruidos = new WeakMap<Ctx, AudioBuffer>();
/** Ruído branco de 3 s, um por contexto. */
function ruido(c: Ctx) {
  let b = ruidos.get(c);
  if (!b) { const n = Math.floor(c.sampleRate * 3); b = c.createBuffer(1, n, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; ruidos.set(c, b); }
  return b;
}
function env(p: AudioParam, t: number, pico: number, ataque: number, dur: number) {
  p.setValueAtTime(.0001, t); p.exponentialRampToValueAtTime(Math.max(.0002, pico), t + ataque); p.exponentialRampToValueAtTime(.0001, t + dur);
}
/** Liga um nó a um destino, com posição no estéreo. */
function pos(c: Ctx, no: AudioNode, d: AudioNode, pan = 0) {
  if (!pan) { no.connect(d); return; }
  const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); no.connect(p); p.connect(d);
}
type Tom = { f: number; ate?: number; tipo?: OscillatorType; t: number; dur: number; vol: number; ataque?: number; curva?: number; pan?: number };
function tom(c: Ctx, d: AudioNode, o: Tom) {
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = o.tipo ?? 'sine'; osc.frequency.setValueAtTime(o.f, o.t); if (o.ate) osc.frequency.exponentialRampToValueAtTime(o.ate, o.t + (o.curva ?? o.dur));
  env(g.gain, o.t, o.vol, o.ataque ?? .005, o.dur);
  osc.connect(g); pos(c, g, d, o.pan); osc.start(o.t); osc.stop(o.t + o.dur + .05);
}
type Sopro = { tipo: BiquadFilterType; f: number; ate?: number; q?: number; t: number; dur: number; vol: number; ataque?: number; pan?: number; panAte?: number };
/** Ruído filtrado: whoosh, estalo, explosão, palma. */
function sopro(c: Ctx, d: AudioNode, o: Sopro) {
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = ruido(c); f.type = o.tipo; f.Q.value = o.q ?? .8; f.frequency.setValueAtTime(o.f, o.t); if (o.ate) f.frequency.exponentialRampToValueAtTime(o.ate, o.t + o.dur);
  env(g.gain, o.t, o.vol, o.ataque ?? .003, o.dur);
  s.connect(f); f.connect(g);
  if (o.panAte !== undefined) { const p = c.createStereoPanner(); p.pan.setValueAtTime(o.pan ?? 0, o.t); p.pan.linearRampToValueAtTime(o.panAte, o.t + o.dur); g.connect(p); p.connect(d); }
  else pos(c, g, d, o.pan);
  s.start(o.t, Math.random() * 2); s.stop(o.t + o.dur + .05);
}
/** Sino de vidro (síntese FM): o brilho do ataque some rápido e fica só o tom redondo. */
function sino(c: Ctx, d: AudioNode, o: { f: number; t: number; dur: number; vol: number; razao?: number; brilho?: number; pan?: number }) {
  const car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), g = c.createGain();
  car.frequency.value = o.f; mod.frequency.value = o.f * (o.razao ?? 3.5);
  const ind = o.f * (o.brilho ?? 1.2);
  mg.gain.setValueAtTime(ind, o.t); mg.gain.exponentialRampToValueAtTime(ind * .04 + 1, o.t + Math.min(.25, o.dur * .5));
  env(g.gain, o.t, o.vol, .003, o.dur);
  mod.connect(mg); mg.connect(car.frequency); car.connect(g); pos(c, g, d, o.pan);
  car.start(o.t); mod.start(o.t); car.stop(o.t + o.dur + .05); mod.stop(o.t + o.dur + .05);
}
function marimba(c: Ctx, d: AudioNode, f: number, t: number, vol = .3, dur = .42, pan = 0) {
  tom(c, d, { f, t, dur, vol, ataque: .003, pan });
  tom(c, d, { f: f * 4, t, dur: .07, vol: vol * .28, ataque: .002, pan });
  tom(c, d, { f: f * 10, t, dur: .02, vol: vol * .07, ataque: .001, pan });
}
const saturadores = new WeakMap<Ctx, Map<number, WaveShaperNode>>();
/** Saturação macia (tanh): cria harmônicos para o grave aparecer até na caixinha do celular. */
function saturador(c: Ctx, k: number) {
  let m = saturadores.get(c); if (!m) { m = new Map(); saturadores.set(c, m); }
  let w = m.get(k);
  if (!w) { w = c.createWaveShaper(); const n = 2048, curva = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curva[i] = Math.tanh(x * k) / Math.tanh(k); } w.curve = curva; w.oversample = '4x'; m.set(k, w); }
  return w;
}
/** Grave saturado que despenca de altura (corpo de explosão, surdo, tímpano). */
function graveSat(c: Ctx, d: AudioNode, o: { de: number; ate: number; t: number; dur: number; vol: number; k?: number; corte?: number; saida?: number }) {
  const osc = c.createOscillator(), g = c.createGain(), w = c.createWaveShaper(), lp = c.createBiquadFilter(), og = c.createGain(); og.gain.value = o.saida ?? 1;
  const k = o.k ?? 4, n = 1024, curva = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curva[i] = Math.tanh(x * k) / Math.tanh(k); }
  w.curve = curva; w.oversample = '2x'; lp.type = 'lowpass'; lp.frequency.value = o.corte ?? 1200;
  osc.frequency.setValueAtTime(o.de, o.t); osc.frequency.exponentialRampToValueAtTime(o.ate, o.t + o.dur * .8);
  g.gain.setValueAtTime(.0001, o.t); g.gain.exponentialRampToValueAtTime(o.vol, o.t + .005); g.gain.setTargetAtTime(.0001, o.t + .08, o.dur * .3);
  osc.connect(g); g.connect(w); w.connect(lp); lp.connect(og); og.connect(d); osc.start(o.t); osc.stop(o.t + .1 + o.dur * 2.4);
}
/** Palma de uma pessoa: estalo de ruído curtinho com o "corpo" da mão. */
function palma(c: Ctx, d: AudioNode, t: number, vol: number, pan = 0) {
  sopro(c, d, { tipo: 'bandpass', f: sorte(900, 2400), q: sorte(.9, 1.8), t, dur: sorte(.035, .075), vol, ataque: .0015, pan });
}

// ---------------------------------------------------------------------------------------------------------------
// VOZES: síntese de formantes. As frequências são as das vogais faladas em português (voz adulta, gritando um pouco).
const VOGAIS = { a: [800, 1250, 2600], e: [470, 1950, 2650], é: [640, 1750, 2600], i: [310, 2250, 3050], o: [480, 850, 2600], ó: [640, 1000, 2550], u: [350, 780, 2450] } as const;
type Vogal = keyof typeof VOGAIS;
/** Uma sílaba do canto: t = quando começa, d = quanto dura, p = altura relativa, c = consoantes antes da vogal. */
type Silaba = { t: number; d: number; v: Vogal; p?: number; pFim?: number; v2?: Vogal; c?: string; vol?: number };
type Coro = { sil: Silaba[]; f0: number; secoes: number; vozes?: number; espalha?: number; largura?: number; grito?: number; vol: number; agudas?: number; solto?: number; t0?: number };

/** Um coro de torcida: cada seção é um grupinho de pessoas com garganta, altura e tempo próprios. */
function coro(c: Ctx, d: AudioNode, o: Coro) {
  const t0 = o.t0 ?? 0, nv = o.vozes ?? 2, grito = o.grito ?? .6, fim = t0 + Math.max(...o.sil.map((s) => s.t + s.d)) + .6;
  for (let k = 0; k < o.secoes; k++) {
    const alta = Math.random() < (o.agudas ?? .25);
    const esc = alta ? sorte(1.45, 1.85) : sorte(.82, 1.2), trato = alta ? sorte(1.1, 1.22) : sorte(.92, 1.07);
    const atraso = Math.random() * (o.espalha ?? .06);
    const pan = (o.secoes > 1 ? (k / (o.secoes - 1)) * 2 - 1 : 0) * (o.largura ?? .85) * sorte(.6, 1);
    const entrada = c.createGain(), soma = c.createGain(), lp = c.createBiquadFilter();
    soma.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 3400 + grito * 1300;
    const ganhos = [1, .5 + grito * .35, .22 + grito * .35], qs = [4.5, 8, 11];
    const filtros = [0, 1, 2].map((i) => {
      const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.Q.value = qs[i]; g.gain.value = ganhos[i] * (i ? 1.6 : 1);
      f.frequency.value = VOGAIS[o.sil[0].v][i] * trato; entrada.connect(f); f.connect(g); g.connect(soma); return f;
    });
    // um pouquinho da fonte direta, só os graves: dá peito à voz
    const corpo = c.createBiquadFilter(), cg = c.createGain(); corpo.type = 'lowpass'; corpo.frequency.value = 380; cg.gain.value = .18; entrada.connect(corpo); corpo.connect(cg); cg.connect(soma);
    soma.connect(lp); pos(c, lp, d, pan);
    // garganta: ondas serrilhadas levemente desafinadas entre si, vibrato e deriva lenta (ninguém canta reto)
    const vib = c.createOscillator(), vg = c.createGain(), der = c.createOscillator(), dg = c.createGain();
    vib.frequency.value = sorte(4.4, 6.4); vg.gain.value = sorte(9, 24); der.frequency.value = sorte(.15, .5); dg.gain.value = sorte(8, 20);
    vib.connect(vg); der.connect(dg);
    // aspereza: a altura treme de forma irregular, como voz rouca gritando (sem isso soa teclado)
    const jit = c.createBufferSource(), jf = c.createBiquadFilter(), jg = c.createGain(); jit.buffer = ruido(c); jit.loop = true; jf.type = 'lowpass'; jf.frequency.value = sorte(18, 35); jg.gain.value = 260 + grito * 380;
    jit.connect(jf); jf.connect(jg);
    const oscs: OscillatorNode[] = [];
    for (let j = 0; j < nv; j++) {
      const osc = c.createOscillator(), og = c.createGain(); osc.type = 'sawtooth'; osc.detune.value = sorte(-18, 18); og.gain.value = .55 / Math.sqrt(nv);
      vg.connect(osc.detune); dg.connect(osc.detune); jg.connect(osc.detune); osc.connect(og); og.connect(entrada); oscs.push(osc);
    }
    // ar do grito (voz rouca de arquibancada)
    const ar = c.createBufferSource(), ag = c.createGain(); ar.buffer = ruido(c); ar.loop = true; ag.gain.value = .05 + grito * .14; ar.connect(ag); ag.connect(entrada);
    let primeira = true;
    const inicios = o.sil.map((s) => t0 + s.t + atraso + Math.random() * (o.solto ?? .03)), Z = (x: number) => Math.max(0, x);
    for (let idx = 0; idx < o.sil.length; idx++) {
      const s = o.sil[idx], prox = inicios[idx + 1];
      const ts = inicios[idx];
      const f0 = o.f0 * esc * (s.p ?? 1);
      for (const osc of oscs) {
        if (primeira) osc.frequency.setValueAtTime(f0 * .94, Z(ts - .05));
        osc.frequency.setTargetAtTime(f0, Z(ts - .02), .035);
        if (s.pFim) osc.frequency.setTargetAtTime(o.f0 * esc * s.pFim, ts + s.d * .35, s.d * .3);
      }
      filtros.forEach((f, i) => {
        const alvo = VOGAIS[s.v][i] * trato;
        if (s.c?.includes('l') && i === 1) { f.frequency.setTargetAtTime(alvo * .55, Z(ts - .06), .01); f.frequency.setTargetAtTime(alvo, ts + .02, .04); }
        else f.frequency.setTargetAtTime(alvo, Z(ts - .015), .025);
        if (s.v2) f.frequency.setTargetAtTime(VOGAIS[s.v2][i] * trato, ts + s.d * .45, s.d * .22);
      });
      const pico = (s.vol ?? 1) * sorte(.75, 1.1), cons = s.c ?? '';
      if (/[tkg]/.test(cons)) {
        soma.gain.setTargetAtTime(0, Z(ts - .06), .008); // fecha a boca antes da consoante
        const tipo: BiquadFilterType = cons.includes('t') ? 'highpass' : 'bandpass', fq = cons.includes('t') ? 3400 : cons.includes('k') ? 1900 : 750;
        sopro(c, d, { tipo, f: fq, q: 1.4, t: Z(ts - .022), dur: .028, vol: .05 + grito * .05, ataque: .001, pan });
      }
      if (cons.includes('s')) sopro(c, d, { tipo: 'highpass', f: 4800, t: Z(ts - .1), dur: .1, vol: .05, ataque: .03, pan });
      soma.gain.setTargetAtTime(pico, ts, sorte(.018, .045));
      if (cons.includes('r')) { soma.gain.setTargetAtTime(pico * .2, ts + .03, .005); soma.gain.setTargetAtTime(pico, ts + .052, .01); }
      // só solta se a próxima sílaba não emendar (canto ligado não pode ser cortado)
      if (prox === undefined || prox > ts + s.d) soma.gain.setTargetAtTime(0, ts + s.d, sorte(.05, .1));
      primeira = false;
    }
    [...oscs, vib, der].forEach((x) => { x.start(t0); x.stop(fim + .3); }); [ar, jit].forEach((x) => { x.start(t0, Math.random() * 2); x.stop(fim + .3); });
  }
}

/** O ronco da massa: ruído com as vogais da multidão, respirando devagar, em estéreo largo. */
function ronco(c: Ctx, d: AudioNode, t: number, dur: number, vol: number, brilho = .5) {
  ([[-.8, 420], [.8, 470], [-.3, 1050], [.35, 1150], [0, 2300]] as const).forEach(([pan, fq], k) => {
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
    s.buffer = ruido(c); s.loop = true; f.type = 'bandpass'; f.frequency.value = fq * (1 + brilho * .25); f.Q.value = .9 + k * .25;
    const v = vol * [1, 1, .55, .55, .22 + brilho * .2][k];
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.4, dur * .2)); g.gain.setValueAtTime(v, t + dur - Math.min(.4, dur * .2)); g.gain.linearRampToValueAtTime(.0001, t + dur);
    l.frequency.value = sorte(.08, .3); lg.gain.value = v * .35; l.connect(lg); lg.connect(g.gain);
    s.connect(f); f.connect(g); pos(c, g, d, pan); s.start(t, Math.random() * 2); s.stop(t + dur + .05); l.start(t); l.stop(t + dur + .05);
  });
}
/** Assobio de torcedor ("fiu-fiu"). */
function assobio(c: Ctx, d: AudioNode, t: number, vol: number, pan: number) {
  const f = sorte(2100, 3000), duplo = Math.random() < .5;
  tom(c, d, { f: f * .85, ate: f * 1.12, t, dur: .16, vol, ataque: .02, curva: .1, pan });
  if (duplo) tom(c, d, { f: f * 1.1, ate: f * .8, t: t + .2, dur: .3, vol: vol * .9, ataque: .02, curva: .25, pan });
}

/** Naipe de metais sintetizado (três serrilhadas desafinadas com o "blat" do filtro abrindo). */
function metal(c: Ctx, d: AudioNode, f: number, t: number, dur: number, vol: number, pan = 0, brilho = 3800) {
  const g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.2;
  lp.frequency.setValueAtTime(500, t); lp.frequency.exponentialRampToValueAtTime(brilho, t + .05); lp.frequency.exponentialRampToValueAtTime(brilho * .4, t + Math.min(.5, dur));
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .03); g.gain.setValueAtTime(vol * .8, t + Math.max(.04, dur - .12)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  [-9, 0, 8].forEach((dt) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt + sorte(-3, 3); o.connect(lp); o.start(t); o.stop(t + dur + .05); });
  lp.connect(g); pos(c, g, d, pan);
}
/** Cordas: serrilhadas desafinadas, ataque lento, filtro escuro (o "tapete" por baixo da fanfarra). */
function cordas(c: Ctx, d: AudioNode, f: number, t: number, dur: number, vol: number, pan = 0) {
  const g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; lp.Q.value = .5;
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .25); g.gain.setValueAtTime(vol, t + dur - .4); g.gain.linearRampToValueAtTime(.0001, t + dur);
  const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 5.2; vg.gain.value = 7; vib.connect(vg);
  [-12, -4, 5, 11].forEach((dt) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; vg.connect(o.detune); o.connect(lp); o.start(t); o.stop(t + dur + .05); });
  vib.start(t); vib.stop(t + dur + .05); lp.connect(g); pos(c, g, d, pan);
}
/** Prato de ataque (crash). */
function prato(c: Ctx, d: AudioNode, t: number, vol: number, dur = 1.8) {
  sopro(c, d, { tipo: 'highpass', f: 6000, ate: 3800, t, dur, vol, ataque: .002, pan: -.3 });
  sopro(c, d, { tipo: 'bandpass', f: 4200, q: .6, t, dur: dur * .7, vol: vol * .7, ataque: .002, pan: .3 });
}

// ---------------------------------------------------------------------------------------------------------------
// RECEITAS do banco de amostras: cada uma é "gravada" em segundo plano com variações.
type Receita = { dur: number; variantes: number; taxa: number; pico: number; loop?: boolean; montar: (c: Ctx, d: AudioNode, v: number) => void };
const silabasBalbucio = (dur: number) => {
  const vs = Object.keys(VOGAIS) as Vogal[], cs = ['', '', 't', 'k', 'g', 'l', 's', 'r', ''], s: Silaba[] = [];
  for (let t = Math.random() * .4; t < dur;) {
    const d = sorte(.09, .26); s.push({ t, d, v: vs[Math.floor(Math.random() * vs.length)], p: sorte(.85, 1.22), c: cs[Math.floor(Math.random() * cs.length)], vol: sorte(.5, 1) });
    t += d + (Math.random() < .18 ? sorte(.4, 1.1) : sorte(.02, .12));
  }
  return s;
};
export const _receitas: Record<string, Receita> = {
  /** BOOM de meteoro: estalo, grave saturado, explosão estéreo, chão tremendo, terra caindo e o eco da arquibancada. */
  boom: {
    dur: 2.8, variantes: 3, taxa: 32000, pico: 0.95, montar: (c, d, v) => {
      const k = [1, .9, 1.12][v];
      sopro(c, d, { tipo: 'highpass', f: 1100 * k, t: 0, dur: .045, vol: .9, ataque: .0006 });
      sopro(c, d, { tipo: 'bandpass', f: 2000 * k, q: .7, t: 0, dur: .1, vol: .55, ataque: .0008 });
      graveSat(c, d, { de: 125 * k, ate: 36, t: 0, dur: 1.5, vol: 1, k: 6, corte: 1500 });
      graveSat(c, d, { de: 70 * k, ate: 30, t: .004, dur: 1.3, vol: .7, k: 3, corte: 600 });
      // explosão em dois canais independentes: a nuvem de terra "abre" no estéreo
      sopro(c, d, { tipo: 'lowpass', f: 6000, ate: 120, q: .5, t: 0, dur: 2.3, vol: .7, ataque: .003, pan: -.55 });
      sopro(c, d, { tipo: 'lowpass', f: 5200, ate: 110, q: .5, t: .006, dur: 2.2, vol: .7, ataque: .003, pan: .55 });
      sopro(c, d, { tipo: 'bandpass', f: 420, ate: 120, q: .7, t: .02, dur: 1.7, vol: .55, ataque: .015 });
      // chão tremendo: ronco grave que chacoalha
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), am = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      s.buffer = ruido(c); f.type = 'lowpass'; f.frequency.setValueAtTime(800, .03); f.frequency.exponentialRampToValueAtTime(160, 1.8);
      g.gain.setValueAtTime(.0001, .03); g.gain.exponentialRampToValueAtTime(.7, .05); g.gain.exponentialRampToValueAtTime(.0001, 1.9);
      lfo.frequency.setValueAtTime(26, .03); lfo.frequency.linearRampToValueAtTime(12, 1.9); am.gain.value = .55; lg.gain.value = .45;
      lfo.connect(lg); lg.connect(am.gain); s.connect(f); f.connect(am); am.connect(g); g.connect(d); s.start(.03, Math.random()); s.stop(2); lfo.start(.03); lfo.stop(2);
      // torrões de terra e grama caindo, espalhados no estéreo
      for (let i = 0; i < 26; i++) { const q = .1 + Math.pow(Math.random(), 1.5) * 1.1; sopro(c, d, { tipo: 'bandpass', f: sorte(900, 3800), q: 2.5, t: q, dur: sorte(.015, .05), vol: sorte(.04, .13) * (1 - q * .5), ataque: .001, pan: sorte(-.9, .9) }); }
      // a explosão volta das arquibancadas (eco de estádio)
      sopro(c, d, { tipo: 'lowpass', f: 1800, ate: 200, t: .19, dur: .9, vol: .16, ataque: .01, pan: -.7 });
      sopro(c, d, { tipo: 'lowpass', f: 1500, ate: 180, t: .31, dur: .9, vol: .1, ataque: .01, pan: .7 });
    },
  },
  /** Baque leve (arrastar e soltar um card). */
  baque: {
    dur: .5, variantes: 3, taxa: 32000, pico: 0.8, montar: (c, d, v) => {
      sopro(c, d, { tipo: 'bandpass', f: 2200 + v * 300, q: .9, t: 0, dur: .025, vol: .35, ataque: .001 });
      graveSat(c, d, { de: 120 + v * 10, ate: 50, t: 0, dur: .32, vol: .6, k: 3, corte: 900 });
      sopro(c, d, { tipo: 'lowpass', f: 900, ate: 200, t: 0, dur: .2, vol: .3, ataque: .002 });
    },
  },
  /** Reação da arquibancada a uma jogada: "UÔÔ!", "ÊÊÊ!", "Ô-Ô!". */
  grito: {
    dur: 2, variantes: 3, taxa: 24000, pico: 0.7, montar: (c, d, v) => {
      const sil: Silaba[][] = [
        [{ t: 0, d: .3, v: 'u', p: 1 }, { t: .22, d: .9, v: 'o', p: 1.28, pFim: 1.15 }],
        [{ t: 0, d: 1.1, v: 'é', p: 1.18, pFim: 1.32 }],
        [{ t: 0, d: .25, v: 'o', p: 1.1 }, { t: .3, d: .85, v: 'ó', p: 1.3, pFim: 1.18 }],
      ];
      coro(c, d, { sil: sil[v], f0: 165, secoes: 14, vozes: 2, espalha: .09, grito: .8, vol: .22, solto: .05 });
      ronco(c, d, 0, 1.5, .16, .7);
    },
  },
  /** "UUUUH" da torcida (quase / errou). */
  uuuh: {
    dur: 1.9, variantes: 2, taxa: 24000, pico: 0.6, montar: (c, d, v) => {
      coro(c, d, { sil: [{ t: 0, d: 1.3, v: 'u', v2: v ? 'o' : undefined, p: 1.35, pFim: .82 }], f0: 160, secoes: 14, vozes: 2, espalha: .12, grito: .5, vol: .22 });
      ronco(c, d, 0, 1.4, .1, .3);
    },
  },
  /** "GOOOOOOL!" de estádio inteiro, com assobios. */
  gol: {
    dur: 4.6, variantes: 1, taxa: 24000, pico: 0.9, montar: (c, d) => {
      coro(c, d, { sil: [{ t: 0, d: 2.9, v: 'o', c: 'g', p: 1.1, pFim: 1.38 }, { t: 2.95, d: .55, v: 'u', c: 'l', p: 1.2, pFim: .95, vol: .7 }], f0: 160, secoes: 20, vozes: 2, espalha: .14, grito: 1, vol: .2, agudas: .3 });
      ronco(c, d, 0, 4.2, .28, 1);
      for (let i = 0; i < 7; i++) assobio(c, d, sorte(.4, 3.6), sorte(.02, .05), sorte(-.9, .9));
      for (let i = 0; i < 90; i++) palma(c, d, sorte(.8, 4), sorte(.02, .06), sorte(-.9, .9));
    },
  },
  /** "OOOO-LÉÉ!" (capitão, herói). */
  ole: {
    dur: 2.1, variantes: 1, taxa: 24000, pico: 0.7, montar: (c, d) => {
      coro(c, d, { sil: [{ t: 0, d: .6, v: 'o', p: 1 }, { t: .62, d: .9, v: 'é', c: 'l', p: 1.34, pFim: 1.26 }], f0: 160, secoes: 16, vozes: 2, espalha: .06, grito: .75, vol: .2 });
      ronco(c, d, 0, 1.8, .12, .6);
    },
  },
  /** "TI-GRE! TI-GRE!" com palmas no meio. */
  tigre: {
    dur: 2.6, variantes: 1, taxa: 24000, pico: 0.7, montar: (c, d) => {
      const sil: Silaba[] = [];
      [0, 1.2].forEach((b) => { sil.push({ t: b, d: .17, v: 'i', c: 't', p: 1.25 }, { t: b + .3, d: .42, v: 'e', c: 'gr', p: 1.1, pFim: 1.04 }); });
      coro(c, d, { sil, f0: 160, secoes: 16, vozes: 2, espalha: .035, grito: .9, vol: .22, solto: .015 });
      [.75, .9, 1.95, 2.1].forEach((b) => { for (let i = 0; i < 14; i++) palma(c, d, b + Math.random() * .02, sorte(.03, .07), sorte(-.8, .8)); });
    },
  },
  /** Aplausos e vibração. */
  aplausos: {
    dur: 2.8, variantes: 2, taxa: 24000, pico: 0.6, montar: (c, d) => {
      for (let i = 0; i < 170; i++) { const t = Math.pow(Math.random(), 1.5) * 2.3; palma(c, d, t, sorte(.02, .07) * (1 - t * .25), sorte(-.95, .95)); }
      for (let i = 0; i < 3; i++) assobio(c, d, sorte(.1, 1.5), sorte(.02, .04), sorte(-.9, .9));
      ronco(c, d, 0, 2.4, .08, .6);
    },
  },
  /** Murmúrio de estádio (loop): conversas soltas, gente gritando um nome, palmas esparsas. */
  murmurio: {
    dur: 8, variantes: 1, taxa: 24000, pico: 0.45, loop: true, montar: (c, d) => {
      for (let k = 0; k < 10; k++) coro(c, d, { sil: silabasBalbucio(9), f0: sorte(120, 175), secoes: 1, vozes: 1, espalha: 0, largura: 1, grito: .25, vol: .055, agudas: .3 });
      ronco(c, d, 0, 9, .2, .2);
      for (let i = 0; i < 24; i++) palma(c, d, sorte(0, 9), sorte(.008, .025), sorte(-.95, .95));
      for (let i = 0; i < 2; i++) assobio(c, d, sorte(.5, 8), .012, sorte(-.9, .9));
    },
  },
  /** Torcida empolgada (loop): "ôôô", "êêê" que sobem e descem, assobios. */
  empolgada: {
    dur: 6, variantes: 1, taxa: 24000, pico: 0.6, loop: true, montar: (c, d) => {
      const vs: Vogal[] = ['o', 'é', 'a', 'o', 'u', 'ó'];
      for (let k = 0; k < 10; k++) {
        const sil: Silaba[] = []; for (let t = Math.random() * .8; t < 7;) { const dd = sorte(.6, 1.6); sil.push({ t, d: dd, v: vs[Math.floor(Math.random() * vs.length)], p: sorte(1, 1.3), pFim: sorte(1.05, 1.4), vol: sorte(.6, 1) }); t += dd + sorte(.1, .8); }
        coro(c, d, { sil, f0: 160, secoes: 2, vozes: 2, espalha: .1, grito: .8, vol: .1 });
      }
      ronco(c, d, 0, 7, .26, .8);
      for (let i = 0; i < 6; i++) assobio(c, d, sorte(0, 6.8), sorte(.015, .03), sorte(-.9, .9));
      for (let i = 0; i < 60; i++) palma(c, d, sorte(0, 7), sorte(.01, .035), sorte(-.95, .95));
    },
  },
  /** Charanga (loop de 2 compassos a 100 bpm): surdo, caixa, palmas no tempo e o canto "TI-GRE!". */
  charanga: {
    dur: 4.8, variantes: 1, taxa: 32000, pico: 0.7, loop: true, montar: (c, d) => {
      const passo = .15;
      for (let b = 0; b < 32 + 2; b++) {
        const t = b * passo, s = b % 16;
        if ([0, 8].includes(s)) graveSat(c, d, { de: 82, ate: 52, t, dur: .45, vol: .7, k: 3, corte: 700 });
        if ([3, 11, 14].includes(s)) graveSat(c, d, { de: 95, ate: 72, t, dur: .16, vol: .4, k: 2.5, corte: 700 });
        if ([4, 12].includes(s)) graveSat(c, d, { de: 88, ate: 58, t, dur: .35, vol: .55, k: 3, corte: 700 });
        sopro(c, d, { tipo: 'highpass', f: 2300, t: t + Math.random() * .006, dur: .06, vol: s % 4 === 2 ? .09 : .045, ataque: .001, pan: .25 }); // caixa
        if ([4, 12].includes(s)) for (let i = 0; i < 10; i++) palma(c, d, t + Math.random() * .025, sorte(.03, .06), sorte(-.8, .8));
      }
      const sil: Silaba[] = [];
      [0, 2.4].forEach((b) => sil.push({ t: b, d: .17, v: 'i', c: 't', p: 1.25, vol: .8 }, { t: b + .3, d: .45, v: 'e', c: 'gr', p: 1.1, vol: .8 }, { t: b + 1.2, d: .17, v: 'i', c: 't', p: 1.25, vol: .8 }, { t: b + 1.5, d: .45, v: 'e', c: 'gr', p: 1.1, vol: .8 }));
      sil.push({ t: 4.8, d: .17, v: 'i', c: 't', p: 1.25, vol: .8 }, { t: 5.1, d: .3, v: 'e', c: 'gr', p: 1.1, vol: .8 });
      coro(c, d, { sil, f0: 160, secoes: 12, vozes: 2, espalha: .04, grito: .85, vol: .13, solto: .02 });
      ronco(c, d, 0, 5.8, .14, .7);
    },
  },
  /** Fanfarra de metais "ta-ta-TAAA" com tímpano e prato (vitória, subida de nível). */
  fanfarra: {
    dur: 2.6, variantes: 1, taxa: 32000, pico: 0.8, montar: (c, d) => {
      [392, 523.3].forEach((f, i) => metal(c, d, f, 0, .12, .06, i ? .3 : -.3));
      [392, 523.3].forEach((f, i) => metal(c, d, f, .15, .12, .06, i ? .3 : -.3));
      [261.6, 329.6, 392, 523.3, 659.3].forEach((f, i) => metal(c, d, f, .3, 1.7, .055, (i - 2) * .25));
      graveSat(c, d, { de: 100, ate: 70, t: .3, dur: .9, vol: .6, k: 2.5, corte: 900 });
      sopro(c, d, { tipo: 'highpass', f: 5000, ate: 3500, t: .3, dur: 1.8, vol: .12, ataque: .002 });
      sopro(c, d, { tipo: 'bandpass', f: 300, q: .7, t: .3, dur: .25, vol: .3 });
    },
  },
  /** Fanfarra épica de patente: rufar de tímpano, "ta-ta-TAAA" de metais, cordas, prato e grave. */
  patente: {
    dur: 3.4, variantes: 1, taxa: 32000, pico: 0.85, montar: (c, d) => {
      for (let i = 0; i < 10; i++) { const t = .5 * (1 - Math.pow(1 - i / 10, 1.6)); graveSat(c, d, { de: 105, ate: 82, t, dur: .25, vol: .18 + i * .05, k: 2, corte: 800 }); }
      const T = .25;
      [[392, 523.3], [392, 523.3]].forEach((par, k) => par.forEach((f, i) => metal(c, d, f, T + k * .15, .12, .06, i ? .35 : -.35, 4200)));
      [261.6, 329.6, 392, 523.3, 659.3, 784].forEach((f, i) => metal(c, d, f, T + .3, 2.2, .05, (i - 2.5) * .22, 4200));
      [130.8, 196, 261.6, 329.6].forEach((f, i) => cordas(c, d, f, T + .3, 2.4, .035, (i - 1.5) * .4));
      graveSat(c, d, { de: 90, ate: 45, t: T + .3, dur: 1.4, vol: .8, k: 3, corte: 900 });
      prato(c, d, T + .3, .16, 2.2);
      for (let i = 0; i < 6; i++) sino(c, d, { f: [1568, 2093, 2349, 2637, 3136, 2093][i], t: T + .45 + i * .06, dur: .6, vol: .04, razao: 2.01, brilho: .6, pan: sorte(-.7, .7) });
    },
  },
  /** Stinger curto de XP: arpejo de metais subindo até um acorde brilhante, com purpurina. */
  xp: {
    dur: 1.3, variantes: 2, taxa: 32000, pico: 0.75, montar: (c, d, v) => {
      const raiz = v ? 293.7 : 261.6, notas = [1, 1.26, 1.5, 2].map((k) => raiz * k);
      notas.forEach((f, i) => metal(c, d, f, i * .055, .09, .05, (i - 1.5) * .3, 4500));
      [1, 1.26, 1.5, 2, 2.52].forEach((k, i) => metal(c, d, raiz * k, .24, .75, .04, (i - 2) * .3, 4500));
      graveSat(c, d, { de: 110, ate: 60, t: .24, dur: .5, vol: .4, k: 2.5, corte: 800 });
      for (let i = 0; i < 5; i++) sino(c, d, { f: [1568, 2093, 2637, 3136, 2349][i] * (v ? 1.12 : 1), t: .28 + i * .05, dur: .45, vol: .045, razao: 2.01, brilho: .6, pan: sorte(-.7, .7) });
    },
  },
  /** "Match ready": subida de ar, batida forte, acorde enérgico com duas pulsadas. */
  pronto: {
    dur: 1.9, variantes: 1, taxa: 32000, pico: 0.8, montar: (c, d) => {
      sopro(c, d, { tipo: 'bandpass', f: 400, ate: 5000, q: 1.1, t: 0, dur: .42, vol: .18, ataque: .38, pan: -.5, panAte: .5 });
      const T = .42;
      graveSat(c, d, { de: 160, ate: 48, t: T, dur: .35, vol: .9, k: 4, corte: 1200 });
      sopro(c, d, { tipo: 'bandpass', f: 1800, q: .9, t: T, dur: .09, vol: .4, ataque: .001 });
      [261.6, 392, 523.3, 587.3, 659.3, 784].forEach((f, i) => metal(c, d, f, T, .2, .045, (i - 2.5) * .25, 5000));
      [261.6, 392, 523.3, 587.3, 659.3, 784].forEach((f, i) => metal(c, d, f, T + .3, 1, .045, (i - 2.5) * .25, 5000));
      graveSat(c, d, { de: 140, ate: 50, t: T + .3, dur: .3, vol: .6, k: 3, corte: 1000 });
      prato(c, d, T + .3, .08, 1.2);
    },
  },
  /** Bola na rede: a batida da bola, a rede balançando (centenas de fios) e o "swish". */
  rede: {
    dur: 1.1, variantes: 2, taxa: 32000, pico: 0.8, montar: (c, d, v) => {
      graveSat(c, d, { de: 150 + v * 15, ate: 70, t: 0, dur: .15, vol: .45, k: 2.5, corte: 900 }); // bola batendo
      sopro(c, d, { tipo: 'highpass', f: 5500, ate: 2200, q: .6, t: .01, dur: .45, vol: .22, ataque: .02 });  // swish
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), am = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      s.buffer = ruido(c); f.type = 'bandpass'; f.frequency.value = 3200 + v * 400; f.Q.value = .9;
      g.gain.setValueAtTime(.0001, .02); g.gain.exponentialRampToValueAtTime(.35, .05); g.gain.exponentialRampToValueAtTime(.0001, .95);
      l.type = 'square'; l.frequency.setValueAtTime(48, .02); l.frequency.linearRampToValueAtTime(22, .9); am.gain.value = .5; lg.gain.value = .5; l.connect(lg); lg.connect(am.gain);
      s.connect(f); f.connect(am); am.connect(g); g.connect(d); s.start(.02, Math.random()); s.stop(1); l.start(.02); l.stop(1);
      for (let i = 0; i < 40; i++) { const t = .03 + Math.pow(Math.random(), 1.4) * .6; sopro(c, d, { tipo: 'bandpass', f: sorte(2500, 6000), q: 3, t, dur: .006, vol: sorte(.03, .08) * (1 - t), ataque: .0005, pan: sorte(-.5, .5) }); }
    },
  },
  /** Rugido curto da arquibancada (acerto): massa explodindo, com assobios e palmas. */
  rugido: {
    dur: 3, variantes: 2, taxa: 24000, pico: 0.8, montar: (c, d, v) => {
      coro(c, d, { sil: [{ t: 0, d: 1.9, v: v ? 'é' : 'a', p: 1.15, pFim: 1.35 }], f0: 165, secoes: 18, vozes: 2, espalha: .1, grito: 1, vol: .2, agudas: .3 });
      ronco(c, d, 0, 2.6, .3, 1);
      for (let i = 0; i < 4; i++) assobio(c, d, sorte(.3, 2), sorte(.02, .045), sorte(-.9, .9));
      for (let i = 0; i < 70; i++) palma(c, d, sorte(.4, 2.6), sorte(.02, .06), sorte(-.9, .9));
    },
  },
  /** Apito curto de árbitro: a bolinha faz a nota tremer. */
  apito: {
    dur: .45, variantes: 2, taxa: 32000, pico: 0.6, montar: (c, d, v) => {
      const o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), am = c.createGain(), ag = c.createGain(), g = c.createGain(), dur = .3;
      o.frequency.value = 2700 + v * 120; lfo.frequency.value = 29 + v * 4; lg.gain.value = 150; ag.gain.value = .35; am.gain.value = .65;
      lfo.connect(lg); lg.connect(o.frequency); lfo.connect(ag); ag.connect(am.gain);
      g.gain.setValueAtTime(.0001, 0); g.gain.exponentialRampToValueAtTime(.5, .015); g.gain.setValueAtTime(.5, dur - .04); g.gain.exponentialRampToValueAtTime(.0001, dur);
      o.connect(am); am.connect(g); g.connect(d); o.start(0); lfo.start(0); o.stop(dur + .05); lfo.stop(dur + .05);
      sopro(c, d, { tipo: 'bandpass', f: 2900, q: 2, t: 0, dur, vol: .2, ataque: .015 });
      tom(c, d, { f: 5400, t: 0, dur, vol: .04, ataque: .015 });
    },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// BANCO: gravação em segundo plano, uma receita por vez, na ordem de prioridade.
const banco: Record<string, AudioBuffer[]> = {};
const fila: string[] = [], prontos = new Set<string>(), avisos: Record<string, (() => void)[]> = {};
let gravando = false;
const PRIORIDADE = ['xp', 'pronto', 'apito', 'rede', 'rugido', 'boom', 'grito', 'murmurio', 'patente', 'gol', 'empolgada', 'aplausos', 'charanga', 'baque', 'fanfarra', 'ole', 'uuuh', 'tigre'];

/** Grava uma receita fora do tempo real e devolve as variações. Funciona também no Node (testes). */
export async function _gravar(nome: string, OAC: typeof OfflineAudioContext): Promise<AudioBuffer[]> {
  const r = _receitas[nome], extra = r.loop ? 1 : 0, saida: AudioBuffer[] = [];
  for (let v = 0; v < r.variantes; v++) {
    const n = Math.ceil((r.dur + extra) * r.taxa), oc = new OAC(2, n, r.taxa);
    const g = oc.createGain(); g.connect(oc.destination); r.montar(oc, g, v);
    const b = await new Promise<AudioBuffer>((ok, erro) => { oc.oncomplete = (e) => ok(e.renderedBuffer); const p = oc.startRendering(); if (p && typeof p.then === 'function') p.then(ok, erro); });
    const final = r.loop ? emLoop(b, r.dur, extra) : b;
    // normaliza: toda amostra sai do banco com o mesmo pico, a mixagem decide o volume
    let pk = 0; for (let ch = 0; ch < 2; ch++) { const x = final.getChannelData(ch); for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > pk) pk = a; } }
    if (pk > 0) { const k = r.pico / pk; for (let ch = 0; ch < 2; ch++) { const x = final.getChannelData(ch); for (let i = 0; i < x.length; i++) x[i] *= k; } }
    saida.push(final);
  }
  return saida;
}
/** Emenda o fim no começo (cruzamento de potência igual) para o loop girar sem clique. */
function emLoop(b: AudioBuffer, dur: number, extra: number) {
  const sr = b.sampleRate, n = Math.floor(dur * sr), x = Math.floor(extra * sr), out = ctx ? ctx.createBuffer(2, n, sr) : new AudioBuffer({ numberOfChannels: 2, length: n, sampleRate: sr });
  for (let ch = 0; ch < 2; ch++) {
    const a = b.getChannelData(ch), o = out.getChannelData(ch); o.set(a.subarray(0, n));
    for (let i = 0; i < x && i < n; i++) { const k = i / x; o[i] = a[i] * Math.sin(k * Math.PI / 2) + a[n + i] * Math.cos(k * Math.PI / 2); }
  }
  return out;
}
function preparar(nomes: string[]) {
  for (const n of nomes) if (!prontos.has(n) && !fila.includes(n)) fila.push(n);
  fila.sort((a, b) => PRIORIDADE.indexOf(a) - PRIORIDADE.indexOf(b));
  if (!gravando) proxima();
}
function proxima() {
  const nome = fila.shift(); if (!nome) { gravando = false; return; }
  gravando = true;
  const OAC = window.OfflineAudioContext ?? (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  if (!OAC) { gravando = false; return; }
  // dá respiro à tela entre uma gravação e outra
  const depois = (f: () => void) => { const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: object) => void }).requestIdleCallback; if (ric) ric(f, { timeout: 400 }); else setTimeout(f, 30); };
  _gravar(nome, OAC).then((b) => { banco[nome] = b; prontos.add(nome); (avisos[nome] ?? []).forEach((f) => f()); delete avisos[nome]; })
    .catch(() => { /* fica sem esse som */ }).finally(() => depois(proxima));
}
/** Quanto do banco já foi gravado (0–1). */
export function bancoPronto() { return prontos.size / PRIORIDADE.length; }
/** Só para testes: põe no banco amostras já gravadas. */
export function _carregar(nome: string, b: AudioBuffer[]) { banco[nome] = b; prontos.add(nome); }
function quandoPronto(nome: string, f: () => void) { if (prontos.has(nome)) f(); else { (avisos[nome] ??= []).push(f); preparar([nome]); } }

const ultimaVar: Record<string, number> = {};
type Toque = { canal?: Canal; vol?: number; pan?: number; taxa?: number; em?: number; sala?: number; estadio?: number; loop?: boolean };
/** Toca um buffer num canal, com variação leve de altura e volume, posição e eco. */
function tocarBuffer(b: AudioBuffer, o: Toque = {}) {
  if (!ctx || !mix) return null;
  const t = ctx.currentTime + (o.em ?? 0), s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = b; s.playbackRate.value = (o.taxa ?? 1) * (o.loop ? 1 : varia(1, .025)); s.loop = !!o.loop;
  g.gain.value = (o.vol ?? 1) * (o.loop ? 1 : sorte(.9, 1.05));
  s.connect(g); pos(ctx, g, mix.canais[o.canal ?? 'sfx'], o.pan);
  if (o.sala) { const e = ctx.createGain(); e.gain.value = o.sala; g.connect(e); e.connect(mix.sala); }
  if (o.estadio) { const e = ctx.createGain(); e.gain.value = o.estadio; g.connect(e); e.connect(mix.estadio); }
  s.start(t, o.loop ? Math.random() * b.duration : 0);
  return { s, g };
}
/** Toca uma amostra do banco sorteando uma variação diferente da última. */
function amostra(nome: string, o: Toque = {}) {
  if (!ctx || !mix) return null;
  const vs = banco[nome]; if (!vs?.length) { preparar([nome]); return null; }
  let i = Math.floor(Math.random() * vs.length); if (vs.length > 1 && i === ultimaVar[nome]) i = (i + 1) % vs.length; ultimaVar[nome] = i;
  return tocarBuffer(vs[i], o);
}

// ---------------------------------------------------------------------------------------------------------------
// ARQUIVOS OPCIONAIS: gravações reais em /public/sounds. Se o arquivo existir, ele toca no lugar do som criado no
// código; se não existir (ou não carregar), o jogo usa o som sintetizado. Nada quebra se a pasta estiver vazia.
export const ARQUIVOS = {
  rugido: '/sounds/torcida-rugido.mp3',      // explosão curta da arquibancada (gol, acerto)
  ambiente: '/sounds/torcida-ambiente.mp3',  // murmúrio de estádio em loop (escalação, Time dos Sonhos)
  rede: '/sounds/rede.mp3',                  // bola estufando a rede
  apito: '/sounds/apito-curto.mp3',          // apito curto do árbitro (erro, alerta)
  apitoFinal: '/sounds/apito-final.mp3',     // apito final, longo ou triplo (fim da entrada em campo)
  impacto: '/sounds/impacto-curto.mp3',      // batida curta e seca (encaixe do jogador, capitão, herói)
  transicao: '/sounds/transicao.mp3',        // whoosh de troca de tela
  aba: '/sounds/aba.mp3',                    // swoosh curtinho de troca de aba
  especial: '/sounds/especial.mp3',          // impacto sci-fi grave (carta especial: capitão e herói)
  boom: '/sounds/boom.mp3',                  // impacto de meteoro (entrada em campo)
  rugidoTigre: '/sounds/rugido-tigre.mp3',   // rugido curto de tigre (Time dos Sonhos completo, patente Imortal, fim da entrada)
  cravar: '/sounds/cravar.mp3',              // batida seca de cravar palpite de boato
} as const;
type Arquivo = keyof typeof ARQUIVOS;
const arquivos: Partial<Record<Arquivo, AudioBuffer>> = {};
let arquivosBuscados = false;
function decodificar(c: AudioContext, ab: ArrayBuffer) {
  return new Promise<AudioBuffer>((ok, erro) => { const p = c.decodeAudioData(ab, ok, erro); if (p && typeof p.then === 'function') p.then(ok, erro); });
}
function buscarArquivos() {
  if (arquivosBuscados || !ctx) return; arquivosBuscados = true; const c = ctx;
  (Object.keys(ARQUIVOS) as Arquivo[]).forEach((nome) => {
    fetch(ARQUIVOS[nome], { cache: 'force-cache' })
      .then((r) => (r.ok && (r.headers.get('content-type') ?? '').startsWith('audio') ? r.arrayBuffer() : null))
      .then((ab) => (ab ? decodificar(c, ab) : null))
      .then((b) => { if (b) arquivos[nome] = b; })
      .catch(() => { /* sem o arquivo: fica o som do código */ });
  });
}
/** Toca o arquivo real se existir; devolve false para o chamador usar o som sintetizado. */
function arquivo(nome: Arquivo, o: Toque = {}) { const b = arquivos[nome]; return b ? !!tocarBuffer(b, o) : false; }
/** Só para testes: injeta uma gravação já decodificada. */
export function _arquivo(nome: Arquivo, b: AudioBuffer) { arquivos[nome] = b; }
/** Quais arquivos de /public/sounds foram encontrados (para a página de prévia). */
export function arquivosEncontrados() { return (Object.keys(ARQUIVOS) as Arquivo[]).filter((n) => arquivos[n]); }

// ---------------------------------------------------------------------------------------------------------------
// MIXAGEM E ESPAÇO
/** Resposta de um estádio aberto: reflexões das arquibancadas nos primeiros 120 ms e cauda longa que escurece. */
function respostaEstadio(c: Ctx, dur: number, curta: boolean) {
  const sr = c.sampleRate, n = Math.floor(sr * dur), ir = c.createBuffer(2, n, sr), pre = Math.floor(sr * (curta ? .005 : .022));
  for (let ch = 0; ch < 2; ch++) {
    const x = ir.getChannelData(ch); let escuro = 0;
    for (let i = pre; i < n; i++) {
      const t = (i - pre) / sr, r = Math.random() * 2 - 1;
      escuro = escuro * .9 + r * .1; // parte grave (decai devagar)
      const brilho = r * Math.exp(-t * (curta ? 9 : 4.2)), fundo = escuro * 2.4 * Math.exp(-t * (curta ? 4.5 : 1.9));
      x[i] = (brilho * .55 + fundo) * Math.min(1, t * 60);
    }
    if (!curta) for (let k = 0; k < 14; k++) { const i = pre + Math.floor(sr * sorte(.012, .12)); if (i < n) x[i] += (Math.random() < .5 ? -1 : 1) * sorte(.25, .7) * (1 - k / 16); }
  }
  return ir;
}

/** Cria ou acorda o áudio. Precisa ser chamado dentro de um toque pelo menos uma vez. */
export function acordar() {
  if (typeof window === 'undefined' || !somLigado()) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      const c = new AC(); ctx = c;
      // master: limpa sub-grave inútil -> cola -> presença (caixinha de celular) -> tira chiado -> saturação macia -> limitador
      const soma = c.createGain(), hp = c.createBiquadFilter(), cola = c.createDynamicsCompressor(), presenca = c.createBiquadFilter(), ar = c.createBiquadFilter(), drive = c.createGain(), limite = c.createDynamicsCompressor(), saida = c.createGain();
      hp.type = 'highpass'; hp.frequency.value = 32; hp.Q.value = .6;
      cola.threshold.value = -8; cola.knee.value = 10; cola.ratio.value = 2; cola.attack.value = .01; cola.release.value = .25;
      presenca.type = 'peaking'; presenca.frequency.value = 2600; presenca.gain.value = 2.5; presenca.Q.value = .8;
      ar.type = 'highshelf'; ar.frequency.value = 9000; ar.gain.value = -6;
      drive.gain.value = 1;
      limite.threshold.value = -4; limite.knee.value = 2; limite.ratio.value = 20; limite.attack.value = .002; limite.release.value = .15;
      saida.gain.value = VOLUME_GERAL;
      soma.connect(hp); hp.connect(cola); cola.connect(presenca); presenca.connect(ar); ar.connect(drive); drive.connect(saturador(c, 1.3)); saturador(c, 1.3).connect(limite); limite.connect(saida); saida.connect(c.destination);
      const canal = (v: number, d: AudioNode = soma) => { const g = c.createGain(); g.gain.value = v; g.connect(d); return g; };
      const abaixo = canal(1); // ducking da torcida
      const canais = { ui: canal(.75), sfx: canal(.8), torcida: canal(.6, abaixo), musica: canal(.55) };
      // ecos
      const salaC = c.createConvolver(); salaC.buffer = respostaEstadio(c, .8, true); const sala = canal(1, salaC); salaC.connect(canal(.4));
      const estC = c.createConvolver(); estC.buffer = respostaEstadio(c, 3, false); const estHp = c.createBiquadFilter(); estHp.type = 'highpass'; estHp.frequency.value = 160;
      const estadio = canal(1, estHp); estHp.connect(estC); estC.connect(canal(.55));
      mix = { canais, abaixo, sala, estadio, saida };
      // começa a gravar o banco em segundo plano
      setTimeout(() => { buscarArquivos(); preparar(PRIORIDADE); }, 60);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}
/** Abaixa a torcida por um instante (o impacto ganha espaço) e devolve. */
function abaixar(quanto = .45, dur = .35) {
  if (!ctx || !mix) return; const t = ctx.currentTime, g = mix.abaixo.gain;
  g.cancelScheduledValues(t); g.setTargetAtTime(quanto, t, .012); g.setTargetAtTime(1, t + dur, .3);
}

/** Toca só se o som estiver ligado, com intervalo mínimo por efeito (evita metralhadora). */
const efeito = <A extends number[]>(nome: string, minimo: number, toca: (c: AudioContext, t: number, ...a: A) => void) => (...a: A) => {
  try {
    const c = acordar(); if (!c || !mix) return;
    const agora = performance.now(); if (agora - (ultimo[nome] ?? -1e9) < minimo) return; ultimo[nome] = agora;
    toca(c, c.currentTime, ...a);
  } catch { /* segue mudo */ }
};
const ui = () => mix!.canais.ui, sfx = () => mix!.canais.sfx;
const ecoSala = (no: AudioNode, v: number) => { if (!ctx || !mix) return; const g = ctx.createGain(); g.gain.value = v; no.connect(g); g.connect(mix.sala); };
/** Saída com eco: devolve um nó de entrada que vai seco para o canal e com um tanto para o eco escolhido. */
function via(canal: Canal, sala = 0, estadio = 0) {
  const g = ctx!.createGain(); g.connect(mix!.canais[canal]);
  if (sala) ecoSala(g, sala);
  if (estadio) { const e = ctx!.createGain(); e.gain.value = estadio; g.connect(e); e.connect(mix!.estadio); }
  return g;
}

/** Som ao passar o mouse nos botões (só computador): ligado, mas bem mais baixo que o toque. */
const HOVER = true;
const PENTA = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637];
let ultimoBoom = -1e9, ultimoGrito = -1e9;
function gritoTorcida(em: number, forca: number, pan = 0) {
  const agora = performance.now(); if (agora - ultimoGrito < 900) return; ultimoGrito = agora;
  amostra('grito', { canal: 'torcida', vol: .7 + forca * .5, em, pan: pan * .4, estadio: .35 });
  if (torcida) { subir(Math.min(1, torcida.nivel + .2 * forca), .1); setTimeout(() => voltarTorcida(1), (em + 1.4) * 1000); }
}

export const som = {
  // ===== CAMADA 1: UI táteis (menus e prancheta) =====
  /** Passar o mouse num botão (só em computador): micro-clique abafado, quase só sentido. */
  hover: efeito('hover', 70, (c, t) => {
    if (!HOVER) return;
    const d = via('ui');
    sopro(c, d, { tipo: 'lowpass', f: varia(1500, .08), q: .7, t, dur: .012, vol: .06, ataque: .0008 });
    tom(c, d, { f: varia(190, .05), ate: 140, t, dur: .03, vol: .06, ataque: .001 });
  }),
  /** Toque de interface: clique tátil macio e abafado (varia um tiquinho a cada toque). */
  toque: efeito('toque', 30, (c, t) => {
    const d = via('ui', .06);
    sopro(c, d, { tipo: 'lowpass', f: varia(2300, .06), q: .9, t, dur: .014, vol: .3, ataque: .0006 });
    tom(c, d, { f: varia(1150, .03), ate: 880, t, dur: .016, vol: .07, ataque: .001 });
    tom(c, d, { f: varia(210, .04), ate: 150, t, dur: .045, vol: .42, ataque: .0015 });
  }),
  /** Trocar de aba: deslize curto de card. */
  aba: efeito('aba', 120, (c, t) => {
    if (arquivo('aba', { canal: 'ui', vol: .06, sala: .08 })) return;
    const d = via('ui', .1);
    sopro(c, d, { tipo: 'bandpass', f: 900, ate: 3800, q: 1, t, dur: .14, vol: .45, ataque: .09, pan: -.4, panAte: .4 });
    sopro(c, d, { tipo: 'highpass', f: 3600, t: t + .12, dur: .025, vol: .2, ataque: .001, pan: .4 });
  }),
  /** Troca de tela: whoosh moderno de card deslizando, da esquerda para a direita, com o "tac" no fim. */
  transicao: efeito('transicao', 250, (c, t) => {
    if (arquivo('transicao', { canal: 'ui', vol: .3, sala: .1 })) return;
    const d = via('ui', .15);
    sopro(c, d, { tipo: 'bandpass', f: 350, ate: 3600, q: .9, t, dur: .26, vol: .13, ataque: .17, pan: -.7, panAte: .7 });
    sopro(c, d, { tipo: 'highpass', f: 4200, ate: 2000, t: t + .14, dur: .14, vol: .03, pan: .5 });
    sopro(c, d, { tipo: 'bandpass', f: 1600, q: 1, t: t + .25, dur: .02, vol: .07, ataque: .0008, pan: .6 });
    graveSat(c, d, { de: 95, ate: 55, t: t + .25, dur: .2, vol: .06, k: 2 });
  }),
  /** Card deslizando até a posição (antes do encaixe). pan = lado do campo. */
  deslize: efeito('deslize', 90, (c, t, pan = 0) => {
    sopro(c, via('ui', .08), { tipo: 'bandpass', f: 700, ate: 3200, q: 1.1, t, dur: .2, vol: .5, ataque: .15, pan: -pan * .4, panAte: pan * .7 });
  }),
  /** Encaixar jogador no campo (lock-in): batida grave, seca e satisfatória do card na prancheta. forca 0–1,5. */
  encaixe: efeito('encaixe', 40, (c, t, forca = 1, pan = 0) => {
    const d = via('sfx', .1), f = Math.min(1.5, Math.max(.3, forca));
    abaixar(.6, .15);
    // gravação de impacto, se existir, no lugar do tapa e do estalo; o grave do código fica por baixo dando peso
    if (!arquivo('impacto', { vol: .5 * f, pan: pan * .5, sala: .1 })) {
      sopro(c, d, { tipo: 'bandpass', f: varia(1350, .06), q: .8, t, dur: .022, vol: .3 * f, ataque: .0006, pan: pan * .5 }); // tapa do card
      sopro(c, d, { tipo: 'highpass', f: 3200, t, dur: .012, vol: .18 * f, ataque: .0005, pan: pan * .5 });                // estalo
    }
    graveSat(c, d, { de: varia(108, .04), ate: 42, t, dur: .3, vol: .8, k: 4, corte: 1000, saida: .32 * f });          // peso
    tom(c, d, { f: varia(230, .04), ate: 160, t, dur: .07, vol: .22 * f, ataque: .001, pan: pan * .5 });               // madeira
  }),
  /** Escolher o capitão: o encaixe mais pesado e a braçadeira brilhando. */
  capitao: efeito('capitao', 120, (c, t) => {
    som.encaixe(1.3);
    arquivo('especial', { vol: .35, sala: .1, estadio: .15 }); // carta especial ativada
    const d = via('musica', .3, .15);
    [659.3, 830.6, 987.8, 1318.5].forEach((f, i) => sino(c, d, { f, t: t + .06 + i * .06, dur: .6, vol: .11, razao: 3.5, brilho: 1, pan: (i - 1.5) * .3 }));
    for (let i = 0; i < 4; i++) sino(c, d, { f: varia([1568, 2093, 2349, 2637][i], .01), t: t + .28 + i * .045, dur: .35, vol: .035, razao: 2.01, brilho: .6, pan: sorte(-.7, .7) });
  }),
  /** Escolher o herói: encaixe e dois sinos subindo. */
  heroi: efeito('heroi', 120, (c, t) => {
    som.encaixe(1.1);
    arquivo('especial', { vol: .22, taxa: 1.08, sala: .1, estadio: .15 });
    const d = via('musica', .3);
    [784, 1174.7].forEach((f, i) => sino(c, d, { f, t: t + .08 + i * .08, dur: .55, vol: .13, razao: 3.5, brilho: 1 }));
  }),
  /** Contagem de pontos: cada passo sobe uma nota da pentatônica. */
  conta: efeito('conta', 45, (c, t, passo = 0) => { marimba(c, via('ui', .15), PENTA[Math.min(PENTA.length - 1, Math.max(0, Math.round(passo)))], t, .26, .32); }),
  /** Pop de bolha: escolhas rápidas. */
  pop: efeito('pop', 40, (c, t) => { const f = varia(880, .05); tom(c, via('ui', .1), { f: f * .55, ate: f * 1.35, t, dur: .1, curva: .045, vol: .22, ataque: .004 }); }),

  // ===== CAMADA 2: stingers e gamificação =====
  /** Ganhar XP: stinger curto de metais com brilho. */
  moeda: efeito('moeda', 400, (c, t) => {
    if (!amostra('xp', { canal: 'musica', vol: .45, sala: .2, estadio: .1 })) { const d = via('ui', .2); marimba(c, d, 1318.5, t, .22, .3); marimba(c, d, 1760, t + .075, .2, .45); }
  }),
  /** Subir de patente: fanfarra épica com rufar de tímpano, cordas e prato, e a arquibancada vibrando. */
  patente: efeito('patente', 1500, () => {
    abaixar(.6, .4);
    amostra('patente', { canal: 'musica', vol: .85, sala: .15, estadio: .25 });
    if (!arquivo('rugido', { canal: 'torcida', vol: .5, em: .9, estadio: .3 })) amostra('rugido', { canal: 'torcida', vol: .55, em: .9, estadio: .35 });
  }),
  /** Confirmar escalação / salvar time: acorde enérgico de "time pronto". */
  confirmar: efeito('confirmar', 300, (c, t) => {
    if (!amostra('pronto', { canal: 'musica', vol: .55, sala: .15, estadio: .15 })) { const d = via('ui', .3); [523.3, 659.3, 784].forEach((f, i) => marimba(c, d, f, t + i * .06, .2, .5, (i - 1) * .35)); }
  }),
  /** Vitória (completou o time, conquista): fanfarra épica e a arquibancada explodindo. */
  festa: efeito('festa', 600, () => {
    garantirTorcida(); subir(.85, .2); setTimeout(() => voltarTorcida(1.2), 3000);
    amostra('patente', { canal: 'musica', vol: .8, sala: .15, estadio: .25 });
    if (!arquivo('rugido', { canal: 'torcida', vol: .7, em: .85, estadio: .3 })) amostra('rugido', { canal: 'torcida', vol: .8, em: .85, estadio: .35 });
  }),

  // ===== CAMADA 3: matchday e foley =====
  /** Bola na rede. */
  rede: efeito('rede', 300, () => { if (!arquivo('rede', { vol: .9, sala: .1, estadio: .2 })) amostra('rede', { vol: .9, estadio: .25 }); }),
  /** Acerto no quiz: bola na rede e a arquibancada explode por um instante. */
  acerto: efeito('acerto', 800, () => {
    if (!arquivo('rede', { vol: .9, sala: .1, estadio: .2 })) amostra('rede', { vol: .9, estadio: .25 });
    if (!arquivo('rugido', { canal: 'torcida', vol: .8, em: .2, estadio: .3 })) amostra('rugido', { canal: 'torcida', vol: .85, em: .2, estadio: .35 });
  }),
  /** GOL: bola na rede, "GOOOOL!" do estádio, rugido e corneta. */
  gol: efeito('gol', 1500, () => {
    garantirTorcida(); subir(1, .12); setTimeout(() => voltarTorcida(1.4), 4200);
    abaixar(.6, .3);
    if (!arquivo('rede', { vol: 1, sala: .1, estadio: .25 })) amostra('rede', { vol: 1, estadio: .3 });
    if (!arquivo('rugido', { canal: 'torcida', vol: 1, em: .18, estadio: .35 })) { amostra('gol', { canal: 'torcida', vol: 1, em: .18, estadio: .45 }); amostra('rugido', { canal: 'torcida', vol: .6, em: .3, estadio: .35 }); }
  }),
  /** Erro / alerta: apito curto do árbitro. */
  errado: efeito('errado', 250, (c, t) => {
    if (arquivo('apito', { vol: .2, sala: .1, estadio: .3 }) || amostra('apito', { vol: .45, estadio: .35 })) return;
    tom(c, via('ui', .15), { f: 2700, t, dur: .25, vol: .08, ataque: .01 });
  }),
  /** Apito do árbitro. longo = apito final. */
  apito: efeito('apito', 400, (c, t, longo = 0) => {
    if (!longo) { if (arquivo('apito', { vol: .35, sala: .1, estadio: .3 }) || amostra('apito', { vol: .8, estadio: .35 })) return; }
    else if (arquivo('apitoFinal', { vol: .35, sala: .1, estadio: .3 })) return;
    const d = via('sfx', .1, .4), dur = longo ? .65 : .22, o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), am = c.createGain(), ag = c.createGain(), g = c.createGain();
    o.frequency.value = varia(2700, .02); lfo.frequency.value = sorte(26, 34); lg.gain.value = 140; ag.gain.value = .35; am.gain.value = .65;
    lfo.connect(lg); lg.connect(o.frequency); lfo.connect(ag); ag.connect(am.gain);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.1, t + .02); g.gain.setValueAtTime(.1, t + dur - .05); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(am); am.connect(g); g.connect(d); o.start(t); lfo.start(t); o.stop(t + dur + .05); lfo.stop(t + dur + .05);
    sopro(c, d, { tipo: 'bandpass', f: 2900, q: 2, t, dur, vol: .05, ataque: .02 });
  }),
  /** Meteoro chegando (entrada em campo): o "fiuuu" que despenca antes do card bater. */
  queda: efeito('queda', 90, (c, t, pan = 0) => {
    const d = via('sfx', 0, .15);
    sopro(c, d, { tipo: 'bandpass', f: 5200, ate: 400, q: 1.2, t, dur: .26, vol: .32, ataque: .13, pan: -pan * .3, panAte: pan * .8 });
    tom(c, d, { f: 2400, ate: 240, t, dur: .24, vol: .045, ataque: .08, pan });
    sopro(c, d, { tipo: 'lowpass', f: 300, ate: 900, t: t + .05, dur: .2, vol: .25, ataque: .15 });
  }),
  /** BOOM de meteoro (entrada em campo e subida de nível). forca 0–1, pan = lado. Abaixo de .3 vira um baque. */
  impacto: efeito('impacto', 45, (c, t, forca = 1, em = 0, pan = 0) => {
    if (forca < .3) { if (!amostra('baque', { vol: .45, pan, sala: .2, em })) tom(c, sfx(), { f: 120, ate: 50, t: t + em, dur: .3, vol: .5 }); return; }
    const agora = performance.now(), emSerie = agora - ultimoBoom < 800; if (!emSerie) ultimoBoom = agora;
    const f = emSerie ? Math.max(.4, forca * .6) : Math.max(.75, forca);
    abaixar(emSerie ? .7 : .35, emSerie ? .2 : .45);
    const boomOpc = { vol: f * .75, pan: pan * .6, em, estadio: emSerie ? .25 : .5, taxa: emSerie ? sorte(1.05, 1.18) : 1 };
    const tocou = arquivo('boom', boomOpc) || !!amostra('boom', { ...boomOpc, vol: f });
    if (!tocou) { const d = via('sfx', 0, .4); graveSat(c, d, { de: 120, ate: 38, t: t + em, dur: 1.2, vol: f, k: 6 }); sopro(c, d, { tipo: 'lowpass', f: 5000, ate: 110, t: t + em, dur: 1.6, vol: .8 * f, pan: pan * .5 }); }
    if (!emSerie) gritoTorcida(em + .12, .55 + forca * .45, pan);
  }),
  /** Refletor do estádio ligando: "KA-CHUNK" do disjuntor e o zumbido elétrico. */
  refletor: efeito('refletor', 90, (c, t) => {
    const d = via('sfx', 0, .5);
    sopro(c, d, { tipo: 'bandpass', f: 1500, q: 1, t, dur: .03, vol: .3, ataque: .0008 });
    graveSat(c, d, { de: 140, ate: 60, t, dur: .45, vol: .16, k: 3, corte: 900 });
    const z = c.createOscillator(), zg = c.createGain(), zf = c.createBiquadFilter(); z.type = 'sawtooth'; z.frequency.value = 120; zf.type = 'bandpass'; zf.frequency.value = 480; zf.Q.value = 2;
    zg.gain.setValueAtTime(.0001, t + .03); zg.gain.exponentialRampToValueAtTime(.035, t + .12); zg.gain.exponentialRampToValueAtTime(.0001, t + .9);
    z.connect(zf); zf.connect(zg); zg.connect(d); z.start(t); z.stop(t + 1);
    sopro(c, d, { tipo: 'highpass', f: 1200, ate: 5200, q: .5, t, dur: .6, vol: .06, ataque: .4 });
  }),
  /** Tambor da torcida: surdo com pele e eco de estádio. */
  tambor: efeito('tambor', 60, (c, t, forca = .6) => {
    const d = via('sfx', 0, .35);
    graveSat(c, d, { de: 110, ate: 58, t, dur: .3, vol: .8 * forca, k: 3, corte: 900 });
    sopro(c, d, { tipo: 'bandpass', f: 600, q: .8, t, dur: .05, vol: .35 * forca });
  }),
  /** Tela nova chegou: grave curto e um brilho. */
  chegada: efeito('chegada', 250, (c, t) => {
    const d = via('ui', .25, .1);
    graveSat(c, d, { de: 150, ate: 60, t, dur: .3, vol: .3, k: 2.5 });
    sino(c, d, { f: 1568, t: t + .03, dur: .45, vol: .05, razao: 3.5, brilho: .7 });
  }),
  /** Acertou (genérico): marimba e sino. */
  certo: efeito('certo', 120, (c, t) => { const d = via('ui', .3); marimba(c, d, 784, t, .2, .3); sino(c, d, { f: 1174.7, t: t + .085, dur: .55, vol: .17, razao: 3.5, brilho: .9 }); }),
  /** Corneta de torcida. */
  corneta: efeito('corneta', 400, (c) => { corneta(c, 0); }),
  /** Aplausos da torcida. */
  palmas: efeito('palmas', 300, () => { amostra('aplausos', { canal: 'torcida', vol: .8, estadio: .35 }); }),
  /** Rugido de tigre: assinatura do jogo (Time dos Sonhos completo, patente Imortal, fim da entrada em campo). */
  tigre: efeito('tigre', 2000, (c, t) => {
    abaixar(.55, .5);
    if (arquivo('rugidoTigre', { vol: .9, sala: .15, estadio: .35 })) return;
    graveSat(c, via('sfx', 0, .4), { de: 95, ate: 55, t, dur: 1.1, vol: .5, k: 5, corte: 700, saida: .22 }); // sem a gravação, um rosnado grave
  }),
  /** Cravar palpite de boato: batida seca de carimbo. */
  cravar: efeito('cravar', 150, () => { if (!arquivo('cravar', { vol: .5, sala: .1 })) som.encaixe(.8); }),
  /** Canto "TI-GRE! TI-GRE!" da arquibancada. */
  canto: efeito('canto', 2500, () => { amostra('tigre', { canal: 'torcida', vol: .9, estadio: .4 }); }),
};

/** Buzina de gás de arquibancada: ar com corpo de metal, levemente desafinada. */
function corneta(c: AudioContext, em = 0, alt = 1) {
  const t = c.currentTime + em, dur = .9, lp = c.createBiquadFilter(), bp = c.createBiquadFilter(), g = c.createGain();
  lp.type = 'lowpass'; lp.frequency.value = 1700; lp.Q.value = 2; bp.type = 'peaking'; bp.frequency.value = 1100; bp.gain.value = 6;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.08, t + .05); g.gain.setValueAtTime(.08, t + dur - .15); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  [1, 1.007, .994].forEach((dd) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(330 * alt * dd, t); o.frequency.linearRampToValueAtTime(350 * alt * dd, t + .08); o.connect(lp); o.start(t); o.stop(t + dur + .05); });
  lp.connect(bp); bp.connect(g); pos(c, g, via('sfx', 0, .5), sorte(-.6, .6));
}

// ---------------------------------------------------------------------------------------------------------------
// TORCIDA AO VIVO: três loops do banco misturados conforme o nível (murmúrio, empolgada, charanga), com o brilho
// subindo quando a massa esquenta, e reações soltas de tempos em tempos para o fundo nunca ficar parado.
type Camada = { s: AudioBufferSourceNode; g: GainNode };
type Torcida = { camadas: Partial<Record<'murmurio' | 'empolgada' | 'charanga', Camada>>; filtro: BiquadFilterNode; nivel: number; relogio: ReturnType<typeof setInterval> | null };
let torcida: Torcida | null = null;
let piso = 0, pedido = 0;

function garantirTorcida() {
  if (torcida || !ctx || !mix) return torcida;
  const c = ctx, filtro = c.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 2500; filtro.Q.value = .4; filtro.connect(mix.canais.torcida);
  const e = c.createGain(); e.gain.value = .3; filtro.connect(e); e.connect(mix.estadio);
  const t: Torcida = { camadas: {}, filtro, nivel: 0, relogio: null };
  torcida = t;
  (['murmurio', 'empolgada', 'charanga'] as const).forEach((nome) => quandoPronto(nome, () => {
    if (torcida !== t || !ctx) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = (nome === 'murmurio' && arquivos.ambiente) || banco[nome][0]; s.loop = true; g.gain.value = 0;
    s.connect(g); g.connect(filtro); s.start(ctx.currentTime, Math.random() * s.buffer.duration);
    t.camadas[nome] = { s, g }; aplicar(t, .8);
  }));
  // de tempos em tempos a arquibancada reage sozinha ("uôô", palmas): o fundo nunca soa em loop
  t.relogio = setInterval(() => {
    if (!ctx || torcida !== t || ctx.state !== 'running') return;
    if (t.nivel > .4 && Math.random() < .02 + t.nivel * .03) amostra('grito', { canal: 'torcida', vol: .25 + t.nivel * .4, pan: sorte(-.8, .8), estadio: .4 });
    else if (t.nivel > .6 && Math.random() < .02) amostra('aplausos', { canal: 'torcida', vol: .2 + t.nivel * .3, pan: sorte(-.6, .6) });
  }, 900);
  return t;
}
const rampa = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));
function aplicar(t: Torcida, rapidez: number) {
  if (!ctx) return; const n = t.nivel, agora = ctx.currentTime, cm = t.camadas;
  cm.murmurio?.g.gain.setTargetAtTime(n > 0 ? .2 + n * .45 : 0, agora, rapidez);
  cm.empolgada?.g.gain.setTargetAtTime(rampa(n, .3, .8) * .8, agora, rapidez);
  cm.charanga?.g.gain.setTargetAtTime(rampa(n, .55, .9) * .65, agora, rapidez);
  t.filtro.frequency.setTargetAtTime(1800 + n * 5000, agora, rapidez * 1.4); // torcida empolgada grita mais agudo
}
function subir(alvo: number, rapidez = .5) { const t = garantirTorcida(); if (!t) return; t.nivel = alvo; aplicar(t, rapidez); }
/** Para onde a torcida volta depois de um pico (gol, festa): o pedido da tela ou o murmúrio; zero desliga. */
function voltarTorcida(rapidez: number) {
  const alvo = Math.max(piso, pedido);
  if (alvo > 0) { subir(alvo, rapidez); return; }
  if (!torcida || !ctx) return;
  const t = torcida; torcida = null; t.nivel = 0; aplicar(t, .4);
  if (t.relogio) clearInterval(t.relogio);
  setTimeout(() => { try { Object.values(t.camadas).forEach((x) => x?.s.stop()); t.filtro.disconnect(); } catch { /* já parou */ } }, 2500);
}

/** Ruído da arquibancada. nivel 0–1; null volta ao murmúrio da tela (ou silencia se não houver). */
export function arquibancada(nivel: number | null) {
  try {
    if (nivel === null) { pedido = 0; voltarTorcida(.6); return; }
    pedido = nivel;
    if (!acordar()) return;
    subir(Math.max(piso, Math.min(1, nivel)));
  } catch { /* segue mudo */ }
}
/** Murmúrio de fundo de uma tela (ex.: escalação). null tira. Fica baixinho para não cansar. */
export function ambiente(nivel: number | null) {
  try {
    piso = nivel ?? 0;
    if (!piso) { voltarTorcida(.6); return; }
    if (!acordar()) return;
    if (!torcida || torcida.nivel < piso) subir(piso, 1.2);
  } catch { /* segue mudo */ }
}

/** Aba foi para o fundo: pausa tudo (e a torcida) sem perder o estado; volta ao reaparecer. */
export function fundo(oculto: boolean) {
  try { if (!ctx) return; if (oculto) ctx.suspend().catch(() => {}); else if (somLigado()) ctx.resume().catch(() => {}); } catch { /* segue */ }
}
