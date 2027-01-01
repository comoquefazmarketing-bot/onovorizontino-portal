// Webhook do Resend: bounce, reclamação ou Suppression tiram o e-mail da lista do Bom dia, Tigre.
// Configure no Resend (Webhooks) apontando para /api/newsletter/resend-webhook e ponha o segredo em RESEND_WEBHOOK_SECRET.
import { NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { suprimirEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';
const EVENTOS = new Set(['email.bounced', 'email.complained', 'email.suppressed']);

function assinaturaOk(req: NextRequest, corpo: string) {
  const segredo = (process.env.RESEND_WEBHOOK_SECRET ?? '').trim();
  const id = req.headers.get('svix-id'), ts = req.headers.get('svix-timestamp'), sig = req.headers.get('svix-signature');
  if (!segredo || !id || !ts || !sig || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const esperado = createHmac('sha256', Buffer.from(segredo.replace(/^whsec_/, ''), 'base64')).update(`${id}.${ts}.${corpo}`).digest();
  return sig.split(' ').some((p) => { const b = Buffer.from(p.split(',')[1] ?? '', 'base64'); return b.length === esperado.length && timingSafeEqual(b, esperado); });
}

export async function POST(req: NextRequest) {
  const corpo = await req.text();
  if (!assinaturaOk(req, corpo)) return NextResponse.json({ ok: false }, { status: 401 });
  const ev = JSON.parse(corpo) as { type?: string; data?: { to?: string[] | string } };
  if (!ev.type || !EVENTOS.has(ev.type)) return NextResponse.json({ ok: true, ignorado: ev.type ?? null });
  const para = Array.isArray(ev.data?.to) ? ev.data!.to : ev.data?.to ? [ev.data.to] : [];
  for (const e of para) await suprimirEmail(e, ev.type);
  return NextResponse.json({ ok: true, suprimidos: para.length });
}
