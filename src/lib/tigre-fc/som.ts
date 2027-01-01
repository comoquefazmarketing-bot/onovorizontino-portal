// Motor de som do Tigre FC (5ª geração, dez/2026): gravações de /public/sounds; chute, luva e trave são modelados por
// física (scripts no LEIA-ME.txt). Regras: só toca depois do primeiro toque do torcedor (exigência do navegador), um botão desliga
// tudo e a escolha fica guardada no aparelho. Se um arquivo falhar, aquele som fica mudo e o jogo segue.
const CHAVE = 'tfc27:som';
/** Volumes finais, contra clipping: torcida ambiente 12%, apitos 4,5%, impactos e rede 35% (teto também dos demais). */
const VOLUME_AMBIENTE = .12, VOLUME_APITO = .045, VOLUME_IMPACTO = .35;
let ligado: boolean | null = null;
let ctx: AudioContext | null = null;
let mix: { saida: GainNode; efeitos: GainNode; arena: GainNode } | null = null;
const ultimo: Record<string, number> = {};

export function somLigado() {
  if (ligado === null) { try { ligado = localStorage.getItem(CHAVE) !== 'off'; } catch { ligado = true; } }
  return ligado;
}
export function ligarSom(v: boolean) {
  ligado = v;
  try { localStorage.setItem(CHAVE, v ? 'on' : 'off'); } catch { /* modo privado */ }
  if (ctx && mix) mix.saida.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, .02);
  if (!v) sessao('auto');
  window.dispatchEvent(new CustomEvent('tfc:som', { detail: v }));
  if (v) { destravar(); som.toque(); nivelar(.4); }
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
// ARQUIVOS
const ARQUIVOS = {
  gol: 'torcida-gol', quase: 'torcida-quase', rugido: 'torcida-suave', ambiente: 'ambiente-suave',
  clique: 'clique', encaixe: 'encaixe', rede: 'gol-rede', whoosh: 'whoosh', aba: 'aba', scifi: 'impacto-scifi',
  tigre: 'tigre-ataque', boom: 'boom', cravar: 'cravar', apito: 'apito-curto', chuteBola: 'chute', luva: 'luva', trave: 'trave', apitoFinal: 'apito-final',
} as const;
type Arquivo = keyof typeof ARQUIVOS;
const buffers: Partial<Record<Arquivo, Promise<AudioBuffer | null>>> = {};
function decodificar(c: AudioContext, ab: ArrayBuffer) {
  return new Promise<AudioBuffer>((ok, erro) => { const p = c.decodeAudioData(ab, ok, erro); if (p && typeof p.then === 'function') p.then(ok, erro); });
}
function carregar(nome: Arquivo) {
  const c = ctx; if (!c) return Promise.resolve(null);
  return (buffers[nome] ??= fetch(`/sounds/${ARQUIVOS[nome]}.mp3`)
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
    .then((ab) => decodificar(c, ab))
    .catch(() => { delete buffers[nome]; return null; }));
}

/** Cria ou acorda o áudio. Precisa ser chamado dentro de um toque pelo menos uma vez. */
export function acordar() {
  if (typeof window === 'undefined' || !somLigado()) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      const c = new AC(); ctx = c;
      const saida = c.createGain(), efeitos = c.createGain(), arena = c.createGain(), limite = c.createDynamicsCompressor();
      limite.threshold.value = -12; limite.knee.value = 6; limite.ratio.value = 12; limite.attack.value = .002; limite.release.value = .15;
      efeitos.gain.value = 1; arena.gain.value = 0;
      efeitos.connect(limite); arena.connect(limite); limite.connect(saida); saida.connect(c.destination);
      mix = { saida, efeitos, arena };
      // Efeitos curtos já ficam prontos; o ambiente (maior) só desce na tela que usa
      setTimeout(() => (Object.keys(ARQUIVOS) as Arquivo[]).forEach((n) => { if (!n.startsWith('ambiente')) carregar(n); }), 60);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}

type Toque = { /** Volume final, já dentro do teto dos impactos. */ ganho?: number; vol?: number; taxa?: number; pan?: number; em?: number };
/** Gravações longas: um disparo novo tira o anterior, para não empilhar torcida sobre torcida. */
const LONGOS: Arquivo[] = ['gol', 'quase', 'rugido', 'tigre'];
const tocando: Partial<Record<Arquivo, { s: AudioBufferSourceNode; g: GainNode }>> = {};
function tocar(nome: Arquivo, o: Toque = {}) {
  const c = acordar(); if (!c) return;
  const pedido = performance.now();
  carregar(nome).then((b) => {
    // Primeira vez em conexão lenta: melhor calar do que tocar fora de hora
    if (!b || !mix || !somLigado() || performance.now() - pedido > 1500) return;
    const t = c.currentTime + (o.em ?? 0), s = c.createBufferSource(), g = c.createGain();
    s.buffer = b; s.playbackRate.value = o.taxa ?? 1; g.gain.value = o.ganho !== undefined ? Math.min(VOLUME_IMPACTO, o.ganho) : nome === 'apito' || nome === 'apitoFinal' ? VOLUME_APITO : ['encaixe', 'rede', 'cravar', 'chuteBola', 'luva', 'trave'].includes(nome) ? VOLUME_IMPACTO : Math.min(VOLUME_IMPACTO, (o.vol ?? 1) * .65); s.connect(g);
    if (o.pan && typeof c.createStereoPanner === 'function') { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(p); p.connect(mix.efeitos); }
    else g.connect(mix.efeitos);
    if (LONGOS.includes(nome)) {
      const a = tocando[nome]; if (a) { a.g.gain.setTargetAtTime(0, t, .06); try { a.s.stop(t + .4); } catch { /* já parou */ } }
      tocando[nome] = { s, g };
    }
    s.start(t);
  });
}
/** Evita metralhadora: intervalo mínimo por efeito. */
const efeito = <A extends number[]>(nome: string, minimo: number, f: (...a: A) => void) => (...a: A) => {
  const agora = performance.now(); if (agora - (ultimo[nome] ?? -1e9) < minimo) return; ultimo[nome] = agora;
  try { f(...a); } catch { /* segue mudo */ }
};
const leve = (v = .05) => 1 + (Math.random() * 2 - 1) * v;

export const som = {
  // ===== Interface =====
  /** Passar o mouse: mudo (o clique basta). */
  hover: () => undefined,
  toque: efeito('toque', 30, () => tocar('clique', { vol: .5, taxa: leve() })),
  pop: efeito('pop', 40, () => tocar('clique', { vol: .5, taxa: 1.25 * leve() })),
  aba: efeito('aba', 120, () => tocar('aba', { vol: .25 })),
  transicao: efeito('transicao', 250, () => tocar('whoosh', { vol: .55 })),
  chegada: efeito('chegada', 250, () => tocar('whoosh', { vol: .35, taxa: .85 })),
  /** Card deslizando até a posição (antes do encaixe). pan = lado do campo. */
  deslize: efeito('deslize', 90, (pan: number = 0) => tocar('whoosh', { vol: .35, taxa: 1.25, pan: pan * .6 })),
  /** Encaixar jogador no campo. forca 0–1,5. */
  encaixe: efeito('encaixe', 40, (forca: number = 1, pan: number = 0) => tocar('encaixe', { vol: .7 * Math.min(1.4, Math.max(.3, forca)), taxa: leve(), pan: pan * .5 })),
  /** Chute na bola: fraco sai seco e agudo; forte sai grave, cheio e com pancada. forca 0–1. */
  chute: efeito('chute', 80, (forca: number = .6) => {
    const f = Math.max(0, Math.min(1, forca));
    tocar('chuteBola', { ganho: .18 + .17 * f, taxa: (.92 + .16 * f) * leve(.03) });
  }),
  luva: efeito('luva', 120, () => tocar('luva', { ganho: .3, taxa: leve(.04) })),
  trave: efeito('trave', 120, () => tocar('trave', { ganho: .28, taxa: leve(.02) })),
  /** Contagem: cada passo sobe um pouco. */
  conta: efeito('conta', 45, (passo: number = 0) => tocar('clique', { vol: .6, taxa: 1 + Math.min(12, Math.max(0, passo)) * .06 })),

  // ===== Momentos =====
  capitao: efeito('capitao', 120, () => { tocar('scifi', { vol: .5 }); som.tigre(); }),
  heroi: efeito('heroi', 120, () => { tocar('scifi', { vol: .45, taxa: 1.1 }); som.tigre(); }),
  moeda: efeito('moeda', 400, () => tocar('scifi', { vol: .28, taxa: 1.3 })),
  patente: efeito('patente', 1500, () => { tocar('scifi', { vol: .8 }); tocar('rugido', { vol: .8, em: .5 }); }),
  /** Escalação confirmada e vitória no Quiz 7 Pistas: apito, grito de gol e explosão da torcida. */
  confirmar: efeito('confirmar', 300, () => tocar('gol', { vol: 1 })),
  festa: efeito('festa', 600, () => { tocar('scifi', { vol: .5 }); tocar('rugido', { vol: .9, em: .2 }); }),
  rede: efeito('rede', 300, () => tocar('rede', { vol: .9 })),
  acerto: efeito('acerto', 800, () => { tocar('rede', { vol: .9 }); tocar('rugido', { vol: .8, em: .2 }); }),
  gol: efeito('gol', 1500, () => { tocar('rede', { vol: 1 }); tocar('rugido', { vol: 1, em: .18 }); }),
  /** "Uuuuh!" da torcida: errou a pista ou tirou um jogador. */
  errado: efeito('quase', 250, () => tocar('quase', { vol: .9 })),
  quase: efeito('quase', 250, () => tocar('quase', { vol: .8 })),
  /** longo = apito final. */
  apito: efeito('apito', 400, (longo: number = 0) => tocar(longo ? 'apitoFinal' : 'apito', { vol: .4 })),
  queda: efeito('queda', 90, (pan: number = 0) => tocar('whoosh', { vol: .6, taxa: .8, pan: pan * .6 })),
  impacto: efeito('impacto', 45, (forca: number = 1, em: number = 0, pan: number = 0) => tocar(forca < .3 ? 'encaixe' : 'boom', { vol: Math.max(.45, forca * .75), em, pan: pan * .6 })),
  refletor: efeito('refletor', 90, () => tocar('cravar', { vol: .4, taxa: .8 })),
  tambor: efeito('tambor', 60, (forca: number = .6) => tocar('encaixe', { vol: .8 * forca, taxa: .75 })),
  certo: efeito('certo', 120, () => tocar('rede', { vol: .7 })),
  palmas: efeito('palmas', 300, () => tocar('rugido', { vol: .7 })),
  /** Rugido de tigre: time completo, capitão, herói e patente Imortal. */
  tigre: efeito('tigre', 1200, () => tocar('tigre', { vol: .85 })),
  cravar: efeito('cravar', 150, () => tocar('cravar', { vol: .5 })),
};

// ---------------------------------------------------------------------------------------------------------------
// ARENA AO VIVO: um trecho suave de torcida, sem cornetas, repetido com emenda.
const EMENDA = 1.5;
let piso = 0, pedido = 0, relogio: ReturnType<typeof setInterval> | null = null, proximo = 0, andando = false;
let fontes: { s: AudioBufferSourceNode; g: GainNode }[] = [];

async function emendar() {
  if (!ctx || !mix || andando || ctx.state !== 'running' || ctx.currentTime < proximo - EMENDA) return;
  andando = true;
  try {
    const c = ctx, b = await carregar('ambiente');
    if (!b || !mix || !relogio) return;
    const t = c.currentTime + .05, s = c.createBufferSource(), g = c.createGain(), fim = t + b.duration;
    s.buffer = b; s.connect(g); g.connect(mix.arena);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + EMENDA); g.gain.setValueAtTime(1, fim - EMENDA); g.gain.linearRampToValueAtTime(0, fim);
    const f = { s, g }; fontes.push(f); s.onended = () => { fontes = fontes.filter((x) => x !== f); g.disconnect(); };
    s.start(t); proximo = fim;
  } finally { andando = false; }
}
/** Leva o fundo ao volume pedido pela tela; em zero, apaga e para. */
function nivelar(rapidez: number) {
  const alvo = Math.min(VOLUME_AMBIENTE, Math.max(piso, pedido));
  if (alvo > 0) {
    if (!acordar() || !ctx || !mix) return;
    mix.arena.gain.setTargetAtTime(alvo, ctx.currentTime, rapidez);
    if (!relogio) { proximo = 0; relogio = setInterval(() => { emendar().catch(() => undefined); }, 400); }
    return;
  }
  if (relogio) { clearInterval(relogio); relogio = null; }
  if (!ctx || !mix) return;
  mix.arena.gain.setTargetAtTime(0, ctx.currentTime, .3);
  const velhas = fontes, fim = ctx.currentTime + 1.6; fontes = [];
  velhas.forEach((x) => { try { x.s.stop(fim); } catch { /* já parou */ } });
}
/** Torcida da entrada em campo. nivel 0–1; null volta ao fundo da tela (ou silencia se não houver). */
export function arquibancada(nivel: number | null) {
  try { pedido = nivel === null ? 0 : Math.min(1, nivel) * .6; nivelar(.5); } catch { /* segue mudo */ }
}
/** Fundo da tela da arena, no volume pedido (.18 = 18%). null tira. */
export function ambiente(nivel: number | null) {
  try { piso = nivel ?? 0; nivelar(.8); } catch { /* segue mudo */ }
}

/** Aba foi para o fundo: pausa tudo sem perder o estado; volta ao reaparecer. */
export function fundo(oculto: boolean) {
  try { if (!ctx) return; if (oculto) ctx.suspend().catch(() => {}); else if (somLigado()) ctx.resume().catch(() => {}); } catch { /* segue */ }
}
