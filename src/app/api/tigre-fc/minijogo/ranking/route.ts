// Ranking semanal de um minijogo (?modo=). Público, com 60 s de cache na CDN. &eu=1: só a posição de quem está logado, sem cache.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { minhaSemana, topDaSemana } from '@/lib/tigre-fc/mini-ranking';
import { MODOS_MINI, type ModoMini } from '@/lib/tigre-fc/minijogo';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const modo = req.nextUrl.searchParams.get('modo') as ModoMini;
  if (!MODOS_MINI.includes(modo)) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    if (req.nextUrl.searchParams.get('eu')) {
      const s = lerSessao(req);
      return NextResponse.json({ ok: true, logado: Boolean(s), eu: s ? await minhaSemana(modo, s.uid) : null }, { headers: { 'Cache-Control': 'private, no-store' } });
    }
    return NextResponse.json({ ok: true, top: await topDaSemana(modo) }, { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } });
  } catch (e) {
    console.error('[minijogo/ranking]', String((e as Error)?.message ?? e).slice(0, 200));
    return NextResponse.json({ ok: false }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
