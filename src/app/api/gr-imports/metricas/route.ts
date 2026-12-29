// Números da GR Imports para o Escritório. GET ?days=7. Só admin. Lê só gr_imports_eventos.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { metricasGr } from '@/lib/gr-imports';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return NextResponse.json({ ok: false, motivo: 'Só o admin.' }, { status: 403 });
  const dias = Math.min(365, Math.max(1, Math.floor(Number(req.nextUrl.searchParams.get('days')) || 7)));
  try { return NextResponse.json({ ok: true, ...(await metricasGr(dias)) }, { headers: { 'Cache-Control': 'no-store' } }); }
  catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error)?.message ?? e).slice(0, 160) }, { status: 500 }); }
}
