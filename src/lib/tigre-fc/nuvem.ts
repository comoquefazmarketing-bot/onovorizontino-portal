// Save na nuvem do Tigre FC: guarda na conta o que o torcedor monta no aparelho, para não perder
// ao trocar de celular ou limpar o navegador. Só chaves conhecidas, JSON válido e tamanho limitado.
import { sql, garantirSchema } from '@/lib/db';

export const CHAVES_NUVEM = [
  /^tfc27:time-dos-sonhos$/,
  /^tfc27:quem-e:stats$/,
  /^tfc27:quem-e:\d{1,6}$/,
  /^tfc27:meus-pedidos$/,
];
export const chaveNuvemOk = (k: string) => k.length <= 60 && CHAVES_NUVEM.some((r) => r.test(k));
const MAX_VALOR = 30_000;
const MAX_CHAVES = 30;

export type ItemNuvem = { chave: string; valor: string; em: number };

export async function lerNuvem(uid: string): Promise<ItemNuvem[]> {
  await garantirSchema();
  const l = await sql(`SELECT chave, valor, atualizado_em FROM tfc_nuvem WHERE usuario_id = $1 ORDER BY atualizado_em DESC LIMIT ${MAX_CHAVES}`, [uid]);
  return l.map((x) => ({ chave: x.chave!, valor: x.valor!, em: new Date(x.atualizado_em!).getTime() }));
}

export async function gravarNuvem(uid: string, itens: ItemNuvem[]) {
  await garantirSchema();
  let gravados = 0;
  for (const it of itens.slice(0, 10)) {
    if (!chaveNuvemOk(it.chave) || typeof it.valor !== 'string' || it.valor.length > MAX_VALOR) continue;
    try { JSON.parse(it.valor); } catch { continue; }
    const em = Number.isFinite(it.em) ? Math.min(it.em, Date.now()) : Date.now();
    const r = await sql(
      `INSERT INTO tfc_nuvem (usuario_id, chave, valor, atualizado_em) VALUES ($1, $2, $3, to_timestamp($4 / 1000.0))
       ON CONFLICT (usuario_id, chave) DO UPDATE SET valor = EXCLUDED.valor, atualizado_em = EXCLUDED.atualizado_em
       WHERE tfc_nuvem.atualizado_em <= EXCLUDED.atualizado_em RETURNING 1`,
      [uid, it.chave, it.valor, em]);
    gravados += r.length;
  }
  // Guarda só os jogos mais recentes do Quem é o Tigre
  await sql(`DELETE FROM tfc_nuvem WHERE usuario_id = $1 AND chave ~ '^tfc27:quem-e:[0-9]+$'
             AND chave NOT IN (SELECT chave FROM tfc_nuvem WHERE usuario_id = $1 AND chave ~ '^tfc27:quem-e:[0-9]+$' ORDER BY atualizado_em DESC LIMIT 3)`, [uid]);
  return { ok: true, gravados };
}
