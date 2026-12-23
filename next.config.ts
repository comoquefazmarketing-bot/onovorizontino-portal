import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  { key: 'X-DNS-Prefetch-Control',  value: 'on' },
  { key: 'X-Frame-Options',         value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options',  value: 'nosniff' },
  { key: 'Referrer-Policy',         value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy',      value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  // Força HTTPS por 2 anos (inclui subdomínios)
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
  // CSP de base: impede o site de ser embutido por terceiros (clickjacking), plugins e troca da URL base.
  // Scripts não são restritos aqui para não quebrar AdSense/YouTube; ver docs/SEGURANCA.md.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self' https://accounts.google.com; upgrade-insecure-requests" },
];

const nextConfig: NextConfig = {
  // versão do build no navegador: o escritório compara com a do servidor e pede para recarregar quando há versão nova
  env: { NEXT_PUBLIC_VERSAO: (process.env.VERCEL_GIT_COMMIT_SHA ?? 'local').slice(0, 7) },
  poweredByHeader: false,

  async redirects() {
    return [
      { source: '/noticias/exclusivo-sergio-rosa-novorizontino-dez-reforcos-2027', destination: '/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027', permanent: true },
      // Matérias da estrutura antiga (banco Supabase desativado): levam à matéria atual sobre o mesmo assunto.
      { source: '/noticias/anatomia-da-explosao-enderson-moreira-tigre', destination: '/noticias/edgard-montemor-enderson-efeito-ioio-novorizontino', permanent: true },
      { source: '/noticias/o-acesso-e-questao-de-honra-2026', destination: '/noticias/novorizontino-campeao-serie-b-2026-acesso-serie-a', permanent: true },
      { source: '/noticias/novorizontino-x-ponte-preta-rodada-16-serie-b-2026-panorama', destination: '/noticias/novorizontino-campeao-serie-b-2026-acesso-serie-a', permanent: true },
      { source: '/noticias/30-rejeicoes-romulo-novorizontino-2026', destination: '/noticias/romulo-futuro-novorizontino-palmeiras-fluminense', permanent: true },
      { source: '/noticias/romulo-fica-novorizontino-janela-marco-2026', destination: '/noticias/romulo-futuro-novorizontino-palmeiras-fluminense', permanent: true },
      { source: '/noticias/marlon-retorno-novorizontino-maestro-2026', destination: '/noticias/marlon-se-despede-do-novorizontino', permanent: true },
    ];
  },

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'placehold.co' },
      { protocol: 'https', hostname: 'whoglnpvqjbaczgnebbn.supabase.co' },
      { protocol: 'https', hostname: 'www.gremionovorizontino.com.br' },
      { protocol: 'https', hostname: 'logodownload.org' },
    ],
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: SECURITY_HEADERS,
      },
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }],
      },
    ];
  },

  eslint:     { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors:  true },
};

export default nextConfig;
