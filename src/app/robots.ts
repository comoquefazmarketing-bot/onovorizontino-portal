import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin/', '/auth/'],
    },
    sitemap: ['https://www.onovorizontino.com.br/sitemap.xml', 'https://www.onovorizontino.com.br/news-sitemap.xml'],
  };
}
