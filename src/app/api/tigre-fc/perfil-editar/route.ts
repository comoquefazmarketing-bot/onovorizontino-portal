// Edita apelido e foto do torcedor logado.
// avatar: "google" | "pronto:<id>" | data URL (webp/jpeg/png, já reduzida a 256 px no navegador, até ~120 KB).
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite } from '@/lib/seguranca';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { atualizarPerfil, validarApelido, AVATARES_PRONTOS, CIDADES } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';
const MAX_BYTES = 120 * 1024;

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre de novo para editar o perfil.' }, { status: 401 });
  if (!(await dentroDoLimite(`perfil:${s.uid}`, 20, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas tentativas. Espere um pouco e tente de novo.' }, { status: 429 });
  let body: { apelido?: string; avatar?: string; cidade?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  const mud: Parameters<typeof atualizarPerfil>[1] = {};
  if (typeof body.apelido === 'string') {
    const v = validarApelido(body.apelido);
    if (!v.ok) return NextResponse.json({ ok: false, motivo: (v as { motivo: string }).motivo }, { status: 400 });
    mud.apelido = v.apelido;
  }
  if (typeof body.cidade === 'string') {
    if (body.cidade && !CIDADES.includes(body.cidade)) return NextResponse.json({ ok: false, motivo: 'Cidade inválida.' }, { status: 400 });
    mud.cidade = body.cidade;
  }
  if (typeof body.avatar === 'string') {
    if (body.avatar === 'google') mud.avatar = { tipo: 'google' };
    else if (body.avatar.startsWith('pronto:')) {
      const id = body.avatar.slice(7);
      if (!AVATARES_PRONTOS.includes(id)) return NextResponse.json({ ok: false }, { status: 400 });
      mud.avatar = { tipo: 'pronto', id };
    } else {
      const m = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(body.avatar);
      if (!m) return NextResponse.json({ ok: false, motivo: 'Formato de imagem não aceito.' }, { status: 400 });
      const bytes = Buffer.from(m[2], 'base64');
      const assinaturaOk = (m[1] === 'image/png' && bytes[0] === 0x89 && bytes[1] === 0x50)
        || (m[1] === 'image/jpeg' && bytes[0] === 0xff && bytes[1] === 0xd8)
        || (m[1] === 'image/webp' && bytes.subarray(8, 12).toString() === 'WEBP');
      if (!assinaturaOk) return NextResponse.json({ ok: false, motivo: 'Arquivo de imagem inválido.' }, { status: 400 });
      if (bytes.length > MAX_BYTES) return NextResponse.json({ ok: false, motivo: 'Imagem grande demais.' }, { status: 413 });
      mud.avatar = { tipo: 'foto', mime: m[1], dados: m[2] };
    }
  }
  if (!mud.apelido && !mud.avatar && mud.cidade === undefined) return NextResponse.json({ ok: false }, { status: 400 });

  try {
    const r = await atualizarPerfil(s.uid, mud);
    if (!r.ok) return NextResponse.json(r, { status: 409 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, motivo: 'Servidor indisponível. Tente de novo.' }, { status: 503 });
  }
}
