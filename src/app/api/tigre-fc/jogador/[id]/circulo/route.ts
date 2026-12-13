// Quem o torcedor segue (ordenado por XP, vira ranking de rivais) ou quem o segue. ?tipo=seguindo|seguidores
import { NextRequest, NextResponse } from 'next/server';
import { circulo } from '@/lib/tigre-fc/perfis';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tipo = req.nextUrl.searchParams.get('tipo') === 'seguidores' ? 'seguidores' : 'seguindo';
  try { return NextResponse.json({ lista: await circulo(id, tipo) }, { headers: { 'Cache-Control': 'private, no-store' } }); }
  catch { return NextResponse.json({ lista: [], erro: 'indisponivel' }, { status: 503 }); }
}
