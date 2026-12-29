// Modo economia do banco (Neon) até a virada do mês.
// O plano grátis da Neon tem 100 horas de computação por mês, e o banco só desliga depois de 5 min parado.
// Até ECONOMIA_ATE: os robôs rodam 1× por hora, as contagens (visitas e impressões de patrocínio) esperam
// no Redis e vão para o banco junto com a rodada dos robôs, e as leituras públicas ficam guardadas na memória.
// Depois da data, tudo volta sozinho ao normal (sem novo deploy).
import { kvPipeline, kvDisponivel } from '@/lib/kv';
import { sqlTransacao } from '@/lib/db';

export const ECONOMIA_ATE = Date.parse('2027-01-01T03:00:00Z'); // 00h de 01/01 em Brasília
export const emEconomia = () => Date.now() < ECONOMIA_ATE;

type Q = { query: string; params?: (string | number | boolean | null)[] };
const FILA = 'tfc:economia:fila-sql';

/** Na economia, guarda a gravação no Redis (vai para o banco na próxima rodada dos robôs). Fora dela, ou sem Redis, grava direto. */
export async function gravarOuAdiar(qs: Q[]): Promise<void> {
  if (emEconomia() && kvDisponivel) {
    try { await kvPipeline([['RPUSH', FILA, JSON.stringify(qs)], ['LTRIM', FILA, -20000, -1]]); return; } catch { /* grava direto */ }
  }
  await sqlTransacao(qs);
}

/** Leva para o banco o que ficou na fila. Chamado pela rodada dos robôs, quando o banco já está ligado. */
export async function descarregarFila(maxLotes = 4000): Promise<number> {
  if (!kvDisponivel) return 0;
  let feitos = 0;
  while (feitos < maxLotes) {
    const [itens] = (await kvPipeline([['LRANGE', FILA, 0, 49], ['LTRIM', FILA, 50, -1]])) as [string[] | null, unknown];
    if (!itens?.length) break;
    const qs: Q[] = [];
    for (const it of itens) { try { qs.push(...(JSON.parse(it) as Q[])); } catch { /* item estragado: descarta */ } }
    try {
      if (qs.length) await sqlTransacao(qs);
    } catch (e) {
      // Banco fora: devolve para a fila e tenta na próxima rodada.
      await kvPipeline([['RPUSH', FILA, ...itens]]).catch(() => null);
      throw e;
    }
    feitos += itens.length;
  }
  return feitos;
}

const memo = new Map<string, { t: number; v: unknown }>();

/**
 * Na economia, guarda a leitura na memória por `min` minutos. Se o banco falhar, devolve a última resposta boa.
 * Fora da economia, lê direto (e ainda usa a última resposta boa se o banco falhar).
 */
export async function lerGuardado<T>(chave: string, ler: () => Promise<T>, min = 30): Promise<T> {
  const m = memo.get(chave);
  if (m && emEconomia() && Date.now() - m.t < min * 60_000) return m.v as T;
  try {
    const v = await ler();
    memo.set(chave, { t: Date.now(), v });
    if (memo.size > 500) memo.delete(memo.keys().next().value as string);
    return v;
  } catch (e) {
    if (m) return m.v as T;
    throw e;
  }
}

/** Apaga da memória as leituras guardadas que começam com `prefixo` (ex.: depois de gravar uma matéria nova). */
export function esquecerGuardado(prefixo: string) {
  for (const k of [...memo.keys()]) if (k.startsWith(prefixo)) memo.delete(k);
}
