-- Matérias da nova fase: título da Série B, acesso à Série A e parceria com a FURIA.
-- Rodar no SQL Editor do Supabase. A matéria da FURIA entra por último e vira a manchete do HomeHero.
-- Os slugs são os mesmos usados nos links do Manifesto, CTSection e NovaEraFuria.
-- imagem_capa = NULL usa a foto do Jorjão como fallback; troque pela URL de uma foto com direito de uso.

insert into postagens (titulo, slug, categoria, resumo_ia, conteudo, autor_ia, imagem_capa, status, fonte_nome, fonte_url, criado_em)
values (
  'Campeão e na elite: o Novorizontino cumpriu a promessa de 2026',
  'novorizontino-campeao-serie-b-2026-acesso-serie-a',
  'Brasileirão',
  'Depois de três temporadas batendo na trave, o Tigre do Vale garantiu o acesso inédito contra o Fortaleza e fechou a Série B com o título diante do Criciúma.',
  $html$
<p>No começo do ano, este portal publicou um manifesto que dizia que o acesso era questão de honra. Em novembro, o Novorizontino transformou a frase em fato: o Tigre do Vale vai disputar a Série A do Campeonato Brasileiro pela primeira vez em sua história, e chega lá como campeão da Série B 2026.</p>

<h2>7 de novembro: o dia do acesso</h2>
<p>Pela 37ª e penúltima rodada, o Novorizontino recebeu o Fortaleza no Jorjão precisando vencer. Saiu atrás no placar, mas virou para 2 a 1, com gols de Matheus Bianqui e Luís Oyama, e garantiu matematicamente uma das vagas diretas na elite. Com o resultado, o time chegou aos 70 pontos e manteve a liderança.</p>
<p>O acesso também entrou para a história de Enderson Moreira. Foi a quarta vez que o técnico levou um clube à Série A, depois de Goiás, América-MG e Botafogo, igualando a marca de Guto Ferreira e Givanildo Oliveira.</p>

<h2>14 de novembro: a taça</h2>
<p>Na última rodada, já com a vaga garantida, o Tigre foi a Criciúma e venceu por 1 a 0 no Heriberto Hulse. O resultado confirmou o título da Série B. O Juventude, que também subiu, ficou com o vice.</p>
<p>Entre os destaques da campanha está Rômulo, com 12 gols e 10 assistências.</p>

<h2>Três anos de "quase"</h2>
<p>O título tem um peso especial porque veio depois de muita frustração. Em 2023 e 2024, o Novorizontino terminou em quinto lugar, a um ponto do grupo de acesso. Em 2025, perdeu força no segundo turno e fechou em sétimo. Em 2026, o roteiro mudou.</p>

<h2>O que vem agora</h2>
<p>Fundado em 2010, o clube de uma cidade de cerca de 40 mil habitantes estreia na Série A em 2027. Antes disso, em janeiro, entra em campo no Campeonato Paulista com um novo nome: FURIA Novorizontino, fruto da parceria anunciada em 26 de novembro.</p>
<p>O Portal O Novorizontino segue fazendo o que faz desde o primeiro dia: cobertura independente, de torcedor pra torcedor. Era questão de honra. Cumprimos.</p>
$html$,
  'Redação O Novorizontino',
  null,
  'published',
  'Flashscore, O Povo, Revista Oeste e TVT News',
  'https://www.flashscore.com.br/noticias/futebol-brasileirao-serie-b-novorizontino-vira-sobre-fortaleza-e-garante-acesso-inedito-a-serie-a/lYzYbKRs/',
  now() - interval '1 minute'
);

insert into postagens (titulo, slug, categoria, resumo_ia, conteudo, autor_ia, imagem_capa, status, fonte_nome, fonte_url, criado_em)
values (
  'FURIA Novorizontino: o que muda com a parceria anunciada pelo clube',
  'novorizontino-anuncia-parceria-furia-novo-nome-2027',
  'Clube',
  'Campeão da Série B, o Novorizontino anunciou parceria com a FURIA e passará a se chamar FURIA Novorizontino a partir de janeiro de 2027. A gestão do futebol segue com a diretoria atual.',
  $html$
<p>Duas semanas depois de levantar a taça da Série B, o Grêmio Novorizontino anunciou, na quinta-feira (26), uma parceria com a FURIA, organização brasileira conhecida mundialmente nos esportes eletrônicos e que tem o atacante Neymar entre os sócios.</p>

<h2>Novo nome a partir de janeiro</h2>
<p>Com o acordo, o clube passa a se chamar FURIA Novorizontino. A nova identidade estreia já no Campeonato Paulista de 2027 e acompanha o time na primeira participação da história na Série A do Brasileirão.</p>

<h2>Quem cuida do quê</h2>
<p>A divisão de responsabilidades é o ponto central do acordo:</p>
<ul>
  <li><strong>Futebol:</strong> a gestão esportiva continua com os atuais dirigentes do Novorizontino.</li>
  <li><strong>FURIA:</strong> assume as áreas de marca, marketing, patrocínios, comunicação, produção de conteúdo e desenvolvimento comercial.</li>
</ul>
<p>Segundo o Brazil Journal, a frente será comandada por André Akkari e pelo COO da FURIA, Gustavo Chamati. A publicação informa ainda que o acordo dá à FURIA uma opção de compra do clube e que a operação faz parte do plano da organização de se tornar um grupo de mídia, esportes e entretenimento.</p>

<h2>O que muda para o torcedor</h2>
<p>A promessa das duas partes é ampliar a visibilidade do clube e atrair novas oportunidades comerciais. Na prática, a expectativa é de mais conteúdo, mais presença digital e uma aproximação entre a torcida tradicional de Novo Horizonte e o público jovem que acompanha a FURIA nos games.</p>
<p>Ainda faltam detalhes importantes, como a nova identidade visual, o uniforme de 2027 e os primeiros patrocinadores da nova fase. O Portal O Novorizontino vai acompanhar cada anúncio.</p>

<h2>Nossa posição</h2>
<p>O Portal O Novorizontino é um veículo independente e não tem vínculo com o clube nem com a FURIA. Seguimos com a mesma linha editorial: informação, bastidores e a voz da torcida aurinegra, agora na elite do futebol brasileiro.</p>
$html$,
  'Redação O Novorizontino',
  null,
  'published',
  'Brazil Journal, Exame e Gazeta Esportiva',
  'https://braziljournal.com/o-gremio-novorizontino-subiu-a-serie-a-a-furia-vai-junto',
  now()
);
