// CÓPIA DO MOTOR ANTIGO, só para a página de prévia comparar. Apagar junto com src/app/previa-sons ao pôr os sons novos no ar.
// Motor de som do Tigre FC: tudo sintetizado na hora com a Web Audio API (método da skill aberta "game-audio", MIT).
// Sem arquivo para baixar, sem licença de terceiros. Regras: só toca depois do primeiro toque do torcedor (exigência do
// navegador), um botão desliga tudo e a escolha fica guardada no aparelho. Se algo falhar, o jogo segue mudo.
const CHAVE = 'tfc27:som-antigo';
const VOLUME = 2.2; // antes do limitador: caixinha de celular precisa de corpo; o limitador segura o pico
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
      const limite = ctx.createDynamicsCompressor(); limite.threshold.value = -9; limite.knee.value = 8; limite.ratio.value = 14; limite.attack.value = .002; limite.release.value = .16;
      mestre = ctx.createGain(); mestre.gain.value = VOLUME; mestre.connect(limite); limite.connect(ctx.destination);
      const n = ctx.sampleRate * 2; chiado = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = chiado.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      // Eco de estádio
      const m = Math.floor(ctx.sampleRate * 1.6), ir = ctx.createBuffer(2, m, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < m; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / m, 3.2); }
      const eco = ctx.createConvolver(); eco.buffer = ir; sala = ctx.createGain(); sala.gain.value = .5; sala.connect(eco); eco.connect(mestre);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}

type Tom = { f: number; ate?: number; tipo?: OscillatorType; em?: number; dur: number; vol: number; eco?: number; ataque?: number };
function tom(o: Tom) {
  if (!ctx || !mestre || !sala) return;
  const t = ctx.currentTime + (o.em ?? 0), osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = o.tipo ?? 'sine'; osc.frequency.setValueAtTime(o.f, t); if (o.ate) osc.frequency.exponentialRampToValueAtTime(o.ate, t + o.dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.vol, t + (o.ataque ?? .004)); g.gain.exponentialRampToValueAtTime(.0001, t + o.dur);
  osc.connect(g); g.connect(mestre); if (o.eco) { const e = ctx.createGain(); e.gain.value = o.eco; g.connect(e); e.connect(sala); }
  osc.start(t); osc.stop(t + o.dur + .05);
}
type Sopro = { tipo: BiquadFilterType; f: number; ate?: number; q?: number; em?: number; dur: number; vol: number; ataque?: number; eco?: number };
function sopro(o: Sopro) {
  if (!ctx || !mestre || !sala || !chiado) return;
  const t = ctx.currentTime + (o.em ?? 0), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = chiado; f.type = o.tipo; f.Q.value = o.q ?? .8; f.frequency.setValueAtTime(o.f, t); if (o.ate) f.frequency.exponentialRampToValueAtTime(o.ate, t + o.dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.vol, t + (o.ataque ?? .003)); g.gain.exponentialRampToValueAtTime(.0001, t + o.dur);
  s.connect(f); f.connect(g); g.connect(mestre); if (o.eco) { const e = ctx.createGain(); e.gain.value = o.eco; g.connect(e); e.connect(sala); }
  s.start(t, Math.random()); s.stop(t + o.dur + .05);
}
/** Toca só se o som estiver ligado, com intervalo mínimo por efeito (evita metralhadora). */
const efeito = (nome: string, minimo: number, toca: (...a: number[]) => void) => (...a: number[]) => {
  try {
    if (!acordar()) return;
    const agora = performance.now(); if (agora - (ultimo[nome] ?? -1e9) < minimo) return; ultimo[nome] = agora;
    toca(...a);
  } catch { /* segue mudo */ }
};

export const som = {
  toque: efeito('toque', 30, () => { tom({ f: 900, ate: 520, tipo: 'triangle', dur: .05, vol: .16 }); }),
  /** Carta cortando o ar antes de cair. */
  queda: efeito('queda', 60, () => { sopro({ tipo: 'bandpass', f: 2400, ate: 320, q: 1.4, dur: .44, vol: .42, ataque: .22 }); }),
  /** Carta batendo no gramado. força 0–1: grave que treme, estalo do gramado e terra caindo depois. */
  impacto: efeito('impacto', 45, (forca = 1, em = 0) => {
    const v = .35 + forca * .65;
    tom({ f: 150, ate: 34, dur: .34 + forca * .22, vol: .95 * v, em, eco: .35 * forca });
    tom({ f: 78, ate: 40, tipo: 'triangle', dur: .16, vol: .5 * v, em });
    sopro({ tipo: 'lowpass', f: 1500, ate: 140, dur: .2, vol: .75 * v, em, eco: .3 * forca });
    sopro({ tipo: 'highpass', f: 3200, dur: .035, vol: .22 * v, em });
    sopro({ tipo: 'bandpass', f: 950, ate: 420, q: .6, dur: .5, vol: .09 * v, em: em + .05, ataque: .06 });
  }),
  /** Refletor ligando: relé e zumbido. */
  refletor: efeito('refletor', 90, () => { sopro({ tipo: 'bandpass', f: 1700, q: 2, dur: .09, vol: 1.1, eco: .6 }); tom({ f: 92, tipo: 'sawtooth', dur: .5, vol: .16, ataque: .02 }); }),
  capitao: efeito('capitao', 120, () => { [523, 659, 784, 1047].forEach((f, i) => tom({ f, tipo: 'triangle', em: i * .07, dur: .32, vol: .2, eco: .35 })); }),
  heroi: efeito('heroi', 120, () => { [392, 587, 880].forEach((f, i) => tom({ f, tipo: 'sawtooth', em: i * .06, dur: .28, vol: .09, eco: .4 })); }),
  moeda: efeito('moeda', 90, () => { tom({ f: 988, tipo: 'square', dur: .07, vol: .06 }); tom({ f: 1319, tipo: 'square', em: .07, dur: .28, vol: .07, eco: .2 }); }),
  conta: efeito('conta', 45, (passo = 0) => { tom({ f: 420 + Math.min(12, passo) * 48, tipo: 'triangle', dur: .11, vol: .34 }); }),
  certo: efeito('certo', 120, () => { [659, 988].forEach((f, i) => tom({ f, tipo: 'triangle', em: i * .09, dur: .3, vol: .2, eco: .25 })); }),
  errado: efeito('errado', 120, () => { tom({ f: 210, ate: 120, tipo: 'square', dur: .26, vol: .2 }); sopro({ tipo: 'lowpass', f: 500, dur: .12, vol: .2 }); }),
  confirmar: efeito('confirmar', 200, () => { sopro({ tipo: 'bandpass', f: 1300, q: 1.6, dur: .06, vol: .5 }); [392, 523, 784].forEach((f, i) => tom({ f, tipo: 'triangle', em: .06 + i * .08, dur: .4, vol: .2, eco: .4 })); }),
  /** Apito do árbitro: dois tons batendo, como a bolinha dentro do apito. */
  apito: efeito('apito', 400, (longo = 0) => {
    const um = (em: number, dur: number) => { for (let i = 0; i < Math.floor(dur / .028); i++) tom({ f: i % 2 ? 2350 : 2180, tipo: 'square', em: em + i * .028, dur: .034, vol: .075, eco: .5 }); };
    um(0, longo ? .7 : .22);
  }),
  /** Explosão da arquibancada. */
  festa: efeito('festa', 600, () => {
    sopro({ tipo: 'bandpass', f: 520, ate: 980, q: .5, dur: 3.4, vol: .62, ataque: .28, eco: .5 });
    sopro({ tipo: 'bandpass', f: 1500, ate: 1100, q: .7, dur: 2.6, vol: .26, ataque: .4, eco: .4 });
    [261.6, 329.6, 392, 523.3].forEach((f, i) => tom({ f, tipo: 'sawtooth', em: .05 + i * .012, dur: 1.5, vol: .06, ataque: .03, eco: .7 }));
  }),
  /** Tambor da torcida: marca o passo entre um jogador e outro. */
  tambor: efeito('tambor', 60, (forca = .6) => { tom({ f: 118, ate: 62, dur: .2, vol: .75 * forca, eco: .3 }); sopro({ tipo: 'lowpass', f: 700, dur: .06, vol: .5 * forca }); }),
};

/** Ruído contínuo da arquibancada (só na entrada em campo). nivel 0–1; null encerra. */
export function arquibancada(nivel: number | null) {
  try {
    if (nivel === null) { torcida?.parar(); torcida = null; return; }
    if (!acordar() || !ctx || !mestre || !chiado) return;
    if (!torcida) {
      const s = ctx.createBufferSource(); s.buffer = chiado; s.loop = true;
      const a = ctx.createBiquadFilter(); a.type = 'bandpass'; a.frequency.value = 480; a.Q.value = .6;
      const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 1500;
      const g = ctx.createGain(); g.gain.value = .0001;
      // onda lenta: a torcida respira
      const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = .23; lg.gain.value = 130; l.connect(lg); lg.connect(a.frequency);
      s.connect(a); a.connect(b); b.connect(g); g.connect(mestre); s.start(); l.start();
      const c = ctx;
      torcida = { ganho: g, parar: () => { g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(.0001, c.currentTime, .15); setTimeout(() => { try { s.stop(); l.stop(); } catch { /* já parou */ } }, 900); } };
    }
    torcida.ganho.gain.setTargetAtTime(.04 + nivel * .2, ctx.currentTime, .5);
  } catch { /* segue mudo */ }
}
