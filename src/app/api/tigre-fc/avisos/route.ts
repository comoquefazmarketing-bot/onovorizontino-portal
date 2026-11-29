// Avisos do torcedor (ultrapassagens, rodada fechada). GET lista; POST marca todos como lidos.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { listarAvisos, marcarLidos, contarNaoLidos, ultimoAviso } from '@/lib/tigre-fc/social';
import { dentroDoLimite } from '@/lib/seguranca';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ logado: false, avisos: [] }, { status: 401 });
  try {
    // ?contar=1: só o número de não lidos (o sino do menu chama isso em toda página)
    // ?ultimo=1: o que a notificação do celular mostra (chamado pelo service worker)
    if (req.nextUrl.searchParams.get('ultimo')) return NextResponse.json({ logado: true, aviso: await ultimoAviso(s.uid) }, { headers: { 'Cache-Control': 'private, no-store' } });
    if (req.nextUrl.searchParams.get('contar')) return NextResponse.json({ logado: true, naoLidos: await contarNaoLidos(s.uid) });
    return NextResponse.json({ logado: true, avisos: await listarAvisos(s.uid) });
  } catch {
    return NextResponse.json({ logado: true, avisos: [], erro: 'indisponivel' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false }, { status: 401 });
  if (!(await dentroDoLimite(`avisos:${s.uid}`, 60, 3600))) return NextResponse.json({ ok: false }, { status: 429 });
  try {
    await marcarLidos(s.uid);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
