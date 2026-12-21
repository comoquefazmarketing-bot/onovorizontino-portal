export const dynamic = 'force-static';
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin/'],
    },
    sitemap: ['https://www.onovorizontino.com.br/sitemap.xml', 'https://www.onovorizontino.com.br/news-sitemap.xml'],
  };
}
