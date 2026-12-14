// Página de autor do jornalista responsável (E-E-A-T: quem escreve, formação e registro profissional).
import type { Metadata } from 'next';
import Link from 'next/link';
import { JORNALISTA_RESPONSAVEL as JR } from '@/data/expediente';
import { materiasPublicadas } from '@/data/materias-estaticas';
import ListaMaterias from '@/components/portal/ListaMaterias';
import { jsonLdSeguro } from '@/lib/html-seguro';

const SITE = 'https://www.onovorizontino.com.br';
const URL_AUTOR = `${SITE}/autor/felipe-makarios`;
export const revalidate = 600;
export const metadata: Metadata = {
  title: `${JR.nome}, jornalista e editor do Portal O Novorizontino`,
  description: `${JR.nome} é jornalista (MTE ${JR.registro}) e editor-chefe do Portal O Novorizontino, veículo independente que cobre o FURIA Novorizontino.`,
  alternates: { canonical: URL_AUTOR },
  openGraph: { type: 'profile', url: URL_AUTOR, title: `${JR.nome} | Portal O Novorizontino`, images: [{ url: `${SITE}/img/autor/felipe-makarios.webp`, width: 600, height: 600 }] },
};

export default function Page() {
  const recentes = [...materiasPublicadas()].sort((a, b) => b.criado_em.localeCompare(a.criado_em)).slice(0, 12);
  const ld = {
    '@context': 'https://schema.org', '@type': 'ProfilePage', url: URL_AUTOR,
    mainEntity: {
      '@type': 'Person', '@id': `${URL_AUTOR}#pessoa`, name: JR.nome, alternateName: JR.nomeRegistro, url: URL_AUTOR, image: `${SITE}/img/autor/felipe-makarios.webp`,
      jobTitle: 'Jornalista e editor-chefe', worksFor: { '@type': 'NewsMediaOrganization', name: 'Portal O Novorizontino', url: SITE },
      hasCredential: { '@type': 'EducationalOccupationalCredential', credentialCategory: 'Registro profissional de jornalista', name: `MTE ${JR.registro}` },
      knowsAbout: ['FURIA Novorizontino', 'Grêmio Novorizontino', 'Futebol paulista', 'Jornalismo esportivo', 'Jornalismo digital'],
      homeLocation: { '@type': 'Place', name: 'Novo Horizonte, SP' },
    },
  };
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(ld) }} />
      <div className="relative h-48 overflow-hidden md:h-72">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/autor/felipe-makarios-capa.webp" alt="" className="h-full w-full object-cover object-top opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#050505]" />
      </div>
      <div className="relative mx-auto -mt-16 max-w-5xl px-4">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/autor/felipe-makarios.webp" alt={`${JR.nome}, jornalista`} className="h-32 w-32 shrink-0 rounded-full border-4 border-[#F5C400] object-cover" />
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Jornalista · Editor-chefe</p>
            <h1 className="text-4xl font-black uppercase italic tracking-tighter md:text-5xl">{JR.nome}</h1>
            <p className="mt-1 text-sm text-zinc-400">Registro Profissional MTE {JR.registro} · Novo Horizonte, SP</p>
          </div>
        </div>
        <div className="mt-8 max-w-3xl space-y-4 leading-relaxed text-zinc-300">
          <p>{JR.nome} é jornalista com registro profissional no Ministério do Trabalho e Emprego e editor-chefe do Portal O Novorizontino, veículo independente fundado em 2021 que cobre o FURIA Novorizontino (antigo Grêmio Novorizontino), de Novo Horizonte, no interior de São Paulo.</p>
          <p>Acompanha o Tigre no estádio, produz conteúdo sobre o clube, participa de programas de rádio e dá entrevistas sobre o time. Já participou duas vezes como convidado do programa B de Bola, da ESPN, comentando o Novorizontino.</p>
          <p>É também fundador da Como Que Faz Marketing Digital e criou o Tigre FC, o jogo da torcida do portal. Responde pela linha editorial, pela apuração e pela revisão de tudo o que o portal publica.</p>
          <p className="text-sm text-zinc-400">Contato: <a className="text-[#F5C400]" href="mailto:comoquefazmarketing@gmail.com">comoquefazmarketing@gmail.com</a> · <Link className="text-[#F5C400]" href="/politica-editorial">Política editorial</Link> · <Link className="text-[#F5C400]" href="/correcoes">Correções</Link> · <Link className="text-[#F5C400]" href="/expediente-portal-o-novorizontino">Expediente</Link></p>
        </div>
        <h2 className="mt-12 text-2xl font-black uppercase italic">Matérias recentes</h2>
        <div className="mt-6"><ListaMaterias materias={recentes} /></div>
      </div>
    </main>
  );
}
