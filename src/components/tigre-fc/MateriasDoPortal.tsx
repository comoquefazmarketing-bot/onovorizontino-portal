// Server Component — do jogo para o portal: as últimas matérias, com a mesma lista da home.
// Fica no hub do Tigre FC e no fim do "Quem é o Tigre?", para o torcedor que veio jogar também ler.
import Image from 'next/image';
import Link from 'next/link';
import { timeAgo } from '@/lib/portal/format';
import { materiasDaHome } from '@/lib/portal/home-materias';

const FALLBACK = '/img/garra-logo.png';

export default async function MateriasDoPortal({ titulo = 'Enquanto isso, no portal', quantas = 3 }: { titulo?: string; quantas?: number }) {
  const lista = (await materiasDaHome(12)).slice(0, quantas);
  if (!lista.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-12" aria-labelledby="materias-do-portal">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-2 text-[10px] font-black uppercase tracking-[0.4em] text-yellow-500">O Novorizontino</div>
          <h2 id="materias-do-portal" className="text-3xl font-black uppercase italic tracking-tighter md:text-4xl">{titulo}</h2>
        </div>
        <Link href="/noticias" className="text-[11px] font-black uppercase tracking-[0.25em] text-zinc-400 hover:text-yellow-500">
          Todas as matérias →
        </Link>
      </div>
      <div className="-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0">
        {lista.map((m) => (
          <Link key={m.slug} href={`/noticias/${m.slug}`}
            className="group flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-950
              transition-colors hover:border-yellow-500/40 md:w-auto">
            <div className="relative w-full bg-black" style={{ aspectRatio: '16/9' }}>
              <Image src={m.imagem_capa || FALLBACK} alt="" fill loading="lazy"
                unoptimized={/^https?:/.test(m.imagem_capa ?? '')}
                sizes="(max-width: 768px) 78vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
            </div>
            <div className="flex flex-1 flex-col p-4">
              {m.categoria && <span className="text-[9px] font-black uppercase tracking-[0.2em] text-yellow-500">{m.categoria}</span>}
              <h3 className="mt-1 text-[15px] font-black uppercase italic leading-tight text-white line-clamp-3 group-hover:text-yellow-400">{m.titulo}</h3>
              <span className="mt-auto pt-2 text-[10px] text-zinc-500">{timeAgo(m.criado_em)}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
