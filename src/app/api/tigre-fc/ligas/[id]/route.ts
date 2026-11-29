// Uma liga: GET detalhes + ranking (membros). POST { acao: 'sair' | 'editar', nome?, escudo?, removerMembro? }.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { buscarLiga, rankingLiga, sairDaLiga, atualizarLiga } from '@/lib/tigre-fc/rodada';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = lerSessao(req);
  try {
    const liga = await buscarLiga(id);
    if (!liga) return NextResponse.json({ liga: null }, { status: 404 });
    const ranking = await rankingLiga(id);
    const souMembro = Boolean(s && ranking.some((r) => r.id === s.uid));
    // Código de convite só para membros (ou em ligas patrocinadas, que são abertas).
    return NextResponse.json({
      liga: { ...liga, codigo: souMembro || liga.tipo === 'patrocinada' ? liga.codigo : null },
      ranking, eu: s?.uid ?? null, souMembro, souDono: Boolean(s && liga.donoId === s.uid),
    });
  } catch {
    return NextResponse.json({ liga: null, erro: 'indisponivel' }, { status: 503 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false }, { status: 401 });
  let b: { acao?: string; nome?: string; escudo?: string; removerMembro?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    if (b.acao === 'sair') return NextResponse.json(await sairDaLiga(s.uid, id));
    if (b.acao === 'editar') {
      const nome = b.nome?.replace(/\s+/g, ' ').trim();
      if (nome !== undefined && (nome.length < 3 || nome.length > 30)) return NextResponse.json({ ok: false, motivo: 'Nome de 3 a 30 caracteres.' }, { status: 400 });
      const r = await atualizarLiga(s.uid, id, { nome, escudo: b.escudo, removerMembro: b.removerMembro });
      return NextResponse.json(r, { status: r.ok ? 200 : 403 });
    }
    return NextResponse.json({ ok: false }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
