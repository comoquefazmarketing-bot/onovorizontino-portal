// Radar da Redação (só admin). Só apurações dos últimos 7 dias.
// GET ?filtro=novos|furos|publicadas|todos · POST { acao: 'varrer' | 'todos-vistos' | 'visto' | 'descartar' | 'reabrir' | 'rascunho', id }
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { limparRadar, listarRadar, marcarRadar, marcarTodosVistos, rascunhoRadar, resumoRadar, varrerRadar } from '@/lib/tigre-fc/radar';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const negado = () => NextResponse.json({ ok: false }, { status: 403 });
const idOk = (v: unknown) => /^[0-9a-f]{20}$/.test(String(v ?? ''));

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negado();
  const f = req.nextUrl.searchParams.get('filtro');
  const filtro = f === 'furos' || f === 'todos' || f === 'publicadas' ? f : 'novos';
  try {
    const [itens, resumo] = await Promise.all([listarRadar(filtro), resumoRadar()]);
    return NextResponse.json({ ok: true, itens, resumo }, { headers: { 'Cache-Control': 'private, no-store' } });
  }
  catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negado();
  const c = (await req.json().catch(() => ({}))) as { acao?: string; id?: string };
  try {
    if (c.acao === 'varrer') { await limparRadar(); const r = await varrerRadar(); return NextResponse.json({ ok: true, lidos: r.lidos, novos: r.novos.length, falhas: r.falhas }); }
    if (c.acao === 'todos-vistos') return NextResponse.json({ ok: true, n: await marcarTodosVistos() });
    if (!idOk(c.id)) return NextResponse.json({ ok: false }, { status: 400 });
    if (c.acao === 'visto') { await marcarRadar(c.id!, 'visto'); return NextResponse.json({ ok: true }); }
    if (c.acao === 'descartar') { await marcarRadar(c.id!, 'descartado'); return NextResponse.json({ ok: true }); }
    if (c.acao === 'reabrir') { await marcarRadar(c.id!, 'novo'); return NextResponse.json({ ok: true }); }
    if (c.acao === 'rascunho') return NextResponse.json(await rascunhoRadar(c.id!));
    return NextResponse.json({ ok: false }, { status: 400 });
  } catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }, { status: 500 }); }
}
