// Ranking semanal dos minijogos (segunda a domingo, um por modo): soma das 10 melhores partidas da semana de cada torcedor.
// Os lances são informados pelo navegador: serve para brincadeira e XP, não para sorteio nem prêmio.
import { garantirSchema, sql, sqlTransacao } from '@/lib/db';
import { MELHORES_DA_SEMANA, acertosDe, pontosDe, type Lance } from './desafio';
import { primeiroNome } from './jogador';
import type { ModoMini } from './minijogo';
import { semanaSP } from './progresso';

let pronto: Promise<void> | null = null;
const garantir = () => (pronto ??= garantirSchema().then(() => sqlTransacao([
  { query: `CREATE TABLE IF NOT EXISTS tfc_mini_partidas (id uuid PRIMARY KEY, usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
      modo text NOT NULL, pontos int NOT NULL, acertos int NOT NULL, criado_em timestamptz NOT NULL DEFAULT now())` },
  { query: `CREATE INDEX IF NOT EXISTS tfc_mini_partidas_semana ON tfc_mini_partidas (modo, criado_em)` },
  { query: `CREATE INDEX IF NOT EXISTS tfc_mini_partidas_usuario ON tfc_mini_partidas (usuario_id, criado_em)` },
])).then(() => undefined).catch((e) => { pronto = null; throw e; }));

/** Grava uma vez por partida. Cinco lances levam mais de 12 s: menos que isso desde a última não conta (devolve false). */
export async function gravarPartida(id: string, uid: string, modo: ModoMini, lances: Lance[]) {
  await garantir();
  const l = await sql(`INSERT INTO tfc_mini_partidas (id, usuario_id, modo, pontos, acertos)
    SELECT $1::uuid, $2::uuid, $3::text, $4::int, $5::int
    WHERE NOT EXISTS (SELECT 1 FROM tfc_mini_partidas WHERE usuario_id = $2::uuid AND criado_em > now() - interval '12 seconds')
    ON CONFLICT (id) DO NOTHING RETURNING id`, [id, uid, modo, pontosDe(modo, lances), acertosDe(modo, lances)]);
  return l.length > 0;
}

export type LinhaMini = { posicao: number; nome: string; pontos: number; partidas: number };
const POSICOES = `WITH p AS (SELECT usuario_id, pontos, criado_em, row_number() OVER (PARTITION BY usuario_id ORDER BY pontos DESC, criado_em) AS n
      FROM tfc_mini_partidas WHERE modo = $1 AND criado_em >= $2::timestamptz AND pontos > 0),
    s AS (SELECT usuario_id, sum(pontos)::int AS pontos, count(*)::int AS partidas, max(criado_em) AS ate FROM p WHERE n <= ${MELHORES_DA_SEMANA} GROUP BY usuario_id),
    r AS (SELECT s.usuario_id, s.pontos, s.partidas, u.nome, u.apelido, row_number() OVER (ORDER BY s.pontos DESC, s.ate, s.usuario_id)::int AS posicao
      FROM s JOIN tfc_usuarios u ON u.id = s.usuario_id WHERE NOT u.banido AND NOT u.bot)
    SELECT posicao, pontos, partidas, nome, apelido FROM r`;
const linha = (l: Record<string, string | null>): LinhaMini => ({ posicao: Number(l.posicao), nome: l.apelido || primeiroNome(l.nome || 'Torcedor'), pontos: Number(l.pontos), partidas: Number(l.partidas) });

export async function topDaSemana(modo: ModoMini, limite = 20) {
  await garantir();
  return (await sql(`${POSICOES} WHERE posicao <= $3::int ORDER BY posicao`, [modo, semanaSP().inicio, limite])).map(linha);
}
export async function minhaSemana(modo: ModoMini, uid: string) {
  await garantir();
  const [l] = await sql(`${POSICOES} WHERE usuario_id = $3::uuid`, [modo, semanaSP().inicio, uid]);
  return l ? linha(l) : null;
}
