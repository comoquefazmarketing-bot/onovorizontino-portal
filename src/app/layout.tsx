import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Inter } from 'next/font/google';
import AppShell from '@/components/shell/AppShell';
import GoogleAnalytics from '@/components/shell/GoogleAnalytics';
import ContadorVisitas from '@/components/shell/ContadorVisitas';
import AdSenseScript from '@/components/ads/AdSenseScript';
import { ADSENSE_CLIENT } from '@/lib/adsense';
import Script from 'next/script';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { grafoSiteLd } from '@/lib/seo/organizacao';
import { OG_PADRAO } from '@/lib/seo/og';
import { jsonLdSeguro } from '@/lib/html-seguro';

const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800', '900'],
  style: ['normal', 'italic'],
  variable: '--font-barlow',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  // Base para resolver imagens e links relativos dos metadados sempre no domínio oficial.
  metadataBase: new URL('https://www.onovorizontino.com.br'),
  title: 'O Novorizontino',
  description: 'Mídia independente do torcedor do FURIA Novorizontino',
  applicationName: 'Portal O Novorizontino',
  // Padrão para as páginas que não definem a própria prévia (cada página que define openGraph substitui este bloco).
  openGraph: { type: 'website', locale: 'pt_BR', siteName: 'O Novorizontino', images: [OG_PADRAO] },
  twitter: { card: 'summary_large_image', site: '@ONovorizontino', images: [OG_PADRAO.url] },
  category: 'news',
  // Google Discover só mostra imagem grande (e dá muito mais cliques) com max-image-preview:large.
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  manifest: '/manifest.json',
  icons: { icon: '/img/icone-192.png', apple: '/apple-touch-icon.png' },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Novorizontino',
  },
  // Verificação do site na conta do AdSense. Só a meta tag: não carrega script nem anúncio (ver src/lib/adsense.ts).
  other: { 'google-adsense-account': ADSENSE_CLIENT },
};

export const viewport: Viewport = {
  themeColor: '#F5C400',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-br" className={`scroll-smooth ${barlow.variable} ${inter.variable}`}>
      <head>
        <link rel="apple-touch-icon" href="/img/icone-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        {/* Feed RSS (no head de todas as páginas; pelo metadata sumiria nas páginas que definem o canonical):
            Google Notícias, Discover ("Seguir" no Chrome) e leitores de notícia acham as matérias novas por aqui. */}
        <link rel="alternate" type="application/rss+xml" title="Portal O Novorizontino" href="https://www.onovorizontino.com.br/feed.xml" />
        {/* Quem é o portal (NewsMediaOrganization + WebSite), igual em todas as páginas. Ver src/lib/seo/organizacao.ts */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(grafoSiteLd) }} />
      </head>
      <body className="bg-bg font-body antialiased">
        <AppShell>{children}</AppShell>
        <GoogleAnalytics />
        <AdSenseScript />
        <ContadorVisitas />
        {/* Vercel Web Analytics: conta visitas sem cookies (ativado no painel da Vercel). Script oficial, sem pacote npm. */}
        <Script id="vercel-va" strategy="afterInteractive">{`window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };`}</Script>
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
        {/* Vercel Speed Insights: mede a velocidade real (LCP, INP, CLS) nos celulares da torcida.
            Plano grátis = 10 mil medições/mês no time todo. Cada visita manda até ~6 medições, então só
            10% das visitas são medidas (cabe até ~4 mil páginas vistas por semana). */}
        <SpeedInsights sampleRate={0.1} />
        <script dangerouslySetInnerHTML={{ __html: `
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
              navigator.serviceWorker.register('/sw-tigre.js', { scope: '/' }).catch(() => {});
            });
          }
        `}} />
      </body>
    </html>
  );
}
