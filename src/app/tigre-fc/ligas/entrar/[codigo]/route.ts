// Link de convite: /tigre-fc/ligas/entrar/ABC123. Logado entra direto; deslogado passa pelo login e volta aqui.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, origemDe } from '@/lib/tigre-fc/sessao';
import { entrarNaLiga, ligaPorCodigo } from '@/lib/tigre-fc/rodada';
import { sql } from '@/lib/db';
import { SITE_OG } from '@/lib/seo/og';

export const dynamic = 'force-dynamic';
// Robôs que montam a prévia do link (WhatsApp, Facebook, X, Telegram...): recebem a página com a arte da liga.
// Se uma pessoa cair nela por engano, a própria página a leva para o login (mesmo destino do redirecionamento).
const PREVIA = /whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|slackbot|discordbot|linkedinbot|skypeuripreview|pinterest|googlebot|bingbot|applebot/i;
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

async function paginaDaPrevia(cod: string, destino: string) {
  const liga = await ligaPorCodigo(cod).catch(() => null);
  const titulo = liga ? `Entra na liga "${liga.nome}" no Tigre FC 🐯` : 'Liga no Tigre FC 🐯';
  const desc = 'O fantasy do FURIA Novorizontino: escala, crava o placar e briga pelo topo da liga. Grátis, não é aposta.';
  const img = liga ? `${SITE_OG}/tigre-fc/ligas/card/${cod}` : `${SITE_OG}/tigre-fc/novorizontino-furia.png`;
  const url = `${SITE_OG}/tigre-fc/ligas/entrar/${cod}`;
  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${esc(titulo)}</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${esc(destino)}">
<meta property="og:type" content="website"><meta property="og:site_name" content="O Novorizontino"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(titulo)}"><meta name="twitter:image" content="${img}">
</head><body><a href="${esc(destino)}">${esc(titulo)}</a></body></html>`;
  return new NextResponse(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' } });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const cod = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  const base = origemDe(req);
  const s = lerSessao(req);
  if (!s) {
    // Repassa a origem marcada no link (utm_*) para a página de login, onde a visita é contada
    const utm = Array.from(req.nextUrl.searchParams.entries()).filter(([k]) => /^utm_[a-z]+$/.test(k)).map(([k, v]) => `&${k}=${encodeURIComponent(v.slice(0, 40))}`).join('');
    const login = `${base}/tigre-fc/entrar?volta=${encodeURIComponent(`/tigre-fc/ligas/entrar/${cod}`)}${utm}`;
    const res = PREVIA.test(req.headers.get('user-agent') ?? '') ? await paginaDaPrevia(cod, login) : NextResponse.redirect(login);
    // Quem criou a liga ganha o XP de convite se a pessoa for nova no jogo
    try {
      const [l] = await sql(`SELECT dono_id FROM tfc_ligas WHERE codigo = $1`, [cod]);
      if (l?.dono_id && !req.cookies.get('tfc_convite')) res.cookies.set('tfc_convite', l.dono_id, { path: '/', maxAge: 30 * 86400, sameSite: 'lax', secure: true, httpOnly: true });
    } catch { /* sem convite, segue */ }
    return res;
  }
  try {
    const r = await entrarNaLiga(s.uid, cod);
    if (r.ok) return NextResponse.redirect(`${base}/tigre-fc/ligas/${r.id}`);
  } catch { /* cai na lista */ }
  return NextResponse.redirect(`${base}/tigre-fc/ligas?erro=convite`);
}
