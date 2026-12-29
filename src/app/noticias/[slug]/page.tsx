import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { desligarLinksAgendados } from '@/lib/links-agendados';
import { getMateriaEstatica, materiasRelacionadas, type MateriaEstatica } from '@/data/materias-estaticas';
import type { Metadata } from 'next';

import ComentariosNoticia from '@/components/comentarios/ComentariosNoticia';
import LeituraXp from '@/components/tigre-fc/jogador/LeituraXp';
import MateriaFx from '@/components/portal/MateriaFx';
import CapaResponsiva from '@/components/portal/CapaResponsiva';
import CompartilharMateria from '@/components/portal/CompartilharMateria';
import BannerPatrocinado from '@/components/patrocinio/BannerPatrocinado';
import VideoYoutube from '@/components/portal/VideoYoutube';
import EnqueteMateria from '@/components/portal/EnqueteMateria';
import LeituraContinua from '@/components/portal/LeituraContinua';
import { LINHA_JORNALISTA } from '@/data/expediente';
import { htmlSeguro, jsonLdSeguro } from '@/lib/html-seguro';
import { linkarElenco } from '@/lib/links-elenco';
import { assuntosDaMateria } from '@/data/assuntos';
import { materiaAuto } from '@/lib/materias-auto';
import GoogleRrm from '@/components/portal/GoogleRrm';
import ApoieChamada from '@/components/portal/ApoieChamada';
import AnuncioAdSense from '@/components/ads/AnuncioAdSense';
import CardQuemE from '@/components/tigre-fc/quem-e/CardQuemE';
import ChamadaDesafio from '@/components/portal/ChamadaDesafio';
import PartidaEncontrada from '@/components/home/PartidaEncontrada';
import { timeLd } from '@/lib/seo/organizacao';
import ProximaMateria from '@/components/portal/ProximaMateria';
import EscaleNoTigre from '@/components/portal/EscaleNoTigre';
import { sugestoesDaMateria, inserirLeiaTambem, jogadorDaMateria, dividirNoMeio } from '@/lib/sugestoes-materia';
import CardGRMateria, { ANCORA_GR } from '@/components/patrocinio/CardGRMateria';
import TravessiaGR from '@/components/patrocinio/TravessiaGR';
import { recorteJogador } from '@/data/recortes-jogadores';
import dynamic from 'next/dynamic';

// Especiais interativos: o código só carrega na matéria que usa.
const EsquadraoCs = dynamic(() => import('@/components/portal/especiais/EsquadraoCs'));

const SITE_NAME = 'Portal O Novorizontino';
const ORG_ID    = 'https://www.onovorizontino.com.br/#organization';
const LOGO_URL  = 'https://www.onovorizontino.com.br/assets/logos/LOGO%20-%20O%20NOVORIZONTINO.png';
const BYLINE    = 'Redação O Novorizontino';

export const revalidate = 60;
export const dynamicParams = true;

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPA_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const SITE_URL = 'https://www.onovorizontino.com.br';

const FALLBACK_IMAGE =
  '/img/garra-logo.png';

const headers = {
  apikey: SUPA_ANON,
  Authorization: `Bearer ${SUPA_ANON}`,
  Accept: 'application/json',
};

interface Props {
  params: Promise<{ slug: string }>;
}

async function getPost(slug: string) {
  const estatica = getMateriaEstatica(slug);
  if (estatica) return estatica;
  const auto = await materiaAuto(slug);
  if (auto) return auto;
  try {
    return await getPostBanco(slug);
  } catch {
    return null;
  }
}

async function getPostBanco(slug: string) {
  const url = `${SUPA_URL}/rest/v1/postagens?slug=eq.${encodeURIComponent(
    slug,
  )}&select=id,titulo,slug,categoria,imagem_capa,criado_em,conteudo,resumo_ia,autor_ia,fonte_nome,fonte_url&limit=1`;
  const res = await fetch(url, { signal: AbortSignal.timeout(2500), headers, next: { revalidate: 60 } });
  const data = await res.json();
  return data?.[0] ?? null;
}

async function getRelacionadas(slug: string) {
  // O banco antigo está fora do ar: as matérias do portal vêm de materias-estaticas.ts.
  // Pega 6 para sobrar 3 depois de tirar as que já aparecem no "A seguir" e no "Leia também" do meio.
  const locais = materiasRelacionadas(slug, 6);
  if (locais.length) return locais;
  const url = `${SUPA_URL}/rest/v1/postagens?status=eq.published&slug=neq.${encodeURIComponent(
    slug,
  )}&select=id,titulo,slug,imagem_capa,categoria,criado_em&order=criado_em.desc&limit=3`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2500), headers, next: { revalidate: 60 } });
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ─────────────────────────────────────────────────────────────
//  OPEN GRAPH + TWITTER CARDS COMPLETO
// ─────────────────────────────────────────────────────────────
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {
      title: 'Notícia não encontrada | Portal O Novorizontino',
      description: 'Esta notícia não está disponível.',
    };
  }

  const articleUrl = `${SITE_URL}/noticias/${post.slug}`;
  // Prévia de link (WhatsApp, Instagram, Facebook): JPG 1200×630, que todos mostram. As capas das matérias do portal
  // em /img/materias/ têm a versão "-og.jpg" ao lado (gerar junto ao publicar uma matéria nova).
  const ogLocal = post.imagem_capa && /^\/img\/materias\/[^/]+\.(webp|png|jpe?g)$/.test(post.imagem_capa)
    ? post.imagem_capa.replace(/\.(webp|png|jpe?g)$/, '-og.jpg') : null;
  const imageUrl = ogLocal ?? (post.imagem_capa || FALLBACK_IMAGE);
  const seo = post as Partial<MateriaEstatica>;
  const description =
    seo.descricao_seo ?? post.resumo_ia ?? 'Cobertura completa do Grêmio Novorizontino — O Tigre do Vale.';

  return {
    title: `${seo.titulo_seo ?? post.titulo} | Portal O Novorizontino`,
    description,
    ...(seo.palavras_chave?.length ? { keywords: seo.palavras_chave } : {}),
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: articleUrl,
    },
    authors: post.autor_ia ? [{ name: post.autor_ia }] : undefined,
    openGraph: {
      type: 'article',
      locale: 'pt_BR',
      url: articleUrl,
      siteName: 'O Novorizontino',
      title: post.titulo,
      description,
      publishedTime: post.criado_em,
      ...(seo.atualizado_em ? { modifiedTime: seo.atualizado_em } : {}),
      authors: post.autor_ia ? [post.autor_ia] : undefined,
      section: post.categoria ?? 'Notícias',
      images: [
        {
          url: imageUrl,
          ...(ogLocal ? { width: 1200, height: 630, type: 'image/jpeg' } : {}),
          alt: post.titulo,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.titulo,
      description,
      images: [imageUrl],
    },
    other: {
      'article:published_time': post.criado_em,
      'article:section': post.categoria ?? 'Notícias',
      ...(post.autor_ia && { 'article:author': post.autor_ia }),
    },
  };
}

export default async function NoticiaSlugPage({ params }: Props) {
  const { slug } = await params;

  const [post, relacionadas] = await Promise.all([getPost(slug), getRelacionadas(slug)]);

  if (!post) notFound();

  // Para o leitor seguir no portal: próxima matéria (card "A seguir"), "Leia também" no meio do texto e o jogador
  // da matéria (botão do Tigre FC). Calculado na hora; o texto da matéria não muda.
  const sug = sugestoesDaMateria(post);
  const jaSugeridas = new Set([sug.proxima?.slug, ...sug.leiaTambem.map((s) => s.slug)].filter(Boolean));
  const maisNoticias = (relacionadas ?? []).filter((r: { slug: string }) => !jaSugeridas.has(r.slug)).slice(0, 3);
  const jogador = jogadorDaMateria(post);

  const articleUrl   = `${SITE_URL}/noticias/${post.slug}`;
  const imageUrl     = post.imagem_capa || FALLBACK_IMAGE;
  // Capa de arte (com texto desenhado): o título não vai por cima dela.
  const creditoCapa = 'credito_capa' in post ? post.credito_capa ?? null : null;
  const capaArte = Boolean(post.imagem_capa && creditoCapa && /\bArte\b/i.test(creditoCapa));
  const dataISO      = post.criado_em;
  const dataFormatada = new Date(post.criado_em).toLocaleDateString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  /* ── JSON-LD: NewsArticle ─────────────────────────────────────
     Sinaliza ao Google que esta página é jornalismo com autor
     institucional — contorna a detecção de "conteúdo de baixo valor".
  ──────────────────────────────────────────────────────────────── */
  const seo = post as Partial<MateriaEstatica>;
  const ogLd = post.imagem_capa && /^\/img\/materias\/[^/]+\.(webp|png|jpe?g)$/.test(post.imagem_capa)
    ? `${SITE_URL}${post.imagem_capa.replace(/\.(webp|png|jpe?g)$/, '-og.jpg')}` : null;
  const jsonLdArticle = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    '@id': articleUrl,
    headline: post.titulo,
    name: post.titulo,
    description: seo.descricao_seo ?? post.resumo_ia ?? '',
    url: articleUrl,
    datePublished: dataISO,
    dateModified: seo.atualizado_em ?? dataISO,
    ...(seo.palavras_chave?.length ? { keywords: seo.palavras_chave.join(', ') } : {}),
    image: [
      {
        '@type': 'ImageObject',
        url: ogLd ?? imageUrl,
        width: 1200,
        height: 630,
      },
      // Fotos originais da redação: autoria e licença para o Google Imagens tratá-las como originais.
      ...(seo.fotos_originais ?? []).map((f) => ({
        '@type': 'ImageObject',
        contentUrl: `${SITE_URL}${f.src}`,
        url: `${SITE_URL}${f.src}`,
        name: f.legenda,
        caption: f.alt,
        creditText: SITE_NAME,
        creator: { '@type': 'Organization', '@id': ORG_ID, name: SITE_NAME },
        copyrightHolder: { '@id': ORG_ID },
        copyrightNotice: `© ${SITE_NAME}`,
        acquireLicensePage: `${SITE_URL}/creditos-e-direitos-de-imagem`,
        datePublished: dataISO,
        contentLocation: {
          '@type': 'Place',
          name: 'Estádio Dr. Jorge Ismael de Biasi (Jorjão)',
          address: { '@type': 'PostalAddress', addressLocality: 'Novo Horizonte', addressRegion: 'SP', addressCountry: 'BR' },
        },
      })),
    ],
    author: {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: BYLINE,
      url: SITE_URL,
    },
    // Jornalista responsável pelo portal (registro MTE no expediente): reforça a confiança (E-E-A-T) no Google.
    editor: {
      '@type': 'Person',
      '@id': `${SITE_URL}/autor/felipe-makarios#pessoa`,
      name: 'Felipe Makarios',
      jobTitle: 'Jornalista responsável',
      image: `${SITE_URL}/img/autor/felipe-makarios.webp`,
      url: `${SITE_URL}/autor/felipe-makarios`,
    },
    publisher: {
      '@type': 'NewsMediaOrganization',
      '@id': ORG_ID,
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: LOGO_URL,
        width: 512,
        height: 512,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    articleSection: post.categoria ?? 'Notícias',
    // Liga a matéria à entidade do time (Wikipedia + site oficial) para o Google entender de quem se fala.
    about: timeLd,
    inLanguage: 'pt-BR',
    isAccessibleForFree: true,
  };

  /* ── JSON-LD: FAQPage (só quando a matéria traz as perguntas no próprio texto) ── */
  const jsonLdFaq = seo.faq?.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: seo.faq.map((q) => ({
          '@type': 'Question',
          name: q.pergunta,
          acceptedAnswer: { '@type': 'Answer', text: q.resposta },
        })),
      }
    : null;

  /* ── JSON-LD: BreadcrumbList ─────────────────────────────────── */
  const jsonLdBreadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',      item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Notícias',  item: `${SITE_URL}/noticias` },
      { '@type': 'ListItem', position: 3, name: post.titulo, item: articleUrl },
    ],
  };

  const corpo = dividirNoMeio(inserirLeiaTambem(linkarElenco(desligarLinksAgendados(htmlSeguro(post.conteudo))), sug.leiaTambem));
  return (
    <article className="min-h-screen bg-[#050505] text-white selection:bg-yellow-500 selection:text-black">
      <GoogleRrm />

      {/* ── JSON-LD injetado no <head> via RSC ── */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdSeguro(jsonLdArticle) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdSeguro(jsonLdBreadcrumb) }}
      />
      {jsonLdFaq && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdSeguro(jsonLdFaq) }}
        />
      )}

      {/* ── Breadcrumb visual ──────────────────────────────────── */}
      <nav
        aria-label="Breadcrumb"
        className="bg-[#050505] border-b border-white/5 px-4 py-2.5"
      >
        <ol className="max-w-5xl mx-auto flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-zinc-600 flex-wrap">
          <li>
            <Link href="/" className="hover:text-[#F5C400] transition-colors">Home</Link>
          </li>
          <li aria-hidden="true" className="text-zinc-800">›</li>
          <li>
            <Link href="/noticias" className="hover:text-[#F5C400] transition-colors">Notícias</Link>
          </li>
          <li aria-hidden="true" className="text-zinc-800">›</li>
          <li className="text-zinc-400 truncate max-w-[200px] sm:max-w-xs md:max-w-sm" aria-current="page">
            {post.categoria ?? 'Artigo'}
          </li>
        </ol>
      </nav>

      {capaArte ? (
        /* Capa de ARTE (já traz título e ficha desenhados): a arte aparece inteira e o título vem embaixo,
           para o texto do portal nunca ficar por cima do texto da arte. */
        <header className="relative w-full bg-[#050505]">
          <div className="absolute inset-x-0 top-0 z-10 h-[3px] bg-[#F5C400]" />
          <div className="mx-auto max-w-5xl md:px-8 md:pt-6">
            <figure className="relative">
              <picture>
                {'capa_mobile' in post && post.capa_mobile && <source media="(max-width: 639px)" srcSet={post.capa_mobile} />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.imagem_capa || FALLBACK_IMAGE} alt={post.titulo} fetchPriority="high" decoding="async"
                  className="block h-auto w-full md:rounded-sm" />
              </picture>
              <figcaption className="px-5 pt-2 text-right text-[10px] font-bold text-zinc-500 md:px-0">{creditoCapa}</figcaption>
            </figure>
          </div>
          <div className="mx-auto flex max-w-5xl flex-col px-5 pb-10 pt-6 md:px-8 md:pb-14">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="bg-[#F5C400] px-3 py-1 text-[10px] font-black uppercase italic tracking-wider text-black">
              {post.categoria || 'TIGRE'}
            </span>
            <span className="border border-white/20 bg-black/40 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white/80 backdrop-blur">
              {Math.max(2, Math.round(((post.conteudo ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).length) / 200))} min de leitura
            </span>
          </div>
          <h1 className="max-w-4xl text-3xl font-black uppercase italic leading-[0.95] tracking-tighter text-white md:text-5xl">
            {post.titulo}
          </h1>
          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-widest">
            <span className="text-zinc-300">{dataFormatada}</span>
            <span className="text-zinc-600">·</span>
            <span className="text-zinc-400">Por {BYLINE}</span>
            <span className="text-zinc-600">·</span>
            <Link href="/autor/felipe-makarios" className="text-zinc-400 hover:text-[#F5C400]">Edição: Felipe Makarios</Link>
          </div>
          </div>
        </header>
      ) : (
        /* Hero cinematográfico — foto do tema em tela cheia, título sobreposto */
        <header className="relative w-full overflow-hidden bg-[#050505]" style={{ minHeight: 'min(78vh, 640px)' }}>
          <CapaResponsiva
            src={post.imagem_capa || FALLBACK_IMAGE}
            mobile={'capa_mobile' in post ? post.capa_mobile : null}
            alt={post.titulo}
            foco={'foco' in post && post.foco ? post.foco : 'center 22%'}
            externa={Boolean(post.imagem_capa && /^https?:/.test(post.imagem_capa))}
          />
          {'credito_capa' in post && post.credito_capa && (
            <p className="absolute right-3 top-3 z-20 max-w-[70%] rounded bg-black/60 px-2 py-1 text-right text-[10px] font-bold leading-tight text-zinc-300 backdrop-blur-sm">
              {post.credito_capa}
            </p>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/55 to-[#050505]/10" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/70 via-transparent to-transparent" />
          <div className="absolute inset-x-0 top-0 h-[3px] bg-[#F5C400]" />

          <div className="relative z-10 mx-auto flex max-w-5xl flex-col justify-end px-5 pb-10 pt-40 md:px-8 md:pb-14" style={{ minHeight: 'min(78vh, 640px)' }}>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="bg-[#F5C400] px-3 py-1 text-[10px] font-black uppercase italic tracking-wider text-black">
                {post.categoria || 'TIGRE'}
              </span>
              <span className="border border-white/20 bg-black/40 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white/80 backdrop-blur">
                {Math.max(2, Math.round(((post.conteudo ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).length) / 200))} min de leitura
              </span>
            </div>
            <h1 className="max-w-4xl text-4xl font-black uppercase italic leading-[0.95] tracking-tighter text-white drop-shadow-[0_4px_24px_rgba(0,0,0,.7)] md:text-6xl">
              {post.titulo}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-widest">
              <span className="text-zinc-300">{dataFormatada}</span>
              <span className="text-zinc-600">·</span>
              <span className="text-zinc-400">Por {BYLINE}</span>
              <span className="text-zinc-600">·</span>
              <Link href="/autor/felipe-makarios" className="text-zinc-400 hover:text-[#F5C400]">Edição: Felipe Makarios</Link>
            </div>
          </div>
        </header>
      )}

      {/* Conteúdo */}
      <div className="max-w-3xl mx-auto px-4 py-10 md:py-14">
        {post.resumo_ia && (
          <p className="text-zinc-300 text-lg leading-relaxed border-l-4 border-[#F5C400] pl-5 mb-10 font-medium">
            {post.resumo_ia}
          </p>
        )}

        {'video_youtube' in post && post.video_youtube && (
          <VideoYoutube id={post.video_youtube} titulo={post.titulo} aoVivo={Boolean(post.video_ao_vivo)} />
        )}

        {/* Texto dividido no meio para o card da GR Imports (2º Patrocinador Oficial; espaço só dela) */}
        {corpo[0] && <div className={PROSA} dangerouslySetInnerHTML={{ __html: corpo[0] }} />}
        <CardGRMateria pagina={post.slug} />
        <TravessiaGR ancora={ANCORA_GR} pagina={post.slug} />
        {corpo[1] && <div className={PROSA} dangerouslySetInnerHTML={{ __html: corpo[1] }} />}
        <AnuncioAdSense espaco="materia" />
        {seo.enquete && <EnqueteMateria slug={post.slug} pergunta={seo.enquete.pergunta} opcoes={seo.enquete.opcoes} />}
        <MateriaFx />
        {'especial' in post && post.especial === 'esquadrao-cs' && <EsquadraoCs />}
        <LeituraXp slug={post.slug} />

        {/* Da matéria para o jogo: o jogador de quem a matéria fala, já escalado no Tigre FC */}
        {jogador && (
          <EscaleNoTigre origem={post.slug} id={jogador.id} nome={jogador.nome} posicao={jogador.posicao}
            foto={recorteJogador(jogador.id) ?? undefined} />
        )}

        <div className="mt-6">
          <CompartilharMateria
            titulo={post.titulo}
            categoria={post.categoria ?? 'Notícias'}
            url={`${SITE_URL}/noticias/${post.slug}`}
            capa={post.imagem_capa || FALLBACK_IMAGE}
            capaMobile={'capa_mobile' in post ? post.capa_mobile : null}
            credito={'credito_capa' in post ? post.credito_capa : null}
          />
        </div>

        {/* "A seguir": a próxima matéria do mesmo assunto abre sozinha em 8 s (com botão para cancelar) */}
        {sug.proxima && (
          <ProximaMateria origem={post.slug} slug={sug.proxima.slug} titulo={sug.proxima.titulo}
            categoria={sug.proxima.categoria} capa={sug.proxima.capa} />
        )}

        <ApoieChamada />

        {/* Desafio das 7 pistas: leva o leitor para mais matérias */}
        <ChamadaDesafio slug={post.slug} className="mt-8" />

        {/* Da matéria para o jogo: o desafio diário do Tigre FC */}
        <CardQuemE variante="materia" origem={post.slug} />

        <BannerPatrocinado espaco="banner-portal" className="mt-8" />

        {post.fonte_nome && (
          <div className="mt-10 pt-6 border-t border-white/5 text-xs text-zinc-600 font-bold uppercase tracking-widest">
            Fonte:{' '}
            {post.fonte_url ? (
              <a
                href={post.fonte_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F5C400] hover:underline"
              >
                {post.fonte_nome}
              </a>
            ) : (
              post.fonte_nome
            )}
          </div>
        )}

        <p className={`${post.fonte_nome ? 'mt-3' : 'mt-10 pt-6 border-t border-white/5'} text-[11px] text-zinc-600 font-bold uppercase tracking-widest`}>
          {LINHA_JORNALISTA} ·{' '}
          <Link href="/expediente-portal-o-novorizontino" className="text-zinc-500 hover:text-[#F5C400]">Expediente</Link>
        </p>

        <div className="mt-12">
          <Link
            href="/noticias"
            className="flex items-center gap-2 text-zinc-500 hover:text-[#F5C400] text-[10px] font-black uppercase tracking-[0.3em] transition-all group w-fit"
          >
            <span className="transition-transform group-hover:-translate-x-1">←</span>
            TODAS AS NOTÍCIAS
          </Link>
        </div>
      </div>

      {/* Assuntos da matéria (páginas de tema) */}
      {(() => {
        const ass = assuntosDaMateria({ titulo: post.titulo, resumo_ia: post.resumo_ia, categoria: post.categoria, palavras_chave: seo.palavras_chave });
        return ass.length ? (
          <nav aria-label="Assuntos" className="mx-auto flex max-w-3xl flex-wrap gap-2 px-4 pb-6">
            <span className="w-full text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Assuntos</span>
            {ass.map((a) => <Link key={a.slug} href={`/assunto/${a.slug}`} className="rounded-full border border-white/15 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-zinc-300 hover:border-[#F5C400] hover:text-[#F5C400]">{a.nome}</Link>)}
          </nav>
        ) : null;
      })()}

      {/* Comentários */}
      <div id="comentarios" />
      <ComentariosNoticia slug={post.slug} />

      <div className="mx-auto max-w-3xl px-4">
        <AnuncioAdSense espaco="materiaFim" />
      </div>

      {/* Relacionadas */}
      {maisNoticias.length > 0 && (
        <div className="border-t border-white/5 bg-zinc-900/20 py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-[#F5C400] text-[10px] font-black uppercase tracking-[0.5em] mb-8">
              Mais notícias do Tigre
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {maisNoticias.map((rel: any) => (
                <Link
                  key={rel.id ?? rel.slug}
                  href={`/noticias/${rel.slug}`}
                  className="group flex flex-col bg-zinc-900/50 border border-white/5 hover:border-[#F5C400]/30 rounded-xl overflow-hidden transition-all duration-300"
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-zinc-800">
                    <Image
                      src={rel.imagem_capa || FALLBACK_IMAGE}
                      alt={rel.titulo}
                      fill
                      className="object-cover opacity-70 group-hover:opacity-100 transition-opacity duration-500"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[#F5C400] text-[9px] font-black uppercase tracking-widest">
                      {rel.categoria || 'TIGRE'}
                    </span>
                    <h3 className="text-white font-black uppercase italic text-sm leading-tight mt-1 group-hover:text-[#F5C400] transition-colors line-clamp-2 tracking-tight">
                      {rel.titulo}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
          {/* Leitura contínua: a próxima matéria carrega aqui embaixo */}
      <LeituraContinua slug={post.slug} titulo={post.titulo} />
      {/* Convite do Tigre FC depois da leitura: abre quando o leitor chega aos comentários e já passou 20 s na página */}
      <PartidaEncontrada gatilho="comentarios" minimoMs={20000} />
    </article>
  );
}

const PROSA = `materia prose prose-invert prose-lg max-w-none
  prose-headings:font-black prose-headings:uppercase prose-headings:italic prose-headings:tracking-tighter
  prose-h2:text-[#F5C400] prose-h2:text-2xl prose-h2:mt-10
  prose-h3:text-white prose-h3:text-xl
  prose-p:text-zinc-300 prose-p:leading-relaxed
  prose-strong:text-white prose-strong:font-black
  prose-a:text-[#F5C400] prose-a:no-underline hover:prose-a:underline
  prose-blockquote:border-[#F5C400] prose-blockquote:text-zinc-300
  prose-img:rounded-xl`;
