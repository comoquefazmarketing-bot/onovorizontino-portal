// Correções publicadas pelo portal.
import type { Metadata } from 'next';
import Link from 'next/link';
import { CORRECOES } from '@/data/correcoes';

export const metadata: Metadata = {
  title: 'Correções | Portal O Novorizontino',
  description: 'Erros que o Portal O Novorizontino corrigiu nas matérias publicadas, com data e explicação.',
  alternates: { canonical: 'https://www.onovorizontino.com.br/correcoes' },
};

const data = (d: string) => new Date(`${d}T12:00:00-03:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

export default function Page() {
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <div className="mx-auto max-w-3xl px-4 pt-10">
        <h1 className="text-4xl font-black uppercase italic tracking-tighter md:text-5xl">Correções</h1>
        <p className="mt-4 text-zinc-300">Quando erramos, corrigimos e registramos aqui o que mudou. Viu algum erro? Escreva para <a className="text-[#F5C400]" href="mailto:comoquefazmarketing@gmail.com">comoquefazmarketing@gmail.com</a>. Saiba mais na <Link className="text-[#F5C400]" href="/politica-editorial">política editorial</Link>.</p>
        <ol className="mt-10 space-y-6">
          {CORRECOES.map((c) => (
            <li key={c.slug + c.data} className="border-l-4 border-[#F5C400] pl-5">
              <p className="text-[11px] font-black uppercase tracking-widest text-zinc-500">{data(c.data)}</p>
              <Link href={`/noticias/${c.slug}`} className="mt-1 block font-black uppercase italic hover:text-[#F5C400]">{c.titulo}</Link>
              <p className="mt-2 text-zinc-300">{c.oQue}</p>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
