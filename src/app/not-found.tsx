// 404 no visual do portal: nunca deixa o torcedor num beco sem saída.
import Link from 'next/link';

export default function NaoEncontrado() {
  return (
    <main className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-[#050505] px-6 py-20 text-center text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(245,196,0,.12),transparent_60%)]" />
      <div className="relative">
        <div className="text-[10px] font-black uppercase tracking-[0.5em] text-yellow-500">Erro 404 · Impedimento</div>
        <h1 className="mt-3 text-6xl font-black uppercase italic leading-none tracking-tighter md:text-8xl">
          Bola <span className="text-yellow-500">fora.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-zinc-400">
          Essa página não existe ou mudou de lugar. Volta pro jogo por aqui:
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="bg-yellow-500 px-6 py-4 text-xs font-black uppercase tracking-widest text-black hover:bg-white">Início</Link>
          <Link href="/tigre-fc" className="border border-yellow-500/50 px-6 py-4 text-xs font-black uppercase tracking-widest text-yellow-500 hover:bg-yellow-500/10">Tigre FC</Link>
          <Link href="/noticias" className="border border-white/15 px-6 py-4 text-xs font-black uppercase tracking-widest text-zinc-300 hover:border-yellow-500">Notícias</Link>
        </div>
      </div>
    </main>
  );
}
