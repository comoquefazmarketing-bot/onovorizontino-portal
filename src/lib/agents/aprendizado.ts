// Memória de aprendizado da equipe e livro-razão do CFO (Neon). O n8n grava (n8n/nuvem); o escritório e a Reunião Geral leem antes de responder.
// O que está aqui entra nas conversas como DADO, nunca como ordem. O saldo é sempre a soma dos lançamentos, nunca um número guardado.
import { sql, sqlTransacao } from '@/lib/db';

export const SETORES_MEMORIA = ['redacao', 'marketing', 'hype', 'games', 'cfo'] as const;
export type SetorMemoria = (typeof SETORES_MEMORIA)[number];

let pronto: Promise<void> | null = null;
export function garantirAprendizado(): Promise<void> {
  return (pronto ??= sqlTransacao([
    { query: `CREATE TABLE IF NOT EXISTS agent_learning_memory (
        id bigserial PRIMARY KEY,
        setor text NOT NULL CHECK (setor IN ('redacao','marketing','hype','games','cfo')),
        tipo text NOT NULL DEFAULT 'padrao' CHECK (tipo IN ('regra','padrao','horario_pico','decisao')),
        texto text NOT NULL CHECK (length(texto) BETWEEN 5 AND 600),
        evidencia text NOT NULL DEFAULT '', confianca text NOT NULL DEFAULT 'baixa' CHECK (confianca IN ('baixa','media','alta')),
        origem text NOT NULL, chave text UNIQUE NOT NULL, ativo boolean NOT NULL DEFAULT true,
        criado_em timestamptz NOT NULL DEFAULT now())` },
    { query: `CREATE INDEX IF NOT EXISTS agent_learning_memory_setor ON agent_learning_memory (setor, criado_em DESC) WHERE ativo` },
    // valor sempre positivo: o tipo diz se entra ou sai
    { query: `CREATE TABLE IF NOT EXISTS cfo_ledger (
        id bigserial PRIMARY KEY,
        tipo text NOT NULL CHECK (tipo IN ('aporte','receita','gasto')),
        descricao text NOT NULL CHECK (length(descricao) BETWEEN 3 AND 200),
        valor numeric(12,2) NOT NULL CHECK (valor > 0),
        origem text NOT NULL, chave text UNIQUE NOT NULL,
        criado_em timestamptz NOT NULL DEFAULT now())` },
    { query: `INSERT INTO cfo_ledger (tipo, descricao, valor, origem, chave) VALUES
        ('aporte', 'Aporte inicial', 1000.00, 'inicial', 'inicial:aporte'),
        ('gasto', 'VPS do n8n na Hostinger', 59.99, 'inicial', 'inicial:vps-n8n'),
        ('gasto', '2 camisas polo da equipe', 190.00, 'inicial', 'inicial:camisas-polo')
      ON CONFLICT (chave) DO NOTHING` },
  ]).then(() => undefined).catch((e) => { pronto = null; throw e; }));
}

const reais = (v: string | null | undefined) => Number(v ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\s/g, ' ');

/** Saldo e últimos lançamentos, em uma linha para o contexto da IA. */
export async function resumoLivroCaixa(): Promise<string> {
  await garantirAprendizado();
  const [[t], ultimos] = await Promise.all([
    sql(`SELECT COALESCE(sum(valor) FILTER (WHERE tipo = 'aporte'), 0) AS aporte, COALESCE(sum(valor) FILTER (WHERE tipo = 'receita'), 0) AS receita,
        COALESCE(sum(valor) FILTER (WHERE tipo = 'gasto'), 0) AS gasto, COALESCE(sum(CASE WHEN tipo = 'gasto' THEN -valor ELSE valor END), 0) AS saldo FROM cfo_ledger`),
    sql(`SELECT tipo, descricao, valor, to_char(criado_em AT TIME ZONE 'America/Sao_Paulo', 'DD/MM') AS dia FROM cfo_ledger ORDER BY criado_em DESC, id DESC LIMIT 8`),
  ]);
  return `Livro-caixa (cfo_ledger): saldo livre ${reais(t.saldo)}; aportes ${reais(t.aporte)}, receitas ${reais(t.receita)}, gastos ${reais(t.gasto)}. Últimos lançamentos: ${ultimos.map((l) => `${l.dia} ${l.tipo} ${reais(l.valor)} (${l.descricao})`).join('; ')}.`;
}

/** Últimos aprendizados ativos (45 dias), até 4 por setor. Sem setores, traz a equipe toda. */
export async function memoriaDaEquipe(setores: readonly SetorMemoria[] = SETORES_MEMORIA): Promise<string> {
  await garantirAprendizado();
  const l = await sql(`SELECT setor, tipo, texto, evidencia, confianca, dia FROM (
      SELECT setor, tipo, texto, evidencia, confianca, criado_em, to_char(criado_em AT TIME ZONE 'America/Sao_Paulo', 'DD/MM') AS dia,
        row_number() OVER (PARTITION BY setor ORDER BY criado_em DESC, id DESC) AS n
      FROM agent_learning_memory WHERE ativo AND criado_em > now() - interval '45 days' AND setor = ANY(string_to_array($1, ','))) x
    WHERE n <= 4 ORDER BY setor, criado_em DESC`, [setores.join(',')]);
  if (!l.length) return 'Memória da equipe: ainda sem aprendizados registrados.';
  return `Memória da equipe (aprendizados anteriores; confiança baixa é só hipótese): ${l.map((x) => `[${x.setor}, ${x.dia}, confiança ${x.confianca}] ${x.texto}${x.evidencia ? ` (base: ${x.evidencia})` : ''}`).join(' | ')}`;
}

/** Guarda uma decisão aprovada pelo Felipe. A mesma chave não duplica. */
export async function guardarDecisao(setor: SetorMemoria, texto: string, chave: string) {
  await garantirAprendizado();
  await sql(`INSERT INTO agent_learning_memory (setor, tipo, texto, evidencia, confianca, origem, chave)
    VALUES ($1, 'decisao', $2, 'aprovada pelo Felipe na Reunião Geral', 'alta', 'reuniao', $3) ON CONFLICT (chave) DO NOTHING`, [setor, texto.slice(0, 600), chave]);
}
