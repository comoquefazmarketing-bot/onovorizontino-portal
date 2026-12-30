// Cron da Vercel: a Duda cuida do quadro de pedidos do Felipe (responde, entrega, executa ou pergunta). Exige CRON_SECRET (falha fechada).
import { NextRequest, NextResponse } from 'next/server';
import { cronConfere } from '@/lib/seguranca';
import { naFaixa } from '@/lib/tigre-fc/automacao';
import { cuidarDoQuadro } from '@/lib/quadro';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  if (!cronConfere(req)) return NextResponse.json({ ok: false }, { status: 401 });
  if (!(await naFaixa('quadro'))) return NextResponse.json({ ok: true, motivo: 'faixa' });
  try { const r = await cuidarDoQuadro(); console.info(`[quadro] ${r.feito}`); return NextResponse.json({ ok: true, ...r }); }
  catch (e) { console.error('[quadro]', String((e as Error).message).slice(0, 200)); return NextResponse.json({ ok: false }, { status: 500 }); }
}
