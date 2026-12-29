// src/app/noticias/page.tsx
import Image from 'next/image';
import Link from 'next/link';
import { Fragment, Suspense } from 'react';
import type { Metadata } from 'next';
import { OG_PADRAO } from '@/lib/seo/og';
import BuscaNoticia from '@/components/portal/BuscaNoticia';
import { todasMaterias } from '@/lib/materias-auto';
import AnuncioAdSense from '@/components/ads/AnuncioAdSense';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Notícias do Novorizontino | Campeão da Série B, Série A 2027',
  description: 'Todas as notícias do Novorizontino: título da Série B 2026, parceria com a FURIA e a preparação para Paulistão e Série A 2027.',
  // Filtros e buscas (?categoria, ?q) apontam para a lista principal, sem duplicar páginas no Google.
  alternates: { canonical: 'https://www.onovorizontino.com.br/noticias' },
  openGraph: {
    title: 'Notícias do FURIA Novorizontino',
    description: 'Todas as notícias do Tigre: mercado, Paulistão 2027 e Série A.',
    url: 'https://www.onovorizontino.com.br/noticias',
    type: 'website',
    locale: 'pt_BR',
    siteName: 'O Novorizontino',
    images: [OG_PADRAO],
  },
  twitter: { card: 'summary_large_image', images: [OG_PADRAO.url] },
};

const SUPA_URL  = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPA_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const CATEGORIAS = ['Todas', 'Copa Sul-Sudeste', 'Mercado', 'Crônica', 'Análise Tática', 'Pré-Jogo', 'Destaque', 'Resultados', 'Análises', 'Opinião', 'Base'];

const POR_VEZ = 24;

export default async function NoticiasPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string; q?: string; ate?: string }>;
}) {
  const { categoria, q, ate } = await searchParams;
  const query = q?.trim() ?? '';

  let url = `${SUPA_URL}/rest/v1/postagens?select=id,titulo,slug,categoria,imagem_capa,criado_em,resumo_ia,autor_ia&order=criado_em.desc&limit=40`;

  if (categoria && categoria !== 'Todas') {
    url += `&categoria=eq.${encodeURIComponent(categoria)}`;
  }

  if (query) {
    url += `&titulo=ilike.${encodeURIComponent(`*${query}*`)}`;
  }

  let postagens: any[] = [];
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2500),
      headers: {
        apikey:        SUPA_ANON,
        Authorization: `Bearer ${SUPA_ANON}`,
      },
      cache: 'no-store',
    });
    const data = await res.json();
    postagens = Array.isArray(data) ? data : [];
  } catch {
    postagens = [];
  }

  // Matérias publicadas no código entram na lista mesmo se o banco estiver fora
  const estaticas = (await todasMaterias()).filter((m) =>
    (!categoria || categoria === 'Todas' || m.categoria === categoria) &&
    (!query || m.titulo.toLowerCase().includes(query.toLowerCase())),
  );
  const slugsBanco = new Set(postagens.map((p) => p.slug));
  postagens = [...estaticas.filter((m) => !slugsBanco.has(m.slug)), ...postagens]
    .sort((a, b) => new Date(b.criado_em).getTime() - new Date(a.criado_em).getTime());

  // Mostra aos poucos: a lista inteira passava de 70 telas no celular
  const visiveis = Math.max(POR_VEZ, Number(ate) || 0);
  const mais = new URLSearchParams({ ...(categoria ? { categoria } : {}), ...(query ? { q: query } : {}), ate: String(visiveis + POR_VEZ) });

  return (
    <main className="min-h-screen bg-black text-white pb-24 selection:bg-yellow-500">

      {/* Cabeçalho */}
      <div className="border-b border-zinc-900 py-6 px-4 md:py-16 bg-gradient-to-b from-yellow-500/5 to-transparent">
        <div className="max-w-7xl mx-auto">
          <Link href="/" className="hidden md:inline-flex items-center gap-2 text-zinc-600 hover:text-yellow-500 text-[10px] font-black uppercase tracking-widest mb-6 transition-colors group">
            <span className="group-hover:-translate-x-1 transition-transform duration-200">←</span>
            Voltar ao início
          </Link>
          <span className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.5em] mb-4 hidden md:block">
            Portal O Novorizontino
          </span>
          <h1 className="text-4xl md:text-8xl font-black uppercase italic leading-[0.8] tracking-tighter">
            RADAR <span className="text-yellow-500">TIGRE</span>
          </h1>
          <p className="text-zinc-400 mt-2 text-xs font-medium md:mt-4 md:text-sm md:uppercase md:tracking-widest">
            Cobertura independente · {postagens.length} matéria{postagens.length !== 1 ? 's' : ''}
            {query && <> · busca: "<span className="text-yellow-500">{query}</span>"</>}
          </p>
        </div>
      </div>

      {/* Filtros + busca */}
      <div className="sticky top-[var(--shell-top)] z-40 bg-black/90 backdrop-blur-md border-b border-zinc-800 py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-col-reverse gap-3 md:flex-row md:items-center">
          {/* Categorias — scroll horizontal */}
          <div className="flex gap-3 overflow-x-auto no-scrollbar min-w-0 md:flex-1">
            {CATEGORIAS.map((cat) => {
              const ativo = (!categoria && cat === 'Todas') || categoria === cat;
              const href = cat === 'Todas'
                ? (query ? `/noticias?q=${encodeURIComponent(query)}` : '/noticias')
                : `/noticias?categoria=${encodeURIComponent(cat)}${query ? `&q=${encodeURIComponent(query)}` : ''}`;
              return (
                <Link
                  key={cat}
                  href={href}
                  className={`flex min-h-11 flex-shrink-0 items-center px-4 text-[11px] md:min-h-9 md:px-5 md:text-[10px] font-black uppercase tracking-widest transition-all rounded-full border ${
                    ativo
                      ? 'bg-yellow-500 border-yellow-500 text-black shadow-[0_0_16px_rgba(245,196,0,0.25)]'
                      : 'border-zinc-700 text-zinc-300 hover:border-yellow-500 hover:text-yellow-500'
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>

          {/* Campo de busca */}
          <div className="flex-shrink-0">
            <Suspense fallback={
              <div className="h-9 w-48 rounded-full border border-white/10 bg-white/5 animate-pulse" />
            }>
              <BuscaNoticia />
            </Suspense>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 mt-4 md:mt-12">
        {postagens.length === 0 ? (
          <div className="text-center py-32 opacity-20">
            <p className="text-2xl font-black uppercase italic">
              {query ? `Nenhum resultado para "${query}"` : 'Nenhuma matéria encontrada'}
            </p>
            {query && (
              <Link href="/noticias" className="mt-4 inline-block text-xs text-yellow-500 font-bold uppercase tracking-widest hover:underline">
                Limpar busca
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8">
            {postagens.slice(0, visiveis).map((post, index) => (
              <Fragment key={post.id}>
              {/* Um bloco de anúncio depois do 6º card, ocupando a linha inteira (só com o AdSense ligado). */}
              {index === 6 && <AnuncioAdSense espaco="lista" className="col-span-full" />}
              <Link
                href={`/noticias/${post.slug}`}
                className={`group flex ${index === 0 ? 'flex-col' : 'flex-row md:flex-col'} bg-zinc-900/20 border border-zinc-800/50 hover:border-yellow-500/50 transition-all duration-500 rounded-2xl overflow-hidden`}
              >
                <div className={`relative overflow-hidden ${index === 0 ? 'aspect-video' : 'w-[38%] shrink-0 md:aspect-video md:w-full'}`}>
                  <Image
                    src={post.imagem_capa || '/jorjao.webp'}
                    alt={post.titulo}
                    fill
                    loading={index < 6 ? 'eager' : 'lazy'}
                    className="object-cover transition-transform duration-700 group-hover:scale-110 md:grayscale-[50%] md:group-hover:grayscale-0"
                    unoptimized
                  />
                  <div className={`absolute top-4 left-4 ${index === 0 ? '' : 'max-md:hidden'}`}>
                    <span className="bg-yellow-500 text-black text-[9px] font-black px-2 py-1 uppercase italic">
                      {post.categoria || 'TIGRE'}
                    </span>
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 md:gap-4 md:p-6">
                  <h2 className={`text-white font-black uppercase italic ${index === 0 ? 'text-xl leading-tight' : 'text-[15px] leading-snug md:text-xl md:leading-tight'} group-hover:text-yellow-500 transition-colors line-clamp-3`}>
                    {post.titulo}
                  </h2>

                  {post.resumo_ia && (
                    <p className={`text-zinc-400 text-sm leading-relaxed line-clamp-2 ${index === 0 ? '' : 'max-md:hidden'}`}>
                      {post.resumo_ia}
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-auto md:border-t md:border-zinc-800/50 md:pt-6">
                    <span className="text-zinc-400 text-[11px] font-bold uppercase tracking-widest">
                      {new Date(post.criado_em).toLocaleDateString('pt-BR', {
                        timeZone: 'America/Sao_Paulo',
                        day: '2-digit', month: 'short', timeZone: 'America/Sao_Paulo',
                      })}
                    </span>
                    <span className="max-md:hidden text-yellow-500/50 group-hover:text-yellow-500 transition-colors text-xs font-black">
                      LEIA MAIS +
                    </span>
                  </div>
                </div>
              </Link>
              </Fragment>
            ))}
          </div>
        )}

        {postagens.length > visiveis && (
          <Link href={`/noticias?${mais}`} scroll={false}
            className="mx-auto mt-8 flex min-h-12 max-w-sm items-center justify-center rounded-xl bg-yellow-500 px-6 text-xs font-black uppercase tracking-widest text-black hover:bg-white">
            Mostrar mais matérias
          </Link>
        )}

        {/* Botão voltar home */}
        <div className="mt-10 md:mt-20 flex justify-center">
          <Link
            href="/"
            className="flex items-center gap-3 text-zinc-500 hover:text-yellow-500 text-[10px] font-black uppercase tracking-[0.3em] transition-all group"
          >
            <span className="transition-transform group-hover:-translate-x-2">←</span>
            VOLTAR PARA O INÍCIO
          </Link>
        </div>
      </div>
    </main>
  );
}
