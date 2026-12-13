// Busca de torcedores pelo apelido ou primeiro nome. Devolve só o nome público.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { buscarTorcedores } from '@/lib/tigre-fc/perfis';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') ?? '';
  if (q.trim().length < 2) return NextResponse.json({ lista: [] });
  if (!(await dentroDoLimite(`busca-torcedor:${idCliente(req)}`, 60, 300))) return NextResponse.json({ lista: [], erro: 'limite' }, { status: 429 });
  try { return NextResponse.json({ lista: await buscarTorcedores(q) }, { headers: { 'Cache-Control': 'private, no-store' } }); }
  catch { return NextResponse.json({ lista: [], erro: 'indisponivel' }, { status: 503 }); }
}
