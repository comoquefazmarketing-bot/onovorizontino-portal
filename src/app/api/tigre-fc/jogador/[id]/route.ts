// Perfil público de um torcedor. GET: ficha (conta visita). POST { acao: 'seguir' | 'deixar' | 'moral' | 'desafiar', tipo? }.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite } from '@/lib/seguranca';
import { perfilPublico, registrarVisitaPerfil, seguir, mandarMoral, ehMoral, UUID } from '@/lib/tigre-fc/perfis';
import { criarDuelo } from '@/lib/tigre-fc/duelos';

export const dynamic = 'force-dynamic';
const sem = { headers: { 'Cache-Control': 'private, no-store' } };
const ROBO = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|headless|lighthouse/i;

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ erro: 'nao-encontrado' }, { status: 404, ...sem });
  const s = lerSessao(req);
  try {
    const p = await perfilPublico(id, s?.uid ?? null);
    if (!p) return NextResponse.json({ erro: 'nao-encontrado' }, { status: 404, ...sem });
    const ua = req.headers.get('user-agent') ?? '';
    if (ua && !ROBO.test(ua)) {
      const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
      await registrarVisitaPerfil(id, { uid: s?.uid, ip, ua }).catch(() => undefined);
    }
    return NextResponse.json(p, sem);
  } catch {
    return NextResponse.json({ erro: 'indisponivel' }, { status: 503, ...sem });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre com o Google para interagir.' }, { status: 401 });
  if (!(await dentroDoLimite(`perfil:${s.uid}`, 60, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas ações seguidas. Espere um pouco.' }, { status: 429 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    switch (b.acao) {
      case 'seguir': return NextResponse.json(await seguir(s.uid, id, true));
      case 'deixar': return NextResponse.json(await seguir(s.uid, id, false));
      case 'moral':
        if (!ehMoral(b.tipo)) return NextResponse.json({ ok: false, motivo: 'Reação inválida.' }, { status: 400 });
        return NextResponse.json(await mandarMoral(s.uid, id, b.tipo));
      case 'desafiar':
        if (!UUID.test(id)) return NextResponse.json({ ok: false, motivo: 'Torcedor inválido.' }, { status: 400 });
        return NextResponse.json(await criarDuelo(s.uid, { desafiado: id, admin: ehAdmin(s.email) }));
      default: return NextResponse.json({ ok: false }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ ok: false, motivo: 'Servidor indisponível. Tente de novo.' }, { status: 503 });
  }
}
