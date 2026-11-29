// Duelos 1×1. GET ?codigo= (público: placar e quem escalou, nunca a escalação) · GET ?partida= (meus duelos)
// POST { acao: 'criar' | 'aceitar' | 'cancelar' | 'revanche', ... }
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite } from '@/lib/seguranca';
import { buscarDuelo, meusDuelos, criarDuelo, aceitarDuelo, cancelarDuelo } from '@/lib/tigre-fc/duelos';

export const dynamic = 'force-dynamic';
const sem = { headers: { 'Cache-Control': 'private, no-store' } };

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const s = lerSessao(req);
  try {
    const codigo = q.get('codigo');
    if (codigo) {
      const duelo = await buscarDuelo(codigo);
      if (!duelo || duelo.status === 'cancelado') return NextResponse.json({ duelo: null }, { status: 404, ...sem });
      return NextResponse.json({ duelo, eu: s?.uid ?? null, logado: Boolean(s) }, sem);
    }
    if (!s) return NextResponse.json({ logado: false, duelos: [] }, sem);
    return NextResponse.json({ logado: true, eu: s.uid, duelos: await meusDuelos(s.uid, q.get('partida') ?? undefined) }, sem);
  } catch {
    return NextResponse.json({ duelo: null, duelos: [], erro: 'indisponivel' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre com o Google para duelar.' }, { status: 401 });
  if (!(await dentroDoLimite(`duelos:${s.uid}`, 40, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas tentativas. Espere um pouco.' }, { status: 429 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const codigo = String(b.codigo ?? '').slice(0, 12);
  try {
    switch (b.acao) {
      case 'criar':
        return NextResponse.json(await criarDuelo(s.uid, { partidaId: b.partidaId ? String(b.partidaId) : undefined, admin: ehAdmin(s.email) }));
      case 'revanche':
        return NextResponse.json(await criarDuelo(s.uid, { revancheDe: String(b.dueloId ?? ''), admin: ehAdmin(s.email) }));
      case 'aceitar':
        return NextResponse.json(await aceitarDuelo(s.uid, codigo));
      case 'cancelar':
        return NextResponse.json({ ok: await cancelarDuelo(s.uid, codigo) });
      default:
        return NextResponse.json({ ok: false }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ ok: false, motivo: 'Servidor indisponível. Tente de novo.' }, { status: 503 });
  }
}
