// Cron da Vercel, 5h e 8h de Brasília: autoavaliação dos agentes. A segunda chamada só completa quem ficou sem análise. Exige CRON_SECRET (falha fechada).
import { NextRequest, NextResponse } from 'next/server';
import { cronConfere } from '@/lib/seguranca';
import { avaliarEquipe } from '@/lib/agents/cerebro';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  if (!cronConfere(req)) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const r = await avaliarEquipe();
    console.info(`[cerebro] ${r.dia} · ${r.medidos} medidos, ${r.analisados} analisados, ${r.iniciativas} iniciativas${r.faltaram.length ? ` · sem análise: ${r.faltaram.join(', ')}` : ''}`);
    return NextResponse.json({ ok: true, ...r });
  } catch (e) { console.error('[cerebro]', String((e as Error).message).slice(0, 200)); return NextResponse.json({ ok: false }, { status: 500 }); }
}
