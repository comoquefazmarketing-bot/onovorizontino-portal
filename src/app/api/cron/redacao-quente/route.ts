// Cron da Vercel, a cada 15 min: notícia muito quente confirmada por grandes portais. Exige CRON_SECRET (falha fechada).
// Em "ensaio" só escreve e mostra ao Felipe; publica sozinha apenas quando ele liga no painel do Radar.
import { NextRequest, NextResponse } from 'next/server';
import { cronConfere } from '@/lib/seguranca';
import { naFaixa } from '@/lib/tigre-fc/automacao';
import { rodarQuente } from '@/lib/redacao-quente';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  if (!cronConfere(req)) return NextResponse.json({ ok: false }, { status: 401 });
  if (!(await naFaixa('quente'))) return NextResponse.json({ ok: true, motivo: 'faixa' });
  try {
    const r = await rodarQuente();
    console.info(`[quente] ${r.feito.slice(0, 220)}`);
    return NextResponse.json({ ok: true, ...r });
  } catch (e) { console.error('[quente]', String((e as Error).message).slice(0, 200)); return NextResponse.json({ ok: false }, { status: 500 }); }
}
