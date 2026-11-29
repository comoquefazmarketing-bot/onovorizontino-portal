// Serve a foto de perfil enviada pelo torcedor (guardada no Postgres). URL leva ?v= para cache longo.
import { NextResponse } from 'next/server';
import { lerAvatar } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new NextResponse(null, { status: 404 });
  try {
    const a = await lerAvatar(id);
    if (!a) return NextResponse.redirect(new URL('/tigre-fc/avatares/garra-ouro.webp', _req.url));
    return new NextResponse(new Uint8Array(a.dados), {
      headers: { 'Content-Type': a.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch { return new NextResponse(null, { status: 503 }); }
}
