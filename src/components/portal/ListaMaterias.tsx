// Lista de matérias em cartões (páginas de assunto, busca e autor).
import Link from 'next/link';
import type { MateriaEstatica } from '@/data/materias-estaticas';

const data = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: 'short', year: 'numeric' });

export default function ListaMaterias({ materias }: { materias: MateriaEstatica[] }) {
  if (!materias.length) return <p className="py-10 text-center text-zinc-500">Nenhuma matéria encontrada.</p>;
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {materias.map((m) => (
        <li key={m.slug}>
          <Link href={`/noticias/${m.slug}`} className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/[.03] hover:border-[#F5C400]/60">
            {m.imagem_capa && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.imagem_capa} alt={m.titulo} loading="lazy" className="aspect-video w-full object-cover" style={m.foco ? { objectPosition: m.foco } : undefined} />
            )}
            <div className="p-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-[#F5C400]">{m.categoria} · {data(m.criado_em)}</p>
              <h2 className="mt-1 text-lg font-black uppercase italic leading-tight group-hover:text-[#F5C400]">{m.titulo}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-zinc-400">{m.resumo_ia}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
