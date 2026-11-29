// Matérias publicadas direto no código, sem depender do banco.
// Têm prioridade sobre a tabela `postagens` quando o slug coincide.
// O HTML usa os blocos visuais do portal (classes .m-*), estilizados em globals.css:
//   .m-stats (números)  .m-painel (quadro)  .m-linha (linha do tempo)  .m-ficha (escalação)
//   .m-tabela (tabela)  .m-duo (duas colunas)  .m-citacao  .m-credito

export interface MateriaEstatica {
  id: string;
  titulo: string;
  slug: string;
  categoria: string;
  resumo_ia: string;
  conteudo: string;
  autor_ia: string;
  imagem_capa: string | null;
  /** Onde está o assunto da foto (CSS object-position). No celular a capa é cortada; isto mantém o rosto à vista. */
  foco?: string;
  criado_em: string;
  fonte_nome: string;
  fonte_url: string;
}

const TITULO_SERIE_B = `
<p class="m-credito">Foto de capa: taça do Brasileirão Série B · CBF/Divulgação</p>

<p>No começo do ano, este portal publicou um manifesto que dizia que o acesso era questão de honra. Em novembro, o Novorizontino transformou a frase em fato: o Tigre do Vale vai disputar a Série A do Campeonato Brasileiro pela primeira vez em sua história, e chega lá como <strong>campeão da Série B 2026</strong>.</p>

<div class="m-stats">
  <div><b>73</b><span>pontos</span></div>
  <div><b>21</b><span>vitórias</span></div>
  <div><b>10</b><span>empates</span></div>
  <div><b>7</b><span>derrotas</span></div>
</div>

<h2>Duas datas para a história</h2>
<ol class="m-linha">
  <li><time>07.11</time><div><b>O acesso</b>Pela 37ª rodada, no Jorjão, o Tigre saiu atrás do Fortaleza e virou para 2 a 1, com gols de Matheus Bianqui e Luís Oyama. A vitória garantiu matematicamente uma das vagas diretas.</div></li>
  <li><time>14.11</time><div><b>A taça</b>Na última rodada, no Heriberto Hülse, Juninho saiu do banco e fez o gol do 1 a 0 sobre o Criciúma. O título ficou em Novo Horizonte e o Juventude terminou com o vice.</div></li>
</ol>

<div class="m-painel">
  <h3>A ficha do título · Criciúma 0 × 1 Novorizontino</h3>
  <p class="m-ficha">Jordi; Madson (Iván Alvariño), Carlinhos, Eduardo Brock e Sander; Luís Oyama, Matheus Bianqui e Rômulo (Juninho); Reidiney (Ronald Barcellos), Robson (Carlão) e Diego Galo (Maykon Jesus).</p>
  <p class="m-ficha-tec">Técnico: <b>Enderson Moreira</b> · Gol: <b>Juninho</b>, 23' do 2º tempo</p>
</div>

<h2>O treinador do acesso</h2>
<p>O título também entrou para a história de Enderson Moreira. Foi a quarta vez que o técnico levou um clube à Série A, depois de Goiás, América-MG e Botafogo, igualando a marca de Guto Ferreira e Givanildo Oliveira. O contrato dele foi renovado até o fim de 2027.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>Destaque da campanha</h3>
    <p><b>Rômulo</b> terminou a Série B com <b>12 gols e 10 assistências</b> e entrou na seleção do campeonato.</p>
  </div>
  <div class="m-painel">
    <h3>Ano cheio</h3>
    <p>Além do título nacional, o Tigre foi <b>vice-campeão paulista</b> em 2026.</p>
  </div>
</div>

<h2>Três anos de "quase"</h2>
<table class="m-tabela">
  <thead><tr><th>Temporada</th><th>Série B</th><th>Resultado</th></tr></thead>
  <tbody>
    <tr><td>2023</td><td>5º lugar</td><td>A um ponto do G4</td></tr>
    <tr><td>2024</td><td>5º lugar</td><td>A um ponto do G4</td></tr>
    <tr><td>2025</td><td>7º lugar</td><td>60 pontos, queda no 2º turno</td></tr>
    <tr class="m-destaque"><td>2026</td><td><b>Campeão</b></td><td><b>73 pontos · acesso inédito</b></td></tr>
  </tbody>
</table>

<h2>O que vem agora</h2>
<p>Fundado em 2010, o clube de uma cidade de cerca de 40 mil habitantes estreia na Série A em 2027. Antes disso, em janeiro, entra em campo no Campeonato Paulista com um novo nome: <strong>FURIA Novorizontino</strong>, fruto da parceria anunciada em 26 de novembro.</p>

<blockquote class="m-citacao">Era questão de honra. Cumprimos.</blockquote>

<p>O Portal O Novorizontino segue fazendo o que faz desde o primeiro dia: cobertura independente, de torcedor pra torcedor.</p>
`;

const FURIA = `
<p class="m-credito">Imagem de capa: escudos do Grêmio Novorizontino e da FURIA</p>

<p>Duas semanas depois de levantar a taça da Série B, o Grêmio Novorizontino anunciou, na quinta-feira (26), uma parceria com a FURIA, organização brasileira conhecida mundialmente nos esportes eletrônicos e que tem o atacante Neymar entre os sócios.</p>

<div class="m-stats">
  <div><b>26.11</b><span>anúncio</span></div>
  <div><b>JAN</b><span>estreia do nome</span></div>
  <div><b>2027</b><span>Série A inédita</span></div>
</div>

<h2>Quem cuida do quê</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Novorizontino</h3>
    <p>A <b>gestão do futebol</b> continua com a diretoria atual: elenco, comissão técnica e departamento de futebol.</p>
  </div>
  <div class="m-painel m-painel-furia">
    <h3>FURIA</h3>
    <p>Assume <b>marca, marketing, patrocínios, comunicação, produção de conteúdo</b> e desenvolvimento comercial.</p>
  </div>
</div>

<h2>Novo nome a partir de janeiro</h2>
<p>O clube passa a se chamar <strong>FURIA Novorizontino</strong>. A nova identidade estreia já no Campeonato Paulista de 2027 e acompanha o time na primeira participação da história na Série A do Brasileirão.</p>

<ol class="m-linha">
  <li><time>26.11.26</time><div><b>Anúncio oficial</b>Clube e FURIA divulgam o acordo e a mudança de nome.</div></li>
  <li><time>JAN.27</time><div><b>Paulistão</b>Primeiros jogos com a identidade FURIA Novorizontino.</div></li>
  <li><time>2027</time><div><b>Série A</b>Estreia na elite do futebol brasileiro.</div></li>
</ol>

<div class="m-painel">
  <h3>Bastidores do acordo</h3>
  <p>Segundo o Brazil Journal, a frente será comandada por <b>André Akkari</b> e pelo COO da FURIA, <b>Gustavo Chamati</b>. A publicação informa ainda que o acordo dá à FURIA uma <b>opção de compra do clube</b> e que a operação faz parte do plano da organização de se tornar um grupo de mídia, esportes e entretenimento.</p>
</div>

<h2>O que muda para o torcedor</h2>
<p>A promessa das duas partes é ampliar a visibilidade do clube e atrair novas oportunidades comerciais. Na prática, a expectativa é de mais conteúdo, mais presença digital e uma aproximação entre a torcida tradicional de Novo Horizonte e o público jovem que acompanha a FURIA nos games.</p>
<p>Ainda faltam detalhes importantes, como a nova identidade visual, o uniforme de 2027 e os primeiros patrocinadores da nova fase. O Portal O Novorizontino vai acompanhar cada anúncio.</p>

<div class="m-painel m-painel-nota">
  <h3>Nossa posição</h3>
  <p>O Portal O Novorizontino é um veículo independente e não tem vínculo com o clube nem com a FURIA. Seguimos com a mesma linha editorial: informação, bastidores e a voz da torcida aurinegra, agora na elite do futebol brasileiro.</p>
</div>
`;

const ALVARINO = `
<p class="m-credito">Foto: arquivo do Portal O Novorizontino</p>

<p>O zagueiro argentino <strong>Iván Alvariño</strong> anunciou neste sábado (28), nas redes sociais, que não seguirá no Novorizontino em 2027. Na despedida, ele escreveu que <em>"hoje tenho que encerrar uma etapa da minha carreira"</em> e fez questão de agradecer a todos que fizeram parte do caminho.</p>

<p>O Portal O Novorizontino retribui: <strong>obrigado, Iván.</strong> Você vestiu a 22 na temporada mais vitoriosa da história do clube.</p>

<div class="m-stats">
  <div><b>22</b><span>camisa</span></div>
  <div><b>2026</b><span>temporada no Tigre</span></div>
  <div><b>🏆</b><span>campeão da Série B</span></div>
  <div><b>🥈</b><span>vice paulista</span></div>
</div>

<h2>Um ano para guardar</h2>
<p>Alvariño chegou emprestado pelo Remo para a temporada de 2026 e fez parte do elenco que foi vice-campeão paulista, conquistou o acesso inédito à Série A e levantou a taça da Série B. Na noite do título, contra o Criciúma, ele entrou em campo no lugar de Madson.</p>

<ol class="m-linha">
  <li><time>DEZ.25</time><div><b>Chegada</b>Anunciado como reforço para a temporada, junto com o goleiro César Augusto e o atacante Hélio Borges.</div></li>
  <li><time>MAR.26</time><div><b>Paulistão</b>Presente nos mata-matas contra Santos e Corinthians e na decisão contra o Palmeiras.</div></li>
  <li><time>14.11.26</time><div><b>Campeão</b>Em campo no Heriberto Hülse, na conquista do título da Série B.</div></li>
  <li><time>28.11.26</time><div><b>Despedida</b>Anuncia a saída e agradece à torcida aurinegra.</div></li>
</ol>

<div class="m-painel">
  <h3>Trajetória</h3>
  <p>Formado no <b>Boca Juniors</b>, clube em que fez parte do elenco campeão da Copa Argentina de 2020, o defensor de 25 anos chegou ao futebol brasileiro em 2022 pelo <b>Guarani</b>. Depois passou por <b>Amazonas</b> e <b>Remo</b> antes de defender o Novorizontino.</p>
</div>

<blockquote class="m-citacao">Obrigado, Iván. Você faz parte da história.</blockquote>

<p>O próximo destino do zagueiro ainda não foi divulgado. No Tigre FC, o jogo do portal, o elenco já foi atualizado: a vaga na zaga está aberta no <a href="/tigre-fc#time-dos-sonhos">Time dos Sonhos</a>, e a torcida pode pedir um substituto no <a href="/tigre-fc#mercado">Mercado da Torcida</a>.</p>
`;

export const MATERIAS_ESTATICAS: MateriaEstatica[] = [
  {
    id: 'estatica-ivan-alvarino-se-despede-do-novorizontino',
    titulo: 'Obrigado, Iván: Alvariño se despede do Novorizontino depois do ano do título',
    slug: 'ivan-alvarino-se-despede-do-novorizontino',
    categoria: 'Mercado',
    resumo_ia: 'O zagueiro argentino anunciou a saída neste sábado e agradeceu ao clube. Ele fez parte do elenco vice-campeão paulista e campeão da Série B em 2026.',
    conteudo: ALVARINO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/ivan-alvarino-despedida.webp',
    foco: '74% 18%',
    criado_em: '2026-11-28T23:30:00-03:00',
    fonte_nome: 'Instagram de Iván Alvariño (@a.ivanalvarino)',
    fonte_url: 'https://www.instagram.com/a.ivanalvarino/',
  },
  {
    id: 'estatica-novorizontino-campeao-serie-b-2026-acesso-serie-a',
    titulo: 'Campeão e na elite: o Novorizontino cumpriu a promessa de 2026',
    slug: 'novorizontino-campeao-serie-b-2026-acesso-serie-a',
    categoria: 'Brasileirão',
    resumo_ia: 'Depois de três temporadas batendo na trave, o Tigre do Vale garantiu o acesso inédito contra o Fortaleza e fechou a Série B com o título diante do Criciúma.',
    conteudo: TITULO_SERIE_B.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/novorizontino-campeao-serie-b-2026.webp',
    criado_em: '2026-11-28T20:00:00-03:00',
    fonte_nome: 'Grêmio Novorizontino, Flashscore, O Liberal e Revista Oeste',
    fonte_url: 'https://www.gremionovorizontino.com.br/2026/11/15/campeao-novorizontino-vence-o-criciuma-fecha-a-serie-b-em-primeiro-lugar-e-levanta-a-taca-inedita/',
  },
  {
    id: 'estatica-novorizontino-anuncia-parceria-furia-novo-nome-2027',
    titulo: 'FURIA Novorizontino: o que muda com a parceria anunciada pelo clube',
    slug: 'novorizontino-anuncia-parceria-furia-novo-nome-2027',
    categoria: 'Clube',
    resumo_ia: 'Campeão da Série B, o Novorizontino anunciou parceria com a FURIA e passará a se chamar FURIA Novorizontino a partir de janeiro de 2027. A gestão do futebol segue com a diretoria atual.',
    conteudo: FURIA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/novorizontino-furia-parceria.webp',
    criado_em: '2026-11-28T20:01:00-03:00',
    fonte_nome: 'Brazil Journal, Exame e Gazeta Esportiva',
    fonte_url: 'https://braziljournal.com/o-gremio-novorizontino-subiu-a-serie-a-a-furia-vai-junto',
  },
];

export function getMateriaEstatica(slug: string): MateriaEstatica | null {
  return MATERIAS_ESTATICAS.find((m) => m.slug === slug) ?? null;
}

/** Matéria estática mais recente (usada como manchete quando for mais nova que a do banco). */
export function materiaEstaticaMaisRecente(): MateriaEstatica | null {
  return [...MATERIAS_ESTATICAS].sort((a, b) => b.criado_em.localeCompare(a.criado_em))[0] ?? null;
}
