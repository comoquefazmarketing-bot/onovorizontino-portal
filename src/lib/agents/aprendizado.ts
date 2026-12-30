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
        ('gasto', '2 camisas polo da equipe', 190.00, 'inicial', 'inicial:camisas-polo'),
        ('gasto', 'Microfone Boya Omic-D', 290.99, 'inicial', 'inicial:boya-omic-d'),
        ('gasto', 'Canopla personalizada', 36.00, 'inicial', 'inicial:canopla'),
        ('gasto', 'Crachá de imprensa', 29.90, 'inicial', 'inicial:cracha')
      ON CONFLICT (chave) DO NOTHING` },
    // Agenda da Clara: vencimentos e compras a fazer. Sem data = "a confirmar"
    { query: `CREATE TABLE IF NOT EXISTS cfo_agenda (
        id bigserial PRIMARY KEY,
        tipo text NOT NULL CHECK (tipo IN ('vencimento','compra')),
        titulo text NOT NULL CHECK (length(titulo) BETWEEN 3 AND 200),
        data date, feito boolean NOT NULL DEFAULT false,
        chave text UNIQUE NOT NULL, criado_em timestamptz NOT NULL DEFAULT now())` },
    { query: `INSERT INTO cfo_agenda (tipo, titulo, chave) VALUES ('vencimento', 'Renovação da VPS do n8n na Hostinger', 'inicial:renovacao-vps') ON CONFLICT (chave) DO NOTHING` },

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

export type Caderno = {
  saldo: number; aportes: number; receitas: number; gastos: number;
  lancamentos: { id: string; tipo: string; descricao: string; valor: number; dia: string }[];
  agenda: { id: string; tipo: string; titulo: string; data: string | null; feito: boolean }[];
};
/** Números e agenda do painel da Diretoria Financeira (só admin). */
export async function lerCaderno(): Promise<Caderno> {
  await garantirAprendizado();
  const [[t], l, a] = await Promise.all([
    sql(`SELECT COALESCE(sum(valor) FILTER (WHERE tipo = 'aporte'), 0) AS aportes, COALESCE(sum(valor) FILTER (WHERE tipo = 'receita'), 0) AS receitas,
        COALESCE(sum(valor) FILTER (WHERE tipo = 'gasto'), 0) AS gastos, COALESCE(sum(CASE WHEN tipo = 'gasto' THEN -valor ELSE valor END), 0) AS saldo FROM cfo_ledger`),
    sql(`SELECT id, tipo, descricao, valor, to_char(criado_em AT TIME ZONE 'America/Sao_Paulo', 'DD/MM') AS dia FROM cfo_ledger ORDER BY criado_em DESC, id DESC LIMIT 30`),
    sql(`SELECT id, tipo, titulo, to_char(data, 'YYYY-MM-DD') AS data, feito FROM cfo_agenda WHERE NOT feito OR criado_em > now() - interval '60 days' ORDER BY feito, data NULLS LAST, id LIMIT 40`),
  ]);
  return { saldo: Number(t?.saldo ?? 0), aportes: Number(t?.aportes ?? 0), receitas: Number(t?.receitas ?? 0), gastos: Number(t?.gastos ?? 0),
    lancamentos: l.map((x) => ({ id: x.id!, tipo: x.tipo ?? '', descricao: x.descricao ?? '', valor: Number(x.valor ?? 0), dia: x.dia ?? '' })),
    agenda: a.map((x) => ({ id: x.id!, tipo: x.tipo ?? '', titulo: x.titulo ?? '', data: x.data ?? null, feito: x.feito === 't' || x.feito === 'true' })) };
}

/** Lançamento confirmado pelo Felipe no painel. A mesma chave não duplica (toque repetido). */
export async function lancarNoCaixa(tipo: 'aporte' | 'receita' | 'gasto', descricao: string, valor: number, chave: string) {
  await garantirAprendizado();
  await sql(`INSERT INTO cfo_ledger (tipo, descricao, valor, origem, chave) VALUES ($1, $2, $3::numeric, 'clara', $4) ON CONFLICT (chave) DO NOTHING`, [tipo, descricao, valor.toFixed(2), `clara:${chave}`]);
}
export async function anotarNaAgenda(tipo: 'vencimento' | 'compra', titulo: string, data: string | null, chave: string) {
  await garantirAprendizado();
  await sql(`INSERT INTO cfo_agenda (tipo, titulo, data, chave) VALUES ($1, $2, $3::date, $4) ON CONFLICT (chave) DO NOTHING`, [tipo, titulo, data, `clara:${chave}`]);
}
export async function atualizarAgenda(id: string, m: { feito?: boolean; data?: string }) {
  await garantirAprendizado();
  if (m.data) await sql(`UPDATE cfo_agenda SET data = $2::date WHERE id = $1::bigint`, [id, m.data]);
  else await sql(`UPDATE cfo_agenda SET feito = $2::boolean WHERE id = $1::bigint`, [id, !!m.feito]);
}

/** Prazos e compras em aberto, em uma linha para o contexto da IA. */
export async function resumoAgenda(): Promise<string> {
  const { agenda } = await lerCaderno(), abertos = agenda.filter((a) => !a.feito);
  return abertos.length ? `Agenda da Clara, em aberto: ${abertos.map((a) => `${a.tipo} "${a.titulo}" (${a.data ? a.data.split('-').reverse().join('/') : 'data a confirmar'})`).join('; ')}.` : 'Agenda da Clara: nada em aberto.';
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
