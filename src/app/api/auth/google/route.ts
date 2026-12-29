// Inicia o login com Google. O "state" é assinado e carrega a origem (domínio oficial, preview ou localhost)
// e a página de volta; um nonce em cookie na origem impede login forjado (CSRF).
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { assinar, aleatorio, authConfigurado, callbackGoogle, COOKIE_NONCE, opcoesCookie, origemDe, voltaSegura } from '@/lib/tigre-fc/sessao';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const origem = origemDe(req);
  const volta = voltaSegura(req.nextUrl.searchParams.get('volta'));
  if (!authConfigurado) {
    // Previews não têm as chaves do login: segue pelo site oficial em vez de travar no erro.
    if (process.env.VERCEL_ENV === 'preview') {
      const oficial = new URL('/api/auth/google', process.env.AUTH_URL_PRINCIPAL ?? 'https://www.onovorizontino.com.br');
      oficial.searchParams.set('volta', volta);
      if (req.nextUrl.searchParams.get('news') === '1') oficial.searchParams.set('news', '1');
      return NextResponse.redirect(oficial);
    }
    return NextResponse.redirect(`${origem}/tigre-fc/entrar?erro=config`);
  }
  if (!(await dentroDoLimite(`login:${idCliente(req)}`, 20, 600))) return NextResponse.redirect(`${origem}/tigre-fc/entrar?erro=muitas-tentativas`);

  const nonce = aleatorio();
  // w = 1: o torcedor marcou "Quero receber o Bom dia, Tigre" antes de entrar (consentimento registrado no retorno)
  const querEmail = req.nextUrl.searchParams.get('news') === '1';
  const state = assinar({ o: origem, v: volta, n: nonce, exp: Math.floor(Date.now() / 1000) + 600, ...(querEmail ? { w: 1 } : {}) });
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: process.env.AUTH_GOOGLE_ID!,
    redirect_uri: callbackGoogle(origem),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  }).toString();

  const res = NextResponse.redirect(url.toString());
  res.cookies.set(COOKIE_NONCE, nonce, opcoesCookie(600));
  return res;
}
