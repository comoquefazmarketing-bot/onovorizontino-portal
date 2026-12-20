// Moldura dos guias de trajeto até Novo Horizonte (/novo-horizonte/saindo-de-*). Só crie um guia novo se houver
// informação própria daquela cidade: páginas iguais com o nome trocado são tratadas como spam pelo Google.
import type { ReactNode } from 'react';
import Link from 'next/link';
import { jsonLdSeguro } from '@/lib/html-seguro';
import { proximosJogos } from '@/lib/proximos-jogos';
import { PROSA } from '@/lib/seo/prosa';

const SITE = 'https://www.onovorizontino.com.br';
export type Pergunta = readonly [string, string];

export default function GuiaTrajeto({ url, origem, h1, descricao, data, rapida, faq, outro, children, fontes }: {
  url: string; origem: string; h1: string; descricao: string; data: string; rapida: string; faq: readonly Pergunta[];
  outro: { href: string; texto: string }; children: ReactNode; fontes: ReactNode;
}) {
  const jogos = proximosJogos(4, true);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: h1, description: descricao, url, mainEntityOfPage: url, inLanguage: 'pt-BR', isAccessibleForFree: true, datePublished: data, dateModified: data,
      image: [`${SITE}/img/materias/como-chegar-novo-horizonte-jorjao-og.jpg`],
      author: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Redação O Novorizontino', url: SITE },
      editor: { '@type': 'Person', '@id': `${SITE}/autor/felipe-makarios#pessoa`, name: 'Felipe Makarios', url: `${SITE}/autor/felipe-makarios` },
      publisher: { '@type': 'NewsMediaOrganization', '@id': `${SITE}/#organization`, name: 'Portal O Novorizontino', url: SITE } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE }, { '@type': 'ListItem', position: 2, name: 'Como chegar em Novo Horizonte', item: `${SITE}/novo-horizonte` }, { '@type': 'ListItem', position: 3, name: `Saindo de ${origem}`, item: url }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(ld) }} />
      <div className="mx-auto max-w-3xl px-4 pt-8">
        <nav aria-label="Breadcrumb" className="text-[11px] font-bold uppercase tracking-widest text-zinc-500"><Link href="/" className="hover:text-[#F5C400]">Home</Link> › <Link href="/novo-horizonte" className="hover:text-[#F5C400]">Novo Horizonte (SP)</Link> › Saindo de {origem}</nav>
        <h1 className="mt-3 text-4xl font-black uppercase italic leading-[.95] tracking-tighter md:text-5xl">{h1}</h1>
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-zinc-400">Por Redação O Novorizontino · Edição: <Link href="/autor/felipe-makarios" className="text-[#F5C400]">Felipe Makarios</Link> · Atualizado em <time dateTime={data}>{new Date(data).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: 'long', year: 'numeric' })}</time></p>
        <p className="mt-6 border-l-4 border-[#F5C400] pl-5 text-lg font-medium leading-relaxed text-zinc-200"><strong>Resposta rápida:</strong> {rapida}</p>
        <div className={`${PROSA} mt-8`}>
          {children}
          {jogos.length > 0 && (<>
            <h2>Próximos jogos no Jorjão</h2>
            <table className="m-tabela"><thead><tr><th>Data</th><th>Jogo</th><th>Competição</th></tr></thead>
              <tbody>{jogos.map((j) => <tr key={j.data + j.adversario}><td>{j.quando}</td><td><b>Novorizontino</b> x {j.adversario}</td><td>{j.competicao}</td></tr>)}</tbody></table>
            <p>O estádio fica na Avenida Domingos Baraldo, 2879, Vila Patti. Os horários ainda dependem da FPF e da CBF.</p>
          </>)}
          <h2>Perguntas frequentes</h2>
          {faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
          <div className="m-painel"><h3>Continue planejando</h3><p><Link href="/novo-horizonte">Guia completo: como chegar em Novo Horizonte</Link> · <Link href={outro.href}>{outro.texto}</Link> · <Link href="/noticias/onde-se-hospedar-novo-horizonte-jogo-jorjao-catanduva-rio-preto">Onde se hospedar</Link></p></div>
          <p className="m-credito">Conferido em 20 de dezembro de 2026. Preços, voos e horários mudam: confirme antes de viajar. Fontes: {fontes}.</p>
        </div>
      </div>
    </main>
  );
}
