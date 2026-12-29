// Patrocínio rastreável: cadastro de patrocinadores, espaços da página e métricas (impressões, visitantes
// únicos e cliques), tudo no Neon. Nada de dado pessoal: o visitante vira um hash diário que não volta a um IP.
import { createHmac } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { sql, sqlTransacao, garantirSchema, type Linha } from '@/lib/db';
import { emEconomia, gravarOuAdiar, lerGuardado } from '@/lib/economia';

/** Espaços vendáveis. A chave vai no banco e nos relatórios; mude só o rótulo. */
export const ESPACOS: Record<string, string> = {
  'banner-portal': 'Banner no portal (matérias)',
  'banner-tigre-fc': 'Banner nas páginas do Tigre FC',
  'mercado-torcida': 'Mercado da Torcida · apresentado por',
  'heroi-rodada': 'Herói da rodada',
  'missao-semana': 'Missão da semana',
  'card-compartilhavel': 'Selo nos cards compartilhados',
  'aviso-dia-jogo': 'Aviso de dia de jogo',
  'liga': 'Liga patrocinada',
};
export const ehEspaco = (e: string) => Object.prototype.hasOwnProperty.call(ESPACOS, e);

export type Patrocinador = { id: string; nome: string; link: string | null; logo: string | null; cota: string | null; ativo: boolean };
const paraPat = (l: Linha): Patrocinador => ({ id: l.id!, nome: l.nome!, link: l.link, logo: l.logo, cota: l.cota, ativo: l.ativo === 't' || l.ativo === 'true' });

let pronto: Promise<void> | null = null;
export function garantirPatrocinio(): Promise<void> {
  if (!pronto) {
    pronto = garantirSchema().then(() => sqlTransacao([
      { query: `CREATE TABLE IF NOT EXISTS tfc_patrocinadores (
          id text PRIMARY KEY, nome text NOT NULL, link text, logo text, cota text,
          ativo boolean NOT NULL DEFAULT true, criado_em timestamptz NOT NULL DEFAULT now())` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_patro_espacos (
          espaco text PRIMARY KEY, patrocinador_id text NOT NULL REFERENCES tfc_patrocinadores(id) ON DELETE CASCADE,
          desde timestamptz NOT NULL DEFAULT now())` },
      // Contadores diários (dia no fuso de Brasília). "patrocinador" é texto livre de propósito:
      // ligas patrocinadas antigas usam "liga:<id>" sem cadastro.
      { query: `CREATE TABLE IF NOT EXISTS tfc_patro_metricas (
          dia date NOT NULL, patrocinador text NOT NULL, espaco text NOT NULL, tipo text NOT NULL, total integer NOT NULL DEFAULT 0,
          PRIMARY KEY (dia, patrocinador, espaco, tipo))` },
      { query: `CREATE TABLE IF NOT EXISTS tfc_patro_unicos (
          dia date NOT NULL, patrocinador text NOT NULL, espaco text NOT NULL, tipo text NOT NULL, visitante text NOT NULL,
          PRIMARY KEY (dia, patrocinador, espaco, tipo, visitante))` },
      { query: `ALTER TABLE tfc_ligas ADD COLUMN IF NOT EXISTS patrocinador_id text` },
    ]).then(() => undefined)).catch((e) => { pronto = null; throw e; });
  }
  return pronto;
}

export const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const CHAVE_OK = /^(liga:[0-9a-f-]{36}|[a-z0-9-]{2,40})$/;
export const chaveValida = (p: string) => CHAVE_OK.test(p);

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|headless|lighthouse|vercel/i;
export const ehRobo = (req: NextRequest) => BOT.test(req.headers.get('user-agent') ?? '') || !req.headers.get('user-agent');

const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
/** Hash do visitante, trocado todo dia: conta únicos sem guardar IP nem permitir rastrear a pessoa. */
function visitante(req: NextRequest, dia: string) {
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'anon';
  const ua = req.headers.get('user-agent') ?? '';
  return createHmac('sha256', process.env.AUTH_SECRET ?? 'tfc-patro').update(`${dia}|${ip}|${ua}`).digest('base64url').slice(0, 22);
}

export async function registrar(req: NextRequest, patrocinador: string, espaco: string, tipo: 'impressao' | 'clique') {
  if (!emEconomia()) await garantirPatrocinio(); // na economia as tabelas já existem
  const dia = hoje();
  await gravarOuAdiar([
    { query: `INSERT INTO tfc_patro_metricas (dia, patrocinador, espaco, tipo, total) VALUES ($1, $2, $3, $4, 1)
              ON CONFLICT (dia, patrocinador, espaco, tipo) DO UPDATE SET total = tfc_patro_metricas.total + 1`,
      params: [dia, patrocinador, espaco, tipo] },
    { query: `INSERT INTO tfc_patro_unicos (dia, patrocinador, espaco, tipo, visitante) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING`,
      params: [dia, patrocinador, espaco, tipo, visitante(req, dia)] },
  ]);
}

/** Patrocinador ativo de um espaço (ou null). */
async function patrocinadorDoEspacoBanco(espaco: string): Promise<Patrocinador | null> {
  await garantirPatrocinio();
  const [l] = await sql(`SELECT p.* FROM tfc_patro_espacos e JOIN tfc_patrocinadores p ON p.id = e.patrocinador_id
                         WHERE e.espaco = $1 AND p.ativo`, [espaco]);
  return l ? paraPat(l) : null;
}

/** Patrocinador ativo de um espaço (ou null). Na economia, guardado por 30 min. */
export function patrocinadorDoEspaco(espaco: string): Promise<Patrocinador | null> {
  return lerGuardado(`patro:${espaco}`, () => patrocinadorDoEspacoBanco(espaco));
}

/** Link de destino de um clique: do cadastro, ou da liga patrocinada. Nunca vem da URL (evita redirecionamento aberto). */
export async function destino(patrocinador: string): Promise<string | null> {
  await garantirPatrocinio();
  if (patrocinador.startsWith('liga:')) {
    const [l] = await sql(`SELECT patrocinador_link FROM tfc_ligas WHERE id = $1::uuid`, [patrocinador.slice(5)]);
    return l?.patrocinador_link ?? null;
  }
  const [l] = await sql(`SELECT link FROM tfc_patrocinadores WHERE id = $1`, [patrocinador]);
  return l?.link ?? null;
}

export async function existe(patrocinador: string): Promise<boolean> {
  await garantirPatrocinio();
  if (patrocinador.startsWith('liga:')) return (await sql(`SELECT 1 FROM tfc_ligas WHERE id = $1::uuid AND tipo = 'patrocinada'`, [patrocinador.slice(5)])).length > 0;
  return (await sql(`SELECT 1 FROM tfc_patrocinadores WHERE id = $1`, [patrocinador])).length > 0;
}

/** Acrescenta UTM para o patrocinador ver as visitas no Google Analytics dele. */
export function comUtm(link: string, espaco: string) {
  try {
    const u = new URL(link);
    if (!/^https?:$/.test(u.protocol)) return null;
    if (!u.searchParams.has('utm_source')) {
      u.searchParams.set('utm_source', 'onovorizontino'); u.searchParams.set('utm_medium', 'patrocinio'); u.searchParams.set('utm_campaign', espaco);
    }
    return u.toString();
  } catch { return null; }
}

// ── Admin ──
export async function listarPatrocinadores() {
  await garantirPatrocinio();
  const pats = (await sql(`SELECT * FROM tfc_patrocinadores ORDER BY criado_em`)).map(paraPat);
  const espacos = await sql(`SELECT espaco, patrocinador_id FROM tfc_patro_espacos`);
  const ligas = await sql(`SELECT id, nome, patrocinador_nome, patrocinador_id FROM tfc_ligas WHERE tipo = 'patrocinada' ORDER BY criada_em`);
  return {
    patrocinadores: pats,
    espacos: Object.fromEntries(espacos.map((e) => [e.espaco!, e.patrocinador_id!])),
    ligas: ligas.map((l) => ({ id: l.id!, nome: l.nome!, patrocinadorNome: l.patrocinador_nome, patrocinadorId: l.patrocinador_id })),
  };
}

export async function salvarPatrocinador(d: { id?: string; nome: string; link?: string; logo?: string; cota?: string; ativo?: boolean }) {
  await garantirPatrocinio();
  const id = d.id && chaveValida(d.id) ? d.id : slug(d.nome);
  if (!id || id.startsWith('liga')) throw new Error('Nome inválido.');
  await sql(`INSERT INTO tfc_patrocinadores (id, nome, link, logo, cota, ativo) VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (id) DO UPDATE SET nome = $2, link = $3, logo = $4, cota = $5, ativo = $6`,
    [id, d.nome, d.link || null, d.logo || null, d.cota || null, d.ativo ?? true]);
  return id;
}

export async function atribuirEspaco(espaco: string, patrocinadorId: string | null) {
  await garantirPatrocinio();
  if (!patrocinadorId) await sql(`DELETE FROM tfc_patro_espacos WHERE espaco = $1`, [espaco]);
  else await sql(`INSERT INTO tfc_patro_espacos (espaco, patrocinador_id) VALUES ($1, $2)
                  ON CONFLICT (espaco) DO UPDATE SET patrocinador_id = $2, desde = now()`, [espaco, patrocinadorId]);
}

/** Vincula uma liga patrocinada a um patrocinador cadastrado (as métricas dela passam a somar no dele). */
export async function vincularLiga(ligaId: string, patrocinadorId: string | null) {
  await garantirPatrocinio();
  await sql(`UPDATE tfc_ligas SET patrocinador_id = $2 WHERE id = $1::uuid AND tipo = 'patrocinada'`, [ligaId, patrocinadorId]);
}

export type LinhaRelatorio = { patrocinador: string; espaco: string; impressoes: number; unicos: number; cliques: number; clicantes: number };
export async function relatorio(desde: string, ate: string) {
  await garantirPatrocinio();
  const tot = await sql(
    `SELECT patrocinador, espaco,
            COALESCE(sum(total) FILTER (WHERE tipo = 'impressao'), 0) AS impressoes,
            COALESCE(sum(total) FILTER (WHERE tipo = 'clique'), 0) AS cliques
     FROM tfc_patro_metricas WHERE dia BETWEEN $1::date AND $2::date GROUP BY patrocinador, espaco ORDER BY patrocinador, espaco`, [desde, ate]);
  // "Únicos" = soma dos visitantes únicos de cada dia (o hash muda por dia, de propósito).
  const uni = await sql(
    `SELECT patrocinador, espaco, count(*) FILTER (WHERE tipo = 'impressao') AS unicos, count(*) FILTER (WHERE tipo = 'clique') AS clicantes
     FROM tfc_patro_unicos WHERE dia BETWEEN $1::date AND $2::date GROUP BY patrocinador, espaco`, [desde, ate]);
  const u = new Map(uni.map((l) => [`${l.patrocinador}|${l.espaco}`, l]));
  const linhas: LinhaRelatorio[] = tot.map((l) => {
    const x = u.get(`${l.patrocinador}|${l.espaco}`);
    return { patrocinador: l.patrocinador!, espaco: l.espaco!, impressoes: Number(l.impressoes), cliques: Number(l.cliques), unicos: Number(x?.unicos ?? 0), clicantes: Number(x?.clicantes ?? 0) };
  });
  const dias = await sql(
    `SELECT dia::text AS dia, patrocinador, COALESCE(sum(total) FILTER (WHERE tipo = 'impressao'), 0) AS impressoes,
            COALESCE(sum(total) FILTER (WHERE tipo = 'clique'), 0) AS cliques
     FROM tfc_patro_metricas WHERE dia BETWEEN $1::date AND $2::date GROUP BY dia, patrocinador ORDER BY dia`, [desde, ate]);
  return { linhas, dias: dias.map((d) => ({ dia: d.dia!, patrocinador: d.patrocinador!, impressoes: Number(d.impressoes), cliques: Number(d.cliques) })) };
}
