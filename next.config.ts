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
  poweredByHeader: false,

  async redirects() {
    return [
      { source: '/noticias/exclusivo-sergio-rosa-novorizontino-dez-reforcos-2027', destination: '/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027', permanent: true },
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
