// Ranking da pré-temporada (XP), com todos os torcedores. Público; nomes reduzidos a primeiro nome + inicial. Cache de 60 s na CDN.
// ?eu=1: só a posição do torcedor logado (sem cache).
import { NextRequest, NextResponse } from 'next/server';
import { rankingXp, minhaPosicaoXp } from '@/lib/tigre-fc/jogador';
import { lerSessao } from '@/lib/tigre-fc/sessao';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get('eu')) {
    const s = lerSessao(req);
    const sem = { headers: { 'Cache-Control': 'private, no-store' } };
    if (!s) return NextResponse.json({ logado: false }, sem);
    try { return NextResponse.json({ logado: true, eu: await minhaPosicaoXp(s.uid) }, sem); }
    catch { return NextResponse.json({ logado: true, eu: null }, sem); }
  }
  const cache = { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } };
  try { return NextResponse.json({ ativo: true, ranking: await rankingXp(5000) }, cache); }
  catch { return NextResponse.json({ ativo: false, ranking: [] }); }
}
