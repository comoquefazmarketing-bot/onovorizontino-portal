// Reconstrói o ranking de XP do Redis a partir do Postgres. Só admin (sessão com e-mail em TIGRE_FC_ADMINS).
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { reconstruirRanking } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return NextResponse.json({ ok: false }, { status: 403 });
  try { return NextResponse.json({ ok: true, jogadores: await reconstruirRanking() }); }
  catch (e) { return NextResponse.json({ ok: false, erro: String((e as Error).message).slice(0, 120) }, { status: 500 }); }
}
