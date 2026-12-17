// Server Component — "Últimas do Tigre": as matérias mais recentes logo abaixo da manchete.
// Celular: lista em linhas (miniatura + título), leitura rápida com o polegar.
// Computador: grade de 3 colunas.
import Image from 'next/image';
import Link from 'next/link';
import { timeAgo } from '@/lib/portal/format';
import { materiasDaHome, mancheteDaHome } from '@/lib/portal/home-materias';

const FALLBACK = '/img/garra-logo.png';
const QUANTAS = 9;

export default async function UltimasMaterias() {
  // A primeira é a manchete, que já está logo acima
  const { post: manchete } = await mancheteDaHome();
  const lista = (await materiasDaHome(12)).filter((m) => m.slug !== manchete?.slug).slice(0, QUANTAS);
  if (!lista.length) return null;

  return (
    <section className="w-full bg-bg" id="ultimas" aria-labelledby="ultimas-titulo">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-6 md:pt-8">
        <div className="mb-4 flex items-center gap-3">
          <span className="h-5 w-1 rounded-full bg-gold" />
          <h2 id="ultimas-titulo" className="font-body text-[11px] font-black uppercase tracking-[0.3em] text-ink">
            Últimas do Tigre
          </h2>
          <span className="h-px flex-1 bg-white/5" />
        </div>

        <ol className="divide-y divide-white/5 border-y border-white/5 md:grid md:grid-cols-3 md:gap-4 md:divide-y-0 md:border-0">
          {lista.map((m, i) => (
            <li key={m.slug}>
              <Link href={`/noticias/${m.slug}`}
                className="group flex gap-3 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50
                  md:h-full md:flex-col md:gap-0 md:overflow-hidden md:rounded-sm md:border md:border-white/5 md:bg-panel md:py-0
                  md:transition-all md:duration-300 md:hover:-translate-y-0.5 md:hover:border-gold/25 motion-reduce:md:hover:translate-y-0">
                <div className="relative w-[38%] max-w-[180px] shrink-0 overflow-hidden rounded-sm bg-black md:w-full md:max-w-none md:rounded-none"
                  style={{ aspectRatio: '16/9' }}>
                  <Image src={m.imagem_capa || FALLBACK} alt={m.titulo} fill
                    loading={i < 3 ? 'eager' : 'lazy'}
                    unoptimized={/^https?:/.test(m.imagem_capa ?? '')}
                    sizes="(max-width: 768px) 38vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col md:p-3.5">
                  {m.categoria && (
                    <span className="mb-1 font-body text-[9px] font-black uppercase tracking-[0.2em] text-gold">{m.categoria}</span>
                  )}
                  <h3 className="font-display text-[15px] font-black uppercase italic leading-[1.15] text-ink line-clamp-3 [overflow-wrap:break-word]
                    transition-colors group-hover:text-gold md:text-base">
                    {m.titulo}
                  </h3>
                  <span className="mt-auto pt-1.5 font-body text-[10px] text-muted">{timeAgo(m.criado_em)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ol>

        <div className="flex justify-center pt-5 md:justify-end">
          <Link href="/noticias"
            className="group inline-flex items-center gap-1.5 rounded-sm border border-white/10 px-5 py-3 font-body text-[11px] font-black uppercase tracking-[0.25em] text-ink
              transition-colors hover:border-gold/40 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50">
            Todas as matérias
            <span className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true">→</span>
          </Link>
        </div>
        {/* Marca o fim da lista: o convite do Tigre FC só aparece depois daqui */}
        <div id="fim-ultimas" aria-hidden="true" />
      </div>
    </section>
  );
}
