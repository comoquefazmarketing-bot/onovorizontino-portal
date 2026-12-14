// "Vem ou Não Vem?" — boatos do mercado publicados pelo admin (sempre com fonte). A torcida crava 1 palpite
// por boato; quando o negócio fecha ou cai, quem acertou ganha XP e conta no ranking Faro de Mercado.
import { sql, sqlTransacao, garantirSchema, type Linha } from '@/lib/db';
import { darXp, reconstruirRanking } from './jogador';

export type StatusBoato = 'aberto' | 'fechou' | 'nao_fechou' | 'cancelado';
export type Boato = {
  id: string; jogador: string; posicao: string; clube: string; fonteNome: string; fonteUrl: string | null; foto: string | null;
  prazo: string | null; status: StatusBoato; criadoEm: string; resolvidoEm: string | null;
  vem: number; naoVem: number; meu: boolean | null; aberto: boolean;
};

const paraBoato = (l: Linha): Boato => {
  const status = (l.status ?? 'aberto') as StatusBoato;
  const prazoOk = !l.prazo || new Date(l.prazo).getTime() > Date.now();
  return {
    id: l.id!, jogador: l.jogador!, posicao: l.posicao!, clube: l.clube!, fonteNome: l.fonte_nome!, fonteUrl: l.fonte_url, foto: l.foto,
    prazo: l.prazo, status, criadoEm: l.criado_em!, resolvidoEm: l.resolvido_em,
    vem: Number(l.vem ?? 0), naoVem: Number(l.nao_vem ?? 0), meu: l.meu === null || l.meu === undefined ? null : l.meu === 't',
    aberto: status === 'aberto' && prazoOk,
  };
};

// Boatos iniciais (dez/2026), todos com fonte publicada. Entram uma vez só: se o jogador já existe
// na tabela (inclusive cancelado pelo admin), não volta. Depois disso o admin cuida de tudo.
const BOATOS_SEMENTE = [
  { jogador: 'David Braga', posicao: 'ATA', clube: 'Remo', fonteNome: 'O Liberal',
    fonteUrl: 'https://www.oliberal.com/esportes/remo/novorizontino-mantem-conversas-com-o-remo-para-ter-david-braga-saiba-mais-1.1203585' },
  { jogador: 'Vinícius', posicao: 'ATA', clube: 'Náutico', fonteNome: 'Lance!',
    fonteUrl: 'https://www.lance.com.br/futebol-nacional/furia-novorizontino-confirma-interesse-em-destaque-do-nautico-revelado-pelo-palmeiras.html' },
  { jogador: 'Jefferson Maciel', posicao: 'ZAG', clube: 'Avaí', fonteNome: 'Futebol Interior',
    fonteUrl: 'https://www.futebolinterior.com.br/novorizontino-encaminha-zagueiro-avai/' },
  { jogador: 'Marcelo Hermes', posicao: 'LAT', clube: 'Criciúma', fonteNome: 'Lance!',
    fonteUrl: 'https://www.lance.com.br/futebol-nacional/novorizontino-encaminha-contratacao-de-ex-cruzeiro-e-gremio-para-a-serie-a.html' },
  { jogador: 'Moisés', posicao: 'ATA', clube: 'Santos', fonteNome: 'ge (via Bolavip)',
    fonteUrl: 'https://br.bolavip.com/mercado-da-bola/moises-santos-interesse-quatro-clubes' },
  { jogador: 'Hereda', posicao: 'LAT', clube: 'CRB', fonteNome: 'ge (via TNH1)',
    fonteUrl: 'https://www.tnh1.com.br/noticia/nid/mais-uma-baixa-no-crb-clube-da-serie-a-encaminha-contratacao-de-lateral-regatiano/' },
];
let sementePlantada = false;
async function plantarSemente() {
  if (sementePlantada) return;
  for (const b of BOATOS_SEMENTE) {
    await sql(
      `INSERT INTO tfc_boatos (jogador, posicao, clube, fonte_nome, fonte_url)
       SELECT $1, $2, $3, $4, $5 WHERE NOT EXISTS (SELECT 1 FROM tfc_boatos WHERE lower(jogador) = lower($1))`,
      [b.jogador, b.posicao, b.clube, b.fonteNome, b.fonteUrl]);
  }
  sementePlantada = true;
}

export async function listarBoatos(me: string | null) {
  await garantirSchema();
  try { await plantarSemente(); } catch { /* sem semente, segue com o que houver */ }
  const linhas = await sql(
    `SELECT b.*,
            count(p.*) FILTER (WHERE p.vem) AS vem, count(p.*) FILTER (WHERE NOT p.vem) AS nao_vem,
            (SELECT m.vem FROM tfc_boato_palpites m WHERE m.boato_id = b.id AND m.usuario_id = $1::uuid) AS meu
     FROM tfc_boatos b LEFT JOIN tfc_boato_palpites p ON p.boato_id = b.id
     WHERE b.status <> 'cancelado'
     GROUP BY b.id
     ORDER BY (b.status = 'aberto') DESC, COALESCE(b.resolvido_em, b.criado_em) DESC
     LIMIT 60`, [me]);
  return linhas.map(paraBoato);
}

export async function palpitar(usuarioId: string, boatoId: string, vem: boolean) {
  await garantirSchema();
  if (!/^[0-9a-f-]{36}$/.test(boatoId)) return { ok: false as const, motivo: 'Boato não encontrado.' };
  // Só enquanto aberto e dentro do prazo; 1 palpite por torcedor (não dá para trocar depois).
  const r = await sql(
    `INSERT INTO tfc_boato_palpites (boato_id, usuario_id, vem)
     SELECT id, $2, $3 FROM tfc_boatos WHERE id = $1 AND status = 'aberto' AND (prazo IS NULL OR prazo > now())
     ON CONFLICT DO NOTHING RETURNING boato_id`, [boatoId, usuarioId, vem]);
  if (!r.length) {
    const [ja] = await sql(`SELECT vem FROM tfc_boato_palpites WHERE boato_id = $1 AND usuario_id = $2`, [boatoId, usuarioId]);
    return ja ? { ok: false as const, motivo: 'Você já cravou neste boato.' } : { ok: false as const, motivo: 'Este boato já foi encerrado.' };
  }
  const xp = (await darXp(usuarioId, 'boato_palpite', boatoId)).ganho;
  return { ok: true as const, xp };
}

export async function criarBoato(d: { jogador: string; posicao: string; clube: string; fonteNome: string; fonteUrl?: string; foto?: string; prazo?: string }) {
  await garantirSchema();
  const [l] = await sql(
    `INSERT INTO tfc_boatos (jogador, posicao, clube, fonte_nome, fonte_url, foto, prazo) VALUES ($1, $2, $3, $4, $5, $6, $7::timestamptz) RETURNING id`,
    [d.jogador, d.posicao, d.clube, d.fonteNome, d.fonteUrl || null, d.foto || null, d.prazo || null]);
  return l.id!;
}

/** Encerra o boato. Fechou/não fechou: dá XP a quem acertou e a conquista Faro de mercado (5 acertos). Idempotente. */
export async function resolverBoato(id: string, status: Exclude<StatusBoato, 'aberto'>) {
  await garantirSchema();
  await sql(`UPDATE tfc_boatos SET status = $2, resolvido_em = now() WHERE id = $1`, [id, status]);
  if (status === 'cancelado') return { acertaram: 0 };
  const vem = status === 'fechou';
  await sqlTransacao([
    { query: `INSERT INTO tfc_xp_eventos (usuario_id, acao, ref, xp)
              SELECT usuario_id, 'boato_acerto', boato_id::text, 25 FROM tfc_boato_palpites WHERE boato_id = $1 AND vem = $2
              ON CONFLICT DO NOTHING`, params: [id, vem] },
    { query: `UPDATE tfc_usuarios u SET xp_total = s.total
              FROM (SELECT usuario_id, sum(xp)::int AS total FROM tfc_xp_eventos
                    WHERE usuario_id IN (SELECT usuario_id FROM tfc_boato_palpites WHERE boato_id = $1) GROUP BY usuario_id) s
              WHERE u.id = s.usuario_id`, params: [id] },
    { query: `INSERT INTO tfc_conquistas_usuario (usuario_id, conquista_id)
              SELECT p.usuario_id, 'faro_de_mercado' FROM tfc_boato_palpites p JOIN tfc_boatos b ON b.id = p.boato_id
              WHERE b.status IN ('fechou', 'nao_fechou') AND p.vem = (b.status = 'fechou')
              GROUP BY p.usuario_id HAVING count(*) >= 5 ON CONFLICT DO NOTHING` },
  ]);
  const [c] = await sql(`SELECT count(*) AS n FROM tfc_boato_palpites WHERE boato_id = $1 AND vem = $2`, [id, vem]);
  await reconstruirRanking().catch(() => 0);
  return { acertaram: Number(c?.n ?? 0) };
}

/** Ranking Faro de Mercado: acertos entre os boatos resolvidos. */
export async function rankingFaro(me: string | null) {
  await garantirSchema();
  const linhas = await sql(
    `WITH base AS (
       SELECT p.usuario_id, count(*) FILTER (WHERE p.vem = (b.status = 'fechou')) AS acertos, count(*) AS total
       FROM tfc_boato_palpites p JOIN tfc_boatos b ON b.id = p.boato_id
       WHERE b.status IN ('fechou', 'nao_fechou') GROUP BY p.usuario_id),
     r AS (SELECT b.*, u.nome, u.apelido, u.avatar_url, rank() OVER (ORDER BY b.acertos DESC, b.total ASC) AS pos
           FROM base b JOIN tfc_usuarios u ON u.id = b.usuario_id WHERE NOT u.banido)
     SELECT * FROM r WHERE pos <= 20 OR usuario_id = $1::uuid ORDER BY pos LIMIT 21`, [me]);
  const nome = (l: Linha) => l.apelido || ((l.nome ?? 'Torcedor').split(/\s+/).length > 1
    ? `${l.nome!.split(/\s+/)[0]} ${l.nome!.trim().split(/\s+/).pop()![0]}.` : (l.nome ?? 'Torcedor'));
  return linhas.map((l) => ({
    posicao: Number(l.pos), id: l.usuario_id!, nome: nome(l), avatar: l.avatar_url, acertos: Number(l.acertos), total: Number(l.total),
  }));
}
