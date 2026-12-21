// Rodada da postagem automática no X (chamada a cada 10 min pelo agendador do GitHub).
// Sem as chaves na Vercel, não faz nada. Idempotente e com trava.
import { NextResponse } from 'next/server';
import { rodarX, bomDiaX, xConfigurado } from '@/lib/social/x';
import { registrar } from '@/lib/tigre-fc/automacao';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET() {
  try {
    const r = await rodarX();
    if (r) await registrar(r).catch(() => null);
    await bomDiaX().catch((e) => registrar(`X bom dia: ${(e as Error).message}`).catch(() => null));
    return NextResponse.json({ ok: true, configurado: xConfigurado(), feito: r });
  } catch (e) {
    await registrar(`X: ${(e as Error).message}`).catch(() => null);
    return NextResponse.json({ ok: false, motivo: (e as Error).message }, { status: 500 });
  }
}
