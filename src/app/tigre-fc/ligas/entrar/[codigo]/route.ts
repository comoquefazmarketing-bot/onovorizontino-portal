// Link de convite: /tigre-fc/ligas/entrar/ABC123. Logado entra direto; deslogado passa pelo login e volta aqui.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, origemDe } from '@/lib/tigre-fc/sessao';
import { entrarNaLiga } from '@/lib/tigre-fc/rodada';
import { sql } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const cod = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  const base = origemDe(req);
  const s = lerSessao(req);
  if (!s) {
    const res = NextResponse.redirect(`${base}/tigre-fc/entrar?volta=${encodeURIComponent(`/tigre-fc/ligas/entrar/${cod}`)}`);
    // Quem criou a liga ganha o XP de convite se a pessoa for nova no jogo
    try {
      const [l] = await sql(`SELECT dono_id FROM tfc_ligas WHERE codigo = $1`, [cod]);
      if (l?.dono_id && !req.cookies.get('tfc_convite')) res.cookies.set('tfc_convite', l.dono_id, { path: '/', maxAge: 30 * 86400, sameSite: 'lax', secure: true, httpOnly: true });
    } catch { /* sem convite, segue */ }
    return res;
  }
  try {
    const r = await entrarNaLiga(s.uid, cod);
    if (r.ok) return NextResponse.redirect(`${base}/tigre-fc/ligas/${r.id}`);
  } catch { /* cai na lista */ }
  return NextResponse.redirect(`${base}/tigre-fc/ligas?erro=convite`);
}
