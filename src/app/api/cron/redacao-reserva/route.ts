// Redação Reserva (src/lib/redacao-reserva.ts): entra quando os redatores (rotinas do Claude) param. Exige CRON_SECRET (falha fechada).
// Chamada pelo cron da Vercel a cada 15 min e, como segundo agendador, pelo GitHub a cada 10 min; a faixa no Redis faz só uma rodar.
// ?ensaio=1: diz o que faria, sem publicar (em produção também exige o CRON_SECRET).
import { NextRequest, NextResponse } from 'next/server';
import { cronConfere } from '@/lib/seguranca';
import { naFaixa } from '@/lib/tigre-fc/automacao';
import { rodarReserva } from '@/lib/redacao-reserva';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  const ensaio = req.nextUrl.searchParams.get('ensaio') === '1';
  // Ensaio na prévia fica aberto (a Vercel já exige login e o ensaio não publica nada); em produção, só com o segredo.
  if (!cronConfere(req) && !(ensaio && process.env.VERCEL_ENV === 'preview')) return NextResponse.json({ ok: false }, { status: 401 });
  if (!ensaio && !(await naFaixa('reserva'))) return NextResponse.json({ ok: true, motivo: 'faixa' });
  try {
    const r = await rodarReserva({ ensaio });
    console.info(`[reserva] ${r.feito.slice(0, 220)}`);
    return NextResponse.json({ ok: true, ...r }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (e) { console.error('[reserva]', String((e as Error).message).slice(0, 200)); return NextResponse.json({ ok: false }, { status: 500 }); }
}
