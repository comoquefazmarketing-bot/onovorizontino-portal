// Publicação automática do que o Termômetro de Pertinência marca como VERDE (fato oficial ou confirmado, nunca boato).
// Travas: liga/desliga por TERMOMETRO_AUTOPUBLICAR=off; só das 6h às 23h (Brasília); no máximo TERMOMETRO_LIMITE_DIA
// matérias por dia (padrão 6) e 1 por rodada; precisa de IA; o texto não pode trazer número que não esteja na fonte.
// Cada publicação vira aviso ao admin com o link, para supervisão.
// Padrão do portal (pedido do Felipe, 16/12): nota automática com pelo menos 1.500 palavras, com contexto, análise
// marcada como opinião do portal e pontos de vista. Se não chegar a 1.500 sem inventar, não publica (o item segue no Radar).
import { sql, garantirSchema } from '@/lib/db';
import { perguntarJson, iaDisponivel } from '@/lib/tigre-fc/ia';
import { salvarMateriaAuto, todasMaterias } from '@/lib/materias-auto';
import { kv, kvPipeline, kvDisponivel } from '@/lib/kv';
import type { NovoRadar } from '@/lib/tigre-fc/radar';

export const autoPublicacaoLigada = () => (process.env.TERMOMETRO_AUTOPUBLICAR ?? 'on').trim().toLowerCase() !== 'off';
const LIMITE_DIA = Math.max(0, Number(process.env.TERMOMETRO_LIMITE_DIA ?? 6) || 6);

const CATEGORIA_PORTAL: Record<string, string> = { oficial: 'Clube', mercado: 'Mercado', jogo: 'Jogo', bastidores: 'Clube', outro: 'Clube' };

const MIN_PALAVRAS = 1500;


const SISTEMA_SECAO = `Você escreve uma seção de uma matéria do Portal O Novorizontino, portal independente da torcida do FURIA Novorizontino (antigo Grêmio Novorizontino).
Português do Brasil, tom jornalístico, claro e próximo da torcida, sem exagero e sem emoji.
FATOS: use SOMENTE as informações dadas (manchete, fonte, descrição, resumo, texto da fonte e matérias já publicadas pelo portal). Não invente números, datas, valores, nomes, falas, placares, estatísticas ou detalhes. Se um dado não está no material, não escreva o dado; trate o assunto de forma geral. Evite algarismos que não estejam no material.
Atribua a informação à fonte ("segundo o site oficial do clube", "de acordo com o Lance!"). Especulação sempre atribuída a quem publicou.
Negociações, contratações não anunciadas e patrocínios em andamento são escritos no futuro, de forma projetada.
Não cite atletas das categorias de base, nem idade, cidade, escola ou família de ninguém.
Não copie frases da fonte: reescreva com suas palavras. O tamanho vem de explorar o tema, nunca de repetir frases.
A MANCHETE É O FATO MAIS NOVO E MANDA: as matérias antigas do portal são só histórico. Se o histórico disser algo diferente da manchete (por exemplo, "negociação em andamento" quando a manchete diz que foi anunciado), trate o histórico como etapa já superada e nunca escreva que o fato da manchete ainda não aconteceu.
Use do histórico só o que ajuda a entender esta notícia; não traga números ou fatos de outros assuntos.`;

const SECOES: { nome: string; foco: string; min: number; max: number; paragrafos: string; intertitulo?: string }[] = [
  { nome: 'Abertura', foco: 'o fato, quem informou (cite a fonte já no primeiro parágrafo) e por que importa para o torcedor.', min: 350, max: 420, paragrafos: '3 a 4' },
  { nome: 'Contexto', foco: 'o que o portal já publicou sobre o tema e como o assunto chegou até aqui.', min: 380, max: 450, paragrafos: '3 a 4' },
  { nome: 'O que muda para o FURIA Novorizontino', foco: 'impacto no elenco, no clube, no calendário ou na torcida, sempre a partir do material dado.', min: 420, max: 500, paragrafos: '4 a 5' },
  { nome: 'Pontos de vista', foco: 'os argumentos a favor e as dúvidas ou riscos, com equilíbrio.', min: 420, max: 500, paragrafos: '4 a 5', intertitulo: 'Pontos de vista' },
  { nome: 'Análise do portal', foco: 'opinião do portal, deixando claro que é opinião e não fato; o primeiro parágrafo começa com "Na opinião do portal,".', min: 330, max: 400, paragrafos: '3 a 4', intertitulo: 'Análise do portal' },
  { nome: 'O que vem agora', foco: 'próximos passos possíveis, no futuro e sem datas que não estejam no material; termine dizendo que o portal acompanha o assunto.', min: 260, max: 320, paragrafos: '2 a 3', intertitulo: 'O que vem agora' },
];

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

export type Rascunho = { ok: false; motivo: string; palavras?: number } | {
  ok: true; slug: string; titulo: string; resumo: string; conteudo: string; palavras: string[]; total: number;
};

/** Escreve a matéria de um item do Radar e passa pelas travas, sem gravar nada (serve para publicar e para ensaio). */
export async function escreverMateria(i: NovoRadar): Promise<Rascunho> {
  const [fonteTexto, contexto] = await Promise.all([i.oficial ? textoDaFonte(i.link) : Promise.resolve(''), contextoDoPortal(i.titulo)]);
  const entrada = `Manchete: ${i.titulo}\nFonte: ${i.fonte}${i.oficial ? ' (site oficial do clube)' : ''}\nCategoria: ${i.categoria}\nDescrição: ${i.descricao || '(sem descrição)'}\nResumo: ${i.resumo || '(sem resumo)'}`
    + (fonteTexto ? `\n\nTexto da fonte:\n${fonteTexto}` : '')
    + (contexto ? `\n\nMatérias já publicadas pelo portal sobre o tema (fatos checados, use como contexto):\n${contexto}` : '');
  // Escrita por seções, em paralelo: o modelo rápido não chega a 1.500 palavras numa resposta só
  // (no ensaio de 22/12 parou em 700 a 1.050). Por seção ele também entrega cerca de 2/3 do pedido, por isso as metas
  // somam uns 2.200: o resultado fica perto de 1.500 a 1.800.
  type Secao = { intertitulo?: string; paragrafos?: string[] };
  type Cabeca = { titulo?: string; resumo?: string; palavras?: string[] };
  const pedir = (n: number) => {
    const sec = SECOES[n];
    return perguntarJson<Secao & Cabeca>(
      `${SISTEMA_SECAO}\n\nA matéria completa tem estas seções, escritas separadamente:\n${SECOES.map((x, k) => `${k + 1}. ${x.nome}: ${x.foco}`).join('\n')}\n\n`
      + `Escreva SÓ a seção ${n + 1} (${sec.nome}): ${sec.foco} Entre ${sec.min} e ${sec.max} palavras, em ${sec.paragrafos} parágrafos. Não repita o que é de outra seção.\n`
      + (n === 0 ? `Responda só JSON: {"titulo":"título próprio, até 95 caracteres","resumo":"uma frase de até 200 caracteres","palavras":["4 a 6 palavras-chave de busca"],"intertitulo":"","paragrafos":["parágrafo"]}`
        : `Responda só JSON: {"intertitulo":"${sec.intertitulo ?? 'intertítulo próprio, curto'}","paragrafos":["parágrafo"]}`),
      entrada, { maxTokens: 2200, timeoutMs: 25000 });
  };
  // Duas levas de 3 (a faixa grátis da IA limita pedidos por minuto) e nova tentativa das seções que vierem vazias,
  // dentro de um prazo, para caber no tempo da rotina.
  const inicio = Date.now();
  const partes: ((Secao & Cabeca) | null)[] = [...(await Promise.all([0, 1, 2].map(pedir))), ...(await Promise.all([3, 4, 5].map(pedir)))];
  for (let volta = 0; volta < 2; volta++) {
    const vazias = partes.map((x, n) => (!x || !Array.isArray(x.paragrafos) ? n : -1)).filter((n) => n >= 0);
    if (!vazias.length || Date.now() - inicio > 30000) break;
    await new Promise((ok) => setTimeout(ok, 4000));
    for (const n of vazias) { if (Date.now() - inicio > 38000) break; partes[n] = await pedir(n); }
  }
  if (partes.some((x) => !x || !Array.isArray(x.paragrafos))) return { ok: false, motivo: `a IA não respondeu (${partes.filter((x) => !x).length} de ${SECOES.length} seções vazias)` };
  const r = { titulo: partes[0]!.titulo ?? '', resumo: partes[0]!.resumo ?? '', palavras: partes[0]!.palavras ?? [],
    secoes: partes.map((x, n) => ({ intertitulo: n === 0 ? '' : SECOES[n].intertitulo ?? x!.intertitulo ?? '', paragrafos: x!.paragrafos })) as Secao[] };
  if (!r.titulo) return { ok: false, motivo: 'a IA não deu título' };
  const titulo = String(r.titulo).replace(/\s+/g, ' ').trim().slice(0, 110);
  const secoes = r.secoes.map((x) => ({
    intertitulo: String(x?.intertitulo ?? '').replace(/\s+/g, ' ').trim().slice(0, 120),
    paragrafos: (Array.isArray(x?.paragrafos) ? x.paragrafos : []).map((p) => String(p).replace(/\s+/g, ' ').trim()).filter((p) => p.length > 20),
  })).filter((x) => x.paragrafos.length);
  const paragrafos = secoes.flatMap((x) => x.paragrafos);
  const texto = paragrafos.join(' ');
  const total = contaPalavras(texto);
  if (total < MIN_PALAVRAS) return { ok: false, motivo: `texto curto demais (${total} palavras, mínimo ${MIN_PALAVRAS})`, palavras: total };
  // Trava de opinião: análise só entra marcada como opinião do portal
  if (!secoes.some((x) => /análise do portal/i.test(x.intertitulo)) || !/opinião do portal/i.test(texto)) {
    return { ok: false, motivo: 'análise sem a marca de opinião do portal', palavras: total };
  }
  // Trava anti-invenção: todo número do texto precisa estar na manchete, descrição, resumo, texto da fonte ou contexto
  const permitidos = new Set([...numeros(entrada), '2026', '2027']);
  const inventados = [...numeros(`${titulo} ${texto} ${secoes.map((x) => x.intertitulo).join(' ')}`)].filter((x) => !permitidos.has(x));
  if (inventados.length) return { ok: false, motivo: `números sem fonte: ${inventados.join(', ')}`, palavras: total };
  // Trava de atribuição: a fonte precisa aparecer no texto
  const fonteCurta = i.fonte.replace(/^(o|a)\s+/i, '').split(/\s+/)[0].toLowerCase();
  if (!(texto.toLowerCase().includes(fonteCurta) || /site oficial|o clube (anunciou|informou|confirmou)/i.test(texto))) {
    return { ok: false, motivo: 'texto sem atribuição à fonte', palavras: total };
  }
  const slug = `${slugify(titulo)}-${i.id.slice(0, 6)}`;
  const conteudo = secoes.map((x) => `${x.intertitulo ? `<h2>${esc(x.intertitulo)}</h2>\n\n` : ''}${x.paragrafos.map((p) => `<p>${esc(p)}</p>`).join('\n\n')}`).join('\n\n');
  return { ok: true, slug, titulo, resumo: String(r.resumo ?? paragrafos[0]).slice(0, 220), conteudo, palavras: (r.palavras ?? []).map(String).slice(0, 6), total };
}

const MAX_TENTATIVAS = 3;
/** VERDES das últimas 12 h sem matéria, que ainda não passaram de MAX_TENTATIVAS. */
async function verdesPendentes(excluir: string[]): Promise<NovoRadar[]> {
  await garantirSchema();
  const l = await sql(`SELECT id, titulo, fonte, link, oficial, categoria, prioridade, furo, resumo, descricao, termometro FROM tfc_radar
    WHERE faixa = 'verde' AND publicado_slug IS NULL AND relevante AND encontrado_em > now() - interval '12 hours' ORDER BY termometro DESC LIMIT 5`);
  const cand = l.filter((x) => !excluir.includes(x.id!));
  if (!cand.length) return [];
  const tent = kvDisponivel ? ((await kvPipeline(cand.map((x) => ['GET', `tfc:pubauto:tent:${x.id}`]))) as (string | null)[]) : cand.map(() => null);
  const sim = (v: unknown) => v === true || v === 't' || v === 'true';
  return cand.filter((_, k) => Number(tent[k] ?? 0) < MAX_TENTATIVAS).map((x) => ({
    id: x.id!, titulo: x.titulo!, fonte: x.fonte!, link: x.link!, categoria: x.categoria as NovoRadar['categoria'], prioridade: Number(x.prioridade ?? 3),
    furo: sim(x.furo), resumo: x.resumo ?? '', oficial: sim(x.oficial), descricao: x.descricao ?? '', nota: Number(x.termometro ?? 0), faixa: 'verde' as const, travas: [],
  }));
}

/** Tenta publicar o item VERDE de maior nota. Uma matéria por chamada. */
export async function publicarVerdes(itens: NovoRadar[]): Promise<ResultadoPublicacao> {
  // Além dos itens novos desta rodada, tenta de novo os VERDES das últimas 12 h que ainda não viraram matéria
  // (até 3 tentativas por item, contadas no Redis). Antes, um item que falhava uma vez nunca mais era tentado.
  const pendentes = await verdesPendentes(itens.map((x) => x.id)).catch(() => [] as NovoRadar[]);
  const verdes = [...itens.filter((i) => i.faixa === 'verde'), ...pendentes].sort((a, b) => b.nota - a.nota);
  if (!verdes.length) return { publicado: false, motivo: 'nenhum item verde' };
  if (!autoPublicacaoLigada()) return { publicado: false, motivo: 'publicação automática desligada' };
  if (!iaDisponivel) return { publicado: false, motivo: 'sem IA para escrever' };
  const h = horaSP();
  if (h < 6 || h >= 23) return { publicado: false, motivo: 'fora do horário (6h às 23h)' };
  await garantirSchema();
  const [linha] = await sql(`SELECT count(*)::int AS n FROM tfc_radar WHERE publicado_slug IS NOT NULL AND encontrado_em > now() - interval '24 hours'`);
  const n = Number(linha?.n ?? 0);
  if (Number(n) >= LIMITE_DIA) return { publicado: false, motivo: `limite de ${LIMITE_DIA} por dia atingido` };

  const i = verdes[0];
  if (kvDisponivel) await kv(['INCR', `tfc:pubauto:tent:${i.id}`]).then(() => kv(['EXPIRE', `tfc:pubauto:tent:${i.id}`, 86400])).catch(() => null);
  const m = await escreverMateria(i);
  if (!m.ok) return { publicado: false, motivo: m.motivo, item: i.titulo };
  const novo = await salvarMateriaAuto({
    slug: m.slug, titulo: m.titulo, categoria: CATEGORIA_PORTAL[i.categoria] ?? 'Clube',
    resumo: m.resumo, conteudo: m.conteudo,
    imagem: `/capa/nota/${m.slug}`, palavras: m.palavras,
    partidaId: `radar:${i.id}`, fonteNome: i.oficial ? 'Site oficial do clube' : i.fonte, fonteUrl: i.link,
  });
  if (!novo) return { publicado: false, motivo: 'já publicada antes' };
  await sql(`UPDATE tfc_radar SET publicado_slug = $2, status = 'visto' WHERE id = $1`, [i.id, m.slug]);
  return { publicado: true, slug: m.slug, titulo: m.titulo, nota: i.nota };
}
