// Regras puras do setor Instagram (sem banco e sem rede, para dar para testar e explicar).
// A IA sugere; quem decide se algo pode sair sem o Felipe são estas regras.

export const TIPOS = ['leve', 'pergunta', 'critica', 'ofensa', 'boato', 'sensivel'] as const;
export type Tipo = (typeof TIPOS)[number];

export const norm = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9@ ]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Comentário só com emoji, pontuação ou marcação de amigo. */
export const soEmoji = (t: string) => !/[\p{L}\p{N}]/u.test(t.replace(/@[\w.]+/g, ''));

const OFENSA = /\b(cul|kul|cuzao|fdp|filh\w* da puta|arrombad\w*|vai se f\w*|foda se|otari\w*|idiota\w*|imbecil\w*|va a? ?(merda|mierda))\b/;
// Palavrão que também aparece em comemoração, e zombaria: a regra manda esperar o Felipe em vez de tratar como ofensa.
const PESADA = /\b(merda|mierda|porra|caralho|cu|puta|puto|burro|palhac\w*|lixo|vergonha|gord[oa]|nojo)\b/;
// Assuntos em que um deslize custa caro: contrato, venda, dinheiro, mudança de cidade/estádio, acusação.
const SENSIVEL = /\b(contrato|venda|vender\w*|vendeu|venderam|vendido|comprar\w*|compraram|saf|acionista\w*|dinheiro|divida\w*|salario\w*|pacaembu|itapolis|processo|justica|advogad\w*|policia|roubo|roubar\w*|ladrao|corrup\w*|aposta\w*|menor de idade|morreu|faleceu|morte|suicid\w*|racis\w*|politic\w*|prefeit\w*)\b/;
const CRITICA = /\b(mentira|piorar?|piore|cair|caia|acab(ou|aram)|perd(eu|er)|horrivel|cagaram|lament\w*|infelizmente|desastre|nunca vou|inaceitavel|furianao)\b/;

/** Primeira leitura, sem IA. null = nada chamou a atenção. */
export function triagem(texto: string): Tipo | null {
  const t = norm(texto);
  if (OFENSA.test(t)) return 'ofensa';
  if (SENSIVEL.test(t)) return 'sensivel';
  if (CRITICA.test(t) || PESADA.test(t)) return 'critica';
  return null;
}

const PESO: Record<Tipo, number> = { leve: 0, pergunta: 1, critica: 2, boato: 3, sensivel: 4, ofensa: 5 };
/** Entre a regra e a IA, vale sempre a leitura mais cautelosa. */
export const maisCauteloso = (a: Tipo | null, b: Tipo) => (a && PESO[a] > PESO[b] ? a : b);

// Frases que o perfil já repetiu demais (de 26/11 a 25/12/2026) e palavras vetadas pelo Felipe.
const BATIDAS = ['tamo junto', 'pra cima', 'comenta ai', 'valeu demais', 'bora fazer historia', 'ta la em cima', 'viciad'];
const numeros = (t: string) => t.match(/\d+/g) ?? [];
const trios = (t: string) => { const s = ` ${norm(t).replace(/@[\w.]+/g, '').trim()} `; return new Set(Array.from({ length: Math.max(0, s.length - 2) }, (_, i) => s.slice(i, i + 3))); };
export function parecido(a: string, b: string): number {
  const x = trios(a), y = trios(b); if (!x.size || !y.size) return 0;
  let n = 0; x.forEach((k) => { if (y.has(k)) n++; });
  return n / (x.size + y.size - n);
}
const abertura = (t: string) => norm(t).replace(/@[\w.]+/g, '').trim().split(' ').slice(0, 3).join(' ');

/** Confere a resposta escrita pela IA. Devolve o motivo quando não serve. */
export function reprovar(resposta: unknown, fatos: string, recentes: string[]): string | null {
  if (typeof resposta !== 'string') return 'sem texto';
  const t = resposta.trim(), n = norm(t);
  if (t.length < 4 || t.length > 220) return 'tamanho';
  if (/https?:|www\.|\.com|#|@/i.test(t)) return 'link, hashtag ou marcação';
  if (BATIDAS.some((b) => n.includes(b))) return 'frase batida';
  if (/\b(garant\w+|confirmad\w+|oficial\w*)\b/.test(n) && !/\b(confirmad|oficial|garant)/.test(norm(fatos))) return 'afirma sem fonte';
  if (/\b(nos do clube|nosso clube|somos o clube|nossa diretoria)\b/.test(n)) return 'parece perfil oficial';
  if (OFENSA.test(n) || PESADA.test(n)) return 'palavra imprópria';
  const nf = new Set(numeros(fatos));
  if (numeros(t).some((x) => !nf.has(x))) return 'número fora dos fatos';
  if (recentes.some((r) => parecido(r, t) > 0.45)) return 'parecida com outra resposta';
  if (abertura(t) && recentes.slice(0, 15).some((r) => abertura(r) === abertura(t))) return 'mesma abertura';
  return null;
}

// ── Direct ───────────────────────────────────────────────────────────────────
export const LINK_DIRECT = 'https://www.onovorizontino.com.br/tigre-fc?utm_source=instagram&utm_medium=direct&utm_campaign=comentario';
const ESTREIA = Date.parse('2027-01-09T16:00:00-03:00');
const ABERTURAS = [
  'Vi seu comentário no post e pensei: esse aí tem que estar no Tigre FC 🐯',
  'Quem comenta assim entende de Tigre. Bora provar no Tigre FC? 🐯',
  'Seu comentário já entrou em campo. Agora falta o seu time 🐯',
];
/** Convite para o Tigre FC. `n` só alterna a primeira frase. */
export function textoDirect(n: number, agora = Date.now()): string {
  const estreia = agora < ESTREIA ? ' A primeira rodada é sábado, 09/01, contra o Corinthians.' : '';
  return `${ABERTURAS[Math.abs(n) % ABERTURAS.length]}\n\nÉ o jogo grátis da torcida: você escala os 11, escolhe o capitão, crava o placar e disputa o ranking.${estreia}\n\nMonta o seu: ${LINK_DIRECT}\n\nRecado automático do portal O Novorizontino, mídia independente. Só mandamos uma vez.`;
}

/** Destino de cada parte. `auto` só vale para o que o Felipe liberou no painel. */
export function destinos(p: { tipo: Tipo; equipe: boolean; temResposta: boolean; autoResposta: boolean; autoDirect: boolean }) {
  const leve = p.tipo === 'leve' && !p.equipe;
  return {
    resposta: p.tipo === 'ofensa' ? 'ignorada' : leve && p.temResposta && p.autoResposta ? 'aprovada' : 'aguarda',
    // Convite nunca vai para ofensa nem para parceiro/clube; crítica e assunto sensível esperam o Felipe.
    direct: p.tipo === 'ofensa' || p.equipe ? 'ignorado' : (leve || p.tipo === 'pergunta') && p.autoDirect ? 'aprovado' : 'aguarda',
  } as const;
}
