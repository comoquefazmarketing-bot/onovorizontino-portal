// Termômetro de Pertinência: dá uma nota de 0 a 100 para cada notícia que o Radar encontra e decide o destino dela.
//  • VERDE (publica sozinho): nota ≥ 75, fato oficial ou confirmado por imprensa séria, nunca boato, furo ou base.
//  • AMARELO (rascunho + aviso ao Felipe): nota de 50 a 74, ou nota alta barrada por alguma trava.
//  • CINZA (só fica registrado): nota abaixo de 50.
// Regras puras, sem banco: dá para testar e explicar cada ponto da nota.

export type Faixa = 'verde' | 'amarelo' | 'cinza';

export type EntradaTermometro = {
  titulo: string;
  fonte: string;
  oficial: boolean;          // veio do site do clube
  categoria: string;         // oficial | mercado | jogo | bastidores | boato | base | outro
  prioridade: number;        // 1 a 5 (interesse da torcida, dado pelo Radar)
  furo: boolean;             // informação nova ainda não oficial
  relevante: boolean;
  confirmacoes: number;      // outras fontes diferentes com a mesma notícia nas últimas 48 h
  confirmacoesSerias: number; // dessas, quantas são imprensa de primeira linha
  jaCoberto: boolean;        // o portal já publicou o assunto nas últimas 48 h
};

export type Leitura = { nota: number; faixa: Faixa; motivos: string[]; travas: string[] };

/** Fontes oficiais (clube, FURIA, federações). */
export const FONTE_OFICIAL = /(site do clube|gremionovorizontino|furia|federa[cç][aã]o paulista|\bfpf\b|\bcbf\b|confedera[cç][aã]o brasileira)/i;
/** Imprensa de primeira linha (apuração própria e responsabilidade editorial conhecidas). */
export const FONTE_SERIA = /(\bge\b|globo|sportv|lance|gazeta esportiva|espn|uol|\bband\b|placar|itatiaia|estad[aã]o|folha|cnn|terra|o tempo|nsc|o liberal|goal|trivela|r7|correio|metr[oó]poles|jovem pan|diario do grande abc|dgabc|futebol ?interior|futebolinterior)/i;

export const ehSeria = (fonte: string) => FONTE_OFICIAL.test(fonte) || FONTE_SERIA.test(fonte);

/** Pesos do cálculo. Padrão = os de 23/12/2026; o aprendizado semanal só muda a natureza, com o ok do Felipe (termometro-pesos.ts). */
export type PesosTermometro = { fonte: { oficial: number; seria: number; secundaria: number }; natureza: Record<string, number> };
const PADRAO: PesosTermometro = { fonte: { oficial: 45, seria: 30, secundaria: 12 }, natureza: { oficial: 25, jogo: 18, mercado: 15, bastidores: 12, outro: 5, base: 5, boato: 0 } };

export function medirTermometro(e: EntradaTermometro, pesos: PesosTermometro = PADRAO): Leitura {
  const motivos: string[] = [];
  const travas: string[] = [];
  let nota = 0;

  // 1. Credibilidade da fonte (até 45)
  const pf = pesos.fonte;
  if (e.oficial || FONTE_OFICIAL.test(e.fonte)) { nota += pf.oficial; motivos.push(`fonte oficial +${pf.oficial}`); }
  else if (FONTE_SERIA.test(e.fonte)) { nota += pf.seria; motivos.push(`imprensa de primeira linha +${pf.seria}`); }
  else { nota += pf.secundaria; motivos.push(`fonte secundária +${pf.secundaria}`); }

  // 2. Confirmação cruzada (até 20)
  const conf = Math.min(2, e.confirmacoes);
  if (conf) { nota += conf * 10; motivos.push(`confirmada por mais ${e.confirmacoes} fonte(s) +${conf * 10}`); }

  // 3. Natureza do fato (até 25)
  const natureza = pesos.natureza;
  const pn = e.furo || e.categoria === 'boato' ? 0 : natureza[e.categoria] ?? 5;
  nota += pn; motivos.push(`${e.furo ? 'furo/especulação' : e.categoria} +${pn}`);

  // 4. Interesse da torcida (até 10)
  const pi = Math.max(1, Math.min(5, Math.round(e.prioridade))) * 2;
  nota += pi; motivos.push(`interesse ${e.prioridade}/5 +${pi}`);

  nota = Math.max(0, Math.min(100, nota));

  // Travas: nada disso vai ao ar sem o Felipe ver
  if (!e.relevante) travas.push('não é sobre o clube');
  if (e.furo || e.categoria === 'boato') travas.push('especulação ou furo: precisa de aprovação');
  if (e.categoria === 'base') travas.push('categorias de base (atletas menores de idade)');
  if (e.jaCoberto) travas.push('o portal já cobriu o assunto nas últimas 48 h');
  const oficial = e.oficial || FONTE_OFICIAL.test(e.fonte);
  if (!oficial && e.confirmacoesSerias < 1) travas.push('sem confirmação de uma segunda fonte séria');

  // Furo ou boato quente (interesse alto ou já repercutido) nunca some: vai para o Felipe decidir
  const furoQuente = (e.furo || e.categoria === 'boato') && (e.prioridade >= 4 || e.confirmacoes >= 2);
  const faixa: Faixa = !e.relevante ? 'cinza' : nota >= 75 && travas.length === 0 ? 'verde' : nota >= 50 || furoQuente ? 'amarelo' : 'cinza';
  return { nota, faixa, motivos, travas };
}

// ── Semelhança entre manchetes (para contar confirmações e evitar repetir assunto) ──
const VAZIAS = new Set(['furia', 'gremio', 'novorizontino', 'tigre', 'o', 'a', 'os', 'as', 'de', 'do', 'da', 'dos', 'das', 'e', 'em', 'no', 'na', 'nos', 'nas', 'para', 'pra', 'com', 'um', 'uma', 'por', 'que', 'se', 'ao', 'aos', 'mais', 'apos', 'sobre', 'como', 'sem', 'diz', 'sera', 'ser', 'vai', 'tem']);
export const palavrasChave = (s: string) => new Set(
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/)
    .filter((w) => w.length >= 3 && !VAZIAS.has(w)));

/** Parecido o bastante para ser a mesma notícia: 2 palavras em comum com Jaccard ≥ 0,4, ou 3+ com Jaccard ≥ 0,2. */
export function mesmaNoticia(a: string, b: string): boolean {
  const A = palavrasChave(a), B = palavrasChave(b);
  let comum = 0;
  for (const w of A) if (B.has(w)) comum++;
  const uniao = A.size + B.size - comum;
  const j = uniao > 0 ? comum / uniao : 0;
  return (comum >= 2 && j >= 0.4) || (comum >= 3 && j >= 0.2);
}
