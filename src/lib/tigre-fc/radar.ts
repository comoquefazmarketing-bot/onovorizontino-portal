// Radar da Redação: agente que varre a internet atrás de notícias e possíveis furos sobre o FURIA Novorizontino.
// Lê feeds públicos (Google Notícias e o site do clube), guarda só título, link, fonte e um resumo próprio,
// classifica com a IA (ou por palavras-chave, sem IA) e avisa o admin dos furos e do que é quente.
// Cada notícia recebe a nota do Termômetro de Pertinência (src/lib/termometro.ts): só a faixa VERDE é publicada
// sozinha (por publicacao-auto.ts); o resto vira aviso ou rascunho para o admin, que cita a fonte.
import { createHash } from 'node:crypto';
import { sql, garantirSchema } from '@/lib/db';
import { perguntarJson, iaDisponivel } from './ia';
import { medirTermometro, mesmaNoticia, ehSeria, type Faixa } from '@/lib/termometro';
import { todasMaterias } from '@/lib/materias-auto';
import { gravarFato } from '@/lib/rede/memoria-fatos';
import { pesosAtivos } from '@/lib/termometro-pesos';

export const CATEGORIAS_RADAR = ['oficial', 'mercado', 'jogo', 'bastidores', 'boato', 'base', 'outro'] as const;
export type CategoriaRadar = typeof CATEGORIAS_RADAR[number];

const GN = (q: string) => `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=pt-BR&gl=BR&ceid=BR:pt-419`;
export const FONTES_RADAR = [
  // Duas buscas em paralelo: o nome novo e o nome que a imprensa ainda usa. O que é do Grêmio gaúcho
  // ou de outro time que só cita o clube no texto cai no filtro de manchete (TITULO_DO_CLUBE).
  { nome: 'Google Notícias', url: GN('"FURIA Novorizontino" when:7d') },
  { nome: 'Google Notícias', url: GN('Novorizontino when:2d') },
  { nome: 'Google Notícias', url: GN('Novorizontino (contratação OR reforço OR zagueiro OR lateral OR volante OR meia OR atacante OR goleiro OR acerta OR encaminha OR negocia OR interesse OR renova OR saída) when:7d') },
  { nome: 'Google Notícias', url: GN('Novorizontino (camisa OR uniforme OR manto OR fornecedora OR patrocínio) when:7d') },
  { nome: 'Google Notícias', url: GN('Novorizontino (sub-20 OR sub-17 OR "categorias de base" OR Copinha) when:7d') },
  // Segundo agregador: o Google Notícias demora a indexar sites menores (ex.: Futebol Interior)
  { nome: 'Bing Notícias', url: 'https://www.bing.com/news/search?q=Novorizontino&format=rss&qft=sortbydate%3d%221%22' },
  // Direto na fonte de quem costuma dar o mercado do clube primeiro (busca do WordPress em RSS)
  { nome: 'Futebol Interior', url: 'https://www.futebolinterior.com.br/?s=novorizontino&feed=rss2' },
  { nome: 'Boa Informação', url: 'https://boainformacao.com.br/?s=novorizontino&feed=rss2' },
  { nome: 'Site do clube', url: 'https://www.gremionovorizontino.com.br/feed/', oficial: true },
];

/** Assuntos que sempre viram alerta máximo (ex.: lançamento da camisa). */
export const ASSUNTO_URGENTE = /\b(camisa|camisas|uniforme|uniformes|manto|fornecedora|jersey)\b/;

export type ItemFeed = { titulo: string; link: string; fonte: string; publicadoEm: Date | null; oficial: boolean; descricao?: string };

const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const desentidade = (s: string) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&(#\d+|#x[0-9a-f]+|\w+);/gi, (m, e: string) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e.toLowerCase()] ?? m)
  .replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const tag = (xml: string, t: string) => { const m = xml.match(new RegExp(`<${t}\\b[^>]*>([\\s\\S]*?)</${t}>`, 'i')); return m ? desentidade(m[1]) : ''; };

/** Lê um RSS (Google Notícias ou WordPress) sem dependências. */
export function lerFeed(xml: string, fontePadrao: string, oficial = false): ItemFeed[] {
  const itens = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  return itens.slice(0, 40).map((it) => {
    let titulo = tag(it, 'title');
    const fonte = tag(it, 'source') || fontePadrao;
    if (fonte && titulo.endsWith(` - ${fonte}`)) titulo = titulo.slice(0, -(fonte.length + 3));
    let link = tag(it, 'link');
    let fonteReal = fonte;
    // Bing devolve link de redirecionamento: guarda o endereço real e o site como fonte
    if (/bing\.com\/news\/apiclick/i.test(link)) {
      try {
        const real = new URL(link).searchParams.get('url');
        if (real) { link = real; fonteReal = new URL(real).hostname.replace(/^www\./, ''); }
      } catch { /* mantém o original */ }
    }
    const d = Date.parse(tag(it, 'pubDate'));
    const descricao = tag(it, 'description').slice(0, 700);
    return { titulo: titulo.slice(0, 240), link: link.slice(0, 600), fonte: fonteReal.slice(0, 80), publicadoEm: Number.isFinite(d) ? new Date(d) : null, oficial, descricao };
  }).filter((i) => i.titulo && /^https:\/\//.test(i.link));
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
// A mesma notícia costuma vir com títulos um pouco diferentes: ignora o nome do clube e palavras soltas
const VAZIAS = new Set(['furia', 'gremio', 'novorizontino', 'tigre', 'o', 'a', 'os', 'as', 'de', 'do', 'da', 'dos', 'das', 'e', 'em', 'no', 'na', 'para', 'pra', 'com', 'um', 'uma']);
const chaveDe = (titulo: string) => createHash('sha1').update(norm(titulo).split(' ').filter((w) => !VAZIAS.has(w)).join(' ').slice(0, 80)).digest('hex').slice(0, 20);

const SOBRE_O_CLUBE = /novorizontino|tigre do vale|jorjao|enderson moreira|furia nov/;
/** A manchete precisa citar o clube: notícia de outro time que só cita o Novorizontino no texto fica de fora. */
export const TITULO_DO_CLUBE = (titulo: string) => SOBRE_O_CLUBE.test(norm(titulo));
const FURO = /\b(acerta|acertou|negocia|negociacao|interesse|sondad|proposta|perto de|proximo de|alvo|deve deixar|pode deixar|encaminha|em conversas|estaria|bastidores)\b/;
const OFICIAL = /\b(anuncia|anunciou|oficializa|oficial|confirma|confirmou|apresenta|renova|renovou|assina)\b/;
const MERCADO = /\b(contrat|reforco|renov|saida|emprest|transfer|rescis|acerta|negocia|proposta|interesse)\w*/;
/** Radar da Base: categorias de base do clube (sub-20 para baixo, Copinha). */
export const BASE = /\b(sub ?(20|17|15|14|13|11)|sub(20|17|15|14|13|11)|categorias? de base|copinha|copa sao paulo de futebol junior|juvenil|infantil)\b/;
const JOGO = /\b(x|vence|empata|perde|gol|escalac|rodada|paulistao|serie a|copa do brasil|classifica)\b/;

/** Classificação sem IA, por palavras-chave. */
export function classificarSemIa(i: ItemFeed): { relevante: boolean; categoria: CategoriaRadar; prioridade: number; furo: boolean; resumo: string } {
  const t = norm(i.titulo);
  const relevante = SOBRE_O_CLUBE.test(t) || i.oficial;
  const furo = !i.oficial && FURO.test(t);
  const categoria: CategoriaRadar = BASE.test(t) ? 'base' : i.oficial || OFICIAL.test(t) ? 'oficial' : furo ? 'boato' : MERCADO.test(t) ? 'mercado' : JOGO.test(t) ? 'jogo' : 'outro';
  const prioridade = !relevante ? 1 : furo ? 4 : categoria === 'oficial' || categoria === 'mercado' ? 3 : 2;
  return { relevante, categoria, prioridade, furo, resumo: '' };
}

const SISTEMA = `Você é o Radar da Redação do Portal O Novorizontino, um portal independente da torcida do FURIA Novorizontino (antigo Grêmio Novorizontino, clube de Novo Horizonte/SP, na Série A de 2027 e no Paulistão).
Recebe manchetes de notícias e classifica cada uma. Use só o que está na manchete e na fonte; não invente fatos.
- relevante: true só se a notícia é sobre o clube, seus jogadores, comissão, diretoria, torcida ou um jogo dele.
- Atenção: Grêmio (Porto Alegre/RS) é outro clube. Notícia do Grêmio gaúcho, ou de outro time que só cita o Novorizontino de passagem (ex.: jogador que esteve emprestado aqui), é relevante: false.
- categoria: "base" (qualquer notícia das categorias de base: sub-20, sub-17, sub-15, sub-13, Copinha, peneiras), "oficial" (anúncio do clube ou confirmado), "mercado" (contratação, renovação, saída já noticiada), "jogo" (partida, escalação, resultado, tabela do time profissional), "bastidores" (diretoria, finanças, parceria FURIA, estádio), "boato" (especulação ainda não confirmada), "outro".
- furo: true se parece informação nova e ainda não oficial (negociação, interesse, acerto encaminhado, bastidor exclusivo). Notícia do site do clube nunca é furo.
- prioridade de 1 a 5: 5 = muito importante para a torcida agora (saída/chegada de titular, técnico, furo forte); 1 = irrelevante.
- resumo: uma frase sua, de até 160 caracteres, em português, sem copiar a manchete palavra por palavra.
Responda só JSON: {"itens":[{"n":1,"relevante":true,"categoria":"mercado","furo":false,"prioridade":3,"resumo":"..."}]}`;

type Class = { n: number; relevante: boolean; categoria: string; furo: boolean; prioridade: number; resumo: string };

export type NovoRadar = { id: string; titulo: string; fonte: string; link: string; categoria: CategoriaRadar; prioridade: number; furo: boolean; resumo: string;
  oficial: boolean; descricao: string; nota: number; faixa: Faixa; travas: string[] };

/** Busca os feeds, guarda o que é novo e devolve os itens novos já classificados. */
export async function varrerRadar(): Promise<{ lidos: number; novos: NovoRadar[]; falhas: string[] }> {
  await garantirSchema();
  const falhas: string[] = [];
  const lotes = await Promise.all(FONTES_RADAR.map(async (f) => {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
    try {
      const r = await fetch(f.url, { signal: ctl.signal, cache: 'no-store', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; RadarONovorizontino/1.0; +https://www.onovorizontino.com.br)' } });
      if (!r.ok) { falhas.push(`${f.nome} (${r.status})`); return []; }
      return lerFeed(await r.text(), f.nome, Boolean(f.oficial));
    } catch { falhas.push(`${f.nome} (sem resposta)`); return []; }
    finally { clearTimeout(t); }
  }));

  const limite = Date.now() - 7 * 864e5;
  const vistos = new Map<string, ItemFeed>();
  for (const it of lotes.flat()) {
    if (it.publicadoEm && it.publicadoEm.getTime() < limite) continue;
    const k = chaveDe(it.titulo);
    if (!vistos.has(k) || it.oficial) vistos.set(k, it);
  }
  const ids = [...vistos.keys()];
  if (!ids.length) return { lidos: 0, novos: [], falhas };
  const ja = new Set((await sql(`SELECT id FROM tfc_radar WHERE id IN (${ids.map((_, i) => `$${i + 1}`).join(',')})`, ids)).map((l) => l.id!));
  // Notícia tem validade: o que foi publicado há mais de 7 dias nem entra no Radar
  const limiteIdade = Date.now() - DIAS_VALIDADE * 864e5;
  const novosBrutos = ids.filter((k) => !ja.has(k))
    .filter((k) => { const d = vistos.get(k)!.publicadoEm; return !d || d.getTime() >= limiteIdade; })
    .slice(0, 20).map((k) => ({ id: k, ...vistos.get(k)! }));
  if (!novosBrutos.length) return { lidos: ids.length, novos: [], falhas };

  // Classificação: IA em lote (uma chamada), com reserva por palavras-chave
  let porIa: Map<number, Class> | null = null;
  if (iaDisponivel) {
    const lista = novosBrutos.map((i, n) => `${n + 1}. [${i.fonte}${i.oficial ? ' · site oficial' : ''}] ${i.titulo}`).join('\n');
    const r = await perguntarJson<{ itens: Class[] }>(SISTEMA, `Manchetes:\n${lista}`, { maxTokens: 1800, timeoutMs: 20000 });
    if (r?.itens?.length) porIa = new Map(r.itens.map((c) => [Number(c.n), c]));
  }

  // Contexto do termômetro: o que o Radar já viu nas últimas 48 h e o que o portal já publicou
  const recentes = (await sql(`SELECT titulo, fonte FROM tfc_radar WHERE relevante AND encontrado_em > now() - interval '48 hours'`))
    .map((l) => ({ titulo: l.titulo!, fonte: l.fonte! }));
  const limite48 = Date.now() - 48 * 3600e3;
  const publicadas = (await todasMaterias().catch(() => [])).filter((m) => Date.parse(m.criado_em) >= limite48).map((m) => m.titulo);

  const novos: NovoRadar[] = [];
  const pesos = await pesosAtivos(); // aprendidos com a audiência, só depois do ok do Felipe
  for (const [n, i] of novosBrutos.entries()) {
    const base = classificarSemIa(i);
    const c = porIa?.get(n + 1);
    const categoria = (BASE.test(norm(i.titulo)) ? 'base' : c && (CATEGORIAS_RADAR as readonly string[]).includes(c.categoria) ? c.categoria : base.categoria) as CategoriaRadar;
    const relevante = (i.oficial || TITULO_DO_CLUBE(i.titulo)) && (c ? Boolean(c.relevante) : base.relevante);
    const furo = !i.oficial && (c ? Boolean(c.furo) : base.furo);
    const urgente = relevante && ASSUNTO_URGENTE.test(norm(i.titulo));
    const daBase = relevante && (categoria === 'base' || BASE.test(norm(i.titulo)));
    const prioridade = urgente ? 5 : daBase ? Math.max(4, Math.round(c ? Number(c.prioridade) || 4 : 4)) : Math.max(1, Math.min(5, Math.round(c ? Number(c.prioridade) || base.prioridade : base.prioridade)));
    const resumo = String(c?.resumo ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);
    const outras = [...recentes, ...novosBrutos.filter((o) => o.id !== i.id)]
      .filter((o) => o.fonte !== i.fonte && mesmaNoticia(o.titulo, i.titulo));
    const fontesOutras = new Set(outras.map((o) => o.fonte));
    const termo = medirTermometro({
      titulo: i.titulo, fonte: i.fonte, oficial: i.oficial, categoria, prioridade, furo, relevante,
      confirmacoes: fontesOutras.size, confirmacoesSerias: [...fontesOutras].filter(ehSeria).length,
      jaCoberto: publicadas.some((t) => mesmaNoticia(t, i.titulo)),
    }, pesos);
    await sql(
      `INSERT INTO tfc_radar (id, titulo, link, fonte, oficial, publicado_em, categoria, prioridade, furo, relevante, resumo, por_ia, termometro, faixa, motivos, descricao)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) ON CONFLICT (id) DO NOTHING`,
      [i.id, i.titulo, i.link, i.fonte, i.oficial, i.publicadoEm?.toISOString() ?? null, categoria, prioridade, furo, relevante, resumo || null, Boolean(c),
        termo.nota, termo.faixa, JSON.stringify({ motivos: termo.motivos, travas: termo.travas }), i.descricao || null]);
    // Memória de Fatos: cada notícia do clube vira registro com fonte e grau de confirmação (base nunca entra). Falha aqui não para o Radar
    if (relevante && categoria !== 'base') await gravarFato({
      texto: resumo ? `${i.titulo}. ${resumo}` : i.titulo, fonte: i.fonte, link: i.link, em: i.publicadoEm?.toISOString() ?? null, origem: 'radar',
      status: i.oficial ? 'oficial' : furo || categoria === 'boato' ? 'especulacao' : 'noticiado',
      serias: [...fontesOutras].filter(ehSeria).length + (ehSeria(i.fonte) ? 1 : 0),
    }).catch((e) => console.warn(`[memoria] radar: ${String((e as Error)?.message ?? e).slice(0, 120)}`));
    if (relevante) novos.push({ id: i.id, titulo: i.titulo, fonte: i.fonte, link: i.link, categoria, prioridade, furo, resumo,
      oficial: i.oficial, descricao: i.descricao ?? '', nota: termo.nota, faixa: termo.faixa, travas: termo.travas });
  }
  return { lidos: ids.length, novos, falhas };
}

/** Validade de uma apuração no Radar: depois disso some da lista (e é apagada após 30 dias). */
export const DIAS_VALIDADE = 7;

export async function listarRadar(filtro: 'novos' | 'furos' | 'publicadas' | 'todos' = 'novos') {
  await garantirSchema();
  const onde = (filtro === 'furos' ? `AND furo AND status <> 'descartado'` : filtro === 'novos' ? `AND status = 'novo'`
    : filtro === 'publicadas' ? `AND publicado_slug IS NOT NULL` : '')
    + ` AND COALESCE(publicado_em, encontrado_em) > now() - interval '${DIAS_VALIDADE} days'`;
  const l = await sql(
    `SELECT id, titulo, link, fonte, oficial, publicado_em, encontrado_em, categoria, prioridade, furo, resumo, status, rascunho,
            termometro, faixa, publicado_slug
       FROM tfc_radar WHERE relevante ${onde}
      ORDER BY (status = 'novo') DESC, furo DESC, prioridade DESC, COALESCE(publicado_em, encontrado_em) DESC LIMIT 60`);
  return l.map((x) => ({
    id: x.id!, titulo: x.titulo!, link: x.link!, fonte: x.fonte!, oficial: x.oficial === 't' || x.oficial === 'true',
    publicadoEm: x.publicado_em, encontradoEm: x.encontrado_em!, categoria: x.categoria as CategoriaRadar,
    prioridade: Number(x.prioridade), furo: x.furo === 't' || x.furo === 'true', resumo: x.resumo, status: x.status!,
    rascunho: x.rascunho ? (JSON.parse(x.rascunho) as { titulo: string; texto: string }) : null,
    termometro: x.termometro == null ? null : Number(x.termometro), faixa: (x.faixa ?? null) as Faixa | null, publicadoSlug: x.publicado_slug ?? null,
  }));
}

/** Marca como visto tudo o que ainda está como novo (limpa a caixa de entrada do Radar). */
export async function marcarTodosVistos() {
  await garantirSchema();
  const r = await sql(`UPDATE tfc_radar SET status = 'visto' WHERE status = 'novo' RETURNING id`);
  return r.length;
}

export async function marcarRadar(id: string, status: 'visto' | 'descartado' | 'novo') {
  await garantirSchema();
  await sql(`UPDATE tfc_radar SET status = $2 WHERE id = $1`, [id, status]);
}

const SISTEMA_RASCUNHO = `Você escreve notas curtas para o Portal O Novorizontino, portal independente da torcida do FURIA Novorizontino.
Escreva em português do Brasil, tom jornalístico e próximo da torcida, sem exagero.
Use SOMENTE as informações dadas (manchete, fonte, resumo). Não invente números, datas, valores, falas ou detalhes.
Sempre atribua a informação à fonte ("segundo o ge", "de acordo com o site do clube").
Se não for anúncio oficial, deixe claro que a informação ainda não foi confirmada pelo clube.
Não copie a manchete palavra por palavra. Termine dizendo que o portal acompanha o caso.
Se a notícia for das categorias de base (atletas menores de idade): fale do time e da competição, não destaque um atleta individualmente, não cite idade, cidade, escola ou família de nenhum atleta e só use nome de atleta se a manchete o trouxer.
Responda só JSON: {"titulo":"título próprio, até 90 caracteres","texto":"2 ou 3 parágrafos curtos separados por \\n\\n"}`;

/** Rascunho de nota (nunca publicado sozinho). */
export async function rascunhoRadar(id: string) {
  await garantirSchema();
  const [x] = await sql(`SELECT titulo, fonte, resumo, oficial, categoria FROM tfc_radar WHERE id = $1`, [id]);
  if (!x) return { ok: false, motivo: 'Item não encontrado.' };
  if (!iaDisponivel) return { ok: false, motivo: 'Sem IA configurada para escrever o rascunho.' };
  const r = await perguntarJson<{ titulo: string; texto: string }>(SISTEMA_RASCUNHO,
    `Manchete: ${x.titulo}\nFonte: ${x.fonte}${x.oficial === 't' ? ' (site oficial do clube)' : ''}\nCategoria: ${x.categoria}\nResumo: ${x.resumo ?? '(sem resumo)'}`,
    { maxTokens: 900, timeoutMs: 20000 });
  if (!r?.titulo || !r?.texto) return { ok: false, motivo: 'A IA não respondeu agora. Tente de novo em instantes.' };
  const rascunho = { titulo: String(r.titulo).slice(0, 120), texto: String(r.texto).slice(0, 3000) };
  await sql(`UPDATE tfc_radar SET rascunho = $2, status = 'visto' WHERE id = $1`, [id, JSON.stringify(rascunho)]);
  return { ok: true, rascunho };
}

// Faxina: apuração vencida (mais de 30 dias) sai do banco; até lá o registro evita que a mesma manchete volte
export async function limparRadar() {
  await sql(`DELETE FROM tfc_radar WHERE encontrado_em < now() - interval '30 days'`);
  // Tira da caixa o que não cita o clube na manchete (ex.: notícias do Grêmio gaúcho que entraram antes do ajuste)
  await sql(`UPDATE tfc_radar SET relevante = false
    WHERE relevante AND NOT oficial AND publicado_slug IS NULL
      AND translate(lower(titulo), 'áàâãéêíóôõúç', 'aaaaeeiooouc') !~ '(novorizontino|tigre do vale|jorjao|enderson moreira|furia nov)'`);
}

/** Contagem para o cabeçalho do Radar (só o que está na validade). */
export async function resumoRadar() {
  await garantirSchema();
  const [l] = await sql(`SELECT
      count(*) FILTER (WHERE status = 'novo')::int AS novos,
      count(*) FILTER (WHERE furo AND status <> 'descartado')::int AS furos,
      count(*) FILTER (WHERE publicado_slug IS NOT NULL)::int AS publicadas,
      count(*)::int AS todos
    FROM tfc_radar WHERE relevante AND COALESCE(publicado_em, encontrado_em) > now() - interval '${DIAS_VALIDADE} days'`);
  return { novos: Number(l?.novos ?? 0), furos: Number(l?.furos ?? 0), publicadas: Number(l?.publicadas ?? 0), todos: Number(l?.todos ?? 0) };
}
