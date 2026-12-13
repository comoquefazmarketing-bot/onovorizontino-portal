// O arquivo da temporada 2026 lia o banco antigo (Supabase), que saiu do ar.
// Em vez de uma tela vazia, o endereço mostra um aviso e leva para o jogo atual.
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Temporada 2026 (arquivo) | Tigre FC',
  robots: { index: false },
};

export default function Page() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-[#050505] px-6 py-20 text-center text-white">
      <div className="max-w-md">
        <p className="text-[10px] font-black uppercase tracking-[0.45em] text-yellow-500">Tigre FC · Arquivo</p>
        <h1 className="mt-3 text-4xl font-black uppercase italic leading-none tracking-tighter">Temporada 2026</h1>
        <p className="mt-4 text-zinc-400">
          O arquivo da temporada 2026 está fora do ar por enquanto. A temporada 2027 já começou: monte seu time e entre no ranking.
        </p>
        <Link
          href="/tigre-fc"
          className="mt-8 inline-block rounded-xl bg-yellow-500 px-6 py-4 text-xs font-black uppercase tracking-widest text-black hover:bg-white"
        >
          Jogar o Tigre FC 2027
        </Link>
      </div>
    </main>
  );
}
