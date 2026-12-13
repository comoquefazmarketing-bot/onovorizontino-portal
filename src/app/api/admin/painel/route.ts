// Painel ao vivo do admin: jogadores, atividade, visitas próprias do portal e patrocínio. Só TIGRE_FC_ADMINS.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { painel } from '@/lib/metricas';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return NextResponse.json({ ok: false, motivo: 'Só o admin.' }, { status: 403 });
  try {
    return NextResponse.json({ ok: true, ...(await painel()) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ ok: false, motivo: String((e as Error)?.message ?? e).slice(0, 160) }, { status: 500 });
  }
}
