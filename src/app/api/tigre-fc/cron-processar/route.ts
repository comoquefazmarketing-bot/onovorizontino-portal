// Cron diário da Vercel: marca como travadas as partidas que já começaram.
// (A trava de verdade é a checagem de horário no salvamento; isto só deixa o status em dia.)
import { NextRequest, NextResponse } from 'next/server';
import { travarPartidasIniciadas } from '@/lib/tigre-fc/rodada';
import { dbDisponivel } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const segredo = process.env.CRON_SECRET;
  if (segredo && req.headers.get('authorization') !== `Bearer ${segredo}`) return NextResponse.json({ ok: false }, { status: 401 });
  if (!dbDisponivel) return NextResponse.json({ ok: true, travadas: 0 });
  try { return NextResponse.json({ ok: true, travadas: await travarPartidasIniciadas() }); }
  catch { return NextResponse.json({ ok: false }, { status: 500 }); }
}
