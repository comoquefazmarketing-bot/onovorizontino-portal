import { NextRequest, NextResponse } from 'next/server';

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPA_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Pontuação que costuma grudar em links colados de WhatsApp/Instagram: "/tigre-fc." "/tigre-fc)" "/tigre-fc,"
const SUJEIRA_FINAL = /[.,;:!?)\]}>'"»]+$/;

// Origens que podem enviar POST/PUT/DELETE com o cookie do torcedor.
const ORIGENS_OK = [
  /^https:\/\/(www\.)?onovorizontino\.com\.br$/,
  /^https:\/\/onovorizontino-portal-[a-z0-9-]+\.vercel\.app$/,
  /^http:\/\/localhost:\d+$/,
];
// Rotas chamadas servidor-a-servidor (protegidas por segredo próprio, sem cookie).
const SERVIDOR_A_SERVIDOR = /^\/api\/(agents|webhook|cron|voxsports|admin\/limpar-posts|tigre-fc\/(cron-processar|calcular-pontos|processar-resultado))(\/|$)/;

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/api/')) {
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

  // Verifica slugs removidos apenas em rotas de notícias
  if (pathname.startsWith('/noticias/')) {
    const slug = decodeURIComponent(pathname.replace('/noticias/', '').split('/')[0]);
    if (!slug) return NextResponse.next();

    try {
      const res = await fetch(
        `${SUPA_URL}/rest/v1/slugs_removidos?slug=eq.${encodeURIComponent(slug)}&select=slug&limit=1`,
        {
          headers: {
            apikey: SUPA_ANON,
            Authorization: `Bearer ${SUPA_ANON}`,
          },
          // Cache de 5 minutos no Edge para não bater o DB em toda requisição
          next: { revalidate: 300 },
          // Banco fora do ar não pode travar a abertura da matéria
          signal: AbortSignal.timeout(500),
        },
      );

      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          return new NextResponse(
            'Este conteúdo foi removido permanentemente.',
            {
              status: 410,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            },
          );
        }
      }
    } catch {
      // Falha silenciosa — deixa a requisição seguir normalmente
    }
  }

  return NextResponse.next();
}

export const config = {
  // Todas as páginas, menos arquivos estáticos e internos do Next
  matcher: ['/((?!_next/|favicon|assets/|img/|tigre-fc/atletas/|tigre-fc/avatares/).*)'],
};
