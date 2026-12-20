// Página fixa do time (URL permanente): jogos, notícias, elenco, tabela e estádio num lugar só, sempre atualizada pelos dados do portal.
import type { Metadata } from 'next';
import Link from 'next/link';
import { compartilhamento } from '@/lib/seo/og';
import { jsonLdSeguro } from '@/lib/html-seguro';
import { proximosJogos } from '@/lib/proximos-jogos';
import { PROSA } from '@/lib/seo/prosa';
import { todasMaterias } from '@/lib/materias-auto';
import { ELENCO_2027, POSICAO_PLURAL, TECNICO_2027, type Posicao } from '@/data/tigre-fc-2027';
import { JOGOS_SERIE_A_2027 } from '@/data/serie-a-2027';
import { MERCADO_2027, ROTULO_STATUS } from '@/data/mercado-2027';
import { CLUBE, CLUBE_ANTIGO } from '@/data/clube';

const SITE = 'https://www.onovorizontino.com.br';
const URL_PAG = `${SITE}/novorizontino`;
const TITULO = 'Novorizontino: jogos, notícias, elenco e tabela 2027';
const DESCRICAO = 'Tudo sobre o Novorizontino (FURIA Novorizontino) em 2027: próximos jogos, últimas notícias, elenco, mercado, tabela da Série A e do Paulistão e o estádio Jorjão.';
export const revalidate = 600;
export const metadata: Metadata = {
  title: `${TITULO} | O Novorizontino`, description: DESCRICAO, alternates: { canonical: URL_PAG },
  ...compartilhamento({ titulo: TITULO, descricao: DESCRICAO, url: URL_PAG, imagem: `${SITE}/img/materias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos-og.jpg` }),
};
const ORDEM: Posicao[] = ['GOL', 'LAT', 'ZAG', 'VOL', 'MEI', 'ATA'];
const FAQ = [
  ['Quando é o próximo jogo do Novorizontino?', ''],
  ['Qual é o nome atual do Novorizontino?', `${CLUBE}. O ${CLUBE_ANTIGO} anunciou a mudança em 26 de novembro de 2026, na parceria com a organização de esportes eletrônicos FURIA, para valer a partir da temporada 2027.`],
  ['Em que divisão joga o Novorizontino em 2027?', 'Na Série A do Campeonato Brasileiro, pela primeira vez na história, depois do título da Série B de 2026. O clube também vai disputar o Paulistão e a Copa do Brasil.'],
  ['Onde o Novorizontino joga?', 'No estádio Doutor Jorge Ismael de Biasi, o Jorjão, em Novo Horizonte (SP), com capacidade para 16 mil pessoas, segundo o clube.'],
  ['Quem é o técnico do Novorizontino?', `${TECNICO_2027.nome}, que renovou para 2027.`],
] as [string, string][];

export default async function Page() {
  const jogos = proximosJogos(8);
  const px = jogos[0];
  const faq = FAQ.map(([q, a], i) => [q, i === 0 ? (px ? `${px.mando === 'casa' ? `Novorizontino x ${px.adversario}` : `${px.adversario} x Novorizontino`}, em ${px.quando}, pela ${px.competicao.replace(' · ', ', ')}.` : 'A temporada terminou; a próxima tabela entra aqui quando sair.') : a] as const);
  const materias = (await todasMaterias()).slice(0, 10);
  const mercado = MERCADO_2027.filter((m) => m.tipo === 'negociacao' || m.tipo === 'chegada').slice(0, 10);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: TITULO, description: DESCRICAO, url: URL_PAG, inLanguage: 'pt-BR', publisher: { '@type': 'NewsMediaOrganization', '@id': `${SITE}/#organization`, name: 'Portal O Novorizontino', url: SITE },
      about: { '@type': 'SportsTeam', name: CLUBE, alternateName: ['Novorizontino', CLUBE_ANTIGO, 'Tigre do Vale'], sport: 'Futebol', url: 'https://www.gremionovorizontino.com.br', coach: { '@type': 'Person', name: TECNICO_2027.nome },
        location: { '@type': 'StadiumOrArena', name: 'Estádio Doutor Jorge Ismael de Biasi (Jorjão)', maximumAttendeeCapacity: 16000, address: { '@type': 'PostalAddress', streetAddress: 'Avenida Domingos Baraldo, 2879', addressLocality: 'Novo Horizonte', addressRegion: 'SP', postalCode: '14960-000', addressCountry: 'BR' } } },
      mainEntity: { '@type': 'ItemList', itemListElement: materias.map((m, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/noticias/${m.slug}`, name: m.titulo })) } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE }, { '@type': 'ListItem', position: 2, name: 'Novorizontino', item: URL_PAG }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(ld) }} />
      <div className="mx-auto max-w-4xl px-4 pt-8">
        <nav aria-label="Breadcrumb" className="text-[11px] font-bold uppercase tracking-widest text-zinc-500"><Link href="/" className="hover:text-[#F5C400]">Home</Link> › Novorizontino</nav>
        <h1 className="mt-3 text-[11.5vw] font-black uppercase italic leading-none tracking-tighter sm:text-6xl md:text-7xl">Novorizontino</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-zinc-300">O <strong>{CLUBE}</strong>, antigo {CLUBE_ANTIGO}, é o clube de Novo Horizonte (SP), campeão da Série B de 2026 e estreante na Série A em 2027. Aqui ficam os próximos jogos, as últimas notícias, o elenco e as tabelas.</p>
        <nav aria-label="Seções do time" className="mt-6 flex gap-2 overflow-x-auto pb-2">
          {[['#jogos', 'Jogos'], ['#noticias', 'Notícias'], ['#elenco', 'Elenco'], ['#mercado', 'Mercado'], ['#serie-a', 'Série A'], ['/tabela', 'Paulistão'], ['#estadio', 'Estádio'], ['/novo-horizonte', 'Como chegar']].map(([h, t]) => <Link key={h} href={h} className="shrink-0 rounded-full border border-white/15 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-zinc-200 hover:border-[#F5C400] hover:text-[#F5C400]">{t}</Link>)}
        </nav>
        <div className={`${PROSA} mt-4`}>
          <h2 id="jogos">Próximos jogos do Novorizontino</h2>
          <table className="m-tabela"><thead><tr><th>Data</th><th>Jogo</th><th>Competição</th></tr></thead>
            <tbody>{jogos.map((j) => <tr key={j.data + j.adversario} className={j.mando === 'casa' ? 'm-destaque' : undefined}><td>{j.quando}</td><td>{j.mando === 'casa' ? <><b>Novorizontino</b> x {j.adversario}</> : <>{j.adversario} x <b>Novorizontino</b></>}</td><td>{j.competicao}</td></tr>)}</tbody></table>
          <p>Em destaque, os jogos no Jorjão. Na Série A, as datas são as previstas pela CBF para a rodada.</p>

          <h2 id="noticias">Últimas notícias do Novorizontino</h2>
          <ul>{materias.map((m) => <li key={m.slug}><Link href={`/noticias/${m.slug}`}>{m.titulo}</Link> <small>({new Date(m.criado_em).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' })})</small></li>)}</ul>
          <p><Link href="/noticias">Ver todas as notícias</Link></p>

          <h2 id="elenco">Elenco do Novorizontino 2027</h2>
          <p>Técnico: <strong>{TECNICO_2027.nome}</strong>. Na base do portal constam também jogadores com situação ainda a definir.</p>
          <table className="m-tabela"><thead><tr><th>Posição</th><th>Jogadores</th></tr></thead>
            <tbody>{ORDEM.map((p) => <tr key={p}><td>{POSICAO_PLURAL[p]}</td><td>{ELENCO_2027.filter((a) => a.posicao === p).map((a, i) => <span key={a.id}>{i > 0 && ', '}<Link href={`/elenco/${a.id}`}>{a.nome}</Link></span>)}</td></tr>)}</tbody></table>
          <p><Link href="/elenco">Ver o elenco com fotos</Link></p>

          <h2 id="mercado">Mercado da bola</h2>
          <table className="m-tabela"><thead><tr><th>Jogador</th><th>Situação</th></tr></thead>
            <tbody>{mercado.map((m) => <tr key={m.nome}><td>{m.materia ? <Link href={`/noticias/${m.materia}`}>{m.nome}</Link> : <b>{m.nome}</b>} · {m.posicao}</td><td><b>{ROTULO_STATUS[m.status]}</b>{m.detalhe ? `: ${m.detalhe}` : ''}</td></tr>)}</tbody></table>
          <p><Link href="/mercado">Ver todas as chegadas e saídas</Link></p>

          <h2 id="serie-a">Tabela do Novorizontino na Série A 2027</h2>
          <table className="m-tabela"><thead><tr><th>Rodada</th><th>Data prevista</th><th>Jogo</th></tr></thead>
            <tbody>{JOGOS_SERIE_A_2027.map((j) => <tr key={j.rodada} className={j.mando === 'casa' ? 'm-destaque' : undefined}><td>{j.rodada}ª</td><td>{j.previsao}</td><td>{j.mando === 'casa' ? <><b>Novorizontino</b> x {j.adversario}</> : <>{j.adversario} x <b>Novorizontino</b></>}</td></tr>)}</tbody></table>
          <p>Fonte: tabela básica da CBF, de 19 de dezembro de 2026. Leia <Link href="/noticias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos">a análise dos 38 jogos</Link> e veja a <Link href="/tabela">tabela do Paulistão</Link>.</p>

          <h2 id="estadio">O estádio: Jorjão</h2>
          <figure className="m-foto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/materias/jorjao-drone-foto.webp" width={1200} height={675} loading="lazy" alt="Vista aérea do estádio Jorge Ismael de Biasi, o Jorjão, em Novo Horizonte (SP)" />
            <figcaption>O Jorjão, em Novo Horizonte · Foto: Divulgação/FURIA Novorizontino</figcaption>
          </figure>
          <p>O Estádio Doutor Jorge Ismael de Biasi foi inaugurado em 22 de março de 1987 e comporta 16 mil pessoas, segundo o clube. Fica na Avenida Domingos Baraldo, 2879, na Vila Patti. Vem de fora? Veja <Link href="/novo-horizonte">como chegar em Novo Horizonte</Link>.</p>

          <h2>Perguntas frequentes</h2>
          {faq.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
          <p className="m-credito">Página do Portal O Novorizontino, veículo independente, sem vínculo oficial com o clube. Edição: Felipe Makarios.</p>
        </div>
      </div>
    </main>
  );
}
