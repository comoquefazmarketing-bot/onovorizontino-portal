// Página de assunto: todas as matérias de um tema, com dados estruturados de coleção para o Google.
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ASSUNTOS, assuntoPorSlug, materiasDoAssunto } from '@/data/assuntos';
import ListaMaterias from '@/components/portal/ListaMaterias';
import { jsonLdSeguro } from '@/lib/html-seguro';

const SITE = 'https://www.onovorizontino.com.br';
export const revalidate = 600;
export function generateStaticParams() { return ASSUNTOS.map((a) => ({ slug: a.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = assuntoPorSlug((await params).slug);
  if (!a) return {};
  const titulo = `${a.nome}: notícias do FURIA Novorizontino | O Novorizontino`;
  return { title: titulo, description: a.descricao, alternates: { canonical: `${SITE}/assunto/${a.slug}` }, ...compartilhamento({ titulo, descricao: a.descricao, url: `${SITE}/assunto/${a.slug}` }) };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const a = assuntoPorSlug((await params).slug);
  if (!a) notFound();
  const materias = materiasDoAssunto(a);
  const ld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: a.nome, description: a.descricao, url: `${SITE}/assunto/${a.slug}`,
    mainEntity: { '@type': 'ItemList', itemListElement: materias.slice(0, 30).map((m, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/noticias/${m.slug}`, name: m.titulo })) },
  };
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(ld) }} />
      <div className="mx-auto max-w-5xl px-4 pt-10">
        <nav className="text-[11px] font-bold uppercase tracking-widest text-zinc-500"><Link href="/assunto" className="hover:text-[#F5C400]">Assuntos</Link> / {a.nome}</nav>
        <h1 className="mt-2 text-4xl font-black uppercase italic tracking-tighter md:text-6xl">{a.nome}</h1>
        <p className="mt-3 max-w-2xl text-zinc-400">{a.descricao}</p>
        <p className="mt-2 text-[11px] font-black uppercase tracking-widest text-[#F5C400]">{materias.length} {materias.length === 1 ? 'matéria' : 'matérias'}</p>
        <div className="mt-8"><ListaMaterias materias={materias} /></div>
        <div className="mt-12 flex flex-wrap gap-2">
          {ASSUNTOS.filter((x) => x.slug !== a.slug).map((x) => (
            <Link key={x.slug} href={`/assunto/${x.slug}`} className="rounded-full border border-white/15 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-zinc-300 hover:border-[#F5C400] hover:text-[#F5C400]">{x.nome}</Link>
          ))}
        </div>
      </div>
    </main>
  );
}
