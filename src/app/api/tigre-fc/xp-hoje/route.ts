// XP do dia: o que o torcedor logado ainda pode pegar hoje (para o card do perfil e o aviso diário).
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { xpDoDia } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ logado: false });
  try { return NextResponse.json({ logado: true, ...(await xpDoDia(s.uid)) }, { headers: { 'Cache-Control': 'private, no-store' } }); }
  catch { return NextResponse.json({ logado: true, erro: 'indisponivel' }, { status: 503 }); }
}
