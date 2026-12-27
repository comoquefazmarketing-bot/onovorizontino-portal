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
  productionBrowserSourceMaps: false, // o código-fonte original não vai para o navegador

  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },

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
      // 24/12: mais matérias da estrutura antiga que ainda davam 404 no Google (lista tirada dos registros da Vercel).
      { source: '/noticias/sao-bernardo-1x1-novorizontino-um-ponto-que-doi', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-g4-acesso-inedito-serie-a-2026-historia', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/america-mg-novorizontino-ao-vivo-serie-b-2026-rodada-4', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/goias-0x4-novorizontino-goleada-na-serrinha', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-chapecoense-volta-semifinal-copa-sul-sudeste-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-x-nautico-pre-jogo-rodada-13-serie-b-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/pos-jogo-novorizontino-avai-copa-sul-sudeste-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-2x2-nautico-13-rodada-serie-b-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/semifinal-de-mentira-novorizontino-chapecoense-copa-sul-sudeste-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/doeu-ressacada-tigre-virou-marlon-voltou-avai-empatou-3x3', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/estreia-serie-b-novorizontino-x-londrina-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-sao-bernardo-pre-jogo-11-rodada-serie-b-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/os-escolhidos-reforcos-tigre-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/sander-chega-mayk-sai-novorizontino-lateral-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/sport-x-novorizontino-serie-b-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/analise-tatica-novorizontino-america-mg-serie-b-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/crescemos-e-agora-serie-investigacao-novorizontino-abertura', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/estreia-copa-sul-sudeste-novorizontino-x-america-mg-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/mati-luduena-novorizontino-2x1-volta-redonda-semifinal-chapecoense', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/matias-luduena-joia-argentina-tigre-novorizontino-volta-redonda', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/matias-luduena-dossie-visual-tigre-novorizontino', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-3x0-america-mg-serie-b-2026-cronica-rodada-4', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-vence-botafogo-sp-1-0-sobe-g6-11-05-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-vence-ceara-serie-b-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-vence-juventude-copa-sul-sudeste-2026-28mar', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-x-avai-copa-sul-sudeste-bauru-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/novorizontino-x-ceara-jorjao-23-05-2026-serie-b', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/pre-jogo-novorizontino-x-londrina-serie-b-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/tigre-vira-jorjao-novorizontino-bate-athletic-g4-serie-b-2026', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/maturidade-elenco-novorizontino-serie-b-2026-fator-mental', destination: '/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes', permanent: true },
      { source: '/noticias/estrategia-enderson-moreira-novorizontino-eficiente-serie-b-2026', destination: '/assunto/enderson-moreira', permanent: true },
      { source: '/noticias/enderson-moreira-aproveitamento-historico-serie-b-2026', destination: '/assunto/enderson-moreira', permanent: true },
      { source: '/noticias/o-tabuleiro-de-enderson-moreira-2026', destination: '/assunto/enderson-moreira', permanent: true },
      { source: '/noticias/escandalo-enderson-moreira-ilha-do-retiro-2026', destination: '/assunto/enderson-moreira', permanent: true },
      { source: '/noticias/system-restore-trajetoria-retorno-maestro-marlon', destination: '/noticias/marlon-se-despede-do-novorizontino', permanent: true },
      { source: '/noticias/dantas-afastado-motivos-pessoais-novorizontino-misterio', destination: '/noticias/dantas-athletico-compra-novorizontino-caixa', permanent: true },
      { source: '/noticias/roberto-biasi-patrocinio-dificil-novorizontino-felipe-makarios-2026', destination: '/assunto/patrocinio', permanent: true },
      { source: '/noticias/sub-20-novorizontino-vergonha-profissional-serie-b-2026', destination: '/base', permanent: true },
      { source: '/noticias/novo-horizonte-no-jorjo', destination: '/novo-horizonte', permanent: true },
      { source: '/noticias/repercussao-internacional-convocacao-selecao-ancelotti-copa-2026', destination: '/selecao', permanent: true },
    ];
  },

  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2592000,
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
