// Bloco "Últimas notícias" com links de texto (lidos pelo Google sem JavaScript) para as matérias mais novas de um assunto.
// Vai nas páginas que o Google mais visita (elenco, tabela): é por elas que ele descobre e indexa as matérias novas.
import Link from 'next/link';
import { assuntoPorSlug, materiasDoAssunto } from '@/data/assuntos';

export default function UltimasDoAssunto({ assunto, titulo, limite = 6 }: { assunto: string; titulo: string; limite?: number }) {
  const a = assuntoPorSlug(assunto);
  if (!a) return null;
  const lista = materiasDoAssunto(a).slice(0, limite);
  if (!lista.length) return null;
  const data = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' });
  return (
    <section aria-labelledby={`ultimas-${a.slug}`} className="mt-10 rounded-2xl border border-white/10 bg-white/[.03] p-5">
      <h2 id={`ultimas-${a.slug}`} className="text-lg font-black uppercase italic tracking-tight text-[#F5C400]">{titulo}</h2>
      <ul className="mt-3 divide-y divide-white/5">
        {lista.map((m) => (
          <li key={m.slug} className="py-2.5">
            <Link href={`/noticias/${m.slug}`} className="group flex gap-3 text-sm leading-snug text-zinc-200 hover:text-[#F5C400]">
              <span className="shrink-0 font-bold tabular-nums text-zinc-500">{data(m.criado_em)}</span>
              <span>{m.titulo}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href={`/assunto/${a.slug}`} className="mt-3 inline-block text-xs font-black uppercase tracking-widest text-[#F5C400] hover:underline">Todas as notícias de {a.nome} →</Link>
    </section>
  );
}
