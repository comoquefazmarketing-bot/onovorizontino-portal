// Publicação automática do que o Termômetro de Pertinência marca como VERDE (fato oficial ou confirmado, nunca boato).
// Travas: liga/desliga por TERMOMETRO_AUTOPUBLICAR=off; só das 6h às 23h (Brasília); no máximo TERMOMETRO_LIMITE_DIA
// matérias por dia (padrão 6) e 1 por rodada; precisa de IA; o texto não pode trazer número que não esteja na fonte.
// Cada publicação vira aviso ao admin com o link, para supervisão.
// Padrão do portal (pedido do Felipe, 16/12): nota automática com pelo menos 1.500 palavras, com contexto, análise
// marcada como opinião do portal e pontos de vista. Se não chegar a 1.500 sem inventar, não publica (o item segue no Radar).
import { sql, garantirSchema } from '@/lib/db';
import { perguntarJson, iaDisponivel } from '@/lib/tigre-fc/ia';
import { salvarMateriaAuto, todasMaterias } from '@/lib/materias-auto';
import { pausado } from '@/lib/rede/pausa';
import { PAUSA_ADSENSE } from '@/lib/pausa-adsense';
import type { NovoRadar } from '@/lib/tigre-fc/radar';

export const autoPublicacaoLigada = () => (process.env.TERMOMETRO_AUTOPUBLICAR ?? 'on').trim().toLowerCase() !== 'off';
const LIMITE_DIA = Math.max(0, Number(process.env.TERMOMETRO_LIMITE_DIA ?? 6) || 6);

const CATEGORIA_PORTAL: Record<string, string> = { oficial: 'Clube', mercado: 'Mercado', jogo: 'Jogo', bastidores: 'Clube', outro: 'Clube' };

const MIN_PALAVRAS = 1500;

const SISTEMA = `Você escreve matérias para o Portal O Novorizontino, portal independente da torcida do FURIA Novorizontino (antigo Grêmio Novorizontino).
Português do Brasil, tom jornalístico, claro e próximo da torcida, sem exagero e sem emoji.

TAMANHO: a matéria precisa ter entre 1.700 e 2.000 palavras. O portal não publica nota curta. O tamanho vem de explorar o tema por todos os lados, nunca de repetir frases ou encher linguiça.

FATOS: use SOMENTE as informações dadas (manchete, fonte, descrição, resumo, texto da fonte e matérias já publicadas pelo portal). Não invente números, datas, valores, nomes, falas, placares, estatísticas ou detalhes. Se um dado não está no material, não escreva o dado; trate o assunto de forma geral.
Atribua a informação à fonte já no primeiro parágrafo ("segundo o site oficial do clube", "de acordo com o Lance!"). Especulação sempre atribuída a quem publicou.
Negociações, contratações não anunciadas e patrocínios em andamento são escritos no futuro, de forma projetada.
Não cite atletas das categorias de base, nem idade, cidade, escola ou família de ninguém.
Não copie frases da fonte: reescreva com suas palavras.

ESTRUTURA, em seções com intertítulo próprio (a primeira seção sem intertítulo):
1. Abertura: o fato, quem informou e por que importa para o torcedor.
2. Contexto: o que o portal já publicou sobre o tema e como o assunto chegou até aqui.
3. O que muda para o FURIA Novorizontino: impacto no elenco, no clube, no calendário ou na torcida, sempre a partir do material dado.
4. Pontos de vista: os argumentos a favor e as dúvidas ou riscos, apresentados com equilíbrio.
5. Uma seção com o intertítulo exato "Análise do portal", que começa com "Na opinião do portal," e deixa claro que é opinião, não fato.
6. O que vem agora: próximos passos possíveis, no futuro e sem datas que não estejam no material. Termine dizendo que o portal acompanha o assunto.

Responda só JSON: {"titulo":"título próprio, até 95 caracteres","resumo":"uma frase de até 200 caracteres","secoes":[{"intertitulo":"","paragrafos":["parágrafo"]}],"palavras":["4 a 6 palavras-chave de busca"]}`;

const slugify = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const numeros = (s: string) => new Set((s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(',', '.')));

const semHtml = (s: string) => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const contaPalavras = (s: string) => (s.match(/\S+/g) ?? []).length;
const PALAVRAS_VAZIAS = new Set(['furia', 'novorizontino', 'grêmio', 'gremio', 'tigre', 'série', 'serie', 'para', 'com', 'pelo', 'pela', 'após', 'sobre', 'clube', 'time']);

/** Texto da própria matéria do site oficial do clube, quando a fonte é ele (até 6.000 caracteres). */
async function textoDaFonte(link: string): Promise<string> {
  try {
    const r = await fetch(link, { signal: AbortSignal.timeout(8000), cache: 'no-store', headers: { 'user-agent': 'PortalONovorizontino/1.0' } });
    if (!r.ok) return '';
    const html = await r.text();
    const ps = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => semHtml(m[1])).filter((p) => p.length > 40);
    return ps.join(' ').slice(0, 6000);
  } catch { return ''; }
}

/** Até 3 matérias do próprio portal sobre os mesmos nomes da manchete, como contexto já checado. */
async function contextoDoPortal(manchete: string): Promise<string> {
  try {
    const chaves = [...new Set((manchete.match(/\b[A-ZÁÉÍÓÚÂÊÔÃÕÇ][\wÀ-ÿ]{3,}/g) ?? []).map((w) => w.toLowerCase()))].filter((w) => !PALAVRAS_VAZIAS.has(w));
    if (!chaves.length) return '';
    const todas = await todasMaterias();
    const achadas = todas.filter((m) => { const t = `${m.titulo} ${(m.palavras_chave ?? []).join(' ')}`.toLowerCase(); return chaves.some((c) => t.includes(c)); }).slice(0, 3);
    return achadas.map((m) => `• ${m.titulo} (${m.criado_em.slice(0, 10)}): ${semHtml(m.conteudo).slice(0, 3500)}`).join('\n\n');
  } catch { return ''; }
}

function horaSP() {
  return Number(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }));
}

export type ResultadoPublicacao = { publicado: false; motivo: string; item?: string } | { publicado: true; slug: string; titulo: string; nota: number };

/** Tenta publicar o item VERDE de maior nota. Uma matéria por chamada. */
/** reserva = true: chamada pela Redação Reserva (src/lib/redacao-reserva.ts) quando os redatores pararam; passa pela pausa do AdSense
 *  (pedido do Felipe em 02/01/2027: reservas para a redação nunca ficar parada), mas respeita a pausa da rede e todas as travas do texto. */
export async function publicarVerdes(itens: NovoRadar[], manual = false, reserva = false): Promise<ResultadoPublicacao> {
  const verdes = itens.filter((i) => i.faixa === 'verde').sort((a, b) => b.nota - a.nota);
  if (!verdes.length) return { publicado: false, motivo: 'nenhum item verde' };
  if (await pausado('redacao')) return { publicado: false, motivo: 'rede pausada' };
  if (!autoPublicacaoLigada()) return { publicado: false, motivo: 'publicação automática desligada' };
  if (!manual && !reserva && PAUSA_ADSENSE) return { publicado: false, motivo: 'pausa até a aprovação do AdSense' };
  if (!iaDisponivel) return { publicado: false, motivo: 'sem IA para escrever' };
  const h = horaSP();
  if (!manual && (h < 6 || h >= 23)) return { publicado: false, motivo: 'fora do horário (6h às 23h)' };
  await garantirSchema();
  const [linha] = await sql(`SELECT count(DISTINCT publicado_slug)::int AS n FROM tfc_radar WHERE publicado_slug IS NOT NULL AND encontrado_em > now() - interval '24 hours'`);
  const n = Number(linha?.n ?? 0);
  if (Number(n) >= LIMITE_DIA) return { publicado: false, motivo: `limite de ${LIMITE_DIA} por dia atingido` };

  const i = verdes[0];
  const [fonteTexto, contexto] = await Promise.all([i.oficial ? textoDaFonte(i.link) : Promise.resolve(''), contextoDoPortal(i.titulo)]);
  const entrada = `Manchete: ${i.titulo}\nFonte: ${i.fonte}${i.oficial ? ' (site oficial do clube)' : ''}\nCategoria: ${i.categoria}\nDescrição: ${i.descricao || '(sem descrição)'}\nResumo: ${i.resumo || '(sem resumo)'}`
    + (fonteTexto ? `\n\nTexto da fonte:\n${fonteTexto}` : '')
    + (contexto ? `\n\nMatérias já publicadas pelo portal sobre o tema (fatos checados, use como contexto):\n${contexto}` : '');
  type Secao = { intertitulo?: string; paragrafos?: string[] };
  const r = await perguntarJson<{ titulo: string; resumo: string; secoes: Secao[]; palavras: string[] }>(SISTEMA, entrada, { maxTokens: 7000, timeoutMs: 40000 });
  if (!r?.titulo || !Array.isArray(r.secoes) || !r.secoes.length) return { publicado: false, motivo: 'a IA não respondeu', item: i.titulo };

  const titulo = String(r.titulo).replace(/\s+/g, ' ').trim().slice(0, 110);
  const secoes = r.secoes.map((x) => ({
    intertitulo: String(x?.intertitulo ?? '').replace(/\s+/g, ' ').trim().slice(0, 120),
    paragrafos: (Array.isArray(x?.paragrafos) ? x.paragrafos : []).map((p) => String(p).replace(/\s+/g, ' ').trim()).filter((p) => p.length > 20),
  })).filter((x) => x.paragrafos.length);
  const paragrafos = secoes.flatMap((x) => x.paragrafos);
  const texto = paragrafos.join(' ');
  const total = contaPalavras(texto);
  if (total < MIN_PALAVRAS) return { publicado: false, motivo: `texto curto demais (${total} palavras, mínimo ${MIN_PALAVRAS})`, item: i.titulo };
  // Trava de opinião: análise só entra marcada como opinião do portal
  if (!secoes.some((x) => /análise do portal/i.test(x.intertitulo)) || !/opinião do portal/i.test(texto)) {
    return { publicado: false, motivo: 'análise sem a marca de opinião do portal', item: i.titulo };
  }
  // Trava anti-invenção: todo número do texto precisa estar na manchete, descrição ou resumo
  const permitidos = new Set([...numeros(entrada), '2026', '2027']);
  const inventados = [...numeros(`${titulo} ${texto} ${secoes.map((x) => x.intertitulo).join(' ')}`)].filter((x) => !permitidos.has(x));
  if (inventados.length) return { publicado: false, motivo: `números sem fonte: ${inventados.join(', ')}`, item: i.titulo };
  // Trava de atribuição: a fonte precisa aparecer no texto
  const fonteCurta = i.fonte.replace(/^(o|a)\s+/i, '').split(/\s+/)[0].toLowerCase();
  if (!(texto.toLowerCase().includes(fonteCurta) || /site oficial|o clube (anunciou|informou|confirmou)/i.test(texto))) {
    return { publicado: false, motivo: 'texto sem atribuição à fonte', item: i.titulo };
  }

  const slug = `${slugify(titulo)}-${i.id.slice(0, 6)}`;
  const conteudo = secoes.map((x) => `${x.intertitulo ? `<h2>${esc(x.intertitulo)}</h2>\n\n` : ''}${x.paragrafos.map((p) => `<p>${esc(p)}</p>`).join('\n\n')}`).join('\n\n');
  const novo = await salvarMateriaAuto({
    slug, titulo, categoria: CATEGORIA_PORTAL[i.categoria] ?? 'Clube',
    resumo: String(r.resumo ?? paragrafos[0]).slice(0, 220), conteudo,
    imagem: `/capa/nota/${slug}`, palavras: (r.palavras ?? []).map(String).slice(0, 6),
    partidaId: `radar:${i.id}`, fonteNome: i.oficial ? 'Site oficial do clube' : i.fonte, fonteUrl: i.link,
  });
  if (!novo) return { publicado: false, motivo: 'já publicada antes', item: i.titulo };
  await sql(`UPDATE tfc_radar SET publicado_slug = $2, status = 'visto' WHERE id = $1`, [i.id, slug])
    .catch((e) => console.warn(`[redacao] marcar ${i.id}: ${String((e as Error).message).slice(0, 120)}`)); // a matéria já está salva
  return { publicado: true, slug, titulo, nota: i.nota };
}
