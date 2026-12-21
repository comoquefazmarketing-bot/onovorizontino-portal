// Teste da IA (só na prévia): confirma qual provedor responde, incluindo a reserva do AI Gateway.
// Em produção devolve 404.
import { NextResponse } from 'next/server';
import { perguntarJson, provedorIa } from '@/lib/tigre-fc/ia';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET() {
  if (process.env.VERCEL_ENV !== 'preview') return NextResponse.json({ ok: false }, { status: 404 });
  const t = Date.now();
  const r = await perguntarJson<{ resposta?: string }>(
    'Responda só com JSON no formato {"resposta": "..."}.',
    'Em uma frase curta, diga o nome do estádio do Novorizontino.',
    { maxTokens: 120, timeoutMs: 20000 },
  );
  return NextResponse.json({ ok: !!r, provedor: provedorIa, ms: Date.now() - t, r });
}
