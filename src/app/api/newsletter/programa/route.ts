// Rodada da programação de e-mails (Bom dia e Boa noite, Tigre). Idempotente e com trava.
// Chamada pelo cron da Vercel e pelo n8n (07:30 e 19:00). Exige CRON_SECRET: "Authorization: Bearer <CRON_SECRET>" ou "x-cron-secret".
import { NextRequest, NextResponse } from 'next/server';
import { rodarProgramaEmails } from '@/lib/newsletter-programa';
import { registrar, naFaixa } from '@/lib/tigre-fc/automacao';
import { cronConfere } from '@/lib/seguranca';
import { emailConfigurado } from '@/lib/email';
import { pausado } from '@/lib/rede/pausa';
import { kv, kvDisponivel } from '@/lib/kv';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function autorizado(req: NextRequest) {
  const s = (process.env.CRON_SECRET ?? '').trim();
  return cronConfere(req) || (Boolean(s) && (req.headers.get('x-cron-secret') ?? '').trim() === s);
}

/** Por que a rodada não mandou nada (vai para o log). */
async function motivo(): Promise<string> {
  if (!emailConfigurado()) return 'sem RESEND_API_KEY ou NEWSLETTER_REMETENTE';
  if (kvDisponivel) { try { await kv(['PING']); } catch (e) { return `Redis sem resposta: ${String((e as Error).message).slice(0, 80)}`; } }
  if (await pausado('email')) return 'setor e-mail pausado no painel';
  return 'nada a enviar agora (fora do horário, já enviado ou Resend recusou)';
}

export async function GET(req: NextRequest) {
  if (!autorizado(req)) return NextResponse.json({ ok: false }, { status: 401 });
  // O cron da Vercel respeita a faixa; o n8n (2× por dia) entra direto.
  const daVercel = (req.headers.get('user-agent') ?? '').startsWith('vercel-cron');
  if (daVercel && !(await naFaixa('newsletter'))) return NextResponse.json({ ok: true, feito: null, motivo: 'faixa' });
  try {
    const r = await rodarProgramaEmails();
    if (r) await registrar(r);
    const m = r ? null : await motivo();
    console.info(`[newsletter] chamada · ${JSON.stringify(r).slice(0, 120)}${m ? ` · ${m}` : ''}`);
    return NextResponse.json({ ok: true, feito: r, motivo: m });
  } catch (e) {
    await registrar(`E-mails: ${(e as Error).message}`).catch(() => null);
    return NextResponse.json({ ok: false, motivo: (e as Error).message }, { status: 500 });
  }
}

export const POST = GET;
