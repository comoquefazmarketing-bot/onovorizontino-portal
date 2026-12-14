// Inscrição no Bom dia, Tigre com um clique, pelo botão do convite (link assinado para o e-mail convidado).
import { NextRequest, NextResponse } from 'next/server';
import { inscreverPorConvite, tokenSaida } from '@/lib/bom-dia';

export async function GET(req: NextRequest) {
  const e = (req.nextUrl.searchParams.get('e') ?? '').trim().toLowerCase(), t = req.nextUrl.searchParams.get('t') ?? '';
  const ok = await inscreverPorConvite(e, t).catch(() => false);
  return new NextResponse(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bom dia, Tigre</title><body style="background:#050505;color:#eee;font-family:Arial;text-align:center;padding:60px 20px">
    <h1 style="color:#F5C400">${ok ? '☀️ Inscrição feita!' : 'Link inválido'}</h1>
    <p>${ok ? 'A partir de amanhã, o Bom dia, Tigre chega no seu e-mail toda manhã.' : 'Não conseguimos confirmar com este link. Você pode se inscrever direto na página do Bom dia, Tigre.'}</p>
    <p><a style="color:#F5C400" href="/bom-dia">Ver o Bom dia de hoje</a> · <a style="color:#F5C400" href="/">Ir para o portal</a></p>
    ${ok ? `<p style="font-size:12px;color:#777;margin-top:40px">Mudou de ideia? <a style="color:#777" href="/api/newsletter/sair?e=${encodeURIComponent(e)}&t=${tokenSaida(e)}">Cancelar inscrição</a></p>` : ''}</body>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } });
}
