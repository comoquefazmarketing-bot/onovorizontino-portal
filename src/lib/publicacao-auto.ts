// Publicação automática do que o Termômetro de Pertinência marca como VERDE (fato oficial ou confirmado, nunca boato).
// Travas: liga/desliga por TERMOMETRO_AUTOPUBLICAR=off; só das 6h às 23h (Brasília); no máximo TERMOMETRO_LIMITE_DIA
// matérias por dia (padrão 6) e 1 por rodada; precisa de IA; o texto não pode trazer número que não esteja na fonte.
// Cada publicação vira aviso ao admin com o link, para supervisão.
import { sql, garantirSchema } from '@/lib/db';
import { perguntarJson, iaDisponivel } from '@/lib/tigre-fc/ia';
import { salvarMateriaAuto } from '@/lib/materias-auto';
import type { NovoRadar } from '@/lib/tigre-fc/radar';

export const autoPublicacaoLigada = () => (process.env.TERMOMETRO_AUTOPUBLICAR ?? 'on').trim().toLowerCase() !== 'off';
const LIMITE_DIA = Math.max(0, Number(process.env.TERMOMETRO_LIMITE_DIA ?? 6) || 6);

const CATEGORIA_PORTAL: Record<string, string> = { oficial: 'Clube', mercado: 'Mercado', jogo: 'Jogo', bastidores: 'Clube', outro: 'Clube' };

const SISTEMA = `Você escreve notas para o Portal O Novorizontino, portal independente da torcida do FURIA Novorizontino (antigo Grêmio Novorizontino).
Português do Brasil, tom jornalístico, claro e próximo da torcida, sem exagero e sem emoji.
Use SOMENTE as informações dadas (manchete, fonte, descrição, resumo). Não invente números, datas, valores, nomes, falas, placares ou detalhes.
Atribua a informação à fonte já no primeiro parágrafo ("segundo o site oficial do clube", "de acordo com o Lance!").
Negociações, contratações não anunciadas e patrocínios em andamento são escritos no futuro, de forma projetada.
Não cite atletas das categorias de base, nem idade, cidade, escola ou família de ninguém.
Não copie frases da fonte: reescreva com suas palavras. Termine com uma frase dizendo que o portal acompanha o assunto.
Responda só JSON: {"titulo":"título próprio, até 95 caracteres","resumo":"uma frase de até 200 caracteres","paragrafos":["2 a 4 parágrafos curtos"],"palavras":["4 a 6 palavras-chave de busca"]}`;

const slugify = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const numeros = (s: string) => new Set((s.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(',', '.')));

function horaSP() {
  return Number(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }));
}

export type ResultadoPublicacao = { publicado: false; motivo: string } | { publicado: true; slug: string; titulo: string; nota: number };

/** Tenta publicar o item VERDE de maior nota. Uma matéria por chamada. */
export async function publicarVerdes(itens: NovoRadar[]): Promise<ResultadoPublicacao> {
  const verdes = itens.filter((i) => i.faixa === 'verde').sort((a, b) => b.nota - a.nota);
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
  const entrada = `Manchete: ${i.titulo}\nFonte: ${i.fonte}${i.oficial ? ' (site oficial do clube)' : ''}\nCategoria: ${i.categoria}\nDescrição: ${i.descricao || '(sem descrição)'}\nResumo: ${i.resumo || '(sem resumo)'}`;
  const r = await perguntarJson<{ titulo: string; resumo: string; paragrafos: string[]; palavras: string[] }>(SISTEMA, entrada, { maxTokens: 1400, timeoutMs: 25000 });
  if (!r?.titulo || !Array.isArray(r.paragrafos) || !r.paragrafos.length) return { publicado: false, motivo: 'a IA não respondeu' };

  const titulo = String(r.titulo).replace(/\s+/g, ' ').trim().slice(0, 110);
  const paragrafos = r.paragrafos.map((p) => String(p).replace(/\s+/g, ' ').trim()).filter((p) => p.length > 20).slice(0, 4);
  const texto = paragrafos.join(' ');
  if (texto.length < 250) return { publicado: false, motivo: 'texto curto demais' };
  // Trava anti-invenção: todo número do texto precisa estar na manchete, descrição ou resumo
  const permitidos = new Set([...numeros(entrada), '2026', '2027']);
  const inventados = [...numeros(`${titulo} ${texto}`)].filter((x) => !permitidos.has(x));
  if (inventados.length) return { publicado: false, motivo: `números sem fonte: ${inventados.join(', ')}` };
  // Trava de atribuição: a fonte precisa aparecer no texto
  const fonteCurta = i.fonte.replace(/^(o|a)\s+/i, '').split(/\s+/)[0].toLowerCase();
  if (!(texto.toLowerCase().includes(fonteCurta) || /site oficial|o clube (anunciou|informou|confirmou)/i.test(texto))) {
    return { publicado: false, motivo: 'texto sem atribuição à fonte' };
  }

  const slug = `${slugify(titulo)}-${i.id.slice(0, 6)}`;
  const conteudo = paragrafos.map((p) => `<p>${esc(p)}</p>`).join('\n\n');
  const novo = await salvarMateriaAuto({
    slug, titulo, categoria: CATEGORIA_PORTAL[i.categoria] ?? 'Clube',
    resumo: String(r.resumo ?? paragrafos[0]).slice(0, 220), conteudo,
    imagem: `/capa/nota/${slug}`, palavras: (r.palavras ?? []).map(String).slice(0, 6),
    partidaId: `radar:${i.id}`, fonteNome: i.oficial ? 'Site oficial do clube' : i.fonte, fonteUrl: i.link,
  });
  if (!novo) return { publicado: false, motivo: 'já publicada antes' };
  await sql(`UPDATE tfc_radar SET publicado_slug = $2, status = 'visto' WHERE id = $1`, [i.id, slug]);
  return { publicado: true, slug, titulo, nota: i.nota };
}
