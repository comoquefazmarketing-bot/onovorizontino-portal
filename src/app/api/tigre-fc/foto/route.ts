// Proxy de fotos de jogadores (TheSportsDB) para servir na mesma origem do portal.
// Necessário para o "Salvar e compartilhar" (html-to-image) conseguir desenhar a foto.
import { NextRequest } from 'next/server';

const HOSTS = new Set(['r2.thesportsdb.com', 'www.thesportsdb.com', 'thesportsdb.com']);

export async function GET(req: NextRequest) {
  const u = req.nextUrl.searchParams.get('u') ?? '';
  let url: URL;
  try { url = new URL(u); } catch { return new Response('url inválida', { status: 400 }); }
  if (url.protocol !== 'https:' || !HOSTS.has(url.hostname)) return new Response('host não permitido', { status: 400 });

  const r = await fetch(url.toString(), { next: { revalidate: 604800 }, signal: AbortSignal.timeout(6000) }).catch(() => null);
  if (!r) return new Response('sem imagem', { status: 504 });
  const tipo = r.headers.get('content-type') ?? '';
  if (!r.ok || !tipo.startsWith('image/')) return new Response('sem imagem', { status: 404 });

  return new Response(await r.arrayBuffer(), {
    headers: {
      'Content-Type': tipo,
      'Cache-Control': 'public, max-age=604800, s-maxage=604800, immutable',
    },
  });
}
