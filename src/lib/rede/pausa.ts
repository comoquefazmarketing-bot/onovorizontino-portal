// Interruptor geral da rede de agentes. Vale para TUDO o que sai do portal: X, e-mail, push, WhatsApp, matéria de
// resultado, resposta automática do suporte e o setor Instagram (comentários e direct). Pontuação do Tigre FC, leitura do Radar e alertas ao Felipe continuam.
// Fica num hash do Redis: campo "tudo" (pausa geral) ou o nome do setor. Só o admin religa.
// Se o Redis falhar na leitura, considera PAUSADO (falha fechada): melhor atrasar um envio do que ignorar a pausa.
import { kv, kvPipeline, kvDisponivel } from '@/lib/kv';
import { sql } from '@/lib/db';

export const SETORES_REDE = ['social', 'email', 'push', 'redacao', 'atendimento', 'instagram'] as const;
export type SetorRede = (typeof SETORES_REDE)[number];
export type AlvoPausa = SetorRede | 'tudo';
export type Pausa = { alvo: AlvoPausa; por: string; em: string };

const K = 'rede:pausa';
const VALIDADE_MS = 10_000; // memória curta: a pausa pega em segundos, sem uma leitura no Redis a cada envio
let cache: { em: number; pausas: Pausa[] } | null = null;

export const alvoValido = (a: unknown): a is AlvoPausa => a === 'tudo' || (SETORES_REDE as readonly unknown[]).includes(a);

async function ler(): Promise<Pausa[]> {
  const valores = (await kv(['HVALS', K])) as string[] | null;
  return (valores ?? []).map((v) => JSON.parse(v) as Pausa).filter((p) => alvoValido(p.alvo));
}

// Cópia das pausas no banco: se o Redis cair, o e-mail lê daqui em vez de ficar parado para sempre.
async function lerBanco(): Promise<Pausa[]> {
  await sql(`CREATE TABLE IF NOT EXISTS rede_pausas (alvo TEXT PRIMARY KEY, por TEXT, em TIMESTAMPTZ DEFAULT now())`);
  const rs = await sql(`SELECT alvo, por, em FROM rede_pausas`);
  return rs.map((r) => ({ alvo: String(r.alvo) as AlvoPausa, por: String(r.por ?? ''), em: String(r.em ?? '') })).filter((p) => alvoValido(p.alvo));
}

/** true quando o setor (ou a rede toda) está pausado. */
export async function pausado(setor: SetorRede): Promise<boolean> {
  if (!kvDisponivel) return false; // ambiente sem Redis (desenvolvimento): não há como pausar
  try {
    if (!cache || Date.now() - cache.em > VALIDADE_MS) cache = { em: Date.now(), pausas: await ler() };
    return cache.pausas.some((p) => p.alvo === 'tudo' || p.alvo === setor);
  } catch (e) {
    console.error(`[rede] Redis não respondeu ao ler a pausa (${setor}): ${String((e as Error).message).slice(0, 120)}`);
    if (setor !== 'email') return true; // falha fechada nos outros setores
    try { cache = { em: Date.now(), pausas: await lerBanco() }; return cache.pausas.some((p) => p.alvo === 'tudo' || p.alvo === setor); }
    catch { return true; }
  }
}

/** Lista sem memória, para painel e auditoria. Lança erro se o Redis não responder. */
export async function pausasAtivas(): Promise<Pausa[]> { return kvDisponivel ? ler() : []; }

export async function pausar(alvo: AlvoPausa, por: string): Promise<Pausa> {
  const p: Pausa = { alvo, por: por.slice(0, 60), em: new Date().toISOString() };
  await kv(['HSET', K, alvo, JSON.stringify(p)]);
  await lerBanco().then(() => sql(`INSERT INTO rede_pausas (alvo, por, em) VALUES ($1, $2, now()) ON CONFLICT (alvo) DO UPDATE SET por = $2, em = now()`, [alvo, p.por])).catch(() => null);
  cache = null;
  return p;
}

/** Religa um setor. "tudo" limpa todas as pausas. */
export async function retomar(alvo: AlvoPausa) {
  await kvPipeline([alvo === 'tudo' ? ['DEL', K] : ['HDEL', K, alvo]]);
  await lerBanco().then(() => (alvo === 'tudo' ? sql(`DELETE FROM rede_pausas`) : sql(`DELETE FROM rede_pausas WHERE alvo = $1`, [alvo]))).catch(() => null);
  cache = null;
}
