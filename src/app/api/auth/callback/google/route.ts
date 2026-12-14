// Retorno do Google: troca o código pelo perfil, cadastra o torcedor e abre a sessão.
// Login iniciado num preview volta para lá via /api/auth/receber com um passe de 2 minutos.
import { NextRequest, NextResponse } from 'next/server';
import {
  assinar, verificar, callbackGoogle, COOKIE_NONCE, COOKIE_SESSAO, opcoesCookie, origemDe, origemPermitida, SESSAO_DIAS,
} from '@/lib/tigre-fc/sessao';
import { entrarComGoogle, creditarConvite } from '@/lib/tigre-fc/jogador';
import { inscreverNewsletter } from '@/lib/bom-dia';

export const dynamic = 'force-dynamic';

type Estado = { o: string; v: string; n: string; exp: number; w?: number };

export async function GET(req: NextRequest) {
  const aqui = origemDe(req);
  const p = req.nextUrl.searchParams;
  const st = verificar<Estado>(p.get('state'));
  const falha = (motivo: string, base = st && origemPermitida(st.o) ? st.o : aqui) =>
    NextResponse.redirect(`${base}/tigre-fc/entrar?erro=${motivo}`);

  if (!st || !origemPermitida(st.o)) return falha('sessao-expirada', aqui);
  if (p.get('error')) return falha('cancelado');
  const code = p.get('code');
  if (!code) return falha('cancelado');

  let perfil: { sub: string; email?: string; name?: string; picture?: string };
  try {
    const tok = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code, client_id: process.env.AUTH_GOOGLE_ID!, client_secret: process.env.AUTH_GOOGLE_SECRET!,
        redirect_uri: callbackGoogle(st.o), grant_type: 'authorization_code',
      }),
      signal: AbortSignal.timeout(8000),
    }).then((r) => r.json() as Promise<{ access_token?: string }>);
    if (!tok.access_token) return falha('google');
    perfil = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tok.access_token}` }, signal: AbortSignal.timeout(8000),
    }).then((r) => r.json());
    if (!perfil?.sub) return falha('google');
  } catch { return falha('google'); }

  let usuario;
  try { usuario = await entrarComGoogle(perfil); }
  catch (e) { return falha((e as Error).message === 'banido' ? 'bloqueado' : 'banco'); }

  // Chegou por convite (cookie gravado no link do amigo ou da liga): XP para os dois
  if (usuario.novo) await creditarConvite(usuario, req.cookies.get('tfc_convite')?.value).catch(() => false);

  // Marcou "Quero receber o Bom dia, Tigre" no botão de entrar: inscreve o e-mail da conta
  if (st.w === 1 && usuario.email) await inscreverNewsletter(usuario.email, 'login').catch(() => null);

  const exp = Math.floor(Date.now() / 1000) + SESSAO_DIAS * 86400;
  const sessao = assinar({ uid: usuario.id, nome: usuario.apelido || usuario.nome, avatar: usuario.avatar, email: usuario.email, exp });

  if (st.o !== aqui) {
    const passe = assinar({ s: sessao, n: st.n, v: st.v, exp: Math.floor(Date.now() / 1000) + 120 });
    return NextResponse.redirect(`${st.o}/api/auth/receber?t=${encodeURIComponent(passe)}`);
  }
  if (req.cookies.get(COOKIE_NONCE)?.value !== st.n) return falha('sessao-expirada');
  // Primeiro login vindo da entrada do jogo: vai direto para o Quem é o Tigre? (vitória rápida, XP na hora)
  const caminho = st.v.split(/[?#]/)[0];
  const destino = usuario.novo && ['/', '/tigre-fc', '/tigre-fc/perfil', '/tigre-fc/entrar'].includes(caminho) ? '/tigre-fc/quem-e?bemvindo=1' : st.v;
  const res = NextResponse.redirect(`${aqui}${destino}`);
  res.cookies.set(COOKIE_SESSAO, sessao, opcoesCookie(SESSAO_DIAS * 86400));
  res.cookies.delete(COOKIE_NONCE);
  res.cookies.delete('tfc_convite');
  return res;
}
