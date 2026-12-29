// Métricas próprias do portal: páginas vistas por hora, visitantes únicos por dia, quem está online agora
// e de onde chegam (busca, Instagram, IA...). Sem cookie e sem IP guardado: o visitante vira um hash diário.
import { createHmac } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { sql, sqlTransacao, garantirSchema } from '@/lib/db';
import { emEconomia, gravarOuAdiar } from '@/lib/economia';

let pronto: Promise<void> | null = null;
export function garantirMetricas(): Promise<void> {
  if (!pronto) {
    pronto = garantirSchema().then(() => sqlTransacao([
      { query: `CREATE TABLE IF NOT EXISTS tfc_visitas (dia date NOT NULL, hora smallint NOT NULL, secao text NOT NULL, pageviews integer NOT NULL DEFAULT 0,
                PRIMARY KEY (dia, hora, secao))` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_visitas_unicos (dia date NOT NULL, visitante text NOT NULL, PRIMARY KEY (dia, visitante))` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_visitas_online (visitante text PRIMARY KEY, visto_em timestamptz NOT NULL DEFAULT now(), caminho text)` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_visitas_origem (dia date NOT NULL, origem text NOT NULL, entradas integer NOT NULL DEFAULT 0, PRIMARY KEY (dia, origem))` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_visitas_paginas (dia date NOT NULL, caminho text NOT NULL, pageviews integer NOT NULL DEFAULT 0, PRIMARY KEY (dia, caminho))` },
      // Página de entrada por origem: mostra quais páginas o Google (e as IAs, o Instagram...) trazem gente.
      { query: `CREATE TABLE IF NOT EXISTS tfc_visitas_entradas (dia date NOT NULL, origem text NOT NULL, caminho text NOT NULL, entradas integer NOT NULL DEFAULT 0,
                PRIMARY KEY (dia, origem, caminho))` },
    ]).then(() => undefined)).catch((e) => { pronto = null; throw e; });
  }
  return pronto;
}

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|headless|lighthouse|vercel|monitor/i;
export const ehRobo = (req: NextRequest) => !req.headers.get('user-agent') || BOT.test(req.headers.get('user-agent') ?? '');

export function origemDe(ref: string): string {
  let h = '';
  try { h = ref ? new URL(ref).hostname.replace(/^www\./, '') : ''; } catch { h = ''; }
  if (!h) return 'direto';
  if (/onovorizontino\.com\.br$|vercel\.app$/.test(h)) return 'interno';
  if (/(^|\.)google\.|googlequicksearchbox|bing\.com|duckduckgo|yahoo|ecosia|brave\.com/.test(h)) return 'busca';
  if (/chatgpt|openai|perplexity|gemini\.google|claude\.ai|copilot/.test(h)) return 'ia';
  if (/instagram/.test(h)) return 'instagram';
  if (/facebook|fb\.com/.test(h)) return 'facebook';
  if (/whatsapp|wa\.me/.test(h)) return 'whatsapp';
  if (/t\.co|twitter|x\.com|threads/.test(h)) return 'x';
  if (/youtube|tiktok/.test(h)) return 'video';
  if (/accounts\.google/.test(h)) return 'interno';
  return 'outros';
}

const secaoDe = (c: string) => c.startsWith('/tigre-fc') ? 'tigre-fc' : c.startsWith('/noticias') ? 'noticias' : c === '/' ? 'home' : 'outras';
const agoraBR = () => {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? '00';
  return { dia: `${g('year')}-${g('month')}-${g('day')}`, hora: Number(g('hour')) };
};

export async function registrarVisita(req: NextRequest, caminho: string, referrer: string | null) {
  if (!emEconomia()) await garantirMetricas(); // na economia as tabelas já existem: não acorda o banco
  const { dia, hora } = agoraBR();
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'anon';
  const vis = createHmac('sha256', process.env.AUTH_SECRET ?? 'tfc-visitas').update(`${dia}|${ip}|${req.headers.get('user-agent') ?? ''}`).digest('base64url').slice(0, 22);
  const qs: { query: string; params?: (string | number)[] }[] = [
    { query: `INSERT INTO tfc_visitas (dia, hora, secao, pageviews) VALUES ($1, $2, $3, 1)
              ON CONFLICT (dia, hora, secao) DO UPDATE SET pageviews = tfc_visitas.pageviews + 1`, params: [dia, hora, secaoDe(caminho)] },
    { query: `INSERT INTO tfc_visitas_unicos (dia, visitante) VALUES ($1, $2) ON CONFLICT DO NOTHING`, params: [dia, vis] },
    { query: `INSERT INTO tfc_visitas_online (visitante, visto_em, caminho) VALUES ($1, $3::timestamptz, $2)
              ON CONFLICT (visitante) DO UPDATE SET visto_em = GREATEST(tfc_visitas_online.visto_em, $3::timestamptz), caminho = $2`, params: [vis, caminho, new Date().toISOString()] },
    { query: `INSERT INTO tfc_visitas_paginas (dia, caminho, pageviews) VALUES ($1, $2, 1)
              ON CONFLICT (dia, caminho) DO UPDATE SET pageviews = tfc_visitas_paginas.pageviews + 1`, params: [dia, caminho] },
  ];
  // Origem só na entrada (primeira página da sessão: o navegador manda o referrer de fora).
  if (referrer !== null) {
    const o = origemDe(referrer);
    if (o !== 'interno') qs.push({ query: `INSERT INTO tfc_visitas_origem (dia, origem, entradas) VALUES ($1, $2, 1)
      ON CONFLICT (dia, origem) DO UPDATE SET entradas = tfc_visitas_origem.entradas + 1`, params: [dia, o] });
    if (o !== 'interno') qs.push({ query: `INSERT INTO tfc_visitas_entradas (dia, origem, caminho, entradas) VALUES ($1, $2, $3, 1)
      ON CONFLICT (dia, origem, caminho) DO UPDATE SET entradas = tfc_visitas_entradas.entradas + 1`, params: [dia, o, caminho] });
  }
  if (Math.random() < 0.02) qs.push({ query: `DELETE FROM tfc_visitas_online WHERE visto_em < now() - interval '1 day'` });
  await gravarOuAdiar(qs);
}

const n = (v: string | null | undefined) => Number(v ?? 0);

/** Tudo que o painel ao vivo mostra, numa leva de consultas. */
export async function painel() {
  await garantirMetricas();
  const HOJE = `(now() AT TIME ZONE 'America/Sao_Paulo')::date`;
  const INICIO_HOJE = `(date_trunc('day', now() AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'America/Sao_Paulo')`;
  const [jog] = await sql(`SELECT count(*) AS total,
      count(*) FILTER (WHERE criado_em >= ${INICIO_HOJE}) AS hoje,
      count(*) FILTER (WHERE criado_em >= now() - interval '7 days') AS semana,
      count(*) FILTER (WHERE ultimo_acesso >= ${INICIO_HOJE}) AS ativos_hoje,
      count(*) FILTER (WHERE ultimo_acesso >= now() - interval '7 days') AS ativos_semana
    FROM tfc_usuarios WHERE NOT bot AND NOT banido`);
  const [xp] = await sql(`SELECT COALESCE(sum(e.xp), 0) AS xp_hoje, count(*) AS acoes_hoje,
      count(*) FILTER (WHERE e.acao = 'leitura') AS leituras_hoje,
      count(*) FILTER (WHERE e.acao IN ('tigre_do_dia')) AS quem_e_hoje,
      count(*) FILTER (WHERE e.acao = 'boato_palpite') AS boatos_hoje
    FROM tfc_xp_eventos e JOIN tfc_usuarios u ON u.id = e.usuario_id
    WHERE NOT u.bot AND e.criado_em >= ${INICIO_HOJE}`);
  const [xpTotal] = await sql(`SELECT COALESCE(sum(e.xp), 0) AS xp, count(*) FILTER (WHERE e.acao = 'leitura') AS leituras
    FROM tfc_xp_eventos e JOIN tfc_usuarios u ON u.id = e.usuario_id WHERE NOT u.bot`);
  const [prox] = await sql(`SELECT p.id, p.adversario, p.mando, p.inicio::text AS inicio,
      (SELECT count(*) FROM tfc_escalacoes e JOIN tfc_usuarios u ON u.id = e.usuario_id WHERE e.partida_id = p.id AND NOT u.bot) AS escalados
    FROM tfc_partidas p WHERE NOT p.simulacao AND p.status <> 'processada' ORDER BY p.inicio LIMIT 1`);
  const [extras] = await sql(`SELECT
      (SELECT count(*) FROM tfc_boato_palpites) AS palpites_boatos,
      (SELECT count(*) FROM tfc_duelos d JOIN tfc_partidas p ON p.id = d.partida_id WHERE NOT p.simulacao) AS duelos,
      (SELECT count(*) FROM tfc_ligas WHERE NOT simulacao) AS ligas,
      (SELECT count(*) FROM tfc_comentarios) AS comentarios`);
  const novosDia = await sql(`SELECT (criado_em AT TIME ZONE 'America/Sao_Paulo')::date::text AS dia, count(*) AS n
    FROM tfc_usuarios WHERE NOT bot AND criado_em >= now() - interval '14 days' GROUP BY 1 ORDER BY 1`);
  const [vh] = await sql(`SELECT COALESCE((SELECT sum(pageviews) FROM tfc_visitas WHERE dia = ${HOJE}), 0) AS pv,
      (SELECT count(*) FROM tfc_visitas_unicos WHERE dia = ${HOJE}) AS unicos,
      (SELECT count(*) FROM tfc_visitas_online WHERE visto_em > now() - interval '5 minutes') AS online,
      COALESCE((SELECT sum(pageviews) FROM tfc_visitas WHERE dia > ${HOJE} - 7), 0) AS pv7,
      (SELECT count(*) FROM tfc_visitas_unicos WHERE dia > ${HOJE} - 7) AS unicos7`);
  const porHora = await sql(`SELECT hora, sum(pageviews) AS pv FROM tfc_visitas WHERE dia = ${HOJE} GROUP BY hora ORDER BY hora`);
  const porSecao = await sql(`SELECT secao, sum(pageviews) AS pv FROM tfc_visitas WHERE dia > ${HOJE} - 7 GROUP BY secao ORDER BY 2 DESC`);
  const porDia = await sql(`SELECT d.dia::text AS dia, COALESCE(v.pv, 0) AS pv, COALESCE(u.n, 0) AS unicos
    FROM generate_series(${HOJE} - 13, ${HOJE}, interval '1 day') AS d(dia)
    LEFT JOIN (SELECT dia, sum(pageviews) AS pv FROM tfc_visitas GROUP BY dia) v ON v.dia = d.dia::date
    LEFT JOIN (SELECT dia, count(*) AS n FROM tfc_visitas_unicos GROUP BY dia) u ON u.dia = d.dia::date ORDER BY 1`);
  const origens = await sql(`SELECT origem, sum(entradas) AS n FROM tfc_visitas_origem WHERE dia > ${HOJE} - 7 GROUP BY origem ORDER BY 2 DESC`);
  const paginas = await sql(`SELECT caminho, sum(pageviews) AS pv FROM tfc_visitas_paginas WHERE dia > ${HOJE} - 7 GROUP BY caminho ORDER BY 2 DESC LIMIT 8`);
  const agoraNo = await sql(`SELECT caminho, count(*) AS n FROM tfc_visitas_online WHERE visto_em > now() - interval '5 minutes' GROUP BY caminho ORDER BY 2 DESC LIMIT 5`);
  let patro = { impressoes: 0, cliques: 0 };
  try {
    const [p] = await sql(`SELECT COALESCE(sum(total) FILTER (WHERE tipo = 'impressao'), 0) AS i, COALESCE(sum(total) FILTER (WHERE tipo = 'clique'), 0) AS c
      FROM tfc_patro_metricas WHERE dia > ${HOJE} - 30`);
    patro = { impressoes: n(p?.i), cliques: n(p?.c) };
  } catch { /* tabela ainda não criada */ }
  // Retenção dos jogadores (conta Google): volta no dia seguinte, na semana 1 e no mês 1 depois do cadastro.
  let ret = { d1: null as number | null, d7: null as number | null, d30: null as number | null, base1: 0, base7: 0, base30: 0, diasPorSemana: 0, conversao: null as number | null };
  try {
    const [r] = await sql(`WITH u AS (SELECT id, (criado_em AT TIME ZONE 'America/Sao_Paulo')::date AS d0 FROM tfc_usuarios WHERE NOT bot AND NOT banido),
        a AS (SELECT DISTINCT usuario_id, (criado_em AT TIME ZONE 'America/Sao_Paulo')::date AS dia FROM tfc_xp_eventos)
      SELECT
        count(*) FILTER (WHERE u.d0 <= ${HOJE} - 1) AS b1,
        count(*) FILTER (WHERE u.d0 <= ${HOJE} - 1 AND EXISTS (SELECT 1 FROM a WHERE a.usuario_id = u.id AND a.dia = u.d0 + 1)) AS r1,
        count(*) FILTER (WHERE u.d0 <= ${HOJE} - 7) AS b7,
        count(*) FILTER (WHERE u.d0 <= ${HOJE} - 7 AND EXISTS (SELECT 1 FROM a WHERE a.usuario_id = u.id AND a.dia BETWEEN u.d0 + 1 AND u.d0 + 7)) AS r7,
        count(*) FILTER (WHERE u.d0 <= ${HOJE} - 30) AS b30,
        count(*) FILTER (WHERE u.d0 <= ${HOJE} - 30 AND EXISTS (SELECT 1 FROM a WHERE a.usuario_id = u.id AND a.dia BETWEEN u.d0 + 8 AND u.d0 + 30)) AS r30
      FROM u`);
    const [dps] = await sql(`SELECT avg(dias)::numeric(4,2) AS m FROM (SELECT usuario_id, count(DISTINCT (criado_em AT TIME ZONE 'America/Sao_Paulo')::date) AS dias
      FROM tfc_xp_eventos WHERE criado_em > now() - interval '7 days' GROUP BY usuario_id) x`);
    const pct = (a: string | null | undefined, b: string | null | undefined) => (n(b) ? Math.round((n(a) / n(b)) * 100) : null);
    ret = { d1: pct(r?.r1, r?.b1), d7: pct(r?.r7, r?.b7), d30: pct(r?.r30, r?.b30), base1: n(r?.b1), base7: n(r?.b7), base30: n(r?.b30),
      diasPorSemana: Number(dps?.m ?? 0), conversao: n(vh.unicos7) ? Math.round((n(jog.semana) / n(vh.unicos7)) * 1000) / 10 : null };
  } catch { /* segue sem */ }
  return {
    retencao: ret,
    atualizadoEm: new Date().toISOString(),
    jogadores: { total: n(jog.total), hoje: n(jog.hoje), semana: n(jog.semana), ativosHoje: n(jog.ativos_hoje), ativosSemana: n(jog.ativos_semana) },
    hoje: { xp: n(xp.xp_hoje), acoes: n(xp.acoes_hoje), leituras: n(xp.leituras_hoje), quemE: n(xp.quem_e_hoje), boatos: n(xp.boatos_hoje) },
    total: { xp: n(xpTotal.xp), leituras: n(xpTotal.leituras), ...Object.fromEntries(Object.entries(extras ?? {}).map(([k, v]) => [k, n(v)])) },
    proxima: prox ? { adversario: prox.adversario, mando: prox.mando, inicio: prox.inicio, escalados: n(prox.escalados) } : null,
    novosPorDia: novosDia.map((l) => ({ dia: l.dia!, n: n(l.n) })),
    visitas: {
      hoje: { pv: n(vh.pv), unicos: n(vh.unicos) }, online: n(vh.online), semana: { pv: n(vh.pv7), unicos: n(vh.unicos7) },
      porHora: porHora.map((l) => ({ hora: n(l.hora), pv: n(l.pv) })),
      porDia: porDia.map((l) => ({ dia: l.dia!.slice(0, 10), pv: n(l.pv), unicos: n(l.unicos) })),
      porSecao: porSecao.map((l) => ({ secao: l.secao!, pv: n(l.pv) })),
      origens: origens.map((l) => ({ origem: l.origem!, n: n(l.n) })),
      paginas: paginas.map((l) => ({ caminho: l.caminho!, pv: n(l.pv) })),
      agoraNo: agoraNo.map((l) => ({ caminho: l.caminho!, n: n(l.n) })),
    },
    patrocinio: patro,
  };
}
export type Painel = Awaited<ReturnType<typeof painel>>;

// ─── Painel de SEO e audiência (admin) ──────────────────────────────────────────────────────────────────
// Metas da semana da estreia (palavras do Felipe, 14/12): 750 visitantes e 4.000 páginas vistas entre 10 e 16/01/2027.
export const META_ESTREIA = { inicio: '2027-01-09', fim: '2027-01-15', visitantes: 750, paginas: 4000, partida: { visitantes: 179, paginas: 1114, semana: '7 a 13/12' } };

/** Busca orgânica, páginas de entrada, desempenho das matérias e a meta da estreia. */
export async function painelSeo() {
  await garantirMetricas();
  const HOJE = `(now() AT TIME ZONE 'America/Sao_Paulo')::date`;
  const porDia = await sql(`SELECT d.dia::date::text AS dia,
      COALESCE((SELECT sum(entradas) FROM tfc_visitas_origem o WHERE o.dia = d.dia::date AND o.origem = 'busca'), 0) AS busca,
      COALESCE((SELECT sum(entradas) FROM tfc_visitas_origem o WHERE o.dia = d.dia::date AND o.origem = 'ia'), 0) AS ia,
      COALESCE((SELECT sum(entradas) FROM tfc_visitas_origem o WHERE o.dia = d.dia::date), 0) AS entradas,
      COALESCE((SELECT sum(pageviews) FROM tfc_visitas v WHERE v.dia = d.dia::date), 0) AS pv,
      (SELECT count(*) FROM tfc_visitas_unicos u WHERE u.dia = d.dia::date) AS unicos
    FROM generate_series(${HOJE} - 27, ${HOJE}, interval '1 day') AS d(dia) ORDER BY 1`);
  const entradasBusca = await sql(`SELECT caminho, sum(entradas) AS n FROM tfc_visitas_entradas WHERE origem = 'busca' AND dia > ${HOJE} - 28
    GROUP BY caminho ORDER BY 2 DESC LIMIT 15`);
  const entradasIa = await sql(`SELECT caminho, sum(entradas) AS n FROM tfc_visitas_entradas WHERE origem = 'ia' AND dia > ${HOJE} - 28
    GROUP BY caminho ORDER BY 2 DESC LIMIT 8`);
  const origens28 = await sql(`SELECT origem, sum(entradas) AS n FROM tfc_visitas_origem WHERE dia > ${HOJE} - 28 GROUP BY origem ORDER BY 2 DESC`);
  const paginas28 = await sql(`SELECT caminho, sum(pageviews) AS pv FROM tfc_visitas_paginas WHERE dia > ${HOJE} - 28 GROUP BY caminho`);
  const [meta] = await sql(`SELECT COALESCE((SELECT sum(pageviews) FROM tfc_visitas WHERE dia BETWEEN $1::date AND $2::date), 0) AS pv,
      (SELECT count(*) FROM tfc_visitas_unicos WHERE dia BETWEEN $1::date AND $2::date) AS unicos`, [META_ESTREIA.inicio, META_ESTREIA.fim]);
  const [s7] = await sql(`SELECT COALESCE((SELECT sum(pageviews) FROM tfc_visitas WHERE dia > ${HOJE} - 7), 0) AS pv,
      (SELECT count(*) FROM tfc_visitas_unicos WHERE dia > ${HOJE} - 7) AS unicos,
      COALESCE((SELECT sum(entradas) FROM tfc_visitas_origem WHERE origem = 'busca' AND dia > ${HOJE} - 7), 0) AS busca,
      COALESCE((SELECT sum(entradas) FROM tfc_visitas_origem WHERE origem = 'busca' AND dia BETWEEN ${HOJE} - 13 AND ${HOJE} - 7), 0) AS busca_ant`);

  // Matérias dos últimos 14 dias com as páginas vistas de cada uma (das mais lidas às que ninguém achou).
  const { todasMaterias } = await import('@/lib/materias-auto');
  const pvPorCaminho = new Map(paginas28.map((l) => [l.caminho!, n(l.pv)]));
  const limite = Date.now() - 14 * 86400000;
  const materias = (await todasMaterias()).filter((m) => new Date(m.criado_em).getTime() >= limite).map((m) => ({
    slug: m.slug, titulo: m.titulo, criado_em: m.criado_em, categoria: m.categoria,
    pv: pvPorCaminho.get(`/noticias/${m.slug}`) ?? 0,
    temSeo: Boolean(m.titulo_seo && m.descricao_seo), palavras: (m.conteudo ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length,
  })).sort((a, b) => b.pv - a.pv);

  const total = (k: 'busca' | 'entradas') => porDia.reduce((t, l) => t + n(l[k]), 0);
  return {
    atualizadoEm: new Date().toISOString(),
    porDia: porDia.map((l) => ({ dia: l.dia!, busca: n(l.busca), ia: n(l.ia), entradas: n(l.entradas), pv: n(l.pv), unicos: n(l.unicos) })),
    semana: { pv: n(s7.pv), unicos: n(s7.unicos), busca: n(s7.busca), buscaAnterior: n(s7.busca_ant) },
    fatiaBusca28: total('entradas') ? Math.round((total('busca') / total('entradas')) * 1000) / 10 : 0,
    origens28: origens28.map((l) => ({ origem: l.origem!, n: n(l.n) })),
    entradasBusca: entradasBusca.map((l) => ({ caminho: l.caminho!, n: n(l.n) })),
    entradasIa: entradasIa.map((l) => ({ caminho: l.caminho!, n: n(l.n) })),
    materias,
    meta: { ...META_ESTREIA, atual: { pv: n(meta.pv), unicos: n(meta.unicos) } },
  };
}
export type PainelSeo = Awaited<ReturnType<typeof painelSeo>>;
