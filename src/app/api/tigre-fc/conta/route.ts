// LGPD: o torcedor exclui a própria conta. Exige confirmação digitada ("EXCLUIR").
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, COOKIE_SESSAO } from '@/lib/tigre-fc/sessao';
import { excluirConta } from '@/lib/tigre-fc/jogador';
import { dentroDoLimite } from '@/lib/seguranca';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false }, { status: 401 });
  if (!(await dentroDoLimite(`conta:${s.uid}`, 5, 3600))) return NextResponse.json({ ok: false }, { status: 429 });
  let b: { confirmar?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  if (b.confirmar !== 'EXCLUIR') return NextResponse.json({ ok: false, motivo: 'Digite EXCLUIR para confirmar.' }, { status: 400 });
  try {
    await excluirConta(s.uid);
    const res = NextResponse.json({ ok: true });
    res.cookies.delete(COOKIE_SESSAO);
    return res;
  } catch {
    return NextResponse.json({ ok: false, motivo: 'Não foi possível agora. Tente de novo.' }, { status: 503 });
  }
}
