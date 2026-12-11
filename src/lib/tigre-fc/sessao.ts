// Sessão do Tigre FC: token assinado (HMAC-SHA256) em cookie httpOnly. Sem dependências.
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import type { NextRequest } from 'next/server';

export const COOKIE_SESSAO = 'tfc_sessao';
export const COOKIE_NONCE = 'tfc_nonce';
export const SESSAO_DIAS = 30;

const SEGREDO = process.env.AUTH_SECRET ?? '';
export const authConfigurado = Boolean(SEGREDO && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

export type Sessao = { uid: string; nome: string; avatar: string | null; email: string | null; exp: number };

const b64 = (s: string | Buffer) => Buffer.from(s).toString('base64url');

export function assinar(payload: Record<string, unknown>): string {
  const corpo = b64(JSON.stringify(payload));
  const sig = createHmac('sha256', SEGREDO).update(corpo).digest('base64url');
  return `${corpo}.${sig}`;
}

export function verificar<T extends { exp: number }>(token: string | undefined | null): T | null {
  if (!token || !SEGREDO) return null;
  const [corpo, sig] = token.split('.');
  if (!corpo || !sig) return null;
  const esperado = createHmac('sha256', SEGREDO).update(corpo).digest();
  const recebido = Buffer.from(sig, 'base64url');
  if (recebido.length !== esperado.length || !timingSafeEqual(recebido, esperado)) return null;
  try {
    const p = JSON.parse(Buffer.from(corpo, 'base64url').toString()) as T;
    return typeof p.exp === 'number' && p.exp > Date.now() / 1000 ? p : null;
  } catch { return null; }
}

export const aleatorio = (n = 16) => randomBytes(n).toString('base64url');

export function lerSessao(req: NextRequest): Sessao | null {
  return verificar<Sessao>(req.cookies.get(COOKIE_SESSAO)?.value);
}

export const opcoesCookie = (maxAge: number) => ({
  httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/', maxAge,
});

/** Origem real da requisição (atrás do proxy da Vercel). */
export function origemDe(req: NextRequest): string {
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? req.nextUrl.host;
  const proto = req.headers.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https');
  const o = `${proto}://${host}`;
  // Host forjado nunca vira destino de redirecionamento nem de busca interna.
  return origemPermitida(o) ? o : (process.env.AUTH_URL_PRINCIPAL ?? 'https://www.onovorizontino.com.br');
}

const ORIGENS_OK = [
  /^https:\/\/(www\.)?onovorizontino\.com\.br$/,
  /^https:\/\/onovorizontino-portal-[a-z0-9-]+\.vercel\.app$/,
  /^http:\/\/localhost:\d+$/,
];
export const origemPermitida = (o: string) => ORIGENS_OK.some((r) => r.test(o));

/** O Google só conhece o callback do domínio oficial (e o localhost). Previews passam por ele. */
export function callbackGoogle(origem: string) {
  if (origem.startsWith('http://localhost')) return `${origem}/api/auth/callback/google`;
  return `${process.env.AUTH_URL_PRINCIPAL ?? 'https://www.onovorizontino.com.br'}/api/auth/callback/google`;
}

export const voltaSegura = (v: string | null | undefined) =>
  v && v.startsWith('/') && !v.startsWith('//') && !v.startsWith('/\\') ? v.slice(0, 200) : '/tigre-fc/perfil';

/** Conta do Fundador: e-mail em TIGRE_FC_FUNDADOR ou, sem ela, o primeiro e-mail de TIGRE_FC_ADMINS. Nada de e-mail no código. */
export function ehFundador(email: string | null | undefined) {
  if (!email) return false;
  const alvo = (process.env.TIGRE_FC_FUNDADOR ?? (process.env.TIGRE_FC_ADMINS ?? '').split(',')[0] ?? '').trim().toLowerCase();
  return Boolean(alvo) && alvo === email.trim().toLowerCase();
}

export function ehAdmin(email: string | null | undefined) {
  if (!email) return false;
  return (process.env.TIGRE_FC_ADMINS ?? '').split(',').map((s) => s.trim().toLowerCase()).includes(email.toLowerCase());
}
