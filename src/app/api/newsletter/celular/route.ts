// Assinante do Bom dia, Tigre deixa o celular pelo link assinado do e-mail (não precisa de conta no Tigre FC).
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { cadastrarPeloEmail, type Pedido } from '@/lib/contatos';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!(await dentroDoLimite(`news-cel:${idCliente(req)}`, 10, 3600))) {
    return NextResponse.json({ ok: false, motivo: 'Muitas tentativas. Tente de novo daqui a pouco.' }, { status: 429 });
  }
  let b: Pedido & { e?: string; t?: string };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  try {
    const r = await cadastrarPeloEmail(String(b.e ?? ''), String(b.t ?? ''), b);
    const h = { headers: { 'Cache-Control': 'no-store' } };
    if ('motivo' in r) return NextResponse.json({ ok: false, motivo: r.motivo }, { status: 400, ...h });
    return NextResponse.json({ ok: true, ganho: r.ganho }, h);
  } catch { return NextResponse.json({ ok: false, motivo: 'Não deu agora. Tente de novo.' }, { status: 503 }); }
}
