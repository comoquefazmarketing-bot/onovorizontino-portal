// Server Component — manchete da home com a matéria mais recente.
// Duas composições:
//  · capa de FOTO: o título vai sobre a imagem, com gradiente (padrão de portal esportivo);
//  · capa de ARTE (já traz título e ficha desenhados): a arte aparece inteira e o título vai num painel ao lado
//    (computador) ou embaixo (celular). Assim o texto do portal nunca fica por cima do texto da arte.
import Image from 'next/image';
import Link from 'next/link';
import { timeAgo, catBadgeClass } from '@/lib/portal/format';
import { mancheteDaHome, capaComTexto, type MateriaHome } from '@/lib/portal/home-materias';
import CapaResponsiva from '@/components/portal/CapaResponsiva';

const FALLBACK  = '/jorjao.webp';
const FALLBACK_BLUR = 'data:image/webp;base64,UklGRpoAAABXRUJQVlA4II4AAAAwBACdASoYABAAPu1iqU2ppaOiMAgBMB2JaABVI4ekPro8L9vLWGmgjAAA/pG+NS/QScPtjiatofCoXvpYHqdLRBHFA0CavAyGvk6U/qeb58EEZLA50w3ubrMKQ3r+p7ZnRCDO0MIBIB5+Ycf+zk3iFXLpa29neVGLSHvndxwUUumbytgARfQ9SgsyywAA';

function Rodape({ post }: { post: MateriaHome }) {
  return (
    <div className="mt-5 flex items-center gap-4">
      <Link
        href={`/noticias/${post.slug}`}
        className="inline-flex items-center gap-2 bg-gold px-5 py-2.5 font-body text-[11px] font-black uppercase tracking-widest text-black
          transition-all duration-200 hover:brightness-110 hover:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 rounded-sm"
      >
        Leia a matéria
        <span aria-hidden="true">→</span>
      </Link>
      <span className="font-body text-[11px] text-white/40">{timeAgo(post.criado_em)}</span>
    </div>
  );
}

function ManchetePorCimaDaFoto({ post }: { post: MateriaHome | null }) {
  return (
    <section className="relative w-full overflow-hidden" style={{ height: 'clamp(420px, 65vh, 720px)' }}>
      {/* Sem foco definido, privilegia a parte de cima (rostos) em vez do centro */}
      <CapaResponsiva
        src={post?.imagem_capa || FALLBACK}
        mobile={post?.capa_mobile}
        alt={post?.titulo ?? 'O Novorizontino'}
        foco={post?.foco}
        externa={Boolean(post?.imagem_capa && /^https?:/.test(post.imagem_capa))}
        placeholderBlur={post?.imagem_capa ? undefined : FALLBACK_BLUR}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/70 to-black/20 pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent pointer-events-none" />

      <div className="absolute inset-0 flex flex-col justify-end p-6 sm:justify-between md:p-12">
        <span className="hidden sm:block font-body text-[10px] font-black uppercase tracking-[0.4em] text-white/50">
          Portal da torcida
        </span>
        {post ? (
          <div className="max-w-2xl">
            {post.categoria && (
              <span className={`mb-3 inline-block rounded px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest ${catBadgeClass(post.categoria)}`}>
                {post.categoria}
              </span>
            )}
            <h2 className="font-display text-3xl font-black italic uppercase leading-tight text-white line-clamp-3 [overflow-wrap:break-word] md:text-5xl lg:text-6xl">
              {post.titulo}
            </h2>
            {post.resumo_ia && (
              <p className="mt-3 hidden font-body text-sm leading-relaxed text-white/60 line-clamp-2 md:block max-w-xl">{post.resumo_ia}</p>
            )}
            <Rodape post={post} />
          </div>
        ) : (
          <div className="max-w-xl">
            <p className="font-display text-[10px] font-black uppercase tracking-[0.5em] text-gold mb-3">O Novorizontino</p>
            <h2 className="font-display text-4xl md:text-6xl font-black italic uppercase leading-tight text-white">
              A voz da<br />torcida aurinegra
            </h2>
          </div>
        )}
      </div>
    </section>
  );
}

function MancheteComArte({ post }: { post: MateriaHome }) {
  const externa = /^https?:/.test(post.imagem_capa ?? '');
  return (
    <section className="w-full bg-bg">
      <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-[3fr_2fr] lg:px-4 lg:pt-6">
        {/* A arte inteira, sem nada por cima */}
        <Link href={`/noticias/${post.slug}`} aria-label={post.titulo}
          className="group relative block w-full overflow-hidden bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
          style={{ aspectRatio: '16/9' }}>
          <Image src={post.imagem_capa!} alt={post.titulo} fill priority unoptimized={externa}
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.02] motion-reduce:transition-none" />
        </Link>

        {/* Painel do título */}
        <div className="relative flex flex-col justify-center border-b border-white/5 bg-panel px-5 pb-7 pt-5 md:px-8 lg:border-b-0 lg:border-l-4 lg:border-l-gold lg:py-8">
          <span className="mb-3 hidden font-body text-[10px] font-black uppercase tracking-[0.4em] text-white/40 lg:block">
            Manchete
          </span>
          {post.categoria && (
            <span className={`mb-3 inline-block self-start rounded px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest ${catBadgeClass(post.categoria)}`}>
              {post.categoria}
            </span>
          )}
          <h2 className="font-display text-[1.65rem] font-black italic uppercase leading-[1.05] text-white [overflow-wrap:break-word] md:text-4xl lg:text-[2.6rem]">
            <Link href={`/noticias/${post.slug}`} className="hover:text-gold transition-colors">{post.titulo}</Link>
          </h2>
          {post.resumo_ia && (
            <p className="mt-3 font-body text-sm leading-relaxed text-white/60 line-clamp-3">{post.resumo_ia}</p>
          )}
          <Rodape post={post} />
        </div>
      </div>
    </section>
  );
}

/** Faixa acima da manchete fixada: deixa claro que é a notícia do momento. */
function Selo({ texto }: { texto: string }) {
  return (
    <div className="w-full bg-gold">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-black/60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-black" />
        </span>
        <span className="font-body text-[11px] font-black uppercase tracking-[0.3em] text-black">{texto}</span>
      </div>
    </div>
  );
}

export default async function HomeHero() {
  const { post, selo } = await mancheteDaHome();
  const manchete = post?.imagem_capa && capaComTexto(post) ? <MancheteComArte post={post} /> : <ManchetePorCimaDaFoto post={post ?? null} />;
  return selo ? <>{<Selo texto={selo} />}{manchete}</> : manchete;
}
