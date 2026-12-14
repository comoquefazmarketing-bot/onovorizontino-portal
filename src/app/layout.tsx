import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Barlow_Condensed, Inter } from 'next/font/google';
import AppShell from '@/components/shell/AppShell';
import GoogleAnalytics from '@/components/shell/GoogleAnalytics';
import ContadorVisitas from '@/components/shell/ContadorVisitas';
import Script from 'next/script';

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
  // Google Discover só mostra imagem grande (e dá muito mais cliques) com max-image-preview:large.
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  manifest: '/manifest.json',
  icons: { icon: '/img/icone-192.png', apple: '/apple-touch-icon.png' },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Novorizontino',
  },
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
        <link rel="apple-touch-icon" href="/assets/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="bg-bg font-body antialiased">
        <AppShell>{children}</AppShell>
        <GoogleAnalytics />
        <ContadorVisitas />
        {/* Vercel Web Analytics: conta visitas sem cookies (ativado no painel da Vercel). Script oficial, sem pacote npm. */}
        <Script id="vercel-va" strategy="afterInteractive">{`window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };`}</Script>
        <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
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
