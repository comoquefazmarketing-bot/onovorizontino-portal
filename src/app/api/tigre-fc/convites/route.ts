// Convite 2.0: quantos amigos entraram pelo link do torcedor logado, quantos já jogam e o selo.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { meusConvites } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ logado: false });
  try { return NextResponse.json({ logado: true, ...(await meusConvites(s.uid)) }, { headers: { 'Cache-Control': 'private, no-store' } }); }
  catch { return NextResponse.json({ logado: true, erro: 'indisponivel' }, { status: 503 }); }
}
