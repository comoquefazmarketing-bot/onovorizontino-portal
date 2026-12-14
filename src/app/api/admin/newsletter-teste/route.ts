// Teste do e-mail "Bom dia, Tigre": manda o resumo do dia para o próprio admin logado (GET, só admin do Tigre FC).
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { enviarNewsletter } from '@/lib/bom-dia';
import { dentroDoLimite } from '@/lib/seguranca';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s?.email || !ehAdmin(s.email)) return NextResponse.json({ ok: false, motivo: 'Só para admin logado no Tigre FC.' }, { status: 403 });
  if (!(await dentroDoLimite(`newsletter-teste:${s.uid}`, 5, 3600))) return NextResponse.json({ ok: false, motivo: 'Limite de testes por hora.' }, { status: 429 });
  if (!process.env.RESEND_API_KEY || !process.env.NEWSLETTER_REMETENTE) return NextResponse.json({ ok: false, motivo: 'RESEND_API_KEY ou NEWSLETTER_REMETENTE não configurados.' });
  try {
    const n = await enviarNewsletter(s.email);
    return NextResponse.json({ ok: n === 1, enviadoPara: s.email });
  } catch (e) {
    return NextResponse.json({ ok: false, motivo: (e as Error).message });
  }
}
