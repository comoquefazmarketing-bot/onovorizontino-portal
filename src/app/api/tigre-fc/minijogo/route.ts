// Medição dos minijogos. POST (sendBeacon do jogo, sem dado pessoal). GET: resumo de 7 dias, só admin.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { ehRobo } from '@/lib/patrocinio';
import { ehAdmin, lerSessao } from '@/lib/tigre-fc/sessao';
import { gravarSessaoMini, lerSessaoMini, resumoMini } from '@/lib/tigre-fc/minijogo';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let b: Record<string, unknown>;
  try { b = JSON.parse((await req.text()).slice(0, 600)) ?? {}; } catch { return new NextResponse(null, { status: 400 }); }
  const s = lerSessaoMini(b);
  if (!s) return new NextResponse(null, { status: 400 });
  if (ehRobo(req)) return new NextResponse(null, { status: 204 });
  try {
    if (!(await dentroDoLimite(`minijogo:${idCliente(req)}`, 120, 600))) return new NextResponse(null, { status: 429 });
    await gravarSessaoMini(s);
  } catch (e) { console.error('[minijogo]', String((e as Error)?.message ?? e).slice(0, 200)); /* medição nunca atrapalha o jogo */ }
  return new NextResponse(null, { status: 204 });
}

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return NextResponse.json({ ok: false }, { status: 403 });
  try { return NextResponse.json({ ok: true, modos: await resumoMini() }, { headers: { 'Cache-Control': 'private, no-store' } }); }
  catch (e) { console.error('[minijogo]', String((e as Error)?.message ?? e).slice(0, 200)); return NextResponse.json({ ok: false }, { status: 500 }); }
}
