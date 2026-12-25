// Ronda do setor Instagram (a cada 10 min pelos agendadores da Vercel e do GitHub). Sem IG_ACCESS_TOKEN, não faz nada.
import { NextResponse } from 'next/server';
import { rodarInstagram, igConfigurado } from '@/lib/social/instagram';
import { registrar, aCada } from '@/lib/tigre-fc/automacao';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function GET() {
  if (!igConfigurado()) return NextResponse.json({ ok: true, configurado: false });
  try {
    if (!(await aCada('instagram', 240))) return NextResponse.json({ ok: true, configurado: true });
    const r = await rodarInstagram();
    if (r) await registrar(r).catch(() => null);
    return NextResponse.json({ ok: true, configurado: true });
  } catch (e) {
    await registrar(String((e as Error).message).slice(0, 180)).catch(() => null);
    return NextResponse.json({ ok: false }, { status: 500 }); // rota aberta: o detalhe do erro fica só no painel
  }
}
