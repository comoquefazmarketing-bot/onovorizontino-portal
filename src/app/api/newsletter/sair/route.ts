// Cancelar a inscrição pelo link do e-mail.
import { NextRequest, NextResponse } from 'next/server';
import { sairNewsletter } from '@/lib/bom-dia';

export async function GET(req: NextRequest) {
  const e = req.nextUrl.searchParams.get('e') ?? '', t = req.nextUrl.searchParams.get('t') ?? '';
  const ok = await sairNewsletter(e, t).catch(() => false);
  return new NextResponse(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="background:#050505;color:#eee;font-family:Arial;text-align:center;padding:60px">
    <h1 style="color:#F5C400">${ok ? 'Inscrição cancelada' : 'Link inválido'}</h1><p>${ok ? 'Você não vai mais receber o Bom dia, Tigre por e-mail.' : 'Não conseguimos cancelar com este link.'}</p>
    <p><a style="color:#F5C400" href="/">Voltar ao portal</a></p></body>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
