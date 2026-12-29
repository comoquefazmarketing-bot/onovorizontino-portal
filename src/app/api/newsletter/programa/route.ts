// Rodada da programação de e-mails (chamada a cada 10 min pelo agendador do GitHub). Idempotente e com trava.
import { NextResponse } from 'next/server';
import { rodarProgramaEmails } from '@/lib/newsletter-programa';
import { registrar, naFaixa } from '@/lib/tigre-fc/automacao';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET() {
  if (!(await naFaixa('newsletter'))) return NextResponse.json({ ok: true, feito: null, motivo: 'faixa' });
  try {
    const r = await rodarProgramaEmails();
    if (r) await registrar(r);
    console.info(`[newsletter] chamada · ${JSON.stringify(r).slice(0, 120)}`);
    return NextResponse.json({ ok: true, feito: r });
  } catch (e) {
    await registrar(`E-mails: ${(e as Error).message}`).catch(() => null);
    return NextResponse.json({ ok: false, motivo: (e as Error).message }, { status: 500 });
  }
}
