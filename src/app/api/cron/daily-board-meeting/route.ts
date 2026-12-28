// Cron da Vercel, 9h de Brasília: reunião diária dos líderes. Exige CRON_SECRET (falha fechada). Uma por dia.
import { NextRequest, NextResponse } from 'next/server';
import { cronConfere } from '@/lib/seguranca';
import { reuniaoDiaria } from '@/lib/board-meeting';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  if (!cronConfere(req)) {
    console.warn(`[board] chamada recusada · CRON_SECRET ${process.env.CRON_SECRET ? 'não confere' : 'ausente'}`);
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  try {
    const r = await reuniaoDiaria();
    console.info(`[board] diária · ${r.ok ? r.reuniao.id : r.motivo}`);
    return NextResponse.json(r.ok ? { ok: true, id: r.reuniao.id } : r);
  } catch (e) { console.error('[board] diária', String((e as Error).message).slice(0, 200)); return NextResponse.json({ ok: false }, { status: 500 }); }
}
