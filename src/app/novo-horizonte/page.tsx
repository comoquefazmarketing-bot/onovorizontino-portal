// Guia fixo da cidade (URL permanente): como chegar, onde fica, aeroporto, ônibus, hospedagem e o que fazer.
// Responde às buscas reais de "como chegar em Novo Horizonte". Ao mudar um fato, atualize ATUALIZADO_EM.
import type { Metadata } from 'next';
import Link from 'next/link';
import { compartilhamento } from '@/lib/seo/og';
import { jsonLdSeguro } from '@/lib/html-seguro';
import { proximosJogos } from '@/lib/proximos-jogos';
import { PROSA } from '@/lib/seo/prosa';
import { CLUBE } from '@/data/clube';

const SITE = 'https://www.onovorizontino.com.br';
const URL_PAG = `${SITE}/novo-horizonte`;
const PUBLICADO_EM = '2026-12-20T12:15:00-03:00';
const ATUALIZADO_EM = '2026-12-20T12:15:00-03:00';
const TITULO = 'Como chegar em Novo Horizonte (SP): carro, ônibus e avião';
const DESCRICAO = 'Novo Horizonte (SP) fica a cerca de 410 km da capital. Veja rotas, ônibus do Tietê, aeroporto mais próximo, distâncias, mapa, onde ficar e o que fazer.';
export const revalidate = 3600;
export const metadata: Metadata = {
  title: `${TITULO} | O Novorizontino`, description: DESCRICAO, alternates: { canonical: URL_PAG },
  ...compartilhamento({ titulo: TITULO, descricao: DESCRICAO, url: URL_PAG, imagem: `${SITE}/img/materias/como-chegar-novo-horizonte-jorjao-og.jpg` }),
};

const FAQ = [
  ['Onde fica Novo Horizonte, SP?', 'No noroeste do estado de São Paulo, na região de São José do Rio Preto, às margens do rio Tietê. Fica a 52 km de Catanduva e a cerca de 410 km da capital.'],
  ['Novo Horizonte SP fica perto de onde?', 'De Catanduva (52 km), São José do Rio Preto (cerca de 90 km), Borborema, Itápolis, Urupês, Sales e Irapuã. Ribeirão Preto está a 169 km.'],
  ['Qual a distância de São Paulo até Novo Horizonte?', 'De 404 a 410 km, conforme a fonte e o ponto de partida. De carro, são cerca de 4h40 a 5 horas, sem paradas.'],
  ['Tem ônibus de São Paulo para Novo Horizonte?', 'Sim. A viação Piracicabana sai do Terminal Tietê. A viagem direta leva cerca de 7 horas.'],
  ['Novo Horizonte tem aeroporto?', 'A cidade tem um aeródromo (SDNH), mas o portal não encontrou voos comerciais para ele. O aeroporto com voos regulares mais próximo é o de São José do Rio Preto (SJP), a 93 km do estádio Jorjão, segundo o ge.'],
  ['Tem cachoeira em Novo Horizonte SP?', 'Nenhuma fonte oficial de turismo consultada cita cachoeira no município. A Cachoeira da Fazenda Novo Horizonte, que aparece nas buscas, fica em Lourdes (SP). O atrativo de água da cidade é a Praia do Vale Formoso, no rio Tietê.'],
  ['Quantos habitantes tem Novo Horizonte SP?', '38.324 no Censo 2022 do IBGE. A estimativa de 2025 é de 39.494 moradores.'],
] as const;

export default function Page() {
  const jogos = proximosJogos(6, true);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', '@id': `${URL_PAG}#artigo`, headline: TITULO, description: DESCRICAO, url: URL_PAG, mainEntityOfPage: URL_PAG, inLanguage: 'pt-BR', isAccessibleForFree: true,
      datePublished: PUBLICADO_EM, dateModified: ATUALIZADO_EM, image: [`${SITE}/img/materias/como-chegar-novo-horizonte-jorjao-og.jpg`, `${SITE}/img/materias/jorjao-drone-foto.webp`],
      author: { '@type': 'Organization', '@id': `${SITE}/#organization`, name: 'Redação O Novorizontino', url: SITE },
      editor: { '@type': 'Person', '@id': `${SITE}/autor/felipe-makarios#pessoa`, name: 'Felipe Makarios', url: `${SITE}/autor/felipe-makarios` },
      publisher: { '@type': 'NewsMediaOrganization', '@id': `${SITE}/#organization`, name: 'Portal O Novorizontino', url: SITE },
      about: { '@type': 'City', name: 'Novo Horizonte', containedInPlace: { '@type': 'State', name: 'São Paulo' }, geo: { '@type': 'GeoCoordinates', latitude: -21.46806, longitude: -49.22083 }, sameAs: ['https://pt.wikipedia.org/wiki/Novo_Horizonte_(S%C3%A3o_Paulo)'] } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE }, { '@type': 'ListItem', position: 2, name: 'Novo Horizonte (SP)', item: URL_PAG }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ];
  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(ld) }} />
      <div className="mx-auto max-w-3xl px-4 pt-8">
        <nav aria-label="Breadcrumb" className="text-[11px] font-bold uppercase tracking-widest text-zinc-500"><Link href="/" className="hover:text-[#F5C400]">Home</Link> › Novo Horizonte (SP)</nav>
        <h1 className="mt-3 text-4xl font-black uppercase italic leading-[.95] tracking-tighter md:text-6xl">Como chegar em Novo Horizonte, SP</h1>
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-zinc-400">Por Redação O Novorizontino · Edição: <Link href="/autor/felipe-makarios" className="text-[#F5C400]">Felipe Makarios</Link> · Atualizado em <time dateTime={ATUALIZADO_EM}>{new Date(ATUALIZADO_EM).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: 'long', year: 'numeric' })}</time></p>
        <p className="mt-6 border-l-4 border-[#F5C400] pl-5 text-lg font-medium leading-relaxed text-zinc-200">
          <strong>Resposta rápida:</strong> Novo Horizonte (SP) fica a cerca de 410 km da capital. De carro, siga pela Bandeirantes e pela Washington Luís até Araraquara e entre na SP-331 e na SP-304: são perto de 5 horas. De ônibus, a Piracicabana sai do Tietê e leva cerca de 7 horas. De avião, desça em São José do Rio Preto e complete 93 km por estrada.
        </p>
        <figure className="mt-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/materias/jorjao-drone-foto.webp" width={1200} height={675} fetchPriority="high" alt="Vista aérea de Novo Horizonte, no interior de São Paulo, com o estádio Jorjão em primeiro plano" className="h-auto w-full rounded-xl" />
          <figcaption className="mt-2 text-xs text-zinc-500">Novo Horizonte vista de cima, com o Jorjão, casa do {CLUBE} · Foto: Divulgação/FURIA Novorizontino</figcaption>
        </figure>

        <nav aria-label="Neste guia" className="mt-8 rounded-2xl border border-white/10 bg-white/[.03] p-5">
          <p className="text-[10px] font-black uppercase tracking-[.3em] text-[#F5C400]">Neste guia</p>
          <ol className="mt-3 grid gap-2 text-sm font-bold text-zinc-200 sm:grid-cols-2">
            {[['comparativo', 'Carro, ônibus ou avião?'], ['onde-fica', 'Onde fica e mapa'], ['carro', 'De carro'], ['onibus', 'De ônibus'], ['aviao', 'De avião'], ['distancias', 'Distâncias'], ['onde-ficar', 'Onde ficar'], ['o-que-fazer', 'O que fazer'], ['jogo', 'Ver jogo no Jorjão'], ['perguntas', 'Perguntas frequentes']].map(([id, t]) => <li key={id}><a href={`#${id}`} className="hover:text-[#F5C400]">{t}</a></li>)}
          </ol>
        </nav>

        <div className={`${PROSA} mt-8`}>
          <h2 id="comparativo">Carro, ônibus ou avião: qual compensa?</h2>
          <p>Todas as opções abaixo consideram a saída da cidade de São Paulo.</p>
          <table className="m-tabela">
            <thead><tr><th>Meio</th><th>Tempo</th><th>Para quem serve</th></tr></thead>
            <tbody>
              <tr><td><b>Carro</b></td><td>4h40 a 5h</td><td>Grupos, famílias e quem volta no mesmo dia</td></tr>
              <tr><td><b>Ônibus</b></td><td>Cerca de 7h</td><td>Quem viaja sozinho e não quer dirigir</td></tr>
              <tr><td><b>Avião + estrada</b></td><td>Cerca de 4h</td><td>Quem vem de outros estados</td></tr>
            </tbody>
          </table>
          <p>O tempo do avião é a estimativa do Rome2Rio para Congonhas ou Guarulhos até Rio Preto mais táxi e não conta a espera no aeroporto. Na prática, saindo da capital, o carro tende a empatar.</p>

          <h2 id="onde-fica">Onde fica Novo Horizonte, SP</h2>
          <p>A cidade fica no <strong>noroeste paulista</strong>, na região de São José do Rio Preto, a 447 metros de altitude. O município tem 931,7 km² e <strong>mais de 40 km de margem no rio Tietê</strong>, segundo a plataforma de turismo do governo do estado. O DDD é 17 e o CEP, 14960-000.</p>
          <div className="my-6 overflow-hidden rounded-xl border border-white/10">
            <iframe title="Mapa de Novo Horizonte, São Paulo" loading="lazy" className="h-80 w-full" src="https://www.openstreetmap.org/export/embed.html?bbox=-49.95%2C-21.95%2C-48.35%2C-20.70&amp;layer=mapnik&amp;marker=-21.46806%2C-49.22083" />
          </div>
          <p><a href="https://www.google.com/maps/dir/?api=1&destination=Novo+Horizonte,+SP" target="_blank" rel="noopener noreferrer">Traçar a rota no Google Maps</a> · Mapa: © colaboradores do OpenStreetMap</p>
          <div className="m-painel"><h3>Atenção ao nome</h3><p>Existem cidades chamadas Novo Horizonte na Bahia e em Santa Catarina, além de bairros com esse nome por todo o país. No GPS e na compra da passagem, confira se aparece <b>Novo Horizonte, SP</b>.</p></div>

          <h2 id="carro">De carro: a rota de São Paulo</h2>
          <ol>
            <li>Saia pela <strong>Rodovia dos Bandeirantes (SP-348)</strong> e siga até a saída 168.</li>
            <li>Entre na <strong>Washington Luís (SP-310)</strong> e vá até a saída 287, na região de Araraquara.</li>
            <li>Pegue a <strong>SP-331</strong>, que passa por Ibitinga.</li>
            <li>Siga pela <strong>SP-304</strong>, por Borborema, até o km 417,5.</li>
          </ol>
          <p>O roteiro é o da Associação dos Municípios de Interesse Turístico (AMITESP). Pelo guia EmSampa, são <strong>sete praças de pedágio</strong>: Caieiras, Itupeva, Sumaré e Limeira, na Bandeirantes, e Rio Claro, Itirapina e Araraquara, na Washington Luís. Existe uma alternativa pela SP-333, por Itápolis, de 419 km.</p>
          <div className="m-painel"><h3>Cuidado no trecho final</h3><p>As estradas que chegam à cidade são quase todas de pista simples: a SP-321, vinda de Catanduva, e a SP-304, no trecho por Sales. A vicinal por Urupês, a mais rápida para quem vem de Rio Preto, tem muito caminhão. O levantamento é do ge. Se for voltar à noite, programe paradas.</p></div>

          <h2 id="onibus">De ônibus: do Tietê à rodoviária</h2>
          <p>A <strong>Piracicabana</strong> é a única viação que aparece nos sites de passagem para a cidade. Ela liga Novo Horizonte ao Terminal Tietê, em São Paulo, e a Campinas, Araraquara, São Carlos, Itápolis, Borborema e ao ABC.</p>
          <ul>
            <li><strong>Tempo:</strong> cerca de 7 horas a partir do Tietê.</li>
            <li><strong>Preço:</strong> a partir de R$ 209,55 na consulta de 20 de dezembro de 2026, no Embarca.ai, para o ônibus das 14h30.</li>
            <li><strong>Horários:</strong> a oferta muda conforme o dia. Na consulta de 14 de dezembro, no Omio, havia três saídas diretas por dia.</li>
            <li><strong>Rodoviária de Novo Horizonte:</strong> Rua José Alves do Valê, 90.</li>
          </ul>
          <p>Em semana de jogo grande, compre com antecedência e confira o horário da volta antes de fechar a ida.</p>

          <h2 id="aviao">De avião: qual é o aeroporto mais próximo</h2>
          <p>Novo Horizonte tem um aeródromo (código SDNH), mas o portal não encontrou voos comerciais para ele. O aeroporto com voos regulares mais próximo é o de <strong>São José do Rio Preto (SJP)</strong>, a 93 km do Jorjão, segundo o ge.</p>
          <ul>
            <li><strong>Voo:</strong> cerca de 1h12 de Congonhas, segundo o Rome2Rio. A oferta de voos diretos é limitada: <Link href="/novo-horizonte/saindo-de-rio-preto">veja quais cidades têm voo e quanto custa o Uber</Link>.</li>
            <li><strong>Do aeroporto à cidade:</strong> cerca de 1h30 por estrada. Não há ônibus direto conhecido, então combine carro alugado, táxi ou transporte por aplicativo antes.</li>
            <li><strong>Plano B:</strong> Bauru e Ribeirão Preto também têm aeroporto, e o restante da viagem é por terra.</li>
          </ul>

          <h2 id="distancias">Distâncias até Novo Horizonte</h2>
          <table className="m-tabela">
            <thead><tr><th>Saindo de</th><th>Distância</th><th>Caminho</th></tr></thead>
            <tbody>
              <tr><td><Link href="/novo-horizonte/saindo-de-catanduva">Catanduva</Link></td><td>52 km (50 min)</td><td>SP-321</td></tr>
              <tr><td><Link href="/novo-horizonte/saindo-de-rio-preto">São José do Rio Preto</Link></td><td>85 a 100 km</td><td>Vicinal por Urupês ou SP-321</td></tr>
              <tr><td>Jaú</td><td>123 km</td><td>Confira no mapa</td></tr>
              <tr><td>Ribeirão Preto</td><td>169 km</td><td>SP-322, SP-333 e SP-304</td></tr>
              <tr><td>São Paulo</td><td>404 a 419 km</td><td>SP-348, SP-310, SP-331 e SP-304</td></tr>
            </tbody>
          </table>
          <p>As distâncias variam conforme a fonte e o ponto de partida: ge, AMITESP, EmSampa, Como Chegar e DistanceCalculator.</p>

          <h2 id="onde-ficar">Onde ficar em Novo Horizonte</h2>
          <p>Há poucas vagas. O cadastro da cidade tem <strong>quatro hospedagens</strong>, dois hotéis e duas pousadas, segundo o ge, e a maior delas, a Pousada Jardins, recebe a concentração do time da casa. Em dia de jogo, muita gente dorme em <strong>Catanduva</strong>, a 52 km, ou em <strong>São José do Rio Preto</strong>.</p>
          <p>Veja nomes, endereços e dicas em <Link href="/noticias/onde-se-hospedar-novo-horizonte-jogo-jorjao-catanduva-rio-preto">onde se hospedar em Novo Horizonte e região</Link>.</p>

          <h2 id="o-que-fazer">O que fazer em Novo Horizonte</h2>
          <p>A cidade é <strong>Município de Interesse Turístico</strong> desde 2017. Os atrativos citados pelo governo do estado e pela AMITESP são:</p>
          <ul>
            <li><strong>Praia do Vale Formoso:</strong> no distrito de Vale Formoso, à beira do Tietê, com clube náutico, quiosques para alugar, caiaque e stand up paddle.</li>
            <li><strong>Fonte Encantada:</strong> de 1962, na Praça Dr. Euclydes Cardoso Castilho, no centro, em frente à Igreja Matriz de São José. É um dos pontos mais visitados.</li>
            <li><strong>Capelas rurais:</strong> o projeto Fé na Estrada reúne capelas antigas da zona rural.</li>
            <li><strong>Rio Tietê:</strong> esportes náuticos e a prova NH Tietê Adventure, realizada desde 2014.</li>
            <li><strong>Sabores de NH:</strong> mostra anual com receitas tradicionais da cidade.</li>
            <li><strong>Estádio Jorjão:</strong> a casa do {CLUBE}, campeão da Série B de 2026, com capacidade para 16 mil pessoas.</li>
          </ul>
          <h3>E a cachoeira?</h3>
          <p>Muita gente procura por cachoeira em Novo Horizonte. Nenhuma das fontes oficiais de turismo consultadas cita uma no município. A <strong>Cachoeira da Fazenda Novo Horizonte</strong>, que aparece nos resultados, fica em outra cidade: Lourdes (SP).</p>

          <h2 id="jogo">Vai ver o jogo? Próximas partidas no Jorjão</h2>
          <p>Em 2027, o {CLUBE} vai disputar a primeira Série A da sua história, e o clube garantiu todos os jogos como mandante em Novo Horizonte. O estádio fica na <strong>Avenida Domingos Baraldo, 2879, Vila Patti</strong>.</p>
          {jogos.length > 0 && (
            <table className="m-tabela">
              <thead><tr><th>Data</th><th>Jogo</th><th>Competição</th></tr></thead>
              <tbody>{jogos.map((j) => <tr key={j.data + j.adversario}><td>{j.quando}</td><td><b>Novorizontino</b> x {j.adversario}</td><td>{j.competicao}</td></tr>)}</tbody>
            </table>
          )}
          <p>Datas da FPF e da tabela básica da CBF; os horários ainda dependem das federações. Leia também <Link href="/noticias/como-chegar-novo-horizonte-jorjao-carro-onibus-aviao">como chegar ao estádio Jorjão</Link>, a <Link href="/tabela">tabela do Paulistão</Link> e a <Link href="/novorizontino">página do Novorizontino</Link>.</p>

          <h2>A cidade em números</h2>
          <div className="m-stats">
            <div><b>38.324</b><span>habitantes (Censo 2022)</span></div>
            <div><b>1917</b><span>instalação do município</span></div>
            <div><b>28/10</b><span>aniversário da cidade</span></div>
            <div><b>447 m</b><span>de altitude</span></div>
          </div>
          <p>Quem nasce em Novo Horizonte é novo-horizontino. A cana-de-açúcar é a principal atividade econômica, com duas usinas no município.</p>

          <h2 id="perguntas">Perguntas frequentes</h2>
          {FAQ.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}

          <div className="m-painel m-painel-nota"><h3>Como este guia foi feito</h3><p>O Portal O Novorizontino é feito em Novo Horizonte. As informações foram conferidas em 20 de dezembro de 2026 nas fontes listadas abaixo. Preços, horários e voos mudam: confirme antes de viajar. Achou algo desatualizado? <a href="mailto:comoquefazmarketing@gmail.com">Avise a redação</a>.</p></div>
          <p className="m-credito">Fontes: <a href="https://plataforma.turismo.sp.gov.br/conheca-o-municipio-turistico-de-novo-horizonte" target="_blank" rel="noopener noreferrer">Turismo SP</a>, <a href="https://amitesp.com.br/municipios/novo-horizonte" target="_blank" rel="noopener noreferrer">AMITESP</a>, <a href="https://nossosaopaulo.com.br/cidades/regiao-03/novo-horizonte/index.html" target="_blank" rel="noopener noreferrer">Nosso São Paulo (dados do IBGE)</a>, <a href="https://www.antenadosnofutebol.com.br/campeonatos-nacionais/8b2a534c-c227-42db-a9f9-fcdbb6a125c2-aeroporto-a-93-km-e-poucas-opcoes-de-hospedagem-devem-desafiar-rivais-do-novorizontino-na-serie-a-de-2027" target="_blank" rel="noopener noreferrer">Antenados no Futebol (levantamento do ge)</a>, <a href="https://queropassagem.com.br/rodoviaria-de-novo-horizonte" target="_blank" rel="noopener noreferrer">Quero Passagem</a>, <a href="https://www.rome2rio.com/pt/s/S%C3%A3o-Paulo/Novo-Horizonte-S%C3%A3o-Paulo-Brasil" target="_blank" rel="noopener noreferrer">Rome2Rio</a>, Embarca.ai, Omio, EmSampa, Wikipédia, <a href="https://www.gremionovorizontino.com.br/estrutura/" target="_blank" rel="noopener noreferrer">site oficial do clube</a> e <a href="https://www.lourdes.sp.gov.br/portal/turismo/0/9/1604/cachoeira-da-fazenda-novo-horizonte" target="_blank" rel="noopener noreferrer">Prefeitura de Lourdes</a>.</p>
        </div>
      </div>
    </main>
  );
}
