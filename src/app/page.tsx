// Server Component — home do portal
import type { Metadata } from 'next';
import { OG_PADRAO } from '@/lib/seo/og';
import HomeHero      from '@/components/home/HomeHero';
import UltimasMaterias from '@/components/home/UltimasMaterias';
import ProximoJogo, { type JogoData } from '@/components/portal/ProximoJogo';
import Manifesto        from '@/components/sections/Manifesto';
import CTSection        from '@/components/sections/CTSection';
import TigreFCShowcase  from '@/components/sections/TigreFCShowcase';
import NovaEraFuria     from '@/components/sections/NovaEraFuria';
import Footer        from '@/components/layout/Footer';
import PartidaEncontrada from '@/components/home/PartidaEncontrada';
import { jsonLdSeguro } from '@/lib/html-seguro';
import ContagemJogo from '@/components/tigre-fc/ContagemJogo';
import PlacarTorcida from '@/components/tigre-fc/jogador/PlacarTorcida';
import PlacarMercado from '@/components/portal/PlacarMercado';
import CarrosselReels from '@/components/portal/CarrosselReels';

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

/* ── Fetch dados ────────────────────────────────────────────────────────── */
const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPA_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const HEADERS = {
  apikey:        SUPA_KEY,
  Authorization: `Bearer ${SUPA_KEY}`,
  Accept:        'application/json',
};

async function fetchProximoJogo(): Promise<JogoData | null> {
  try {
    const cutoff = new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString();
    const base = `${SUPA_URL}/rest/v1/jogos`
      + `?select=id,competicao,rodada,data_hora,finalizado,mandante_slug,visitante_slug,placar_mandante,placar_visitante`
      + `&finalizado=eq.false`;

    let res = await fetch(
      `${base}&data_hora=gte.${encodeURIComponent(cutoff)}&order=data_hora.asc&limit=1`,
      { headers: HEADERS, next: { revalidate: 60 }, signal: AbortSignal.timeout(2500) },
    );
    let jogos: any[] = await res.json();

    if (!jogos?.length) {
      res = await fetch(`${base}&order=data_hora.asc&limit=1`, {
        headers: HEADERS, next: { revalidate: 60 }, signal: AbortSignal.timeout(2500),
      });
      jogos = await res.json();
    }

    if (!jogos?.length) return null;
    const jogo = jogos[0];

    const slugs = [jogo.mandante_slug, jogo.visitante_slug]
      .filter(Boolean).map((s: string) => `"${s}"`).join(',');
    const timesRes = await fetch(
      `${SUPA_URL}/rest/v1/times_serie_b?select=slug,nome,escudo_url&slug=in.(${slugs})`,
      { headers: HEADERS, next: { revalidate: 3600 }, signal: AbortSignal.timeout(2500) },
    );
    const times: any[] = await timesRes.json();
    const bySlug: Record<string, any> = Object.fromEntries((times ?? []).map(t => [t.slug, t]));

    return {
      id: jogo.id,
      competicao: jogo.competicao,
      rodada: jogo.rodada,
      data_hora: jogo.data_hora,
      finalizado: jogo.finalizado,
      placar_mandante: jogo.placar_mandante,
      placar_visitante: jogo.placar_visitante,
      mandante:  bySlug[jogo.mandante_slug]  ?? { nome: jogo.mandante_slug  ?? '?', escudo_url: null },
      visitante: bySlug[jogo.visitante_slug] ?? { nome: jogo.visitante_slug ?? '?', escudo_url: null },
    };
  } catch {
    return null;
  }
}

/* ── Página ─────────────────────────────────────────────────────────────── */
export default async function Home() {
  const jogo = await fetchProximoJogo();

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
        <ContagemJogo />
        <ProximoJogo jogo={jogo} />
        <HomeHero />
        <UltimasMaterias />
        <PlacarMercado />
        <PlacarTorcida variante="home" />
        <NovaEraFuria />
        <CarrosselReels />
        <TigreFCShowcase />
        <Manifesto />
        <CTSection />
        <Footer />
      </main>
      {/* O convite do Tigre FC espera o torcedor passar pelas últimas matérias: nada cobre a página na chegada */}
      <PartidaEncontrada gatilho="fim-ultimas" />
    </>
  );
}
