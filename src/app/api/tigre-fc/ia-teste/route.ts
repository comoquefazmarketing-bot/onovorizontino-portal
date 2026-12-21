// Teste da IA (só na prévia): confirma qual provedor responde, incluindo a reserva do AI Gateway.
// Em produção devolve 404.
import { NextResponse } from 'next/server';
import { perguntarJson, provedorIa } from '@/lib/tigre-fc/ia';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(req: Request) {
  if (process.env.VERCEL_ENV !== 'preview') return NextResponse.json({ ok: false }, { status: 404 });
  const t = Date.now();
  const r = await perguntarJson<{ resposta?: string }>(
    'Responda só com JSON no formato {"resposta": "..."}.',
    'Em uma frase curta, diga o nome do estádio do Novorizontino.',
    { maxTokens: 120, timeoutMs: 20000 },
  );
  // Diagnóstico do gateway (sem expor o token).
  let fonte = 'nenhum', tok = '';
  try {
    const ctx = (globalThis as unknown as Record<symbol, { get?: () => { headers?: Record<string, string> } } | undefined>)[Symbol.for('@vercel/request-context')]?.get?.();
    if (ctx?.headers?.['x-vercel-oidc-token']) { tok = ctx.headers['x-vercel-oidc-token']; fonte = 'header'; }
  } catch { /* */ }
  if (!tok && process.env.VERCEL_OIDC_TOKEN) { tok = process.env.VERCEL_OIDC_TOKEN; fonte = 'env'; }
  let status = 0, corpo = '';
  if (tok) {
    const g = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${tok}` },
      body: JSON.stringify({ model: new URL(req.url).searchParams.get('modelo') || process.env.AI_GATEWAY_MODEL || 'zai/glm-5.3', max_tokens: 60, messages: [{ role: 'user', content: 'Diga oi.' }] }),
      cache: 'no-store',
    });
    status = g.status; corpo = (await g.text()).slice(0, 400);
  }
  return NextResponse.json({ ok: !!r, provedor: provedorIa, ms: Date.now() - t, r, gateway: { fonte, status, corpo } });
}
