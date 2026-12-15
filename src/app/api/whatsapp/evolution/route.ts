// Webhook da Evolution API: recebe as mensagens do WhatsApp e passa adiante só as do grupo de imprensa do clube.
// Protegido por EVOLUTION_WEBHOOK_SECRET (no endereço: ?s=...). Sem a variável, a rota fica desligada (falha fechada).
import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { receberMensagem } from '@/lib/tigre-fc/comunicados';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const SEGREDO = process.env.EVOLUTION_WEBHOOK_SECRET ?? '';

function autorizado(req: NextRequest) {
  if (SEGREDO.length < 16) return false;
  const s = req.nextUrl.searchParams.get('s') ?? req.headers.get('x-webhook-secret') ?? '';
  const a = Buffer.from(s), b = Buffer.from(SEGREDO);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  if (!autorizado(req)) return NextResponse.json({ ok: false }, { status: 404 });
  let corpo: { event?: string; data?: unknown } = {};
  try { corpo = await req.json(); } catch { return NextResponse.json({ ok: true, feito: 'corpo inválido' }); }
  const evento = String(corpo.event ?? '').toLowerCase().replace(/_/g, '.');
  if (evento !== 'messages.upsert') return NextResponse.json({ ok: true, feito: 'evento ignorado' });
  const lista = Array.isArray(corpo.data) ? corpo.data : (corpo.data as { messages?: unknown[] })?.messages ?? [corpo.data];
  const feito: string[] = [];
  for (const m of lista.slice(0, 10)) {
    try { feito.push(await receberMensagem(m as Parameters<typeof receberMensagem>[0])); }
    catch (e) { console.error('[imprensa]', (e as Error).message); feito.push('erro'); }
  }
  const registradas = feito.filter((f) => f.startsWith('registrada'));
  if (registradas.length) console.info(`[imprensa] ${registradas.join(' | ')}`);
  return NextResponse.json({ ok: true, feito });
}
