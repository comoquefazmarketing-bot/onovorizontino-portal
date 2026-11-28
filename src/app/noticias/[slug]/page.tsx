import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getMateriaEstatica } from '@/data/materias-estaticas';
import type { Metadata } from 'next';

import VoltarNoticias from '@/components/layout/VoltarNoticias';
import ComentariosNoticia from '@/components/comentarios/ComentariosNoticia';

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
  'https://whoglnpvqjbaczgnebbn.supabase.co/storage/v1/object/public/imagens-portal/GARRA%20LOGO.png';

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
  const res = await fetch(url, { headers, next: { revalidate: 60 } });
  const data = await res.json();
  return data?.[0] ?? null;
}

async function getRelacionadas(slug: string) {
  const url = `${SUPA_URL}/rest/v1/postagens?status=eq.published&slug=neq.${encodeURIComponent(
    slug,
  )}&select=id,titulo,slug,imagem_capa,categoria,criado_em&order=criado_em.desc&limit=3`;
  try {
    const res = await fetch(url, { headers, next: { revalidate: 60 } });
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
  const imageUrl = post.imagem_capa || FALLBACK_IMAGE;
  const description =
    post.resumo_ia ?? 'Cobertura completa do Grêmio Novorizontino — O Tigre do Vale.';

  return {
    title: `${post.titulo} | Portal O Novorizontino`,
    description,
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
      authors: post.autor_ia ? [post.autor_ia] : undefined,
      section: post.categoria ?? 'Notícias',
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: post.titulo,
          type: 'image/png',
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

  const articleUrl   = `${SITE_URL}/noticias/${post.slug}`;
  const imageUrl     = post.imagem_capa || FALLBACK_IMAGE;
  const dataISO      = post.criado_em;
  const dataFormatada = new Date(post.criado_em).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  /* ── JSON-LD: NewsArticle ─────────────────────────────────────
     Sinaliza ao Google que esta página é jornalismo com autor
     institucional — contorna a detecção de "conteúdo de baixo valor".
  ──────────────────────────────────────────────────────────────── */
  const jsonLdArticle = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    '@id': articleUrl,
    headline: post.titulo,
    name: post.titulo,
    description: post.resumo_ia ?? '',
    url: articleUrl,
    datePublished: dataISO,
    dateModified: dataISO,
    image: {
      '@type': 'ImageObject',
      url: imageUrl,
      width: 1200,
      height: 630,
    },
    author: {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: BYLINE,
      url: SITE_URL,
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
    inLanguage: 'pt-BR',
    isAccessibleForFree: true,
  };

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

  return (
    <article className="min-h-screen bg-[#050505] text-white selection:bg-yellow-500 selection:text-black">

      {/* ── JSON-LD injetado no <head> via RSC ── */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdArticle) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdBreadcrumb) }}
      />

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

      {/* Hero — título à esquerda, imagem à direita com fade */}
      <div className="relative w-full overflow-hidden bg-[#050505]" style={{ minHeight: '340px' }}>

        {/* Imagem — metade direita, fade para a esquerda */}
        <div className="absolute inset-y-0 right-0 w-full md:w-3/5 lg:w-1/2">
          <Image
            src={post.imagem_capa || FALLBACK_IMAGE}
            alt={post.titulo}
            fill
            priority
            unoptimized
            className="object-cover object-center"
            sizes="(max-width: 768px) 100vw, 55vw"
          />
          {/* Fade da direita para a esquerda */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-[#050505]/70 to-transparent" />
          {/* Fade inferior */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505]/80 via-transparent to-transparent" />
        </div>

        {/* Conteúdo — lado esquerdo */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 md:px-12 py-10 md:py-16 flex flex-col justify-end md:w-3/5 lg:w-1/2">

          {/* Voltar */}
          <div className="mb-6">
            <VoltarNoticias />
          </div>

          <span className="bg-[#F5C400] text-black text-[9px] font-black px-3 py-1 uppercase tracking-tighter italic mb-4 inline-block self-start">
            {post.categoria || 'TIGRE'}
          </span>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-black uppercase italic leading-[1.05] tracking-tighter text-white">
            {post.titulo}
          </h1>

          <div className="flex items-center gap-4 mt-5 flex-wrap">
            <span className="text-zinc-400 text-xs font-bold uppercase tracking-widest">
              {dataFormatada}
            </span>
            <span className="text-zinc-700">·</span>
            <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest">
              Por {BYLINE}
            </span>
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="max-w-3xl mx-auto px-4 py-12">
        {post.resumo_ia && (
          <p className="text-zinc-300 text-lg leading-relaxed border-l-4 border-[#F5C400] pl-5 mb-10 font-medium">
            {post.resumo_ia}
          </p>
        )}

        <div
          className="prose prose-invert prose-lg max-w-none
            prose-headings:font-black prose-headings:uppercase prose-headings:italic prose-headings:tracking-tighter
            prose-h2:text-[#F5C400] prose-h2:text-2xl prose-h2:mt-10
            prose-h3:text-white prose-h3:text-xl
            prose-p:text-zinc-300 prose-p:leading-relaxed
            prose-strong:text-white prose-strong:font-black
            prose-a:text-[#F5C400] prose-a:no-underline hover:prose-a:underline
            prose-blockquote:border-[#F5C400] prose-blockquote:text-zinc-300
            prose-img:rounded-xl"
          dangerouslySetInnerHTML={{ __html: post.conteudo ?? '' }}
        />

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

      {/* Comentários */}
      <ComentariosNoticia postagemId={post.id} />

      {/* Relacionadas */}
      {relacionadas?.length > 0 && (
        <div className="border-t border-white/5 bg-zinc-900/20 py-16 px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-[#F5C400] text-[10px] font-black uppercase tracking-[0.5em] mb-8">
              Leia Também
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relacionadas.map((rel: any) => (
                <Link
                  key={rel.id}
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
    </article>
  );
}
