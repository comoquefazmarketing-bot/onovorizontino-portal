// Primeiro envio do Bom dia, Tigre (admin): manda o e-mail do dia para os inscritos, uma cópia para o admin
// e o convite único para quem tem conta no Tigre FC e ainda não se inscreveu.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { enviarNewsletter, enviarConvites } from '@/lib/bom-dia';
import { dentroDoLimite } from '@/lib/seguranca';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s?.email || !ehAdmin(s.email)) return NextResponse.json({ ok: false, motivo: 'Só para admin logado no Tigre FC.' }, { status: 403 });
  if (!(await dentroDoLimite(`newsletter-convite:${s.uid}`, 2, 3600))) return NextResponse.json({ ok: false, motivo: 'Já rodou agora há pouco.' }, { status: 429 });
  if (!process.env.RESEND_API_KEY || !process.env.NEWSLETTER_REMETENTE) return NextResponse.json({ ok: false, motivo: 'RESEND_API_KEY ou NEWSLETTER_REMETENTE não configurados.' });
  try {
    const copiaAdmin = await enviarNewsletter(s.email).catch((e) => (e as Error).message);
    const inscritos = await enviarNewsletter();
    const convites = await enviarConvites();
    return NextResponse.json({ ok: true, copiaParaVoce: copiaAdmin === 1 ? s.email : copiaAdmin, newsletterParaInscritos: inscritos, convites });
  } catch (e) {
    return NextResponse.json({ ok: false, motivo: (e as Error).message });
  }
}
