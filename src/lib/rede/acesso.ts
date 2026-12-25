// Porta de entrada das rotas /api/rede/*: só o n8n, com REDE_SECRET (mín. 16 caracteres). Sem a variável, tudo desligado.
import { NextRequest, NextResponse } from 'next/server';
import { segredoConfere, dentroDoLimite, idCliente } from '@/lib/seguranca';
import { dbDisponivel } from '@/lib/db';

export async function barrar(req: NextRequest): Promise<NextResponse | null> {
  if (!(await dentroDoLimite(`rede:${idCliente(req)}`, 120, 60))) return NextResponse.json({ ok: false, motivo: 'limite' }, { status: 429 });
  if (!segredoConfere(req, ['REDE_SECRET'])) return NextResponse.json({ ok: false }, { status: 404 });
  if (!dbDisponivel) return NextResponse.json({ ok: false, motivo: 'sem-banco' }, { status: 503 });
  return null;
}
export const responder = (corpo: Record<string, unknown>, status = 200) => NextResponse.json(corpo, { status, headers: { 'Cache-Control': 'private, no-store' } });
export function erro(e: unknown) {
  console.error('[rede]', String((e as Error).message).slice(0, 200));
  return responder({ ok: false, motivo: 'erro interno' }, 500);
}
