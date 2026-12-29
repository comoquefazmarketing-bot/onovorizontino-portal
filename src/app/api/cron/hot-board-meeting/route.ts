// Cron da Vercel a cada 10 min: matéria nova ou alerta quente do Radar convoca a reunião extraordinária (máx. 1 a cada 4 h).
// Entre 9h e 12h também recupera a diária, se a das 9h falhou. Exige CRON_SECRET (falha fechada).
import { NextRequest, NextResponse } from 'next/server';
import { cronConfere } from '@/lib/seguranca';
import { reuniaoDiaria, reuniaoQuente } from '@/lib/board-meeting';
import { naFaixa } from '@/lib/tigre-fc/automacao';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  if (!cronConfere(req)) {
    console.warn(`[board] chamada recusada · CRON_SECRET ${process.env.CRON_SECRET ? 'não confere' : 'ausente'}`);
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (!(await naFaixa('board'))) return NextResponse.json({ ok: true, motivo: 'faixa' });
  try {
    const h = Number(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', hour: '2-digit', hourCycle: 'h23' }));
    const diaria = h >= 9 && h < 12 ? await reuniaoDiaria() : null;
    const r = diaria?.ok ? diaria : await reuniaoQuente();
    console.info(`[board] quente · ${r.ok ? r.reuniao.id : r.motivo}`);
    return NextResponse.json(r.ok ? { ok: true, id: r.reuniao.id } : r);
  } catch (e) { console.error('[board] quente', String((e as Error).message).slice(0, 200)); return NextResponse.json({ ok: false }, { status: 500 }); }
}
