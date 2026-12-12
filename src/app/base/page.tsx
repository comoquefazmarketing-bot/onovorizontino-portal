// src/app/base/page.tsx — Base do Tigre: seção das categorias de base (esboço).
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { materiasPublicadas } from '@/data/materias-estaticas';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Base do Tigre | Categorias de base do FURIA Novorizontino',
  description: 'Agenda, resultados e notícias das categorias de base do FURIA Novorizontino: sub-20, sub-17, sub-15 e sub-13.',
  // Esboço: fica fora do Google até ter conteúdo próprio.
  robots: { index: false, follow: true },
};

const CATEGORIAS = [
  { nome: 'Sub-20', nota: 'Paulistão Sub-20 2027 e Copinha' },
  { nome: 'Sub-17', nota: 'Paulistão Sub-17' },
  { nome: 'Sub-15', nota: 'Paulistão Sub-15' },
  { nome: 'Sub-13 e menores', nota: 'Torneios e festivais' },
];

export default function BasePage() {
  const materias = materiasPublicadas().filter((m) => m.categoria === 'Base');

  return (
    <main className="min-h-screen bg-black text-white pb-24 selection:bg-yellow-500">
      <div className="border-b border-zinc-900 py-16 px-4 bg-gradient-to-b from-yellow-500/5 to-transparent">
        <div className="max-w-6xl mx-auto">
          <Link href="/noticias" className="inline-flex items-center gap-2 text-zinc-600 hover:text-yellow-500 text-[10px] font-black uppercase tracking-widest mb-6 transition-colors">
            ← Todas as notícias
          </Link>
          <span className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.5em] mb-4 block">Portal O Novorizontino</span>
          <h1 className="text-6xl md:text-8xl font-black uppercase italic leading-[0.8] tracking-tighter">
            BASE DO <span className="text-yellow-500">TIGRE</span>
          </h1>
          <p className="text-zinc-400 mt-5 max-w-2xl leading-relaxed">
            Agenda, resultados e histórias das categorias de base do FURIA Novorizontino. O futuro do Tigre começa aqui.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        {/* Categorias */}
        <section className="mt-12">
          <h2 className="text-xs font-black uppercase tracking-[0.35em] text-zinc-500 mb-4">Categorias</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {CATEGORIAS.map((c) => (
              <div key={c.nome} className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                <p className="text-2xl font-black italic uppercase text-yellow-500">{c.nome}</p>
                <p className="mt-1 text-xs text-zinc-500">{c.nota}</p>
                <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-zinc-600">Agenda em breve</p>
              </div>
            ))}
          </div>
        </section>

        {/* Matérias */}
        <section className="mt-14">
          <h2 className="text-xs font-black uppercase tracking-[0.35em] text-zinc-500 mb-4">Últimas da base</h2>
          {materias.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 p-10 text-center">
              <p className="text-zinc-400">A cobertura da base começa em breve.</p>
              <p className="mt-2 text-sm text-zinc-600">Tem jogo, resultado ou história da molecada? Fale com a redação pelo Instagram @o_novorizontino.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {materias.map((m) => (
                <Link key={m.slug} href={`/noticias/${m.slug}`} className="group block">
                  {m.imagem_capa && (
                    <div className="relative aspect-video overflow-hidden rounded-xl bg-zinc-900">
                      <Image src={m.imagem_capa} alt={m.titulo} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  )}
                  <h3 className="mt-3 font-black leading-snug group-hover:text-yellow-500 transition-colors">{m.titulo}</h3>
                  <p className="mt-1 text-sm text-zinc-500 line-clamp-2">{m.resumo_ia}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Compromisso editorial */}
        <section className="mt-14 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <h2 className="text-sm font-black uppercase tracking-widest text-yellow-500">Nosso compromisso com a base</h2>
          <ul className="mt-4 space-y-2 text-sm text-zinc-400 leading-relaxed list-disc pl-5">
            <li>Os atletas da base são, em sua maioria, menores de idade. Cobrimos as equipes e as competições, sem expor a vida pessoal de ninguém.</li>
            <li>Não publicamos idade, escola, cidade ou dados da família de atletas, nem fotos de crianças sem autorização dos responsáveis e do clube.</li>
            <li>Nomes de atletas só aparecem quando o próprio clube os divulga, em contexto de equipe.</li>
          </ul>
        </section>
      </div>
    </main>
  );
}
