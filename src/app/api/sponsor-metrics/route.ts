// Números da campanha para o Escritório. GET ?sponsor=bonani&days=7. Só e-mails de TIGRE_FC_ADMINS.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { PATROCINADORES, metricas } from '@/lib/sponsor';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return NextResponse.json({ ok: false, motivo: 'Só o admin.' }, { status: 403 });
  const q = req.nextUrl.searchParams, sponsor = q.get('sponsor') ?? 'bonani';
  if (!PATROCINADORES.includes(sponsor)) return NextResponse.json({ ok: false, motivo: 'Patrocinador desconhecido.' }, { status: 404 });
  const dias = Math.min(365, Math.max(1, Math.floor(Number(q.get('days')) || 7)));
  try { return NextResponse.json({ ok: true, ...(await metricas(sponsor, dias)) }, { headers: { 'Cache-Control': 'no-store' } }); }
  catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error)?.message ?? e).slice(0, 160) }, { status: 500 }); }
}
