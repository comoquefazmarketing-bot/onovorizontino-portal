// Missão "Torcedor conectado": celular para SMS/WhatsApp (aceite por canal) e Bom dia, Tigre no e-mail.
// GET: estado do torcedor logado (número sempre mascarado). POST: cadastra ou troca. DELETE: sai dos avisos no celular.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { estadoDoTorcedor, cadastrarDoTorcedor, sairDoCelular, XP_MISSAO, type Pedido } from '@/lib/contatos';

export const dynamic = 'force-dynamic';
const SEM_CACHE = { headers: { 'Cache-Control': 'private, no-store' } };

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ logado: false, xp: XP_MISSAO }, SEM_CACHE);
  try { return NextResponse.json({ logado: true, xp: XP_MISSAO, ...(await estadoDoTorcedor(s.uid, s.email)) }, SEM_CACHE); }
  catch { return NextResponse.json({ logado: true, erro: 'indisponivel' }, { status: 503 }); }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre com o Google primeiro.' }, { status: 401 });
  if (!(await dentroDoLimite(`contato:${s.uid}`, 8, 3600)) || !(await dentroDoLimite(`contato-ip:${idCliente(req)}`, 20, 3600))) {
    return NextResponse.json({ ok: false, motivo: 'Muitas tentativas. Tente de novo daqui a pouco.' }, { status: 429 });
  }
  let b: Pedido;
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    const r = await cadastrarDoTorcedor(s.uid, s.email, b);
    return NextResponse.json(r, { status: r.ok ? 200 : 400, ...SEM_CACHE });
  } catch { return NextResponse.json({ ok: false, motivo: 'Não deu agora. Tente de novo.' }, { status: 503 }); }
}

export async function DELETE(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false }, { status: 401 });
  try { await sairDoCelular(s.uid); return NextResponse.json({ ok: true }, SEM_CACHE); }
  catch { return NextResponse.json({ ok: false, motivo: 'Não deu agora. Tente de novo.' }, { status: 503 }); }
}
