// Server Component — home do portal
import type { Metadata } from 'next';
import Link from 'next/link';
import { OG_PADRAO } from '@/lib/seo/og';
import HomeHero      from '@/components/home/HomeHero';
import UltimasMaterias from '@/components/home/UltimasMaterias';
import Manifesto        from '@/components/sections/Manifesto';
import CTSection        from '@/components/sections/CTSection';
import TigreFCShowcase  from '@/components/sections/TigreFCShowcase';
import NovaEraFuria     from '@/components/sections/NovaEraFuria';
import PartidaEncontrada from '@/components/home/PartidaEncontrada';
import { jsonLdSeguro } from '@/lib/html-seguro';
import ContagemJogo from '@/components/tigre-fc/ContagemJogo';
import PlacarTorcida from '@/components/tigre-fc/jogador/PlacarTorcida';
import PlacarMercado from '@/components/portal/PlacarMercado';

// Revalida a cada 60 s: matérias agendadas entram na home sozinhas no horário marcado.
export const revalidate = 60;

/* ── Metadata estática da home ──────────────────────────────────────────── */
export const metadata: Metadata = {
  title: 'O Novorizontino: notícias do FURIA Novorizontino, mercado e Tigre FC',
  description:
    'Notícias, análises, escalações e o Tigre FC — o fantasy game da torcida do FURIA Novorizontino. Cobertura independente do campeão da Série B 2026 rumo à Série A 2027.',
  metadataBase: new URL('https://www.onovorizontino.com.br'),
  alternates: {
    canonical: 'https://www.onovorizontino.com.br',
  },
  openGraph: {
    type: 'website',
    url: 'https://www.onovorizontino.com.br',
    siteName: 'O Novorizontino',
    title: 'O Novorizontino — A mídia independente do torcedor aurinegro',
    description:
      'Notícias, análises, escalações e o Tigre FC — cobertura independente do campeão da Série B rumo à Série A 2027.',
    locale: 'pt_BR',
    images: [OG_PADRAO],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'O Novorizontino — A mídia independente do torcedor aurinegro',
    description:
      'Notícias, análises, escalações e o Tigre FC — cobertura independente do campeão da Série B rumo à Série A 2027.',
    images: [OG_PADRAO.url],
  },
  keywords: [
    'Novorizontino', 'Grêmio Novorizontino', 'FURIA Novorizontino', 'Série A 2027', 'Brasileirão', 'Paulistão 2027',
    'futebol', 'torcida', 'notícias', 'Tigre FC', 'escalação',
  ],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
};

/* ── JSON-LD — Organization + WebSite ──────────────────────────────────── */
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://www.onovorizontino.com.br/#organization',
      name: 'O Novorizontino',
      url: 'https://www.onovorizontino.com.br',
      logo: {
        '@type': 'ImageObject',
        url: 'https://www.onovorizontino.com.br/assets/logos/LOGO - O NOVORIZONTINO.png',
      },
      sameAs: ['https://www.instagram.com/o_novorizontino'],
      contactPoint: {
        '@type': 'ContactPoint',
        email: 'comoquefazmarketing@gmail.com',
        contactType: 'editorial',
        availableLanguage: 'Portuguese',
      },
    },
    {
      '@type': 'WebSite',
      '@id': 'https://www.onovorizontino.com.br/#website',
      url: 'https://www.onovorizontino.com.br',
      name: 'O Novorizontino',
      description: 'Mídia independente do torcedor do FURIA Novorizontino',
      publisher: { '@id': 'https://www.onovorizontino.com.br/#organization' },
      inLanguage: 'pt-BR',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://www.onovorizontino.com.br/noticias?q={search_term_string}',
        },
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

/* ── Página ─────────────────────────────────────────────────────────────── */
export default function Home() {
  return (
    <>
      {/* JSON-LD — injetado no <head> via script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdSeguro(jsonLd) }}
      />


      <main className="min-h-screen bg-bg">
        {/* Título da página para o Google e leitores de tela; o visual segue o mesmo. */}
        <h1 className="sr-only">O Novorizontino: notícias do FURIA Novorizontino, mercado e Tigre FC</h1>
        {/* Quem chega pelo Google precisa saber logo que não é o site oficial do clube */}
        <p className="border-b border-white/5 bg-black px-4 py-1.5 text-center text-[10px] font-bold uppercase tracking-widest text-zinc-500">
          <span className="sm:hidden">Mídia independente da torcida · não é o site oficial ·</span>
          <span className="hidden sm:inline">Mídia independente feita por torcedores · sem vínculo oficial com o clube ou com a FURIA ·</span>{' '}
          <Link href="/sobre" className="text-zinc-300 underline decoration-yellow-500/60 underline-offset-2 hover:text-yellow-400">quem somos</Link>
        </p>
        <ContagemJogo explicar />
        <HomeHero />
        <UltimasMaterias />
        <PlacarMercado />
        {/* Primeiro explica o Tigre FC, depois mostra o ranking */}
        <TigreFCShowcase />
        <PlacarTorcida variante="home" />
        <NovaEraFuria />
        <Manifesto />
        <CTSection />
      </main>
      {/* O convite do Tigre FC espera o torcedor passar pelas últimas matérias: nada cobre a página na chegada */}
      <PartidaEncontrada gatilho="fim-ultimas" />
    </>
  );
}
