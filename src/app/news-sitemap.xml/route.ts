// Sitemap do Google Notícias: só matérias das últimas 48 horas, no formato news:news.
// O nome da publicação tem de ser igual ao do Publisher Center ("Portal O Novorizontino", conferido em 21/12).
import { todasMaterias } from '@/lib/materias-auto';

export const revalidate = 300;
const BASE = 'https://www.onovorizontino.com.br';
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET() {
  const limite = Date.now() - 48 * 3600 * 1000;
  const itens = (await todasMaterias()).filter((m) => new Date(m.criado_em).getTime() >= limite);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${itens.map((m) => `  <url>
    <loc>${BASE}/noticias/${m.slug}</loc>
    <news:news>
      <news:publication><news:name>Portal O Novorizontino</news:name><news:language>pt</news:language></news:publication>
      <news:publication_date>${new Date(m.criado_em).toISOString()}</news:publication_date>
      <news:title>${esc(m.titulo)}</news:title>
    </news:news>
  </url>`).join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=300' } });
}
