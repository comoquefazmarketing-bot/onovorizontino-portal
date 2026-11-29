// Moderação pela torcida: denunciar foto/apelido ofensivo. Com 3 denúncias de torcedores diferentes
// (nível 2+), a foto volta para o avatar padrão e o apelido é removido — automaticamente.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite } from '@/lib/seguranca';
import { denunciarPerfil } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre para denunciar.' }, { status: 401 });
  if (!(await dentroDoLimite(`denuncia:${s.uid}`, 10, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas denúncias seguidas.' }, { status: 429 });
  let b: { id?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const id = String(b.id ?? '');
  if (!/^[0-9a-f-]{36}$/.test(id) || id === s.uid) return NextResponse.json({ ok: false }, { status: 400 });
  try { return NextResponse.json(await denunciarPerfil(s.uid, id)); }
  catch { return NextResponse.json({ ok: false, motivo: 'Não foi possível agora.' }, { status: 503 }); }
}
