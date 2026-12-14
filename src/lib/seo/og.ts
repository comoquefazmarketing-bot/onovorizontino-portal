// Imagem padrão de compartilhamento (1200x630) para as páginas sem imagem própria.
// Sem ela, o link no WhatsApp, no X e no Google Discover sai sem foto.
export const SITE_OG = 'https://www.onovorizontino.com.br';

export const OG_PADRAO = {
  url: `${SITE_OG}/img/og-padrao.jpg`,
  width: 1200,
  height: 630,
  alt: 'Portal O Novorizontino: notícias, mercado e Tigre FC',
};

// Monta openGraph + twitter de uma página com a imagem padrão (ou a dela, quando houver).
export function compartilhamento(o: { titulo: string; descricao?: string; url: string; tipo?: 'website' | 'profile'; imagem?: string }) {
  const imagens = o.imagem ? [o.imagem] : [OG_PADRAO];
  return {
    openGraph: { title: o.titulo, description: o.descricao, url: o.url, type: o.tipo ?? 'website', locale: 'pt_BR', siteName: 'O Novorizontino', images: imagens },
    twitter: { card: 'summary_large_image' as const, title: o.titulo, description: o.descricao, images: o.imagem ? [o.imagem] : [OG_PADRAO.url] },
  };
}
