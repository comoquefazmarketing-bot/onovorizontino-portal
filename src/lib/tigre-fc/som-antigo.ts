// CÓPIA da versão no ar (3ª geração), só para a página de prévia comparar. Apagar quando a nova for aprovada.
// Motor de som do Tigre FC: tudo sintetizado na hora com a Web Audio API. Sem arquivo para baixar, sem licença de
// terceiros (código próprio do portal). Regras: só toca depois do primeiro toque do torcedor (exigência do navegador),
// um botão desliga tudo e a escolha fica guardada no aparelho. Se algo falhar, o jogo segue mudo.
//
// Estilo (dez/2026): nada de onda quadrada ou serrilhada (soava como videogame antigo). Os timbres agora são macios:
// sino de vidro (FM), marimba, "pop" de bolha, sopro de ar filtrado e grave redondo, inspirados na sensação dos menus
// de jogos de futebol atuais (clique curto com corpo, ar nas transições, grave + brilho nas revelações). Nenhum som de
// terceiros foi copiado. Cada toque varia um tiquinho de altura, para não cansar o ouvido quando repete.
const CHAVE = 'tfc27:som-antigo';
const VOLUME = 2; // antes do limitador: caixinha de celular precisa de corpo; o limitador segura o pico
let ctx: AudioContext | null = null, mestre: GainNode | null = null, sala: GainNode | null = null, chiado: AudioBuffer | null = null;
let ligado: boolean | null = null;
let ruidoE: AudioBuffer | null = null, ruidoD: AudioBuffer | null = null;
const ultimo: Record<string, number> = {};

export function somLigado() {
  if (ligado === null) { try { ligado = localStorage.getItem(CHAVE) !== 'off'; } catch { ligado = true; } }
  return ligado;
}
export function ligarSom(v: boolean) {
  ligado = v;
  try { localStorage.setItem(CHAVE, v ? 'on' : 'off'); } catch { /* modo privado */ }
  if (ctx && mestre) mestre.gain.setTargetAtTime(v ? VOLUME : 0, ctx.currentTime, .02);
  if (!v) { arquibancada(null); ambiente(null); sessao('auto'); }
  window.dispatchEvent(new CustomEvent('tfc:som', { detail: v }));
  if (v) { destravar(); som.moeda(); }
}

// --- iPhone: a chave lateral de silencioso cala a Web Audio. Duas travas para o som tocar mesmo assim:
// 1) Safari 17+: navigator.audioSession em modo "playback"; 2) iOS antigo: tocar um áudio HTML mudo num toque.
// E o áudio só "acorda" dentro de um toque de verdade (touchend/click), então tentamos a cada toque até pegar.
const SILENCIO = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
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
  // Fica escutando sempre (é barato): depois de uma ligação ou de voltar do fundo, o iPhone pausa o áudio de novo.
  const f = () => { if (!ctx || ctx.state !== 'running' || !silencioOk) destravar(); };
  eventos.forEach((e) => window.addEventListener(e, f, { capture: true, passive: true }));
  return () => eventos.forEach((e) => window.removeEventListener(e, f, true));
}

/** Cria ou acorda o áudio. Precisa ser chamado dentro de um toque pelo menos uma vez. */
export function acordar() {
  if (typeof window === 'undefined' || !somLigado()) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const limite = ctx.createDynamicsCompressor(); limite.threshold.value = -10; limite.knee.value = 10; limite.ratio.value = 12; limite.attack.value = .003; limite.release.value = .2;
      // Tira o chiado agudo de tudo: o que machuca o ouvido em caixinha de celular mora acima de 8 kHz.
      const macio = ctx.createBiquadFilter(); macio.type = 'lowpass'; macio.frequency.value = 7800; macio.Q.value = .5;
      mestre = ctx.createGain(); mestre.gain.value = VOLUME; mestre.connect(macio); macio.connect(limite); limite.connect(ctx.destination);
      const n = ctx.sampleRate * 2; chiado = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = chiado.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      // Dois ruídos independentes (esquerda e direita): a torcida fica "em volta", não no meio da cabeça
      const n4 = ctx.sampleRate * 4; ruidoE = ctx.createBuffer(1, n4, ctx.sampleRate); ruidoD = ctx.createBuffer(1, n4, ctx.sampleRate);
      for (const b of [ruidoE, ruidoD]) { const x = b.getChannelData(0); for (let i = 0; i < n4; i++) x[i] = Math.random() * 2 - 1; }
      // Ambiência: cauda curta e escura (sala), não eco metálico
      const m = Math.floor(ctx.sampleRate * 1.2), ir = ctx.createBuffer(2, m, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); let y = 0; for (let i = 0; i < m; i++) { y = y * .82 + (Math.random() * 2 - 1) * .18; x[i] = y * Math.pow(1 - i / m, 3.6); } }
      const eco = ctx.createConvolver(); eco.buffer = ir; sala = ctx.createGain(); sala.gain.value = .55; sala.connect(eco); eco.connect(mestre);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {}); // 'suspended' ou 'interrupted' (ligação, aba no fundo)
    return ctx;
  } catch { return null; }
}

/** Variação natural de altura (±2%), para o mesmo som não soar robótico quando repete. */
const varia = (f: number, quanto = .02) => f * (1 + (Math.random() * 2 - 1) * quanto);

function saida(g: GainNode, eco?: number) {
  if (!ctx || !mestre || !sala) return;
  g.connect(mestre); if (eco) { const e = ctx.createGain(); e.gain.value = eco; g.connect(e); e.connect(sala); }
}
function envelope(g: GainNode, t: number, vol: number, ataque: number, dur: number) {
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
}

type Tom = { f: number; ate?: number; tipo?: OscillatorType; em?: number; dur: number; vol: number; eco?: number; ataque?: number; curva?: number };
/** Tom simples (seno ou triângulo). curva = em quanto tempo a altura chega ao alvo. */
function tom(o: Tom) {
  if (!ctx) return;
  const t = ctx.currentTime + (o.em ?? 0), osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = o.tipo ?? 'sine'; osc.frequency.setValueAtTime(o.f, t); if (o.ate) osc.frequency.exponentialRampToValueAtTime(o.ate, t + (o.curva ?? o.dur));
  envelope(g, t, o.vol, o.ataque ?? .005, o.dur);
  osc.connect(g); saida(g, o.eco); osc.start(t); osc.stop(t + o.dur + .05);
}

type Sino = { f: number; em?: number; dur: number; vol: number; razao?: number; brilho?: number; eco?: number };
/** Sino de vidro (síntese FM): o brilho do ataque some rápido e fica só o tom redondo. */
function sino(o: Sino) {
  if (!ctx) return;
  const t = ctx.currentTime + (o.em ?? 0), car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
  car.type = 'sine'; mod.type = 'sine'; car.frequency.value = o.f; mod.frequency.value = o.f * (o.razao ?? 3.5);
  const ind = o.f * (o.brilho ?? 1.2);
  mg.gain.setValueAtTime(ind, t); mg.gain.exponentialRampToValueAtTime(ind * .04 + 1, t + Math.min(.25, o.dur * .5));
  envelope(g, t, o.vol, .003, o.dur);
  mod.connect(mg); mg.connect(car.frequency); car.connect(g); saida(g, o.eco);
  car.start(t); mod.start(t); car.stop(t + o.dur + .05); mod.stop(t + o.dur + .05);
}

/** Marimba: tom de madeira, quente, com a "batida" da baqueta no começo. */
function marimba(f: number, em = 0, vol = .3, dur = .42, eco = .18) {
  tom({ f, em, dur, vol, eco, ataque: .003 });
  tom({ f: f * 4, em, dur: .07, vol: vol * .28, ataque: .002 });
  tom({ f: f * 10, em, dur: .02, vol: vol * .07, ataque: .001 });
}

/** "Pop" de bolha: sobe de altura num piscar. */
function bolha(f: number, em = 0, vol = .22) {
  tom({ f: f * .55, ate: f * 1.35, em, dur: .1, curva: .045, vol, ataque: .004 });
}

type Sopro = { tipo: BiquadFilterType; f: number; ate?: number; q?: number; em?: number; dur: number; vol: number; ataque?: number; eco?: number };
/** Ar filtrado: whoosh, estalo, torcida. */
function sopro(o: Sopro) {
  if (!ctx || !chiado) return;
  const t = ctx.currentTime + (o.em ?? 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = chiado; f.type = o.tipo; f.Q.value = o.q ?? .8; f.frequency.setValueAtTime(o.f, t); if (o.ate) f.frequency.exponentialRampToValueAtTime(o.ate, t + o.dur);
  envelope(g, t, o.vol, o.ataque ?? .003, o.dur);
  s.connect(f); f.connect(g); saida(g, o.eco);
  s.start(t, Math.random()); s.stop(t + o.dur + .05);
}

/** Purpurina: notinhas agudas e leves caindo, como brilho em revelação de carta. */
function purpurina(em = 0, quantas = 6, vol = .05) {
  const notas = [1568, 1760, 2093, 2349, 2637, 3136];
  for (let i = 0; i < quantas; i++) sino({ f: varia(notas[Math.floor(Math.random() * notas.length)], .01), em: em + i * .045 + Math.random() * .02, dur: .35, vol: vol * (1 - i / (quantas * 1.6)), razao: 2.01, brilho: .6, eco: .5 });
}

/** Grave redondo de revelação (sente mais do que ouve). */
function grave(em = 0, vol = .7, dur = .9) {
  tom({ f: 92, ate: 46, em, dur, vol, ataque: .01, eco: .2 });
  tom({ f: 184, ate: 92, em, dur: dur * .4, vol: vol * .35, ataque: .006 }); // harmônico que a caixinha de celular consegue tocar
}

/** Buzina de gás de arquibancada: ar com corpo de metal, levemente desafinada (várias ao mesmo tempo). */
function corneta(em = 0, alt = 1) {
  if (!ctx || !mestre || !sala) return;
  const t = ctx.currentTime + em, dur = .9, saidaC = ctx.createBiquadFilter(), g = ctx.createGain();
  saidaC.type = 'lowpass'; saidaC.frequency.value = 1500; saidaC.Q.value = 2;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .05); g.gain.setValueAtTime(.09, t + dur - .15); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  [1, 1.007, .995].forEach((d) => { const o = ctx!.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(340 * alt * d, t); o.frequency.linearRampToValueAtTime(352 * alt * d, t + .08); o.connect(saidaC); o.start(t); o.stop(t + dur + .05); });
  saidaC.connect(g); g.connect(mestre); const e = ctx.createGain(); e.gain.value = .7; g.connect(e); e.connect(sala);
}

/** Grave com "corpo": o seno passa por uma saturação macia que cria harmônicos; o ouvido completa o grave que a
 * caixinha do celular não consegue tocar (o mesmo truque dos jogos no celular). */
let saturador: WaveShaperNode | null = null;
function baque(em = 0, vol = .8, dur = .7) {
  if (!ctx || !mestre || !sala) return;
  if (!saturador) {
    saturador = ctx.createWaveShaper(); const n = 2048, curva = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curva[i] = Math.tanh(x * 3.2) / Math.tanh(3.2); }
    saturador.curve = curva; saturador.oversample = '2x';
    const corte = ctx.createBiquadFilter(); corte.type = 'lowpass'; corte.frequency.value = 900;
    saturador.connect(corte); corte.connect(mestre); const e = ctx.createGain(); e.gain.value = .35; corte.connect(e); e.connect(sala);
  }
  const t = ctx.currentTime + em, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + dur * .7);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * .9, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(saturador); o.start(t); o.stop(t + dur + .05);
}
/** Terra tremendo: ronco grave de ruído que "chacoalha" (tremolo rápido), sumindo devagar. */
function tremor(em = 0, vol = .8, dur = .8) {
  if (!ctx || !chiado || !mestre || !sala) return;
  const t = ctx.currentTime + em, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), g = ctx.createGain(), am = ctx.createGain();
  s.buffer = chiado; f.type = 'lowpass'; f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(180, t + dur);
  f2.type = 'peaking'; f2.frequency.value = 240; f2.gain.value = 9; f2.Q.value = 1;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * .75, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  // chacoalhar: o volume treme ~22 vezes por segundo, como chão vibrando
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.type = 'triangle'; lfo.frequency.setValueAtTime(26, t); lfo.frequency.linearRampToValueAtTime(14, t + dur);
  am.gain.value = .55; lg.gain.value = .45; lfo.connect(lg); lg.connect(am.gain);
  s.connect(f); f.connect(f2); f2.connect(am); am.connect(g); g.connect(mestre);
  const e = ctx.createGain(); e.gain.value = .4; g.connect(e); e.connect(sala);
  s.start(t, Math.random()); s.stop(t + dur + .05); lfo.start(t); lfo.stop(t + dur + .05);
}
let ultimoBoom = -1e9, saturadorForte: WaveShaperNode | null = null;
/** BOOM de impacto de meteoro. Feito para soar grande até na caixinha do celular: o grave passa por uma saturação
 * pesada (o ouvido "completa" o grave com os harmônicos) e a explosão tem cauda longa com eco de estádio. */
function boom(em = 0, f = 1, completo = true) {
  if (!ctx || !mestre || !sala || !chiado) return;
  if (!saturadorForte) {
    saturadorForte = ctx.createWaveShaper(); const n = 4096, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(x * 6) / Math.tanh(6); }
    saturadorForte.curve = c; saturadorForte.oversample = '4x';
    const corte = ctx.createBiquadFilter(); corte.type = 'lowpass'; corte.frequency.value = 1400;
    const peso = ctx.createBiquadFilter(); peso.type = 'peaking'; peso.frequency.value = 160; peso.gain.value = 6; peso.Q.value = .8;
    saturadorForte.connect(corte); corte.connect(peso); peso.connect(mestre); const e = ctx.createGain(); e.gain.value = .5; peso.connect(e); e.connect(sala);
  }
  const t = ctx.currentTime + em, dur = completo ? 1.6 : .9;
  // 1) estalo da batida (o "K" do KABOOM)
  sopro({ tipo: 'highpass', f: 900, dur: .05, vol: .9 * f, em, ataque: .0008 });
  sopro({ tipo: 'bandpass', f: 1800, q: .7, dur: .09, vol: .6 * f, em, ataque: .001 });
  // 2) corpo do BOOM: dois graves despencando, saturados
  ([[120, 38, 1], [68, 30, .8]] as const).forEach(([de, ate, v]) => {
    const o = ctx!.createOscillator(), g = ctx!.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, t + dur * .8);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * f, t + .006); g.gain.setTargetAtTime(.0001, t + .12, dur * .28);
    o.connect(g); g.connect(saturadorForte!); o.start(t); o.stop(t + dur + .3);
  });
  // 3) explosão: ruído que começa aberto e vai fechando (KABOOOOMmm), com eco grande
  sopro({ tipo: 'lowpass', f: 5000, ate: 110, q: .5, dur: completo ? 2.4 : 1.1, vol: .95 * f, em, ataque: .004, eco: .8 });
  sopro({ tipo: 'bandpass', f: 380, ate: 120, q: .7, dur: completo ? 1.8 : .9, vol: .6 * f, em: em + .02, ataque: .02, eco: .6 });
  // 4) chão tremendo e terra caindo
  tremor(em + .03, .95 * f, completo ? 1.7 : .9);
  torroes(em + .08, f, completo ? 18 : 8);
  if (completo) torroes(em + .5, f * .6, 10);
}

/** Torrões de terra e grama caindo depois da batida. */
function torroes(em = 0, vol = .8, n = 8) {
  if (!ctx) return;
  for (let i = 0; i < n; i++) {
    const quando = em + .05 + Math.pow(Math.random(), 1.6) * .55;
    sopro({ tipo: 'bandpass', f: 1200 + Math.random() * 2600, q: 2.5, dur: .02 + Math.random() * .03, vol: (.05 + Math.random() * .08) * vol, em: quando, ataque: .001 });
  }
}
/** Arquibancada gritando: um "UÔÔ!" curto da massa, por cima da torcida que estiver tocando. */
let ultimoGrito = -1e9;
function grito(em = 0, forca = .6) {
  if (!ctx) return;
  const agora = performance.now(); if (agora - ultimoGrito < 700) return; ultimoGrito = agora;
  const dur = .9 + forca * .9;
  sopro({ tipo: 'bandpass', f: 520, ate: 820, q: 1.3, dur, vol: .3 * forca, em, ataque: .12, eco: .6 });          // "UÔÔ"
  sopro({ tipo: 'bandpass', f: 1100, ate: 1500, q: 1.6, dur: dur * .85, vol: .16 * forca, em: em + .03, ataque: .1, eco: .6 });
  sopro({ tipo: 'bandpass', f: 2500, ate: 2900, q: 2, dur: dur * .7, vol: .06 * forca, em: em + .05, ataque: .1, eco: .5 });
  if (torcida) { const n = torcida.nivel; nivelTorcida(Math.min(1, n + .25 * forca), .08); setTimeout(() => voltarTorcida(.9), (em + dur * .6) * 1000); }
}

// Escala pentatônica maior em Dó: qualquer sequência soa bem, por isso a contagem fica "viciante".
const PENTA = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637];

/** Toca só se o som estiver ligado, com intervalo mínimo por efeito (evita metralhadora). */
const efeito = (nome: string, minimo: number, toca: (...a: number[]) => void) => (...a: number[]) => {
  try {
    if (!acordar()) return;
    const agora = performance.now(); if (agora - (ultimo[nome] ?? -1e9) < minimo) return; ultimo[nome] = agora;
    toca(...a);
  } catch { /* segue mudo */ }
};

export const som = {
  /** Toque de interface: clique curto de vidro com corpo grave. */
  toque: efeito('toque', 30, () => {
    tom({ f: varia(2400), ate: 1500, dur: .03, vol: .07, ataque: .001 });
    tom({ f: varia(260), ate: 170, dur: .06, vol: .2, ataque: .002 });
  }),
  /** Carta cortando o ar antes de cair. */
  /** Meteoro chegando: o "fiuuu" que despenca do céu antes do card bater no campo (~0,22 s). */
  queda: efeito('queda', 90, () => {
    sopro({ tipo: 'bandpass', f: 4200, ate: 380, q: 1.1, dur: .26, vol: .3, ataque: .12 });
    tom({ f: 2200, ate: 260, dur: .24, vol: .05, ataque: .08 });
  }),
  /** Card batendo no gramado. forca 0–1. Abaixo de .3 (arrastar e soltar) é só um baque; acima é BOOM de meteoro:
   * estalo, explosão grave com corpo, cauda de explosão, chão tremendo, terra caindo e a arquibancada gritando.
   * Vários cards em menos de 0,8 s (auto-escalar): o primeiro é o BOOM completo e os outros, booms menores por cima. */
  impacto: efeito('impacto', 45, (forca = 1, em = 0) => {
    if (forca < .3) { // arrastar e soltar: baque curto e seco
      sopro({ tipo: 'bandpass', f: 2200, q: .9, dur: .025, vol: .3, em, ataque: .001 });
      baque(em, .55, .35); tremor(em, .35, .3); return;
    }
    const agora = performance.now(), emSerie = agora - ultimoBoom < 800; if (!emSerie) ultimoBoom = agora;
    const f = emSerie ? Math.max(.35, forca * .6) : Math.max(.7, forca);
    boom(em, f, !emSerie);
    if (!emSerie) grito(em + .1, .55 + forca * .45);
  }),
  /** Refletor ligando: o "tum" do disjuntor e um ar subindo. */
  refletor: efeito('refletor', 90, () => {
    sopro({ tipo: 'lowpass', f: 900, dur: .08, vol: .7, eco: .4 });
    tom({ f: 110, ate: 70, dur: .25, vol: .35 });
    sopro({ tipo: 'highpass', f: 1200, ate: 5200, q: .5, dur: .6, vol: .07, ataque: .4, eco: .5 });
  }),
  /** Momento de destaque (capitão, subida de nível): grave + arpejo de sino + purpurina. */
  capitao: efeito('capitao', 120, () => {
    grave(0, .55, .8);
    [659.3, 830.6, 987.8, 1318.5].forEach((f, i) => sino({ f, em: .02 + i * .075, dur: .7, vol: .16, razao: 3.5, brilho: 1, eco: .45 }));
    purpurina(.3, 5, .045);
  }),
  /** Herói da rodada: subida de dois sinos, mais leve que o capitão. */
  heroi: efeito('heroi', 120, () => {
    sopro({ tipo: 'bandpass', f: 500, ate: 2600, q: .6, dur: .25, vol: .1, ataque: .18 });
    [784, 1174.7].forEach((f, i) => sino({ f, em: .16 + i * .09, dur: .6, vol: .17, razao: 3.5, brilho: 1, eco: .4 }));
    purpurina(.34, 4, .04);
  }),
  /** Moeda / ligar o som: "plim-plim" de marimba. */
  moeda: efeito('moeda', 90, () => { marimba(varia(1318.5, .01), 0, .22, .3); marimba(1760, .075, .2, .45, .25); }),
  /** Contagem de pontos: cada passo sobe uma nota da pentatônica. */
  conta: efeito('conta', 45, (passo = 0) => { marimba(PENTA[Math.min(PENTA.length - 1, Math.max(0, Math.round(passo)))], 0, .26, .32, .12); }),
  /** Acertou: dois sinos subindo, curto e alegre. */
  certo: efeito('certo', 120, () => {
    marimba(784, 0, .2, .3); sino({ f: 1174.7, em: .085, dur: .55, vol: .17, razao: 3.5, brilho: .9, eco: .35 });
  }),
  /** Errou: "tum-tum" grave e abafado, sem buzina. */
  errado: efeito('errado', 120, () => {
    tom({ f: 330, ate: 300, dur: .16, vol: .22, ataque: .004 });
    tom({ f: 247, ate: 196, em: .12, dur: .28, vol: .22, ataque: .004, eco: .12 });
    sopro({ tipo: 'lowpass', f: 400, dur: .08, vol: .12 });
  }),
  /** Confirmar escalação: ar subindo + acorde de marimba + sino no alto. */
  confirmar: efeito('confirmar', 200, () => {
    sopro({ tipo: 'bandpass', f: 600, ate: 2400, q: .7, dur: .16, vol: .12, ataque: .1 });
    tom({ f: 180, ate: 120, dur: .12, vol: .25 });
    [523.3, 659.3, 784].forEach((f, i) => marimba(f, .05 + i * .06, .2, .5, .25));
    sino({ f: 1568, em: .24, dur: .7, vol: .1, razao: 3.5, brilho: .8, eco: .5 });
  }),
  /** Apito do árbitro: tom com o trinado da bolinha, e o sopro de ar junto. Bem mais baixo que antes. */
  apito: efeito('apito', 400, (longo = 0) => {
    if (!ctx) return;
    const dur = longo ? .65 : .22, t = ctx.currentTime, o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = 2650; lfo.frequency.value = 32; lg.gain.value = 110;
    lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .02); g.gain.setValueAtTime(.07, t + dur - .05); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); saida(g, .4); o.start(t); lfo.start(t); o.stop(t + dur + .05); lfo.stop(t + dur + .05);
    sopro({ tipo: 'bandpass', f: 2800, q: 2, dur, vol: .05, ataque: .02 });
  }),
  /** Explosão da arquibancada com acorde quente e brilho. */
  festa: efeito('festa', 600, () => {
    if (!torcida) torcida = criarTorcida();
    nivelTorcida(.85, .2); setTimeout(() => voltarTorcida(1.2), 2600);
    sopro({ tipo: 'bandpass', f: 520, ate: 980, q: .5, dur: 3.2, vol: .5, ataque: .3, eco: .5 });
    sopro({ tipo: 'bandpass', f: 1400, ate: 1000, q: .7, dur: 2.4, vol: .2, ataque: .45, eco: .4 });
    grave(0, .5, 1.1);
    [261.6, 329.6, 392, 523.3].forEach((f, i) => tom({ f: varia(f, .004), em: .04 + i * .015, dur: 1.6, vol: .07, ataque: .06, eco: .6 }));
    [1046.5, 1318.5, 1568].forEach((f, i) => sino({ f, em: .12 + i * .09, dur: .9, vol: .1, razao: 3.5, brilho: .9, eco: .55 }));
    purpurina(.45, 7, .04);
  }),
  /** Tambor da torcida: marca o passo entre um jogador e outro. */
  tambor: efeito('tambor', 60, (forca = .6) => { tom({ f: 118, ate: 62, dur: .2, vol: .75 * forca, eco: .3 }); sopro({ tipo: 'lowpass', f: 650, dur: .06, vol: .45 * forca }); }),
  /** Troca de tela: o "vush" de ar dos menus de jogo de futebol. */
  transicao: efeito('transicao', 250, () => {
    sopro({ tipo: 'bandpass', f: 380, ate: 3200, q: .9, dur: .32, vol: .28, ataque: .2, eco: .3 });
    sopro({ tipo: 'highpass', f: 4000, ate: 1800, dur: .2, vol: .05, em: .18 });
  }),
  /** Tela nova chegou: grave curto e um brilho. */
  chegada: efeito('chegada', 250, () => {
    tom({ f: 150, ate: 60, dur: .28, vol: .45, ataque: .004, eco: .2 });
    sopro({ tipo: 'lowpass', f: 1400, ate: 200, dur: .14, vol: .3 });
    sino({ f: 1568, em: .03, dur: .45, vol: .06, razao: 3.5, brilho: .7, eco: .5 });
  }),
  /** GOL: a arquibancada explode, sobe, segura e assenta, com charanga e corneta. */
  gol: efeito('gol', 1500, () => {
    if (!ctx) return;
    if (!torcida) torcida = criarTorcida();
    nivelTorcida(1, .12);
    setTimeout(() => voltarTorcida(1.4), 3800);
    grave(0, .8, 1.3);
    sopro({ tipo: 'bandpass', f: 700, ate: 1300, q: .6, dur: 2.8, vol: .45, ataque: .15, eco: .6 }); // "UUUUH"
    corneta(.25); corneta(1.1, 1.06);
    [1046.5, 1318.5, 1568, 2093].forEach((f, i) => sino({ f, em: .2 + i * .08, dur: 1, vol: .09, razao: 3.5, brilho: .9, eco: .55 }));
  }),
  /** Corneta de torcida (a buzina de gás das arquibancadas). */
  corneta: efeito('corneta', 400, () => { corneta(0); }),
  /** Palmas da torcida (curtinho). */
  palmas: efeito('palmas', 300, () => { if (!ctx) return; const t = ctx.currentTime; for (let i = 0; i < 28; i++) palma(t + Math.random() * 1.1, .06, Math.random() * 1.6 - .8); }),
  /** Pop de bolha: escolhas rápidas (tocar numa opção, abrir um card). */
  pop: efeito('pop', 40, () => { bolha(varia(880, .04)); }),
};

// ---------------------------------------------------------------------------------------------------------------
// TORCIDA: tudo sintetizado. Camadas de "vozes" (ruído filtrado nas vogais da fala humana, cada uma respirando no seu
// tempo), em estéreo, mais palmas soltas e, quando a festa esquenta, a charanga (surdo + caixa + palmas no ritmo).
// nivel 0–1 sobe e desce a massa; piso é o murmúrio de fundo de uma tela (ambiente).
type Voz = { g: GainNode; f: BiquadFilterNode; base: number };
let torcida: { vozes: Voz[]; mestreT: GainNode; parar: () => void; nivel: number; relogio: ReturnType<typeof setInterval> | null; prox: number; batida: number } | null = null;
let piso = 0, pedido = 0;
/** Para onde a torcida volta depois de um pico (gol, festa): o pedido da tela ou o murmúrio; zero desliga. */
function voltarTorcida(rapidez: number) { const alvo = Math.max(piso, pedido); if (alvo > 0) nivelTorcida(alvo, rapidez); else if (torcida) { const t = torcida; torcida = null; t.parar(); } }

function criarTorcida() {
  if (!ctx || !mestre || !sala || !ruidoE || !ruidoD) return null;
  const c = ctx, mestreT = c.createGain(); mestreT.gain.value = .0001;
  const graves = c.createBiquadFilter(); graves.type = 'lowshelf'; graves.frequency.value = 220; graves.gain.value = 4;
  mestreT.connect(graves); graves.connect(mestre); const e = c.createGain(); e.gain.value = .35; graves.connect(e); e.connect(sala);
  const fontes: AudioBufferSourceNode[] = [], lfos: OscillatorNode[] = [];
  // formantes de vozes gritando ("ô", "é", "uh") + o ronco grave do estádio
  const camadas: [number, number, number, number][] = [[170, .7, .9, 0], [420, 1.4, .8, -.6], [650, 1.6, .75, .6], [1100, 1.8, .45, -.35], [1750, 2.2, .25, .35], [2600, 2.6, .12, 0]];
  const vozes: Voz[] = camadas.map(([fq, q, vol, pan], k) => {
    const src = c.createBufferSource(); src.buffer = k % 2 ? ruidoD : ruidoE; src.loop = true; src.loopStart = Math.random(); src.playbackRate.value = .97 + Math.random() * .06;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = q;
    const g = c.createGain(); g.gain.value = vol * .5;
    const p = c.createStereoPanner(); p.pan.value = pan;
    // cada camada respira num tempo diferente: a massa nunca soa parada
    const l1 = c.createOscillator(), lg1 = c.createGain(); l1.frequency.value = .07 + Math.random() * .12; lg1.gain.value = vol * .22; l1.connect(lg1); lg1.connect(g.gain);
    const l2 = c.createOscillator(), lg2 = c.createGain(); l2.frequency.value = .18 + Math.random() * .25; lg2.gain.value = fq * .06; l2.connect(lg2); lg2.connect(f.frequency);
    src.connect(f); f.connect(g); g.connect(p); p.connect(mestreT); src.start(); l1.start(); l2.start();
    fontes.push(src); lfos.push(l1, l2);
    return { g, f, base: fq };
  });
  const t = {
    vozes, mestreT, nivel: 0, relogio: null as ReturnType<typeof setInterval> | null, prox: c.currentTime, batida: 0,
    parar: () => {
      if (t.relogio) clearInterval(t.relogio); t.relogio = null;
      mestreT.gain.cancelScheduledValues(c.currentTime); mestreT.gain.setTargetAtTime(.0001, c.currentTime, .25);
      setTimeout(() => { try { fontes.forEach((x) => x.stop()); lfos.forEach((x) => x.stop()); } catch { /* já parou */ } }, 1500);
    },
  };
  // Agenda palmas e charanga um pouquinho à frente (relógio do áudio, não do JavaScript: fica no tempo certo)
  t.relogio = setInterval(() => {
    if (!ctx) return; const agora = ctx.currentTime; if (t.prox < agora) t.prox = agora;
    while (t.prox < agora + .2) { agendar(t, t.prox); t.prox += .15; }
  }, 60);
  return t;
}

/** Onda da torcida: a massa sobe por 1–2 s num coro de vogais e volta. */
function onda(em: number, forca: number) {
  if (!ctx || !chiado || !mestre || !sala) return;
  const dur = 1.2 + Math.random() * 1.2, base = 380 + Math.random() * 260;
  [[base, 1.4, .16], [base * 2.1, 1.8, .08], [base * 4.2, 2.4, .03]].forEach(([fq, q, v], k) => {
    const s = ctx!.createBufferSource(), f = ctx!.createBiquadFilter(), g = ctx!.createGain(), p = ctx!.createStereoPanner();
    s.buffer = chiado; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(fq, em); f.frequency.linearRampToValueAtTime(fq * 1.25, em + dur * .5); f.frequency.linearRampToValueAtTime(fq * 1.1, em + dur);
    p.pan.value = Math.random() * 1.2 - .6;
    g.gain.setValueAtTime(.0001, em); g.gain.exponentialRampToValueAtTime(v * forca, em + dur * .35); g.gain.exponentialRampToValueAtTime(.0001, em + dur);
    s.connect(f); f.connect(g); g.connect(p); p.connect(mestre!); const e = ctx!.createGain(); e.gain.value = .5; g.connect(e); e.connect(sala!);
    s.start(em, Math.random() * 1.5); s.stop(em + dur + .05); void k;
  });
}

function palma(em: number, vol: number, pan = 0) {
  if (!ctx || !chiado || !mestre) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner();
  s.buffer = chiado; f.type = 'bandpass'; f.frequency.value = 1100 + Math.random() * 900; f.Q.value = 1.1; p.pan.value = pan;
  g.gain.setValueAtTime(.0001, em); g.gain.exponentialRampToValueAtTime(vol, em + .002); g.gain.exponentialRampToValueAtTime(.0001, em + .045 + Math.random() * .03);
  s.connect(f); f.connect(g); g.connect(p); p.connect(mestre); s.start(em, Math.random() * 1.5); s.stop(em + .1);
}
function surdo(em: number, vol: number, abafado = false) {
  if (!ctx || !mestre || !sala) return;
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(abafado ? 92 : 78, em); o.frequency.exponentialRampToValueAtTime(abafado ? 70 : 52, em + .25);
  g.gain.setValueAtTime(.0001, em); g.gain.exponentialRampToValueAtTime(vol, em + .006); g.gain.exponentialRampToValueAtTime(.0001, em + (abafado ? .14 : .45));
  o.connect(g); g.connect(mestre); const e = ctx.createGain(); e.gain.value = .3; g.connect(e); e.connect(sala); o.start(em); o.stop(em + .5);
  // harmônico para a caixinha do celular ouvir o surdo
  const o2 = ctx.createOscillator(), g2 = ctx.createGain(); o2.frequency.setValueAtTime(abafado ? 184 : 156, em); o2.frequency.exponentialRampToValueAtTime(110, em + .12);
  g2.gain.setValueAtTime(.0001, em); g2.gain.exponentialRampToValueAtTime(vol * .35, em + .004); g2.gain.exponentialRampToValueAtTime(.0001, em + .12);
  o2.connect(g2); g2.connect(mestre); o2.start(em); o2.stop(em + .2);
}
function caixa(em: number, vol: number) {
  if (!ctx || !chiado || !mestre) return;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = chiado; f.type = 'highpass'; f.frequency.value = 2200;
  g.gain.setValueAtTime(.0001, em); g.gain.exponentialRampToValueAtTime(vol, em + .002); g.gain.exponentialRampToValueAtTime(.0001, em + .07);
  s.connect(f); f.connect(g); g.connect(mestre); s.start(em, Math.random()); s.stop(em + .1);
}

/** A cada colcheia (~100 bpm): palmas soltas pela arquibancada e, com a festa alta, a charanga. */
function agendar(t: NonNullable<typeof torcida>, em: number) {
  const n = t.nivel, b = t.batida++ % 16;
  // de tempos em tempos a arquibancada se levanta sozinha ("uôôô", "vai Tigre"): o fundo nunca fica parado
  if (n > .08 && Math.random() < .028) onda(em, .35 + n * .9);
  // palmas soltas: mais gente batendo palma quanto mais quente
  const soltas = Math.floor(n * 6 * Math.random());
  for (let i = 0; i < soltas; i++) palma(em + Math.random() * .15, .02 + n * .05, Math.random() * 1.6 - .8);
  if (n < .55) return;
  const v = Math.min(1, (n - .55) * 2.2);
  // surdo de marcação: TUM . . tum TUM . . . | TUM . . tum TUM . tum .
  if ([0, 8].includes(b)) surdo(em, .55 * v);
  if ([3, 11, 14].includes(b)) surdo(em, .32 * v, true);
  if ([4, 12].includes(b)) surdo(em, .42 * v);
  // caixa no contratempo
  if (b % 2 === 1) caixa(em, .05 * v);
  // palmas no ritmo, todo mundo junto (várias mãos, um tiquinho fora de tempo uma da outra)
  if ([4, 12].includes(b)) for (let i = 0; i < 8; i++) palma(em + Math.random() * .025, .05 * v, Math.random() * 1.4 - .7);
}

function nivelTorcida(alvo: number, rapidez = .5) {
  if (!torcida || !ctx) return;
  torcida.nivel = alvo;
  torcida.mestreT.gain.setTargetAtTime(.0001 + Math.pow(alvo, .8) * .55, ctx.currentTime, rapidez);
  // torcida empolgada grita mais agudo: as vogais sobem junto com o nível
  torcida.vozes.forEach((v) => v.f.frequency.setTargetAtTime(v.base * (1 + alvo * .35), ctx!.currentTime, rapidez * 1.5));
}

/** Ruído da arquibancada. nivel 0–1; null volta ao murmúrio da tela (ou silencia se não houver). */
export function arquibancada(nivel: number | null) {
  try {
    if (nivel === null) { pedido = 0; voltarTorcida(.6); return; }
    pedido = nivel;
    if (!acordar()) return;
    if (!torcida) torcida = criarTorcida();
    nivelTorcida(Math.max(piso, Math.min(1, nivel)));
  } catch { /* segue mudo */ }
}
/** Murmúrio de fundo de uma tela (ex.: escalação). null tira. Fica bem baixinho para não cansar. */
export function ambiente(nivel: number | null) {
  try {
    piso = nivel ?? 0;
    if (!piso) { voltarTorcida(.6); return; }
    if (!acordar()) return;
    if (!torcida) torcida = criarTorcida();
    if (torcida && torcida.nivel < piso) nivelTorcida(piso, 1.2);
  } catch { /* segue mudo */ }
}

/** Aba foi para o fundo: pausa tudo (e a torcida) sem perder o estado; volta ao reaparecer. */
export function fundo(oculto: boolean) {
  try { if (!ctx) return; if (oculto) ctx.suspend().catch(() => {}); else if (somLigado()) ctx.resume().catch(() => {}); } catch { /* segue */ }
}
