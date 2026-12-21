// Feed RSS 2.0 das matérias (as 40 mais novas). Serve para o Google Publisher Center (fonte do Google Notícias),
// o botão "Seguir" do Chrome/Discover e leitores de notícias. Só título, resumo, capa e link: o texto fica no portal.
import { todasMaterias } from '@/lib/materias-auto';
import { SITE, NOME_PORTAL } from '@/lib/seo/organizacao';

export const revalidate = 300;
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const absoluta = (src: string) => (src.startsWith('http') ? src : `${SITE}${src.startsWith('/') ? '' : '/'}${src}`);
const tipo = (src: string) => (/\.png$/i.test(src) ? 'image/png' : /\.webp$/i.test(src) ? 'image/webp' : 'image/jpeg');

export async function GET() {
  const materias = (await todasMaterias()).slice(0, 40);
  const ultima = materias[0]?.atualizado_em ?? materias[0]?.criado_em ?? new Date().toISOString();
  const itens = materias.map((m) => {
    const url = `${SITE}/noticias/${m.slug}`;
    // Capa 1200x630 (-og.jpg) quando existe: é a que os leitores de feed mostram melhor.
    const capa = m.imagem_capa
      ? absoluta(/^\/img\/materias\/[^/]+\.(webp|png|jpe?g)$/.test(m.imagem_capa) ? m.imagem_capa.replace(/\.(webp|png|jpe?g)$/, '-og.jpg') : m.imagem_capa)
      : null;
    const resumo = m.descricao_seo || m.resumo_ia || '';
    return `    <item>
      <title>${esc(m.titulo)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(m.criado_em).toUTCString()}</pubDate>
      <dc:creator>${esc(m.autor_ia || 'Redação O Novorizontino')}</dc:creator>
      <category>${esc(m.categoria || 'Notícias')}</category>
      <description>${esc(resumo)}</description>${capa ? `
      <media:content url="${esc(capa)}" medium="image" type="${tipo(capa)}" />
      <enclosure url="${esc(capa)}" type="${tipo(capa)}" length="0" />` : ''}
    </item>`;
  }).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${esc(NOME_PORTAL)}</title>
    <link>${SITE}</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Notícias do FURIA Novorizontino: mercado, jogos, bastidores e o Tigre FC. Mídia independente, não é o site oficial do clube.</description>
    <language>pt-br</language>
    <lastBuildDate>${new Date(ultima).toUTCString()}</lastBuildDate>
    <image><url>${SITE}/assets/logos/LOGO%20-%20O%20NOVORIZONTINO.png</url><title>${esc(NOME_PORTAL)}</title><link>${SITE}</link></image>
${itens}
  </channel>
</rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } });
}
