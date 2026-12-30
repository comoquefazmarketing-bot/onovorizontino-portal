// Notícia quente: quando a Redação pode publicar sozinha (decisão do Felipe, 30/12/2026).
// Regras puras, sem banco e sem IA, para dar para testar e explicar cada recusa.
import { medirTermometro, mesmaNoticia } from '@/lib/termometro';

export const LIMITES_QUENTE = { porDia: 2, tentativasDia: 6, horaInicio: 6, horaFim: 23, notaMinima: 60, interesseMinimo: 4, portais: 2, esperaMin: 30, palavras: 1500 } as const;

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

// Nome exato ou domínio: "Folha de Pernambuco" não é a Folha. ge e G1 são da mesma casa e contam como um só.
const GRANDES: { nome: string; nomes: string[]; dominios: string[] }[] = [
  { nome: 'ge', nomes: ['ge', 'g1', 'globoesporte', 'globo esporte'], dominios: ['ge.globo.com', 'g1.globo.com', 'globoesporte.globo.com'] },
  { nome: 'ESPN', nomes: ['espn', 'espn brasil', 'espn.com.br'], dominios: ['espn.com.br'] },
  { nome: 'UOL', nomes: ['uol', 'uol esporte', 'bol'], dominios: ['uol.com.br'] },
  { nome: 'Lance!', nomes: ['lance!', 'lance'], dominios: ['lance.com.br'] },
  { nome: 'TNT Sports', nomes: ['tnt sports', 'tnt sports brasil'], dominios: ['tntsports.com.br'] },
  { nome: 'Gazeta Esportiva', nomes: ['gazeta esportiva'], dominios: ['gazetaesportiva.com'] },
  { nome: 'CNN Brasil', nomes: ['cnn brasil', 'cnn'], dominios: ['cnnbrasil.com.br'] },
  { nome: 'Band', nomes: ['band', 'band esporte', 'band.com.br'], dominios: ['band.com.br', 'band.uol.com.br'] },
  { nome: 'Placar', nomes: ['placar', 'revista placar'], dominios: ['placar.com.br'] },
  { nome: 'Folha', nomes: ['folha', 'folha de s.paulo', 'folha de s. paulo'], dominios: ['folha.uol.com.br'] },
  { nome: 'Estadão', nomes: ['estadao', 'o estado de s. paulo'], dominios: ['estadao.com.br'] },
];
const DOMINIO_DO: Record<string, string> = Object.fromEntries(GRANDES.map((g) => [g.nome, g.dominios[0]]));
/** Onde procurar a segunda confirmação quando o Radar só trouxe um portal. */
export const PORTAIS_BUSCA = ['UOL', 'ESPN', 'Gazeta Esportiva', 'Lance!', 'TNT Sports', 'ge', 'Placar'] as const;
export const dominioDoPortal = (nome: string) => DOMINIO_DO[nome];

/** Nome do grande portal, ou null. Aceita o nome do veículo ou o domínio. */
export function grandePortal(fonte: string): string | null {
  const f = norm(fonte).replace(/^www\./, '');
  const porNome = GRANDES.find((g) => g.nomes.includes(f));
  if (porNome) return porNome.nome;
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(f)) return null;
  // Domínio mais específico primeiro: folha.uol.com.br é Folha, não UOL
  const achados = GRANDES.flatMap((g) => g.dominios.filter((d) => f === d || f.endsWith(`.${d}`)).map((d) => ({ nome: g.nome, d })));
  return achados.sort((a, b) => b.d.length - a.d.length)[0]?.nome ?? null;
}

/** Ainda não aconteceu: negociação, interesse, acerto encaminhado. Espera o Felipe. */
export const ESPECULACAO = /\b(negoci(a|am|ar|ou|acao|acoes)|interess\w*|sond\w+|propost\w+|mira|miram|alvos?|pode|podem|poderia\w*|deve|devem|deveria\w*|perto de|proxim[oa]s? de|encaminh\w+|conversas?|estaria\w*|avanca\w*|disputa(m)? por|cobic\w+|monitor\w+|quer|querem|tenta\w*|rumor\w*|especul\w+|na lista|cotad[oa]s?|cogit\w+|estud[ao]\w*)\b/;
/** Assunto delicado: nunca sai sozinho. */
export const DELICADO = /\b(polic\w*|pres[oa]s?|prisao|crime\w*|criminos\w*|acus\w+|denunci\w+|investig\w+|justica|judicia\w*|process(o|a|ado|ada|ou)|tribunal|stjd|divid\w+|devendo|devedor\w*|cobra|cobram|cobranca|calote|racis\w+|injuria\w*|assedi\w+|agress\w+|agredi\w+|estupr\w+|violenc\w+|morr\w+|morte|mort[oa]s?|falec\w+|velorio|luto|acidente|hospital\w*|internad\w+|cirurgia|lesa[oa]\w*|lesion\w+|doenca|cancer|doping|dopad\w+|droga\w*|apostas|manipula\w+|fraude|golpe|separa\w+|divorci\w+|gravid\w+|namor\w+|depress\w+|suicid\w+|menor de idade)\b/;
export const ehEspeculacao = (t: string) => ESPECULACAO.test(norm(t));
export const ehDelicado = (t: string) => DELICADO.test(norm(t));

export type ItemQuente = { id: string; titulo: string; fonte: string; link: string; oficial: boolean; categoria: string; prioridade: number; resumo: string; descricao: string; quando: string };
export type Avaliacao = { lider: ItemQuente; itens: ItemQuente[]; portais: string[]; nota: number; motivos: string[]; coberta: boolean; apta: boolean };

/** Junta as manchetes da mesma notícia e diz, para cada uma, se pode sair sozinha e por quê. */
export function avaliarQuentes(itens: ItemQuente[], titulosPublicados: string[]): Avaliacao[] {
  const ordem = [...itens].sort((a, b) => Number(ehEspeculacao(a.titulo)) - Number(ehEspeculacao(b.titulo)) || Number(Boolean(grandePortal(b.fonte))) - Number(Boolean(grandePortal(a.fonte))) || b.prioridade - a.prioridade || a.quando.localeCompare(b.quando) || a.id.localeCompare(b.id));
  const usados = new Set<string>(), saida: Avaliacao[] = [];
  for (const lider of ordem) {
    if (usados.has(lider.id)) continue;
    const grupo = ordem.filter((o) => !usados.has(o.id) && (o.id === lider.id || mesmaNoticia(o.titulo, lider.titulo)));
    grupo.forEach((g) => usados.add(g.id));
    // Só conta como confirmação a manchete que dá o fato como consumado
    const portais = [...new Set(grupo.filter((g) => !ehEspeculacao(g.titulo)).map((g) => grandePortal(g.fonte)).filter((x): x is string => Boolean(x)))];
    const interesse = Math.max(...grupo.map((g) => g.prioridade)), extras = Math.max(0, portais.length - 1);
    const categoria = grupo.some((g) => g.categoria === 'base') ? 'base' : lider.categoria;
    const nota = medirTermometro({ titulo: lider.titulo, fonte: lider.fonte, oficial: lider.oficial, categoria, prioridade: interesse, furo: false, relevante: true, confirmacoes: extras, confirmacoesSerias: extras, jaCoberto: false }).nota;
    const coberta = grupo.some((g) => titulosPublicados.some((t) => mesmaNoticia(t, g.titulo)));
    const motivos: string[] = [];
    if (categoria === 'base') motivos.push('categorias de base');
    if (grupo.some((g) => ehDelicado(`${g.titulo} ${g.resumo}`))) motivos.push('assunto delicado');
    if (categoria === 'boato' || ehEspeculacao(lider.titulo)) motivos.push('negociação ou boato, ainda não é fato');
    if (portais.length < LIMITES_QUENTE.portais) motivos.push(portais.length ? `só ${portais[0]} confirmou entre os grandes portais` : 'nenhum grande portal confirmou');
    if (interesse < LIMITES_QUENTE.interesseMinimo) motivos.push(`interesse ${interesse} de 5`);
    if (nota < LIMITES_QUENTE.notaMinima) motivos.push(`nota ${nota}, mínimo ${LIMITES_QUENTE.notaMinima}`);
    if (coberta) motivos.push('o portal já cobriu');
    saida.push({ lider, itens: grupo, portais, nota, motivos, coberta, apta: motivos.length === 0 });
  }
  return saida.sort((a, b) => Number(b.apta) - Number(a.apta) || b.portais.length - a.portais.length || b.nota - a.nota);
}

/** Só falta o segundo portal (a nota sobe junto com a confirmação): vale procurar nos outros. */
export const faltaSoPortal = (a: Avaliacao) => a.portais.length === 1 && a.motivos.every((m) => m.startsWith('só ') || m.startsWith('nota '));

// ── Travas do texto ──
export type Materia = { titulo: string; resumo: string; secoes: { intertitulo: string; paragrafos: string[] }[]; palavras: string[] };
const PORTAL = /na opini[aã]o do portal/i;
const numeros = (s: string) => new Set((s.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/\./g, '').replace(',', '.')));
const palavrasDe = (s: string) => norm(s).replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter(Boolean);
export const textoDa = (m: Materia) => m.secoes.flatMap((s) => s.paragrafos).join(' ');
export const contarPalavras = (s: string) => (s.match(/\S+/g) ?? []).length;

/** Problemas do texto diante do material lido. Lista vazia = passou. */
export function conferirTexto(m: Materia, material: string, fontes: string[]): string[] {
  const p: string[] = [], corpo = textoDa(m), tudo = `${m.titulo} ${m.resumo} ${m.secoes.map((s) => s.intertitulo).join(' ')} ${corpo}`;
  const total = contarPalavras(corpo);
  if (total < LIMITES_QUENTE.palavras) p.push(`texto com ${total} palavras, mínimo ${LIMITES_QUENTE.palavras}`);
  const ok = numeros(material), sem = [...numeros(tudo)].filter((n) => !ok.has(n) && n !== '2026' && n !== '2027');
  if (sem.length) p.push(`números que não estão nas fontes: ${sem.slice(0, 8).join(', ')}`);
  const base = ` ${palavrasDe(material).join(' ')} `;
  const falas = [...tudo.matchAll(/[“"]([^”"]{12,})[”"]/g)].map((x) => x[1]).filter((f) => !base.includes(` ${palavrasDe(f).join(' ')} `));
  if (falas.length) p.push(`fala que não está nas fontes: ${falas[0].slice(0, 80)}`);
  // Sem copiar: nenhuma sequência de 14 palavras igual à fonte, fora das falas entre aspas
  const w = palavrasDe(corpo.replace(/[“"][^”"]*[”"]/g, ' | '));
  for (let i = 0; i + 14 <= w.length; i++) if (base.includes(` ${w.slice(i, i + 14).join(' ')} `)) { p.push(`trecho igual ao da fonte: ${w.slice(i, i + 14).join(' ')}`); break; }
  if (!m.secoes.some((s) => /an[aá]lise do portal/i.test(s.intertitulo) && PORTAL.test(s.paragrafos.join(' ')))) p.push('falta a seção "Análise do portal" marcada como opinião');
  if (!fontes.some((f) => ` ${palavrasDe(m.secoes[0]?.paragrafos.join(' ') ?? '').join(' ')} `.includes(` ${palavrasDe(f).join(' ')} `))) p.push('a abertura não cita a fonte');
  if (ehDelicado(m.titulo)) p.push('título com assunto delicado');
  const paragrafos = m.secoes.flatMap((s) => s.paragrafos.map(norm));
  if (new Set(paragrafos).size < paragrafos.length) p.push('parágrafo repetido');
  return p;
}
