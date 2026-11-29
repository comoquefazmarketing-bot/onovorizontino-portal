// Foto do jogador do desafio (sem revelar o nome no endereço). ?d=<número do desafio>, só o de hoje ou anteriores.
import { NextRequest, NextResponse } from 'next/server';
import { origemDe } from '@/lib/tigre-fc/sessao';
import { numeroDoDia, jogadorDoDesafio } from '@/lib/tigre-fc/quem-e';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const hoje = numeroDoDia();
  const d = Math.trunc(Number(req.nextUrl.searchParams.get('d')) || hoje);
  if (d < 1 || d > hoje) return new NextResponse(null, { status: 404 });
  const a = jogadorDoDesafio(d);
  const src = a.foto ?? '/tigre-fc/card-vazio.webp';
  try {
    const r = await fetch(`${origemDe(req)}${src}`, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(String(r.status));
    return new NextResponse(await r.arrayBuffer(), {
      headers: { 'Content-Type': r.headers.get('content-type') ?? 'image/webp', 'Cache-Control': 'public, max-age=86400, s-maxage=86400' },
    });
  } catch {
    return NextResponse.redirect(new URL('/tigre-fc/card-vazio.webp', req.url));
  }
}
