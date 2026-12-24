// CÓPIA DOS SONS QUE ESTÃO NO AR (24/12), só para a página de prévia comparar. Apagar junto com src/app/previa-sons ao pôr a versão nova no ar.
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
let ligado: boolean | null = null, torcida: { ganho: GainNode; parar: () => void } | null = null;
const ultimo: Record<string, number> = {};

export function somLigado() {
  if (ligado === null) { try { ligado = localStorage.getItem(CHAVE) !== 'off'; } catch { ligado = true; } }
  return ligado;
}
export function ligarSom(v: boolean) {
  ligado = v;
  try { localStorage.setItem(CHAVE, v ? 'on' : 'off'); } catch { /* modo privado */ }
  if (ctx && mestre) mestre.gain.setTargetAtTime(v ? VOLUME : 0, ctx.currentTime, .02);
  window.dispatchEvent(new CustomEvent('tfc:som', { detail: v }));
  if (v) { acordar(); som.moeda(); }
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
      // Ambiência: cauda curta e escura (sala), não eco metálico
      const m = Math.floor(ctx.sampleRate * 1.2), ir = ctx.createBuffer(2, m, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); let y = 0; for (let i = 0; i < m; i++) { y = y * .82 + (Math.random() * 2 - 1) * .18; x[i] = y * Math.pow(1 - i / m, 3.6); } }
      const eco = ctx.createConvolver(); eco.buffer = ir; sala = ctx.createGain(); sala.gain.value = .55; sala.connect(eco); eco.connect(mestre);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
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
  queda: efeito('queda', 60, () => { sopro({ tipo: 'bandpass', f: 1900, ate: 300, q: .7, dur: .42, vol: .34, ataque: .2 }); }),
  /** Carta batendo no gramado. força 0–1: grave que treme, estalo macio e terra caindo depois. */
  impacto: efeito('impacto', 45, (forca = 1, em = 0) => {
    const v = .35 + forca * .65;
    tom({ f: 140, ate: 38, dur: .32 + forca * .22, vol: .9 * v, em, eco: .3 * forca, ataque: .003 });
    tom({ f: 220, ate: 110, dur: .09, vol: .3 * v, em, ataque: .002 });
    sopro({ tipo: 'lowpass', f: 1200, ate: 140, dur: .18, vol: .6 * v, em, eco: .25 * forca });
    sopro({ tipo: 'bandpass', f: 800, ate: 380, q: .6, dur: .45, vol: .07 * v, em: em + .05, ataque: .06 });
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
    sopro({ tipo: 'bandpass', f: 520, ate: 980, q: .5, dur: 3.2, vol: .5, ataque: .3, eco: .5 });
    sopro({ tipo: 'bandpass', f: 1400, ate: 1000, q: .7, dur: 2.4, vol: .2, ataque: .45, eco: .4 });
    grave(0, .5, 1.1);
    [261.6, 329.6, 392, 523.3].forEach((f, i) => tom({ f: varia(f, .004), em: .04 + i * .015, dur: 1.6, vol: .07, ataque: .06, eco: .6 }));
    [1046.5, 1318.5, 1568].forEach((f, i) => sino({ f, em: .12 + i * .09, dur: .9, vol: .1, razao: 3.5, brilho: .9, eco: .55 }));
    purpurina(.45, 7, .04);
  }),
  /** Tambor da torcida: marca o passo entre um jogador e outro. */
  tambor: efeito('tambor', 60, (forca = .6) => { tom({ f: 118, ate: 62, dur: .2, vol: .75 * forca, eco: .3 }); sopro({ tipo: 'lowpass', f: 650, dur: .06, vol: .45 * forca }); }),
  /** Pop de bolha: escolhas rápidas (tocar numa opção, abrir um card). Novo, ainda não usado nas telas. */
  pop: efeito('pop', 40, () => { bolha(varia(880, .04)); }),
};

/** Ruído contínuo da arquibancada (só na entrada em campo). nivel 0–1; null encerra. */
export function arquibancada(nivel: number | null) {
  try {
    if (nivel === null) { torcida?.parar(); torcida = null; return; }
    if (!acordar() || !ctx || !mestre || !chiado) return;
    if (!torcida) {
      const s = ctx.createBufferSource(); s.buffer = chiado; s.loop = true;
      const a = ctx.createBiquadFilter(); a.type = 'bandpass'; a.frequency.value = 480; a.Q.value = .6;
      const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 1400;
      const g = ctx.createGain(); g.gain.value = .0001;
      // onda lenta: a torcida respira
      const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .23; lg.gain.value = 130; l.connect(lg); lg.connect(a.frequency);
      s.connect(a); a.connect(b); b.connect(g); g.connect(mestre); s.start(); l.start();
      const c = ctx;
      torcida = { ganho: g, parar: () => { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(.0001, c.currentTime, .15); setTimeout(() => { try { s.stop(); l.stop(); } catch { /* já parou */ } }, 900); } };
    }
    torcida.ganho.gain.setTargetAtTime(.04 + nivel * .18, ctx.currentTime, .5);
  } catch { /* segue mudo */ }
}
