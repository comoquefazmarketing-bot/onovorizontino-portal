// Bate-Bola da Torcida. GET ?slug= lista; POST { acao: 'postar' | 'apagar' | 'denunciar' } com a sessão do Tigre FC.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite } from '@/lib/seguranca';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { listarComentarios, postarComentario, apagarComentario, denunciarComentario, slugValido } from '@/lib/tigre-fc/comentarios';

export const dynamic = 'force-dynamic';
const idOk = (v: unknown) => /^\d{1,18}$/.test(String(v ?? ''));

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug') ?? '';
  if (!slugValido(slug)) return NextResponse.json({ ok: false }, { status: 400 });
  const s = lerSessao(req);
  try {
    const comentarios = await listarComentarios(slug, s?.uid ?? null);
    return NextResponse.json({ ok: true, logado: Boolean(s), eu: s ? { nome: s.nome, avatar: s.avatar } : null, admin: ehAdmin(s?.email), comentarios });
  } catch {
    return NextResponse.json({ ok: false, logado: Boolean(s), comentarios: [], motivo: 'Comentários indisponíveis agora.' }, { status: 503 });
  }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre com o Google para comentar.' }, { status: 401 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    if (b.acao === 'postar') {
      const slug = String(b.slug ?? '');
      if (!slugValido(slug)) return NextResponse.json({ ok: false }, { status: 400 });
      const parent = b.parentId == null || b.parentId === '' ? null : String(b.parentId);
      if (parent && !idOk(parent)) return NextResponse.json({ ok: false }, { status: 400 });
      if (!(await dentroDoLimite(`coment:${s.uid}`, 8, 600)) || !(await dentroDoLimite(`coment-dia:${s.uid}`, 60, 86400)))
        return NextResponse.json({ ok: false, motivo: 'Calma, torcedor! Espere um pouco antes de comentar de novo.' }, { status: 429 });
      const r = await postarComentario(s.uid, slug, String(b.texto ?? ''), parent);
      return NextResponse.json(r, { status: r.ok ? 200 : 422 });
    }
    if (b.acao === 'apagar' && idOk(b.id)) return NextResponse.json(await apagarComentario(s.uid, String(b.id), ehAdmin(s.email)));
    if (b.acao === 'denunciar' && idOk(b.id)) {
      if (!(await dentroDoLimite(`coment-den:${s.uid}`, 15, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas denúncias seguidas.' }, { status: 429 });
      return NextResponse.json(await denunciarComentario(s.uid, String(b.id)));
    }
    return NextResponse.json({ ok: false }, { status: 400 });
  } catch {
    return NextResponse.json({ ok: false, motivo: 'Não foi possível agora. Tente de novo em instantes.' }, { status: 503 });
  }
}
