// Ranking da pré-temporada (XP). Público; nomes reduzidos a primeiro nome + inicial. Cache de 60 s na CDN.
import { NextResponse } from 'next/server';
import { rankingXp } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';

export async function GET() {
  const cache = { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } };
  try { return NextResponse.json({ ativo: true, ranking: await rankingXp(50) }, cache); }
  catch { return NextResponse.json({ ativo: false, ranking: [] }); }
}
