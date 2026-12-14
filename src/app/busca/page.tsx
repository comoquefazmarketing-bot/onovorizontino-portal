// Busca nas matérias do portal (fora do índice do Google, como nos grandes portais).
import type { Metadata } from 'next';
import Link from 'next/link';
import { ASSUNTOS, buscarMaterias } from '@/data/assuntos';
import ListaMaterias from '@/components/portal/ListaMaterias';

export const metadata: Metadata = { title: 'Buscar | O Novorizontino', robots: { index: false, follow: true } };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? '').slice(0, 80).trim();
  const achadas = q ? buscarMaterias(q) : [];
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <div className="mx-auto max-w-5xl px-4 pt-10">
        <h1 className="text-4xl font-black uppercase italic tracking-tighter md:text-5xl">Buscar no portal</h1>
        <form action="/busca" className="mt-6 flex gap-2" role="search">
          <input name="q" defaultValue={q} placeholder="Jogador, assunto, adversário…" aria-label="Buscar"
            className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black px-4 py-3 text-white outline-none focus:border-[#F5C400]" />
          <button className="rounded-xl bg-[#F5C400] px-6 text-[12px] font-black uppercase tracking-widest text-black">Buscar</button>
        </form>
        {q ? <p className="mt-6 text-sm text-zinc-400">{achadas.length} resultado(s) para <b className="text-white">“{q}”</b></p> : null}
        <div className="mt-6">{q ? <ListaMaterias materias={achadas} /> : null}</div>
        <div className="mt-10 flex flex-wrap gap-2">
          {ASSUNTOS.map((a) => <Link key={a.slug} href={`/assunto/${a.slug}`} className="rounded-full border border-white/15 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-zinc-300 hover:border-[#F5C400] hover:text-[#F5C400]">{a.nome}</Link>)}
        </div>
      </div>
    </main>
  );
}
