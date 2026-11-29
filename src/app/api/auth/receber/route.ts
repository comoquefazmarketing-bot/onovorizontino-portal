// Recebe o passe vindo do domínio oficial e grava a sessão no domínio do preview.
import { NextRequest, NextResponse } from 'next/server';
import { verificar, COOKIE_NONCE, COOKIE_SESSAO, opcoesCookie, origemDe, SESSAO_DIAS, voltaSegura } from '@/lib/tigre-fc/sessao';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const aqui = origemDe(req);
  const passe = verificar<{ s: string; n: string; v: string; exp: number }>(req.nextUrl.searchParams.get('t'));
  if (!passe || req.cookies.get(COOKIE_NONCE)?.value !== passe.n || !verificar(passe.s)) {
    return NextResponse.redirect(`${aqui}/tigre-fc/entrar?erro=sessao-expirada`);
  }
  const res = NextResponse.redirect(`${aqui}${voltaSegura(passe.v)}`);
  res.cookies.set(COOKIE_SESSAO, passe.s, opcoesCookie(SESSAO_DIAS * 86400));
  res.cookies.delete(COOKIE_NONCE);
  return res;
}
