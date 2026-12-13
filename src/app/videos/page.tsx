// Tigre TV: fica fora da busca até ter vídeos (página vazia derruba a avaliação do site no Google).
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Tigre TV | Portal O Novorizontino', robots: { index: false, follow: true } };

export default function Page() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#050505] px-6 text-center text-white">
      <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Em breve</p>
      <h1 className="mt-2 text-5xl font-black uppercase italic tracking-tighter">Tigre TV</h1>
      <p className="mt-3 max-w-md text-zinc-400">Os vídeos do estádio, bastidores e entrevistas vão ficar aqui. Enquanto isso, eles saem no Instagram do portal.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href="https://www.instagram.com/o_novorizontino/" target="_blank" rel="noopener noreferrer" className="bg-[#F5C400] px-6 py-3 text-[11px] font-black uppercase tracking-widest text-black hover:bg-white">@o_novorizontino</a>
        <Link href="/noticias" className="border border-white/20 px-6 py-3 text-[11px] font-black uppercase tracking-widest hover:border-[#F5C400]">Notícias</Link>
      </div>
    </main>
  );
}
