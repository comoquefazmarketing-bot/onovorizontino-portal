import { NextRequest, NextResponse } from 'next/server';

// Pontuação que costuma grudar em links colados de WhatsApp/Instagram: "/tigre-fc." "/tigre-fc)" "/tigre-fc,"
const SUJEIRA_FINAL = /[.,;:!?)\]}>'"»]+$/;

// Origens que podem enviar POST/PUT/DELETE com o cookie do torcedor.
const ORIGENS_OK = [
  /^https:\/\/(www\.)?onovorizontino\.com\.br$/,
  /^https:\/\/onovorizontino-portal-[a-z0-9-]+\.vercel\.app$/,
  /^http:\/\/localhost:\d+$/,
];
// Rotas chamadas servidor-a-servidor (protegidas por segredo próprio, sem cookie).
const SERVIDOR_A_SERVIDOR = /^\/api\/(agents|webhook|whatsapp\/evolution|cron|voxsports|admin\/limpar-posts|tigre-fc\/cron-processar)(\/|$)/;

// Rotas da era Supabase (banco desativado): ficam desligadas. O código segue no repositório e no histórico do git.
// Para religar uma, tire-a desta lista. Ver docs/SEGURANCA.md.
const LEGADO_DESLIGADO = /^\/api\/(agents|webhook\/jogo|voxsports|escritorio|cron\/sync-jogos|cron\/processar-rodada|admin\/limpar-posts|admin\/auditoria-posts)(\/|$)/;

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/api/')) {
    if (LEGADO_DESLIGADO.test(pathname)) {
      return NextResponse.json({ ok: false, motivo: 'rota-desligada' }, { status: 410, headers: { 'X-Robots-Tag': 'noindex' } });
    }
    const altera = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    if (altera && !SERVIDOR_A_SERVIDOR.test(pathname)) {
      const origem = req.headers.get('origin');
      // Navegadores sempre mandam Origin em POST/PUT/DELETE; se vier de outro site, barra (CSRF).
      if (origem && !ORIGENS_OK.some((r) => r.test(origem)) && origem !== req.nextUrl.origin) {
        return NextResponse.json({ ok: false, motivo: 'origem-nao-permitida' }, { status: 403 });
      }
      if (req.headers.get('sec-fetch-site') === 'cross-site') {
        return NextResponse.json({ ok: false, motivo: 'origem-nao-permitida' }, { status: 403 });
      }
    }
    const res = NextResponse.next();
    res.headers.set('X-Robots-Tag', 'noindex');
    return res;
  }

  if (pathname.length > 1 && SUJEIRA_FINAL.test(pathname) && !/\.[a-z0-9]{2,5}$/i.test(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.replace(SUJEIRA_FINAL, '') || '/';
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  // Todas as páginas, menos arquivos estáticos e internos do Next
  matcher: ['/((?!_next/|favicon|assets/|img/|tigre-fc/atletas/|tigre-fc/avatares/).*)'],
};
