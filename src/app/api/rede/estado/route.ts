// Estado da rede para o workflow "Saúde da Rede": pausas, última ronda da Duda, volume e custo por agente.
import { NextRequest } from 'next/server';
import { barrar, responder, erro } from '@/lib/rede/acesso';
import { resumoDaRede } from '@/lib/rede/barramento';
import { pausasAtivas } from '@/lib/rede/pausa';
import { kv, kvDisponivel } from '@/lib/kv';

export const dynamic = 'force-dynamic';
export const maxDuration = 20;

export async function GET(req: NextRequest) {
  const nao = await barrar(req);
  if (nao) return nao;
  try {
    const [resumo, pausas, bruto] = await Promise.all([resumoDaRede(), pausasAtivas(), kvDisponivel ? kv(['GET', 'tfc:duda:ultimo']) : null]);
    let dudaEm: string | null = null;
    try { dudaEm = typeof bruto === 'string' ? (JSON.parse(bruto) as { t?: string }).t ?? null : null; } catch { /* sem data */ }
    const dudaAtrasoMin = dudaEm ? Math.round((Date.now() - Date.parse(dudaEm)) / 60_000) : null;
    return responder({ ok: true, agora: new Date().toISOString(), redis: kvDisponivel, pausas, dudaEm, dudaAtrasoMin, ...resumo });
  } catch (e) { return erro(e); }
}
