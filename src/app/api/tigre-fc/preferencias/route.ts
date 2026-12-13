// Temas de aviso no celular que o torcedor desligou. GET / POST { desligados: string[] }.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { TEMAS_AVISO, temasDesligados, salvarTemasDesligados } from '@/lib/bom-dia';

const sem = { headers: { 'Cache-Control': 'private, no-store' } };
export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ logado: false }, sem);
  try { return NextResponse.json({ logado: true, temas: TEMAS_AVISO, desligados: await temasDesligados(s.uid) }, sem); }
  catch { return NextResponse.json({ erro: 'indisponivel' }, { status: 503 }); }
}
export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false }, { status: 401 });
  let b: { desligados?: unknown };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const lista = Array.isArray(b.desligados) ? b.desligados.map(String).slice(0, 10) : [];
  try { return NextResponse.json({ ok: true, desligados: await salvarTemasDesligados(s.uid, lista) }, sem); }
  catch { return NextResponse.json({ ok: false }, { status: 503 }); }
}
