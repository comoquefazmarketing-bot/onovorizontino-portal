// Barramento da rede de agentes no Neon: eventos, ações (trilha de auditoria), aprovações e aprendizados.
// Os eventos são derivados das tabelas que a Duda, o Radar e a automação já gravam: nenhum produtor precisou mudar.
// Conteúdo de fora (manchetes) entra só como dado. Texto e identidade de torcedor NUNCA entram no barramento.
import { sql, sqlTransacao, garantirSchema } from '@/lib/db';
import { decidir, nivelDaAcao, PRIORIDADES, type Prioridade } from './guardiao';
import { pausasAtivas } from './pausa';

let pronto: Promise<void> | null = null;
export function garantirRede(): Promise<void> {
  if (!pronto) {
    pronto = garantirSchema().then(() => sqlTransacao([
      { query: `CREATE TABLE IF NOT EXISTS rede_eventos (
          seq bigserial PRIMARY KEY, id uuid UNIQUE NOT NULL DEFAULT gen_random_uuid(),
          tipo text NOT NULL, origem text NOT NULL, prioridade text NOT NULL, nivel_acao text NOT NULL DEFAULT 'N0',
          dados jsonb NOT NULL DEFAULT '{}', chave_idempotencia text UNIQUE NOT NULL,
          criado_em timestamptz NOT NULL DEFAULT now(), correlacao uuid)` },
      { query: `CREATE INDEX IF NOT EXISTS rede_eventos_data ON rede_eventos (criado_em)` },
      { query: `CREATE TABLE IF NOT EXISTS rede_acoes (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(), chave_idempotencia text UNIQUE NOT NULL,
          tipo text NOT NULL, nivel text NOT NULL, prioridade text NOT NULL, agente text NOT NULL,
          resumo text NOT NULL, dados jsonb NOT NULL DEFAULT '{}', evento_id uuid,
          status text NOT NULL, motivo text, aprovado_por text, resultado text, custo_usd numeric(10,5) NOT NULL DEFAULT 0,
          criado_em timestamptz NOT NULL DEFAULT now(), concluido_em timestamptz)` },
      { query: `CREATE INDEX IF NOT EXISTS rede_acoes_data ON rede_acoes (criado_em DESC)` },
      // Fase 2: o código de uso único fica só como hash
      { query: `CREATE TABLE IF NOT EXISTS rede_aprovacoes (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(), acao_id uuid NOT NULL REFERENCES rede_acoes(id) ON DELETE CASCADE,
          etapa smallint NOT NULL DEFAULT 1, codigo_hash text NOT NULL, tentativas smallint NOT NULL DEFAULT 0,
          expira_em timestamptz NOT NULL, usada_em timestamptz, criado_em timestamptz NOT NULL DEFAULT now(), UNIQUE (acao_id, etapa))` },
      { query: `CREATE TABLE IF NOT EXISTS rede_aprendizados (
          id bigserial PRIMARY KEY, agente text NOT NULL, tema text NOT NULL, observacao text NOT NULL,
          peso_atual numeric(5,2), peso_proposto numeric(5,2), status text NOT NULL DEFAULT 'proposto',
          criado_em timestamptz NOT NULL DEFAULT now(), decidido_em timestamptz)` },
    ]).then(() => undefined)).catch((e) => { pronto = null; throw e; });
  }
  return pronto;
}

/** Traz para o barramento o que mudou nas últimas 48 h. Repetir não duplica (chave única). */
export async function coletar(): Promise<number> {
  await garantirRede();
  const novo = (consulta: string) => ({ query: `INSERT INTO rede_eventos (tipo, origem, prioridade, dados, chave_idempotencia, criado_em) ${consulta}
    ON CONFLICT (chave_idempotencia) DO NOTHING RETURNING seq` });
  const r = await sqlTransacao([
    // Categorias de base ficam de fora: há menores de idade
    novo(`SELECT CASE WHEN oficial THEN 'clube.oficial' WHEN furo THEN 'radar.furo' ELSE 'radar.quente' END, 'radar',
        CASE WHEN prioridade >= 4 OR furo THEN 'P1' ELSE 'P2' END,
        jsonb_build_object('radar_id', id, 'titulo', titulo, 'fonte', fonte, 'link', link, 'categoria', categoria, 'termometro', termometro, 'faixa', faixa),
        'radar:' || id, encontrado_em
      FROM tfc_radar WHERE relevante AND categoria <> 'base' AND status <> 'descartado' AND encontrado_em > now() - interval '48 hours'
        AND (furo OR oficial OR prioridade >= 4 OR faixa IN ('verde', 'amarelo'))`),
    novo(`SELECT 'alerta.aberto', 'duda', CASE nivel WHEN 'critico' THEN 'P0' WHEN 'atencao' THEN 'P2' ELSE 'P3' END,
        jsonb_build_object('chave', chave, 'nivel', nivel, 'texto', texto, 'acao', acao),
        'alerta:' || chave || ':' || floor(extract(epoch FROM criado_em)), criado_em
      FROM tfc_alertas WHERE resolvido_em IS NULL AND criado_em > now() - interval '48 hours'`),
    novo(`SELECT 'alerta.resolvido', 'duda', 'P3', jsonb_build_object('chave', chave, 'nivel', nivel, 'texto', texto),
        'alerta-ok:' || chave || ':' || floor(extract(epoch FROM resolvido_em)), resolvido_em
      FROM tfc_alertas WHERE resolvido_em > now() - interval '48 hours'`),
    novo(`SELECT 'tigrefc.rodada.fechada', 'automacao', 'P2',
        jsonb_build_object('partida', id, 'adversario', adversario, 'placar_nov', placar_nov, 'placar_adv', placar_adv, 'auto_status', auto_status),
        'rodada:' || id, processado_em
      FROM tfc_partidas WHERE NOT simulacao AND status = 'processada' AND processado_em > now() - interval '48 hours'`),
    novo(`SELECT 'suporte.escalado', 'suporte', CASE WHEN prioridade = 'alta' THEN 'P1' ELSE 'P2' END,
        jsonb_build_object('id', id, 'categoria', categoria), 'suporte:' || id, criado_em
      FROM tfc_suporte WHERE status IN ('escalado', 'moderacao') AND criado_em > now() - interval '48 hours'`),
  ]);
  return r.reduce((n, l) => n + l.length, 0);
}

export async function eventosDesde(cursor: number, limite = 100) {
  await garantirRede();
  const l = await sql(`SELECT seq, id, tipo, origem, prioridade, nivel_acao, dados::text AS dados, chave_idempotencia, criado_em, correlacao
    FROM rede_eventos WHERE seq > $1 ORDER BY seq LIMIT $2`, [cursor, limite]);
  return l.map((e) => ({ seq: Number(e.seq), id: e.id!, tipo: e.tipo!, origem: e.origem!, prioridade: e.prioridade!, nivel_acao: e.nivel_acao!,
    dados: JSON.parse(e.dados ?? '{}') as Record<string, unknown>, chave_idempotencia: e.chave_idempotencia!, criado_em: new Date(e.criado_em!).toISOString(), correlacao: e.correlacao }));
}

export type PedidoAcao = { chave: string; tipo: string; prioridade: Prioridade; agente: string; resumo: string; dados: Record<string, unknown>; eventoId: string | null };

const horaSP = () => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hour12: false }).format(new Date())) % 24;
const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim().slice(0, max) : '');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Confere o corpo recebido. Devolve o motivo quando está errado. */
export function lerPedido(c: Record<string, unknown>): PedidoAcao | string {
  const chave = texto(c.chave_idempotencia, 180), tipo = texto(c.tipo, 40), agente = texto(c.agente, 40), resumo = texto(c.resumo, 1500);
  if (chave.length < 6) return 'chave_idempotencia ausente ou curta';
  if (!tipo || !agente || !resumo) return 'tipo, agente e resumo são obrigatórios';
  const prioridade = (PRIORIDADES as readonly unknown[]).includes(c.prioridade) ? (c.prioridade as Prioridade) : 'P3';
  const dados = c.dados && typeof c.dados === 'object' && !Array.isArray(c.dados) ? (c.dados as Record<string, unknown>) : {};
  if (JSON.stringify(dados).length > 20_000) return 'dados grandes demais';
  const eventoId = typeof c.evento_id === 'string' && UUID.test(c.evento_id) ? c.evento_id : null;
  return { chave, tipo, prioridade, agente, resumo, dados, eventoId };
}

/** Registra o pedido e devolve a decisão do Guardião. `nova` só é true para quem ficou com o direito de executar. */
export async function pedirAcao(p: PedidoAcao) {
  await garantirRede();
  const [uso] = await sql(`SELECT count(*) FILTER (WHERE concluido_em > now() - interval '1 hour') AS hora, count(*) AS dia
    FROM rede_acoes WHERE nivel = 'N2' AND status IN ('permitida', 'feita') AND criado_em > now() - interval '24 hours'`);
  const pausaGeral = await pausasAtivas().then((l) => l.some((x) => x.alvo === 'tudo')).catch(() => true); // sem Redis: falha fechada
  const d = decidir({ tipo: p.tipo, prioridade: p.prioridade, pausaGeral, hora: horaSP(), avisosHora: Number(uso?.hora ?? 0), avisosDia: Number(uso?.dia ?? 0) });
  // Ação "adiada" pode ser pedida de novo com a mesma chave; qualquer outra fica como está
  const [l] = await sql(`INSERT INTO rede_acoes (chave_idempotencia, tipo, nivel, prioridade, agente, resumo, dados, evento_id, status, motivo)
      VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::uuid, $9, $10)
    ON CONFLICT (chave_idempotencia) DO UPDATE SET status = EXCLUDED.status, motivo = EXCLUDED.motivo WHERE rede_acoes.status = 'adiada'
    RETURNING id`, [p.chave, p.tipo, d.nivel, p.prioridade, p.agente, p.resumo, JSON.stringify(p.dados), p.eventoId, d.decisao, d.motivo]);
  if (l) return { id: l.id!, ...d, nova: true };
  const [a] = await sql(`SELECT id, status, motivo FROM rede_acoes WHERE chave_idempotencia = $1`, [p.chave]);
  return { id: a.id!, nivel: nivelDaAcao(p.tipo), decisao: a.status!, motivo: a.motivo ?? '', nova: false };
}

export async function concluirAcao(id: string, ok: boolean, resultado: string) {
  await sql(`UPDATE rede_acoes SET status = $2, resultado = $3, concluido_em = now() WHERE id = $1::uuid AND status = 'permitida'`,
    [id, ok ? 'feita' : 'falhou', resultado.slice(0, 500)]);
}

/** Linha de auditoria para algo que o próprio Felipe fez (ex.: pausar pelo painel). */
export async function auditar(tipo: string, por: string, resumo: string) {
  await garantirRede();
  await sql(`INSERT INTO rede_acoes (chave_idempotencia, tipo, nivel, prioridade, agente, resumo, status, aprovado_por, concluido_em)
    VALUES ('audit:' || gen_random_uuid(), $1, 'N2', 'P3', 'painel', $2, 'registrada', $3, now())`, [tipo, resumo.slice(0, 500), por.slice(0, 60)]);
}

export async function resumoDaRede() {
  await garantirRede();
  const [e] = await sql(`SELECT count(*) FILTER (WHERE criado_em > now() - interval '24 hours') AS dia, COALESCE(max(seq), 0) AS ultimo FROM rede_eventos`);
  const a = await sql(`SELECT agente, status, count(*) AS n, sum(custo_usd) AS custo FROM rede_acoes WHERE criado_em > now() - interval '24 hours' GROUP BY 1, 2 ORDER BY 1, 2`);
  return { eventos24h: Number(e?.dia ?? 0), ultimoSeq: Number(e?.ultimo ?? 0),
    acoes24h: a.map((x) => ({ agente: x.agente!, status: x.status!, total: Number(x.n), custoUsd: Number(x.custo ?? 0) })) };
}

/** Prazo de guarda: eventos 60 dias, trilha de auditoria 12 meses. */
export async function limparRede() {
  await garantirRede();
  await sql(`DELETE FROM rede_eventos WHERE criado_em < now() - interval '60 days'`);
  await sql(`DELETE FROM rede_acoes WHERE criado_em < now() - interval '12 months'`);
}
