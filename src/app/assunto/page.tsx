// Índice de assuntos do portal.
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import Link from 'next/link';
import { ASSUNTOS, materiasDoAssunto } from '@/data/assuntos';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Assuntos: todas as notícias do FURIA Novorizontino por tema | O Novorizontino',
  description: 'Mercado, Paulistão 2027, Série A, FURIA, camisa 2027, torcida e mais: as notícias do Tigre organizadas por assunto.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/assunto' },  ...compartilhamento({ titulo: 'Assuntos: as notícias do FURIA Novorizontino por tema', descricao: 'Mercado, Paulistão 2027, Série A, FURIA, camisa 2027, torcida e mais: as notícias do Tigre organizadas por assunto.', url: 'https://www.onovorizontino.com.br/assunto' }),
};

export default function Page() {
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <div className="mx-auto max-w-5xl px-4 pt-10">
        <h1 className="text-4xl font-black uppercase italic tracking-tighter md:text-6xl">Assuntos</h1>
        <p className="mt-3 text-zinc-400">As notícias do FURIA Novorizontino organizadas por tema. <Link href="/busca" className="font-bold text-[#F5C400]">Buscar no portal</Link></p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {ASSUNTOS.map((a) => (
            <li key={a.slug}>
              <Link href={`/assunto/${a.slug}`} className="block rounded-2xl border border-white/10 bg-white/[.03] p-5 hover:border-[#F5C400]/60">
                <p className="text-xl font-black uppercase italic">{a.nome}</p>
                <p className="mt-1 text-sm text-zinc-400">{a.descricao}</p>
                <p className="mt-2 text-[11px] font-black uppercase tracking-widest text-[#F5C400]">{materiasDoAssunto(a).length} matérias</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
