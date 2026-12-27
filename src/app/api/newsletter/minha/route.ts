// Bom dia, Tigre para quem está logado no Tigre FC: GET diz se o e-mail da conta está inscrito; POST { ativo } liga/desliga.
import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { garantirBomDia, inscreverNewsletter } from '@/lib/bom-dia';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { darXp } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s?.email) return NextResponse.json({ logado: Boolean(s), inscrito: false }, { headers: { 'Cache-Control': 'private, no-store' } });
  try {
    await garantirBomDia();
    const [l] = await sql(`SELECT ativo FROM tfc_newsletter WHERE email = $1`, [s.email.toLowerCase()]);
    return NextResponse.json({ logado: true, inscrito: l?.ativo === 't' || (l?.ativo as unknown) === true }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch { return NextResponse.json({ logado: true, inscrito: false }); }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s?.email) return NextResponse.json({ ok: false, motivo: 'Entre com o Google primeiro.' }, { status: 401 });
  if (!(await dentroDoLimite(`news-minha:${idCliente(req)}`, 20, 3600))) return NextResponse.json({ ok: false }, { status: 429 });
  let b: { ativo?: boolean };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    if (b.ativo) {
      await inscreverNewsletter(s.email, 'tigre-fc');
      // Missão "Torcedor conectado": 100 XP uma vez só por conta (sair depois não tira o XP).
      const { ganho } = await darXp(s.uid, 'bomdia_email', 'v1').catch(() => ({ ganho: 0 }));
      return NextResponse.json({ ok: true, inscrito: true, ganho });
    }
    else { await garantirBomDia(); await sql(`UPDATE tfc_newsletter SET ativo = false WHERE email = $1`, [s.email.toLowerCase()]); }
    return NextResponse.json({ ok: true, inscrito: Boolean(b.ativo) });
  } catch { return NextResponse.json({ ok: false, motivo: 'Não deu agora. Tente de novo.' }, { status: 503 }); }
}
