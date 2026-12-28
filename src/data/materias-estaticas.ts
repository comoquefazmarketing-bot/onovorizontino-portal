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
  /** Capa vertical para o celular (o topo da matéria é alto e estreito; uma capa larga vira um zoom). */
  capa_mobile?: string;
  /** Crédito da imagem de capa (autor ou fonte). Aparece na capa e nas artes de compartilhar. */
  credito_capa?: string;
  /** Código do vídeo do YouTube (11 caracteres), mostrado no topo do texto. */
  video_youtube?: string;
  /** Marca o vídeo como transmissão ao vivo (selo vermelho). */
  video_ao_vivo?: boolean;
  criado_em: string;
  /** Data da última atualização relevante (vira dateModified para o Google). */
  atualizado_em?: string;
  /** Título para o Google (até ~60 caracteres). Sem ele, vale o título da matéria. */
  titulo_seo?: string;
  /** Descrição para o Google (até ~155 caracteres). Sem ela, vale o resumo. */
  descricao_seo?: string;
  /** Termos que as pessoas buscam (keywords e dados estruturados). */
  palavras_chave?: string[];
  /** Perguntas e respostas que já aparecem no texto da matéria (dados estruturados FAQPage). */
  faq?: { pergunta: string; resposta: string }[];
  /** Enquete rápida no fim do texto (2 a 5 opções). O voto conta uma vez por torcedor e dá XP a quem está logado. */
  enquete?: { pergunta: string; opcoes: string[] };
  /** Fotos originais do portal (feitas pela redação). Viram ImageObject no JSON-LD, com autoria
   *  e licença, e entram no sitemap de imagens, para o Google tratá-las como originais. */
  fotos_originais?: { src: string; alt: string; legenda: string }[];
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

const BALANCO_CONTRATOS = `

<p class="m-credito">Arte: Tigre FC · Portal O Novorizontino</p>

<p>Campeão da Série B e com estreia marcada na elite, o Tigre começou a montar o elenco de 2027. A torcida quer saber quem continua do grupo que fez história, e o Portal O Novorizontino reuniu tudo o que já está confirmado: <strong>quem fica, quem saiu e até quando vai cada contrato</strong>.</p>

<div class="m-hud">
  <div class="m-hud-top"><span>Elenco 2027 · janela aberta</span><span><b>11</b> de 34 garantidos</span></div>
  <div class="m-barra"><i style="width: 32%"></i></div>
  <div class="m-hud-leg"><span>Com contrato em 2027</span><span>A definir</span></div>
</div>

<div class="m-stats">
  <div><b>11</b><span>com contrato em 2027</span></div>
  <div><b>2</b><span>renovações anunciadas</span></div>
  <div><b>23</b><span>situação a definir</span></div>
  <div><b>2</b><span>saídas do grupo campeão</span></div>
</div>

<h2>Quem já está garantido</h2>
<p>Onze jogadores do elenco campeão têm vínculo para a próxima temporada. Os cards dourados vão além: Juninho, autor do gol do título, Diego Galo e Tavinho têm contrato até o fim de 2028. Os verdes acabaram de renovar.</p>

<div class="m-cards">
  <div class="m-card m-tier-lenda"><img src="/tigre-fc/atletas/juninho.webp" alt="Juninho"><span class="m-card-pos">VOL</span><span class="m-card-selo">Até 2028</span><b>Juninho</b><em>Gol do título</em></div>
  <div class="m-card m-tier-lenda"><img src="/tigre-fc/atletas/diego-galo.webp" alt="Diego Galo"><span class="m-card-pos">MEI</span><span class="m-card-selo">Até 2028</span><b>Diego Galo</b><em>Meia</em></div>
  <div class="m-card m-tier-lenda"><img src="/tigre-fc/atletas/tavinho.webp" alt="Tavinho"><span class="m-card-pos">MEI</span><span class="m-card-selo">Até 2028</span><b>Tavinho</b><em>Meia-atacante</em></div>
  <div class="m-card m-tier-renovou"><img src="/tigre-fc/atletas/madson.webp" alt="Madson"><span class="m-card-pos">LAT</span><span class="m-card-selo">Renovou</span><b>Madson</b><em>Até dez/2027</em></div>
  <div class="m-card m-tier-renovou"><img src="/tigre-fc/atletas/sander.webp" alt="Sander"><span class="m-card-pos">LAT</span><span class="m-card-selo">Renovou</span><b>Sander</b><em>Até dez/2027</em></div>
  <div class="m-card"><img src="/tigre-fc/atletas/jordi.webp" alt="Jordi"><span class="m-card-pos">GOL</span><span class="m-card-selo">Até 2027</span><b>Jordi</b><em>Goleiro</em></div>
  <div class="m-card"><img src="/tigre-fc/atletas/cesar-augusto.webp" alt="César"><span class="m-card-pos">GOL</span><span class="m-card-selo">Até 2027</span><b>César</b><em>Goleiro</em></div>
  <div class="m-card"><img src="/tigre-fc/atletas/patrick.webp" alt="Patrick"><span class="m-card-pos">ZAG</span><span class="m-card-selo">Até 2027</span><b>Patrick</b><em>Zagueiro</em></div>
  <div class="m-card"><img src="/tigre-fc/atletas/eduardo-brock.webp" alt="Eduardo Brock"><span class="m-card-pos">ZAG</span><span class="m-card-selo">Até 2027</span><b>Eduardo Brock</b><em>Zagueiro</em></div>
  <div class="m-card"><img src="/tigre-fc/atletas/luis-oyama.webp" alt="Luís Oyama"><span class="m-card-pos">VOL</span><span class="m-card-selo">Até 2027</span><b>Luís Oyama</b><em>Volante</em></div>
  <div class="m-card"><img src="/tigre-fc/atletas/helio-borges.webp" alt="Hélio Borges"><span class="m-card-pos">ATA</span><span class="m-card-selo">Até 2027</span><b>Hélio Borges</b><em>Atacante</em></div>
</div>

<h2>As movimentações de novembro</h2>
<ol class="m-linha">
  <li><time>23.11</time><div><b>Sander renova</b>O lateral-esquerdo de 36 anos, titular na reta final da Série B, foi o primeiro nome confirmado para Brasileirão, Paulistão e Copa do Brasil de 2027.</div></li>
  <li><time>23.11</time><div><b>Madson fica</b>No mesmo dia, o clube anunciou a renovação do lateral-direito, peça importante na conquista da Série B.</div></li>
  <li><time>NOV.26</time><div><b>Enderson segue</b>O técnico acertou a renovação até o fim de 2027 e comanda o Tigre na primeira Série A da história.</div></li>
  <li><time>25.11</time><div><b>Renato Palm se aposenta</b>Aos 35 anos, o zagueiro pendura as chuteiras depois de 21 anos de carreira, com o título da Série B como despedida.</div></li>
  <li><time>28.11</time><div><b>Iván se despede</b>Emprestado pelo Remo, o zagueiro argentino anunciou que não segue em 2027.</div></li>
</ol>

<h2>Quem ainda vai ser definido</h2>
<p>A maior parte do grupo tem contrato até o fim de 2026. Nenhuma dispensa foi anunciada até aqui: a diretoria ainda vai decidir, caso a caso, quem renova. Os nomes em vermelho têm o prazo mais curto: pela base de contratos do portal, o vínculo vai só até novembro de 2026.</p>

<p class="m-chips-titulo">Defesa</p>
<div class="m-chips">
  <span>João Scapin · GOL</span><span>Lucas Ribeiro · GOL</span><span>Paulo Henrique · GOL</span>
  <span>Maykon Jesus · LAT</span><span>Jhilmar Lora · LAT</span><span>Arthur Barbosa · LAT</span>
  <span>Carlinhos · ZAG</span><span>Gabriel Bahia · ZAG</span>
</div>
<p class="m-chips-titulo">Meio-campo</p>
<div class="m-chips">
  <span>Léo Naldi · VOL</span><span>Miguel Contiero · VOL</span><span class="m-urgente">Marlon · VOL</span>
  <span>Rômulo · MEI</span><span>Matheus Bianqui · MEI</span><span>Hector · MEI</span>
</div>
<p class="m-chips-titulo">Ataque</p>
<div class="m-chips">
  <span>Robson · ATA</span><span>Reidiney · ATA</span><span class="m-urgente">Carlão · ATA</span>
  <span class="m-urgente">Ronald Barcellos · ATA</span><span>Vinícius Paiva · ATA</span><span>Diego Mathias · ATA</span>
  <span>Jardiel · ATA</span><span class="m-urgente">Nicolas Careca · ATA</span><span>Titi Ortiz · ATA</span>
</div>

<h2>Os casos que dependem de outros clubes</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Rômulo</h3>
    <p>O camisa 10, que entrou na seleção da Série B, pertence ao <b>Palmeiras</b>, que tem 70% dos direitos econômicos. O clube paulista busca uma definição para o futuro do meia e, por enquanto, não fala em novo empréstimo.</p>
  </div>
  <div class="m-painel">
    <h3>Matheus Bianqui</h3>
    <p>Um dos jogadores mais regulares da campanha, o meia pertence ao <b>Coritiba</b> e está emprestado até o fim de 2026. Para ficar, depende de um novo acordo entre os clubes.</p>
  </div>
</div>

<h2>Quem saiu</h2>
<p>Do grupo campeão, duas despedidas até agora: o zagueiro <b>Renato Palm</b>, que anunciou a aposentadoria aos 35 anos, e <b>Iván Alvariño</b>, que encerrou o empréstimo e não segue em 2027. Durante a temporada, outros dois nomes deixaram o clube: o atacante <b>Dantas</b>, negociado com o Athletico-PR em julho, e o lateral <b>Mayk</b>, que foi para o Remo em março.</p>

<div class="m-cards">
  <div class="m-card m-tier-saiu m-tier-lenda-fim"><img src="/tigre-fc/atletas/renato-palm.webp" alt="Renato Palm"><span class="m-card-pos">ZAG</span><span class="m-carimbo m-carimbo-ouro">FIM DE CARREIRA</span><b>Renato Palm</b><em>Aposentadoria</em></div>
  <div class="m-card m-tier-saiu"><img src="/img/materias/ivan-alvarino-despedida.webp" alt="Iván Alvariño" style="object-position: 74% 18%"><span class="m-card-pos">ZAG</span><span class="m-carimbo">SAIU</span><b>Iván Alvariño</b><em>Fim do empréstimo</em></div>
</div>

<blockquote class="m-citacao">Quem subiu o Tigre merece respeito. A gente atualiza cada renovação assim que o clube anunciar.</blockquote>

<p>O elenco também está atualizado no Tigre FC, o jogo do portal: os cards mostram até quando vai o contrato de cada jogador e quem já renovou. Monte o seu time na <a href="/tigre-fc">pré-temporada</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>Informações reunidas até 29 de novembro de 2026, a partir dos anúncios do clube, da imprensa esportiva e da base de contratos do Portal O Novorizontino. O portal é independente e não tem vínculo com o clube nem com a FURIA.</p>
</div>
`;

const CARAVANA_KINGS_CUP = `
<p class="m-credito">Arte: divulgação da caravana · Capítulo 1 da parceria</p>

<p>Hoje a parceria entre o Novorizontino e a FURIA sai do papel e vai para a arquibancada. Pela primeira vez, a torcida de Novo Horizonte pega a estrada para empurrar a <strong>FURIA FC</strong> na <strong>Kings Cup</strong>, na Trident Arena. É o primeiro encontro das duas torcidas, que a partir de 2027 vestem a mesma camisa: o <strong>FURIA Novorizontino</strong>.</p>

<div class="m-stats">
  <div><b>1</b><span>primeira caravana da parceria</span></div>
  <div><b>6</b><span>horas de estrada até a Trident</span></div>
  <div><b>2</b><span>jogos possíveis no mesmo dia</span></div>
  <div><b>1</b><span>taça para defender</span></div>
</div>

<h2>O que está em jogo</h2>
<p>A FURIA FC chega como <strong>atual campeã da Kings Cup</strong>: levantou a taça em 2025 depois de empatar com a G3X e vencer nos shootouts. Agora joga pelo bi, e a torcida de Novo Horizonte vai estar lá para ver de perto.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>18h · Semifinal</h3>
    <p><b>Podpah Funkbol × FURIA FC</b><br>O primeiro jogo da noite. Ganhou, está na final.</p>
  </div>
  <div class="m-painel">
    <h3>21h · Final</h3>
    <p>Se a FURIA passar, encara quem vencer <b>Dendele × LOUD</b>, a outra semifinal, com a taça em disputa.</p>
  </div>
</div>

<h2>O dia da caravana</h2>
<ol class="m-linha">
  <li><time>08H00</time><div><b>O Tigre pega a estrada</b>A caravana sai do Jorjão no ônibus da <b>Faustur Turismo</b>. A procura foi tanta que a organização trocou por um ônibus maior e abriu vagas extras.</div></li>
  <li><time>14H00</time><div><b>Chegada à Trident Arena</b>Previsão de chegada no início da tarde, com tempo de sobra para a festa antes da bola rolar.</div></li>
  <li><time>18H00</time><div><b>Semifinal</b>Podpah Funkbol × FURIA FC, com a torcida do Tigre na arquibancada.</div></li>
  <li><time>21H00</time><div><b>Final, se a FURIA passar</b>A decisão da Kings Cup, valendo o bi. Depois, a volta para Novo Horizonte.</div></li>
</ol>

<h2>Como vai ser a festa</h2>
<p>Vai ter <strong>churrasco, fogos e batuque</strong>. A Dezorganizada leva a bateria, e quem tiver instrumento pode entrar na roda. O pedido da organização é lotar a Trident de preto e amarelo: quem tem a camisa do Novorizontino vai com ela; quem não tem, vai de preto ou amarelo, as cores que agora as duas torcidas dividem.</p>

<blockquote class="m-citacao">Bora lotar a Trident de preto e furioso!</blockquote>

<h2>Por que hoje é diferente</h2>
<p>A parceria foi anunciada em novembro e muda até o nome do clube a partir de 2027. Mas parceria de verdade se constrói na arquibancada. A torcida do Tigre, acostumada a lotar o Jorjão, agora leva o mesmo grito para outro palco, ao lado da comunidade da FURIA. É o primeiro capítulo de uma história que o Portal O Novorizontino vai contar de perto.</p>

<p>O portal acompanha a caravana e volta com o resultado e as imagens da torcida depois dos jogos. Leia também como foi o <a href="/noticias/novorizontino-anuncia-parceria-furia-novo-nome-2027">anúncio da parceria com a FURIA</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>Informações da organização da caravana, da Faustur Turismo e da tabela da Kings Cup, atualizadas em 30 de novembro de 2026. O Portal O Novorizontino é independente e não tem vínculo oficial com o clube nem com a FURIA.</p>
</div>
`;

const COLETIVA_AO_VIVO = `
<p class="m-credito">Transmissão: TV FURIA Novorizontino</p>

<p>A <strong>primeira coletiva de imprensa como FURIA Novorizontino</strong> foi transmitida ao vivo nesta segunda-feira (30), da sede da Federação Paulista, pelo canal oficial do clube no YouTube. A íntegra está no player acima. Veja a <a href="/noticias/repercussao-coletiva-furia-novorizontino">repercussão na mídia e nas redes</a>.</p>

<div class="m-stats">
  <div><b>1ª</b><span>coletiva com o novo nome</span></div>
  <div><b>2027</b><span>contrato de Enderson renovado</span></div>
  <div><b>41</b><span>dias até a estreia no Paulistão</span></div>
</div>

<h2>Por que essa coletiva importou</h2>
<p>A parceria com a FURIA foi anunciada em novembro e muda até o nome do clube a partir de 2027. Foi a primeira vez que o FURIA Novorizontino falou com a imprensa com a nova identidade, a pouco mais de um mês da estreia no Paulistão, contra o Corinthians, no dia 10 de janeiro, e da primeira Série A da história do clube.</p>

<h2>O que a torcida queria ouvir</h2>
<ul>
  <li><b>O projeto da parceria:</b> o que muda no dia a dia do clube com a FURIA.</li>
  <li><b>O elenco de 2027:</b> renovações, saídas e os primeiros reforços para a Série A.</li>
  <li><b>A torcida:</b> como fica a relação com o Jorjão e com a comunidade da FURIA.</li>
</ul>

<p>Veja também o <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">balanço dos contratos para 2027</a> e como foi o <a href="/noticias/novorizontino-anuncia-parceria-furia-novo-nome-2027">anúncio da parceria</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>Transmissão oficial do canal TV FURIA Novorizontino no YouTube. O Portal O Novorizontino é independente e não tem vínculo oficial com o clube nem com a FURIA.</p>
</div>
`;

const REPERCUSSAO_COLETIVA = `
<p class="m-credito">Fontes: assessoria de imprensa do FURIA Novorizontino, TV FURIA Novorizontino, Terra, ESPN, CBN Ribeirão, Brazil Journal, Sport Insider, Beira do Campo e perfis públicos no X</p>

<p>A primeira coletiva do <strong>FURIA Novorizontino</strong>, na sede da Federação Paulista, terminou com uma notícia de campo: <strong>Enderson Moreira fica</strong>. Quatro dias depois do anúncio da parceria, o termômetro segue alto. A imprensa nacional quer entender o negócio, as redes respondem com números grandes e a conversa se divide entre empolgação e desconfiança.</p>

<div class="m-stats">
  <div><b>~900 mil</b><span>visualizações do vídeo do anúncio da FURIA no X</span></div>
  <div><b>+20 mil</b><span>novos seguidores do clube desde a parceria</span></div>
  <div><b>2027</b><span>até quando vai o contrato de Enderson</span></div>
  <div><b>41</b><span>dias até a estreia contra o Corinthians</span></div>
</div>

<h2>O recado da coletiva: Enderson fica</h2>
<p>Por videoconferência, o técnico confirmou que assinou até o fim de 2027. Ele disse que se sente mais motivado porque o alcance do clube vai ser maior com a parceria, lembrou o título da Série B e a final do Paulistão e garantiu que o grupo está pronto para enfrentar os grandes na Série A.</p>

<blockquote class="m-citacao">Juntos vamos alcançar níveis maiores.</blockquote>
<p>A frase do treinador foi registrada pelo Terra.</p>

<h2>O que o clube oficializou</h2>
<p>O evento na sede da FPF reuniu cerca de 100 convidados, entre investidores, executivos, criadores de conteúdo e imprensa. Falaram Sandro Cabrera, conselheiro de administração da SAF; André Akkari, CEO da TMG, holding dona da FURIA; o diretor-presidente Genilson Rocha; os investidores Roberto de Biasi e Jorge de Biasi Filho; o diretor executivo Edgard Montemor; e Cris Guedes, cofundador da FURIA.</p>
<ul>
  <li><b>Quem faz o quê:</b> a FURIA cuida de marca, marketing, patrocínios, comunicação, produção de conteúdo e área comercial. O futebol segue com a estrutura do Novorizontino.</li>
  <li><b>A casa é o Jorjão:</b> todos os jogos como mandante em 2027 serão em Novo Horizonte. Sandro Cabrera descartou mudar o mando nesta temporada.</li>
  <li><b>O objetivo:</b> levar a marca Novorizontino mais longe, no Brasil e fora dele, sem mexer no padrão esportivo do clube.</li>
  <li><b>Os mascotes:</b> o Tigre e o Furico, a pantera da FURIA, trocaram de camisa na foto oficial.</li>
</ul>
<blockquote class="m-citacao">Os jogos serão mandados em Novo Horizonte.</blockquote>
<p>A garantia, de Sandro Cabrera, está no comunicado oficial do clube.</p>

<h2>O termômetro da imprensa</h2>
<ol class="m-linha">
  <li><time>Negócio</time><div><b>Opção de compra</b>Brazil Journal e Sport Insider mostraram que o contrato dá à FURIA uma opção de compra da SAF, hoje da família de Biasi, com intermediação do Itaú BBA. André Akkari, CEO da holding dona da FURIA, disse que o grupo quer virar sócio de verdade.</div></li>
  <li><time>Neymar</time><div><b>Embaixador, não dono</b>O nome do atacante puxou as manchetes, mas, segundo o ge, ele não faz parte do quadro societário da FURIA nem da administração. O vínculo dele é com o time da Kings League.</div></li>
  <li><time>Bastidor</time><div><b>O Botafogo-SP disse não</b>A ESPN e a CBN Ribeirão revelaram que a FURIA procurou o Botafogo de Ribeirão Preto em 2025. O clube recusou porque não aceitava mudar nome e uniforme.</div></li>
  <li><time>Estádio</time><div><b>Pacaembu: especulação encerrada</b>A ideia de jogos na capital circulou durante a semana. Na coletiva, o clube cortou o assunto: em 2027, todos os jogos como mandante serão no Jorjão.</div></li>
</ol>

<h2>O termômetro das redes</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>O que esquentou</h3>
    <p>O vídeo do anúncio no perfil da FURIA passou de 880 mil visualizações no X. Segundo o perfil DataFut, o clube ganhou mais de 20 mil seguidores desde o início da parceria. Antes da coletiva, a ideia de jogos no Pacaembu animou parte da comunidade da FURIA, e muita gente pediu uma camisa especial.</p>
  </div>
  <div class="m-painel">
    <h3>O que dividiu</h3>
    <p>A troca de nome virou alvo de zoeira, principalmente de torcedores de outros clubes, com piadas de rebaixamento e críticas à mudança de identidade. Também apareceram defensores lembrando que o Tigre chega à Série A por mérito de campo.</p>
  </div>
</div>

<h2>A leitura do portal</h2>
<div class="m-chips">
  <span>Imprensa nacional: quente</span><span>Redes: quentes, com muita zoeira</span><span class="m-urgente">Ainda sem resposta: escudo, uniforme e valores</span>
</div>
<p>A temperatura é de <strong>curiosidade alta e confiança em construção</strong>. Fora de Novo Horizonte, o assunto é o negócio e o nome de Neymar. Para quem é do Tigre, a coletiva trouxe o que mais importa agora: a comissão técnica do acesso está mantida para a Série A, e o Jorjão segue como casa em todos os jogos. O desafio da FURIA, apontado até por analistas do mercado, é transformar seguidor de rede social em torcedor de arquibancada. Escudo, uniforme e valores do contrato seguem sem confirmação pública até a publicação desta matéria.</p>

<p>Perdeu a coletiva? <a href="/noticias/coletiva-furia-novorizontino-ao-vivo">Assista à íntegra aqui no portal</a>. Leia também como foi o <a href="/noticias/novorizontino-anuncia-parceria-furia-novo-nome-2027">anúncio da parceria</a> e o <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">balanço dos contratos para 2027</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>Análise do Portal O Novorizontino com base na coletiva transmitida pela TV FURIA Novorizontino e em reportagens de Terra, ESPN, CBN Ribeirão, Brazil Journal, Sport Insider e Beira do Campo, publicadas até as 15h de 30 de novembro de 2026, e no comunicado oficial do clube, publicado no mesmo dia. Os números das redes são os exibidos publicamente no X. O Portal O Novorizontino é independente e não tem vínculo oficial com o clube nem com a FURIA.</p>
</div>
`;

const MERCADO_CARLAO_CARECA = `
<p class="m-credito">Fontes: Esportes O POVO, Diário do Nordeste, Meu Vozão e Canal do Vozão · Arte: Portal O Novorizontino</p>

<p>O mercado da bola chegou ao Tigre. <strong>Carlão e Nicolas Careca</strong>, dois atacantes do elenco campeão da Série B, estão encaminhados com o <strong>Ceará</strong> para 2027, segundo a imprensa de Fortaleza. Os dois terminaram o vínculo com o Novorizontino em novembro e chegariam sem custo de transferência. Até a publicação desta matéria, nenhum dos clubes tinha confirmado oficialmente os acertos.</p>

<figure class="m-foto">
  <img src="/img/materias/carlao-nicolas-careca-foto.webp" alt="Carlão e Nicolas Careca lado a lado, com a camisa listrada do Novorizontino" loading="lazy">
  <figcaption>Carlão (à esquerda) e Nicolas Careca em fotos oficiais do elenco de 2026 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>2</b><span>atacantes do elenco campeão a caminho do Ceará</span></div>
  <div><b>34</b><span>anos de Carlão, o camisa 9</span></div>
  <div><b>2</b><span>acessos seguidos de Nicolas Careca: Coritiba e Tigre</span></div>
  <div><b>15/12</b><span>reapresentação do elenco do Ceará</span></div>
</div>

<h2>Os dois casos</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Carlão</h3>
    <p>O centroavante de 34 anos foi o mais recente nome encaminhado pelo Ceará, segundo o Esportes O POVO desta terça-feira (1º). Pelo levantamento do Canal do Vozão, ele disputou 48 jogos na temporada, com 10 gols e 2 assistências, e fez parte da campanha do título da Série B.</p>
  </div>
  <div class="m-painel">
    <h3>Nicolas Careca</h3>
    <p>O atacante de 29 anos foi o primeiro do Tigre a aparecer na lista do Ceará. O Esportes O POVO e o Diário do Nordeste trataram a negociação como encaminhada, ainda sem assinatura, e com aval do novo técnico do Ceará, Alex de Souza. Nicolas emendou dois acessos seguidos à Série A: pelo Coritiba em 2025 e pelo Novorizontino em 2026.</p>
  </div>
</div>

<h2>Em que pé está</h2>
<ol class="m-linha">
  <li><time>29/11</time><div><b>Nicolas Careca na lista</b>O Esportes O POVO publica que o Ceará tem cinco reforços encaminhados para 2027, entre eles o atacante do Tigre, livre no mercado após o fim do contrato.</div></li>
  <li><time>30/11</time><div><b>Carlão entra na pauta</b>Veículos de Fortaleza passam a citar o centroavante como reforço encaminhado. O Meu Vozão lista os dois atacantes como acertados.</div></li>
  <li><time>01/12</time><div><b>Ainda sem anúncio</b>O Esportes O POVO confirma Carlão encaminhado. Nem o Ceará nem o Novorizontino anunciaram os acertos até agora.</div></li>
</ol>

<h2>O que muda no ataque do Tigre</h2>
<p>As duas saídas abrem espaço no setor que mais rodou na Série B. Para a Série A, o Tigre já tem <strong>Hélio Borges</strong> com contrato até o fim de 2027, e a situação de outros atacantes, como Robson, Reidiney, Vinícius Paiva, Diego Mathias, Jardiel e Titi Ortiz, ainda vai ser definida. Na coletiva desta segunda-feira, o clube confirmou que o futebol segue com a estrutura do Novorizontino, e é dela que devem sair as reposições.</p>

<div class="m-chips">
  <span class="m-urgente">Carlão · encaminhado com o Ceará</span><span class="m-urgente">Nicolas Careca · encaminhado com o Ceará</span><span>Hélio Borges · contrato até dez/2027</span>
</div>

<p>Veja como está cada contrato no <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">balanço do elenco para 2027</a> e o que saiu da <a href="/noticias/repercussao-coletiva-furia-novorizontino">primeira coletiva do FURIA Novorizontino</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>As negociações foram noticiadas pela imprensa do Ceará e não tinham confirmação oficial dos clubes até as 14h de 1º de dezembro de 2026. O portal atualiza esta matéria quando houver anúncio. Os números de Carlão são do levantamento do Canal do Vozão, reproduzido pelo URB News.</p>
</div>
`;

const CHECAGEM_PATRICK_REINALDO_BOLASIE = `
<p class="m-credito">Checagem: Portal O Novorizontino · Fontes consultadas: ge, Terra, oGol, TMC, Mix Vale e perfis públicos no X</p>

<p>Desde o dia 27 de novembro, circula nas redes que o FURIA Novorizontino já fechou com <strong>Patrick de Paula</strong>, <strong>Reinaldo</strong> e <strong>Yannick Bolasie</strong> para 2027. O portal checou a origem da informação e a situação de cada jogador. <strong>Até agora, nenhuma das três contratações foi confirmada</strong>, e a notícia nasceu num único perfil de torcida.</p>

<div class="m-chips">
  <span class="m-urgente">Patrick de Paula · não confirmado</span><span class="m-urgente">Reinaldo · não confirmado</span><span class="m-urgente">Bolasie · não confirmado</span>
</div>

<h2>De onde veio</h2>
<ol class="m-linha">
  <li><time>27/11</time><div><b>O post de origem</b>O perfil Central Novorizontino, no X, publica como "informação exclusiva" que o clube fechou com os três. O perfil se apresenta como página de notícias, entretenimento e zoeiras da torcida, e indica que a página oficial do clube é outra.</div></li>
  <li><time>28/11</time><div><b>As réplicas</b>O site TMC reproduz a lista, mas atribui a informação à Central Novorizontino, sem apuração própria. Outros sites e perfis copiam o texto, alguns com o mesmo erro de digitação do post original.</div></li>
  <li><time>01/12</time><div><b>Ainda sem anúncio</b>O clube não anunciou nenhum dos três. A primeira coletiva do FURIA Novorizontino, em 30 de novembro, não tratou de reforços, e nenhum grande veículo publicou apuração própria confirmando os acertos.</div></li>
</ol>

<h2>O que se sabe de cada nome</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Patrick de Paula</h3>
    <p>O volante de 27 anos, ex-Palmeiras e Botafogo, assinou com o Sport em agosto com contrato até o fim da temporada. Em 26 de novembro, um dia antes do boato, disse ao ge que tem vontade de renovar e ficar no Sport em 2027, e que deixa a negociação com a diretoria.</p>
  </div>
  <div class="m-painel">
    <h3>Reinaldo</h3>
    <p>O lateral-esquerdo de 36 anos é um dos símbolos do Mirassol, com contrato até o fim de 2026. Não há declaração dele nem do Mirassol sobre uma saída para o Novorizontino.</p>
  </div>
</div>
<div class="m-painel">
  <h3>Yannick Bolasie</h3>
  <p>O atacante congolês de 37 anos rescindiu com a Chapecoense e está livre no mercado, segundo o Terra, ainda sem destino definido para 2027. O nome dele já tinha sido ligado ao Novorizontino em 2024, quando deixou o Criciúma, mas a negociação não foi adiante.</p>
</div>

<h2>O veredito</h2>
<p><strong>Não confirmado.</strong> A informação vem de uma única fonte não oficial e foi replicada sem checagem. Ela não é impossível: os três terminam contrato e poderiam chegar sem custo. Mas, até a publicação desta matéria, não há anúncio do clube, nem confirmação dos jogadores ou dos clubes atuais, nem apuração de veículo que tenha ouvido as partes.</p>
<p>Notícias confirmadas do mercado do Tigre: <a href="/noticias/mercado-carlao-nicolas-careca-ceara">Carlão e Nicolas Careca encaminhados com o Ceará</a> e o <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">balanço dos contratos para 2027</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta checagem</h3>
  <p>Checagem feita até as 18h30 de 1º de dezembro de 2026. Se o clube anunciar algum dos três, o portal atualiza esta matéria e publica a notícia na hora.</p>
</div>
`;

const MARLON_DESPEDIDA = `
<p class="m-credito">Fontes: Esperança FM (Novo Horizonte), oGol e Futebol Interior · Arte: Portal O Novorizontino</p>

<p>Fim de ciclo para um dos jogadores mais identificados com o Tigre. <strong>Marlon Prezotti</strong> se despediu do FURIA Novorizontino depois de quatro temporadas, segundo a Esperança FM, de Novo Horizonte. O contrato do meio-campista, de 36 anos, terminou em novembro, e ele não segue para 2027.</p>

<figure class="m-foto">
  <img src="/img/materias/marlon-despedida-foto.webp" alt="Marlon com a camisa listrada do Novorizontino em duas poses, de mãos na cintura e comemorando com os punhos cerrados" loading="lazy">
  <figcaption>Marlon em fotos oficiais do elenco de 2026 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>4</b><span>temporadas com a camisa do Tigre</span></div>
  <div><b>137</b><span>jogos pelo Novorizontino, segundo o oGol</span></div>
  <div><b>8</b><span>gols marcados pelo clube</span></div>
  <div><b>36</b><span>anos, com estreia profissional em 2009</span></div>
</div>

<h2>A trajetória no Tigre</h2>
<ol class="m-linha">
  <li><time>Dez/2022</time><div><b>A chegada</b>Depois de passagens por Fortaleza, Ceará e Juventude, Marlon chega a Novo Horizonte para a temporada de 2023.</div></li>
  <li><time>2023</time><div><b>De volta à elite paulista</b>Faz 48 jogos na temporada e participa do acesso que levou o Tigre de volta à primeira divisão do Paulistão.</div></li>
  <li><time>2024</time><div><b>Noite no Morumbis</b>Está na campanha da classificação histórica diante do São Paulo, no Morumbis, e completa 49 jogos no ano.</div></li>
  <li><time>Jul/2025</time><div><b>A lesão</b>Rompe o ligamento cruzado do joelho num jogo contra o CRB e fica fora até o fim da temporada. Mesmo assim, o clube renova o contrato dele para 2026.</div></li>
  <li><time>2026</time><div><b>Campeão da Série B</b>De volta aos gramados, faz parte do grupo que conquista o título inédito da Série B e o primeiro acesso do clube à Série A.</div></li>
</ol>

<h2>Liderança além dos números</h2>
<p>Mais do que os jogos e os gols, Marlon deixa a marca de liderança dentro do elenco e de identificação com Novo Horizonte. A recuperação da lesão grave aos 35 anos e o retorno a tempo de fazer parte do título fecham a passagem dele pelo Tigre com uma história que a torcida não vai esquecer.</p>

<blockquote class="m-citacao">Obrigado, Marlon.</blockquote>

<p>Veja quem fica e quem sai no <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">balanço dos contratos para 2027</a> e a <a href="/noticias/ivan-alvarino-se-despede-do-novorizontino">despedida de Iván Alvariño</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>A despedida foi publicada pela Esperança FM em 1º de dezembro de 2026. Os números são do oGol, somando as temporadas de 2023 a 2026. O portal atualiza esta matéria se o clube divulgar novas informações.</p>
</div>
`;

const ROMULO_FUTURO = `
<p class="m-credito">Fontes: ESPN, Terra, Netflu, 365Scores, The Football, Bolavip, Tribuna de Jundiaí e Portal do Palestra · Arte: Portal O Novorizontino</p>

<p>O camisa 10 do acesso pode não estar no Tigre na Série A. <strong>Rômulo</strong>, autor de 18 gols e 13 assistências em 2026, tem o empréstimo ao Novorizontino terminando no fim de dezembro. O <strong>Palmeiras</strong>, dono da maior parte dos direitos, não conta com ele para 2027 e quer vendê-lo. Enquanto isso, o <strong>Fluminense</strong> já fez sondagens, e o Tigre quer mantê-lo, mas esbarra no preço.</p>

<figure class="m-foto">
  <img src="/img/materias/romulo-futuro-foto.webp" alt="Rômulo com a camisa listrada do Novorizontino em duas poses, de mãos na cintura e fazendo um coração com as mãos" loading="lazy">
  <figcaption>Rômulo em fotos oficiais do elenco de 2026 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>18</b><span>gols em 49 jogos pelo Tigre em 2026</span></div>
  <div><b>13</b><span>assistências na temporada</span></div>
  <div><b>70%</b><span>dos direitos são do Palmeiras; o Tigre tem 30%</span></div>
  <div><b>US$ 5 mi</b><span>pedidos pelo Palmeiras, cerca de R$ 25 milhões</span></div>
</div>

<h2>Por que o Tigre pode perder o Rômulo</h2>
<ol class="m-linha">
  <li><time>Fev/2024</time><div><b>A venda</b>Revelado pelo Novorizontino, Rômulo vai para o Palmeiras, que compra 70% dos direitos. O Tigre fica com os outros 30%.</div></li>
  <li><time>2025</time><div><b>Sem espaço no Palmeiras</b>Com poucos jogos no Verdão, ele é emprestado ao Ceará e, em agosto, volta ao Novorizontino por empréstimo até o fim de 2026.</div></li>
  <li><time>Set/2026</time><div><b>Recusa à Rússia</b>Segundo a ESPN, o Palmeiras aprovou uma oferta de cerca de US$ 4 milhões do futebol russo, mas o jogador preferiu continuar no Brasil.</div></li>
  <li><time>Nov/2026</time><div><b>Campeão e na vitrine</b>Com o título da Série B, o Palmeiras confirma que não conta com ele em 2027, fixa o preço em US$ 5 milhões e praticamente descarta um novo empréstimo.</div></li>
  <li><time>Dez/2026</time><div><b>O empréstimo acaba</b>Rômulo se reapresenta ao Palmeiras e entra no mercado na janela de dezembro e janeiro.</div></li>
</ol>

<h2>Quem está de olho</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Fluminense</h3>
    <p>Segundo a ESPN, o clube carioca sondou a situação do meia, mas ainda não fez proposta oficial. O interesse tem relação com o fim do ciclo de <strong>Paulo Henrique Ganso</strong>, cujo contrato termina em dezembro sem acordo de renovação: Rômulo é visto como uma reposição para a criação. O preço alto é o obstáculo, porque o Flu planeja gastar menos em 2027.</p>
  </div>
  <div class="m-painel">
    <h3>Outros interessados</h3>
    <p>O Botafogo também monitora o jogador, segundo o Portal do Palestra, e o Bragantino aparece entre os interessados, segundo o Netflu. Nenhuma negociação avançou até agora.</p>
  </div>
</div>

<h2>E o Tigre?</h2>
<p>O Novorizontino quer manter o seu camisa 10 na Série A, mas não tem como pagar o valor pedido pelo Palmeiras, segundo o The Football. A saída seria um acordo em outras bases. Os 30% dos direitos que o Tigre manteve dão ao clube uma parte de qualquer venda futura, o que pode pesar na conversa. Outro ponto é a relação entre os dois clubes, que o próprio Novorizontino descreve como de parceria, inclusive na base.</p>
<p>A chegada da FURIA, que assume a área comercial em 2027, também entra na conta. A parceria não muda quem decide o futebol, mas a nova capacidade de atrair patrocínios pode influenciar o que o clube consegue oferecer. Por enquanto, isso é uma pergunta em aberto, não um fato.</p>

<div class="m-chips">
  <span class="m-urgente">Empréstimo termina em dezembro</span><span>Palmeiras quer vender em definitivo</span><span>Fluminense: sondagem, sem proposta</span>
</div>

<h2>O que está em jogo</h2>
<p>Rômulo foi o jogador mais decisivo da temporada do acesso, com 31 participações diretas em gols, entre o vice do Paulistão e o título da Série B. Perder o camisa 10 sem uma reposição à altura seria o maior desfalque do Tigre para a estreia na elite. Junto com as saídas de Marlon, Carlão e Nicolas Careca, o caso mostra o tamanho da reformulação que o clube tem pela frente.</p>

<p>Leia também: <a href="/noticias/mercado-carlao-nicolas-careca-ceara">Carlão e Nicolas Careca encaminhados com o Ceará</a>, <a href="/noticias/marlon-se-despede-do-novorizontino">a despedida de Marlon</a> e o <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">balanço dos contratos para 2027</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>Levantamento com base em reportagens publicadas até 1º de dezembro de 2026. Os números de Rômulo em 2026 são os divulgados por Netflu e 365Scores. Não há negociação oficial anunciada por nenhum dos clubes. O portal atualiza esta matéria quando houver definição.</p>
</div>
`;

const VERDADE_OU_BOATO = `
<p class="m-credito">Checagem: Portal O Novorizontino · Fontes: comunicado oficial do clube, ESPN, Terra, ge, Sport Insider, Brazil Journal, Esportes O POVO e Diário do Nordeste</p>

<p>Desde que o Grêmio Novorizontino anunciou a parceria com a FURIA e a mudança de nome para <strong>FURIA Novorizontino</strong> em 2027, as redes se encheram de teorias: Neymar dono do clube, jogos no Pacaembu, a FURIA comprando a SAF, reforços já fechados. O portal checou as 10 teorias mais repetidas sobre o futuro do Tigre e mostra, com fonte, o que é <strong>verdade</strong>, o que é <strong>boato</strong> e o que ainda está <strong>em aberto</strong>.</p>

<figure class="m-foto">
  <img src="/img/materias/coletiva-furia-dirigentes-foto.webp" alt="Sete homens posam lado a lado diante de um painel do FURIA Novorizontino" loading="lazy">
  <figcaption>Encontro na coletiva de 30 de novembro, que oficializou a parceria com a FURIA · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>5</b><span>teorias falsas ou descartadas</span></div>
  <div><b>2</b><span>verdadeiras ou encaminhadas</span></div>
  <div><b>2</b><span>ainda em aberto</span></div>
  <div><b>1</b><span>boato sem nenhuma confirmação</span></div>
</div>

<h2>1. Neymar é dono do FURIA Novorizontino?</h2>
<div class="m-chips"><span class="m-urgente">Falso</span></div>
<p>Não. Neymar é embaixador da FURIA e presidente do time da marca na Kings League, mas não é sócio do projeto. A própria assessoria do jogador esclareceu que ele é <a href="https://www.terra.com.br/esportes/futebol/furia-novorizontino-clube-recem-promovido-a-serie-a-do-brasileirao-ganha-novo-nome,42f9ec0a2a9e76391cc85e35a16d43aebfmwt33p.html" target="_blank" rel="noopener">apenas patrocinado e embaixador da marca, sem vínculo societário</a>, segundo o Terra. O ge também informou que ele não integra o quadro societário da FURIA nem tem função administrativa.</p>

<h2>2. A FURIA vai mandar no futebol do Tigre?</h2>
<div class="m-chips"><span class="m-urgente">Falso</span></div>
<p>Não. Pelo acordo oficializado na coletiva de 30 de novembro, a FURIA cuida de marca, marketing, patrocínios, comunicação, produção de conteúdo e área comercial. A gestão esportiva, com elenco, comissão técnica e base, continua com a estrutura do Novorizontino. Veja <a href="/noticias/repercussao-coletiva-furia-novorizontino">o que o clube oficializou na coletiva</a>.</p>

<h2>3. A FURIA vai comprar o Novorizontino?</h2>
<div class="m-chips"><span>Pode acontecer</span></div>
<p>É possível. O contrato entre a FURIA e os atuais donos da SAF, a família de Biasi, prevê uma <strong>opção de compra</strong> que pode ser exercida no futuro, segundo reportagem do <a href="https://sportinsider.com.br/reportagem/parceria-com-opcao-de-compra-o-negocio-por-tras-do-furia-novorizontino/" target="_blank" rel="noopener">Sport Insider</a>. A negociação teve intermediação do Itaú BBA. Ao Brazil Journal, André Akkari, CEO da holding dona da FURIA, disse que o grupo quer ser sócio de verdade. Por enquanto, é uma opção, não uma compra.</p>

<h2>4. O Tigre foi a segunda opção da FURIA?</h2>
<div class="m-chips"><span>Verdade</span></div>
<p>Sim, segundo a <a href="https://www.espn.com.br/futebol/serie-b/artigo/_/id/17569444/clube-serie-b-procurado-furia-antes-novorizontino-recusou-proposta-temos-compromisso" target="_blank" rel="noopener">ESPN</a>. A FURIA conversou antes com o Botafogo de Ribeirão Preto, que não aceitou mudar o nome e o uniforme e encerrou as tratativas. O Novorizontino topou o projeto, incluindo o novo nome.</p>

<h2>5. O FURIA Novorizontino vai jogar no Pacaembu?</h2>
<div class="m-chips"><span class="m-urgente">Descartado em 2027</span></div>
<p>Não em 2027. A ideia de levar jogos à capital circulou depois do anúncio, mas, na coletiva, o conselheiro da SAF Sandro Cabrera garantiu que todos os jogos como mandante serão em Novo Horizonte, no Estádio Jorge Ismael de Biasi, o Jorjão. Segundo o Antihype, a sugestão do Pacaembu partiu de Akkari, que reconheceu que a decisão é do departamento de futebol.</p>

<h2>6. Enderson Moreira vai sair?</h2>
<div class="m-chips"><span class="m-urgente">Falso</span></div>
<p>Não. O técnico do título da Série B confirmou na própria coletiva, por videoconferência, que renovou até o fim de 2027, segundo o <a href="https://www.terra.com.br/esportes/futebol/brasileiro-serie-a/com-contrato-renovado-para-2027-enderson-moreira-comemora-nova-parceira-da-furia-com-novorizontino-juntos-vamos-alcancar-niveis-maiores,a4fcce72def1a32aa38e66349fa0bdaf64br5f5d.html" target="_blank" rel="noopener">Terra</a>.</p>

<h2>7. Rômulo fica no Novorizontino em 2027?</h2>
<div class="m-chips"><span>Em aberto</span></div>
<p>Ainda não há definição. O empréstimo do camisa 10, autor de 18 gols e 13 assistências em 2026, termina em dezembro. O Palmeiras, dono de 70% dos direitos, não conta com ele e pede cerca de US$ 5 milhões. O Fluminense sondou, sem proposta oficial, e o Tigre quer mantê-lo, mas esbarra no preço. Entenda <a href="/noticias/romulo-futuro-novorizontino-palmeiras-fluminense">o caso Rômulo em detalhes</a>.</p>

<h2>8. Carlão e Nicolas Careca vão para o Ceará?</h2>
<div class="m-chips"><span>Encaminhado</span></div>
<p>Sim, segundo a imprensa de Fortaleza. O Esportes O POVO e o Diário do Nordeste noticiaram os dois atacantes do elenco campeão como reforços encaminhados do Ceará para 2027. Os contratos deles com o Tigre terminaram em novembro, mas ainda não há anúncio oficial. Leia <a href="/noticias/mercado-carlao-nicolas-careca-ceara">a matéria completa</a>.</p>

<h2>9. Patrick de Paula, Reinaldo e Bolasie já fecharam com o Tigre?</h2>
<div class="m-chips"><span class="m-urgente">Não confirmado</span></div>
<p>Não há confirmação. A lista nasceu em 27 de novembro num perfil de torcida no X e foi replicada sem apuração própria. Patrick de Paula disse que quer renovar com o Sport, Reinaldo tem contrato com o Mirassol até o fim de 2026 e Bolasie segue sem clube definido. Veja <a href="/noticias/checagem-patrick-de-paula-reinaldo-bolasie-novorizontino">a checagem completa</a>.</p>

<h2>10. O preto e amarelo vai acabar?</h2>
<div class="m-chips"><span class="m-urgente">Falso</span></div>
<p>Não. A camisa do FURIA Novorizontino continua preta e amarela, com a marca da FURIA e referências ao Novorizontino, segundo o <a href="https://braziljournal.com/o-gremio-novorizontino-subiu-a-serie-a-a-furia-vai-junto" target="_blank" rel="noopener">Brazil Journal</a>. No anúncio, o clube também disse que a parceria não altera a identidade do Tigre. O que ainda não foi revelado é o desenho final do escudo e do uniforme de 2027.</p>

<h2>Resumo: o que já se sabe sobre o FURIA Novorizontino</h2>
<p>O nome muda em janeiro de 2027, na estreia do Paulistão contra o Corinthians. A FURIA assume a parte comercial e de marca, o futebol segue com a estrutura do clube, Enderson Moreira fica e o Jorjão continua sendo a casa do Tigre. No mercado, Marlon já se despediu, Carlão e Nicolas Careca estão encaminhados com o Ceará e o futuro de Rômulo depende do Palmeiras. Para acompanhar o elenco, veja o <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">balanço dos contratos para 2027</a> e a <a href="/noticias/marlon-se-despede-do-novorizontino">despedida de Marlon</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta checagem</h3>
  <p>Checagem feita com informações publicadas até 2 de dezembro de 2026. Cada teoria recebe um selo: falso, verdade, encaminhado, em aberto, pode acontecer, descartado ou não confirmado. Quando houver anúncio oficial, o portal atualiza esta matéria.</p>
</div>
`;

const CESAR_MARTINS_NH = `
<p class="m-credito">Apuração: Portal O Novorizontino, com observação do jornalista Felipe Makarios na festa de Natal do clube · Fontes: O Popular, ESPN, 4oito e Wikipedia · Foto de capa: Gustavo Ribeiro / Novorizontino</p>

<p>Quem esteve na festa de Natal do <strong>FURIA Novorizontino</strong>, na noite de quinta-feira (3), em Novo Horizonte, viu um rosto conhecido da torcida: o zagueiro <strong>César Martins</strong>, que defendeu o Tigre de 2023 a 2025. O jornalista Felipe Makarios, responsável pelo portal, estava no evento e viu o jogador. A presença levantou a pergunta nas conversas: o zagueiro estaria voltando? <strong>A resposta é não.</strong> No mesmo dia, ele foi anunciado como reforço do Vila Nova para 2027.</p>

<div class="m-chips">
  <span>Visto em Novo Horizonte · 03/12</span><span class="m-urgente">Fechado com o Vila Nova</span><span>Sem negociação com o Tigre</span>
</div>

<h2>O que se sabe: César Martins assinou com o Vila Nova</h2>
<p>O Vila Nova, de Goiânia, anunciou a contratação definitiva do zagueiro de 33 anos, com contrato de uma temporada, segundo o jornal <a href="https://opopular.com.br/esporte/vila-nova-contrata-zagueiro-cesar-martins-ex-criciuma-1.3487898" target="_blank" rel="noopener">O Popular</a>. Ele é um dos primeiros reforços do clube goiano, que também garantiu vaga na Série A de 2027. Até a publicação desta matéria, não havia nenhuma informação sobre negociação com o Novorizontino.</p>

<h2>Por que ele estava em Novo Horizonte?</h2>
<p>O clube e o jogador não comentaram a visita. A explicação mais provável é a ligação que ele mantém com o Tigre, onde jogou por três temporadas e foi um dos líderes do elenco. Ex-jogadores costumam rever companheiros e funcionários no fim de ano, e a festa de Natal reuniu boa parte da família do clube. O portal não apurou nenhum outro motivo, e esta matéria não especula sobre isso.</p>

<h2>A passagem de César Martins pelo Tigre</h2>
<div class="m-stats">
  <div><b>78</b><span>jogos pelo Novorizontino</span></div>
  <div><b>9</b><span>gols marcados como zagueiro</span></div>
  <div><b>3</b><span>temporadas: 2023, 2024 e 2025</span></div>
  <div><b>1,90 m</b><span>de altura, forte no jogo aéreo</span></div>
</div>
<ol class="m-linha">
  <li><time>2023</time><div><b>A chegada</b>Depois de rodar por Benfica, Flamengo e clubes de Portugal, chega do Bolívar e vira titular na Série B, com 5 gols no ano.</div></li>
  <li><time>2024-25</time><div><b>Pilar da defesa</b>Titular absoluto nas campanhas que bateram na trave do acesso. Em 2025, a ESPN o apontava como um dos pilares da defesa menos vazada da Série B.</div></li>
  <li><time>2026</time><div><b>Criciúma</b>Sem renovar com o Tigre, joga a Série B pelo Criciúma, com 37 partidas. O clube catarinense perde a vaga no mata-mata do acesso e não renova com ele, segundo o blog Enio Biz, do 4oito.</div></li>
  <li><time>Dez/2026</time><div><b>Vila Nova</b>É anunciado pelo Vila Nova para 2027, no mesmo dia em que aparece na festa do Tigre.</div></li>
</ol>

<h2>O detalhe que a torcida não esquece</h2>
<p>César Martins saiu de Novo Horizonte um ano antes do título. O Tigre que ele ajudou a construir, com duas campanhas que ficaram perto do acesso, finalmente subiu em 2026, já sem ele. A visita na festa de fim de ano mostra que a ligação com o clube continua, mesmo com o próximo capítulo da carreira em Goiânia.</p>

<p>Leia também: <a href="/noticias/furia-novorizontino-verdade-ou-boato-10-teorias">verdade ou boato: 10 teorias sobre o futuro do Tigre</a> e o <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">balanço dos contratos para 2027</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>A presença do jogador na festa foi observada pessoalmente pelo jornalista do portal na noite de 3 de dezembro de 2026. A contratação pelo Vila Nova foi publicada pela imprensa de Goiás no mesmo dia. Os números da passagem pelo Novorizontino são da Wikipedia. Se o clube ou o jogador comentarem a visita, o portal atualiza esta matéria.</p>
</div>
`;

const HEREDA_NOVORIZONTINO = `
<p class="m-credito">Fontes: revista Placar, jornalista Lucas Rossafa, Lance, CRB e NE45 · Arte: Portal O Novorizontino</p>

<p>O FURIA Novorizontino está perto de fechar com o lateral-direito <strong>Hereda</strong>, de 28 anos, para a temporada de 2027. A negociação foi antecipada pelo jornalista <strong>Lucas Rossafa</strong>, segundo o perfil Vox Sports, e a revista <strong>Placar</strong> informou neste sábado (5) que o acerto está próximo de ser concluído. O jogador estava no CRB, de Alagoas, e chega ao fim do contrato em dezembro. Seria o primeiro reforço do Tigre para a estreia na Série A. Até a publicação desta matéria, o clube não tinha anunciado a contratação.</p>

<div class="m-stats">
  <div><b>28</b><span>anos, lateral-direito</span></div>
  <div><b>3</b><span>gols pelo CRB em 2026</span></div>
  <div><b>7</b><span>assistências na temporada</span></div>
  <div><b>10</b><span>participações em gols, a melhor marca da carreira</span></div>
</div>

<h2>Quem é Hereda</h2>
<p>Diogo Hereda da Silva foi formado nas bases de Vasco e Fluminense e se firmou no Náutico, onde fez mais de 100 jogos entre 2017 e 2022. No CRB desde 2023, foi bicampeão alagoano, passou a temporada de 2025 emprestado ao Sport, na Série A, e voltou a Maceió em 2026. Segundo o Lance, viveu em 2026 a temporada mais produtiva da carreira no ataque, com três gols e sete assistências em 47 jogos.</p>

<h2>Por que faz sentido para o Tigre</h2>
<p>A lateral direita é uma das posições que o Novorizontino precisa resolver para 2027: Alvariño e Jhilmar Lora estão entre as 10 saídas confirmadas pela diretoria, segundo a Placar, e o contrato de Raí Ramos com o clube vai até o fim de 2026. Hereda é um lateral de apoio, que participa da construção das jogadas, e já tem experiência de Série A pelo Sport. Como estava em fim de contrato, a chegada não deve envolver custo de transferência.</p>

<div class="m-chips">
  <span>Negociação avançada, segundo Placar e Lucas Rossafa</span><span class="m-urgente">Sem anúncio oficial do clube</span><span>Contrato com o CRB até dez/2026</span>
</div>

<h2>Quem trouxe a informação</h2>
<p>Lucas Rossafa é jornalista da Jovem Pan News Campinas e acompanha de perto o mercado dos clubes do interior paulista. Ele antecipou, por exemplo, a contratação do centroavante Carlão pelo Novorizontino e a ida de Waguininho para o Criciúma, ambas confirmadas depois. A Placar é uma das revistas esportivas mais tradicionais do país.</p>

<p>Acompanhe o mercado do Tigre: <a href="/noticias/furia-novorizontino-verdade-ou-boato-10-teorias">verdade ou boato, as teorias checadas</a>, <a href="/noticias/romulo-futuro-novorizontino-palmeiras-fluminense">o futuro de Rômulo</a> e o <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">balanço dos contratos para 2027</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>A negociação foi informada pelo jornalista Lucas Rossafa e pela revista Placar, que a trata como próxima de ser concluída. Ainda não foi anunciada pelo Novorizontino nem pelo CRB. Os números de Hereda em 2026 são do Lance. O portal atualiza esta matéria quando houver anúncio oficial.</p>
</div>
`;

const SAIDAS_10 = `
<p class="m-credito">Fonte: revista Placar · Arte: Portal O Novorizontino</p>

<p>A reformulação do elenco campeão da Série B começou de vez. A diretoria do <strong>FURIA Novorizontino</strong> confirmou a saída de <strong>10 jogadores</strong> para 2027, segundo a revista <a href="https://placar.com.br/mercado-da-bola/campeao-da-serie-b-novorizontino-confirma-saida-de-dez-jogadores/" target="_blank" rel="noopener">Placar</a>, publicada neste sábado (5). A lista tem seis atacantes, entre eles Hélio Borges, que tinha contrato até 2027, e Carlão e Nicolas Careca, já encaminhados com o Ceará.</p>

<figure class="m-foto">
  <img src="/img/materias/novorizontino-10-saidas-foto.webp" alt="Grade com fotos de Nicolas Careca, Hélio Borges, Carlinhos, Diego Mathias, Maykon Jesus, Carlão, Vinícius Paiva, Titi Ortiz e Jhilmar Lora com a camisa do Novorizontino" loading="lazy">
  <figcaption>Nove das dez saídas confirmadas, em fotos oficiais do elenco de 2026 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>10</b><span>saídas confirmadas pela diretoria</span></div>
  <div><b>6</b><span>atacantes deixam o elenco</span></div>
  <div><b>3</b><span>empréstimos que terminaram</span></div>
  <div><b>5</b><span>sem destino divulgado</span></div>
</div>

<h2>Quem sai e para onde</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Com destino definido</h3>
    <ul>
      <li><b>Alvariño</b>, lateral: acertou com o Botafogo-SP.</li>
      <li><b>Nicolas Careca</b>, atacante: vai para o Ceará.</li>
      <li><b>Hélio Borges</b>, atacante: vai para o Santa Cruz.</li>
      <li><b>Carlinhos</b>, zagueiro: fim do empréstimo, volta ao Noroeste.</li>
      <li><b>Diego Mathias</b>, atacante: fim do empréstimo, volta ao Noroeste.</li>
      <li><b>Maykon Jesus</b>, lateral-esquerdo: fim do empréstimo, volta ao Atlético-MG.</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>Sem destino divulgado</h3>
    <ul>
      <li><b>Carlão</b>, atacante: reserva imediato de Robson, com seis gols em 2026. A imprensa cearense o aponta como reforço encaminhado do Ceará.</li>
      <li><b>Vinícius Paiva</b>, atacante: titular frequente pela ponta esquerda.</li>
      <li><b>Titi Ortiz</b>, atacante: marcou o gol de empate no 2 a 2 com o Vila Nova.</li>
      <li><b>Jhilmar Lora</b>, lateral-direito.</li>
    </ul>
  </div>
</div>

<h2>O que muda no elenco</h2>
<p>O ataque é o setor mais mexido. Com seis saídas, ficam no grupo Robson, Reidiney, Ronald Barcellos e Jardiel, e o futuro de Rômulo, camisa 10 do acesso, depende do Palmeiras, dono de 70% dos direitos. Nas laterais, saem Alvariño, Jhilmar Lora e Maykon Jesus, o que ajuda a explicar a negociação com o lateral-direito <a href="/noticias/hereda-acerta-com-furia-novorizontino-2027">Hereda, do CRB</a>, que a Placar trata como próxima de ser concluída.</p>
<p>Somadas às despedidas de <a href="/noticias/marlon-se-despede-do-novorizontino">Marlon</a> e de Iván Alvariño e à aposentadoria de Renato Palm, as saídas mostram o tamanho da renovação que o Tigre faz para a estreia na Série A. Enderson Moreira segue no comando e terá até 10 de janeiro, estreia do Paulistão contra o Corinthians, para montar o novo grupo.</p>

<div class="m-chips">
  <span class="m-urgente">10 saídas confirmadas</span><span>Hereda: negociação avançada</span><span>Rômulo: futuro em aberto</span>
</div>

<p>Leia também: <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">o balanço dos contratos para 2027</a>, <a href="/noticias/romulo-futuro-novorizontino-palmeiras-fluminense">o caso Rômulo</a> e <a href="/noticias/furia-novorizontino-verdade-ou-boato-10-teorias">verdade ou boato: as teorias sobre o futuro do Tigre</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>As saídas foram confirmadas pela diretoria do Novorizontino à revista Placar, em reportagem de 5 de dezembro de 2026. As posições de alguns jogadores foram completadas com a base de dados do portal. O portal atualiza esta matéria a cada nova saída ou contratação anunciada.</p>
</div>
`;

const MARCIO_FLORES_REFORCOS = `
<p class="m-credito">Entrevista exclusiva ao Portal O Novorizontino · Arte: Portal O Novorizontino</p>

<p>O <strong>FURIA Novorizontino</strong> trabalha com <strong>pelo menos dez reforços</strong> para 2027, em todos os setores do campo. A informação foi passada ao Portal O Novorizontino por <strong>Marcio Flores</strong>, assessor executivo do clube, em entrevista exclusiva neste sábado (5). Segundo ele, parte desses jogadores já tem pré-contrato assinado e outra parte ainda está em negociação.</p>

<figure class="m-foto">
  <img src="/img/materias/coletiva-furia-30-11-foto.webp" alt="Dirigentes e convidados posam ao lado do mascote do Tigre no palco da coletiva do FURIA Novorizontino" loading="lazy">
  <figcaption>A coletiva de 30 de novembro, em que o clube oficializou a parceria com a FURIA · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>10+</b><span>reforços programados pela diretoria</span></div>
  <div><b>3</b><span>competições em 2027</span></div>
  <div><b>12</b><span>saídas já confirmadas</span></div>
  <div><b>0</b><span>reforços anunciados até agora</span></div>
</div>

<h2>Pré-contratos e negociações</h2>
<p>Marcio Flores contou que o planejamento contempla todos os setores, da defesa ao ataque. Alguns nomes já estão garantidos por pré-contrato, o acordo que vale a partir do fim do vínculo atual do jogador, enquanto outros seguem em conversa. O dirigente não revelou nomes, e o clube ainda não anunciou nenhuma contratação para 2027.</p>
<p>O número bate com o tamanho da reformulação. Até aqui, o Tigre confirmou <a href="/noticias/novorizontino-confirma-saida-de-10-jogadores">dez saídas</a>, além das despedidas de <a href="/noticias/marlon-se-despede-do-novorizontino">Marlon</a> e da aposentadoria de Renato Palm. O caso mais adiantado conhecido publicamente é o do lateral-direito <a href="/noticias/hereda-acerta-com-furia-novorizontino-2027">Hereda, do CRB</a>, que a imprensa trata como negociação avançada.</p>

<h2>Um "nome", mas pensando no vestiário</h2>
<p>A diretoria também quer trazer um jogador de <strong>"nome"</strong>, um reforço de peso para a primeira Série A da história do clube. Mas, segundo Marcio Flores, a escolha passa pelo vestiário: o grupo do acesso é visto como um dos trunfos do Tigre, e quem chegar precisa vir para somar, não para desequilibrar o ambiente.</p>
<p>O assessor resumiu o momento dizendo que o clube segue firme na montagem de uma equipe competitiva para as três competições de 2027: <strong>Paulistão, Série A do Brasileirão e Copa do Brasil</strong>.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O que já se sabe</h3>
    <ul>
      <li>Pelo menos dez reforços programados, em todos os setores.</li>
      <li>Parte já tem pré-contrato; parte está em negociação.</li>
      <li>Há intenção de trazer um jogador de "nome".</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>O que ainda falta</h3>
    <ul>
      <li>Os nomes dos reforços, que o clube não divulgou.</li>
      <li>O primeiro anúncio oficial.</li>
      <li>Quem seria o jogador de "nome".</li>
    </ul>
  </div>
</div>

<h2>Calendário apertado</h2>
<p>O tempo é curto. O Paulistão começa em 10 de janeiro, contra o Corinthians, em Itaquera, e Enderson Moreira terá pouco mais de um mês para integrar os novos nomes ao grupo que fica. Acompanhe cada chegada e cada saída no <a href="/mercado">Placar do Mercado</a> do portal.</p>

<div class="m-chips">
  <span class="m-urgente">Exclusivo</span><span>10+ reforços programados</span><span>Pré-contratos assinados</span><span>Um "nome" na mira</span>
</div>

<p>Leia também: <a href="/noticias/novorizontino-confirma-saida-de-10-jogadores">as 10 saídas confirmadas</a>, <a href="/noticias/hereda-acerta-com-furia-novorizontino-2027">o caso Hereda</a> e <a href="/noticias/furia-novorizontino-verdade-ou-boato-10-teorias">verdade ou boato: as teorias sobre o futuro do Tigre</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>As informações foram dadas por Marcio Flores, assessor executivo do FURIA Novorizontino, em entrevista ao jornalista Felipe Makarios, do Portal O Novorizontino, em 5 de dezembro de 2026. As falas do dirigente estão reproduzidas de forma indireta.</p>
</div>
`;

const OPINIAO_TORCIDA = `
<p class="m-credito">Opinião · Felipe Makarios, jornalista responsável pelo Portal O Novorizontino</p>

<p>Nesta semana, um grupo de torcedores, comunicadores e criadores de conteúdo foi recebido na sede da FURIA, em São Paulo, para conhecer e debater as ideias do novo uniforme do Novorizontino. Bastou a notícia circular para a torcida se dividir. Teve quem comemorasse, teve quem perguntasse "por que ele e não eu?" e teve quem diminuísse os convidados, chamando de "blogueiro" e "torcedor virtual" quem não está em todos os jogos.</p>

<figure class="m-foto">
  <img src="/img/materias/jorjao-drone-foto.webp" alt="Vista aérea do estádio Jorge Ismael de Biasi, com o gramado e as arquibancadas em preto e amarelo" loading="lazy">
  <figcaption>O Jorjão, a casa do Tigre, visto de cima · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>
<p>Vou ser sincero: eu não fui convidado, e confesso que queria estar lá. Todo mundo que ama o Tigre queria. Por isso entendo a frustração. O que não dá para aceitar é transformar esse sentimento em régua para medir quem torce mais.</p>

<h2>Torcida é um corpo só</h2>
<p>O que seria do braço sem a mão? Da cabeça sem o pescoço? Uma torcida funciona do mesmo jeito. Quem está no Jorjão faça chuva ou faça sol, e viaja para os jogos fora, é o coração batendo forte. Quem narra, comenta e entrevista no rádio é a voz. E quem cria conteúdo leva o nome do Novorizontino para lugares onde o clube nunca tinha chegado. Nenhuma dessas partes é melhor que a outra, e sem qualquer uma delas o corpo não anda.</p>
<p>Falo também por mim: vou ao estádio, crio conteúdo, participo de rádios e dou entrevistas. Faço tudo isso pelo mesmo motivo de quem sobe a arquibancada todo domingo: fortalecer o nosso time.</p>

<blockquote class="m-citacao">Ninguém é dono do Tigre. A camisa é a mesma para todo mundo.</blockquote>

<h2>O Tigre mudou de tamanho</h2>
<p>O Novorizontino que disputa a Série A em 2027 não é mais só de Novo Horizonte. A parceria com a FURIA existe justamente para isso: apresentar o clube a milhões de pessoas que nunca ouviram falar dele. Muitas vão conhecer o Tigre por um vídeo, um post ou uma matéria. Algumas vão virar sócias, comprar camisa e, um dia, encher o estádio. Quem hoje é chamado de "torcedor virtual" pode ser o vizinho de cadeira de amanhã.</p>
<p>E a reunião deu resultado. Uma das convidadas sugeriu uma ideia que, segundo quem esteve lá, vai contribuir de forma significativa para o novo manto. Ou seja: quem foi não foi só passear. Foi representar a torcida inteira, e voltou com a nossa voz dentro da camisa que vamos vestir em 2027. Haverá outras ocasiões, com outros convidados e outros papéis. Oportunidade não vai faltar para quem quer somar.</p>

<h2>Ninguém é maior que ninguém</h2>
<p>Ir a todos os jogos faz de alguém um torcedor presente, e isso merece respeito. Mas não faz ninguém maior que ninguém. O Novorizontino nasceu pequeno e chegou à elite porque muita gente, de muitos jeitos, empurrou junto.</p>
<p>No ano mais importante da nossa história, o adversário está do outro lado do campo, não do nosso lado da arquibancada. Menos ciúme, mais Tigre.</p>

<p>Leia também: <a href="/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027">Exclusivo: o Tigre programa pelo menos dez reforços para 2027</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta coluna</h3>
  <p>Texto de opinião. As ideias aqui são do autor, Felipe Makarios, jornalista responsável pelo Portal O Novorizontino.</p>
</div>
`;

const TEASER_UNIFORME = `
<p class="m-credito">Arte: Portal O Novorizontino · Com informações das redes oficiais do clube</p>

<p>O novo uniforme do <strong>FURIA Novorizontino</strong> ainda não foi apresentado, mas a contagem para o lançamento já começou. Nesta segunda-feira (7), o perfil oficial do clube no Instagram, com 287 mil seguidores, trocou a foto de perfil por um close de tecido em listras amarelas e pretas, sem mostrar a camisa inteira. Em seguida, publicou um vídeo em que a nova camisa aparece no jogo de luz e sombra, só a silhueta, sem revelar os detalhes.</p>

<div class="m-stats">
  <div><b>287 mil</b><span>seguidores no perfil oficial</span></div>
  <div><b>10/01</b><span>estreia da era FURIA, no Paulistão</span></div>
  <div><b>1º</b><span>uniforme da história do clube na Série A</span></div>
</div>

<h2>Marketing antes do lançamento</h2>
<p>A estratégia é conhecida no futebol e nos esportes eletrônicos, área de origem da FURIA: mostrar pouco para gerar curiosidade e fazer a torcida especular antes do anúncio oficial. Desde a parceria, a FURIA cuida da marca, do marketing, da comunicação e dos produtos do clube, e o novo manto é a primeira grande peça dessa nova fase.</p>
<p>Nas publicações recentes, o perfil oficial também mostrou a pantera, símbolo da FURIA, bordada sobre listras amarelas e pretas, o que reforça a combinação entre a identidade tradicional do Tigre e a marca da parceira. Mas como será a camisa por inteiro, com escudo, gola, patrocinadores e fornecedora, o clube ainda não revelou.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O que já apareceu</h3>
    <ul>
      <li>Foto de perfil com tecido listrado amarelo e preto.</li>
      <li>Vídeo com a silhueta da camisa, na luz e sombra.</li>
      <li>A pantera da FURIA bordada sobre listras do Tigre.</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>O que ainda falta saber</h3>
    <ul>
      <li>A data do lançamento oficial.</li>
      <li>O desenho completo da camisa e do escudo.</li>
      <li>Fornecedora, patrocinadores e preço.</li>
    </ul>
  </div>
</div>

<h2>A torcida no processo</h2>
<p>Torcedores e criadores de conteúdo foram recebidos na sede da FURIA, em São Paulo, para conhecer e debater as ideias do novo uniforme, e uma das convidadas deu uma sugestão que, segundo quem esteve lá, vai contribuir para o novo manto. A visita gerou debate entre os torcedores, como o portal tratou na coluna <a href="/noticias/opiniao-torcida-novorizontino-era-furia-todos-jogam-junto">"na era FURIA, todo torcedor do Tigre joga junto"</a>.</p>
<p>A estreia da nova identidade está marcada para <strong>10 de janeiro de 2027</strong>, contra o Corinthians, na abertura do Paulistão. A tendência é que a camisa seja apresentada antes disso, mas o clube ainda não confirmou a data.</p>

<div class="m-chips">
  <span class="m-urgente">Novo manto vem aí</span><span>Silhueta revelada</span><span>Lançamento sem data</span>
</div>

<p>Leia também: <a href="/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027">Exclusivo: o Tigre programa pelo menos dez reforços para 2027</a> e acompanhe o <a href="/mercado">Placar do Mercado</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>As informações vêm das publicações do perfil oficial do FURIA Novorizontino no Instagram em 7 de dezembro de 2026. O portal não reproduz as imagens do clube; a capa é uma arte própria. O lançamento oficial será noticiado em nova matéria.</p>
</div>
`;

const YAGO_FELIPE = `
<p class="m-credito">Arte: Portal O Novorizontino · Com informações do ogol</p>

<p>O FURIA Novorizontino tem mais um nome encaminhado para a primeira Série A da sua história. Segundo o portal <strong>ogol</strong>, o clube acertou os detalhes com o meia <strong>Yago Felipe</strong>, de 31 anos, que deixou a Chapecoense. Ele seria, ao lado do lateral-direito <a href="/noticias/hereda-acerta-com-furia-novorizontino-2027">Hereda, ex-CRB</a>, um dos dois primeiros reforços do Tigre para 2027. O clube ainda não fez anúncio oficial.</p>

<div class="m-stats">
  <div><b>31</b><span>anos</span></div>
  <div><b>MEI</b><span>meio-campista central</span></div>
  <div><b>13</b><span>jogos pela Chape no 2º semestre</span></div>
  <div><b>Livre</b><span>vínculo com a Chape encerrado</span></div>
</div>

<h2>Livre no mercado</h2>
<p>A Chapecoense oficializou o fim do vínculo com o jogador. Yago Felipe chegou ao clube catarinense no segundo semestre, depois de começar o ano no Sport, e fez 13 partidas. Ele virou peça importante no time, mas não conseguiu evitar o rebaixamento. Como o contrato terminava no fim de 2026 e ele decidiu não renovar, o meia pode assinar sem custo de transferência.</p>

<h2>Quem é Yago Felipe</h2>
<p>Nascido em Limoeiro do Norte, no Ceará, Yago Felipe foi revelado pelo Figueirense e tem bastante rodagem na Série A. Passou por Vitória, Goiás, Fluminense e Bahia, que o comprou do Fluminense em 2023. Em 2025, defendeu o Mirassol por empréstimo na campanha histórica do clube do interior paulista na elite. É um meio-campista de força e marcação, que também chega ao ataque.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>Por que faz sentido</h3>
    <ul>
      <li>Experiência de Série A, o que o elenco do acesso ainda não tem.</li>
      <li>Chega sem custo de transferência.</li>
      <li>Repõe a saída de Marlon no meio-campo.</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>O que falta</h3>
    <ul>
      <li>Anúncio oficial do clube.</li>
      <li>Tempo de contrato.</li>
      <li>Confirmação do próprio jogador.</li>
    </ul>
  </div>
</div>

<h2>O planejamento da diretoria</h2>
<p>A movimentação confirma o que o assessor executivo Marcio Flores contou ao portal: o clube trabalha com <a href="/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027">pelo menos dez reforços</a>, em todos os setores, alguns já com pré-contrato. O elenco se reapresenta no dia 16 de dezembro, e a estreia no Paulistão será em 10 de janeiro, contra o Corinthians.</p>

<div class="m-chips">
  <span class="m-urgente">Encaminhado</span><span>Meio-campo</span><span>Ex-Chapecoense</span><span>Sem anúncio oficial</span>
</div>

<p>Acompanhe cada chegada e cada saída no <a href="/mercado">Placar do Mercado</a>. E vote na aba Especulações: você quer ou não quer?</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>A informação de que o clube encaminhou a contratação é do portal ogol. O FURIA Novorizontino não confirmou nem anunciou o jogador até a publicação. O fim do vínculo com a Chapecoense foi oficializado pelo clube catarinense.</p>
</div>
`;

const NATAL_ILUMINADO = `
<p class="m-credito">Arte: Portal O Novorizontino · Com informações da assessoria do FURIA Novorizontino e da Usina Estiva</p>

<p>O Jorjão virou cidade do Papai Noel. A <strong>5ª edição do Natal Iluminado</strong>, realizada na quinta-feira (3), transformou o estádio Dr. Jorge Ismael de Biasi em um "Vilarejo de Noel" e reuniu <strong>mais de 6 mil pessoas</strong> de Novo Horizonte e região, segundo o clube. O evento é organizado pela Usina São José da Estiva, ligada ao Ecossistema Copersucar, em parceria com o FURIA Novorizontino.</p>

<figure class="m-foto">
  <img src="/img/materias/natal-iluminado-2026-foto.webp" alt="Fogos vermelhos e fumaça sobre uma estrutura dourada com o escudo do Novorizontino" loading="lazy">
  <figcaption>Fogos sobre o escudo do clube no Natal Iluminado de 2026 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>6 mil+</b><span>pessoas no Jorjão</span></div>
  <div><b>5ª</b><span>edição do Natal Iluminado</span></div>
  <div><b>62</b><span>anos da Usina Estiva em Novo Horizonte</span></div>
</div>

<h2>Papai Noel chegou pelas nuvens</h2>
<p>A programação teve praça de alimentação com sorvete, batata frita, pipoca, cachorro-quente e algodão-doce, além de parque de diversões para crianças e adolescentes. A Cia Criativa apresentou um espetáculo com personagens, cenas e músicas natalinas. O ponto alto foi a chegada do Papai Noel, "descendo das nuvens", seguida de queima de fogos.</p>
<p>No encerramento, as crianças de até 10 anos ganharam presentes, um saquinho de doces e uma réplica da <strong>medalha de campeão da Série B</strong>, uma lembrança do título conquistado pelo Tigre em 2026.</p>

<div class="m-painel">
  <h3>Quem esteve à frente</h3>
  <ul>
    <li><strong>Genilson da Rocha Santos</strong>, presidente do clube, destacou o cuidado na preparação da noite e três valores: gratidão a Deus, união e esperança.</li>
    <li><strong>Roberto Holland</strong>, superintendente-geral da Usina Estiva, lembrou os 62 anos da empresa na cidade, gerando empregos e movimentando a economia local.</li>
    <li><strong>Nilson José Andreotti</strong>, do Conselho Fiscal do clube, disse que o evento melhora a cada ano e agradeceu aos trabalhadores.</li>
    <li><strong>Rose Guerra</strong>, gerente de RH e Comunicação Social, pediu que as famílias cultivem laços de amor, amizade e união.</li>
  </ul>
</div>

<h2>Festa que virou notícia</h2>
<p>Foi justamente nessa festa que o portal flagrou um rosto conhecido: o zagueiro <a href="/noticias/cesar-martins-visto-novo-horizonte-vila-nova">César Martins, visto em Novo Horizonte</a> dias depois de acertar com o Vila Nova. A noite também marcou a despedida de 2026 em casa, antes da reapresentação do elenco, no dia 16 de dezembro, e da estreia da era FURIA, em 10 de janeiro, contra o Corinthians.</p>
<p>O evento teve apoio de Kodilar Alimentos, Bebidas Poty e Açúcar Santa Isabel.</p>

<div class="m-chips">
  <span class="m-urgente">Natal Iluminado</span><span>Jorjão</span><span>6 mil pessoas</span><span>Novo Horizonte</span>
</div>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>Informações do comunicado publicado pelo FURIA Novorizontino em 8 de dezembro de 2026, com a assessoria de imprensa da Usina Estiva. As falas dos dirigentes estão reproduzidas de forma indireta.</p>
</div>
`;

const MARCELO_HERMES = `
<p class="m-credito">Arte: Portal O Novorizontino · Com informações de Lance, Itatiaia e imprensa de Criciúma</p>

<p>O FURIA Novorizontino encaminhou a contratação do lateral-esquerdo <strong>Marcelo Hermes</strong>, de 31 anos, para a primeira Série A da sua história. A informação foi publicada nesta terça-feira (8) pelo <strong>Lance</strong> e pela <strong>Itatiaia</strong>, e a imprensa de Criciúma também fala em acerto encaminhado. O clube ainda não fez anúncio oficial.</p>

<div class="m-stats">
  <div><b>31</b><span>anos</span></div>
  <div><b>224</b><span>jogos pelo Criciúma</span></div>
  <div><b>18 · 26</b><span>gols e assistências no Criciúma</span></div>
  <div><b>49/51</b><span>jogos como titular em 2026</span></div>
</div>

<h2>Ídolo recente do Criciúma</h2>
<p>Marcelo Hermes se despediu do Criciúma nos últimos dias, depois de cinco temporadas no clube catarinense, com uma passagem curta por empréstimo ao Juventude, na Série A de 2025. Em 2026, entre Catarinense e Série B, ele disputou 51 partidas, 49 delas como titular. Foi peça importante nos títulos catarinenses do Criciúma.</p>
<p>O torcedor do Tigre conhece bem o lateral: ele estava em campo na vitória do Criciúma por 1 a 0 no Jorjão, em julho, pela Série B.</p>

<h2>Rodado na elite e na Europa</h2>
<p>Canhoto, nascido em Sarandi (RS), Marcelo Hermes foi revelado pelo Grêmio e jogou em Portugal, pelo Benfica, campeão português em 2017, e pelo Marítimo. No Brasil, passou por Cruzeiro, onde conquistou a Copa do Brasil de 2018, Goiás, Ponte Preta, Criciúma e Juventude.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>Por que faz sentido</h3>
    <ul>
      <li>Experiência de Série A e de Europa.</li>
      <li>Titular absoluto em 2026, com 49 jogos começando.</li>
      <li>Lateral que chega ao ataque: 26 assistências no Criciúma.</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>O que falta</h3>
    <ul>
      <li>Anúncio oficial do clube.</li>
      <li>Tempo de contrato.</li>
      <li>Como fica a disputa com Sander, renovado até 2027.</li>
    </ul>
  </div>
</div>

<h2>O mercado do Tigre</h2>
<p>Marcelo Hermes se junta a <a href="/noticias/hereda-acerta-com-furia-novorizontino-2027">Hereda</a> e <a href="/noticias/yago-felipe-furia-novorizontino-2027">Yago Felipe</a> na lista de nomes encaminhados para 2027. O movimento confirma o que o assessor executivo Marcio Flores contou ao portal: o clube trabalha com <a href="/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027">pelo menos dez reforços</a>. O elenco se reapresenta em 16 de dezembro.</p>

<div class="m-chips">
  <span class="m-urgente">Encaminhado</span><span>Lateral-esquerdo</span><span>Ex-Criciúma</span><span>Sem anúncio oficial</span>
</div>

<p>Acompanhe tudo no <a href="/mercado">Placar do Mercado</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>A negociação foi noticiada como encaminhada pelo Lance e pela Itatiaia em 8 de dezembro de 2026, e também pela imprensa de Criciúma. O FURIA Novorizontino não anunciou o jogador até a publicação.</p>
</div>
`;

const MONTEMOR_ENDERSON = `
<p class="m-credito">Arte: Portal O Novorizontino · Com informações do CNN Esportes S/A</p>

<p>O FURIA Novorizontino sobe para a Série A com um medo conhecido no futebol brasileiro: o "efeito ioiô", de subir num ano e cair no seguinte. Para o executivo de futebol <strong>Edgard Montemor</strong>, a primeira defesa contra isso já foi feita, e não tem nada a ver com contratação: foi segurar <strong>Enderson Moreira</strong>.</p>

<figure class="m-foto">
  <img src="/img/materias/coletiva-furia-30-11-foto.webp" alt="Dirigentes e convidados posam ao lado do mascote do Tigre no palco da coletiva do FURIA Novorizontino" loading="lazy">
  <figcaption>A coletiva de 30 de novembro, em que o clube anunciou a parceria com a FURIA e a renovação de Enderson Moreira · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>
<p>"A manutenção dele foi um ganho enorme", disse Montemor ao <strong>CNN Esportes S/A</strong> de domingo (6). Sem o técnico, segundo o executivo, o clube teria que começar do zero justamente no momento mais importante da sua história.</p>

<div class="m-stats">
  <div><b>200+</b><span>jogos de Enderson na Série A</span></div>
  <div><b>1º</b><span>Brasileirão da história do clube</span></div>
  <div><b>16/12</b><span>reapresentação do elenco</span></div>
</div>

<h2>O argumento da experiência</h2>
<p>Montemor apoiou a decisão num número: Enderson tem mais de 200 jogos dirigindo times na Série A. Para um elenco que nunca disputou a elite, ter no banco alguém que conhece o ritmo, os adversários e a pressão da primeira divisão é a diferença entre se adaptar rápido ou aprender apanhando.</p>
<p>A renovação também preserva o trabalho que levou o Tigre ao título da Série B: o modelo de jogo, a comissão técnica e a relação com o grupo que fica.</p>

<blockquote class="m-citacao">"O problema principal é financeiro." Edgard Montemor, sobre por que tantos clubes que sobem voltam à Série B</blockquote>

<h2>O verdadeiro inimigo, segundo o executivo</h2>
<p>A parte mais curiosa da entrevista é que Montemor discorda de uma ideia comum: a de que manter a base do acesso é o que derruba os clubes que sobem. Para ele, o problema principal dos que voltam à Série B é a gestão financeira, não o elenco.</p>
<p>A frase ganha peso quando se olha para os números do próprio clube. O Tigre fechou 2025 com receita recorde e, mesmo assim, no vermelho, e a parceria com a FURIA chegou justamente para reforçar o lado comercial. O portal vai mostrar esses números em detalhe nos próximos dias.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O que a diretoria já fez</h3>
    <ul>
      <li>Renovou com Enderson Moreira.</li>
      <li>Renovou com Sander e Luís Oyama.</li>
      <li>Encaminhou Hereda, Yago Felipe e Marcelo Hermes.</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>O que vem pela frente</h3>
    <ul>
      <li>Pelo menos dez reforços, segundo o clube.</li>
      <li>Reapresentação em 16 de dezembro.</li>
      <li>Estreia contra o Corinthians, em 10 de janeiro.</li>
    </ul>
  </div>
</div>

<div class="m-chips">
  <span class="m-urgente">Série A 2027</span><span>Enderson Moreira</span><span>Edgard Montemor</span><span>Efeito ioiô</span>
</div>

<p>Leia também: <a href="/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027">o planejamento de dez reforços</a> e o <a href="/mercado">Placar do Mercado</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>As falas de Edgard Montemor foram dadas ao programa CNN Esportes S/A, exibido em 6 de dezembro de 2026, conforme reprodução do Sim Notícias.</p>
</div>
`;

const DANTAS_VENDA = `
<p class="m-credito">Arte: Portal O Novorizontino · Com informações da Rádio TMC, via UmDois Esportes</p>

<p>Enquanto monta o elenco para a Série A, o FURIA Novorizontino pode receber um reforço que não entra em campo: dinheiro. O <strong>Athletico-PR</strong> encaminhou a compra em definitivo do zagueiro <strong>Dantas</strong>, revelado para o futebol profissional no Tigre e emprestado ao Furacão desde julho. A operação gira em torno de <strong>2,5 milhões de euros</strong>, cerca de R$ 15,5 milhões, segundo a jornalista Monique Vilela, da Rádio TMC. Nenhum dos clubes anunciou o negócio.</p>

<figure class="m-foto">
  <img src="/img/materias/dantas-venda-foto.webp" alt="Dantas com a camisa listrada do Novorizontino em duas poses, de mãos na cintura" loading="lazy">
  <figcaption>Dantas em fotos oficiais do elenco de 2026 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>€ 2,5 mi</b><span>valor da compra, segundo a Rádio TMC</span></div>
  <div><b>4 anos</b><span>de contrato no Athletico</span></div>
  <div><b>22</b><span>anos</span></div>
  <div><b>R$ 17,1 mi</b><span>o que o Tigre faturou vendendo atletas em 2025</span></div>
</div>

<h2>Da reserva ao destaque do Paulistão</h2>
<p>Dantas chegou ao Novorizontino em 2024, depois da base do Vasco, e virou titular. No Paulistão de 2026, ficou entre os melhores zagueiros da competição e atraiu Vasco, Santos, Athletico e até a Udinese, da Itália. O Tigre chegou a pedir algo perto de R$ 15 milhões e preferia vender a emprestar.</p>
<p>O acordo saiu em julho: empréstimo ao Athletico até o fim de 2026, com cláusula de compra. No Furacão, Dantas fez 8 jogos, 6 como titular, e convenceu.</p>

<h2>Quanto isso pesa no caixa do Tigre</h2>
<p>Para entender o tamanho da venda, basta olhar o balanço: em 2025, o clube arrecadou R$ 17,1 milhões com negociações de atletas. Uma venda de cerca de R$ 15,5 milhões, sozinha, ficaria perto desse total. A parte que cabe ao Novorizontino depende do percentual dos direitos que o clube mantém, que não foi divulgado.</p>
<p>O Athletico também tem outro jovem do Tigre: o zagueiro <strong>Kauan Alemão</strong>, emprestado até o fim do ano, igualmente com opção de compra.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O que se sabe</h3>
    <ul>
      <li>Athletico encaminhou a compra definitiva.</li>
      <li>Valor perto de 2,5 milhões de euros.</li>
      <li>Contrato de quatro anos.</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>O que falta</h3>
    <ul>
      <li>Anúncio oficial dos clubes.</li>
      <li>Percentual que fica com o Tigre.</li>
      <li>Forma de pagamento.</li>
    </ul>
  </div>
</div>

<div class="m-chips">
  <span class="m-urgente">Venda encaminhada</span><span>Dantas</span><span>Athletico-PR</span><span>Caixa do Tigre</span>
</div>

<p>Leia também: <a href="/noticias/edgard-montemor-enderson-efeito-ioio-novorizontino">por que o Tigre segurou Enderson</a> e acompanhe o <a href="/mercado">Placar do Mercado</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>O encaminhamento da compra e o valor foram informados pela jornalista Monique Vilela, da Rádio TMC, conforme o UmDois Esportes, em 25 de novembro de 2026. O valor de vendas de atletas em 2025 consta das demonstrações contábeis do Grêmio Novorizontino S.A.F. Os clubes não anunciaram a transferência até a publicação.</p>
</div>
`;

const BALANCO_2025 = `
<p class="m-credito">Arte: Portal O Novorizontino · Fonte: demonstrações contábeis auditadas do Grêmio Novorizontino S.A.F. de 2025</p>

<p>O balanço que o FURIA Novorizontino entregou à Federação Paulista mostra um clube que nunca ganhou tanto dinheiro e, ainda assim, continua no vermelho, com os sócios cobrindo a diferença. O portal leu as demonstrações contábeis auditadas de 2025 de ponta a ponta. Um dos dados que chamam atenção está na folha: o Tigre pagou mais em direito de imagem do que em salário.</p>

<figure class="m-foto">
  <img src="/img/materias/jorjao-drone-foto.webp" alt="Vista aérea do estádio Jorge Ismael de Biasi, com o gramado e as arquibancadas em preto e amarelo" loading="lazy">
  <figcaption>O Jorjão visto de cima · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>R$ 69,5 mi</b><span>receita bruta em 2025 (+73%)</span></div>
  <div><b>R$ 25,3 mi</b><span>prejuízo no ano</span></div>
  <div><b>R$ 23,3 mi</b><span>em direito de imagem</span></div>
  <div><b>R$ 145,2 mi</b><span>em empréstimos dos sócios</span></div>
</div>

<h2>Imagem maior que salário</h2>
<p>Em 2025, o clube registrou R$ 18 milhões em custos com pessoal e <strong>R$ 23,3 milhões em direito de imagem</strong>. Ou seja, para cada R$ 1 pago em carteira, foram cerca de R$ 1,29 em imagem. Somadas, as duas linhas chegam a R$ 41,3 milhões, quase 60% de toda a receita bruta do ano.</p>
<p>O direito de imagem é legal e comum no futebol brasileiro: o clube paga o atleta pelo uso do nome e da imagem, por contrato civil, e esse valor tem tratamento tributário e trabalhista diferente do salário. A Lei Geral do Esporte limita a imagem a 50% da remuneração de cada atleta, e a Lei Pelé fala em 40%; especialistas divergem sobre qual regra prevalece. No total do clube, a imagem representa 56% da soma das duas linhas. Mas o limite vale contrato a contrato, a linha pode incluir a comissão técnica e o balanço não detalha valores individuais. Por isso, o número mostra uma escolha de gestão, não uma irregularidade.</p>

<h2>Receita recorde, puxada pela TV</h2>
<p>A receita bruta saltou de R$ 40,2 milhões em 2024 para R$ 69,5 milhões em 2025. O motor foi a televisão: os direitos de transmissão foram de R$ 9,9 milhões para R$ 37 milhões, quase quatro vezes mais.</p>

<div class="m-painel">
  <h3>De onde veio o dinheiro em 2025</h3>
  <ul>
    <li><strong>Direitos de transmissão:</strong> R$ 37,0 milhões (R$ 9,9 milhões em 2024)</li>
    <li><strong>Venda de atletas:</strong> R$ 17,1 milhões (R$ 14,2 milhões)</li>
    <li><strong>Patrocínio:</strong> R$ 5,9 milhões (R$ 3,6 milhões)</li>
    <li><strong>Bilheteria:</strong> R$ 3,4 milhões (R$ 3,55 milhões, a única linha que caiu)</li>
    <li><strong>Timemania:</strong> R$ 2,6 milhões (zero em 2024)</li>
    <li><strong>Publicidade:</strong> R$ 1,1 milhão (R$ 6,2 milhões)</li>
  </ul>
</div>

<p>Dois números explicam por que a FURIA entrou no negócio. O patrocínio, de R$ 5,9 milhões, representa menos de 9% da receita. E a bilheteria caiu mesmo num ano de campanha forte. Marca, patrocínio e público são justamente as áreas que a FURIA assumiu.</p>

<h2>Os sócios pagam a conta</h2>
<p>Os custos operacionais subiram para R$ 73,8 milhões, acima da receita líquida de R$ 67,6 milhões. Resultado: prejuízo de <strong>R$ 25,3 milhões</strong> em 2025, depois de R$ 22,7 milhões em 2024.</p>
<p>Quem cobre a diferença são os próprios donos, por meio de empréstimos. Em 2025, entraram mais R$ 33,4 milhões, e a dívida com partes relacionadas chegou a <strong>R$ 145,2 milhões</strong>, corrigida pelo CDI. Não é doação: é dívida de longo prazo do clube com os sócios. Segundo reportagem da Band, os aportes da família Biasi passam pela empresa I-9 Sports.</p>
<p>A mesma I-9 Sports aparece em outra nota do balanço: é ela quem aluga ao clube o estádio e o centro de treinamento. Em 2025, a despesa de aluguel foi de R$ 3,95 milhões, e o clube fechou o ano devendo R$ 12,2 milhões em aluguéis à empresa.</p>

<blockquote class="m-citacao">Patrimônio líquido negativo de R$ 147,6 milhões</blockquote>

<h2>O alerta do auditor</h2>
<p>A auditoria, feita pela Unity Auditores Independentes, incluiu um parágrafo de ênfase sobre incerteza na continuidade das operações. Na prática, o auditor registra que o clube depende dos empréstimos dos sócios para pagar as contas. É um alerta comum em SAFs bancadas pelos donos, mas mostra o tamanho da dependência.</p>
<p>Há também um sinal positivo: o clube terminou 2025 com R$ 12,2 milhões a receber por contratos, principalmente de vendas de atletas. A <a href="/noticias/dantas-athletico-compra-novorizontino-caixa">venda encaminhada do zagueiro Dantas ao Athletico</a> pode reforçar essa conta.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O que o balanço mostra</h3>
    <ul>
      <li>Receita recorde, puxada pela TV da Série B.</li>
      <li>Imagem maior que salário na folha.</li>
      <li>Prejuízo coberto por empréstimo dos sócios.</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>O que muda com a Série A e a FURIA</h3>
    <ul>
      <li>A cota de TV da elite é muito maior.</li>
      <li>A FURIA assume patrocínio e marca.</li>
      <li>A FURIA tem opção de compra da SAF.</li>
    </ul>
  </div>
</div>

<p>Leia também: <a href="/noticias/edgard-montemor-enderson-efeito-ioio-novorizontino">"O problema principal é financeiro", diz o executivo Edgard Montemor</a>.</p>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta matéria</h3>
  <p>Os números vêm das demonstrações contábeis auditadas do Grêmio Novorizontino S.A.F. referentes a 2025, publicadas no site da Federação Paulista de Futebol, com parecer da Unity Auditores Independentes datado de 29 de abril de 2026. Os valores foram arredondados. O FURIA Novorizontino foi procurado pelo portal para comentar os números, mas não se manifestou até a publicação desta matéria.</p>
</div>
`;

const CAMISA_2027 = `
<p class="m-credito">Fotos: Divulgação/FURIA Novorizontino · Fonte: Assessoria de Comunicação do FURIA Novorizontino</p>

<p>A camisa que o Tigre vai vestir na primeira Série A da história começou a ser desenhada com a ajuda de quem é de Novo Horizonte. No último fim de semana, o FURIA Novorizontino levou torcedores, influenciadores e designers da cidade à sede da FURIA, em São Paulo, para participar da criação dos uniformes de 2027 e de elementos da nova identidade visual do clube.</p>

<h2>Como foi</h2>

<p>O grupo passou por uma imersão com as equipes de planejamento, estratégia, criação e design da FURIA. Segundo o clube, a ideia foi trocar referências e sugestões sobre o que representa a história, a cultura e a paixão da cidade. Participaram designers locais com trabalhos ligados ao esporte, estudantes de jornalismo e publicidade, influenciadores que cobrem o futebol da cidade e torcedores de diferentes gerações. Quem recebeu o grupo foi André Akkari, CEO do Grupo TMG, responsável pela FURIA.</p>

<figure class="m-foto">
  <img src="/img/materias/camisa-2027-esbocos.webp" alt="Participantes do encontro na sede da FURIA, com esboços de camisas amarelas e listradas em preto e amarelo projetados na tela" loading="lazy">
  <figcaption>Esboços de camisas projetados durante o encontro na sede da FURIA, em São Paulo · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<p>Nas fotos divulgadas pelo clube aparecem vários esboços, na parede e na tela da sala: camisas amarelas lisas e modelos com listras verticais em preto e amarelo. São estudos do processo, não o uniforme final.</p>

<h2>O que disseram</h2>

<p>Akkari afirmou que o objetivo é construir o FURIA Novorizontino junto com as pessoas que fazem parte da história dos dois clubes, porque uma identidade forte nasce da ligação com a comunidade. A torcedora Ingrid Andrade, nascida em Novo Horizonte, disse que viu ali uma chance de contribuir com a história do clube e de mostrar que a criatividade local tem espaço no processo. O influenciador Léo Soares, que tem 32 mil seguidores, resumiu: "A camisa representa muito mais do que as cores de um time". Para ele, o uniforme carrega as histórias e o orgulho da cidade inteira.</p>

<h2>Por que importa</h2>

<p>A camisa é a peça mais visível da nova fase. A partir de 2027, o Grêmio Novorizontino passa a se chamar FURIA Novorizontino. O clube apresenta a iniciativa como um jeito de preservar a tradição e a ligação da cidade com o Tigre, e a classifica como inédita no mundo.</p>

<h2>O que ainda não se sabe</h2>

<ul>
  <li><b>A data da apresentação:</b> o clube fala só em próximas semanas, sem dia marcado.</li>
  <li><b>A fornecedora do material esportivo:</b> não foi citada no anúncio.</li>
  <li><b>O desenho final:</b> ainda não se sabe quais ideias do grupo entraram no uniforme.</li>
</ul>

<p>A estreia do Tigre na temporada é no dia 10 de janeiro, contra o Corinthians, na Neo Química Arena, pelo Paulistão. O Portal O Novorizontino vai acompanhar a apresentação dos uniformes.</p>
`;

const MERCADO_1012 = `
<p class="m-credito">Foto: Higor Basso/Novorizontino · Fontes: Lance! e Papo de Peso (entrevista do presidente ao jornalista Tharcys Michel), TNH1 (programação da Confut Nordeste), ge, Placar, ogol e perfil Transferências 24h</p>

<p>O mercado do FURIA Novorizontino teve duas novidades nesta quinta-feira (10). Na Confut Nordeste, em Recife, o presidente da SAF, Genilson Rocha Santos, confirmou o interesse no atacante Vinícius, do Náutico. À noite, o nome de Carlos Eduardo, atacante dispensado pelo Mirassol, começou a circular nas redes como possível reforço. O primeiro caso tem fonte oficial. O segundo ainda é especulação.</p>

<h2>Vinícius: interesse confirmado, nada fechado</h2>

<p>Genilson esteve nesta quinta-feira na Confut Nordeste, conferência da indústria do futebol realizada em Recife, onde participou da mesa-redonda "Presidentes do acesso: planejamento, montagem de elenco e os desafios da próxima temporada", ao lado dos presidentes de Juventude, ABC e ASA. No evento, em entrevista ao jornalista Tharcys Michel, reproduzida pelo Lance!, ele elogiou o profissionalismo e a qualidade do atacante e contou que o clube já fez um primeiro contato. O presidente reconheceu que o jogador gostaria de seguir no Náutico, mas disse que é um nome de muito interesse do Tigre, com "nada ainda fechado".</p>

<p>Vinícius tem 33 anos e foi revelado pelo Palmeiras. Em 2026, foi o artilheiro isolado do Náutico, com 12 gols e 4 assistências em 38 jogos. Segundo o Lance!, o clube pernambucano já planeja a próxima temporada sem ele, porque as partes não chegaram a um acordo sobre dívidas de mais de R$ 1 milhão em salários e premiações atrasados. Na carreira, ele também passou por Vitória, Ceará, Coritiba, Chapecoense, Criciúma, Bahia, Goiás e América-MG, além de clubes da Turquia e da Grécia.</p>

<h2>Carlos Eduardo: o que se sabe</h2>

<p>O perfil Transferências 24h publicou que o Tigre encaminhou a contratação de Carlos Eduardo, com contrato até o fim de 2027. Até a publicação desta matéria, nenhum veículo havia confirmado a informação, e o clube não se pronunciou.</p>

<p>O que está confirmado é que o atacante, de 30 anos, está livre no mercado: segundo o ge, ele está entre os oito jogadores que o Mirassol avisou que não ficarão para 2027. Revelado pelo Goiás, Carlos Eduardo passou por Palmeiras, Athletico, Red Bull Bragantino e Vitória, além de clubes do Egito, da Turquia e de Portugal. O torcedor do Tigre deve lembrar dele: foi dele o gol de cabeça, nos acréscimos, que empatou Mirassol x Novorizontino em 1 a 1 no Paulistão deste ano.</p>

<h2>O placar do mercado até agora</h2>

<ul>
  <li><b>Hereda (lateral-direito, ex-CRB):</b> acerto encaminhado, segundo a imprensa. Ainda não há anúncio no site do clube.</li>
  <li><b>Marcelo Hermes (lateral-esquerdo, ex-Criciúma):</b> encaminhado, segundo o Lance!, dependendo de trâmites para o anúncio.</li>
  <li><b>Yago Felipe (meia, ex-Chapecoense):</b> encaminhado, segundo o ogol.</li>
  <li><b>Vinícius (atacante, Náutico):</b> interesse confirmado pelo presidente; primeiro contato feito.</li>
  <li><b>Carlos Eduardo (atacante, ex-Mirassol):</b> especulação, sem confirmação.</li>
  <li><b>Patrick de Paula, Reinaldo e Bolasie:</b> nomes que surgiram em perfil de torcida no fim de novembro e seguem sem confirmação.</li>
</ul>

<p>Até agora, o clube não fez nenhum anúncio oficial de reforço para 2027. A diretoria projeta pelo menos dez chegadas, segundo o assessor executivo Marcio Flores disse ao portal. A estreia na temporada é em 10 de janeiro, contra o Corinthians, na Neo Química Arena, pelo Paulistão. O placar completo, atualizado a cada novidade, fica na página <a href="/mercado">Mercado 2027</a>.</p>
`;

const HABEMUS_MANTO = `
<p class="m-credito">Fontes: perfis oficiais do FURIA Novorizontino e de André Akkari no Instagram · Máquina do Esporte · TalkEsport</p>

<p>O FURIA Novorizontino apresenta nesta sexta-feira (11), às 18h, a camisa que o Tigre vai usar no Campeonato Paulista de 2027. O aviso veio em publicação do clube nas redes sociais, com a mensagem "Habemus manto" e um vídeo da fachada do Estádio Jorge Ismael de Biasi coberta de fumaça amarela e preta.</p>

<figure class="m-foto">
  <img src="/img/materias/camisas-paulistao-2027-foto.webp" alt="Camisa listrada preta e amarela e camisa branca com mangas amarelas do FURIA Novorizontino, ambas com o patrocínio da Trident" loading="lazy">
  <figcaption>As camisas 1 e 2 do FURIA Novorizontino para o Paulistão 2027 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<p>André Akkari, CEO do Grupo TMG, responsável pela FURIA, repostou o vídeo nos stories com o recado: "Habemus Paulistão Jersey!". E deixou uma pista para depois: segundo ele, há mais novidades guardadas para o Brasileirão.</p>

<h2>Uma camisa para o Paulistão, outra para a Série A?</h2>

<p>A fala de Akkari indica que a camisa desta sexta é a do Paulistão e que o clube ainda prepara lançamentos para a primeira Série A da história. A estreia do Tigre na temporada é no dia 10 de janeiro, contra o Corinthians, na Neo Química Arena.</p>

<p>O lançamento acontece dois dias depois de o clube divulgar que torcedores, influenciadores e designers de Novo Horizonte participaram, na sede da FURIA em São Paulo, da criação dos uniformes de 2027. <a href="/noticias/camisa-furia-novorizontino-2027-torcedores-cocriacao">O portal contou como foi esse encontro</a>.</p>

<h2>E a fornecedora?</h2>

<p>Essa é a pergunta que a torcida faz desde o anúncio da parceria, e o clube ainda não respondeu. O que se sabe é que, desde 2025, a FURIA veste adidas em todas as suas modalidades, dos esports à Kings League, segundo a Máquina do Esporte. Na segunda-feira (7), a organização lançou a nova camisa adidas dos seus times de esports, em preto e dourado. Se a parceria vai chegar ao Tigre, só o anúncio das 18h vai dizer.</p>

<p>O Portal O Novorizontino acompanha o lançamento e publica a nova camisa assim que ela for apresentada.</p>
`;

const CADE_O_MANTO = `
<p class="m-credito">Fontes: perfis oficiais do FURIA Novorizontino e de André Akkari no Instagram · site oficial do clube · comentários de torcedores no perfil do portal</p>

<p>Era para ser às 18h. O FURIA Novorizontino tinha avisado nas redes sociais, com a mensagem "Habemus manto", que apresentaria nesta sexta-feira (11) a camisa do Campeonato Paulista de 2027. André Akkari, CEO do Grupo TMG, responsável pela FURIA, reforçou a expectativa nos stories: "Habemus Paulistão Jersey!".</p>

<p>O horário passou, a noite avançou e, até as 21h30, a camisa não havia sido apresentada no site oficial do clube nem noticiada pela imprensa. O portal também não encontrou, até o fechamento desta matéria, explicação pública do clube para o atraso.</p>

<h2>Da expectativa ao meme</h2>

<p>Sem a camisa, a torcida resolveu a espera do jeito que o brasileiro sabe: no humor. Nos comentários dos posts do portal, torcedores juraram que a camisa "passou aqui agorinha", levantaram a teoria de que "caiu a internet no Jorjão" e garantiram que "a chuva derrubou o wifi". Teve quem mandasse GIF de pantera e de tigre, os dois símbolos da nova era, como pista do paradeiro do manto.</p>

<p>Mas, por trás da brincadeira, a ansiedade é real. A camisa do Paulistão é a primeira da era FURIA e vai estrear no dia 10 de janeiro, contra o Corinthians, na Neo Química Arena, no jogo que abre também a temporada em que o Tigre disputa a Série A pela primeira vez.</p>

<h2>O que já se sabe</h2>

<p>A nova camisa foi criada com a participação de torcedores, influenciadores e designers de Novo Horizonte, recebidos na sede da FURIA, em São Paulo. No texto em que contou essa história, em 9 de dezembro, o próprio clube disse que a camisa e os novos elementos visuais seriam apresentados "nas próximas semanas". <a href="/noticias/camisa-furia-novorizontino-2027-torcedores-cocriacao">O portal contou como foi esse encontro</a>.</p>

<p>A fornecedora segue em segredo. A FURIA veste adidas em suas equipes de esports desde 2025, e a Physicus assinou as camisas do Tigre nas últimas seis temporadas, de 2021 a 2026. Qual das duas, ou se uma terceira marca, vai estampar o novo manto, só o anúncio vai dizer. Os detalhes do anúncio desta sexta estão <a href="/noticias/furia-novorizontino-camisa-paulistao-2027-lancamento-hoje">na matéria que o portal publicou à tarde</a>.</p>

<p>O Portal O Novorizontino segue acompanhando e publica a camisa assim que ela for apresentada oficialmente.</p>
`;

const BASE_SUB14_MGF_CUP = `
<p class="m-credito">Fontes: A2H Assessoria Esportiva (organizadora da MGF Cup) · site oficial do clube · Jornal União · Maringá Post · relato de familiares de atletas ao portal</p>

<p>Enquanto a torcida espera a camisa nova, a base do Tigre faz barulho no Paraná. O time sub-14 do FURIA Novorizontino está na final da MGF Cup 2026, em Maringá, e vai decidir o título contra o Maringá FC. A decisão está prevista para este sábado (12).</p>

<p>Na semifinal, disputada nesta sexta-feira (11), o Tigre eliminou o Botafogo, segundo familiares de atletas que acompanham a delegação. A organização do torneio já divulgou a arte dos finalistas do sub-14, com o Novorizontino e o time da casa lado a lado.</p>

<h2>Uma vitrine nacional da base</h2>

<p>A MGF Cup chega à sexta edição como uma das maiores competições de categorias de base do país. Neste ano, o torneio reúne mais de 2 mil atletas entre os dias 5 e 13 de dezembro, em Maringá e cidades vizinhas, e atrai olheiros de grandes clubes, segundo o Maringá Post. A competição é organizada pelo Grupo A2H, em parceria com a Prefeitura de Maringá.</p>

<p>No sub-14, são 16 equipes divididas em quatro grupos. Os dois melhores de cada chave avançam às quartas de final, e as fases eliminatórias são disputadas em jogo único. O Tigre caiu no Grupo C, ao lado de Londrina, Galo Maringá e Inter Academy, de acordo com o Jornal União.</p>

<h2>Campanha que vem de longe</h2>

<p>A geração chega à final embalada. No Campeonato Paulista Sub-14 deste ano, a equipe fechou a participação com 10 vitórias e 5 empates em 16 jogos, e caiu nas oitavas de final, segundo o site do clube. Na época, o Novorizontino já apontava a Maringá Cup como o próximo grande objetivo da categoria.</p>

<p>O Portal O Novorizontino acompanha a decisão e traz o resultado da final. É o começo da nossa cobertura da base do Tigre: tem jogo, resultado ou história das categorias de base? Fale com a redação pelo Instagram <a href="https://www.instagram.com/o_novorizontino/">@o_novorizontino</a>.</p>
`;

const CAMISAS_2027 = `
<p class="m-credito">Fonte: perfil oficial do FURIA Novorizontino no Instagram · Imagens: Reprodução/Instagram FURIA Novorizontino</p>

<p>A espera acabou. O FURIA Novorizontino apresentou na noite desta sexta-feira (11) as camisas que vai usar em 2027, na estreia na Série A e no Paulistão. O lançamento veio em vídeo publicado no perfil oficial do clube, com a legenda "Duas feras, um manto" e a frase "O rugido ficou mais alto", horas depois do horário inicialmente marcado, às 18h.</p>

<p>No vídeo, um tigre e uma pantera atravessam um campo aberto ao lado das duas camisas: a principal, listrada em amarelo e preto, e a segunda, branca. O Instagram identifica a publicação como conteúdo criado com inteligência artificial.</p>

<figure class="m-foto">
  <img src="/img/materias/camisas-2027-escudos.webp" alt="Detalhe bordado da pantera da FURIA ao lado do escudo do Novorizontino na camisa listrada" loading="lazy">
  <figcaption>A pantera da FURIA e o escudo do Novorizontino, lado a lado no peito · Reprodução/Instagram FURIA Novorizontino</figcaption>
</figure>

<h2>Escudo preservado, pantera ao lado</h2>

<p>O principal símbolo da nova era está no peito: a pantera da FURIA aparece bordada ao lado do escudo tradicional do Novorizontino, que foi mantido. A camisa principal segue as listras verticais em amarelo e preto, marca histórica do Tigre. A camisa branca tem mangas amarelas e uma faixa horizontal em preto e amarelo na altura do peito, onde ficam os dois emblemas.</p>

<figure class="m-foto">
  <img src="/img/materias/camisas-2027-branca.webp" alt="Camisa branca do FURIA Novorizontino 2027 com mangas amarelas, faixa preta e amarela no peito e patrocínio da Trident" loading="lazy">
  <figcaption>A camisa branca, com mangas amarelas e faixa no peito · Reprodução/Instagram FURIA Novorizontino</figcaption>
</figure>

<h2>Physicus fica, Trident chega</h2>

<p>A resposta para a pergunta que a torcida fazia desde o anúncio da parceria: a fornecedora continua a mesma. A marca da Physicus aparece na frente e na parte de baixo das costas das camisas. A empresa de Auriflama (SP) veste o Tigre desde 2021 e chega à sétima temporada seguida, agora na elite.</p>

<p>No patrocínio, a novidade é a Trident, que estampa o centro da camisa. A marca Canção aparece na parte de cima do peito, e a Logitech ocupa as costas, acima do número. Na nuca, a gola traz o nome "Novorizontino" e, logo abaixo, a hashtag #TigreDoVale.</p>

<figure class="m-foto">
  <img src="/img/materias/camisas-2027-costas.webp" alt="Costas da camisa listrada do FURIA Novorizontino 2027 com a hashtag TigreDoVale, o patrocínio da Logitech e o número 10" loading="lazy">
  <figcaption>As costas da camisa principal, com #TigreDoVale e a Logitech · Reprodução/Instagram FURIA Novorizontino</figcaption>
</figure>

<h2>Feita com a torcida</h2>

<p>As camisas são o resultado do processo de cocriação que o clube promoveu com torcedores, influenciadores e designers de Novo Horizonte na sede da FURIA, em São Paulo. <a href="/noticias/camisa-furia-novorizontino-2027-torcedores-cocriacao">O portal contou como foi esse encontro</a>.</p>

<p>A estreia está marcada para 10 de janeiro, contra o Corinthians, na Neo Química Arena, pela primeira rodada do Paulistão. E pode não parar por aí: ao anunciar o lançamento, André Akkari, CEO do Grupo TMG, responsável pela FURIA, prometeu mais novidades para o Brasileirão. Preço e início das vendas não aparecem no vídeo de lançamento.</p>

<p>Para quem acompanhou a espera desde as 18h, <a href="/noticias/furia-novorizontino-camisa-paulistao-2027-atraso-torcida-espera">a torcida transformou a demora em meme</a>. Agora, o caso está encerrado.</p>
`;

const CINCO_ESTAGIOS = `
<p class="m-credito">Fontes: perfis oficiais do FURIA Novorizontino e de André Akkari no Instagram · comentários e mensagens de torcedores ao portal · Artes: Portal O Novorizontino</p>

<p>Dizem que o luto tem cinco estágios. A espera por uma camisa de futebol, descobriu a torcida do Tigre nesta sexta-feira (11), também tem. Entre o "Habemus manto" das 18h e o vídeo que finalmente apareceu por volta das 22h, foram quatro horas de F5, teorias, testemunhas, GIFs de felinos e uma dose de sofrimento que só quem é torcedor entende. O Portal O Novorizontino acompanhou cada minuto. Esta é a crônica de uma noite em que um manto sumiu, e a cidade inteira saiu para procurar.</p>

<h2>Estágio 1: a euforia</h2>

<p>Tudo começou com duas palavras em latim. À tarde, o perfil oficial do clube publicou um vídeo do Jorjão coberto de fumaça amarela e preta e o recado: "Habemus manto". A camisa do Paulistão 2027, a primeira da era FURIA, seria apresentada às 18h. Logo depois, André Akkari, CEO do Grupo TMG, responsável pela FURIA, jogou gasolina na fogueira: "Habemus Paulistão Jersey!", escreveu nos stories, prometendo ainda mais novidades para o Brasileirão.</p>

<p>Pronto. A torcida virou comissão técnica, departamento de marketing e bolsa de apostas ao mesmo tempo. Seria adidas, a marca que veste a FURIA nos esports? Seria a velha conhecida Physicus? Teria a pantera? E o escudo, sobreviveria? Nos comentários, cada torcedor cravava a sua.</p>

<h2>Estágio 2: a negação</h2>

<p>Deu 18h. Nada. Deu 18h05. "Deve estar subindo o vídeo." Deu 18h15. "A internet do clube deve ser a mesma do meu celular." O site oficial seguia com a última notícia de dois dias antes, e a imprensa não tinha uma linha sequer. A barra de carregamento da paciência parou nos 99% e ficou lá, piscando.</p>

<figure class="m-foto">
  <img src="/img/social/cade-manto.jpg" alt="Cartaz de procura-se com a camisa do Paulistão 2027 marcada como desaparecida e a barra carregando manto parada em 99%" loading="lazy">
  <figcaption>O cartaz que abriu a investigação: "Procura-se: camisa do Paulistão 2027" · Arte: Portal O Novorizontino</figcaption>
</figure>

<h2>Estágio 3: a investigação</h2>

<p>Se o clube não mostrava a camisa, a torcida ia achar. O portal publicou um cartaz de "Procura-se" e, em minutos, apareceram as testemunhas. "Genteeee, juro, ela passou aqui agorinha", garantiu uma torcedora, que logo depois mandou um GIF de pantera e, na sequência, um de tigre, resolvendo em dois emojis animados o mistério da parceria que o clube levou semanas para explicar.</p>

<p>As teorias se multiplicaram. Para um, "caiu a internet no Jorjão". Para outro, "a chuva derrubou o wifi". Um terceiro tranquilizou a todos: "Logo, logo, Sherlock Holmes descobre esse enigma". Nas mensagens ao portal, um leitor batizou o caso de vez: era "o manto invisível".</p>

<p>O portal montou o quadro de pistas como em série policial, com barbante vermelho e tudo. O anúncio das 18h. O "Paulistão Jersey" de Akkari. O fato de a FURIA chamar todas as suas camisas de "jersey". A adidas nos esports. Os seis anos de Physicus. E a cocriação com torcedores, influenciadores e designers de Novo Horizonte. Caso em aberto.</p>

<h2>Estágio 4: a tristeza</h2>

<p>Lá pelas 20h, a investigação deu lugar ao drama. "E nada, que suspense chato", desabafou um torcedor, falando por milhares. O F5 virou ritual, o relógio virou inimigo e o GIF de um cachorrinho chorando agarrado ao celular passou a representar oficialmente o estado de espírito da torcida aurinegra.</p>

<p>Foi nessa hora que o Tigre ganhou até filme. Inspirada num clássico do cinema, a arte "À espera de um manto" mostrou o torcedor, de costas, olhando para a luz no fim do corredor, onde a camisa flutuava como um milagre. Nos créditos, os astros da noite: a torcida aurinegra, o botão F5 e o relógio que não para. Estreia: quando o clube quiser.</p>

<figure class="m-foto">
  <img src="/img/social/espera-de-um-manto.jpg" alt="Cartaz em estilo de filme com o título À espera de um manto, um torcedor de costas olhando para uma camisa listrada iluminada no fim de um corredor" loading="lazy">
  <figcaption>"À espera de um manto", a superprodução da noite · Arte: Portal O Novorizontino</figcaption>
</figure>

<h2>Estágio 5: a aceitação (e a revelação)</h2>

<p>E então, por volta das 22h, o rugido. O FURIA Novorizontino publicou o vídeo "Duas feras, um manto": um tigre e uma pantera atravessando um campo aberto ao lado das duas camisas de 2027. A principal, listrada em amarelo e preto, como manda a tradição. A segunda, clara, com mangas amarelas e uma faixa no peito.</p>

<p>O caso se resolveu com todas as pistas no lugar. A pantera e o tigre, os suspeitos dos GIFs, estavam mesmo juntos: a pantera da FURIA aparece bordada ao lado do escudo do Novorizontino, que foi mantido. A velha conhecida nunca saiu da cena do crime: a Physicus segue como fornecedora, pela sétima temporada seguida. E a resposta estava literalmente mastigada o tempo todo: a Trident estampa o centro da camisa, ao lado da marca Canção no alto do peito e da Logitech nas costas. <a href="/noticias/furia-novorizontino-apresenta-camisas-2027-physicus-trident">Todos os detalhes das camisas estão aqui</a>.</p>

<figure class="m-foto">
  <img src="/img/social/caso-encerrado.jpg" alt="Cartaz de caso encerrado com a foto das duas camisas de 2027 e o carimbo verde de encontrada" loading="lazy">
  <figcaption>Caso encerrado: as camisas foram encontradas · Arte: Portal O Novorizontino, com imagem de reprodução do Instagram do FURIA Novorizontino</figcaption>
</figure>

<h2>O que a espera revelou</h2>

<p>O portal não encontrou explicação pública do clube para o horário. Mas, olhando para trás, a noite disse muito sobre o momento do Tigre. Um clube que há pouco mais de uma década nasceu do zero, que conquistou a Série B e se prepara para estrear na elite, conseguiu deixar uma cidade inteira de olho no celular por causa de uma camisa. Isso não é atraso. Isso é tamanho.</p>

<p>A estreia do manto está marcada para 10 de janeiro, contra o Corinthians, na Neo Química Arena, na abertura do Paulistão. E Akkari já avisou que tem mais novidade guardada para o Brasileirão. Ou seja: a próxima investigação pode estar mais perto do que parece. O portal já deixou o barbante vermelho separado.</p>

<p>Para relembrar a noite desde o começo: <a href="/noticias/furia-novorizontino-camisa-paulistao-2027-lancamento-hoje">o anúncio das 18h</a>, <a href="/noticias/furia-novorizontino-camisa-paulistao-2027-atraso-torcida-espera">a espera que virou meme</a> e <a href="/noticias/camisa-furia-novorizontino-2027-torcedores-cocriacao">a cocriação com a torcida</a>.</p>
`;

const UNIFORME_COMPLETO = `
<p class="m-credito">Imagens enviadas ao portal pela FURIA · Divulgação/FURIA Novorizontino</p>

<p>Depois do vídeo com o tigre e a pantera, chegou a hora de ver o manto sem efeito especial. A FURIA enviou ao Portal O Novorizontino as imagens do uniforme completo do Tigre para 2027, frente, costas e calção. Dá para ver em detalhe o que o vídeo de lançamento mostrou só de relance.</p>

<h2>Uniforme 1: as listras de sempre, com pantera</h2>

<figure class="m-foto">
  <img src="/img/materias/release-uniforme-1.webp" alt="Uniforme 1 do FURIA Novorizontino 2027: camisa listrada em amarelo e preto, frente e costas" loading="lazy">
  <figcaption>Uniforme 1: camisa listrada, frente e costas · Divulgação/FURIA Novorizontino</figcaption>
</figure>

<p>A camisa principal mantém as listras verticais em amarelo e preto que viraram a cara do Novorizontino, com mangas escuras e frisos amarelos nos punhos. O calção é escuro, com faixas amarelas nas laterais, e repete os emblemas do peito: a pantera da FURIA e o escudo do clube, lado a lado, além da marca da Physicus.</p>

<h2>Uniforme 2: branco, com pincelada no peito</h2>

<figure class="m-foto">
  <img src="/img/materias/release-uniforme-2.webp" alt="Uniforme 2 do FURIA Novorizontino 2027: camisa branca com ombros amarelos e faixa no peito, frente e costas" loading="lazy">
  <figcaption>Uniforme 2: camisa branca, frente e costas · Divulgação/FURIA Novorizontino</figcaption>
</figure>

<p>A segunda camisa é branca, com ombros e mangas amarelos. No peito, uma faixa horizontal com efeito de pincelada, em amarelo e preto, abriga a pantera e o escudo. O calção, também branco, ganha uma faixa vertical no mesmo estilo em uma das pernas, com os emblemas logo abaixo.</p>

<h2>Os detalhes que o vídeo não mostrou</h2>

<p>Nos dois modelos, a marca Canção aparece nos dois lados do alto do peito, com a Physicus ao centro, logo acima dos emblemas. A Trident ocupa o centro da camisa. Nas costas, a gola traz o nome "Novorizontino", seguido da hashtag #TigreDoVale e do patrocínio da Logitech acima do número. Um pequeno selo ilustrado aparece entre o número e a marca da Physicus, na parte de baixo das costas.</p>

<p>A Physicus, de Auriflama (SP), segue como fornecedora pela sétima temporada seguida. <a href="/noticias/furia-novorizontino-apresenta-camisas-2027-physicus-trident">O portal contou como foi o lançamento</a> e também <a href="/noticias/torcida-novorizontino-espera-camisa-2027-memes-cinco-estagios">como a torcida sobreviveu às quatro horas de espera</a>.</p>

<p>O uniforme estreia em 10 de janeiro, contra o Corinthians, na Neo Química Arena, pela primeira rodada do Paulistão. Preço e início das vendas ainda não foram divulgados.</p>
`;

const RELEASE_CAMISAS = `<p>O FURIA Novorizontino oficializou nesta sexta-feira (11) os uniformes que o time vai usar no Campeonato Paulista de 2027. O release do clube, publicado depois da revelação nas redes sociais, explica o que as imagens não mostravam: o tecido, os detalhes escondidos na camisa e como o desenho foi feito.</p>
<p>A estreia já tem data. O Tigre veste o manto novo pela primeira vez em <strong>10 de janeiro de 2027, contra o Corinthians, na Neo Química Arena</strong>, em São Paulo, pela primeira rodada do Paulistão.</p>
<h2>Uniforme 1: listras de espessuras diferentes</h2>
<p>A camisa principal é amarela com listras pretas verticais que não têm a mesma largura, um ritmo que foge do listrado tradicional. Os escudos da FURIA e do Novorizontino aparecem lado a lado no peito. A gola é em V, e o acabamento das mangas e os detalhes nas costas completam o modelo.</p>
<figure class="m-foto"><img src="/img/materias/release-uniforme-1.webp" alt="Uniforme 1 do FURIA Novorizontino 2027, amarelo com listras pretas, frente e costas" loading="lazy"><figcaption>Uniforme 1, frente e costas. Foto: Divulgação/FURIA Novorizontino</figcaption></figure>
<h2>Uniforme 2: branco, com pincelada no peito</h2>
<p>A segunda camisa é predominantemente branca, com detalhes amarelos nas mangas. No peito, uma faixa horizontal em amarelo e preto imita uma pincelada. O mesmo traço aparece na vertical, no lado direito do calção.</p>
<figure class="m-foto"><img src="/img/materias/release-uniforme-2.webp" alt="Uniforme 2 do FURIA Novorizontino 2027, branco com faixa amarela e preta no peito, frente e costas" loading="lazy"><figcaption>Uniforme 2, frente e costas. Foto: Divulgação/FURIA Novorizontino</figcaption></figure>
<h2>O que está escondido na camisa</h2>
<p>Segundo o clube, os modelos usam tecido jacquard personalizado e escudos em 3D, além do selo de produto oficial. Há também um patch estilizado de campeão da Série B do Brasileirão de 2026.</p>
<p>A trama traz outras referências à história do clube: marcas de garra, o Estádio Jorge Ismael de Biasi, o Jorjão, e datas da fundação e dos títulos. Os títulos lembrados são a Série A3 do Paulista de 2014, o Paulistão do Interior de 2021 e a Série B.</p>
<h2>Desenho feito com gente da cidade</h2>
<p>O projeto foi conduzido pelo marketing do FURIA Novorizontino. De acordo com o release, os acabamentos finais saíram de um trabalho coletivo: designers de Novo Horizonte, estudantes de jornalismo e publicidade, influenciadores locais e torcedores de várias gerações opinaram em pontos como a posição dos escudos e os ajustes no escudo do Grêmio Novorizontino.</p>
<h2>Physicus segue no projeto</h2>
<p>A fornecedora continua sendo a Physicus, que vestiu o time na campanha do acesso. Para o conselheiro de administração Sandro Cabrera, manter a parceria depois da final do Paulistão de 2026 é uma forma de valorizar quem esteve no dia a dia do clube.</p>
<p>André Akkari, CEO da TMG (The Move Group), holding dona da FURIA, disse que a nova camisa "mantém viva a tradição e o peso da história do Novorizontino". Ele também ligou o uniforme a um projeto construído com consistência e ambição.</p>
<h2>Quando chega às lojas</h2>
<p>O clube informou que os uniformes estarão à venda <strong>ainda em dezembro</strong>, nas lojas autorizadas. O preço não foi divulgado até a publicação desta matéria.</p>
<p class="m-credito">Fotos: Divulgação/FURIA Novorizontino. Informações: Assessoria de Imprensa do Grêmio Novorizontino.</p>
`;

const ONDE_COMPRAR = `<p>A camisa nova do FURIA Novorizontino foi revelada na noite desta sexta-feira (11), e a primeira pergunta da torcida veio logo depois: onde comprar? Nos comentários do nosso Instagram, um torcedor resumiu a dor de quem acompanha o Tigre de longe: para quem não mora em Novo Horizonte, a maior dificuldade é comprar a camisa do time pela internet.</p>
<h2>O que o clube já disse</h2>
<p>No release oficial, o clube informou que os novos uniformes estarão à venda <strong>ainda em dezembro, nas lojas autorizadas</strong>. Até a publicação desta matéria, não havia preço, data exata nem lista dessas lojas. O release também não diz se haverá venda online com entrega para outras cidades.</p>
<h2>Onde a camisa do Novorizontino é vendida hoje</h2>
<p>A camisa do Novorizontino tem sido vendida pela Sport Billy, loja de Novo Horizonte com endereço físico na Rua XV de Novembro, 737, no Centro, e loja virtual em <a href="https://www.sportbilly.com.br/" target="_blank" rel="noopener">sportbilly.com.br</a>. O site informa entrega para todo o país e aceita cartão, boleto e Pix.</p>
<p>Na noite desta sexta, a loja virtual ainda não tinha a camisa de 2027 nem pré-venda. Os uniformes de 2026, I e II, apareciam por R$ 289,90, e o modelo I de 2025 estava em promoção por R$ 259,90. Parte dos produtos, como as versões baby look e infantil de 2026, constava como esgotada.</p>
<h2>Uma estrutura feita para outro tamanho de clube</h2>
<p>A venda de camisas do Novorizontino sempre foi concentrada na cidade: a loja física e uma loja virtual pequena. O modelo atendeu um clube do interior que disputava a Série B. A partir de 2027, o cenário é outro: o Tigre estreia na Série A, ganha o nome e a vitrine da FURIA, organização com torcida espalhada pelo Brasil e pelo mundo, e passa a ter a FURIA cuidando de marca, marketing e área comercial.</p>
<p>Nesse novo tamanho, a pergunta de quem torce de longe deixa de ser detalhe. Camisa é uma das principais fontes de receita e de exposição de um clube, e a demanda tende a crescer com a estreia contra o Corinthians, em 10 de janeiro, na Neo Química Arena.</p>
<h2>As perguntas que ainda faltam responder</h2>
<p>Para a torcida, ainda faltam respostas sobre:</p>
<ul>
<li>quais são as lojas autorizadas e quando a venda começa;</li>
<li>qual será o preço das camisas 1 e 2 e se haverá versões jogador e torcedor;</li>
<li>se haverá venda online com entrega para todo o Brasil, e em qual loja;</li>
<li>se a FURIA vai vender a camisa nos próprios canais.</li>
</ul>
<p>O Portal O Novorizontino vai levar essas perguntas ao clube e publica as respostas assim que chegarem.</p>
<p class="m-credito">Informações: release oficial do Grêmio Novorizontino e loja virtual da Sport Billy, consultada em 11/12/2026.</p>
`;

const OPINIAO_LOJA = `<p>A noite desta sexta-feira (11) terminou com a torcida do Tigre feliz. Depois de horas de espera, as camisas de 2027 apareceram, bonitas, cheias de história e com a pantera da FURIA ao lado do nosso escudo. E, logo nos primeiros comentários, veio a pergunta que todo torcedor de fora de Novo Horizonte conhece bem: "e onde eu compro?"</p>
<p>A pergunta não é nova. É antiga, e diz muito sobre o tamanho que o Novorizontino tinha e o tamanho que ele passa a ter agora.</p>

<figure class="m-foto">
  <img src="/img/materias/camisas-paulistao-2027-foto.webp" alt="Camisa listrada preta e amarela e camisa branca com mangas amarelas do FURIA Novorizontino, ambas com o patrocínio da Trident" loading="lazy">
  <figcaption>As camisas 1 e 2 do FURIA Novorizontino para o Paulistão 2027 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>
<h2>Uma loja do tamanho de outro clube</h2>
<p>Durante anos, comprar a camisa do Tigre foi coisa de quem estava na cidade. A venda sempre se concentrou numa loja física no Centro e numa loja virtual pequena. Funcionava para um clube que disputava a Série B, com torcida concentrada na região.</p>
<p>Só que o clube cresceu. E a loja não acompanhou. Quem entra hoje no site encontra os modelos de 2026, parte das versões esgotadas, como a baby look e a infantil, e nenhum sinal da camisa nova. Para um time que acabou de ser campeão da Série B e vai estrear na elite, é pouco.</p>
<h2>A camisa é o produto mais importante do clube</h2>
<p>Não é exagero. Camisa é receita, é marketing e é pertencimento ao mesmo tempo. É o torcedor de São Paulo, de Rio Preto ou de outro estado vestindo o Tigre e espalhando a marca. Cada camisa que não é vendida porque o tamanho acabou, porque o frete complica ou porque a loja não passa confiança é dinheiro e torcida que ficam pelo caminho.</p>
<p>E a demanda vai crescer. A estreia é contra o Corinthians, em 10 de janeiro, na Neo Química Arena. Depois vem a Série A, com jogos transmitidos para o país inteiro. A FURIA traz uma comunidade enorme, que compra produto oficial e está acostumada a lojas virtuais bem feitas. Esse torcedor novo não vai pegar a estrada até Novo Horizonte para comprar uma camisa.</p>
<h2>O que a torcida espera</h2>
<p>A FURIA assumiu marca, marketing e área comercial do clube. É a chance de resolver isso de vez. O que a torcida espera não é nada de outro mundo:</p>
<ul>
<li>uma loja online oficial, com estoque de todos os tamanhos, versões masculina, feminina e infantil;</li>
<li>pré-venda com data clara, para ninguém ficar sem a camisa da estreia;</li>
<li>opções de entrega rápida para todo o Brasil;</li>
<li>a camisa também nos canais da FURIA e em grandes lojas de material esportivo.</li>
</ul>
<p>O clube prometeu as camisas nas lojas autorizadas ainda em dezembro. Que a promessa venha com uma estrutura à altura do manto que a gente viu nesta sexta. O Tigre chegou à Série A. Agora falta a loja chegar também.</p>
<p class="m-credito">Felipe Makarios é jornalista (MTE 0100721/SP) e responsável pelo Portal O Novorizontino. As opiniões desta coluna são do autor.</p>
`;

const TRIDENT_MASTER = `<p>Quando a camisa de 2027 do FURIA Novorizontino apareceu na noite desta sexta-feira (11), uma marca chamou a atenção logo de cara: a Trident, estampada no centro do peito, no espaço mais nobre do uniforme. É a patrocinadora master do Tigre na estreia na elite. E não é qualquer marca: a Trident pertence a um dos maiores grupos de alimentos do mundo.</p>
<h2>De quem é a Trident</h2>
<p>No Brasil, a Trident é da Mondelēz, multinacional americana dona de marcas como Lacta, Oreo, Bis, Club Social, Sonho de Valsa, Tang e Halls. Em 2025, a Mondelēz International teve receita líquida de <strong>US$ 38,5 bilhões</strong>, alta de 5,8% sobre o ano anterior, segundo o relatório anual da companhia. O grupo tem cerca de 90 mil funcionários e ações negociadas na Nasdaq, nos Estados Unidos.</p>
<p>A divisão de gomas e balas, onde está a Trident, respondeu por 10% da receita global da empresa em 2025. A América Latina, que inclui o Brasil, ficou com 13% do faturamento.</p>
<p>Há um detalhe curioso na história da marca. Em 2022, a Mondelēz vendeu as operações da Trident nos Estados Unidos, no Canadá e na Europa ao grupo Perfetti Van Melle, dono da Mentos, por US$ 1,35 bilhão. A empresa manteve, porém, o controle da marca no restante do mundo, incluindo o Brasil. Ou seja, a Trident que está no peito do Tigre é a mesma das prateleiras dos supermercados brasileiros, sob comando da Mondelēz Brasil.</p>
<h2>Uma marca que já joga futebol</h2>
<p>A Mondelēz não é estreante no esporte. O exemplo mais conhecido é o estádio do São Paulo, que passou a se chamar MorumBIS por causa do chocolate Bis. A própria Trident já estampou a camisa de treino do time feminino do Cruzeiro, e as marcas Trident e Bis patrocinam a Kings League Brasil, a liga de futebol de sete que mistura esporte e entretenimento digital.</p>
<p>A Trident também tem histórico nos esports: foi patrocinadora do Prêmio eSports Brasil. O público que a marca busca, jovem e conectado, é exatamente o que a FURIA tem de sobra.</p>
<h2>Como a FURIA trouxe a Trident tão rápido</h2>
<p>A parceria entre FURIA e Novorizontino foi anunciada em 26 de novembro. Pouco mais de duas semanas depois, a camisa já saiu com uma multinacional no peito. A explicação está no ecossistema que a FURIA leva para o clube.</p>
<p>A Mondelēz já era parceira da organização. O chocolate Bis, da Mondelēz Brasil, estampa as camisas de todas as equipes da FURIA, nos esports e na Kings League. A relação comercial, portanto, já existia, e o Tigre passou a ser mais uma vitrine dentro de um pacote maior. Pelo acordo, a FURIA cuida de marca, marketing, patrocínios, comunicação, conteúdo e desenvolvimento comercial do clube, e é justamente essa a lógica: levar ao Novorizontino as marcas com quem já trabalha.</p>
<p>Segundo a revista Meio &amp; Mensagem, a aproximação entre os dirigentes levou quatro meses, e a ideia é mudar a forma de captar e entregar patrocínios no futebol, com dados quase em tempo real para os anunciantes.</p>
<p>Os valores do contrato com a Trident não foram divulgados.</p>
<h2>Os outros patrocinadores da camisa</h2>
<ul>
<li><strong>Canção:</strong> marca de alimentos congelados da GTFoods, do Paraná, aparece nos dois lados do alto do peito. É patrocinadora do Santos desde 2024, com contrato renovado até dezembro de 2027, e tem Neymar como embaixador. Neymar também é ligado à FURIA, mais um elo do mesmo ecossistema.</li>
<li><strong>Logitech:</strong> a fabricante de periféricos para computador ocupa as costas, acima do número. A marca é conhecida no universo gamer e já aparece entre as parceiras da FURIA nos esports.</li>
<li><strong>Physicus:</strong> a fornecedora de material esportivo segue pela sétima temporada seguida.</li>
</ul>
<h2>O que isso significa para o Tigre</h2>
<p>Para um clube de uma cidade com cerca de 38 mil habitantes, que nunca tinha disputado a Série A, ter uma multinacional desse porte no peito é um salto de patamar. É também o primeiro resultado concreto da promessa da FURIA de transformar a área comercial do clube. A camisa estreia em 10 de janeiro, contra o Corinthians, na Neo Química Arena, pela primeira rodada do Paulistão.</p>
<p class="m-credito">Fontes: relatório anual 2025 da Mondelēz International, Meio &amp; Mensagem, Máquina do Esporte, Marcas pelo Mundo e release oficial do Grêmio Novorizontino.</p>
`;

const JORJAO_NAMING = `<p>A pergunta começou a circular entre torcedores depois que a camisa de 2027 apareceu com uma multinacional no peito: será que o Jorjão vai ganhar um nome comercial? Não há, até aqui, nenhuma informação de que o clube ou a FURIA estejam negociando os naming rights do estádio. Mas alguns fatos recentes, colocados lado a lado, ajudam a entender por que o assunto faz sentido.</p>
<h2>Ponto 1: a Mondelēz acaba de sair de um estádio</h2>
<p>Desde 2024, a Mondelēz Brasil, dona do chocolate Bis, dá nome ao estádio do São Paulo, o MorumBIS. O contrato foi fechado por três anos, com valor global divulgado de R$ 75 milhões, cerca de R$ 25 milhões por temporada. O acordo termina em dezembro de 2026, e, segundo o UOL, as conversas para renovação foram encerradas sem acordo. A partir de 2027, o estádio deve voltar a se chamar Morumbi.</p>

<figure class="m-foto">
  <img src="/img/materias/jorjao-fachada-natal-foto.webp" alt="Fachada do estádio com o escudo do Grêmio Novorizontino e as letras do nome Jorge Ismael em destaque" loading="lazy">
  <figcaption>A fachada do Jorjão, com o nome do estádio Jorge Ismael de Biasi, durante o Natal Iluminado de 2026 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>
<p>No mesmo mês em que se despede do Morumbi, a Mondelēz estreia como patrocinadora master do FURIA Novorizontino, com a Trident no peito da camisa. Uma coisa não leva necessariamente à outra, mas mostra que a empresa segue apostando no futebol como vitrine.</p>
<h2>Ponto 2: a FURIA agora vende o Tigre</h2>
<p>Pelo acordo anunciado em 26 de novembro, a FURIA cuida de marca, marketing, patrocínios, comunicação, conteúdo e desenvolvimento comercial do clube. A organização tem uma carteira de patrocinadores grandes nos esports e já mostrou, com a camisa, que consegue trazer marcas de peso em pouco tempo. Naming rights de estádio é uma das propriedades mais valiosas que um clube tem para oferecer, e é natural que entre no radar de quem cuida da área comercial.</p>
<h2>Ponto 3: o estádio é do clube</h2>
<p>Inaugurado em 22 de março de 1987, o Estádio Doutor Jorge Ismael de Biasi pertence ao próprio Novorizontino e tem capacidade para pouco mais de 14 mil pessoas, segundo o cadastro da CBF. Ser dono do estádio facilita negociar os direitos de nome, sem depender de prefeitura ou de concessionária.</p>
<p>O clube também confirmou que o Jorjão segue como casa em 2027. André Akkari, CEO da TMG, holding dona da FURIA, chegou a falar em levar jogos pontuais para estádios maiores, como o Pacaembu, em São Paulo. O próprio Pacaembu, aliás, hoje leva o nome de uma empresa: Mercado Livre Arena Pacaembu.</p>
<h2>O que pesa contra</h2>
<p>Há dois pontos importantes para pôr na balança.</p>
<p>O primeiro é o tamanho. Um estádio de 14 mil lugares numa cidade de cerca de 38 mil habitantes não tem o mesmo apelo do Morumbi, palco de grandes clássicos e shows. Um eventual contrato teria valores bem menores do que os R$ 25 milhões por ano do MorumBIS. Por outro lado, a Série A garante transmissão nacional dos jogos, e todo jogo em casa colocaria o nome da marca na tela.</p>
<p>O segundo é a história. O Jorjão leva o nome do homem que construiu o estádio com recursos próprios, homenageado com uma estátua na fachada inaugurada em 2020. Qualquer mudança mexeria com a memória do clube. O caso do São Paulo mostra um caminho possível: o MorumBIS manteve o "Morumbi" no nome, num trocadilho com a marca, sem apagar a identidade do estádio.</p>
<h2>E agora?</h2>
<p>Por enquanto, é especulação. Não há proposta, negociação ou interessado conhecido. Mas com a FURIA no comando comercial, uma multinacional no peito e a estreia na Série A, o Jorjão nunca esteve tão exposto. Se aparecer uma marca interessada, a torcida vai querer opinar, e o nome do Dr. Jorge Ismael de Biasi precisa fazer parte dessa conversa.</p>
<p>E você, torcedor: aceitaria um nome comercial no Jorjão? Qual trocadilho combinaria com o estádio?</p>
<p class="m-credito">Fontes: Meio &amp; Mensagem, Lance!, A Tarde/UOL, Inside World Football, Cadastro Nacional de Estádios da CBF e release oficial do Grêmio Novorizontino.</p>
`;

const DOIS_ESCUDOS = `<p>A camisa de 2027 do FURIA Novorizontino foi revelada na noite de sexta-feira (11) e, horas depois, já tinha um assunto preferido nos comentários: os dois escudos no peito. A pantera da FURIA aparece lado a lado com o escudo do Grêmio Novorizontino, no lugar mais nobre do uniforme. E a torcida se dividiu.</p>
<figure class="m-foto"><img src="/img/materias/camisas-2027-escudos.webp" alt="Detalhe da camisa do FURIA Novorizontino 2027 com a pantera da FURIA ao lado do escudo do Grêmio Novorizontino" loading="lazy"><figcaption>A pantera e o escudo do Tigre, lado a lado no peito. Reprodução/Instagram FURIA Novorizontino</figcaption></figure>
<h2>O que diz quem não gostou</h2>
<p>Nos comentários das nossas redes, as críticas mais duras foram curtas e diretas, em uma palavra só, dizendo que a camisa tinha sido estragada. Outras foram mais elaboradas. A queixa principal é o excesso de informação: dois escudos, patrocínio master, marca no alto do peito e a fornecedora, tudo na parte da frente.</p>
<p>Quem resumiu melhor foi o torcedor Cleiton de Pereira, que trabalha com design de uniformes. Ele elogiou a parceria e disse que achou o segundo uniforme lindo. Mas, para ele, a quantidade de elementos no peito "tirou o charme" da camisa.</p>
<h2>O que diz quem aprovou</h2>
<p>Do outro lado, muita gente gostou do resultado. Teve torcedor dizendo que gostou das duas camisas e que, como já tem uma listrada, vai atrás da branca. Para essa parte da torcida, a pantera no peito é o símbolo da nova fase: o clube que saiu da Série B campeão, ganhou a parceria com a FURIA e vai estrear na elite.</p>
<p>Também apareceu quem achasse que o problema não são os escudos, mas os patrocínios. Um torcedor comentou que a camisa sem as marcas "ia ser massa". É uma conta difícil de fechar: são os patrocinadores que ajudam a pagar o salto de patamar do clube.</p>
<h2>O clube ouviu a torcida antes</h2>
<p>Segundo o release oficial do clube, a posição dos escudos não foi decidida só dentro de uma sala. Os acabamentos finais saíram de um trabalho coletivo com designers de Novo Horizonte, estudantes de jornalismo e publicidade, influenciadores locais e torcedores de várias gerações. A posição dos escudos e os ajustes no escudo do Grêmio Novorizontino estavam entre os pontos discutidos.</p>
<p>Escudo de parceiro comercial ao lado do escudo do clube é uma solução incomum no futebol brasileiro. O mais frequente é a camisa comemorativa reunir emblemas da própria história do clube. Por isso, a estranheza de parte da torcida é compreensível, e o debate deve continuar até a estreia, em 10 de janeiro, contra o Corinthians.</p>
<h2>A ideia de um torcedor: um escudo de cada vez</h2>
<p>O Cleiton não ficou só na crítica. Ele propôs uma solução e desenhou a ideia: um terceiro uniforme todo preto, com detalhes dourados e um escudo holográfico, que muda conforme o ângulo. De um lado, aparece o escudo do Novorizontino. Do outro, a pantera da FURIA. Os dois símbolos ficam na camisa, mas um de cada vez.</p>
<figure class="m-foto"><img src="/img/materias/conceito-terceiro-escudo-tigre.webp" alt="Conceito de torcedor: terceiro uniforme preto do Novorizontino com o escudo do Tigre em destaque" loading="lazy"><figcaption>De um ângulo, o escudo do Tigre. Conceito de torcedor, não é o uniforme oficial. Arte: Cleiton de Pereira (@cleitondepereiraa)</figcaption></figure>
<figure class="m-foto"><img src="/img/materias/conceito-terceiro-escudo-pantera.webp" alt="Conceito de torcedor: terceiro uniforme preto com a pantera da FURIA no lugar do escudo" loading="lazy"><figcaption>De outro ângulo, a pantera da FURIA. Arte: Cleiton de Pereira (@cleitondepereiraa)</figcaption></figure>
<p>Para ele, uma camisa assim "venderia muito". O clube ainda não anunciou se terá um terceiro uniforme em 2027.</p>
<h2>E você?</h2>
<p>Dois escudos no peito: aprova ou não? E a camisa preta com escudo que muda de lado, usaria? Deixe sua opinião nas nossas redes, no @o_novorizontino.</p>
<p class="m-credito">Fotos: Reprodução/Instagram FURIA Novorizontino. Arte do conceito: Cleiton de Pereira. Informações: release oficial do Grêmio Novorizontino e comentários de torcedores nas redes do Portal O Novorizontino.</p>
`;

const FURIA_MAJOR = `<p>Duas semanas depois de anunciar a parceria com o Novorizontino, a FURIA conquistou o título mais importante da sua história. Neste domingo (13), em Singapura, a organização venceu a NAVI por 3 a 1 na final do PGL Major Singapore 2026, o campeonato mundial de Counter-Strike 2, e se tornou a primeira organização brasileira campeã de um Major.</p>

<p>A conquista também acabou com um jejum de dez anos do Brasil no torneio. O último título brasileiro tinha sido em 2016, com o time liderado por Gabriel "FalleN" Toledo, que agora levanta a taça de novo, desta vez com a camisa da pantera.</p>

<h2>Como foi a final</h2>

<p>A FURIA abriu a série na Dust2, mapa escolhido por ela, com vitória por 13 a 5, segundo a CNN Brasil. A NAVI ainda reagiu em um mapa, mas o time brasileiro voltou a controlar a decisão e fechou o título na Cache por 13 a 4.</p>

<p>A campanha foi invicta: seis séries vencidas entre 2 e 13 de dezembro, com 13 mapas ganhos e apenas 3 perdidos, de acordo com os dados da Liquipedia reunidos pelo Antihype. A FURIA chegou a Singapura como líder do ranking mundial da HLTV e confirmou o favoritismo depois de ter ficado com o vice no Major anterior, em Colônia, em junho.</p>

<h2>Os campeões, um por um</h2>

<p><strong>FalleN, o capitão.</strong> Aos 35 anos, o "Professor" conquistou o terceiro Major da carreira, dez anos depois dos dois primeiros, em 2016. Entre Colônia 2016 e Singapura passaram 3.808 dias, o maior intervalo da história entre dois Majors de um mesmo jogador, segundo a HLTV. O detalhe torna tudo mais simbólico: em abril, FalleN tinha anunciado a aposentadoria para o fim de 2026, e Singapura seria sua despedida. No dia 30 de novembro, a dois dias da estreia, ele voltou atrás em vídeo publicado pela FURIA e confirmou que segue jogando em 2027. Depois da final, chamou a conquista de <em>"segundo conto de fadas"</em>, conforme registrou o Critical Hits, e fez questão de deixar que os companheiros mais antigos de clube erguessem o troféu antes dele.</p>

<p><strong>KSCERATO e yuurih, a dupla da casa.</strong> Kaike "KSCERATO" Cerato e Yuri "yuurih" Santos são a história da própria FURIA: estão na organização há quase nove anos, segundo a HLTV, e nunca tinham vencido um Major. Emocionado, yuurih resumiu o significado do título: <em>"o KSCERATO e eu tentávamos há dez anos"</em>. KSCERATO dedicou a conquista ao pai.</p>

<p><strong>YEKINDAR, a volta por cima.</strong> O letão Mareks "YEKINDAR" Gaļinskis, de 27 anos, contou que dois anos atrás pensava em parar de jogar e usou a própria trajetória como recado: mesmo no fundo do poço, dá para voltar ao topo.</p>

<p><strong>molodoy, o craque do torneio.</strong> O cazaque Danil "molodoy" Golubenko, de 21 anos, foi eleito o MVP do Major, o melhor jogador do campeonato, com rating de 1,44 ao longo de 16 mapas.</p>

<p><strong>sidde, o técnico.</strong> O treinador sidde comanda o time desde que guerri, técnico histórico da FURIA, passou para a gestão da equipe.</p>

<h2>Os donos da pantera</h2>

<p>A FURIA nasceu em agosto de 2017, em Uberlândia (MG), do encontro de três sócios. <strong>Jaime Pádua</strong>, empresário e ex-jogador de Counter-Strike, teve a ideia de investir em esportes eletrônicos. <strong>André Akkari</strong>, um dos maiores jogadores de pôquer do Brasil, é hoje o CEO da organização. <strong>Cris Guedes</strong>, amigo de infância de Neymar, cuida de marketing e relações públicas e é a ponte entre a FURIA e o craque.</p>

<p>Em menos de dez anos, a organização saiu de Uberlândia, passou pelos Estados Unidos, ganhou o coração da torcida brasileira de CS e chegou ao topo do mundo. Só entre 2025 e 2026, foram oito títulos, contando o Major.</p>

<h2>E o Neymar?</h2>

<p>Neymar é torcedor declarado da FURIA e acompanhou o Major de perto. No sábado (12), quando o time garantiu vaga na final, publicou no X: <em>"FURIA na final do Major 😍"</em>, como mostrou o DRAFT5. O atacante do Santos é embaixador da organização e preside o time da FURIA na Kings League, mas não é sócio. <em>"O Neymar não é sócio oficial da Fúria"</em>, afirmou Akkari ao Futebol Interior, ao explicar que o jogador tem um contrato com a empresa.</p>

<p>Quando anunciou a parceria com o Tigre, Akkari ainda brincou que o FURIA Novorizontino tem tudo para virar o <em>"segundo time dele"</em>, segundo o Globo Esporte.</p>

<h2>O que isso tem a ver com o Tigre</h2>

<p>Muito. Desde 26 de novembro, a FURIA é a parceira do Novorizontino, que em 2027 passa a se chamar FURIA Novorizontino e disputa a Série A do Brasileirão pela primeira vez. Pelo acordo, a FURIA cuida de marketing, comunicação, conteúdo e patrocínios do clube, enquanto o futebol segue com a diretoria do Novorizontino, comandada por Sandro Cabrera. O acordo ainda dá à FURIA uma opção de compra do clube, segundo o Brazil Journal.</p>

<p>Na prática, a pantera que está no peito da nova camisa do Tigre agora é campeã do mundo. A partir de 10 de janeiro, na estreia contra o Corinthians, o escudo que estreia em campo carrega um título mundial, ainda que conquistado nos servidores, e não nos gramados.</p>
`;

const RAIO_X_MERCADO = `<p>A três dias da reapresentação do elenco, marcada para quarta-feira (16), o mercado do FURIA Novorizontino para a primeira Série A da história já tem renovações fechadas, reforços encaminhados, negociações abertas, especulações sem confirmação e uma lista longa de saídas. O Portal O Novorizontino reuniu tudo o que foi publicado até agora e separou o que é fato do que ainda é boato.</p>

<p>Entra aqui só o que tem fonte identificada. O status de cada nome está indicado, e as informações valem até a publicação desta matéria.</p>

<figure class="m-foto">
  <img src="/img/materias/titulo-serie-b-2026-foto.webp" alt="Jogadores do Novorizontino levantam a taça da Série B sob uma chuva de papel picado no Jorjão" loading="lazy">
  <figcaption>O elenco levanta a taça da Série B no Jorjão, em 15 de novembro · Foto: Juan Rodrigues e Rainier Moura/Novorizontino</figcaption>
</figure>

<h2>Já resolvido: quem fica</h2>

<ul>
  <li><b>Enderson Moreira (técnico):</b> renovou e segue no comando em 2027.</li>
  <li><b>Sander (lateral-esquerdo, 36 anos):</b> o clube anunciou a renovação até o fim de 2027 em 23 de novembro. Na reta final da Série B, ele virou titular.</li>
  <li><b>Madson (lateral-direito):</b> também renovou, segundo a Rádio TMC.</li>
  <li><b>Léo Naldi (volante, 25 anos):</b> segundo o ge, o Tigre vai exercer a cláusula de compra obrigatória do empréstimo junto ao Vitória. Só faltam trâmites burocráticos.</li>
</ul>

<h2>Encaminhados: falta o anúncio</h2>

<p>Na projeção da diretoria, o Tigre vai fechar pelo menos dez reforços, alguns já com pré-contrato, como contou ao Portal o assessor executivo Marcio Flores. <a href="/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027">Leia a entrevista</a>.</p>

<p><strong>Hereda (lateral-direito, CRB).</strong> Segundo o ge, o Tigre encaminhou a contratação do lateral para 2027. Hereda vem do melhor ano da carreira: 48 jogos pelo CRB em 2026, quase sempre como titular, com 3 gols e 7 assistências. Revelado na base do Vasco, tem passagens por Náutico e Sport e foi bicampeão alagoano pelo CRB. <a href="/noticias/hereda-acerta-com-furia-novorizontino-2027">Saiba mais sobre Hereda</a>.</p>

<p><strong>Yago Felipe (meia, 31 anos, ex-Chapecoense).</strong> Segundo o ogol, o meia, livre no mercado depois de deixar a Chapecoense, deve estar entre os primeiros reforços para a Série A. Ainda não há anúncio. <a href="/noticias/yago-felipe-furia-novorizontino-2027">Veja o perfil de Yago Felipe</a>.</p>

<p><strong>Marcelo Hermes (lateral-esquerdo, 31 anos, Criciúma).</strong> O Lance! informou que o Tigre encaminhou a contratação, e o próprio jogador se despediu da torcida do Criciúma nas redes sociais nesta semana. Foram quase cinco anos no clube catarinense, com 224 jogos e 18 gols. Em 2026, foram 51 partidas, 49 como titular. Ele tem passagens por Grêmio, Cruzeiro, Benfica B, Ponte Preta e Juventude. Segundo a Rádio TMC, os termos do contrato não foram divulgados. <a href="/noticias/marcelo-hermes-furia-novorizontino-2027">Leia a matéria completa sobre Marcelo Hermes</a>.</p>

<h2>Em negociação</h2>

<p><strong>Vinícius (atacante, 33 anos, Náutico).</strong> É o único nome com interesse confirmado pelo próprio clube. Na Confut Nordeste, em Recife, o presidente da SAF, Genilson Rocha Santos, elogiou o jogador e disse ao jornalista Tharcys Michel que houve um primeiro contato, mas que nada está fechado, segundo o Lance!. Revelado pelo Palmeiras, Vinícius foi o artilheiro do Náutico em 2026, com 12 gols e 4 assistências em 38 jogos. O Náutico já espera perdê-lo por causa de uma disputa sobre salários e premiações atrasados. <a href="/noticias/mercado-novorizontino-vinicius-nautico-carlos-eduardo-mirassol">Veja os detalhes</a>.</p>

<p><strong>David Braga (atacante, Remo).</strong> O Liberal revelou o interesse do Tigre e, na sexta-feira (11), apurou que as conversas entre os clubes seguem em andamento. O jogador tem contrato com o Remo até o fim de 2027 e pretende se reapresentar no clube paraense na quinta-feira (17). Essa é a data a acompanhar: se ele não aparecer em Belém, o negócio terá andado.</p>

<p><strong>Rômulo (meia-atacante, Palmeiras).</strong> O destaque do acesso estava emprestado até dezembro. O Tigre quer mantê-lo, mas esbarra no preço pedido pelo Palmeiras, e o Fluminense também sondou. <a href="/noticias/romulo-futuro-novorizontino-palmeiras-fluminense">Entenda o caso</a>.</p>

<h2>Só especulação, sem confirmação</h2>

<p><strong>Carlos Eduardo (atacante, 30 anos, ex-Mirassol).</strong> O perfil Transferências 24h publicou que o Tigre encaminhou a contratação. Nenhum veículo confirmou até agora, e o clube não se pronunciou. O que é fato: segundo o ge, ele está entre os jogadores que o Mirassol avisou que não ficarão para 2027.</p>

<p><strong>Patrick de Paula, Reinaldo e Bolasie.</strong> Um perfil de torcedores no X publicou que o Tigre teria fechado com os três. Não há nenhuma confirmação de clube, jogador ou veículo de imprensa, e o Portal trata a informação como boato. <a href="/noticias/checagem-patrick-de-paula-reinaldo-bolasie-novorizontino">Veja a checagem completa</a>.</p>

<h2>Quem sai</h2>

<p>O clube confirmou dez saídas para 2027, segundo a Placar e a Rádio TMC. De acordo com o Futebol Interior, já têm destino:</p>

<ul>
  <li><b>Alvariño:</b> Botafogo-SP.</li>
  <li><b>Nicolas Careca:</b> Ceará.</li>
  <li><b>Hélio Borges:</b> Santa Cruz.</li>
  <li><b>Carlinhos e Diego Mathias:</b> fim de empréstimo, voltam ao Noroeste.</li>
  <li><b>Maykon Jesus:</b> fim de empréstimo, volta ao Atlético-MG.</li>
</ul>

<p>Seguem sem destino definido o atacante Carlão, quinto artilheiro do time na temporada, com seis gols; Vinícius Paiva, titular pelo lado esquerdo do ataque; Titi Ortíz, autor do gol de empate contra o Vila Nova nos acréscimos; e Jhilmar Lora. <a href="/noticias/novorizontino-confirma-saida-de-10-jogadores">Veja a lista completa</a>.</p>

<p>Fora da lista dos dez, o meia Marlon se despediu depois de quatro temporadas, e o zagueiro Renato Palm encerrou a carreira.</p>

<p>Há ainda o zagueiro <b>Dantas</b>, emprestado ao Athletico, que segundo a Rádio TMC encaminhou a compra definitiva por cerca de 2,5 milhões de euros. <a href="/noticias/dantas-athletico-compra-novorizontino-caixa">Entenda o impacto no caixa</a>.</p>

<h2>O que olhar nos próximos dias</h2>

<p>A reapresentação de quarta (16) costuma ser o momento dos primeiros anúncios oficiais. Os nomes que aparecerem no CT são o sinal mais forte de negócio fechado. No dia seguinte, a apresentação de David Braga no Remo vai mostrar se a negociação avançou. A estreia no Paulistão, contra o Corinthians, está marcada para 10 de janeiro.</p>

<p>O <a href="/mercado">Placar do Mercado</a> do Portal mostra todos esses nomes num só lugar, com o status e a fonte de cada um.</p>

<h2>Dê seu palpite</h2>

<p>No Tigre FC, o jogo gratuito do Portal, o <a href="/tigre-fc/vem-ou-nao-vem">Vem ou Não Vem?</a> deixa você cravar quem chega de verdade. David Braga, Vinícius, Marcelo Hermes e Hereda já estão lá. Cada palpite vale XP, e quem acerta ganha bônus quando o negócio é confirmado ou cai.</p>
`;

const FERIAS_ELENCO = `<p>A folga do elenco campeão da Série B está acabando. Na quarta-feira (16), os jogadores se reapresentam em Novo Horizonte para começar a pré-temporada da estreia do FURIA Novorizontino na elite, e as redes sociais mostram que o descanso foi longe de casa. Castelo da Disney, parque da Universal e uma volta para casa com direito a 15 horas de voo: o Portal O Novorizontino reuniu o que os próprios atletas publicaram nas férias.</p>

<h2>Orlando virou destino do grupo campeão</h2>

<p>O goleiro <strong>Jordi</strong> foi um dos primeiros a aparecer em frente ao castelo do Magic Kingdom, já decorado para o Natal. No dia 2 de dezembro, publicou uma sequência de fotos com a família no parque para celebrar o aniversário da esposa, numa homenagem em que escreveu que os dois comemoraram juntos os 30 anos dela.</p>

<p>No dia seguinte, foi a vez do zagueiro <strong>Patrick</strong>. Em publicação conjunta com a companheira, no mesmo cenário, a legenda resumiu o clima: <em>"Vivendo um sonho"</em>. Nos comentários, a torcida aproveitou para lembrar a temporada do defensor, um dos pilares da campanha do título.</p>

<p>Quem também passou por Orlando foi <strong>Renato Palm</strong>, agora em ritmo de aposentado. O zagueiro, que <a href="/noticias/balanco-contratos-elenco-novorizontino-2027">encerrou a carreira</a> aos 35 anos com o título da Série B, aproveitou a primeira folga de aposentado para um roteiro completo pelos parques de Orlando. Pelas fotos que publicou com a família, passou pelo Magic Kingdom, pelo Animal Kingdom, pelo Epcot, pelo Universal Studios e pelo Islands of Adventure, e ainda foi ao Kia Center, a arena do Orlando Magic. São as primeiras férias de quem não vai precisar voltar para a pré-temporada.</p>

<p>Outro que já está fora dos planos para 2027 escolheu a Europa. O zagueiro <strong>Carlinhos</strong>, que encerrou o empréstimo e está entre as <a href="/noticias/novorizontino-confirma-saida-de-10-jogadores">dez saídas confirmadas</a> pela diretoria, publicou foto em Paris, às margens do Sena e com a Torre Eiffel ao fundo.</p>

<p>E não foram só os jogadores. Quem também passou por Orlando foi <strong>Roberto Biasi</strong>, o dono do clube. O Portal O Novorizontino viu nos stories uma foto dele ao lado de jogadores do elenco nos parques, registro que já não está mais disponível. Patrão e elenco campeão curtindo juntos a mesma folga: um retrato do clima que o título da Série B deixou.</p>

<h2>Juninho: três países na Ásia e 15 horas de voo</h2>

<p>O volante <strong>Juninho</strong>, autor do gol do título, foi o que mais longe chegou. O roteiro começou na Indonésia: no fim de novembro, ele publicou fotos no alto de um penhasco sobre o mar e escreveu que o país tinha sido muito mais do que paisagens bonitas e praias paradisíacas. Depois veio a Tailândia, com foto sentado na areia branca entre paredões de pedra e uma legenda apaixonada: <em>"Tailândia você ganhou todo meu coração"</em>. A última parada foi a Malásia, com a pose noturna em frente às Torres Petronas, em Kuala Lumpur.</p>

<p>Neste domingo (13), ele registrou a volta: primeiro num aeroporto, avisando que já eram 12 horas de viagem, depois a bordo de um voo com conexão no Catar e destino a São Paulo, com o painel marcando 14h39 de trajeto. A legenda foi bem-humorada: <em>"Só mais 15 horinha"</em>.</p>

<p>O timing é perfeito. Se o roteiro não mudar, Juninho desembarca no Brasil com folga para estar em Novo Horizonte na quarta.</p>

<h2>Acabou a folga: o que vem agora</h2>

<p>A reapresentação no dia 16 abre uma preparação curta. São menos de quatro semanas até a estreia no Paulistão, contra o Corinthians, em 10 de janeiro, fora de casa. Além dos jogadores que voltam das férias, o grupo deve receber os primeiros reforços para a Série A. Quem chega, quem negocia e quem saiu está no <a href="/noticias/raio-x-mercado-furia-novorizontino-2027-reforcos-especulacoes-saidas">raio-x do mercado</a>, e a sequência de jogos está na <a href="/tabela">tabela do Tigre no Paulistão 2027</a>.</p>

<p>Viu algum jogador do Tigre curtindo as férias por aí? Manda para o Portal O Novorizontino.</p>`;

const MOISES_SONDAGEM = `<p>O FURIA Novorizontino é um dos quatro clubes da Série A de 2027 que procuraram o Santos para saber a situação do atacante Moisés, de 30 anos. A informação foi publicada pelo ge neste domingo (13) e repercutida por outros veículos. Além do Tigre, Vitória, Fortaleza e Juventude também fizeram consultas.</p>

<p>Por enquanto, é sondagem: segundo as reportagens, os clubes pediram informações, mas não há proposta formal nem acordo. O Novorizontino não se manifestou sobre o assunto.</p>

<h2>Quem é Moisés</h2>

<p>Ponta de origem, Moisés tem contrato com o Santos até o fim de 2028, mas perdeu espaço no segundo semestre e está fora dos planos do clube paulista, que deve negociá-lo. Em 2026, foram 21 jogos, três gols e uma assistência, segundo os números do ge. A última partida foi no começo de setembro, no empate sem gols com o Palmeiras pela Copa do Brasil.</p>

<p>Catarinense de Morro da Fumaça, o atacante fez carreira em clubes como Brusque, Ponte Preta e Fortaleza, onde ganhou a Copa do Nordeste e o Campeonato Cearense, e também passou pelo Cruz Azul, do México. Chegou ao Santos em fevereiro de 2026.</p>

<h2>Ele já enfrentou o Tigre</h2>

<p>O torcedor aurinegro já viu Moisés em campo. Ele entrou no segundo tempo do jogo das quartas de final do Paulistão de 2026 em que o Novorizontino venceu o Santos por 2 a 1, a caminho da final do estadual.</p>

<h2>O que isso significa</h2>

<p>A sondagem combina com o momento do clube. A diretoria programa pelo menos dez reforços para a primeira Série A da história, e o ataque é um dos setores em que o Tigre mais procura nomes: Vinícius, do Náutico, e David Braga, do Remo, também estão em conversas. Veja quem fica, quem chega e quem sai no <a href="/noticias/raio-x-mercado-furia-novorizontino-2027-reforcos-especulacoes-saidas">raio-x do mercado</a> e no <a href="/mercado">Placar do Mercado</a>.</p>

<p>E você, quer Moisés no Tigre? Vote no <a href="/tigre-fc/vem-ou-nao-vem">Vem ou Não Vem</a> do Tigre FC.</p>`;

const GUIA_REAPRESENTACAO = `<p>Nesta quarta-feira (16), o elenco do FURIA Novorizontino se reapresenta e começa a pré-temporada da primeira Série A da história do clube. A partir daí, serão 25 dias de preparação até a estreia no Paulistão, em 10 de janeiro, contra o Corinthians, fora de casa. Três dias depois, em 13 de janeiro, o Tigre faz o primeiro jogo em casa, contra o Capivariano.</p>

<p>O Portal O Novorizontino reuniu o que se sabe até agora sobre quem volta, quem pode chegar e o que observar no primeiro dia. O clube ainda não divulgou o horário nem a programação da reapresentação até a publicação deste guia.</p>

<figure class="m-foto">
  <img src="/img/materias/titulo-serie-b-2026-foto.webp" alt="Jogadores do Novorizontino levantam a taça da Série B sob uma chuva de papel picado no Jorjão" loading="lazy">
  <figcaption>O elenco levanta a taça da Série B no Jorjão, em 15 de novembro · Foto: Juan Rodrigues e Rainier Moura/Novorizontino</figcaption>
</figure>

<h2>Quem já tem contrato para 2027</h2>

<p>Segundo os contratos informados até aqui, estes jogadores têm vínculo para a próxima temporada:</p>

<ul>
<li><strong>Goleiros:</strong> Jordi e César.</li>
<li><strong>Laterais:</strong> Madson e Sander, que renovaram até o fim de 2027.</li>
<li><strong>Zagueiros:</strong> Patrick e Eduardo Brock.</li>
<li><strong>Volantes:</strong> Luís Oyama, que renovou, e Juninho, com contrato até 2028.</li>
<li><strong>Meias:</strong> Diego Galo e Tavinho, ambos com contrato até 2028.</li>
</ul>

<p>Na comissão técnica, o comando segue o mesmo: Enderson Moreira renovou para 2027, assim como o executivo de futebol Edgard Montemor. No meio-campo, segundo o ge, o clube vai exercer a compra obrigatória de Léo Naldi, que estava emprestado pelo Vitória.</p>

<h2>Quem pode chegar</h2>

<p>A diretoria projeta pelo menos dez reforços para 2027, alguns já com pré-contrato, como contou ao Portal o assessor executivo Marcio Flores. A reapresentação costuma ser o momento dos primeiros anúncios oficiais. Os nomes mais próximos, segundo a imprensa:</p>

<ul>
<li><strong>Hereda</strong> (lateral-direito, CRB): contratação encaminhada, segundo o ge.</li>
<li><strong>Marcelo Hermes</strong> (lateral-esquerdo, Criciúma): encaminhado, segundo o Lance!. O jogador já se despediu da torcida do Criciúma.</li>
<li><strong>Yago Felipe</strong> (meia, ex-Chapecoense): livre no mercado e apontado pelo ogol entre os primeiros reforços.</li>
</ul>

<p>Em negociação estão o atacante <strong>Vinícius</strong>, do Náutico, com interesse confirmado pelo presidente da SAF, e <strong>David Braga</strong>, do Remo. A data a observar no caso de David Braga é quinta-feira (17), quando ele deve se reapresentar ao Remo, segundo O Liberal: se não aparecer em Belém, o negócio terá avançado. O futuro de <strong>Rômulo</strong>, cujo empréstimo do Palmeiras termina em dezembro, ainda está em aberto. E, segundo o ge, o Tigre está entre os quatro clubes da Série A que consultaram o Santos sobre o atacante <strong>Moisés</strong>.</p>

<h2>Contratos que terminam em dezembro</h2>

<p>Parte do elenco que conquistou a Série B tem contrato até o fim de 2026 e ainda não teve a situação anunciada: os goleiros João Scapin, Lucas Ribeiro e Paulo Henrique, o lateral Arthur Barbosa, o zagueiro Gabriel Bahia, o volante Miguel Contiero, os meias Matheus Bianqui e Hector e os atacantes Robson, Reidiney, Ronald Barcellos e Jardiel. Quem estiver no CT na quarta é um bom sinal de permanência.</p>

<h2>O que observar no primeiro dia</h2>

<ol>
<li><strong>Os anúncios oficiais.</strong> Se os reforços encaminhados forem apresentados, o mercado começa a sair do campo das apurações.</li>
<li><strong>Quem aparece e quem não aparece.</strong> A presença dos jogadores com contrato no fim indica quem fica.</li>
<li><strong>A fala de Enderson Moreira.</strong> O técnico deve dar a primeira indicação de como vai montar o time para a Série A.</li>
<li><strong>A nova identidade.</strong> É a primeira semana de trabalho com o nome FURIA Novorizontino, que estreia oficialmente no Paulistão.</li>
</ol>

<h2>O calendário até a estreia</h2>

<ul>
<li><strong>16/12:</strong> reapresentação e início da pré-temporada.</li>
<li><strong>2/1:</strong> começa a Copinha. A base do Tigre joga no grupo 11, em Jaú, contra XV de Jaú, Bahia e Ji-Paraná.</li>
<li><strong>10/1:</strong> Corinthians x FURIA Novorizontino, pela primeira rodada do Paulistão.</li>
<li><strong>13/1:</strong> FURIA Novorizontino x Capivariano, no Jorjão.</li>
</ul>

<p>O Portal acompanha a reapresentação ao longo de quarta-feira. Para ver tudo o que acontecer no mercado, acompanhe o <a href="/mercado">Placar do Mercado</a>, e para já montar o seu time da estreia, entre no <a href="/tigre-fc">Tigre FC</a>.</p>`;

const RETRO_2026_MES_A_MES = `<p>Final de Paulistão depois de 36 anos, título nacional, acesso inédito à Série A e um nome novo para a próxima temporada. O Novorizontino viveu em 2026 o ano mais importante dos seus 16 anos de história. O Portal O Novorizontino relembra, mês a mês, o caminho até aqui.</p>

<h2>Fevereiro: a melhor campanha do Paulistão</h2>

<p>O Tigre terminou a primeira fase do Campeonato Paulista com a melhor campanha geral entre os 16 clubes. Nas quartas de final, no dia 22, recebeu o Santos no Jorjão. Rômulo abriu o placar, Gabriel Bontempo empatou e, no último lance, Léo Naldi cabeceou o cruzamento de Vinícius Paiva para fazer 2 a 1 e colocar o Tigre na semifinal.</p>

<p>No dia 28, em jogo único em Novo Horizonte, veio o Corinthians, então campeão paulista. Mayk marcou aos 29 minutos do segundo tempo, o Tigre venceu por 1 a 0 e chegou à final do estadual. Foi a primeira final do clube fundado em 2010 e a volta de Novo Horizonte a uma decisão de Paulistão, 36 anos depois do antigo Grêmio Esportivo Novorizontino, em 1990.</p>

<h2>Março: o vice contra o Palmeiras</h2>

<p>Na final, o Palmeiras venceu a ida por 1 a 0, em casa. Na volta, no Jorjão, em 8 de março, Matheus Bianqui marcou para o Tigre, mas o Palmeiras virou para 2 a 1 e ficou com a taça, com 3 a 1 no placar agregado. O vice, inédito, foi o aviso do que o time poderia fazer no Brasileiro.</p>

<h2>Abril a outubro: a Série B que não escapou</h2>

<p>A Série B começou com um susto: derrota por 3 a 1 para o Londrina, em pleno Jorjão. Depois de três temporadas batendo na trave, com dois quintos lugares e um sétimo, a torcida conhecia bem o roteiro. Desta vez, o time de Enderson Moreira mudou o final. O Tigre terminou a competição com o melhor ataque, com 67 gols, e o maior saldo, de 35 gols.</p>

<h2>Novembro: acesso e taça em sete dias</h2>

<p>Em 7 de novembro, pela 37ª rodada, o Tigre saiu atrás do Fortaleza no Jorjão e virou para 2 a 1, com gols de Matheus Bianqui e Luís Oyama. Estava garantida a primeira Série A da história.</p>

<p>Uma semana depois, em 14 de novembro, no Heriberto Hülse, Juninho saiu do banco e fez o gol da vitória por 1 a 0 sobre o Criciúma, aos 23 minutos do segundo tempo. O título da Série B ficou em Novo Horizonte, com dois pontos de vantagem sobre o Juventude.</p>

<p>Em 26 de novembro, veio a outra notícia que mudou o clube: a parceria com a FURIA, que transforma o Grêmio Novorizontino em FURIA Novorizontino a partir do Paulistão de 2027.</p>

<h2>Dezembro: a casa sendo arrumada</h2>

<p>O mês foi de reformulação. Enderson Moreira e o executivo Edgard Montemor renovaram, assim como os laterais Madson e Sander, enquanto dez jogadores tiveram a saída confirmada. A diretoria projeta pelo menos dez reforços para a Série A. A reapresentação do elenco, que abre a pré-temporada, foi marcada para 16 de dezembro.</p>

<p>2026 foi o ano em que o Tigre deixou de ser promessa. Em 2027, a missão é outra: ficar na elite. O Portal acompanha cada passo, e a primeira parada é a estreia no Paulistão, em 9 de janeiro, contra o Corinthians. Veja a <a href="/tabela">tabela da primeira fase</a>.</p>`;

const NUMEROS_TITULO_2026 = `<p>Setenta e três pontos, o melhor ataque da competição e um técnico que entrou para a história da Série B. O título do Novorizontino em 2026 também se explica pelos números. O Portal O Novorizontino reuniu os principais.</p>

<h2>A campanha</h2>

<ul>
<li><strong>73 pontos</strong> em 38 jogos, dois a mais que o vice, Juventude.</li>
<li><strong>21 vitórias, 10 empates e 7 derrotas</strong>: aproveitamento de 64%, segundo o Sofascore.</li>
<li><strong>67 gols marcados</strong>, o melhor ataque da Série B.</li>
<li><strong>32 gols sofridos</strong> e saldo de 35 gols, o maior do campeonato.</li>
<li><strong>14 jogos sem sofrer gol</strong>, segundo o Sofascore.</li>
</ul>

<h2>Os nomes do título</h2>

<p><strong>Rômulo</strong> foi o destaque individual: 12 gols e 10 assistências, campanha que o levou à seleção do campeonato. <strong>Juninho</strong> fez o gol mais importante do ano, o do 1 a 0 sobre o Criciúma que confirmou a taça na última rodada. E <strong>Matheus Bianqui</strong> e <strong>Luís Oyama</strong> marcaram na virada sobre o Fortaleza que garantiu o acesso, em 7 de novembro.</p>

<h2>Enderson, o recordista</h2>

<p>O título fez de Enderson Moreira o primeiro técnico tetracampeão da Série B, segundo o Correio. Foi também a quarta vez que ele levou um clube à Série A, depois de Goiás, América-MG e Botafogo, marca que iguala Guto Ferreira e Givanildo Oliveira. O contrato foi renovado até o fim de 2027.</p>

<h2>Três anos de quase, um ano de título</h2>

<table>
<thead><tr><th>Temporada</th><th>Série B</th></tr></thead>
<tbody>
<tr><td>2023</td><td>5º lugar, a um ponto do G4</td></tr>
<tr><td>2024</td><td>5º lugar, a um ponto do G4</td></tr>
<tr><td>2025</td><td>7º lugar, 60 pontos</td></tr>
<tr><td>2026</td><td>Campeão, 73 pontos e acesso inédito</td></tr>
</tbody>
</table>

<h2>A ficha da taça</h2>

<p><strong>Criciúma 0 x 1 Novorizontino</strong>, em 14 de novembro, no Heriberto Hülse. Jordi; Madson (Iván Alvariño), Carlinhos, Eduardo Brock e Sander; Luís Oyama, Matheus Bianqui e Rômulo (Juninho); Reidiney (Ronald Barcellos), Robson (Carlão) e Diego Galo (Maykon Jesus). Técnico: Enderson Moreira. Gol: Juninho, aos 23 minutos do segundo tempo.</p>

<p>Agora, os números que importam são outros: os pontos para ficar na Série A. A caminhada começa no sábado, 9 de janeiro, no Paulistão. Para relembrar o ano completo, leia <a href="/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes">a retrospectiva de 2026 mês a mês</a>.</p>`;

const JEFFERSON_MACIEL_ACORDO = `<p>O FURIA Novorizontino está perto de fechar com o zagueiro Jefferson Maciel, de 23 anos, que está de saída do Avaí. Segundo a Agência Futebol Interior, que publicou a informação na noite deste domingo (13), o Tigre já tem um acordo verbal com o jogador para a temporada de 2027. O clube ainda não oficializou a negociação.</p>
<p>De acordo com a mesma reportagem, o vínculo previsto vai até o fim de 2028. Se o acerto se confirmar, Jefferson Maciel vai ser mais uma peça na montagem da defesa para a estreia do clube na Série A, que também passa pelo Paulistão e pela Copa do Brasil.</p>
<h2>Quem é Jefferson Maciel</h2>
<p>Jefferson Maciel Bento foi formado nas categorias de base do Ceará, onde estreou como profissional em 2023. No mesmo ano, foi contratado pelo Botafogo, inicialmente para o time sub-20, e entrou em campo em quatro partidas do Carioca de 2024.</p>
<p>Depois, o zagueiro foi para a Europa: jogou 14 partidas pelo Portimonense, de Portugal, na temporada 2024/25, e 16 pelo FK Kapaz, do Azerbaijão, por empréstimo, em 2025/26. Em fevereiro de 2026 chegou ao Avaí, onde disputou a Série B e a Copa Sul-Sudeste. O contrato com o clube catarinense vai até março de 2027.</p>
<h2>O que falta</h2>
<p>A negociação está encaminhada, mas ainda não foi anunciada. O Portal O Novorizontino vai acompanhar e publicar a confirmação quando o clube oficializar a contratação.</p>
<p>O mercado do Tigre para 2027 está todo reunido na página <a href="/mercado">Mercado 2027</a>, com chegadas, saídas e especulações, cada uma com a sua fonte.</p>`;

const JEFFERSON_MACIEL_OFICIAL = `<p>Agora é oficial: o zagueiro Jefferson Maciel é jogador do FURIA Novorizontino. O clube anunciou a contratação no fim da tarde desta segunda-feira (14), em publicação nas redes sociais feita em conjunto com o atleta. Segundo o anúncio, o defensor de 23 anos chega para reforçar a defesa com contrato até 2028.</p>
<p>A chegada confirma o que a Agência Futebol Interior havia publicado na noite de domingo (13): o Tigre já tinha um acordo verbal com o jogador, que estava de saída do Avaí. Jefferson Maciel é a primeira chegada anunciada registrada no Placar do Mercado do portal para a temporada de 2027.</p>
<h2>Ficha do reforço</h2>
<ul>
<li><strong>Nome:</strong> Jefferson Maciel Bento</li>
<li><strong>Posição:</strong> zagueiro</li>
<li><strong>Nascimento:</strong> 28 de maio de 2003, em Santa Luzia (PB)</li>
<li><strong>Altura:</strong> 1,92 m</li>
<li><strong>Último clube:</strong> Avaí</li>
<li><strong>Contrato:</strong> até 2028</li>
</ul>
<h2>Trajetória</h2>
<p>Formado nas categorias de base do Ceará, Jefferson estreou como profissional em 2023 e, no mesmo ano, foi contratado pelo Botafogo. Depois passou pelo futebol europeu, com 14 jogos pelo Portimonense, de Portugal, e 16 pelo FK Kapaz, do Azerbaijão. Em fevereiro de 2026 chegou ao Avaí, onde disputou a Série B e a Copa Sul-Sudeste.</p>
<p>No Tigre, ele vai disputar posição numa defesa que se prepara para a estreia do clube na Série A, além do Paulistão e da Copa do Brasil. O elenco se reapresenta nesta quarta-feira (16).</p>
<h2>A repercussão da torcida</h2>
<p>O anúncio movimentou o perfil oficial do clube logo nos primeiros minutos. Em cerca de dez minutos, a publicação já somava mais de 20 comentários e uma dúzia de compartilhamentos, a maioria de boas-vindas ao novo zagueiro.</p>
<p>"Baita contratação", escreveu um torcedor. "Craque de verdade", comentou outro, entre dezenas de palmas e corações amarelos e pretos. Houve também quem celebrasse o início do mercado: "Começou bem", resumiu um seguidor, enquanto outro avisou que o time "vem chegando" para 2027. Do lado de lá, não faltou a provocação de um rival, que se disse "ansioso" para ver o Tigre na Série B em 2028.</p>
<p>A camisa também virou assunto. Na foto do anúncio, Jefferson veste o uniforme com o escudo do clube, a pantera da FURIA e os patrocinadores Canção, Physicus e Trident, e a torcida se dividiu: um seguidor elogiou o trabalho da fornecedora ("Physicus nunca errou, uniforme top demais"), enquanto outro criticou a cor do logotipo da Canção, que achou "horrível" em vermelho.</p>
<p>Todas as chegadas, saídas e negociações do clube estão no <a href="/mercado">Placar do Mercado 2027</a>.</p>`;

const PEROTTI_ACERTO = `<p>O FURIA Novorizontino acertou a contratação do centroavante Perotti, de 29 anos, segundo o jornalista Lucas Rossaffa. A informação foi publicada nesta segunda-feira (14) pelo site MeuSport e repercutida por outros veículos. O clube ainda não oficializou a chegada.</p>
<p>Perotti vai chegar sem custo de transferência: ele defendia o Sport por empréstimo da Chapecoense e, segundo a mesma reportagem, também encerrou o vínculo com o clube catarinense no fim de novembro. O nome dele também era especulado no Fortaleza para 2027.</p>
<h2>Os números no Sport</h2>
<p>Pelo Sport, o atacante disputou 50 partidas e marcou 18 gols, 15 deles na Série B. Um desses gols o torcedor do Tigre conhece bem: foi dele, com assistência de Carlos de Pena, o gol da vitória do Sport por 1 a 0 sobre o Novorizontino na Ilha do Retiro, em abril, pela 6ª rodada da Série B.</p>
<p>Formado na Chapecoense, Perotti também tem passagens pelo futebol do exterior, com clubes como Nacional, FC Tokyo e Radomiak Radom.</p>
<h2>Mercado aquecido</h2>
<p>Se confirmado, Perotti vai ser mais um nome no ataque para a estreia do clube na Série A. A notícia chega no mesmo dia em que o FURIA Novorizontino anunciou oficialmente o zagueiro Jefferson Maciel, ex-Avaí, com contrato até 2028.</p>
<p>O Portal O Novorizontino vai acompanhar e publicar a confirmação quando o clube anunciar. Todas as chegadas, saídas e negociações estão no <a href="/mercado">Placar do Mercado 2027</a>.</p>`;

const COMO_CHEGAR_JORJAO = `
<p class="m-credito">Serviço · guia para quem vem ver o FURIA Novorizontino no Jorjão</p>

<p>O Paulistão 2027 traz quatro jogos do FURIA Novorizontino em Novo Horizonte na primeira fase: <strong>Capivariano (13/01)</strong>, <strong>Red Bull Bragantino (17/01)</strong>, <strong>Portuguesa (31/01)</strong> e <strong>São Paulo (14/02)</strong>. Na coletiva da parceria com a FURIA, o clube garantiu que todos os jogos como mandante em 2027 serão no Jorjão. Este guia reúne o que você precisa saber para chegar à cidade e ao estádio, de carro, de ônibus ou de avião. Para mapa, distâncias e o que fazer na cidade, veja também <a href="/novo-horizonte">como chegar em Novo Horizonte (SP)</a>.</p>

<div class="m-stats">
  <div><b>~410 km</b><span>de São Paulo</span></div>
  <div><b>52 km</b><span>de Catanduva</span></div>
  <div><b>93 km</b><span>do aeroporto de Rio Preto</span></div>
</div>

<h2>Onde fica o Jorjão</h2>
<p>O Estádio Doutor Jorge Ismael de Biasi, o Jorjão, fica na <strong>Avenida Domingos Baraldo, na Vila Patti</strong>, em Novo Horizonte (SP). A página de estrutura do clube traz o número 2879, e o contato do clube usa o 2870. Segundo o clube, o estádio comporta 16 mil pessoas e foi inaugurado em 22 de março de 1987.</p>

<figure class="m-foto">
  <img src="/img/materias/jorjao-drone-foto.webp" alt="Vista aérea do estádio Jorge Ismael de Biasi, com o gramado e as arquibancadas em preto e amarelo" loading="lazy">
  <figcaption>O Jorjão visto de cima · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<h2>De carro, saindo de São Paulo</h2>
<p>São cerca de <strong>410 km</strong> pela rota que o guia de estradas EmSampa calcula: Rodovia dos Bandeirantes (SP-348), Washington Luís (SP-310) até Araraquara, depois SP-331 por Ibitinga e SP-304 por Borborema até Novo Horizonte. No caminho há <strong>sete praças de pedágio</strong>: Caieiras, Itupeva, Sumaré e Limeira, na Bandeirantes, e Rio Claro, Itirapina e Araraquara, na Washington Luís.</p>
<p>Outra opção é seguir pela SP-333, por Itápolis. O site Como Chegar calcula esse caminho em 419 km e 4h46 sem paradas. Quem sai de Campinas faz o mesmo trajeto a partir da Bandeirantes.</p>

<h2>Da região</h2>
<table class="m-tabela">
  <thead><tr><th>Saindo de</th><th>Distância</th><th>Caminho</th></tr></thead>
  <tbody>
    <tr><td>Catanduva</td><td>52 km, cerca de 50 min</td><td>SP-321 (Cezário José de Castilho)</td></tr>
    <tr><td>São José do Rio Preto</td><td>cerca de 87 km</td><td>Vicinal por Urupês, a mais rápida segundo o ge</td></tr>
    <tr><td>Ribeirão Preto</td><td>169 km</td><td>SP-322, SP-333 e SP-304, com três pedágios</td></tr>
  </tbody>
</table>
<p>Segundo levantamento do ge, a SP-321, vinda de Catanduva, é quase toda de pista simples, assim como a SP-304 no trecho por Sales. A vicinal por Urupês é o caminho mais rápido a partir de Rio Preto, mas tem muito caminhão e trechos difíceis para ultrapassar. Para quem volta de noite depois do jogo, vale programar a viagem com calma.</p>

<h2>De ônibus</h2>
<div class="m-painel">
  <h3>Rodoviária de Novo Horizonte</h3>
  <p>Rua José Alves do Valê, 90. A Piracicabana é a viação que aparece nos sites de passagem para a cidade, com linhas para a Rodoviária do Tietê (São Paulo), Campinas, Araraquara e São Carlos, entre outros destinos.</p>
</div>
<p>Na consulta feita pelo portal em 14 de dezembro no site Omio, a linha entre Novo Horizonte e a capital tinha <strong>três saídas diretas por dia</strong>, com a viagem mais rápida em cerca de 7h20 e passagens a partir de R$ 219. Horários e preços mudam, então confira na compra.</p>

<h2>De avião</h2>
<p>O aeroporto mais próximo é o de <strong>São José do Rio Preto</strong>, a 93 km do Jorjão, segundo o ge, que lembra que a oferta de voos diretos para lá é limitada. Do aeroporto, a viagem por estrada leva cerca de uma hora e meia. Quem chega por Campinas ou São Paulo encara o trajeto inteiro por terra.</p>

<h2>Na cidade e no estádio</h2>
<p>O Uber anunciou a chegada do aplicativo a Catanduva, Novo Horizonte e região em 2019. Nos jogos de 2023, o clube indicava o <strong>portão 3</strong> para a torcida da casa e o <strong>portão 4</strong> para a torcida visitante. Para o Paulistão 2027, o FURIA Novorizontino ainda não divulgou a operação de ingressos e portões; o portal publica assim que sair.</p>
<p>Horário e transmissão de cada jogo ficam na página da partida: <a href="/jogo/paulistao-2027-r2-capivariano">Capivariano</a>, <a href="/jogo/paulistao-2027-r3-red-bull-bragantino">Red Bull Bragantino</a>, <a href="/jogo/paulistao-2027-r6-portuguesa">Portuguesa</a> e <a href="/jogo/paulistao-2027-r8-sao-paulo">São Paulo</a>. Vai dormir na região? Leia <a href="/noticias/onde-se-hospedar-novo-horizonte-jogo-jorjao-catanduva-rio-preto">onde se hospedar para ver o Tigre no Jorjão</a>.</p>
`;

const ONDE_FICAR = `
<p class="m-credito">Serviço · guia para quem vem ver o FURIA Novorizontino no Jorjão</p>

<p>Quem vem de longe para ver o FURIA Novorizontino no Jorjão precisa planejar a hospedagem com antecedência. Novo Horizonte tem poucas vagas, e quem não acha lugar na cidade costuma ficar em Catanduva ou em São José do Rio Preto, como fazem os próprios times visitantes. Antes de reservar, veja <a href="/novo-horizonte">como chegar em Novo Horizonte (SP)</a>.</p>

<div class="m-stats">
  <div><b>4</b><span>hospedagens no cadastro da cidade</span></div>
  <div><b>52 km</b><span>até Catanduva</span></div>
  <div><b>87 km</b><span>até Rio Preto</span></div>
</div>

<h2>Em Novo Horizonte: poucas vagas</h2>
<p>Segundo levantamento do ge no cadastro da prefeitura, a cidade tem <strong>quatro opções de hospedagem</strong>: dois hotéis e duas pousadas. Três delas são pequenas. A maior, a Pousada Jardins, é usada pelo próprio clube para a concentração antes dos jogos em casa, e as reservas são feitas só por telefone ou pessoalmente, segundo o ge.</p>
<p>Na prática, quem quer dormir em Novo Horizonte no dia do jogo deve reservar o quanto antes e confirmar direto com o estabelecimento.</p>

<figure class="m-foto">
  <img src="/img/materias/jorjao-fachada-natal-foto.webp" alt="Fachada do estádio com o escudo do Grêmio Novorizontino e as letras do nome Jorge Ismael em destaque" loading="lazy">
  <figcaption>A fachada do Jorjão · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<h2>Catanduva: a 52 km</h2>
<p>É a alternativa mais usada pelos visitantes. Antes da final do Paulistão 2026 em Novo Horizonte, o Palmeiras ficou em Catanduva, lembra o ge. A viagem até o Jorjão leva cerca de 50 minutos pela SP-321.</p>
<div class="m-painel">
  <h3>ibis Catanduva</h3>
  <p>Avenida Comendador Antonio Stocco, 949, Catanduva. Segundo o site da rede Accor, tem estacionamento e café da manhã, com entrada a partir das 15h e saída até as 12h.</p>
</div>

<h2>São José do Rio Preto: a cerca de 87 km</h2>
<p>A maior cidade da região fica a cerca de 87 km pela estrada, segundo o site Como Chegar, ou quase 100 km, nas contas do ge, conforme o ponto de partida. Tem a maior oferta de hotéis e o aeroporto mais próximo, a 93 km do estádio. É onde ficam muitas delegações visitantes, segundo o ge. Em troca, a volta depois do jogo é mais longa.</p>

<h2>Dicas para a volta</h2>
<ol class="m-linha">
  <li><time>01</time><div><b>Confira o horário</b>A FPF ainda não definiu os horários do Paulistão 2027. Jogo à noite pede hospedagem perto ou motorista descansado.</div></li>
  <li><time>02</time><div><b>Estrada simples</b>A SP-321, entre Catanduva e Novo Horizonte, é quase toda de pista simples, segundo o ge.</div></li>
  <li><time>03</time><div><b>Aplicativo</b>O Uber anunciou a chegada a Catanduva, Novo Horizonte e região em 2019.</div></li>
</ol>

<p>Para rotas, ônibus e o endereço do estádio, leia <a href="/noticias/como-chegar-novo-horizonte-jorjao-carro-onibus-aviao">como chegar a Novo Horizonte e ao Jorjão</a>. Horário e transmissão de cada jogo ficam na <a href="/tabela">tabela do Tigre</a>.</p>
`;

const CARLOS_EDUARDO_OFICIAL = `<p>O FURIA Novorizontino anunciou na noite desta segunda-feira (14) a contratação do atacante Carlos Eduardo, de 30 anos, que estava no Mirassol. Ele chega livre no mercado, com pré-contrato assinado, para a temporada de 2027, a da estreia do clube na Série A. A duração do vínculo não foi divulgada.</p>
<p>É o segundo reforço anunciado no mesmo dia: horas antes, o clube havia oficializado o zagueiro Jefferson Maciel, ex-Avaí.</p>
<h2>Ficha do reforço</h2>
<ul>
<li><strong>Nome:</strong> Carlos Eduardo Ferreira de Souza</li>
<li><strong>Posição:</strong> atacante</li>
<li><strong>Nascimento:</strong> 10 de outubro de 1996, em Nerópolis (GO)</li>
<li><strong>Altura:</strong> 1,73 m</li>
<li><strong>Último clube:</strong> Mirassol</li>
</ul>
<h2>Trajetória</h2>
<p>Revelado nas categorias de base do Goiás, Carlos Eduardo ganhou projeção nacional no clube goiano e foi negociado com o Pyramids, do Egito. No fim de 2018, foi contratado pelo Palmeiras, numa das maiores transferências da história do clube à época, mas teve passagem discreta em 2019.</p>
<p>O melhor momento veio no Athletico-PR, onde conquistou o Campeonato Paranaense de 2020 e a Copa Sul-Americana de 2021. Depois, passou por Red Bull Bragantino, Estoril (Portugal), Alanyaspor (Turquia) e Vitória.</p>
<p>No Mirassol desde junho de 2025, fez 62 partidas, com 4 gols e 7 assistências, e fez parte do elenco nas duas primeiras temporadas do vizinho na Série A e na primeira Copa Libertadores do clube, em 2026. Agora, troca o Leão Caipira pelo Tigre do Vale.</p>
<p>Os números e a trajetória foram publicados pela Gazeta Esportiva e pelo ogol, a partir do anúncio do clube.</p>
<p>Todas as chegadas, saídas e negociações estão no <a href="/mercado">Placar do Mercado 2027</a>.</p>`;

const LEO_NALDI_RENOVA = `<p>Léo Naldi fica. O FURIA Novorizontino anunciou nesta segunda-feira (14) a renovação do volante até 2029. Ele estava emprestado pelo Vitória e, segundo a Gazeta Esportiva, a diretoria oficializou a compra em definitivo do jogador. Os valores não foram divulgados.</p>
<p>A permanência confirma o que o ge havia adiantado: o Tigre exerceria a cláusula de compra prevista no empréstimo. Agora, o volante de 25 anos tem contrato pelas próximas três temporadas.</p>
<h2>Peça do título</h2>
<p>Léo Naldi chegou ao Tigre no começo de 2026, emprestado pelo Vitória, e foi presença constante no meio-campo do time campeão da Série B. No Paulistão, foi dele um dos gols mais marcantes do ano: nas quartas de final, no Jorjão, cabeceou o cruzamento de Vinícius Paiva no último lance para virar sobre o Santos por 2 a 1 e colocar o Tigre na semifinal.</p>
<h2>Trajetória</h2>
<p>Natural de Pindamonhangaba (SP), Léo Naldi foi formado na Ponte Preta, onde fez 132 jogos e marcou 9 gols, segundo o Lance!. Em 2024 foi vendido ao Vitória e, depois, emprestado ao Atlético-GO e ao Criciúma antes de chegar a Novo Horizonte.</p>
<p>O anúncio veio no mesmo dia das chegadas do zagueiro Jefferson Maciel e do atacante Carlos Eduardo. Todas as movimentações estão no <a href="/mercado">Placar do Mercado 2027</a>.</p>`;

const PATROCINIO_MASTER_5_DE_20 = `<p>A pouco mais de um mês da estreia do Brasileirão de 2027, só 5 dos 20 clubes da Série A têm patrocinador máster confirmado para a camisa, e o FURIA Novorizontino é um deles. O levantamento foi publicado pelo MKT Esportivo, site especializado em marketing esportivo.</p>
<p>Ao lado do Tigre, que vai estampar a Trident, aparecem apenas Palmeiras (Pierre Finance), Vila Nova (BYD), Mirassol (Bebidas Poty) e Red Bull Bragantino (Red Bull). Os outros 15, entre eles Flamengo, Corinthians, São Paulo, Santos, Grêmio e Atlético-MG, seguem com o espaço principal do uniforme disponível ou com contratos cuja exposição está impedida, segundo o mesmo levantamento.</p>
<h2>O efeito da proibição das bets</h2>
<p>O cenário é consequência direta da proibição das apostas esportivas. A Medida Provisória 1.394/2026 vetou o patrocínio e a publicidade de casas de apostas nos clubes, e as marcas tiveram de deixar as camisas até 5 de outubro. Naquele momento, 14 dos 20 clubes da Série A tinham uma bet como patrocinadora máster, segundo levantamento da Sports Value citado pela Máquina do Esporte.</p>
<p>O próprio Tigre passou por isso: a Pagol.bet ocupou o espaço máster da camisa na Série B de 2025, na Copa do Brasil e no Paulistão de 2026. A virada veio com a parceria com a FURIA, que assumiu as áreas de marca, marketing e patrocínios do clube. Depois de anunciar a nova configuração, o clube atraiu a Trident, marca da Mondelez, como patrocinadora máster.</p>
<h2>Camisa vendida antes da estreia</h2>
<p>Na prática, o FURIA Novorizontino chega à primeira Série A da sua história com a principal propriedade comercial do uniforme já negociada, algo que a maioria dos clubes tradicionais ainda não conseguiu. Na reta final de 2026, alguns deles recorreram a contratos pontuais para não entrar em campo com o peito vazio.</p>
<p>O dado não diz quanto cada clube recebe, e o Tigre segue entre os menores orçamentos da elite. Mas mostra que o novo modelo comercial do clube saiu do papel antes da bola rolar.</p>
<p>Leia também: <a href="/noticias/trident-patrocinadora-master-furia-novorizontino-2027-mondelez">Trident é a patrocinadora máster do FURIA Novorizontino em 2027</a> e <a href="/noticias/furia-novorizontino-apresenta-camisas-2027-physicus-trident">as camisas de 2027</a>.</p>`;

const REAPRESENTACAO_TRES_OFICIAIS = `<p>O elenco do FURIA Novorizontino se reapresenta nesta quarta-feira (16) para começar a pré-temporada da primeira Série A da história do clube, e o grupo que volta das férias já tem quatro novidades oficiais. Na segunda-feira (14), o clube anunciou nas redes sociais a chegada do atacante Carlos Eduardo e do zagueiro Jefferson Maciel e a permanência do volante Léo Naldi, renovado até 2029. Na terça (15), segundo a Itatiaia, confirmou também o lateral-esquerdo Marcelo Hermes.</p>
<p>A data da reapresentação foi informada pelo ge e publicada também pelo NSC Total. Até a publicação desta matéria, o clube não tinha divulgado horário nem programação no site oficial, que não publica notícias desde 11 de dezembro.</p>
<h2>Os quatro nomes oficiais</h2>
<ul>
<li><strong>Carlos Eduardo (atacante, 30 anos):</strong> chega do Mirassol, com passagens por Goiás, Palmeiras e Athletico-PR, onde ganhou a Sul-Americana de 2021. A duração do contrato não foi divulgada. Na ficha publicada pelo clube, ele aparece com 1,73 m, natural de Nerópolis (GO). <a href="/noticias/carlos-eduardo-oficial-furia-novorizontino-atacante">Leia a matéria do anúncio</a>.</li>
<li><strong>Jefferson Maciel (zagueiro, 23 anos):</strong> ex-Avaí, 1,92 m, natural de Santa Luzia (PB), com contrato até 2028. Foi o primeiro reforço anunciado para 2027. <a href="/noticias/jefferson-maciel-oficial-furia-novorizontino-zagueiro">Leia a matéria do anúncio</a>.</li>
<li><strong>Marcelo Hermes (lateral-esquerdo, 31 anos):</strong> revelado pelo Grêmio, passou por Benfica e Cruzeiro e fez cinco temporadas no Criciúma, com empréstimo ao Juventude em 2025. A contratação foi confirmada pelo clube na terça (15), segundo a Itatiaia. A duração do contrato não foi divulgada. <a href="/noticias/marcelo-hermes-furia-novorizontino-2027">Veja quem é o lateral</a>.</li>
<li><strong>Léo Naldi (volante, 25 anos):</strong> estava emprestado pelo Vitória e renovou até 2029. Segundo a Gazeta Esportiva, o clube oficializou a compra em definitivo. Foi dele o gol que tirou o Santos nas quartas do Paulistão. <a href="/noticias/leo-naldi-compra-definitiva-renova-ate-2029-novorizontino">Leia a matéria da renovação</a>.</li>
</ul>
<p>Com os quatro, o grupo para 2027 soma, pelos contratos informados até aqui, os goleiros Jordi e César, os laterais Madson, Sander e Marcelo Hermes, os zagueiros Patrick, Eduardo Brock e Jefferson Maciel, os volantes Luís Oyama, Juninho e Léo Naldi, os meias Diego Galo e Tavinho e o atacante Carlos Eduardo. O técnico Enderson Moreira e o executivo Edgard Montemor também renovaram.</p>
<h2>Quem ainda pode chegar</h2>
<p>A diretoria projeta pelo menos dez reforços, como contou ao Portal o assessor executivo Marcio Flores. Fora os anunciados, nenhum outro nome foi oficializado. Segundo a imprensa:</p>
<ul>
<li><strong>Hereda</strong> (lateral-direito, CRB): contratação encaminhada, segundo o ge. <a href="/noticias/hereda-acerta-com-furia-novorizontino-2027">Saiba mais</a>.</li>
<li><strong>Perotti</strong> (centroavante, ex-Sport): acertou com o Tigre, segundo o jornalista Lucas Rossafa. <a href="/noticias/perotti-acerta-furia-novorizontino-atacante-sport">Saiba mais</a>.</li>
<li><strong>Yago Felipe</strong> (meia, ex-Chapecoense): apontado pelo ogol entre os primeiros reforços. <a href="/noticias/yago-felipe-furia-novorizontino-2027">Saiba mais</a>.</li>
</ul>
<p>Em negociação estão o atacante Vinícius, do Náutico, com interesse confirmado pelo presidente da SAF, e David Braga, do Remo. Segundo O Liberal, David Braga deve se reapresentar ao clube paraense na quinta-feira (17).</p>
<p>Quem não deve estar no CT é o atacante Robson, artilheiro do time em 2026, com 25 gols em 49 jogos. Segundo a Placar, que cita informação do jornalista Lucas Rossafa, ele recusou a proposta de renovação e não fica para 2027. Até a publicação desta matéria, o clube não tinha se pronunciado.</p>
<h2>O calendário até a estreia</h2>
<ul>
<li><strong>16/12:</strong> reapresentação e início da pré-temporada.</li>
<li><strong>2/1:</strong> começa a Copinha, com a base no grupo 11, em Jaú.</li>
<li><strong>10/1:</strong> Corinthians x FURIA Novorizontino, na estreia do Paulistão.</li>
<li><strong>13/1:</strong> FURIA Novorizontino x Capivariano, no Jorjão.</li>
</ul>
<p>São 25 dias de trabalho até a estreia. Quem tem contrato terminando em dezembro e o que observar no primeiro dia estão no <a href="/noticias/guia-reapresentacao-furia-novorizontino-16-dezembro-quem-volta-quem-chega">guia da reapresentação</a>. Todas as chegadas e saídas estão no <a href="/mercado">Placar do Mercado 2027</a>, e o time da estreia você já monta no <a href="/tigre-fc">Tigre FC</a>.</p>`;

const AMPLIADA_REFORCOS_OFICIAIS = `<p>O FURIA Novorizontino fechou a primeira leva de contratações para a estreia na Série A. Em dois dias, entre segunda (14) e terça-feira (15), o clube anunciou quatro reforços: o zagueiro Jefferson Maciel, o atacante Carlos Eduardo, o zagueiro Lucas Ribeiro e o lateral-esquerdo Marcelo Hermes. O elenco se reapresenta nesta quarta-feira (16) para começar a pré-temporada.</p>
<h2>Quem chega</h2>
<ul>
<li><strong>Jefferson Maciel (zagueiro, 23 anos):</strong> ex-Avaí, com contrato até 2028. Natural de Santa Luzia (PB) e com 1,92 m, foi formado no Ceará, passou pelo Botafogo e jogou na Europa, com 14 jogos pelo Portimonense, de Portugal, e 16 pelo FK Kapaz, do Azerbaijão. Em 2026, disputou a Série B e a Copa Sul-Sudeste pelo Avaí. Foi o primeiro reforço anunciado. <a href="/noticias/jefferson-maciel-oficial-furia-novorizontino-zagueiro">Leia a matéria do anúncio</a>.</li>
<li><strong>Carlos Eduardo (atacante, 30 anos):</strong> ex-Mirassol, onde fez 62 jogos, com 4 gols e 7 assistências, e disputou duas temporadas de Série A e a Libertadores. Campeão da Copa Sul-Americana de 2021 pelo Athletico, chega livre, com pré-contrato. É, por enquanto, o único atacante oficializado. <a href="/noticias/carlos-eduardo-oficial-furia-novorizontino-atacante">Leia a matéria do anúncio</a>.</li>
<li><strong>Lucas Ribeiro (zagueiro, 27 anos):</strong> ex-Goiás, onde jogou três temporadas e fez 43 jogos em 2026, ano em que foi campeão goiano. Revelado pelo Vitória, teve passagens por Hoffenheim, da Alemanha, Internacional e Ceará, onde ganhou o Cearense de 2024, segundo a Itatiaia.</li>
<li><strong>Marcelo Hermes (lateral-esquerdo, 31 anos):</strong> ex-Criciúma, onde passou cinco temporadas, ganhou títulos catarinenses e fez 51 jogos em 2026, 49 como titular. Canhoto, nascido em Sarandi (RS), foi revelado pelo Grêmio, jogou no Benfica e no Cruzeiro, campeão da Copa do Brasil de 2018, e disputou a Série A de 2025 emprestado ao Juventude. A duração do contrato não foi divulgada. <a href="/noticias/marcelo-hermes-furia-novorizontino-2027">Leia mais sobre ele</a>.</li>
</ul>
<h2>Quem fica</h2>
<p>Além das chegadas, o clube segurou peças do elenco do título da Série B. O volante Léo Naldi, que pertencia ao Vitória, foi comprado e renovou até 2029. O atacante Ronald Barcellos também renovou, e o lateral Sander, de 36 anos, assinou até o fim de 2027. O técnico Enderson Moreira e o executivo Edgard Montemor também seguem.</p>
<h2>Como fica o grupo</h2>
<p>Pelos contratos informados até aqui, o grupo para 2027 tem os goleiros Jordi e César, os laterais Madson, Sander e Marcelo Hermes, os zagueiros Patrick, Eduardo Brock, Jefferson Maciel e Lucas Ribeiro, os volantes Luís Oyama, Juninho e Léo Naldi, os meias Diego Galo e Tavinho e os atacantes Carlos Eduardo e Ronald Barcellos. A situação de outros jogadores do elenco campeão que tinham contrato até o fim de 2026 ainda não foi anunciada pelo clube.</p>
<p>O tamanho da reformulação ajuda a entender a pressa. Segundo a NSC Total, cerca de 60% dos contratos do elenco de 2026 estavam perto do fim, e a diretoria confirmou dez saídas, segundo a Placar.</p>
<h2>O que muda no time</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>A defesa foi a primeira prioridade: dois zagueiros com perfis diferentes, um jovem de 1,92 m e um mais rodado, campeão estadual no ano passado. Marcelo Hermes traz experiência de Série A, pelo Juventude em 2025, para uma posição que pede reposição. São contratações que dão segurança, mais do que impacto imediato.</p>
<p>O ataque é onde o elenco mais perdeu. Segundo a Placar, seis atacantes deixaram o clube, entre eles Vinícius Paiva, Carlão e Nicolas Careca. Por enquanto, só Carlos Eduardo chegou para o setor.</p>
<h2>O que ainda pode chegar</h2>
<p>O trabalho não terminou. A diretoria projeta pelo menos dez reforços para 2027, como contou ao Portal O Novorizontino o assessor executivo Marcio Flores. <a href="/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027">Leia a entrevista</a>. Fora os quatro anunciados, nenhum outro nome foi oficializado até a manhã desta quarta-feira (16). Segundo a imprensa:</p>
<ul>
<li><strong>Perotti (centroavante, ex-Sport):</strong> acerto noticiado pelo jornalista Lucas Rossaffa; segundo o Boa Informação, as conversas seguem, com otimismo da diretoria.</li>
<li><strong>Hereda (lateral-direito, CRB):</strong> contratação encaminhada, segundo o ge. <a href="/noticias/hereda-acerta-com-furia-novorizontino-2027">Saiba mais</a>.</li>
<li><strong>Yago Felipe (meia, ex-Chapecoense):</strong> apontado pelo ogol entre os primeiros reforços. <a href="/noticias/yago-felipe-furia-novorizontino-2027">Saiba mais</a>.</li>
<li><strong>Moisés (ponta, Santos):</strong> sondado pelo Tigre e por outros três clubes da Série A, segundo o ge.</li>
<li><strong>Vinícius (atacante, Náutico):</strong> interesse confirmado pelo presidente da SAF, segundo o Lance!.</li>
</ul>
<p>Acompanhe todas as movimentações no <a href="/mercado">Placar do Mercado 2027</a>. A estreia oficial é em 10 de janeiro, contra o Corinthians, na Neo Química Arena, pelo Paulistão.</p>`;

const AMPLIADA_PATROCINIO_MASTER = `<p>A pouco mais de um mês da estreia do Brasileirão de 2027, marcada para 27 de janeiro, só 5 dos 20 clubes da Série A têm patrocinador máster confirmado para a camisa. O FURIA Novorizontino é um deles. O levantamento foi publicado pelo MKT Esportivo e detalhado pela Máquina do Esporte no domingo (14).</p>
<p>Além do Tigre, com a Trident, estão na lista o Palmeiras (Pierre Finance), o Mirassol (Bebidas Poty), o RB Bragantino (Red Bull) e o Vila Nova, que tem a BYD no peito por meio de uma concessionária local. Os outros 15 clubes da elite ainda não têm marca no espaço principal do uniforme: Athletico, Atlético-MG, Bahia, Corinthians, Coritiba, Cruzeiro, Flamengo, Fluminense, Fortaleza, Grêmio, Juventude, Santos, São Paulo, Vasco e Vitória.</p>
<h2>Por que o peito ficou vazio</h2>
<p>O motivo principal é a saída das casas de apostas, que eram as maiores patrocinadoras do futebol brasileiro. A Medida Provisória 1.394/2026, em vigor desde 25 de setembro, proibiu a exposição das bets nas camisas. Segundo a Máquina do Esporte, o Flamengo teve o contrato com a Betano suspenso em outubro, e o Vasco tem vínculo com a Sportingbet até o fim de 2027, mas não pode exibir a marca.</p>
<p>A própria Máquina do Esporte lembra que a medida vale até 4 de março. Se não for votada pelo Congresso até lá, perde a validade, e as apostas podem voltar às camisas. Por isso, parte dos clubes prefere esperar antes de fechar um novo máster.</p>
<h2>Quanto valia o espaço</h2>
<p>Para ter uma ideia do tamanho do buraco: o acordo do Palmeiras com a Sportingbet em 2026 era de R$ 100 milhões por temporada, segundo a Máquina do Esporte. O valor do contrato com a Pierre Finance não foi divulgado, mas o site diz que é próximo. Em outra frente, o Banrisul paga R$ 60 milhões por três anos para estampar as costas das camisas de Grêmio e Internacional.</p>
<h2>A Trident no peito do Tigre</h2>
<p>A Trident apareceu no centro da camisa de 2027 na sexta-feira (11), no lançamento do uniforme. No Brasil, a marca pertence à Mondelēz, dona de Lacta, Oreo e Bis. A empresa já era parceira da FURIA, que tem o Bis nas camisas de todas as suas equipes, e o acordo com o Novorizontino veio dentro desse ecossistema. Pela parceria anunciada em 26 de novembro, a FURIA cuida de marca, marketing, patrocínios e desenvolvimento comercial do clube. Os valores do contrato com a Trident não foram divulgados. <a href="/noticias/trident-patrocinadora-master-furia-novorizontino-2027-mondelez">Leia a história da marca</a>.</p>
<h2>O que isso significa para o Tigre</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>Um clube estreante na Série A chegar à temporada com o peito vendido, enquanto Flamengo, Corinthians e São Paulo seguem procurando marca, é um feito comercial. A parceria com a FURIA mostrou serviço em menos de três semanas, e o Tigre ganha um argumento de credibilidade para negociar os outros espaços da camisa e as placas do Jorjão.</p>
<p>Há também o efeito de vitrine. Em um campeonato com 15 camisas sem marca no peito, a da Trident vai aparecer em todos os jogos do Tigre, contra os grandes, na TV e nas redes. Para a Mondelēz, é uma exposição rara em um momento de pouca concorrência.</p>
<h2>Os limites da vantagem</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>É preciso olhar com cuidado. O valor não foi revelado, e um patrocínio máster de clube estreante tende a ser bem menor que os contratos dos grandes. A vantagem também pode ser passageira: se a medida provisória cair em março, as bets podem voltar ao mercado com cheques que um clube do interior dificilmente acompanha, e os grandes voltam a ter marca no peito.</p>
<p>O teste real vem depois: transformar a visibilidade da Série A em mais patrocinadores, mais sócios e mais receita fixa.</p>`;

const AMPLIADA_MOISES = `<p>O FURIA Novorizontino é um dos quatro clubes da Série A de 2027 que procuraram o Santos para saber a situação do atacante Moisés, de 30 anos. A informação foi publicada pelo ge no domingo (13) e repercutida por outros veículos. Além do Tigre, Vitória, Fortaleza e Juventude também fizeram consultas.</p>
<p>Por enquanto, é sondagem. Segundo as reportagens, os clubes pediram informações, mas não há proposta formal nem acordo. O Novorizontino não se manifestou. Do lado santista, a diretoria já iniciou conversas depois de ser procurada e considera provável uma negociação nesta janela, por causa do pouco uso recente do jogador, segundo o Jornal Cruzeiro.</p>
<h2>Quem é Moisés</h2>
<p>Ponta de origem, Moisés tem contrato com o Santos até 31 de dezembro de 2028, mas perdeu espaço no segundo semestre e está fora dos planos do clube paulista. Em 2026, foram 21 jogos, três gols e uma assistência, segundo os números do ge. A última partida foi no começo de setembro, no empate sem gols com o Palmeiras pela Copa do Brasil.</p>
<p>Catarinense de Morro da Fumaça, ele fez carreira em clubes como Hercílio Luz, Brusque, Ponte Preta e Fortaleza, onde ganhou a Copa do Nordeste e o Campeonato Cearense. Também passou pelo Cruz Azul, do México, e chegou ao Santos em fevereiro de 2026.</p>
<h2>Ele já enfrentou o Tigre</h2>
<p>O torcedor aurinegro já viu Moisés em campo. Ele entrou no segundo tempo do jogo das quartas de final do Paulistão de 2026 em que o Novorizontino venceu o Santos por 2 a 1, com o gol de Léo Naldi no último lance, a caminho da final do estadual.</p>
<h2>Por que o nome faz sentido</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>A sondagem conversa com uma carência clara. O ataque foi o setor que mais perdeu jogadores do elenco campeão: segundo a Placar, seis atacantes saíram, entre eles Vinícius Paiva, Carlão e Nicolas Careca. Moisés é um jogador de lado de campo, com rodagem em clubes grandes e títulos no Nordeste.</p>
<p>O momento também ajuda. Um jogador que não entra em campo desde setembro e está fora dos planos do Santos tende a aceitar um projeto em que será protagonista. Para o Tigre, a vitrine da estreia na Série A e a parceria com a FURIA são argumentos que o clube não tinha há um ano.</p>
<h2>O que pode atrapalhar</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>O contrato até 2028 é o primeiro obstáculo. O Santos não precisa liberar o jogador de graça, e a solução pode passar por empréstimo ou por uma divisão de salário, detalhes que ainda não foram noticiados. O segundo é a concorrência: Vitória, Fortaleza e Juventude disputam a mesma Série A e podem oferecer mais.</p>
<p>Há ainda a fase. Três gols em 21 jogos e quatro meses sem atuar pesam para um atleta de 30 anos. Quem aposta em Moisés aposta na retomada, não no momento atual.</p>
<h2>Outros nomes no radar</h2>
<p>O ataque é o setor em que o Tigre mais procura reforços. Vinícius, do Náutico, teve o interesse confirmado pelo presidente da SAF do clube pernambucano, segundo o Lance!. O centroavante Perotti, ex-Sport, tem acerto noticiado pelo jornalista Lucas Rossaffa, ainda sem anúncio oficial. Por enquanto, o único atacante oficializado é Carlos Eduardo, ex-Mirassol.</p>
<p>Veja quem fica, quem chega e quem sai no <a href="/noticias/raio-x-mercado-furia-novorizontino-2027-reforcos-especulacoes-saidas">raio-x do mercado</a> e no <a href="/mercado">Placar do Mercado</a>. E crave o seu palpite no <a href="/tigre-fc/vem-ou-nao-vem">Vem ou Não Vem</a> do Tigre FC.</p>`;

const AMPLIADA_PEROTTI = `<p>A contratação do centroavante Perotti, de 29 anos, pelo FURIA Novorizontino avança, mas ainda não foi oficializada. Na segunda-feira (14), o jornalista Lucas Rossaffa publicou, pelo site MeuSport, que o Tigre já tinha acertado com o atacante. Na terça (15), o site Boa Informação tratou o assunto com mais cautela: segundo a publicação, o clube mantém as conversas e a diretoria vê com otimismo a finalização do negócio.</p>
<p>Nenhum dos dois veículos informou valores ou duração de contrato. Até a manhã desta quarta-feira (16), não havia anúncio oficial.</p>
<h2>Livre no mercado</h2>
<p>Se o negócio for concluído, Perotti vai chegar sem custo de transferência. Ele defendia o Sport por empréstimo da Chapecoense e encerrou o vínculo com o clube catarinense no fim de novembro, segundo o MeuSport e o Diário do Iguaçu. Na Chape, onde foi revelado, deixou a marca de 49 gols em 182 jogos, o que o coloca entre os maiores artilheiros do clube, segundo o jornal catarinense.</p>
<p>No Recife, não houve renovação. Ele se despediu do Sport no sábado (12), segundo o Boa Informação. O nome dele também era especulado no Fortaleza para 2027.</p>
<h2>Os números no Sport</h2>
<p>Os números da temporada variam conforme a fonte. Segundo o MeuSport, foram 50 partidas e 18 gols, 15 deles na Série B. O Boa Informação contabiliza 17 gols em 42 jogos e diz que os 15 gols na Série B, em 37 partidas, deram a ele a artilharia da competição, empatado com Chrystian Barletta. As duas contas concordam no essencial: foi um dos atacantes mais eficientes da Série B.</p>
<p>Um desses gols o torcedor do Tigre conhece bem. Foi dele, com assistência de Carlos de Pena, o gol da vitória do Sport por 1 a 0 sobre o Novorizontino na Ilha do Retiro, em abril, pela 6ª rodada da Série B.</p>
<p>Formado na Chapecoense, Perotti também jogou no exterior, por Nacional (Portugal), FC Tokyo (Japão) e Radomiak Radom (Polônia).</p>
<h2>Por que ele faz sentido</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>O ataque foi o setor mais mexido na reformulação. Seis atacantes deixaram o elenco campeão, segundo a Placar, entre eles Carlão, que era o reserva imediato de Robson. Um centroavante que acabou de terminar a Série B entre os artilheiros preenche exatamente esse buraco, e chega sem custo de transferência, algo valioso para um dos menores orçamentos da elite.</p>
<p>Há também o perfil. Até aqui, o único atacante oficializado é Carlos Eduardo, ex-Mirassol, que no vizinho deu mais assistências do que fez gols. Perotti é um jogador de área. Os dois podem se completar, e a concorrência com Robson tende a deixar o setor mais forte do que no fim de 2026.</p>
<h2>O que pesa contra</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>A dúvida é o salto de nível. Fazer gols na Série B não garante o mesmo rendimento na Série A, onde as defesas são mais organizadas e o Tigre deve ter menos a bola. Aos 29 anos, Perotti chega no auge físico, mas vai precisar provar contra adversários mais fortes o que mostrou na segunda divisão.</p>
<p>E há a disputa no mercado. Se o Fortaleza, também na Série A, entrar de verdade na briga, o Tigre pode ter de melhorar a proposta. Enquanto o clube não anunciar, o acerto segue sendo informação de bastidor.</p>
<h2>O que vem agora</h2>
<p>O elenco se reapresenta nesta quarta-feira (16). Se Perotti for anunciado nos próximos dias, ainda terá quase quatro semanas de pré-temporada antes da estreia no Paulistão, em 10 de janeiro, contra o Corinthians.</p>
<p>O Portal O Novorizontino vai publicar a confirmação quando o clube anunciar. Todas as chegadas, saídas e negociações estão no <a href="/mercado">Placar do Mercado 2027</a>.</p>`;

const AMPLIADA_LEO_NALDI = `<p>Léo Naldi fica. O FURIA Novorizontino anunciou na segunda-feira (14) a renovação do volante até 2029, com a arte "Renovado até 2029" nas redes oficiais do clube. Ele estava emprestado pelo Vitória e, segundo a Gazeta Esportiva, a diretoria oficializou a compra em definitivo. O Vitória também confirmou a venda, segundo o Boa Informação. Os valores não foram divulgados.</p>
<p>A permanência confirma o que o ge havia adiantado: o Tigre exerceria a cláusula de compra prevista no empréstimo. Agora, o volante de 25 anos tem contrato pelas próximas três temporadas.</p>
<h2>Peça do título</h2>
<p>Léo Naldi chegou ao Tigre no começo de 2026, emprestado pelo Vitória, e foi presença constante no meio-campo do time campeão da Série B. Foram 42 jogos na campanha, com 2 gols e 2 assistências, segundo o Boa Informação. Antes do título nacional, ele também esteve no vice-campeonato paulista.</p>
<p>No Paulistão, foi dele um dos gols mais marcantes do ano. Nas quartas de final, no Jorjão, cabeceou o cruzamento de Vinícius Paiva no último lance para virar sobre o Santos por 2 a 1 e colocar o Tigre na semifinal.</p>
<h2>Trajetória</h2>
<p>Natural de Pindamonhangaba (SP), Léo Naldi foi formado na Ponte Preta, onde fez 132 jogos e marcou 9 gols, segundo o Lance!. Em 2024 foi vendido ao Vitória, que pagou R$ 3 milhões, segundo o Boa Informação. Depois, foi emprestado ao Atlético-GO e ao Criciúma antes de chegar a Novo Horizonte.</p>
<h2>O que a compra significa</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>A renovação vale mais pelo recado do que pelo nome. O elenco campeão está sendo desmontado em boa parte: a diretoria confirmou dez saídas, segundo a Placar, e cerca de 60% dos jogadores de 2026 tinham contrato perto do fim. No meio dessa reformulação, segurar um titular do acesso dá ao técnico Enderson Moreira uma base que já conhece o trabalho e o vestiário.</p>
<p>A forma do negócio também chama atenção. O elenco do acesso tinha vários emprestados, e três desses empréstimos terminaram sem renovação, segundo a Placar. Exercer uma opção de compra e assinar até 2029 mostra que o clube passou a pensar em patrimônio: aos 25 anos, Léo Naldi pode crescer na Série A e, no futuro, render uma venda. É o tipo de movimento que combina com o discurso de profissionalização da parceria com a FURIA, embora os valores não tenham sido revelados.</p>
<h2>O desafio na elite</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>Há quem vá cobrar mais presença ofensiva: dois gols e duas assistências em 42 jogos são números modestos, mesmo para um volante. Mas a função dele é outra. Na Série A, o Tigre vai passar muito tempo sem a bola contra adversários mais fortes, e um meio-campista que já conhece o sistema e a cobrança do título tende a ser ainda mais importante do que foi na Série B.</p>
<p>A pergunta é se ele vai manter a vaga com a chegada de reforços. Até aqui, os quatro contratados oficiais são dois zagueiros, um lateral e um atacante: nenhum volante. Por enquanto, a concorrência no setor vem de quem já estava no elenco.</p>
<h2>O que vem agora</h2>
<p>Léo Naldi se reapresenta com o grupo nesta quarta-feira (16), em Novo Horizonte. A estreia no Paulistão será em 10 de janeiro, contra o Corinthians, fora de casa.</p>
<p>O anúncio veio no mesmo dia das chegadas do zagueiro Jefferson Maciel e do atacante Carlos Eduardo. Todas as movimentações estão no <a href="/mercado">Placar do Mercado 2027</a>.</p>`;

const AMPLIADA_CARLOS_EDUARDO = `<p>O FURIA Novorizontino anunciou na noite de segunda-feira (14) a contratação do atacante Carlos Eduardo, de 30 anos, que estava no Mirassol. Ele chega livre no mercado, com pré-contrato assinado, para a temporada de 2027, a da primeira Série A da história do clube. A duração do vínculo não foi divulgada.</p>
<p>Foi o segundo reforço anunciado no mesmo dia. Horas antes, o clube havia oficializado o zagueiro Jefferson Maciel, ex-Avaí, com contrato até 2028. Na terça-feira (15), segundo a Itatiaia, vieram mais dois: o zagueiro Lucas Ribeiro, ex-Goiás, e o lateral-esquerdo Marcelo Hermes, ex-Criciúma. Carlos Eduardo é, até aqui, o único atacante entre os reforços oficiais.</p>
<h2>Ficha do reforço</h2>
<ul>
<li><strong>Nome:</strong> Carlos Eduardo Ferreira de Souza</li>
<li><strong>Posição:</strong> atacante</li>
<li><strong>Nascimento:</strong> 10 de outubro de 1996, em Nerópolis (GO)</li>
<li><strong>Altura:</strong> 1,73 m</li>
<li><strong>Último clube:</strong> Mirassol</li>
</ul>
<h2>Uma carreira de altos e baixos</h2>
<p>Revelado nas categorias de base do Goiás, Carlos Eduardo ganhou projeção nacional no clube goiano e foi negociado com o Pyramids, do Egito. No fim de 2018, foi contratado pelo Palmeiras, numa das maiores transferências da história do clube à época, mas teve passagem discreta em 2019.</p>
<p>O melhor momento veio no Athletico-PR, onde conquistou o Campeonato Paranaense de 2020 e a Copa Sul-Americana de 2021. Depois, passou por Red Bull Bragantino, Estoril (Portugal), Alanyaspor (Turquia) e Vitória.</p>
<p>No Mirassol desde junho de 2025, fez 62 partidas, com 4 gols e 7 assistências. Fez parte do elenco nas duas primeiras temporadas do vizinho na Série A e na primeira Copa Libertadores do clube, em 2026. Os números e a trajetória foram publicados pela Gazeta Esportiva e pelo ogol, a partir do anúncio do clube.</p>
<h2>Por que ele interessa ao Tigre</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>O primeiro ponto é a experiência recente na elite. O elenco campeão da Série B tem pouca rodagem de Série A, e Carlos Eduardo acabou de viver exatamente o caminho que o Tigre começa agora: o de um clube do interior paulista que sobe e precisa se firmar entre os grandes. Ele conhece o ritmo do Brasileirão, os estádios e a pressão de jogar contra elencos muito mais caros.</p>
<p>O segundo é o custo. Ele chega livre, sem taxa de transferência. Para um clube que segue entre os menores orçamentos da Série A, trazer um jogador com título continental no currículo sem pagar pelo passe é o tipo de negócio que a diretoria precisa fazer várias vezes nesta janela.</p>
<p>O terceiro é o perfil de quem também serve os companheiros: no Mirassol, foram mais assistências (7) do que gols (4). Num ataque que perdeu seis jogadores na reformulação, entre eles Vinícius Paiva, Carlão e Nicolas Careca, segundo a Placar, ter alguém que cria jogadas para os outros pode valer tanto quanto um goleador.</p>
<h2>O que ainda precisa provar</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>Há o outro lado. Quatro gols em 62 jogos é pouco para quem chega como reforço de ataque, e a passagem pelo Palmeiras mostrou que ele oscila quando a expectativa é alta. Aos 30 anos, Carlos Eduardo precisa de sequência para voltar ao nível do Athletico, e o Tigre precisa que esse nível apareça logo, porque o Paulistão começa em 10 de janeiro contra o Corinthians, fora de casa.</p>
<p>Outra questão é a disputa interna. O Tigre ainda procura nomes para o ataque: o centroavante Perotti, ex-Sport, tem acerto noticiado pelo jornalista Lucas Rossaffa, e Moisés, do Santos, foi sondado, segundo o ge. Se essas negociações avançarem, Carlos Eduardo vai disputar posição com gente de perfil diferente, o que pode ser bom para o elenco e exigente para ele.</p>
<h2>O que a torcida pode esperar</h2>
<p>O elenco se reapresenta nesta quarta-feira (16) em Novo Horizonte, e Carlos Eduardo deve estar entre os rostos novos da pré-temporada. São 25 dias até a estreia no Paulistão. O primeiro jogo em casa será em 13 de janeiro, contra o Capivariano, no Jorjão.</p>
<p>Todas as chegadas, saídas e negociações estão no <a href="/mercado">Placar do Mercado 2027</a>.</p>`;


const EXCLUSIVO_JOGADOR_DE_NOME = `<p>O FURIA Novorizontino segue montando o elenco para a primeira Série A da sua história, e a torcida já sabe que um “jogador de nome” está nos planos. O que ainda não se sabia é a condição para que ele venha. O Novorizontino apurou com uma fonte da diretoria que esse reforço só vai ser contratado se se encaixar muito bem na parceria entre o Grêmio Novorizontino e a FURIA.</p>
<blockquote class="m-citacao">Estamos trabalhando. Referente ao jogador de nome, só se encaixar muito bem na parceria Grêmio x FURIA. Caso contrário, não iremos trazer.</blockquote>
<p>A frase foi dita ao portal nesta quarta-feira (16). É curta, mas diz muito sobre o momento do clube. O nome de peso não vai chegar só pelo currículo ou pelo impacto do anúncio: ele precisa caber no projeto que o Tigre e a FURIA começaram a construir para 2027. Se não couber, a diretoria prefere não fazer a contratação. A fonte não detalhou quantos atletas já têm acordo encaminhado nem quem seria esse jogador.</p>
<h2>O que é a parceria Grêmio x FURIA</h2>
<p>Para entender o critério, é preciso entender a parceria. Ela foi oficializada em 30 de novembro, em evento na sede da Federação Paulista de Futebol, e deu ao clube o nome de FURIA Novorizontino. Pelo acordo, a FURIA lidera marca, marketing, patrocínios, comunicação, produção de conteúdo e desenvolvimento comercial. A gestão esportiva continua com a estrutura do Novorizontino, e os jogos seguem no Estádio Jorge Ismael de Biasi, em Novo Horizonte.</p>
<p>A ambição foi dita com todas as letras no lançamento. Sandro Cabrera, conselheiro da FURIA Novorizontino SAF, falou em levar a marca “não só para o Brasil, mas para o mundo”. Em entrevista à ESPN, André Akkari, CEO da holding dona da FURIA, foi além: “Vamos ter que enfrentar esses impérios que estão sendo construídos”, disse, em referência a Flamengo e Palmeiras. Para isso, segundo ele, o clube precisa “de audiência, de grandes marcas, de projeto, de conteúdo”.</p>
<p>A ESPN também revelou que o contrato tem uma cláusula que dá à FURIA a opção de comprar a SAF no futuro. Akkari, porém, disse que essa não é a ideia inicial: “Nossa intenção é construir uma sociedade e ficar pro resto da vida juntos”. Os detalhes do acordo estão em <a href="/noticias/novorizontino-anuncia-parceria-furia-novo-nome-2027">nossa matéria sobre a parceria</a>.</p>
<h2>O que significa “encaixar no projeto”</h2>
<p>Na leitura do O Novorizontino, a frase da fonte aponta para dois filtros ao mesmo tempo.</p>
<div class="m-duo">
<div class="m-painel"><h3>Filtro de campo</h3><p>A comissão técnica de Enderson Moreira, campeão da Série B e mantido para 2027, segue no comando, e qualquer reforço precisa resolver uma carência real do time. Um nome famoso que não se encaixa no jeito de jogar do Tigre pesa na folha e pouco ajuda dentro das quatro linhas.</p></div>
<div class="m-painel"><h3>Filtro de marca</h3><p>Com a FURIA cuidando de conteúdo, audiência e patrocínios, um jogador de peso também vale pelo que gera fora de campo: visibilidade, engajamento nas redes e interesse de novos parceiros. É o tipo de ativo que Akkari citou ao falar dos “impérios” de Flamengo e Palmeiras.</p></div>
</div>
<p>Há ainda um terceiro elemento, que é a história recente do clube. O Novorizontino chegou à elite com planejamento e organização, como o presidente Genilson Rocha Santos fez questão de lembrar após o acesso: “foi um acesso que veio premiar o futebol, o planejamento, a organização, o trabalho”. A cautela da fonte combina com esse perfil. A diretoria não parece disposta a fazer uma contratação só para dar manchete.</p>
<h2>Quem já chegou</h2>
<p>Enquanto avalia o reforço de impacto, o clube já oficializou quatro contratações para 2027:</p>
<ul>
<li><strong>Jefferson Maciel:</strong> zagueiro de 23 anos, ex-Avaí, com contrato definitivo até o fim de 2028. Tem passagens por Botafogo, Portimonense, de Portugal, e Kapaz, do Azerbaijão.</li>
<li><strong>Carlos Eduardo:</strong> atacante de 30 anos, ex-Mirassol. Revelado pelo Goiás, jogou no Palmeiras em 2019 e 2020 e também por Athletico-PR, Red Bull Bragantino, Estoril e Vitória.</li>
<li><strong>Lucas Ribeiro:</strong> zagueiro de 27 anos, ex-Goiás. Passou por Vitória, Hoffenheim, da Alemanha, Internacional e Ceará, e defendeu a Seleção Brasileira sub-20.</li>
<li><strong>Marcelo Hermes:</strong> lateral-esquerdo de 31 anos, ex-Criciúma, onde ficou cinco temporadas, com passagens por Grêmio e Cruzeiro.</li>
</ul>
<p>O clube também segurou peças importantes. O técnico Enderson Moreira segue no comando, e o volante Léo Naldi, campeão da Série B, renovou contrato até 2029, como o clube anunciou nas redes sociais.</p>
<p>O desenho das contratações até aqui mostra uma linha clara: jogadores com rodagem na Série A ou no exterior, como Lucas Ribeiro, Marcelo Hermes e Carlos Eduardo, ao lado de um zagueiro jovem, Jefferson Maciel, com espaço para crescer. É um elenco que se reforça em experiência sem abrir mão de quem conquistou o título.</p>
<h2>Os nomes ligados ao Tigre no mercado</h2>
<p>O Novorizontino não confirmou com a fonte quem seria o “jogador de nome”. Nos últimos dias, porém, a imprensa ligou alguns atletas ao clube.</p>
<p><strong>Deyverson.</strong> É o nome mais quente. O atacante de 35 anos oficializou sua saída da LDU, do Equador, nesta terça-feira (15), depois de 48 jogos, nove gols e quatro assistências pelo clube, segundo o 365Scores. Segundo a ESPN, ele está na mira do FURIA Novorizontino e do Vila Nova, os dois clubes que subiram para a Série A. Deyverson é conhecido do torcedor brasileiro pelo Palmeiras: foi dele o gol do título da Libertadores de 2021, na prorrogação da final contra o Flamengo, em Montevidéu. A disputa com o clube goiano está aberta. O ge e o jornalista Venê Casagrande chegaram a noticiar conversas do Vila Nova com o atacante, mas o jornal O Popular apurou com a diretoria colorada, no domingo (14), que os nomes foram consultados e que não há nenhuma negociação em andamento. Livre no mercado, Deyverson pode assinar com quem fizer a melhor proposta.</p>
<p><strong>Vinícius.</strong> É o único caso com interesse confirmado publicamente pela diretoria. O atacante de 33 anos, revelado pelo Palmeiras, foi o principal destaque do Náutico na temporada, segundo o Lance. Até setembro, já tinha 10 gols no ano, sete deles na Série B, segundo o Diario de Pernambuco. Em entrevista ao jornalista Tharcys Michel, o presidente Genilson Rocha Santos disse que Vinícius “dispensa comentários” e que “nos interessa e muito”. Ele confirmou um contato inicial, mas ressaltou que nada está fechado.</p>
<p><strong>Moisés.</strong> O atacante do Santos, que se destacou no Fortaleza entre 2022 e 2023 e pode jogar pelos dois lados do campo, também aparece no radar. Segundo o ge, o FURIA Novorizontino está entre os quatro clubes que consultaram o Santos sobre as condições de um possível acordo, ao lado de Vitória, Juventude e Fortaleza. Os prós e contras estão <a href="/noticias/moises-santos-furia-novorizontino-pros-contras-sondagem">nesta análise</a>.</p>
<p><strong>Hereda.</strong> Para a lateral direita, o nome é o de Hereda, do CRB. De acordo com o ge, o clube está perto de acertar a contratação. <a href="/noticias/hereda-acerta-com-furia-novorizontino-2027">Veja os números do lateral</a>.</p>
<p>Nenhum desses nomes foi oficializado pelo clube até a publicação desta matéria. Todas as chegadas, saídas e negociações estão no <a href="/mercado">Placar do Mercado 2027</a>.</p>
<h2>Análise: vale a pena trazer um nome de peso?</h2>
<p>Há bons argumentos dos dois lados.</p>
<p>A favor, pesa o momento. O FURIA Novorizontino vai estrear na Série A e, ao mesmo tempo, lançar uma marca nova para o país inteiro. Um jogador conhecido nacionalmente ajudaria a atrair atenção, vender camisas, gerar conteúdo e abrir portas para patrocinadores, exatamente o terreno em que a FURIA quer jogar. Para o torcedor, também seria um sinal de que o clube chega à elite para competir.</p>
<p>Contra, pesa o risco. Nomes de peso costumam ter salários mais altos, e um erro de contratação em ano de estreia na Série A custa caro, dentro e fora de campo. No caso de jogadores mais experientes, como Deyverson, aos 35 anos, a idade também entra na conta. E um reforço que chega pelo nome, mas não se encaixa no grupo, pode atrapalhar um vestiário que vem de um título.</p>
<p>A resposta da fonte indica que a diretoria escolheu o meio do caminho: o jogador de nome é desejado, mas não a qualquer preço. Se vier, vai ser porque reforça o time de Enderson Moreira e, ao mesmo tempo, conversa com o projeto de marca da FURIA. Se não houver alguém que reúna as duas coisas, o clube vai seguir com o elenco que está montando.</p>
<p>E você, torcedor: quem seria o nome ideal para vestir a camisa do Tigre na Série A? Vote na enquete abaixo.</p>
<h2>Próximos passos</h2>
<p>O elenco se reapresenta nesta quarta-feira (16). A estreia na temporada vai ser no dia 10 de janeiro, contra o Corinthians, fora de casa, pelo Paulistão. A estreia no Brasileirão está prevista para o fim de janeiro.</p>
<p class="m-credito">Capa: montagem ilustrativa; os jogadores não foram anunciados pelo clube · Camisa: Divulgação/FURIA Novorizontino · Fotos: reprodução · Arte: Portal O Novorizontino</p>`;


const EXCLUSIVO_EDGARD_MONTEMOR = `<p class="m-credito">Entrevista exclusiva ao Portal O Novorizontino · Foto de capa: Higor Basso/Novorizontino · Arte: Portal O Novorizontino · Foto do Jorjão: Divulgação/FURIA Novorizontino</p>

<p>Na noite da reapresentação do elenco, enquanto o FURIA Novorizontino dava o primeiro passo rumo à primeira Série A da sua história, o homem que monta o time parou a correria para responder, uma a uma, às perguntas do <strong>Portal O Novorizontino</strong>. Em cinco áudios enviados com exclusividade ao portal na quarta-feira (16), o executivo de futebol <strong>Edgard Montemor</strong> falou de orçamento, da parceria com a FURIA, do perfil dos reforços, da reposição de Robson e deixou um recado direto para Novo Horizonte.</p>
<p>A frase que mais vai mexer com o torcedor veio na resposta sobre o ataque: <strong>"A gente deve trazer dois centroavantes pra suprir a saída do Robson"</strong>. Não é especulação de bastidor nem informação de terceiros. É a palavra de quem conduz o mercado do Tigre, gravada na voz dele e publicada apenas aqui.</p>

<div class="m-stats">
  <div><b>5</b><span>respostas exclusivas</span></div>
  <div><b>2</b><span>centroavantes na mira, segundo Montemor</span></div>
  <div><b>10/01</b><span>estreia, contra o Corinthians</span></div>
</div>

<h2>Quem é Edgard Montemor</h2>
<p>Edgard Montemor é o executivo de futebol do FURIA Novorizontino e segue no cargo para 2027, assim como o técnico Enderson Moreira. É ele quem cuida da montagem do elenco, da busca por atletas e das conversas com empresários e clubes. Natural de Mirassol, no interior paulista, tem uma longa estrada no futebol brasileiro: ajudou a fundar o São Bernardo, onde passou 15 anos e chegou a ser presidente, e trabalhou em clubes como Vitória, Ferroviária, Santo André, Botafogo-PB, Portuguesa e Náutico, segundo a Folha de Pernambuco. No Vitória, ajudou a montar o elenco que subiu para a Série B em 2022.</p>
<p>Nas últimas semanas, Montemor já tinha dado pistas do que pensa. Ao programa CNN Esportes S/A, em 6 de dezembro, disse que manter Enderson foi "um ganho enorme" e que "o problema principal é financeiro" quando se fala dos clubes que sobem e caem logo em seguida, como o portal mostrou em <a href="/noticias/edgard-montemor-enderson-efeito-ioio-novorizontino">"O problema principal é financeiro"</a>. Agora, ao O Novorizontino, ele foi mais fundo no que interessa ao torcedor: quem vem, para onde e com qual perfil.</p>

<h2>1. O desafio de montar um time de Série A sem orçamento de Série A</h2>
<p>A primeira pergunta foi sobre o maior desafio de gestão para manter o clube competitivo na elite sem abrir mão da responsabilidade financeira que sempre marcou o Novorizontino. Montemor respondeu sem rodeios.</p>
<blockquote class="m-citacao">"O principal desafio em montagem é a gente montar uma equipe competitiva com um orçamento muito inferior à maioria dos times que jogam a Série A, principalmente os clubes gigantes, os clubes grandes." Edgard Montemor, ao Portal O Novorizontino</blockquote>
<p>Segundo o executivo, a saída é garimpar. "É tentar achar atleta num perfil bacana, perfil técnico, físico, principalmente de vontade", disse. O objetivo, nas palavras dele, é "poder trazer pro Enderson, pra comissão aqui, o que a gente precisa e entende o que é melhor ali em relação a uma equipe na Série A".</p>
<p>A resposta conversa com o que ele já tinha dito na CNN. Para Montemor, o dinheiro é o centro da questão: o Tigre não vai entrar em leilão com os gigantes e não pretende comprometer as contas para fazer barulho no mercado. O caminho é outro: acertar no perfil, com a comissão técnica participando da escolha.</p>
<p><em>Análise do Portal O Novorizontino:</em> repare na ordem das palavras. Técnico e físico aparecem, mas o executivo destaca "principalmente de vontade". É a mesma receita que levou o Tigre ao título da Série B: um time intenso, que corre e compete. Na Série A, onde o Novorizontino deve ter menos a bola do que teve em 2026, essa característica tende a pesar ainda mais.</p>

<h2>2. O que a FURIA muda dentro do departamento de futebol</h2>
<p>A segunda pergunta foi sobre a parceria com a FURIA, anunciada em 30 de novembro, e o que ela já traz de novidade prática para a rotina do futebol. Montemor começou pela vitrine.</p>
<blockquote class="m-citacao">"A FURIA, ela traz muita visibilidade, né? É algo que eles são fera, são top. Trazem um olhar muito maior pro Novorizontino." Edgard Montemor</blockquote>
<p>Mas o executivo foi além do marketing. Ele citou a troca de experiência e de tecnologia entre o futebol e os outros esportes em que a FURIA atua: "Sempre vai haver troca de conversa, tecnologia usada ali por eles nos esportes deles, que muitas coisas ali podem nos ajudar e vice-versa".</p>
<p>E revelou um ponto que interessa diretamente ao mercado: a FURIA também vai participar da montagem do elenco. "Em relação ao departamento de futebol, claro, são mais pessoas ali dentro da FURIA que podem contribuir pra montagem de um elenco, pra falar de um atleta, pra ajudar numa abordagem", afirmou. Para ele, é "uma parceria que vai agregar muito em vários setores".</p>
<p><em>Análise do Portal O Novorizontino:</em> a frase "ajudar numa abordagem" é a mais reveladora. A FURIA, que pertence à holding TMG, tem alcance nacional, presença enorme nas redes e uma marca conhecida entre os jovens. Na hora de convencer um jogador a trocar um centro maior por Novo Horizonte, ter esse peso do lado pode fazer diferença. A fala combina com o que uma fonte da diretoria disse ao portal na quarta-feira (16): o <a href="/noticias/exclusivo-furia-novorizontino-jogador-de-nome-parceria-deyverson-vinicius-moises-hereda">"jogador de nome" só vai vir se encaixar na parceria</a>. Em 1º de dezembro, ao jornal O Liberal, Montemor já tinha mostrado abertura ao novo, ao dizer que não descarta nem jogadores da Kings League: "Nada é impossível".</p>

<h2>3. O perfil dos reforços: fome de Série A e todas as posições</h2>
<p>Na terceira pergunta, o portal quis saber que tipo de jogador e quais posições são prioridade nesta janela. A resposta desenha com clareza o retrato do reforço que o torcedor deve esperar.</p>
<blockquote class="m-citacao">"O perfil dos reforços é aquele atleta que quer vencer com a camisa do Novorizontino, que tem qualidade técnica pra jogar uma Série A, mas que muitas vezes ainda não teve uma oportunidade, ou, se teve, voltou a jogar ali uma outra competição e agora está pronto pra novamente jogar uma Série A." Edgard Montemor</blockquote>
<p>Sobre as posições, o recado também foi direto: o clube busca jogadores em todas as posições, <strong>menos goleiro, num primeiro momento</strong>. E todos com o mesmo DNA do time campeão: "atletas com um perfil competitivo, agressivo, da mesma forma que foi esse ano".</p>
<p>Os anúncios feitos até aqui seguem essa linha. O clube já oficializou os zagueiros Jefferson Maciel, ex-Avaí, e Lucas Ribeiro, ex-Goiás, o lateral-esquerdo Marcelo Hermes, ex-Criciúma, e os atacantes Carlos Eduardo, ex-Mirassol, e Perotti, ex-Sport, que assinou pré-contrato para 2027 e 2028, segundo publicação do clube. São jogadores que buscam espaço ou retomada na elite, o perfil exato que Montemor descreveu.</p>
<p><em>Análise do Portal O Novorizontino:</em> o "menos goleiro" é uma informação valiosa. Indica que a diretoria está satisfeita com o setor, que tem Jordi e César no grupo para 2027. Todo o resto do campo está aberto. Para quem acompanha o <a href="/mercado">Placar do Mercado</a>, isso significa que ainda vem muita gente: o planejamento de pelo menos dez reforços, revelado pelo assessor executivo Márcio Flores em <a href="/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027">entrevista ao portal</a>, está só na metade.</p>

<h2>4. Dois centroavantes para o lugar de Robson</h2>
<p>A quarta pergunta tocou na ferida da torcida: com a saída de peças importantes do ataque, como Robson, o clube vai atrás de um camisa 9 de referência ou vai dar mais espaço aos jovens? A resposta trouxe a informação mais forte da entrevista.</p>
<blockquote class="m-citacao">"A gente deve trazer dois centroavantes pra suprir a saída do Robson. Jogadores aí que possam vir e honrar e vestir a camisa da forma como o Robson fez, com a qualidade que ele fez." Edgard Montemor</blockquote>
<p>O tamanho do buraco explica o plano. Robson foi o artilheiro do Tigre em 2026, com 25 gols em 49 jogos, além de ter sido o goleador do Paulistão, com 7 gols, e o vice-artilheiro da Série B, com 17, segundo o site Mix Vale. Ele recusou a proposta de renovação, segundo a revista Placar, com informação do jornalista Lucas Rossafa, e fica livre com o fim do contrato, em 31 de dezembro. Até esta entrevista, a saída tinha sido noticiada pela imprensa, sem comunicado do clube. Ao portal, Montemor tratou a saída como fato e fez questão de elogiar o atacante.</p>
<p>O executivo, porém, não esqueceu da casa. "Mas sempre olhando pra nossa base também, temos bons atletas. Então, fazer uma mescla, não só no camisa 9, mas no elenco todo", completou.</p>
<p><strong>E quem são os dois?</strong> Montemor não citou nomes. A entrevista foi gravada na noite de quarta-feira (16), horas depois de o clube anunciar Perotti, centroavante de 29 anos que fez 18 gols em 2026, 15 deles na Série B, segundo a Gazeta Esportiva. Se Perotti é um dos dois, ainda falta um. E o mercado já se mexe: nesta quinta-feira (17), a TMC e o Meu Timão noticiaram que o Novorizontino disputa com o Internacional o atacante Gui Negão, de 19 anos, do Corinthians. Segundo a TMC, o Tigre ofereceu um empréstimo de um ano com pagamento de R$ 1 milhão e vê a negociação como avançada. O clube não se manifestou sobre o assunto, e Montemor não falou do jogador na entrevista.</p>
<p><em>Análise do Portal O Novorizontino:</em> "dois centroavantes" muda a leitura do mercado. Não se trata de achar um substituto único para Robson, mas de dividir a responsabilidade entre dois jogadores de área, o que dá à comissão técnica opção de rodízio num calendário que vai ter Paulistão e Série A colados. Ao mesmo tempo, a menção à base é um sinal para os garotos do clube: a porta não está fechada. O risco está no outro lado da balança. Robson era decisivo, e nenhum reforço chega com a garantia de repetir 25 gols num nível de competição mais alto.</p>

<h2>5. O recado para quem vai lotar o Jorjão</h2>
<p>Na última pergunta, o portal pediu uma mensagem ao torcedor que vai viver o momento inédito em 2027, num calendário que já começa pesado. Montemor não escondeu a dificuldade.</p>
<p>"O Campeonato Paulista vai ser difícil, como sempre foi. Depois já tem o Campeonato Brasileiro da Série A, mais difícil ainda", disse. E fez um chamado direto à arquibancada.</p>
<blockquote class="m-citacao">"O que eu deixo pro torcedor é que sempre possa lotar o Jorjão. Com eles a gente é mais forte." Edgard Montemor</blockquote>
<p>Para o executivo, o estádio Jorge Ismael de Biasi pode ser uma arma. "É difícil jogar em Novo Horizonte, principalmente se a torcida estiver presente, estiver apoiando, trazendo aquela energia, aquela torcida", afirmou. E terminou com uma promessa: "O torcedor de Novo Horizonte pode esperar uma equipe que vai vestir a camisa e vai suar e doar sangue pra cada ponto que a gente precisa conquistar dentro e fora de Novo Horizonte".</p>
<p><em>Análise do Portal O Novorizontino:</em> nos clubes que sobem com orçamento menor, a força em casa costuma decidir quem fica na elite. O apelo de Montemor não é protocolar. Ele sabe que, para competir com quem gasta muito mais, o Jorjão cheio é um reforço que não custa nada ao caixa do clube.</p>

<figure class="m-foto">
  <img src="/img/materias/jorjao-drone-foto.webp" alt="Vista aérea do estádio Jorge Ismael de Biasi, com o gramado e as arquibancadas em preto e amarelo" loading="lazy">
  <figcaption>O Jorjão, que Montemor quer ver lotado em 2027 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<h2>O que a entrevista revela sobre o plano do Tigre</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>O que Montemor confirmou</h3>
    <ul>
      <li>O orçamento é muito inferior ao da maioria da Série A.</li>
      <li>A FURIA vai ajudar a avaliar e abordar jogadores.</li>
      <li>Reforços em todas as posições, menos goleiro, num primeiro momento.</li>
      <li>Dois centroavantes para suprir a saída de Robson.</li>
      <li>A base vai ter espaço, numa mescla com quem chega.</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>O que ainda está em aberto</h3>
    <ul>
      <li>Quem é o segundo centroavante.</li>
      <li>Quantos reforços ainda faltam até a estreia.</li>
      <li>Se o "jogador de nome" vai mesmo chegar.</li>
      <li>Quais jovens da base ganham chance no Paulistão.</li>
    </ul>
  </div>
</div>
<p>Juntas, as cinco respostas mostram uma diretoria que sabe o tamanho do desafio e não promete o que não pode cumprir. Não há anúncio de contratação milionária nem conversa de time para brigar por título. Há um plano: garimpar jogadores com fome de Série A, usar a FURIA como vitrine e como argumento, manter o perfil competitivo do time campeão e contar com a força do Jorjão.</p>
<p>Há quem veja nisso pouca ambição. Para parte da torcida, o acesso inédito pedia um investimento mais agressivo, com nomes conhecidos já no Paulistão. O outro lado do argumento está na própria fala do executivo na CNN: muitos clubes que sobem e gastam além da conta voltam para a Série B, e o problema, para ele, é financeiro. O Novorizontino escolheu crescer sem dar o passo maior que a perna. Se a escolha vai dar certo, o campo começa a responder em 10 de janeiro.</p>

<h2>O que vem agora</h2>
<p>O elenco está em pré-temporada desde quarta-feira (16), no Centro de Treinamentos Gino de Biasi, em Novo Horizonte. A estreia em 2027 vai ser no dia 10 de janeiro, contra o Corinthians, na Neo Química Arena, pelo Paulistão. Três dias depois, em 13 de janeiro, o Tigre recebe o Capivariano no Jorjão, no primeiro jogo em casa do ano. Até lá, a promessa de Montemor é de mais chegadas, entre elas os dois centroavantes.</p>
<p>O Portal O Novorizontino vai acompanhar cada anúncio. Confira as chegadas, saídas e negociações no <a href="/mercado">Placar do Mercado 2027</a>, veja o <a href="/elenco">Elenco 2027</a> e monte o seu time no <a href="/tigre-fc">Tigre FC</a>.</p>

<div class="m-chips">
  <span class="m-urgente">Exclusivo</span><span>Edgard Montemor</span><span>Série A 2027</span><span>Robson</span><span>FURIA</span><span>Reforços</span>
</div>

<div class="m-painel m-painel-nota">
  <h3>Sobre esta entrevista</h3>
  <p>Edgard Montemor respondeu às perguntas do Portal O Novorizontino por áudio, na noite de 16 de dezembro de 2026. As citações foram transcritas dos áudios, com pequenos cortes de hesitações da fala, sem alterar o sentido. Informações de outros veículos estão atribuídas às fontes no texto.</p>
</div>`;

const PATRICK_SAO_PAULO = `
<p class="m-credito">Mercado · informação do Lance!, que cita a ESPN como primeira a noticiar</p>

<p>O primeiro pedido de um clube da Série A por um titular do título da Série B chegou. Segundo o <strong>Lance!</strong>, o <strong>São Paulo fez uma proposta formal pelo zagueiro Patrick</strong>, do FURIA Novorizontino, pensando na temporada de 2027. A informação foi publicada na manhã desta sexta-feira (18), às 10h46, e o próprio Lance! atribui a primeira notícia à ESPN.</p>

<div class="m-stats">
  <div><b>27</b><span>anos</span></div>
  <div><b>116</b><span>jogos pelo Tigre</span></div>
  <div><b>46</b><span>jogos em 2026</span></div>
</div>

<h2>O que se sabe da proposta</h2>
<p>Segundo o Lance!, o pedido tem o aval de <strong>Rafael Guanaes</strong>, que assinou contrato de dois anos com o São Paulo na quarta-feira (16). A conversa entre os clubes, ainda de acordo com o veículo, deveria avançar nesta sexta-feira. A formalização de qualquer acerto também passa pelo presidente eleito do São Paulo, <strong>Marcelo Portugal Gouvêa</strong>, que assume o cargo em 1º de janeiro.</p>
<p>O que o Lance! não informa é tão importante quanto o que informa: <strong>não há valor divulgado</strong>, não se sabe se a proposta é de compra ou de empréstimo e <strong>o FURIA Novorizontino não se manifestou</strong> publicamente sobre o assunto até a publicação desta matéria. Na base de contratos do portal, o vínculo de Patrick com o Tigre vai até dezembro de 2027.</p>

<div class="m-painel">
  <h3>Situação em 18/12</h3>
  <p><b>Proposta feita</b>, segundo o Lance! e a ESPN. <b>Sem resposta pública</b> do FURIA Novorizontino. <b>Sem valores</b> e sem formato do negócio divulgados.</p>
</div>

<h2>Quem é Patrick</h2>
<p>Paulistano, Patrick tem 27 anos e chegou a Novo Horizonte depois de passagens por Portuguesa e ABC. Virou titular a partir de 2025 e, segundo os números reunidos pelo Lance!, fez <strong>46 jogos em 2026, com um gol e duas assistências</strong>, na campanha do título da Série B. Pelo Novorizontino, são <strong>116 jogos, dois gols e três assistências</strong>. O Lance! também lembra que o zagueiro despertou interesse de clubes da MLS, a liga dos Estados Unidos, mas seguiu no Brasil.</p>

<h2>Por que a proposta pesa para o Tigre</h2>
<p>A defesa é justamente o setor em que o FURIA Novorizontino mais mexeu até agora. Dos cinco reforços oficiais, dois são zagueiros: <strong>Jefferson Maciel</strong> e <strong>Lucas Ribeiro</strong>, ex-Goiás. O clube também recebeu de volta <strong>Kauan Alemão</strong>, que estava emprestado ao Athletico-PR, e segue com <strong>Eduardo Brock</strong>. Do outro lado, o elenco já perdeu Carlinhos, que voltou ao Noroeste ao fim do empréstimo, entre as dez saídas confirmadas no começo de dezembro.</p>
<p>Ou seja: se Patrick sair, o Tigre não fica sem zagueiros, mas perde o jogador com mais rodagem no sistema de Enderson Moreira justamente no ano da estreia na Série A. Os reforços chegam com currículo, mas ainda vão precisar de tempo de entrosamento, e a pré-temporada começou só na quarta-feira (16).</p>

<h2>Análise: vender agora faz sentido?</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>O lado de vender</h3>
    <p>Com contrato até o fim de 2027, este pode ser o melhor momento de receber por Patrick. Um jogador valorizado pelo título e com uma Série A pela frente rende mais agora do que daqui a um ano, a meses do fim do vínculo.</p>
  </div>
  <div class="m-painel">
    <h3>O lado de segurar</h3>
    <p>O clube vai disputar a primeira Série A da história e precisa de jogadores que conheçam a casa. Trocar um titular por um reforço novo, a três semanas da estreia, aumenta o risco num setor que já está em reconstrução.</p>
  </div>
</div>
<p>Na visão do portal, a resposta vai depender de dois números que ainda não são públicos: o valor que o São Paulo vai oferecer e o custo de repor o zagueiro no mercado. Se a proposta for de empréstimo, o negócio interessa muito menos ao Tigre. Se for de compra, a diretoria vai ter uma decisão de verdade nas mãos.</p>

<h2>O que observar nos próximos dias</h2>
<ul>
  <li><strong>Resposta do clube:</strong> até agora, nenhuma nota oficial. O portal publica assim que houver.</li>
  <li><strong>Formato do negócio:</strong> compra ou empréstimo muda tudo para o Tigre.</li>
  <li><strong>Reposição:</strong> se Patrick sair, a busca por mais um zagueiro entra na lista do executivo Edgard Montemor, que já disse ao portal que o clube deve trazer dois centroavantes.</li>
</ul>

<blockquote class="m-citacao">Uma proposta não é uma venda. Por enquanto, Patrick é jogador do FURIA Novorizontino.</blockquote>
`;

const TREINOS_PRE_TEMPORADA = `
<p class="m-credito">Pré-temporada · com informações da assessoria de imprensa do FURIA Novorizontino</p>

<p>A primeira pré-temporada de Série A da história do clube entrou no terceiro dia nesta sexta-feira (18). Desde quarta-feira (16), o elenco do FURIA Novorizontino divide o tempo entre a academia e o campo do <strong>Centro de Treinamentos Gino de Biasi</strong>, em Novo Horizonte, e já tem dois convidados especiais da FURIA: <strong>Dedo e Leleti</strong>, campeões da Kings League. O portal reuniu tudo o que o clube divulgou sobre a semana de trabalho.</p>

<div class="m-stats">
  <div><b>16/12</b><span>reapresentação</span></div>
  <div><b>2</b><span>períodos por dia</span></div>
  <div><b>23</b><span>dias até a estreia</span></div>
</div>

<h2>Dia a dia da primeira semana</h2>
<ol class="m-linha">
  <li><time>16.12</time><div><b>Avaliações</b>Na tarde de quarta, o elenco se apresentou e passou por avaliações físicas e exames médicos, divididos em cinco grupos: avaliação bioquímica e termografia, fisioterapia, mobilidade, resistência e força.</div></li>
  <li><time>17.12</time><div><b>Primeiro treino</b>Na quinta, pequenas avaliações e percentual de gordura pela manhã, trabalho de força na academia e, à tarde, o primeiro treino em campo com Enderson Moreira. Dedo e Leleti estrearam no mesmo dia.</div></li>
  <li><time>18.12</time><div><b>Bola rolando</b>Na manhã desta sexta, o clube mostrou nas redes sociais fotos de mais uma atividade em campo, com Enderson Moreira e Dedo entre os retratados.</div></li>
</ol>

<h2>O que a comissão técnica planejou</h2>
<p>Segundo o clube, a previsão é de <strong>treinos em dois períodos</strong> no restante da semana, com agenda de <strong>exames cardiológicos e isocinéticos</strong>, trabalho físico de força e atividades técnicas. O coordenador de saúde e performance, <strong>Anselmo Sbragia</strong>, explicou ao site do clube a lógica do início: um dia inteiro de avaliações em cinco grupos, depois percentual de gordura e só então o treino propriamente dito, com força na academia pela manhã e campo com Enderson Moreira à tarde.</p>
<p>Na reapresentação, Enderson Moreira deu o tom da temporada: "Acho que é o maior desafio que o clube já enfrentou". O elenco reformulado vai disputar Paulistão, Copa do Brasil e Série A.</p>

<figure class="m-foto">
  <img src="/img/materias/treinos-pre-temporada-academia.webp" alt="Jogadores do FURIA Novorizontino fazem exercícios de força na academia do CT Gino de Biasi" loading="lazy">
  <figcaption>Trabalho de força na academia do CT, na quinta-feira (17) · Foto: Ozzair Jr./FURIA Novorizontino</figcaption>
</figure>

<h2>Dedo e Leleti no meio do elenco</h2>
<p>A novidade da semana veio do outro lado da parceria. <strong>Dedo</strong> e <strong>Leleti</strong>, jogadores da FURIA na Kings League, foram integrados ao elenco para a pré-temporada. Na quinta, conheceram o grupo, conversaram com a comissão técnica, fizeram aquecimento e teste de força, treinaram força pela manhã e foram a campo à tarde com o restante do time.</p>
<div class="m-duo">
  <div class="m-painel">
    <h3>Leleti</h3>
    <p>"Fomos muito bem recebidos pelo elenco e pela comissão. O ritmo é outro, o trabalho físico é puxado."</p>
  </div>
  <div class="m-painel">
    <h3>Dedo</h3>
    <p>"É uma experiência incrível."</p>
  </div>
</div>
<p>O clube não divulgou contrato nem disse se a dupla pode ser inscrita no Paulistão. Até aqui, a informação oficial é de que os dois participam da preparação, e treinar com o elenco não significa contratação.</p>

<h2>Quem já está e quem ainda chega</h2>
<p>Na reapresentação, o clube informou que os zagueiros <strong>Jefferson Maciel</strong> e <strong>Lucas Ribeiro</strong> e o lateral-esquerdo <strong>Marcelo Hermes</strong> já estavam com o grupo, e que os atacantes <strong>Carlos Eduardo</strong> e <strong>Perotti</strong> chegariam nos dias seguintes. O zagueiro <strong>Kauan Alemão</strong>, de volta do empréstimo ao Athletico-PR, também faz parte da preparação. Na mesma semana, o mercado trouxe a notícia de uma proposta do São Paulo pelo zagueiro Patrick, segundo o Lance!.</p>

<h2>Análise: o que a primeira semana diz</h2>
<p>Começar por avaliações tão detalhadas, com termografia e testes isocinéticos, é sinal de uma comissão preocupada em montar a carga de cada jogador a partir de números, e não por estimativa. Faz sentido: o Tigre volta de férias com um calendário que não perdoa. Serão <strong>três jogos em oito dias</strong> logo no começo do Paulistão (Corinthians, Capivariano e Red Bull Bragantino), e um elenco que chega cansado em janeiro paga o preço em fevereiro.</p>
<p>A presença de Dedo e Leleti, por sua vez, é a primeira cena prática da parceria com a FURIA dentro do campo. Para o torcedor, é o encontro de dois mundos. Para o clube, é conteúdo e vitrine. Se a experiência vai além da pré-temporada, só o tempo e a comissão técnica vão dizer.</p>

<p>A estreia do FURIA Novorizontino no Paulistão é em <strong>10 de janeiro</strong>, contra o Corinthians, na Arena de Itaquera. Três dias depois, o Tigre recebe o Capivariano no Jorjão.</p>
`;

const BAHIA_X_NOVORIZONTINO_COPINHA = `
<p class="m-credito">Copa São Paulo de Futebol Júnior 2027 · grupo 11 · 1ª rodada</p>

<p>A estreia da base do FURIA Novorizontino na Copinha 2027 é logo contra o adversário mais pesado do grupo. <strong>Bahia x Novorizontino</strong> abre a campanha do Tigre na <strong>segunda-feira, 4 de janeiro, às 21h (horário de Brasília), no Estádio Zezinho Magalhães, o Jauzão, em Jaú</strong>. O portal reuniu tudo o que o torcedor precisa saber: onde assistir, como funciona a entrada, como chegar de Novo Horizonte, a tabela do grupo 11, quem é o Bahia sub-20 e por que este primeiro jogo pesa tanto na classificação.</p>

<div class="m-stats">
  <div><b>04/01</b><span>segunda-feira</span></div>
  <div><b>21h</b><span>horário de Brasília</span></div>
  <div><b>Jauzão</b><span>Jaú (SP)</span></div>
</div>

<div class="m-painel">
  <h3>Ficha do jogo</h3>
  <ul>
    <li><b>Jogo:</b> Bahia x Novorizontino</li>
    <li><b>Competição:</b> Copa São Paulo de Futebol Júnior 2027, grupo 11, 1ª rodada</li>
    <li><b>Data e hora:</b> segunda-feira, 4 de janeiro de 2027, às 21h (Brasília)</li>
    <li><b>Local:</b> Estádio Zezinho Magalhães (Jauzão), em Jaú (SP)</li>
    <li><b>Transmissão:</b> canal do Paulistão no YouTube, segundo o site ECBahia, a partir da tabela da FPF</li>
    <li><b>Ingresso:</b> as regras de entrada da Copinha 2027 ainda não foram divulgadas</li>
  </ul>
</div>
<p>Data, horário e estádio são os da tabela da Federação Paulista de Futebol, publicados pelo site Bahia Notícias em 16 de dezembro e pela reprodução da tabela no Futebol Interior.</p>

<h2>Onde assistir Bahia x Novorizontino</h2>
<p>A Copinha 2027 tem quatro casas de transmissão anunciadas. Segundo o site AtletaPro e o The Rio Times, a <strong>Record</strong> vai mostrar ao menos quatro jogos na TV aberta, incluindo as semifinais e a final. A <strong>XSports</strong> prevê 56 partidas, com sinal também no YouTube. A <strong>CazéTV</strong> e o <strong>canal do Paulistão</strong> transmitem jogos no YouTube. O próprio Bahia, em seu site oficial, cita CazéTV, canal do Paulistão e Record como as transmissões da competição.</p>
<p>A tabela da FPF já indica a transmissão de cada partida. Segundo o site ECBahia, que acompanha o clube baiano, <strong>Bahia x Novorizontino vai passar só no canal do Paulistão no YouTube</strong>, de graça e sem necessidade de assinatura. Como a grade pode mudar até a semana da competição, vale conferir o canal do Paulistão perto das 21h.</p>

<h2>Ingresso: o que se sabe</h2>
<p>A FPF ainda não publicou as regras de entrada da Copinha 2027, e nenhum dos sites consultados pelo portal até 19 de dezembro trazia preço ou canal de retirada. A referência é a edição passada. Em 2026, segundo o XV de Jaú, a entrada no Jauzão foi <strong>gratuita</strong>, com retirada antecipada e online na plataforma oficial da federação, <strong>cadastro facial obrigatório</strong>, escolha de setor e até cinco ingressos por cadastro. O clube da casa também pedia a doação de 1 kg de alimento não perecível.</p>
<p>Se o modelo se repetir, o torcedor de Novo Horizonte precisa fazer o cadastro com antecedência, antes de pegar a estrada. Um jogo às 21h de uma segunda-feira tende a ter público menor do que os do XV de Jaú, o que costuma facilitar a entrada, mas não dispensa a retirada do ingresso.</p>

<h2>Como chegar ao Jauzão saindo de Novo Horizonte</h2>
<p>De Novo Horizonte a Jaú são <strong>cerca de 123 km de estrada</strong>, segundo a calculadora de distâncias DistanceCalculator. Na estimativa do portal, a viagem leva uma hora e meia ou mais. Para chegar ao estádio, basta procurar por Estádio Zezinho Magalhães no aplicativo de mapas, que mostra o caminho e o trânsito do momento.</p>
<p>O ponto de atenção é a volta. Com a bola rolando às 21h, o jogo termina perto das 23h, e quem voltar no mesmo dia chega a Novo Horizonte depois da 0h30. Para quem prefere dormir em Jaú, o <a href="/noticias/copinha-2027-jau-novorizontino-tabela-como-chegar-onde-ficar-ingressos">guia da Copinha em Jaú</a> traz as opções de hotel da cidade e o restante da tabela.</p>

<h2>A tabela do grupo 11</h2>
<table class="m-tabela">
  <thead><tr><th>Data</th><th>Horário</th><th>Jogo</th></tr></thead>
  <tbody>
    <tr><td>Seg, 04/01</td><td>18h45</td><td>XV de Jaú x Ji-Paraná</td></tr>
    <tr class="m-destaque"><td>Seg, 04/01</td><td>21h</td><td>Bahia x <b>Novorizontino</b></td></tr>
    <tr><td>Qui, 07/01</td><td>16h45</td><td>Ji-Paraná x Bahia</td></tr>
    <tr class="m-destaque"><td>Qui, 07/01</td><td>19h</td><td>XV de Jaú x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>Dom, 10/01</td><td>15h</td><td><b>Novorizontino</b> x Ji-Paraná</td></tr>
    <tr><td>Dom, 10/01</td><td>17h15</td><td>XV de Jaú x Bahia</td></tr>
  </tbody>
</table>
<p>Todos os jogos do grupo são no Jauzão, segundo a tabela da FPF. A Copinha 2027 tem <strong>128 clubes em 32 grupos de quatro</strong>: cada time enfrenta os outros três uma vez, e os <strong>dois primeiros avançam</strong> para o mata-mata em jogo único. Segundo o AtletaPro, empate no mata-mata vai direto para os pênaltis. A competição começa em 2 de janeiro e a final está marcada para 25 de janeiro, aniversário da cidade de São Paulo.</p>

<h2>Quem é o Bahia na Copinha</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>A campanha de 2026</h3>
    <p>Segundo o Bahia Notícias, o Bahia passou invicto pela primeira fase da Copinha 2026 e caiu na segunda fase, nos pênaltis, para o Atlético do Piauí. Uma eliminação dolorosa para quem chegou entre os favoritos do grupo.</p>
  </div>
  <div class="m-painel">
    <h3>O melhor resultado</h3>
    <p>A melhor campanha do clube baiano foi em 2011, quando chegou à final e perdeu para o Flamengo por 2 a 1. O próprio Bahia diz, em seu site, que vai a Jaú em busca do primeiro título da competição.</p>
  </div>
</div>
<p>O time sub-20 é comandado pelo técnico <strong>Gustavo Almeida</strong>, segundo o Bahia Notícias. Clube de Série A e com a gestão do Grupo City desde 2023, o Bahia chega a Jaú como o adversário de maior porte do grupo. Na tabela, ainda tem a vantagem de estrear contra o Tigre antes de encarar o Ji-Paraná e o dono da casa.</p>

<h2>O Tigre na Copinha: de onde a base vem</h2>
<p>A base do Novorizontino tem histórico recente de campanhas fortes. Na <strong>Copinha 2024</strong>, o Tigre chegou às <strong>quartas de final</strong>, depois de vencer o São Paulo de virada, por 3 a 2, nas oitavas, em Araraquara, segundo o Soccerway. No mesmo ano, o sub-20 foi <strong>finalista do Campeonato Paulista da categoria</strong>, contra o São Paulo, segundo o Lance!.</p>
<p>Na <strong>Copinha 2026</strong>, o caminho foi mais curto. O Tigre passou da fase de grupos e caiu na segunda fase para o Fortaleza, por 2 a 1, no Estádio Nogueirão, em Mogi das Cruzes, em 13 de janeiro, segundo o jornal O Povo. Em 2027, a base estreia com o novo nome do clube e no primeiro ano da história do time principal na Série A, o que aumenta a atenção sobre quem pode ser observado pela comissão técnica de Enderson Moreira.</p>

<h2>Análise: por que a estreia pesa tanto</h2>
<p>Num grupo de quatro com duas vagas, a primeira rodada costuma desenhar o resto. Pelo porte, Bahia e Novorizontino aparecem como os candidatos naturais às vagas, com o XV de Jaú empurrado pela torcida e o Ji-Paraná, de Rondônia, como a incógnita. Por isso, Bahia x Novorizontino tem cara de jogo que vale a liderança do grupo logo na largada.</p>
<div class="m-duo">
  <div class="m-painel">
    <h3>Se o Tigre vencer</h3>
    <p>Chega à segunda rodada com três pontos sobre o rival mais forte e pode jogar por um empate com o XV de Jaú. A classificação fica perto de ser resolvida antes do domingo.</p>
  </div>
  <div class="m-painel">
    <h3>Se o Tigre perder</h3>
    <p>Não está fora, mas passa a depender de vencer o XV de Jaú, com o estádio a favor do adversário, e o Ji-Paraná no domingo. A margem de erro some na quinta-feira.</p>
  </div>
</div>
<p>Um empate, na leitura do portal, não seria mau resultado: mantém o Tigre na briga direta pela vaga e transfere a pressão para o jogo contra o dono da casa.</p>
<p>Para o clube, a Copinha é a maior vitrine da base no país. Para o torcedor, é a chance de ver de perto quem pode subir ao profissional nos próximos anos. E, para o projeto da FURIA, que fala em formar e revelar, um Tigre competitivo em Jaú ajuda a mostrar que a era nova não se resume ao time de cima.</p>

<h2>Enquanto isso, no profissional</h2>
<p>Seis dias depois da estreia em Jaú, o time principal estreia no Paulistão contra o Corinthians, em Itaquera, no mesmo domingo do último jogo da base no grupo. No <a href="/tigre-fc">Tigre FC</a>, o jogo do portal, a escalação para a primeira rodada já pode ser montada com o <a href="/elenco">elenco 2027</a>. Todos os jogos do Tigre estão na <a href="/tabela">Tabela</a>, e as notícias da base ficam na página <a href="/base">Base</a>.</p>

<p>Por respeito às regras do portal, esta cobertura não publica nomes nem fotos de atletas menores de idade.</p>
`;

const CORINTHIANS_X_FURIA_ESTREIA = `
<p class="m-credito">Paulistão 2027 · 1ª rodada · a estreia oficial do FURIA Novorizontino</p>

<p>É o jogo que abre a era FURIA Novorizontino. <strong>Corinthians x FURIA Novorizontino</strong> é no <strong>sábado, 9 de janeiro de 2027, às 16h, na Neo Química Arena, em Itaquera</strong>, pela primeira rodada do Paulistão. Dez meses depois de o Tigre eliminar o Corinthians na semifinal do estadual, os dois voltam a se encontrar, agora com o Novorizontino de nome novo, camisa nova e vaga garantida na Série A. O portal reuniu o que já se sabe sobre transmissão e ingressos, o retrospecto, o momento de cada time e como o Tigre pode entrar em campo.</p>

<div class="m-stats">
  <div><b>09/01</b><span>sábado, 16h</span></div>
  <div><b>1ª</b><span>rodada do Paulistão</span></div>
  <div><b>Itaquera</b><span>Neo Química Arena</span></div>
</div>

<div class="m-painel">
  <h3>Ficha do jogo</h3>
  <ul>
    <li><b>Jogo:</b> Corinthians x FURIA Novorizontino</li>
    <li><b>Competição:</b> Campeonato Paulista 2027, 1ª rodada</li>
    <li><b>Data:</b> sábado, 9 de janeiro de 2027</li>
    <li><b>Horário:</b> 16h (de Brasília)</li>
    <li><b>Local:</b> Neo Química Arena, Avenida Miguel Ignácio Curi, 111, Itaquera, São Paulo</li>
    <li><b>Transmissão:</b> TNT e HBO Max, segundo a tabela da FPF</li>
    <li><b>Ingressos:</b> venda ainda não aberta</li>
  </ul>
</div>

<h2>Qual o horário de Corinthians x FURIA Novorizontino?</h2>
<p>O jogo é às <strong>16h (de Brasília) de sábado, 9 de janeiro</strong>. A definição está na tabela detalhada que a Federação Paulista de Futebol publicou em 22 de dezembro. A tabela básica, de novembro, previa a rodada para o domingo, dia 10, e o confronto foi antecipado em um dia. A FPF avisa que datas, horários e locais ainda podem mudar por contrato de televisão, determinação da Polícia Militar ou segurança.</p>
<p>A estreia abre uma sequência pesada: são cinco jogos em 15 dias. Depois de Itaquera, o Tigre recebe o Capivariano na terça, dia 12, às 19h, e o Red Bull Bragantino no sábado, dia 16, às 17h, os dois no Jorjão.</p>

<h2>Onde assistir ao vivo</h2>
<p>Pela tabela da FPF, Corinthians x FURIA Novorizontino vai passar na <strong>TNT</strong>, na TV fechada, e no <strong>HBO Max</strong>, no streaming. Record e CazéTV também transmitem o Paulistão, mas não aparecem na grade deste jogo.</p>

<h2>Ingressos e torcida visitante</h2>
<p>O Corinthians ainda não abriu a venda de ingressos nem informou o setor, o portão e a carga destinados à torcida do FURIA Novorizontino. O que se sabe, pelo guia do Lance!, é que a Arena tem portões nos quatro lados: oeste (A, B e D), leste (H a N), norte (O, P e Q, das organizadas cadastradas na FPF) e sul (E e F). O setor visitante vai constar no anúncio oficial.</p>
<p>Quem pensa em ir precisa ficar atento a dois pontos. O primeiro é a data da abertura da venda, que costuma sair na semana do jogo. O segundo é o cadastro: a Lei Geral do Esporte exige reconhecimento facial na entrada dos estádios com mais de 20 mil lugares, e a Arena está nesse grupo, então vale deixar o cadastro pronto assim que a venda for anunciada.</p>

<h2>Como chegar a Itaquera</h2>
<p>De Novo Horizonte à capital são <strong>cerca de 410 km</strong>, com sete praças de pedágio, segundo o guia de estradas EmSampa. De transporte público, o caminho é a rodoviária até o Terminal Tietê e, de lá, o metrô até a estação <strong>Corinthians-Itaquera</strong>, na Linha 3-Vermelha. O passo a passo completo, com ônibus, estacionamento e dicas para a volta, está no <a href="/noticias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar">guia de como ir de Novo Horizonte a Itaquera</a>.</p>

<h2>Retrospecto: o Corinthians leva vantagem, mas o último jogo foi do Tigre</h2>
<p>Segundo a Gazeta Esportiva, antes da semifinal de 2026 os dois clubes tinham <strong>30 jogos</strong>, com <strong>16 vitórias do Corinthians</strong>, <strong>7 do Novorizontino</strong> e <strong>7 empates</strong>. Nos 11 duelos anteriores à semifinal, o Corinthians tinha vencido oito, contra duas vitórias do Tigre e um empate.</p>
<div class="m-painel">
  <h3>28 de fevereiro de 2026 · Novorizontino 1 × 0 Corinthians</h3>
  <p>Na semifinal do Paulistão 2026, no Jorjão, Mayk fez o gol da vitória aos 28 minutos do segundo tempo, segundo a Band. O resultado levou o Tigre à sua primeira final estadual em 36 anos. Na decisão, o Palmeiras ficou com o título, e o Novorizontino terminou como vice-campeão paulista.</p>
</div>
<p>Pela conta do portal, a partir dos números da Gazeta, a vitória na semifinal deixou o confronto em 31 jogos, com 16 vitórias do Corinthians, 8 do Novorizontino e 7 empates. Agora, o reencontro é em Itaquera, onde a pressão está toda do lado de lá.</p>

<h2>O momento do Corinthians</h2>
<p>O adversário chega à estreia em transição. O técnico é o holandês <strong>Clarence Seedorf</strong>, anunciado em outubro de 2026 com contrato até o fim de 2027, no lugar de Fernando Diniz, segundo o jornal O Povo e o site Bem Paraná. Segundo a Revista Oeste, o Corinthians terminou o Brasileirão de 2026 em 12º lugar, com 47 pontos, longe do rebaixamento e com vaga na Copa Sul-Americana.</p>
<ul>
  <li><strong>Reapresentação:</strong> o elenco deve voltar aos treinos em 26 de dezembro, no CT Joaquim Grava, segundo a Revista Oeste. Serão cerca de duas semanas de preparação até a estreia.</li>
  <li><strong>Nova gestão:</strong> a nova diretoria assume em 4 de janeiro, seis dias antes do jogo, e pretende contratar um executivo de futebol, segundo a mesma publicação.</li>
  <li><strong>Elenco indefinido:</strong> a Revista Oeste informa que o contrato de Jesse Lingard termina em 31 de dezembro, que Yuri Alberto pediu rescisão na Justiça do Trabalho e que o empréstimo de Kaio César acaba em dezembro.</li>
  <li><strong>Punições da Fifa:</strong> segundo o jornal O Liberal, a Fifa registrou em 1º de dezembro seis novos transfer bans contra o Corinthians, por dívidas de R$ 6,6 milhões. O clube corre o risco de perder seis pontos no Brasileirão se não pagar até 31 de dezembro, e o presidente Osmar Stábile disse que pretende quitar a dívida antes do dia 25. Enquanto as punições valem, o clube não pode registrar reforços.</li>
</ul>
<p>O Corinthians também está no centro de uma negociação que interessa ao torcedor do Tigre: o atacante Gui Negão, de 19 anos, é disputado por FURIA Novorizontino e Internacional para um empréstimo, segundo a imprensa. O portal explicou o caso na matéria sobre a <a href="/noticias/gui-negao-corinthians-furia-novorizontino-internacional-disputa-proposta">disputa por Gui Negão</a>.</p>

<h2>O momento do FURIA Novorizontino</h2>
<p>O Tigre chega com a base do trabalho mantida. Enderson Moreira, técnico do título da Série B, renovou até o fim de 2027. O elenco se reapresentou em 16 de dezembro, com cinco reforços oficiais até aqui: Jefferson Maciel, Lucas Ribeiro, Marcelo Hermes, Carlos Eduardo e Perotti. Léo Naldi, Ronald Barcellos, Madson e Sander renovaram, e Kauan Alemão voltou de empréstimo.</p>
<p>O mercado segue aberto. Segundo o ge e o jornalista Lucas Rossafa, o clube encaminhou o meia Eduardo e o volante Neto Moura, do Mirassol, que ainda não foram anunciados; o portal detalhou o caso na matéria sobre a <a href="/noticias/eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados">dupla do Mirassol</a>. E, em entrevista exclusiva ao portal, o executivo de futebol Edgard Montemor avisou que o clube deve trazer dois centroavantes. O que for anunciado até 9 de janeiro pode mudar o time da estreia.</p>

<h2>Prováveis escalações: o que dá para dizer hoje</h2>
<p>A três semanas do jogo, nenhum veículo publicou provável escalação de nenhum dos dois times, e nem o Corinthians nem o Tigre fizeram jogo-treino aberto. Qualquer lista agora seria chute. O que o portal pode fazer é mostrar com que peças o Tigre conta hoje, pelo <a href="/elenco">elenco 2027</a>, e como elas se encaixam na ideia de jogo que levou o time ao título da Série B.</p>
<div class="m-painel">
  <h3>Um time possível do Tigre, na leitura do portal</h3>
  <p class="m-ficha">Jordi; Madson, Jefferson Maciel, Eduardo Brock e Sander; Luís Oyama, Léo Naldi e Matheus Bianqui; Diego Galo, Carlos Eduardo e Perotti.</p>
  <p class="m-ficha-tec">Exercício do portal com os jogadores do elenco atual. Não é escalação divulgada pelo clube nem por outro veículo.</p>
</div>
<p>O exercício parte da espinha dorsal do título: Jordi no gol, Madson e Sander nas laterais, Oyama e Bianqui no meio. As mudanças estão onde o elenco mais perdeu. Na zaga, sai Carlinhos, que voltou ao Noroeste, e Jefferson Maciel aparece como opção natural ao lado de Brock, com Lucas Ribeiro, Kauan Alemão e Patrick na disputa. Patrick, aliás, é dúvida: segundo o Lance!, o São Paulo fez proposta formal pelo zagueiro. No ataque, sem o artilheiro Robson, que segundo a Placar recusou a renovação, Perotti e Carlos Eduardo são os reforços para a frente.</p>
<p>Do lado do Corinthians, com contratos terminando, um pedido de rescisão na Justiça, punições da Fifa e a nova diretoria chegando seis dias antes do jogo, o portal não arrisca nomes. O mais provável é que Seedorf só defina o time na semana da estreia.</p>

<h2>Análise: o que está em jogo em Itaquera</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Pelo lado do Tigre</h3>
    <p>É a estreia oficial do novo nome e da nova camisa, diante de um estádio cheio e de uma das maiores audiências que o clube pode ter numa primeira rodada. Um bom resultado vira cartão de visita da era FURIA. E o Tigre leva uma vantagem que não aparece na tabela: entra com um time que se conhece e com o técnico do título da Série B.</p>
  </div>
  <div class="m-painel">
    <h3>Pelo lado do Corinthians</h3>
    <p>Diretoria nova, elenco em mudança e a lembrança da eliminação em casa do Tigre em 2026. A estreia em casa pesa: o torcedor vai cobrar resposta imediata. Ao mesmo tempo, é o adversário com mais recursos, e jogar em Itaquera continua sendo um dos desafios mais duros do estado.</p>
  </div>
</div>
<p>Na leitura do portal, um empate fora de casa seria um bom começo para o Tigre, que recebe Capivariano e Red Bull Bragantino no Jorjão nas duas rodadas seguintes. Com 16 clubes numa tabela única e oito vagas nas quartas, os pontos em casa costumam decidir a classificação, e um tropeço em Itaquera não define nada. Mas, depois de eliminar o Corinthians em 2026, o torcedor tem direito de sonhar com mais.</p>
<p>Há também quem veja a estreia de outro jeito: para parte da torcida, o jogo é menos sobre os três pontos e mais sobre mostrar, logo na primeira rodada do ano, que o vice-campeão paulista não foi acaso. É essa a régua que o Tigre leva a São Paulo.</p>
<p>No dia seguinte, domingo, a base do Tigre fecha a fase de grupos da Copinha contra o Ji-Paraná, às 15h, em Jaú. Vai ser um dia cheio para quem é aurinegro.</p>

<h2>Jogue com o portal</h2>
<p>No <a href="/tigre-fc">Tigre FC</a>, o jogo do portal, você monta o seu time para a primeira rodada do Paulistão e crava o placar de Corinthians x FURIA Novorizontino antes do prazo. A <a href="/jogo/paulistao-2027-r1-corinthians">página do jogo</a> reúne a ficha e o acompanhamento, e os oito jogos da primeira fase estão na <a href="/tabela">Tabela</a>.</p>
`;

const COPINHA_JAU = `
<p class="m-credito">Serviço · Copa São Paulo de Futebol Júnior 2027</p>

<p>Enquanto o time principal se prepara para a estreia no Paulistão, a base do FURIA Novorizontino já tem endereço para começar 2027: <strong>Jaú</strong>. O Tigre está no <strong>grupo 11 da Copa São Paulo de Futebol Júnior</strong>, a Copinha, ao lado do dono da casa XV de Jaú, do Bahia e do Ji-Paraná, de Rondônia. Este guia reúne a tabela, o caminho de Novo Horizonte até lá, onde dormir, como funcionou a entrada nas últimas edições e onde assistir.</p>

<div class="m-stats">
  <div><b>3</b><span>jogos na fase de grupos</span></div>
  <div><b>~123 km</b><span>de Novo Horizonte</span></div>
  <div><b>25/01</b><span>final no Pacaembu</span></div>
</div>

<h2>Os jogos do Tigre no grupo 11</h2>
<table class="m-tabela">
  <thead><tr><th>Data</th><th>Horário</th><th>Jogo</th></tr></thead>
  <tbody>
    <tr><td>Seg, 04/01</td><td>21h</td><td>Bahia x <b>Novorizontino</b></td></tr>
    <tr><td>Qui, 07/01</td><td>19h</td><td>XV de Jaú x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>Dom, 10/01</td><td>15h</td><td><b>Novorizontino</b> x Ji-Paraná</td></tr>
  </tbody>
</table>
<p>Datas e horários são os da tabela detalhada da Federação Paulista de Futebol, reproduzida pelo Futebol Interior. Os outros jogos do grupo são XV de Jaú x Ji-Paraná (04/01, 18h45), Ji-Paraná x Bahia (07/01, 16h45) e XV de Jaú x Bahia (10/01, 17h15).</p>

<h2>Como funciona a Copinha 2027</h2>
<p>São <strong>128 clubes em 32 grupos de quatro</strong>. Cada time enfrenta os outros três do grupo uma vez, e os <strong>dois primeiros avançam</strong>. A partir daí, tudo é mata-mata em jogo único. Segundo o site AtletaPro, empate vai direto para os pênaltis, sem prorrogação, e o árbitro de vídeo entra a partir das semifinais. A abertura é em 2 de janeiro, em São José do Rio Preto, e a <strong>final está marcada para 25 de janeiro, no Pacaembu</strong>, no aniversário da cidade de São Paulo.</p>

<div class="m-painel">
  <h3>Atenção ao domingo, 10 de janeiro</h3>
  <p>O último jogo do Tigre no grupo cai no mesmo dia da estreia do time principal no Paulistão, contra o Corinthians, em Itaquera. A FPF ainda não divulgou o horário do jogo do profissional. Quem pensa em ver as duas partidas precisa esperar essa definição.</p>
</div>

<h2>Como chegar a Jaú</h2>
<p>De Novo Horizonte a Jaú são <strong>cerca de 123 km de estrada</strong>, segundo a calculadora de distâncias DistanceCalculator. Na estimativa do portal, conte com uma hora e meia de viagem ou mais. Confira o caminho no aplicativo de mapas antes de sair, porque obras e desvios mudam o tempo de viagem.</p>
<p>Os jogos em Jaú são disputados no <strong>Estádio Zezinho Magalhães, o Jauzão</strong>, casa do XV de Jaú, que recebeu a Copinha nas últimas edições. O jornal Diário do Norte, de Rondônia, informa que o Ji-Paraná vai jogar a fase de grupos lá. A FPF ainda não detalhou o estádio de cada partida, então vale conferir na semana do jogo.</p>

<h2>Onde dormir</h2>
<p>Dois dos três jogos do Tigre são à noite (21h e 19h). Quem não quer pegar estrada de madrugada tem opções novas em Jaú:</p>
<div class="m-duo">
  <div class="m-painel">
    <h3>Transamerica Fit Jaú</h3>
    <p>Começou a operar em setembro de 2026, no contorno rodoviário da cidade, com 51 apartamentos, segundo o site Brasilturis.</p>
  </div>
  <div class="m-painel">
    <h3>ibis Jaú</h3>
    <p>A rede anunciou em julho de 2026 um hotel com mais de 140 quartos na cidade, segundo a Panrotas. A data de abertura não foi informada; confirme antes de reservar.</p>
  </div>
</div>
<p>Jaú também tem hotéis de rede local que aparecem nos sites de reserva. Na semana da Copinha, com delegações de quatro clubes na cidade, a procura sobe: reservar com antecedência é o conselho de sempre.</p>

<h2>Ingresso: como foi nas últimas edições</h2>
<p>A FPF ainda não divulgou as regras de entrada da Copinha 2027. Na edição de 2026, segundo o XV de Jaú, a entrada no Jauzão foi <strong>gratuita, com retirada antecipada e online</strong> na plataforma oficial da federação, com <strong>cadastro facial obrigatório</strong>, escolha de setor (mandante ou visitante) e até cinco ingressos por cadastro. O clube da casa também pedia a doação de 1 kg de alimento não perecível. O portal atualiza o torcedor com uma nova matéria assim que a regra de 2027 sair.</p>

<h2>Onde assistir</h2>
<p>A Copinha 2027 vai passar na <strong>Record</strong>, com pelo menos quatro jogos, incluindo semifinais e final, na <strong>XSports</strong>, com 56 jogos e sinal também no YouTube, na <strong>CazéTV</strong> e no <strong>Canal do Paulistão</strong>, segundo o AtletaPro. A FPF ainda vai divulgar qual emissora mostra cada jogo.</p>

<h2>Análise: por que acompanhar</h2>
<p>A Copinha é a vitrine mais vista da base no país, e chega num momento especial para o clube: o primeiro ano de Série A. Um Tigre competitivo em Jaú ajuda a mostrar que o projeto não se resume ao time principal. E um grupo com Bahia, clube de Série A com estrutura de base forte, e com o dono da casa, empurrado pela torcida, vai exigir. Passar em primeiro ou segundo é o objetivo mínimo para quem quer ser levado a sério.</p>
<p>Por respeito às regras do portal, esta cobertura não vai publicar nomes ou fotos de atletas menores de idade.</p>
`;

const ESTREIA_ITAQUERA = `
<p class="m-credito">Serviço · guia para a estreia do FURIA Novorizontino no Paulistão 2027</p>

<p>O primeiro jogo oficial da era FURIA Novorizontino tem data e endereço: <strong>sábado, 9 de janeiro de 2027, às 16h, contra o Corinthians, na Arena de Itaquera</strong>, em São Paulo. A data e o horário são da tabela detalhada que a Federação Paulista de Futebol divulgou em 22 de dezembro; a tabela anterior previa o domingo, dia 10. É a estreia do novo nome, da nova camisa e do elenco que vai disputar a primeira Série A da história do clube. Para quem pensa em sair de Novo Horizonte e estar lá, o portal reuniu o caminho, o transporte na capital e o que ainda falta ser divulgado.</p>

<div class="m-stats">
  <div><b>09/01</b><span>sábado, 16h</span></div>
  <div><b>~410 km</b><span>de Novo Horizonte</span></div>
  <div><b>Linha 3</b><span>Vermelha do metrô</span></div>
</div>

<h2>O que ainda não foi divulgado</h2>
<div class="m-painel">
  <h3>Antes de planejar, saiba</h3>
  <p>O Corinthians ainda não abriu a <b>venda de ingressos</b> nem informou o setor e a carga para a torcida visitante. O portal publica uma nova matéria assim que essas informações saírem.</p>
</div>

<h2>De carro</h2>
<p>De Novo Horizonte à capital são <strong>cerca de 410 km</strong>, com <strong>sete praças de pedágio</strong>, segundo o guia de estradas EmSampa. Confira o caminho no aplicativo de mapas antes de sair. A Arena fica na zona leste, do outro lado da cidade para quem chega pela Bandeirantes, então conte com o trânsito da Marginal e da Radial Leste num sábado de jogo.</p>
<p>Segundo o Lance!, os estacionamentos da Arena ficam nos bolsões E2/E3, E4 e E5, com acesso pela Avenida Miguel Ignácio Curi. Em dia de jogo grande, a orientação é chegar cedo.</p>

<h2>De ônibus e metrô</h2>
<p>A Piracicabana liga a rodoviária de Novo Horizonte ao <strong>Terminal Tietê</strong>. Na consulta feita pelo portal em 14 de dezembro, eram três saídas diretas por dia, com a viagem mais rápida em cerca de 7h20. Do Tietê, o caminho é de metrô: Linha 1-Azul até a estação Sé e, de lá, Linha 3-Vermelha até a última parada, <strong>Corinthians-Itaquera</strong>. A estação também recebe a Linha 11-Coral da CPTM. Segundo o Lance!, a caminhada até o estádio leva de 10 a 15 minutos.</p>
<p>Atenção à volta: um jogo às 16h, numa viagem de mais de sete horas, pode exigir pernoite na capital. Confira o horário do último ônibus antes de comprar a passagem.</p>

<h2>Onde fica a Arena</h2>
<p>O endereço é <strong>Avenida Miguel Ignácio Curi, 111, Itaquera</strong>. Segundo o guia do Lance!, o estádio tem portões nos quatro lados: oeste (A, B e D), leste (H a N), norte (O, P e Q, das organizadas cadastradas na FPF) e sul (E e F). O setor e o portão da torcida visitante vão constar no anúncio de ingressos.</p>

<h2>Caravana: vale organizar?</h2>
<p>Com mais de 400 km de estrada e a volta no mesmo dia, a forma mais prática de levar a torcida de Novo Horizonte a Itaquera costuma ser a caravana. Se você está organizando uma caravana, mande para o portal: a gente divulga.</p>

<h2>Análise: o peso da estreia</h2>
<p>Estrear contra o Corinthians, fora de casa, é ao mesmo tempo um teste duro e uma vitrine enorme. É o jogo de maior audiência que o Tigre pode ter na primeira rodada, com o novo nome e a nova camisa diante de um estádio cheio. Um bom resultado em Itaquera dá confiança para a sequência de dois jogos no Jorjão (Capivariano no dia 12, às 19h, e Red Bull Bragantino no dia 16, às 17h). Um tropeço, por outro lado, não define nada: o vice-campeão paulista de 2026 sabe que o Paulistão se decide nas oito rodadas, e não na primeira.</p>
<p>No dia seguinte, domingo, 10 de janeiro, a base do Tigre fecha a fase de grupos da Copinha contra o Ji-Paraná, em Jaú. Vai ser um fim de semana cheio para quem é aurinegro.</p>
`;

const PAULISTAO_TABELA = `
<p class="m-credito">Paulistão 2027 · tabela da primeira fase divulgada pela Federação Paulista de Futebol</p>

<p>Faltam três semanas para o FURIA Novorizontino estrear com o novo nome. O Tigre do Vale, <strong>vice-campeão paulista de 2026</strong>, já conhece os oito adversários da primeira fase do Paulistão 2027: quatro jogos no Jorjão e quatro fora de casa, com o Corinthians logo na estreia e o São Paulo fechando a fase. O portal analisa a tabela, o formato e onde o campeonato vai ser decidido.</p>

<div class="m-stats">
  <div><b>8</b><span>jogos na 1ª fase</span></div>
  <div><b>4</b><span>no Jorjão</span></div>
  <div><b>8</b><span>vagas nas quartas</span></div>
</div>

<h2>A tabela do Tigre</h2>
<table class="m-tabela">
  <thead><tr><th>Rodada</th><th>Data</th><th>Jogo</th></tr></thead>
  <tbody>
    <tr><td>1ª</td><td>Dom, 10/01</td><td>Corinthians x <b>FURIA Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>2ª</td><td>Qua, 13/01</td><td><b>FURIA Novorizontino</b> x Capivariano</td></tr>
    <tr class="m-destaque"><td>3ª</td><td>Dom, 17/01</td><td><b>FURIA Novorizontino</b> x Red Bull Bragantino</td></tr>
    <tr><td>4ª</td><td>Qua, 20/01</td><td>São Bernardo x <b>FURIA Novorizontino</b></td></tr>
    <tr><td>5ª</td><td>Dom, 24/01</td><td>Botafogo-SP x <b>FURIA Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>6ª</td><td>Dom, 31/01</td><td><b>FURIA Novorizontino</b> x Portuguesa</td></tr>
    <tr><td>7ª</td><td>Sáb, 06/02</td><td>Juventus x <b>FURIA Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>8ª</td><td>Dom, 14/02</td><td><b>FURIA Novorizontino</b> x São Paulo</td></tr>
  </tbody>
</table>
<p>Em destaque, os jogos no Jorjão. Os horários e as transmissões ainda vão ser definidos pela FPF; cada partida tem a sua página no portal, que é atualizada quando eles saírem.</p>

<h2>Como funciona o campeonato</h2>
<p>Segundo a Gazeta Esportiva, o Paulistão 2027 mantém o formato de 2026. São <strong>16 clubes divididos em quatro potes</strong>. Cada um faz oito jogos na primeira fase: três contra times do próprio pote e cinco contra clubes de outros potes, definidos em sorteio dirigido. Apesar dos potes, a classificação é uma <strong>tabela única com os 16 clubes</strong>.</p>
<ul>
  <li><strong>Os oito primeiros</strong> vão às quartas de final, que cruzam 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º, em jogo único com mando da melhor campanha.</li>
  <li><strong>Os dois últimos</strong> caem para a Série A2 de 2028.</li>
  <li><strong>A final</strong> está prevista para 7 de março. A FPF ainda tenta voltar à decisão em dois jogos, como em 2026, mas o formato não foi fechado.</li>
</ul>
<p>Outra mudança: os intervalos vão ter <strong>18 minutos</strong>, e não mais 15.</p>

<h2>Jogo a jogo: a leitura do portal</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Largada pesada</h3>
    <p>Corinthians fora, Capivariano e Red Bull Bragantino em casa: três jogos em oito dias, logo depois da pré-temporada. É onde a preparação física vai ser testada de verdade.</p>
  </div>
  <div class="m-painel">
    <h3>Meio de tabela fora de casa</h3>
    <p>São Bernardo e Botafogo-SP, em sequência e longe do Jorjão, são o trecho em que a campanha costuma ganhar ou perder fôlego. Pontuar fora aqui vale como vitória.</p>
  </div>
</div>
<div class="m-duo">
  <div class="m-painel">
    <h3>Portuguesa no Jorjão</h3>
    <p>Na sexta rodada, o jogo em casa contra a Lusa tem cara de confronto direto pela classificação. Com 16 clubes e oito vagas, é o tipo de partida que define o mata-mata.</p>
  </div>
  <div class="m-painel">
    <h3>São Paulo na despedida</h3>
    <p>A última rodada traz um grande da capital ao Jorjão. Se a classificação estiver encaminhada, vira jogo de briga por mando nas quartas; se não estiver, vira final antecipada.</p>
  </div>
</div>

<h2>Análise: o que esperar do Tigre</h2>
<p>O FURIA Novorizontino chega ao Paulistão com o título da Série B e o vice estadual de 2026 nas costas. Isso muda o olhar dos adversários: o Tigre deixou de ser surpresa. Por outro lado, o calendário de 2027 é o mais cheio da história do clube, com Paulistão, Copa do Brasil e a primeira Série A. A tendência é Enderson Moreira usar o estadual para dar minutos aos reforços e encontrar o time-base para o Brasileirão, sem abrir mão de classificar.</p>
<p>Na conta do portal, quatro vitórias em casa e alguns pontos fora devem bastar para ficar entre os oito, mas, num campeonato curto, cada tropeço no Jorjão pesa o dobro. A meta realista é a classificação; a meta do torcedor, depois de 2026, é voltar à final.</p>

<p>Vai ao Jorjão? Leia o guia de <a href="/noticias/como-chegar-novo-horizonte-jorjao-carro-onibus-aviao">como chegar a Novo Horizonte</a> e de <a href="/noticias/onde-se-hospedar-novo-horizonte-jogo-jorjao-catanduva-rio-preto">onde se hospedar</a>. A tabela completa e as páginas de cada jogo estão em <a href="/tabela">Tabela</a>.</p>
`;

const ELENCO_POR_SETOR = `
<p class="m-credito">Elenco 2027 · com informações oficiais do FURIA Novorizontino e da imprensa, sempre com a fonte</p>

<p>A três semanas da estreia no Paulistão, o elenco do FURIA Novorizontino já tem outra cara. Catorze jogadores do elenco de 2026 não ficam, chegaram cinco reforços oficiais, quatro renovaram e um voltou de empréstimo, enquanto o mercado ainda mexe na defesa e no ataque. O portal passou o elenco a limpo, setor por setor, para mostrar onde o Tigre está pronto e onde ainda faltam peças.</p>

<div class="m-stats">
  <div><b>5</b><span>reforços oficiais</span></div>
  <div><b>4</b><span>renovações</span></div>
  <div><b>14</b><span>saídas confirmadas</span></div>
</div>

<h2>Gol</h2>
<p>O setor que menos mudou. <strong>Jordi</strong>, <strong>César</strong> e <strong>João Scapin</strong> são os nomes do setor na base de contratos do portal, embora o vínculo de Scapin termine em dezembro e a situação dele ainda não tenha sido divulgada. O clube não anunciou contratação de goleiro até aqui. É a posição em que o Tigre mais aposta na continuidade.</p>

<h2>Laterais</h2>
<p>Os dois lados renovaram: <strong>Madson</strong> e <strong>Sander</strong> tiveram os contratos estendidos, segundo o clube. Pela esquerda, chegou também <strong>Marcelo Hermes</strong>, um dos reforços que já estavam no grupo na reapresentação. Uma peça a mais para os lados não seria surpresa num ano de três competições.</p>

<h2>Zaga</h2>
<p>O setor mais movimentado. Chegaram <strong>Jefferson Maciel</strong> e <strong>Lucas Ribeiro</strong>, ex-Goiás. Voltou <strong>Kauan Alemão</strong>, que defendeu o Athletico-PR por empréstimo, e seguem <strong>Patrick</strong> e <strong>Eduardo Brock</strong>. Saiu Carlinhos, de volta ao Noroeste. Patrick, porém, deve sair: segundo a ESPN, a venda ao São Paulo está encaminhada, em duas parcelas, e falta a assinatura. Não há anúncio oficial. Os detalhes estão <a href="/noticias/patrick-sao-paulo-encaminhado-valores-furia-novorizontino">nesta matéria</a>.</p>

<h2>Volantes e meio-campo</h2>
<p>A principal notícia foi a renovação de <strong>Léo Naldi</strong>, que, na base de contratos do portal, tem vínculo até 2029. <strong>Luís Oyama</strong>, também renovado, e <strong>Juninho</strong> seguem no grupo. No meio mais ofensivo estão <strong>Diego Galo</strong> e <strong>Tavinho</strong>. <strong>Matheus Bianqui</strong> tem contrato até dezembro na base do portal, e a situação dele ainda não foi divulgada.</p>
<p>A grande perda é <strong>Rômulo</strong>, camisa 10 do acesso, que tem contrato com o Palmeiras e não fica, como o executivo Edgard Montemor confirmou no site oficial, na sexta (18). Para o setor, o ge informou que o meia <strong>Eduardo</strong> e o volante <strong>Neto Moura</strong>, ambos do Mirassol, <a href="/noticias/eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados">estão encaminhados</a>. O clube ainda não anunciou nenhum dos dois.</p>

<h2>Ataque</h2>
<p>Foi onde a reformulação mais pesou. O artilheiro <strong>Robson</strong> não fica: segundo Montemor, no site oficial, não houve acordo financeiro. Para repor, chegaram <strong>Carlos Eduardo</strong> e <strong>Perotti</strong>, e renovou <strong>Ronald Barcellos</strong>. Em entrevista exclusiva ao portal, o executivo Edgard Montemor avisou: "A gente deve trazer dois centroavantes". Segundo o Bolavip, o Tigre também passou a ter prioridade pelo empréstimo do atacante <a href="/noticias/gui-negao-prioridade-furia-novorizontino-opcao-compra-inter-goztepe">Gui Negão</a>, do Corinthians, mas nada está fechado.</p>

<div class="m-painel">
  <h3>E Dedo e Leleti?</h3>
  <p>Os campeões da Kings League treinam com o elenco desde 17 de dezembro, mas o clube não divulgou contrato nem inscrição. Por enquanto, fazem a pré-temporada com o grupo.</p>
</div>

<h2>Quem chegou, quem renovou, quem saiu</h2>
<table class="m-tabela">
  <thead><tr><th>Movimento</th><th>Jogadores</th></tr></thead>
  <tbody>
    <tr><td>Chegaram</td><td>Jefferson Maciel, Lucas Ribeiro, Marcelo Hermes, Carlos Eduardo, Perotti</td></tr>
    <tr><td>Voltou</td><td>Kauan Alemão (Athletico-PR)</td></tr>
    <tr><td>Renovaram</td><td>Léo Naldi, Ronald Barcellos, Madson, Sander</td></tr>
    <tr><td>Saíram (Placar)</td><td>Alvariño, Nicolas Careca, Hélio Borges, Carlinhos, Diego Mathias, Maykon Jesus, Carlão, Vinícius Paiva, Titi Ortiz, Jhilmar Lora</td></tr>
    <tr><td>Não ficam (clube, 18/12)</td><td>Rômulo (volta ao Palmeiras) e Robson</td></tr>
    <tr><td>Despediram-se</td><td>Marlon, depois de quatro temporadas, e Renato Palm, que encerrou a carreira</td></tr>
    <tr><td>Encaminhados (imprensa)</td><td>Chegadas: Eduardo e Neto Moura, do Mirassol. Saída: Patrick, para o São Paulo</td></tr>
  </tbody>
</table>

<h2>Análise: onde ainda faltam peças</h2>
<p>Na leitura do portal, o elenco tem base para o Paulistão, mas ainda não tem tamanho de Série A. Três pontos merecem atenção:</p>
<ol>
  <li><strong>Centroavante:</strong> sem Robson, o próprio executivo fala em dois nomes para a posição.</li>
  <li><strong>Zaga:</strong> se a venda de Patrick for assinada, o setor vai perder um titular com 116 jogos pelo clube, e a dupla da estreia pode ser quase toda nova.</li>
  <li><strong>Profundidade:</strong> com Paulistão, Copa do Brasil e Série A, o Tigre vai precisar de mais opções do que o elenco que subiu.</li>
</ol>
<p>A boa notícia é que boa parte da espinha dorsal do título foi mantida, junto com o técnico Enderson Moreira. Com reforços pontuais, o Tigre chega a janeiro como um time que se conhece, e isso, num campeonato curto como o Paulistão, vale muito.</p>
`;

const FURIA_VISITA_UNIFORMES = `
<p class="m-credito">Clube · apuração do Portal O Novorizontino</p>

<p>A camisa que o torcedor do Tigre viu pela primeira vez na noite de 11 de dezembro está entrando na reta final, e uma parte importante desse trabalho vai acontecer em Novo Horizonte. O <strong>Portal O Novorizontino apurou</strong> que integrantes da <strong>FURIA</strong>, a empresa que assumiu a operação comercial do clube e deu o novo nome ao time, vão estar na cidade na próxima semana para tratar dos uniformes de 2027 com um <strong>fornecedor local</strong>.</p>

<p>Segundo a apuração, esse fornecedor vai ser o responsável por aplicar os <strong>patches dos patrocinadores</strong> nas camisas, e a aplicação vai acontecer aos poucos, <strong>à medida que os acordos de patrocínio forem fechados</strong>. As camisas em si, ainda de acordo com o que o portal apurou, provavelmente já estão em fase final de produção, mas sem as marcas dos patrocinadores.</p>

<div class="m-painel">
  <h3>O que o portal apurou</h3>
  <p><b>Visita:</b> integrantes da FURIA em Novo Horizonte na semana que vem. <b>Pauta:</b> os uniformes de 2027. <b>Fornecedor local:</b> vai aplicar os patches dos patrocinadores conforme os contratos forem assinados. <b>Camisas:</b> devem estar quase prontas, ainda sem as marcas. O portal não divulga, por enquanto, o nome da empresa nem quem vem da FURIA.</p>
</div>

<h2>Por que patch, e não camisa pronta</h2>
<p>O modelo faz sentido para o momento que o clube vive. Uma camisa de futebol costuma sair da fábrica com todas as marcas já estampadas. Quando ainda há espaços em negociação, essa conta não fecha: cada novo patrocinador exigiria um lote novo ou deixaria um lote inteiro desatualizado. Com o patch aplicado depois, a camisa pode ficar pronta antes, e cada marca entra no uniforme no dia em que o contrato for assinado.</p>
<p>É também um sinal de que a <strong>FURIA vai seguir negociando espaços</strong> no uniforme ao longo da temporada. Nas imagens oficiais divulgadas pelo clube, a camisa de 2027 já traz a <strong>Trident</strong> no centro do peito, a <strong>Canção</strong> nos dois lados do alto do peito e a <strong>Logitech</strong> nas costas, acima do número, com a <strong>Physicus</strong> como fornecedora de material esportivo. O patrocínio da Canção foi anunciado para o <strong>Paulistão de 2027</strong>, segundo a Máquina do Esporte, o que reforça a ideia de um uniforme que vai mudar de acordo com a competição e com os acordos que forem chegando.</p>

<figure>
  <img src="/img/materias/uniforme-1-2027.webp" alt="Uniforme 1 do FURIA Novorizontino 2027, camisa listrada amarela e preta com Trident, Canção, Physicus e Logitech, frente e costas, e calção escuro" loading="lazy">
  <figcaption>O uniforme 1 de 2027 nas imagens oficiais, com as marcas já anunciadas · Divulgação/FURIA Novorizontino</figcaption>
</figure>

<h2>Onde os patches costumam entrar</h2>
<p>Na camisa apresentada, os espaços mais nobres já estão ocupados. Ficam livres pontos que, no futebol brasileiro, costumam receber patrocinadores secundários: as <strong>mangas</strong>, a parte de baixo da frente, a <strong>barra das costas</strong> e o <strong>calção</strong>. Quais desses espaços vão ser vendidos, e para quem, a FURIA ainda não anunciou. Na capa desta matéria, os círculos amarelos marcam alguns desses pontos apenas como ilustração.</p>

<h2>Novo Horizonte dentro da camisa</h2>
<p>Se a apuração se confirmar como o portal ouviu, a cidade ganha mais um papel no manto de 2027. A participação local já vinha desde a criação: segundo a Tribuna de Jundiaí, em reportagem de 12 de dezembro, o desenvolvimento inicial foi feito pelo marketing da FURIA, e a etapa final teve um processo colaborativo com <strong>designers de Novo Horizonte</strong>, estudantes, influenciadores locais e torcedores. O portal contou essa história em <a href="/noticias/camisa-furia-novorizontino-2027-torcedores-cocriacao">matéria sobre a cocriação da camisa</a>.</p>
<p>Agora, o acabamento também deve passar por mãos da cidade. Na apresentação da cocriação, Akkari, da FURIA, disse que o objetivo é construir o FURIA Novorizontino junto com as pessoas que fazem parte da história dos dois clubes. Ter um fornecedor local cuidando dos patches vai na mesma linha e aproxima a marca do torcedor que vê a camisa nascer na própria cidade. Para quem trabalha com estamparia e personalização em Novo Horizonte, é uma vitrine rara: a camisa de um clube da Série A do Brasileirão.</p>

<h2>E a venda da camisa?</h2>
<p>A pergunta que a torcida mais faz continua sem data exata. No release oficial das camisas, o clube informou que os uniformes vão estar à venda <strong>ainda em dezembro, nas lojas autorizadas</strong>, sem preço nem lista de lojas. O portal reuniu tudo o que se sabe em <a href="/noticias/onde-comprar-camisa-furia-novorizontino-2027-loja-online-preco">onde comprar a camisa 2027</a>. A apuração desta matéria não muda essa promessa, mas ajuda a entender o que pode estar por trás do ritmo: uma camisa pronta e um uniforme que vai ganhando marcas aos poucos.</p>

<div class="m-painel">
  <h3>O que ainda falta saber</h3>
  <p>Quem da FURIA vem a Novo Horizonte e em que dia. Quais espaços da camisa vão ser negociados e com quais marcas. Se a camisa vendida ao torcedor vai trazer os mesmos patches do uniforme de jogo. E quando, de fato, a venda começa.</p>
</div>

<h2>Análise: o uniforme como vitrine em construção</h2>
<p>Na leitura do portal, o modelo de patches diz muito sobre a estratégia da FURIA no futebol. A empresa chegou com experiência em transformar camisa em produto de marca nos esports e entra no Paulistão com o peito já vendido para uma multinacional. Deixar parte do uniforme aberto, e preparado para receber novas marcas rapidamente, é uma forma de aproveitar o interesse que a estreia na Série A pode gerar ao longo do ano.</p>
<p>Para o torcedor, a mudança é visível: a camisa da estreia contra o Corinthians, em 10 de janeiro, pode não ser exatamente a mesma do fim da temporada. Para Novo Horizonte, a notícia é boa: o clube que leva o nome da cidade para a elite vai ter parte do seu uniforme finalizada aqui. O portal vai acompanhar a visita e trazer novidades assim que houver.</p>
`;

const DUPLA_MIRASSOL = `
<p class="m-credito">Mercado · informação do ge e do jornalista Lucas Rossafa, publicada em 18/12</p>

<p>O FURIA Novorizontino encaminhou a contratação de dois jogadores do Mirassol para a temporada 2027: o meia <strong>Eduardo</strong>, de 37 anos, artilheiro do time do Vale em 2026, e o volante <strong>Neto Moura</strong>, de 30, o jogador que mais vezes vestiu a camisa do Mirassol na história. As informações foram publicadas na sexta-feira (18) pelo jornalista Lucas Rossafa e pelo <strong>ge</strong>, e repercutidas por O Dia, FogãoNET e outros veículos. <strong>O clube ainda não anunciou nenhum dos dois.</strong></p>

<p>Se os acertos forem confirmados, o Tigre vai tirar do principal rival regional duas peças que ajudaram o Mirassol a viver a melhor fase da sua história, com o 4º lugar no Brasileirão de 2025 e a estreia na Libertadores em 2026. E vai somar experiência de Série A a um elenco que se prepara para a primeira temporada na elite.</p>

<div class="m-stats">
  <div><b>11</b><span>gols de Eduardo em 2026</span></div>
  <div><b>37</b><span>anos de Eduardo</span></div>
  <div><b>200</b><span>jogos de Neto Moura pelo Mirassol</span></div>
  <div><b>30</b><span>anos de Neto Moura</span></div>
</div>

<h2>O que se sabe até agora</h2>
<p>Os dois casos têm a mesma origem: contratos que terminam em dezembro e renovações que não aconteceram.</p>
<ul>
  <li><strong>Neto Moura:</strong> segundo o ge, o Mirassol tentou renovar, mas as partes não chegaram a um acordo salarial. O Novorizontino entrou na negociação e encaminhou o acerto para 2027.</li>
  <li><strong>Eduardo:</strong> também não teve o contrato renovado pelo Mirassol. Segundo o FogãoNET, que cita o ge, o acerto com o Tigre está encaminhado, com contrato até dezembro de 2027. O Dia também fala em vínculo de uma temporada.</li>
</ul>
<p>Nenhum veículo informou valores. Como os dois deixam o Mirassol ao fim do contrato, a tendência é que cheguem sem custo de transferência, o que combina com o que o executivo Edgard Montemor disse ao portal em <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">entrevista exclusiva</a>: o orçamento do Tigre para a Série A é "muito inferior" ao da maioria dos rivais.</p>

<div class="m-painel">
  <h3>Situação em 19/12</h3>
  <p><b>Acertos encaminhados</b>, segundo o ge. <b>Sem anúncio oficial</b> do FURIA Novorizontino. <b>Sem valores</b> divulgados.</p>
</div>

<h2>Quem é Eduardo</h2>
<p>Eduardo foi o artilheiro do Mirassol em 2026, com <strong>11 gols em 44 partidas</strong>, somando Brasileirão, Libertadores e Paulistão. Aos 37 anos, terminou a temporada como o jogador que mais balançou as redes num time que disputou três competições e se manteve na Série A, com o 15º lugar.</p>
<p>Antes do Mirassol, viveu o auge no Botafogo, onde foi <strong>campeão brasileiro e da Libertadores em 2024</strong>. O FogãoNET e o ge tratam Eduardo como meia; O Dia se refere a ele como atacante. Para o Novorizontino, um jogador que transita entre as duas funções e ainda termina o ano como artilheiro é exatamente o que o elenco perdeu.</p>

<h2>Quem é Neto Moura</h2>
<p>Neto Moura tem <strong>200 partidas pelo Mirassol</strong>, marca que faz dele o jogador com mais jogos na história do clube. Em 2026, entrou em campo 42 vezes, 34 delas como titular, segundo o ge.</p>
<p>Revelado pelo Sport, chegou ao Mirassol em 2019 para a disputa da Copa Paulista e ficou. Esteve no título da Série D de 2020, no acesso à elite, no 4º lugar do Brasileirão de 2025 e na estreia do clube na Libertadores. Antes, passou por América-MG, Vila Nova, Ponte Preta, Remo e Cruzeiro.</p>
<p>Os números mostram um volante de regularidade, o tipo de jogador que raramente aparece nos melhores momentos, mas quase sempre aparece na escalação.</p>

<h2>Onde os dois se encaixam no Tigre</h2>
<p>O elenco campeão da Série B perdeu peças importantes justamente no meio e no ataque. Rômulo, camisa 10 do acesso, voltou ao Palmeiras, dono dos direitos. Robson, artilheiro, não chegou a um acordo financeiro e deixou o clube, segundo o próprio Novorizontino. Marlon se despediu depois de quatro temporadas.</p>
<p>Para repor, o clube já anunciou cinco reforços: os zagueiros Jefferson Maciel (ex-Avaí) e Lucas Ribeiro (ex-Goiás), o lateral-esquerdo Marcelo Hermes (ex-Criciúma) e os atacantes Carlos Eduardo (ex-Mirassol) e Pedro Perotti (ex-Sport). No meio, a principal notícia até aqui foi a compra de Léo Naldi, que renovou até 2029.</p>
<p>Neto Moura chega para disputar posição com Naldi ou jogar ao lado dele, numa dupla de volantes de muito fôlego. Eduardo chega para o espaço que Rômulo deixou: o jogador que liga o meio ao ataque e que aparece para finalizar.</p>
<p>Há ainda um detalhe que chama atenção. Com Eduardo e Neto Moura, o Novorizontino vai ter três jogadores que estavam no Mirassol em 2026, já que Carlos Eduardo também veio de lá. Os três conhecem a Série A, o calor do interior paulista e o jeito de jogar de um clube de cidade pequena que compete com orçamento menor. É exatamente o perfil que Montemor descreveu.</p>

<h2>O que disse a diretoria</h2>
<p>O clube não se manifestou sobre os dois nomes. Mas, em entrevista publicada no site oficial na sexta-feira (18), Montemor deu pistas do tamanho da reformulação:</p>
<blockquote class="m-citacao">"Acredito que vamos ter de 11 a 12 nomes, nessa faixa, não tenho como cravar."</blockquote>
<p>Ele também disse que novos anúncios devem sair "nos próximos dias", ainda pensando no Paulistão. Na mesma entrevista, explicou o método, "Trabalhamos igual o ano de 2026, pegando bastante informação extracampo", e definiu o time que quer ver em campo: "Um time que não entrega uma derrota de forma nenhuma".</p>
<p>Se Eduardo e Neto Moura forem confirmados, o Tigre vai chegar a sete reforços, além do retorno do zagueiro Kauan Alemão, que estava emprestado ao Athletico-PR. Pela conta do próprio Montemor, ainda faltariam quatro ou cinco nomes.</p>

<h2>O mercado do Tigre até aqui</h2>
<table class="m-tabela">
  <thead><tr><th>Data</th><th>Movimento</th><th>Situação</th></tr></thead>
  <tbody>
    <tr><td>18/11</td><td>Edgard Montemor renova como executivo</td><td>Oficial</td></tr>
    <tr><td>30/11</td><td>Enderson Moreira renova como técnico</td><td>Oficial</td></tr>
    <tr><td>14/12</td><td>Jefferson Maciel e Carlos Eduardo chegam; Léo Naldi é comprado e renova até 2029</td><td>Oficial</td></tr>
    <tr><td>15/12</td><td>Lucas Ribeiro e Marcelo Hermes são anunciados</td><td>Oficial</td></tr>
    <tr><td>16/12</td><td>Pedro Perotti assina pré-contrato para 2027 e 2028</td><td>Oficial</td></tr>
    <tr><td>17/12</td><td>Tigre disputa Gui Negão, do Corinthians, com o Inter</td><td>Negociação, segundo a imprensa</td></tr>
    <tr class="m-destaque"><td>18/12</td><td><b>Eduardo e Neto Moura encaminhados</b></td><td><b>Acerto encaminhado, segundo o ge</b></td></tr>
  </tbody>
</table>
<p>Em um mês, o Novorizontino segurou o técnico e o executivo do acesso, manteve Léo Naldi e trocou quase todo o setor ofensivo. A dupla do Mirassol seria o primeiro movimento forte no meio-campo desde a saída de Rômulo.</p>

<h2>Os pontos de vista</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>A favor</h3>
    <p><b>Experiência de Série A:</b> os dois disputaram o Brasileirão de 2025 e de 2026 num time de orçamento modesto. <b>Gols e regularidade:</b> Eduardo fez 11 gols numa temporada de três competições; Neto Moura foi titular em 34 dos 42 jogos. <b>Custo:</b> chegam ao fim do contrato, sem taxa de transferência. <b>Adaptação rápida:</b> conhecem a região, o clima e o calendário do Paulistão.</p>
  </div>
  <div class="m-painel">
    <h3>Contra</h3>
    <p><b>Idade de Eduardo:</b> aos 37 anos, ele vai ser um dos jogadores mais velhos da Série A de 2027, numa temporada com Paulistão, Brasileirão e Copa do Brasil. <b>Contratos curtos:</b> o vínculo dele, segundo o ge, vai até dezembro de 2027. <b>Mesmo perfil:</b> três jogadores do mesmo clube ajudam na adaptação, mas repetem um time que terminou em 15º.</p>
  </div>
</div>

<h2>Análise do portal (opinião)</h2>
<p>Para o portal, a dupla do Mirassol é uma contratação coerente com o que o Novorizontino sempre fez: buscar jogadores experientes, que conhecem o futebol do interior e que chegam com fome de provar que ainda têm lenha para queimar. Foi assim que o Tigre montou o time do acesso.</p>
<p>Neto Moura é a aposta mais segura. Aos 30 anos, chega no auge físico, com história de regularidade e liderança num clube que, como o Novorizontino, cresceu degrau por degrau. Pode ser o parceiro ideal para Léo Naldi.</p>
<p>Eduardo é a aposta mais ousada, e também a mais interessante. Um jogador que foi artilheiro do time aos 37 anos e que ganhou a Libertadores há dois anos não é um veterano de despedida. Mas o Tigre vai precisar administrar a carga de jogos dele com cuidado, e não pode depender só dele para criar.</p>
<p>O recado mais importante, porém, é outro. Em 2026, o Mirassol era o vizinho que estava um degrau acima. Em 2027, os dois vão estar na Série A, e o Novorizontino vai buscar no rival justamente as peças que fizeram o Mirassol chegar lá. Para a torcida do Tigre, isso tem um sabor especial.</p>

<h2>O que vem agora</h2>
<p>O próximo passo é o anúncio oficial, que pode sair nos próximos dias, como sugeriu Montemor. O elenco segue em pré-temporada no CT Gino de Biasi, em Novo Horizonte, e a estreia vai ser em 10 de janeiro, contra o Corinthians, em Itaquera, pelo Paulistão.</p>
<p>O portal vai acompanhar. E você, torcedor: Eduardo e Neto Moura fazem o Tigre mais forte? Vote na enquete abaixo.</p>

<p class="m-credito">Fontes: ge e Lucas Rossafa (via Agência Razão e Jornal Opinião), FogãoNET citando o ge, O Dia, site oficial do FURIA Novorizontino. Fotos dos jogadores: reprodução.</p>
`;

const GUI_NEGAO_DISPUTA = `
<p class="m-credito">Mercado · informações de CNN Brasil, TMC, Meu Timão e Esporte News Mundo</p>

<p>O FURIA Novorizontino está numa queda de braço com o Internacional pelo atacante <strong>Gui Negão</strong>, de 19 anos, do Corinthians. Segundo a CNN Brasil, a TMC e o Meu Timão, os dois clubes já acertaram as bases salariais com o jogador, e a escolha agora está com a diretoria corintiana, que tinha a expectativa de definir o destino dele até o fim desta semana. <strong>Até a tarde deste sábado (19), nenhum dos três clubes havia anunciado acordo.</strong></p>

<p>Para o Tigre, que se prepara para a primeira temporada na Série A, a negociação é a mais ousada do mercado até aqui: um jovem campeão da Copa do Brasil, com contrato longo num clube grande e multa de R$ 140 milhões para o mercado nacional.</p>

<div class="m-stats">
  <div><b>19</b><span>anos</span></div>
  <div><b>48</b><span>jogos pelo Corinthians</span></div>
  <div><b>7</b><span>gols</span></div>
  <div><b>2030</b><span>fim do contrato</span></div>
</div>

<h2>Quem é Gui Negão</h2>
<p>Gui Negão tem 19 anos, <strong>48 jogos e 7 gols pelo Corinthians</strong>, segundo a CNN Brasil. Participou da campanha do título da Copa do Brasil de 2025 e tem contrato com o clube paulista até agosto de 2030. As multas rescisórias são de R$ 140 milhões para clubes brasileiros e de 100 milhões de euros para o exterior, segundo o Meu Timão.</p>
<p>No Corinthians, o entendimento, segundo a Rádio Bandeirantes, é que ele precisa de mais minutos para amadurecer. Daí a ideia de emprestá-lo em 2027.</p>

<h2>O que cada clube oferece</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>FURIA Novorizontino</h3>
    <p><b>Empréstimo de um ano</b>, com cerca de <b>R$ 1 milhão</b> ao Corinthians pela cessão (Pedro Ramiro, TMC e Meu Timão). <b>Opção de compra</b>, sem obrigação, e <b>salário de cerca de R$ 200 mil</b> por mês, ante os R$ 120 mil que ele recebe hoje (Esporte News Mundo). E a vitrine da <b>Série A</b>.</p>
  </div>
  <div class="m-painel">
    <h3>Internacional</h3>
    <p><b>Troca</b> com o meia Alan Patrick, de 35 anos, contrato até o fim de 2027 (Meu Timão). Empréstimo com <b>obrigação de compra de 4 milhões de euros</b>, cerca de R$ 24 milhões, se o atacante cumprir metas (Esporte News Mundo). O Inter vai jogar a <b>Série B</b> em 2027.</p>
  </div>
</div>
<p>Segundo o Meu Timão, o Novorizontino vê o cenário como avançado. Mas, segundo o Esporte News Mundo, o Corinthians prefere a proposta do Inter. O VAVEL, citando o Meu Timão, chegou a dizer na quinta (17) que o clube deu aval ao interesse colorado.</p>

<div class="m-painel">
  <h3>Situação em 19/12</h3>
  <p><b>Negociação aberta.</b> Corinthians e o jogador preferem o Inter, segundo a imprensa. <b>Nenhum anúncio</b> de Corinthians, Inter ou FURIA Novorizontino.</p>
</div>

<h2>O que pode decidir a disputa</h2>
<ol>
  <li><strong>Dinheiro no médio prazo:</strong> a obrigação de compra do Inter garante ao Corinthians uma venda futura, se as metas forem cumpridas. A proposta do Tigre traz dinheiro agora, R$ 1 milhão, mas deixa a compra como opção.</li>
  <li><strong>As punições da Fifa:</strong> o Corinthians tem dois transfer bans ativos na Fifa e uma suspensão cautelar de punições na CNRD. Segundo a TMC e o Meu Timão, isso pode travar uma troca: se o Corinthians receber Alan Patrick e não puder registrá-lo, a operação fica presa. A proposta do Tigre, só em dinheiro, não esbarra nesse problema. E o próprio Inter, segundo o Gávea News, ainda precisa resolver punições da Fifa que impedem a inscrição de jogadores.</li>
  <li><strong>O que o jogador quer:</strong> os dois clubes já acertaram salário com ele, segundo a TMC. O Novorizontino oferece mais salário e a Série A; o Inter oferece a camisa de um clube grande, ainda que na Série B. Segundo o Terra, que reproduz o Gávea News citando a CNN Brasil, o jogador prioriza o Inter, onde veria mais chance de ser titular com Jair Ventura, e o técnico do Corinthians, Clarence Seedorf, apoia a saída.</li>
</ol>

<h2>Por que o Tigre quer um atacante</h2>
<p>O Novorizontino perdeu o artilheiro Robson, que não chegou a um acordo financeiro para renovar, segundo o clube. Para repor, já anunciou Carlos Eduardo, ex-Mirassol, e Pedro Perotti, ex-Sport, que fez 18 gols em 2026, 15 deles na Série B, segundo a Gazeta Esportiva.</p>
<p>Em <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">entrevista exclusiva ao portal</a>, o executivo Edgard Montemor avisou: "A gente deve trazer dois centroavantes". No site oficial, na sexta (18), ele projetou de 11 a 12 reforços no total e disse que novos anúncios devem sair "nos próximos dias".</p>
<p>Gui Negão seria um nome de outro perfil: jovem, de clube grande e com margem para crescer, ao lado de atacantes experientes como Perotti e Carlos Eduardo.</p>

<h2>O Tigre já fez isso antes</h2>
<p>Apostar em jogador jovem de clube grande por empréstimo não é novidade em Novo Horizonte. O caso mais recente é o de Rômulo: emprestado pelo Palmeiras, ele foi o camisa 10 do acesso, com 12 gols e 10 assistências na campanha do título da Série B, segundo o ABC do ABC. No fim do ano, voltou ao Palmeiras, que agora usa o meia como moeda numa proposta pelo volante Danilo, do Botafogo.</p>
<p>O exemplo mostra os dois lados de um empréstimo. O Tigre ganha um jogador decisivo por uma temporada. Mas, se ele brilhar, quem lucra é o dono dos direitos, a não ser que a opção de compra seja viável. Por isso, no caso de Gui Negão, o valor dessa opção, que ainda não foi divulgado, é tão importante quanto o salário.</p>

<h2>Os pontos de vista</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Por que vale a pena</h3>
    <p><b>Potencial:</b> aos 19 anos, já tem título nacional e quase 50 jogos por um dos maiores clubes do país. <b>Custo controlado:</b> empréstimo de um ano, sem obrigação de compra. <b>Mensagem ao mercado:</b> disputar um jovem do Corinthians com o Inter mostra que a parceria com a FURIA aumentou o poder de atração do clube.</p>
  </div>
  <div class="m-painel">
    <h3>Por que pode não dar certo</h3>
    <p><b>Salário fora do padrão:</b> R$ 200 mil por mês seria alto para quem admite ter orçamento "muito inferior" ao da maioria da Série A, nas palavras de Montemor. <b>Pouco tempo de clube:</b> ele pode voltar ao Corinthians no fim de 2027. <b>Concorrência pesada:</b> a preferência, segundo a imprensa, é pelo Inter.</p>
  </div>
</div>

<h2>Análise do portal (opinião)</h2>
<p>Para o portal, o simples fato de o Novorizontino estar nessa disputa já diz muito sobre o novo momento do clube. Há um ano, era difícil imaginar o Tigre disputando um atacante do Corinthians, campeão da Copa do Brasil, com um clube do tamanho do Internacional, e oferecendo mais salário.</p>
<p>A proposta do Tigre é inteligente: sem troca, sem jogador envolvido e sem esbarrar no transfer ban, ela resolve o problema do Corinthians hoje. Se o Corinthians pensar no caixa de curto prazo e no risco de uma troca travada, o Tigre tem chance. Mas o cenário, hoje, é desfavorável: o Corinthians prefere o Inter e, segundo a imprensa, o próprio jogador também.</p>
<p>O lado preocupante é o salário. Se o valor de R$ 200 mil se confirmar, vai ser um salário alto para um clube que admite ter orçamento menor que o dos rivais, e ele vai precisar caber nas contas sem desequilibrar o vestiário.</p>
<p>Vencendo ou perdendo, a disputa por Gui Negão mostra que o Tigre de 2027 não quer só veteranos em busca de uma última chance. Quer também apostas com futuro.</p>

<h2>Um detalhe de calendário</h2>
<p>O Corinthians é justamente o primeiro adversário do Tigre em 2027: a estreia no Paulistão vai ser em 10 de janeiro, em Itaquera. Contratos de empréstimo costumam ter cláusula que impede o jogador de enfrentar o clube dono dos direitos, mas não há informação pública sobre isso neste caso.</p>

<h2>O que vem agora</h2>
<p>A decisão do Corinthians era esperada para o fim desta semana, segundo a TMC e o Meu Timão. Se houver anúncio de qualquer um dos clubes, o portal publica a definição em uma nova matéria. Enquanto isso, diga na enquete abaixo o que você acha.</p>

<p class="m-credito">Fontes: CNN Brasil, TMC, Meu Timão, Esporte News Mundo (Terra), Gávea News (Terra), VAVEL, Band, Gazeta Esportiva, ABC do ABC, site oficial do FURIA Novorizontino. Foto do jogador: reprodução.</p>
`;

const RETROSPECTO_19_RIVAIS = `
<p class="m-credito">Brasileirão Série A 2027 · levantamento do portal com dados do Transfermarkt e do ogol, conferidos em 20 de dezembro de 2026</p>

<p>A tabela da Série A 2027 já diz contra quem e quando o FURIA Novorizontino vai jogar. Faltava a outra metade da história: o que o Tigre já viveu contra cada um desses 19 adversários. O portal levantou o retrospecto confronto a confronto e o resultado é um mapa de contrastes. Há um freguês histórico, o <strong>Santos</strong>, que nunca venceu em Novo Horizonte. Há tabus pesados, como o do <strong>Palmeiras</strong>, que ganhou 9 dos 13 jogos. E há três rivais que o clube nunca enfrentou: <strong>Flamengo, Fluminense e Atlético-MG</strong>. A estreia, contra o Coritiba, no Jorjão, é contra um adversário que o Tigre ainda não conseguiu derrotar.</p>

<div class="m-stats">
  <div><b>16</b><span>rivais já enfrentados</span></div>
  <div><b>3</b><span>estreias absolutas</span></div>
  <div><b>104</b><span>jogos contra os 19</span></div>
  <div><b>7</b><span>vitórias sobre o Santos</span></div>
</div>

<div class="m-painel m-painel-nota">
  <h3>Como o portal fez a conta</h3>
  <p>Os números são do Grêmio Novorizontino atual, fundado em 2010. O antigo Grêmio Esportivo Novorizontino, de 1973 a 1999, é outra instituição, como contam a Agência Futebol Interior e o próprio portal, e por isso os jogos dele ficaram fora da conta (eles aparecem no quadro de memória, mais abaixo). A base é o Transfermarkt, que registra jogo a jogo, com data, competição e placar. Onde o Transfermarkt mistura partidas do clube antigo, o portal tirou esses jogos e conferiu o total com o ogol. Disputa por pênaltis conta como empate. No caso do Mirassol, as duas bases têm números diferentes, e o portal explica a diferença no trecho sobre o clássico regional.</p>
</div>

<h2>O quadro geral: o retrospecto contra os 19</h2>
<p>A tabela abaixo segue a ordem do primeiro turno. O aproveitamento é a porcentagem dos pontos disputados que o Tigre conquistou, com três pontos por vitória e um por empate.</p>

<table class="m-tabela">
  <thead><tr><th>Rival (rodadas)</th><th>Jogos</th><th>Resultado do Tigre</th><th>Aprov.</th></tr></thead>
  <tbody>
    <tr><td>Coritiba (1ª e 20ª)</td><td>4</td><td>0 vitórias, 3 empates e 1 derrota</td><td>25%</td></tr>
    <tr class="m-destaque"><td>Bahia (2ª e 21ª)</td><td>2</td><td>1 vitória, 1 empate e 0 derrotas</td><td>67%</td></tr>
    <tr class="m-destaque"><td>Santos (3ª e 22ª)</td><td>13</td><td>7 vitórias, 4 empates e 2 derrotas</td><td>64%</td></tr>
    <tr><td>Vasco (4ª e 23ª)</td><td>2</td><td>1 vitória, 0 empates e 1 derrota</td><td>50%</td></tr>
    <tr><td>Red Bull Bragantino (5ª e 24ª)</td><td>7</td><td>1 vitória, 2 empates e 4 derrotas</td><td>24%</td></tr>
    <tr><td>Corinthians (6ª e 25ª)</td><td>12</td><td>3 vitórias, 1 empate e 8 derrotas</td><td>28%</td></tr>
    <tr><td>Vitória (7ª e 26ª)</td><td>2</td><td>0 vitórias, 0 empates e 2 derrotas</td><td>0%</td></tr>
    <tr><td>Athletico-PR (8ª e 27ª)</td><td>2</td><td>1 vitória, 0 empates e 1 derrota</td><td>50%</td></tr>
    <tr class="m-destaque"><td>Mirassol (9ª e 28ª)*</td><td>18</td><td>7 vitórias, 9 empates e 2 derrotas</td><td>56%</td></tr>
    <tr><td>São Paulo (10ª e 29ª)</td><td>8</td><td>1 vitória, 4 empates e 3 derrotas</td><td>29%</td></tr>
    <tr><td>Palmeiras (11ª e 30ª)</td><td>13</td><td>2 vitórias, 2 empates e 9 derrotas</td><td>21%</td></tr>
    <tr><td>Fortaleza (12ª e 31ª)</td><td>2</td><td>1 vitória, 0 empates e 1 derrota</td><td>50%</td></tr>
    <tr><td>Fluminense (13ª e 32ª)</td><td>0</td><td colspan="2">Nunca se enfrentaram</td></tr>
    <tr class="m-destaque"><td>Vila Nova (14ª e 33ª)</td><td>10</td><td>4 vitórias, 4 empates e 2 derrotas</td><td>53%</td></tr>
    <tr><td>Flamengo (15ª e 34ª)</td><td>0</td><td colspan="2">Nunca se enfrentaram</td></tr>
    <tr><td>Grêmio (16ª e 35ª)</td><td>2</td><td>1 vitória, 0 empates e 1 derrota</td><td>50%</td></tr>
    <tr><td>Atlético-MG (17ª e 36ª)</td><td>0</td><td colspan="2">Nunca se enfrentaram</td></tr>
    <tr><td>Cruzeiro (18ª e 37ª)</td><td>2</td><td>0 vitórias, 0 empates e 2 derrotas</td><td>0%</td></tr>
    <tr><td>Juventude (19ª e 38ª)</td><td>5</td><td>2 vitórias, 1 empate e 2 derrotas</td><td>47%</td></tr>
  </tbody>
</table>
<p>Em destaque, os confrontos em que o Tigre tem mais da metade dos pontos. *Mirassol: números do ogol; o Transfermarkt registra 15 jogos, com 6 vitórias, 8 empates e 1 derrota. Fontes: Transfermarkt e ogol, com placares conferidos no ge, na ESPN e em outros veículos citados no texto.</p>

<p>Somados, são 104 jogos contra os 16 adversários já enfrentados, com 32 vitórias, 31 empates e 41 derrotas. É um saldo negativo, mas que esconde duas realidades bem diferentes: contra os clubes que dividiram a Série B com o Tigre, o equilíbrio é grande; contra os grandes de São Paulo, com exceção do Santos, a conta pesa contra.</p>

<h2>O freguês: o Santos nunca venceu em Novo Horizonte</h2>
<p>Nenhum dos 19 adversários tem um retrospecto tão ruim contra o Tigre quanto o Santos. Em 13 jogos, o Novorizontino venceu 7, empatou 4 e perdeu só 2, com 22 gols marcados e 17 sofridos. Pelos registros do Transfermarkt, em sete jogos em Novo Horizonte o Santos nunca saiu com a vitória: foram cinco vitórias do Tigre e dois empates.</p>
<p>A série tem capítulos recentes. Na Série B de 2024, os dois times se encontraram como rivais de divisão, e o Tigre venceu por 3 a 1 no Jorjão antes de empatar por 1 a 1 na Vila Belmiro. No Paulistão de 2026, o Santos venceu a primeira, por 2 a 1, na Vila, na estreia do estadual. A resposta veio nas quartas de final: o Novorizontino ganhou por 2 a 1, no Jorjão, com gol no último lance, e eliminou o Santos, segundo a Gazeta Esportiva e o BOL.</p>
<p>Na Série A, o reencontro vai ser logo na 3ª rodada, entre 10 e 11 de fevereiro, em Novo Horizonte. Na leitura do portal, é o jogo do começo do campeonato em que o histórico mais favorece o Tigre.</p>

<h2>Os tabus: Palmeiras, Corinthians e São Paulo</h2>
<p>O outro lado do mapa está nos três grandes da capital. Juntos, Palmeiras, Corinthians e São Paulo somam 33 jogos contra o Tigre, com só 6 vitórias do Novorizontino, 7 empates e 20 derrotas.</p>

<h3>Palmeiras: 9 derrotas em 13 jogos, mas a maior vitória da história do confronto é recente</h3>
<p>O Palmeiras é o adversário que mais venceu o Tigre: 9 vezes em 13 jogos, com 28 gols contra 10. Boa parte veio em mata-mata: o Palmeiras eliminou o Novorizontino nas quartas do Paulistão em 2017, 2018 e 2019, na semifinal de 2024 e na final de 2026. A final foi a mais dolorosa: depois de perder a ida por 1 a 0, fora de casa, o Tigre caiu por 2 a 1 no Jorjão, em 8 de março, sob muita chuva, com gols de Murilo e Vitor Roque, e o Palmeiras levantou a taça, segundo o ge e a Gazeta Esportiva.</p>
<p>O mesmo campeonato, porém, trouxe a maior vitória do Tigre na história do duelo: <strong>4 a 0 sobre o Palmeiras</strong>, no Jorjão, em 20 de janeiro de 2026, segundo a ESPN. E, em 2025, o Novorizontino já tinha vencido o Palmeiras fora de casa por 2 a 1, pelo registro do Transfermarkt. As duas vitórias do Tigre na série são das duas últimas temporadas. Na Série A, o jogo em casa é na 11ª rodada, em abril, e o de fora, na 30ª, em outubro.</p>

<h3>Corinthians: três vitórias, duas delas memoráveis</h3>
<p>Contra o Corinthians, são 12 jogos, com 3 vitórias do Tigre, 1 empate e 8 derrotas, e 7 gols marcados contra 13 sofridos. Os números são do Transfermarkt sem os jogos do clube antigo, e batem com o ogol. Duas das vitórias entraram para a história recente: os 3 a 1 em Itaquera, no Paulistão de 2024, e o 1 a 0 na semifinal de 2026, no Jorjão, que tirou o Corinthians da decisão. Em 2025, o Corinthians eliminou o Tigre na terceira fase da Copa do Brasil, com duas vitórias por 1 a 0, a segunda com gol no fim, como registrou o jornal O Regional.</p>
<p>O primeiro jogo da Série A vai ser na 6ª rodada, em São Paulo, em meados de março. Antes disso, os dois se enfrentam na estreia do Paulistão, em 10 de janeiro, em Itaquera, e o portal explica <a href="/noticias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar">como chegar a Itaquera</a>.</p>

<h3>São Paulo: uma vitória no tempo normal e uma classificação histórica</h3>
<p>Metade dos jogos contra o São Paulo terminou empatada. Em 8 jogos, foram 1 vitória, 4 empates e 3 derrotas, com 6 gols marcados e 11 sofridos no tempo normal. A única vitória em 90 minutos foi por 2 a 1, no Jorjão, em 2021. O jogo mais lembrado, porém, conta como empate: nas quartas do Paulistão de 2024, o Tigre segurou o 1 a 1 no Morumbis e venceu nos pênaltis por 5 a 4, segundo o ge. Em 2025, o São Paulo deu o troco nas quartas, com 1 a 0 em casa. Na Série A, o Tigre visita o São Paulo na 10ª rodada e recebe o rival na 29ª.</p>

<h2>Os vizinhos do interior: Mirassol e Bragantino</h2>
<h3>Mirassol: o rival mais enfrentado, com vantagem do Tigre</h3>
<p>Pelo levantamento do ogol, nenhum adversário da Série A enfrentou tanto o Tigre quanto o Mirassol, em 18 jogos, com 7 vitórias do Novorizontino, 9 empates e 2 do Mirassol. O Transfermarkt registra menos partidas, 15, com 6 vitórias do Tigre, 8 empates e 1 derrota. A diferença está nos jogos que cada base inclui, e o portal não encontrou uma terceira fonte para desempatar; o certo é que, nas duas, o Tigre tem larga vantagem.</p>
<p>Os jogos recentes mostram o equilíbrio. Na Série B de 2024, os dois empataram por 1 a 1 no Jorjão, e o Mirassol venceu a volta por 1 a 0, quebrando um jejum de seis anos sem ganhar do vizinho, como destacou o ge. No Paulistão de 2025, o Tigre venceu por 2 a 1 e garantiu vaga nas quartas, segundo a Band. Em 2026, o jogo terminou 1 a 1, em Mirassol, de acordo com a ESPN. Na Série A, o clássico regional vai ser na 9ª rodada, no Jorjão, e na 28ª, em Mirassol. O confronto ganha um tempero extra porque o Tigre está trazendo o meia Eduardo e o volante Neto Moura do rival, segundo o ge, como o portal contou <a href="/noticias/eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados">nesta matéria</a>.</p>

<h3>Red Bull Bragantino: uma vitória em sete jogos</h3>
<p>Contra o Bragantino, são 7 jogos, com 1 vitória do Tigre, 2 empates e 4 derrotas, e 4 gols marcados contra 12 sofridos, segundo o Transfermarkt e o ogol. A única vitória foi por 2 a 1, em Bragança Paulista, no Paulistão de 2025. O último encontro, em fevereiro de 2026, terminou 3 a 0 para o Bragantino. Na Série A, o primeiro duelo vai ser na 5ª rodada, no Jorjão, quando o campeonato voltar da pausa do Paulistão, em 10 ou 11 de março.</p>

<div class="m-painel m-painel-furia">
  <h3>Memória: a Final Caipira de 1990</h3>
  <p>Quem olha só o clube atual não vê o capítulo mais famoso entre Novo Horizonte e Bragança Paulista. Em 1990, o antigo Grêmio Esportivo Novorizontino decidiu o Paulistão com o Bragantino, na chamada Final Caipira. Segundo a Agência Futebol Interior, o Bragantino ficou com o título por ter feito a melhor campanha, porque os duelos entre os dois, na fase anterior e na própria final, terminaram empatados. O clube antigo foi extinto em 1999, e o Grêmio Novorizontino atual nasceu em 2010. Por isso, esses jogos não entram na conta da tabela acima, mas fazem parte da memória da cidade.</p>
</div>

<h2>Os velhos conhecidos da Série B</h2>
<p>Dez dos 19 adversários já cruzaram com o Tigre na Série B, entre 2022 e 2026. É aí que o retrospecto fica mais equilibrado.</p>

<h3>Coritiba, o rival da estreia: quatro jogos e nenhuma vitória</h3>
<p>O primeiro jogo da história do Tigre na Série A vai ser contra um adversário que ele ainda não venceu. Foram 4 jogos, todos pela Série B, com 3 empates e 1 derrota, e 3 gols marcados contra 4 sofridos, segundo o Transfermarkt. Em 2024, os dois empataram por 0 a 0 em Novo Horizonte e por 2 a 2 no Couto Pereira, num jogo em que o Tigre buscou o empate duas vezes e chegou à liderança da Série B, segundo a Gazeta Esportiva. Em 2025, houve um 0 a 0 em Curitiba, e o Coritiba venceu por 2 a 1 no Jorjão, com dois gols de Lucas Ronier, como registrou a Itatiaia.</p>
<p>Na leitura do portal, a estreia é a chance de quebrar o tabu no jogo mais simbólico do ano, diante da torcida, em 27 ou 28 de janeiro. Os dois voltam a se encontrar na 20ª rodada, em Curitiba, no fim de julho.</p>

<h3>Vila Nova: invicto em casa e com mais vitórias</h3>
<p>O Vila Nova é um dos adversários mais frequentes do Tigre, porque os dois dividiram a Série B em todas as temporadas de 2022 a 2026. Em 10 jogos, o Novorizontino venceu 4, empatou 4 e perdeu 2, com 14 gols marcados e 10 sofridos, segundo o Transfermarkt e o ogol. Em Novo Horizonte, o Vila nunca venceu: foram 3 vitórias do Tigre e 2 empates. O último encontro foi um 2 a 2 em Goiânia, em outubro de 2026. Na Série A, o Vila Nova, que subiu junto, aparece como rival direto na briga para ficar na elite, com jogos na 14ª rodada, em casa, e na 33ª, fora.</p>

<h3>Juventude e Fortaleza: os outros companheiros de acesso</h3>
<p>Contra o <strong>Juventude</strong>, que também subiu em 2026, são 5 jogos, com 2 vitórias do Tigre, 1 empate e 2 derrotas, segundo o Transfermarkt. A conta inclui uma vitória por 2 a 0 fora de casa, pela Copa Sul-Sudeste de 2026. Pela Série B do mesmo ano, houve um 0 a 0 no Sul e uma vitória do Juventude por 1 a 0 no Jorjão. Os dois se enfrentam na 19ª rodada, em casa, e na 38ª, a última do campeonato, em Caxias do Sul.</p>
<p>Contra o <strong>Fortaleza</strong>, são só 2 jogos, ambos na Série B de 2026: uma derrota por 1 a 0 no Ceará e a vitória por 2 a 1, de virada, no Jorjão, em 7 de novembro, que garantiu o acesso inédito à Série A, segundo o Correio do Povo. É o adversário ligado ao dia mais importante da história recente do clube. Na Série A, o Tigre vai a Fortaleza na 12ª rodada e recebe o rival na 31ª.</p>

<h3>Bahia, Vasco, Grêmio e Cruzeiro: as lembranças de 2022</h3>
<p>Os quatro estiveram na Série B de 2022, o primeiro ano do Tigre na divisão, e cada um tem só dois jogos contra o Novorizontino.</p>
<ul>
  <li><strong>Bahia (1 vitória, 1 empate e 0 derrotas):</strong> o Tigre venceu por 1 a 0 na Fonte Nova, com gol do argentino Diego Torres aos 43 minutos do segundo tempo, segundo o ge, e empatou por 1 a 1 em casa. É o único dos 16 adversários já enfrentados contra quem o Novorizontino nunca perdeu. Na Série A, o Tigre visita o Bahia já na 2ª rodada.</li>
  <li><strong>Vasco (1 vitória, 0 empates e 1 derrota):</strong> vitória por 2 a 0 no Jorjão e derrota por 3 a 0 no Rio, segundo o Transfermarkt. O jogo fora vai ser na 4ª rodada, em fevereiro.</li>
  <li><strong>Grêmio (1 vitória, 0 empates e 1 derrota):</strong> derrota por 2 a 0 em Porto Alegre e vitória por 2 a 0 no Jorjão, em setembro de 2022, que impôs a primeira derrota a Renato Gaúcho naquela passagem pelo Grêmio, como registrou o UOL. Na Série A, os jogos são na 16ª rodada, fora, e na 35ª, em casa.</li>
  <li><strong>Cruzeiro (0 vitórias, 0 empates e 2 derrotas):</strong> derrotas por 2 a 1 no Mineirão e por 4 a 1, de virada, no Jorjão, segundo o ge. É um dos dois rivais que o Tigre nunca venceu nem empatou.</li>
</ul>

<h3>Vitória e Athletico-PR</h3>
<p>Contra o <strong>Vitória</strong>, rival da Série B de 2023, são duas derrotas, ambas por 2 a 1, uma em Salvador e outra no Jorjão, segundo o Transfermarkt. Ao lado do Cruzeiro, é o outro adversário com 100% de vitórias sobre o Tigre. Contra o <strong>Athletico-PR</strong>, o histórico é de 1 vitória e 1 derrota, as duas por 2 a 1, na Série B de 2025: o Tigre ganhou em casa e perdeu em Curitiba.</p>

<h2>Os inéditos: Flamengo, Fluminense e Atlético-MG</h2>
<p>Três adversários vão ser novidade absoluta. Pelos registros do Transfermarkt e do ogol, o Grêmio Novorizontino nunca enfrentou Flamengo, Fluminense e Atlético-MG em jogos oficiais. E os três primeiros encontros caem num mesmo mês:</p>
<ol class="m-linha">
  <li><time>01-03.05</time><div><b>13ª rodada · Novorizontino x Fluminense</b>A primeira vez contra o Fluminense vai ser no Jorjão.</div></li>
  <li><time>15-17.05</time><div><b>15ª rodada · Flamengo x Novorizontino</b>A estreia contra o Flamengo vai ser no Rio de Janeiro. O jogo de volta vai ser na 34ª rodada, no fim de outubro, no Jorjão.</div></li>
  <li><time>29-31.05</time><div><b>17ª rodada · Novorizontino x Atlético-MG</b>O primeiro duelo com o Atlético-MG fecha o mês das estreias, no Jorjão.</div></li>
</ol>
<p>Na leitura do portal, maio vai ser o mês mais duro do primeiro turno: entre a 13ª e a 18ª rodada, o Tigre enfrenta Fluminense, Vila Nova, Flamengo, Grêmio, Atlético-MG e Cruzeiro em sequência. Contra três desses seis, não existe histórico; contra o Cruzeiro, só derrotas.</p>

<h2>A largada, confronto a confronto</h2>
<p>As seis primeiras rodadas resumem o contraste do retrospecto:</p>
<table class="m-tabela">
  <thead><tr><th>Rodada</th><th>Jogo</th><th>O que diz o histórico</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td>1ª</td><td>Novorizontino x Coritiba</td><td>Nunca venceu: 3 empates e 1 derrota</td></tr>
    <tr><td>2ª</td><td>Bahia x Novorizontino</td><td>Nunca perdeu; venceu na Fonte Nova</td></tr>
    <tr class="m-destaque"><td>3ª</td><td>Novorizontino x Santos</td><td>Santos nunca venceu em Novo Horizonte</td></tr>
    <tr><td>4ª</td><td>Vasco x Novorizontino</td><td>Perdeu por 3 a 0 no único jogo no Rio</td></tr>
    <tr class="m-destaque"><td>5ª</td><td>Novorizontino x Bragantino</td><td>1 vitória em 7 jogos</td></tr>
    <tr><td>6ª</td><td>Corinthians x Novorizontino</td><td>Venceu em Itaquera em 2024</td></tr>
  </tbody>
</table>

<h2>Os jogos que marcaram</h2>
<ul>
  <li><strong>Novorizontino 4 x 0 Palmeiras (2026):</strong> a maior vitória do Tigre contra um dos 19 adversários, no Jorjão, pelo Paulistão.</li>
  <li><strong>Novorizontino 1 x 0 Corinthians (2026):</strong> a semifinal que levou o Tigre à decisão do estadual.</li>
  <li><strong>São Paulo 1 x 1 Novorizontino, 4 a 5 nos pênaltis (2024):</strong> a classificação no Morumbis lotado, nas quartas do Paulistão.</li>
  <li><strong>Novorizontino 2 x 1 Fortaleza (2026):</strong> a virada que confirmou o acesso inédito à Série A.</li>
  <li><strong>Novorizontino 2 x 1 Santos (2026):</strong> o gol no último lance que eliminou o Santos do Paulistão.</li>
  <li><strong>Bahia 0 x 1 Novorizontino (2022):</strong> a vitória na Fonte Nova no primeiro ano de Série B.</li>
</ul>

<h2>Análise: o que os números dizem para 2027</h2>
<p>Na leitura do portal, o retrospecto aponta três caminhos para a temporada.</p>
<ol>
  <li><strong>O Jorjão como fortaleza:</strong> contra Santos e Vila Nova, dois adversários frequentes, o Tigre nunca perdeu em casa. Fazer do estádio um lugar difícil para os rivais diretos e para os grandes que chegam em má fase pode valer a permanência.</li>
  <li><strong>Os rivais de Série B são o termômetro:</strong> contra os clubes que conheceu na segunda divisão, o histórico é equilibrado. Somar pontos contra Vila Nova, Juventude, Fortaleza, Coritiba e Athletico é a base de qualquer projeto de permanência.</li>
  <li><strong>Os tabus estão caindo:</strong> a maioria das vitórias sobre Palmeiras, Corinthians e São Paulo veio nas últimas três temporadas, com o trabalho que levou ao acesso. Os números antigos pesam na tabela, mas o time recente já mostrou que sabe jogar contra os grandes.</li>
</ol>
<p>Os números também lembram o tamanho do salto. Em 104 jogos contra esses adversários, o Tigre nunca disputou uma partida de Série A. Cada rodada de 2027 vai ser a primeira de alguma coisa.</p>

<div class="m-painel">
  <h3>Para acompanhar o Tigre</h3>
  <p>Os 38 jogos com as datas previstas estão na <a href="/noticias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos">matéria da tabela da Série A 2027</a>. Quem está no elenco para a temporada aparece na página do <a href="/elenco">elenco do FURIA Novorizontino 2027</a>. Todas as matérias sobre a estreia na elite ficam no <a href="/assunto/serie-a-2027">assunto Série A 2027</a>. E no <a href="/tigre-fc">Tigre FC</a>, o jogo do portal, você escala o seu time a cada rodada e disputa o ranking com a torcida.</p>
</div>

<p class="m-credito">Fontes: Transfermarkt (retrospecto jogo a jogo do Grêmio Novorizontino), ogol (resumos de confrontos), CBF (tabela básica da Série A 2027, 19/12/2026), ge, ESPN, Gazeta Esportiva, BOL/UOL, Band, Itatiaia, Correio do Povo, O Regional e Agência Futebol Interior. Imagens: fotos de divulgação do FURIA Novorizontino; arte do Portal O Novorizontino.</p>
`;

const TABELA_SERIE_A_2027 = `
<p class="m-credito">Brasileirão Série A 2027 · tabela básica divulgada pela CBF em 19 de dezembro de 2026</p>

<p>O FURIA Novorizontino já sabe como vai ser a primeira Série A da sua história. A CBF divulgou neste sábado (19) a tabela básica das 38 rodadas do Brasileirão 2027, e a estreia do Tigre na elite vai ser em casa, no Jorjão, contra o <strong>Coritiba</strong>, na rodada de abertura marcada para 27 e 28 de janeiro. A última rodada está prevista para 1º de dezembro, contra o Juventude, em Caxias do Sul. O portal reuniu os 38 jogos do Tigre, explica o que ainda falta definir e analisa os trechos que podem decidir a temporada.</p>

<div class="m-stats">
  <div><b>38</b><span>jogos na Série A</span></div>
  <div><b>19</b><span>no Jorjão</span></div>
  <div><b>12</b><span>clássicos paulistas</span></div>
  <div><b>27.01</b><span>estreia na elite</span></div>
</div>

<h2>A estreia: Novorizontino x Coritiba, no Jorjão</h2>
<p>O primeiro jogo de Série A da história do clube vai ser em Novo Horizonte. Pela tabela da CBF, a rodada de abertura tem dez jogos distribuídos entre quarta-feira (27) e quinta-feira (28) de janeiro, e o Tigre recebe o Coritiba. O dia exato e o horário ainda não foram definidos.</p>
<p>A estreia em casa tem peso, e a diretoria já deixou claro que o estádio é prioridade. Na coletiva que oficializou a parceria com a FURIA, o conselheiro Sandro Cabrera garantiu que todos os jogos como mandante vão ser em Novo Horizonte, e o investidor Roberto de Biasi completou que, dentro de casa, está a maior chance de somar pontos: "disso nós não abrimos mão". Quem pensa em viajar para ver o jogo histórico pode começar o planejamento pelos guias do portal: <a href="/noticias/como-chegar-novo-horizonte-jorjao-carro-onibus-aviao">como chegar a Novo Horizonte e ao Jorjão</a> e <a href="/noticias/onde-se-hospedar-novo-horizonte-jogo-jorjao-catanduva-rio-preto">onde se hospedar</a>.</p>

<figure class="m-foto">
  <img src="/img/materias/jorjao-drone-foto.webp" alt="Vista aérea do estádio Jorge Ismael de Biasi, com o gramado e as arquibancadas em preto e amarelo" loading="lazy">
  <figcaption>O Jorjão, que vai receber o primeiro jogo de Série A da história do clube · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-painel">
  <h3>O que já se sabe e o que falta</h3>
  <p><b>Já definido:</b> os 380 confrontos, a ordem das rodadas, o mando de campo e as datas previstas de cada rodada.</p>
  <p><b>Ainda falta:</b> o dia exato de cada jogo, o horário e a transmissão. Essas informações saem na tabela detalhada, que a CBF costuma divulgar aos poucos, a partir das primeiras rodadas, depois de acertar com as emissoras, como explica a Trivela. Mesmo depois, as datas podem mudar por causa de Copa do Brasil e competições continentais.</p>
</div>

<h2>Os 38 jogos do Tigre na Série A 2027</h2>
<p>Os jogos em casa estão destacados. As datas são as previstas pela CBF para cada rodada; cada partida vai cair em um desses dias.</p>

<h3>Primeiro turno</h3>
<table class="m-tabela">
  <thead><tr><th>Rodada</th><th>Data prevista</th><th>Jogo</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td>1ª</td><td>27 ou 28/01</td><td><b>Novorizontino</b> x Coritiba</td></tr>
    <tr><td>2ª</td><td>03 ou 04/02</td><td>Bahia x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>3ª</td><td>10 ou 11/02</td><td><b>Novorizontino</b> x Santos</td></tr>
    <tr><td>4ª</td><td>17 ou 18/02</td><td>Vasco x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>5ª</td><td>10 ou 11/03</td><td><b>Novorizontino</b> x Red Bull Bragantino</td></tr>
    <tr><td>6ª</td><td>13, 14 ou 15/03</td><td>Corinthians x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>7ª</td><td>20 ou 21/03</td><td><b>Novorizontino</b> x Vitória</td></tr>
    <tr><td>8ª</td><td>31/03 ou 01/04</td><td>Athletico-PR x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>9ª</td><td>03, 04 ou 05/04</td><td><b>Novorizontino</b> x Mirassol</td></tr>
    <tr><td>10ª</td><td>10, 11 ou 12/04</td><td>São Paulo x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>11ª</td><td>17, 18 ou 19/04</td><td><b>Novorizontino</b> x Palmeiras</td></tr>
    <tr><td>12ª</td><td>24, 25 ou 26/04</td><td>Fortaleza x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>13ª</td><td>01, 02 ou 03/05</td><td><b>Novorizontino</b> x Fluminense</td></tr>
    <tr class="m-destaque"><td>14ª</td><td>08, 09 ou 10/05</td><td><b>Novorizontino</b> x Vila Nova</td></tr>
    <tr><td>15ª</td><td>15, 16 ou 17/05</td><td>Flamengo x <b>Novorizontino</b></td></tr>
    <tr><td>16ª</td><td>22, 23 ou 24/05</td><td>Grêmio x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>17ª</td><td>29, 30 ou 31/05</td><td><b>Novorizontino</b> x Atlético-MG</td></tr>
    <tr><td>18ª</td><td>05 ou 06/06</td><td>Cruzeiro x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>19ª</td><td>16 ou 17/06</td><td><b>Novorizontino</b> x Juventude</td></tr>
  </tbody>
</table>

<h3>Segundo turno</h3>
<table class="m-tabela">
  <thead><tr><th>Rodada</th><th>Data prevista</th><th>Jogo</th></tr></thead>
  <tbody>
    <tr><td>20ª</td><td>28 ou 29/07</td><td>Coritiba x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>21ª</td><td>31/07, 01 ou 02/08</td><td><b>Novorizontino</b> x Bahia</td></tr>
    <tr><td>22ª</td><td>04 ou 05/08</td><td>Santos x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>23ª</td><td>07, 08 ou 09/08</td><td><b>Novorizontino</b> x Vasco</td></tr>
    <tr><td>24ª</td><td>14, 15 ou 16/08</td><td>Red Bull Bragantino x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>25ª</td><td>25 ou 26/08</td><td><b>Novorizontino</b> x Corinthians</td></tr>
    <tr><td>26ª</td><td>01 ou 02/09</td><td>Vitória x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>27ª</td><td>04, 05 ou 06/09</td><td><b>Novorizontino</b> x Athletico-PR</td></tr>
    <tr><td>28ª</td><td>11, 12 ou 13/09</td><td>Mirassol x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>29ª</td><td>18 ou 19/09</td><td><b>Novorizontino</b> x São Paulo</td></tr>
    <tr><td>30ª</td><td>06 ou 07/10</td><td>Palmeiras x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>31ª</td><td>09, 10 ou 11/10</td><td><b>Novorizontino</b> x Fortaleza</td></tr>
    <tr><td>32ª</td><td>16, 17 ou 18/10</td><td>Fluminense x <b>Novorizontino</b></td></tr>
    <tr><td>33ª</td><td>23, 24 ou 25/10</td><td>Vila Nova x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>34ª</td><td>27 ou 28/10</td><td><b>Novorizontino</b> x Flamengo</td></tr>
    <tr class="m-destaque"><td>35ª</td><td>03 ou 04/11</td><td><b>Novorizontino</b> x Grêmio</td></tr>
    <tr><td>36ª</td><td>20, 21 ou 22/11</td><td>Atlético-MG x <b>Novorizontino</b></td></tr>
    <tr class="m-destaque"><td>37ª</td><td>27 ou 28/11</td><td><b>Novorizontino</b> x Cruzeiro</td></tr>
    <tr><td>38ª</td><td>01/12</td><td>Juventude x <b>Novorizontino</b></td></tr>
  </tbody>
</table>
<p>Fonte: tabela básica da CBF, divulgada em 19/12, e reprodução do ge. Datas sujeitas à tabela detalhada.</p>

<h2>Janeiro e fevereiro: Paulistão e Série A ao mesmo tempo</h2>
<p>O começo de temporada vai ser apertado. O Paulistão vai de 10 de janeiro a 7 de março, e as quatro primeiras rodadas da Série A caem no meio da primeira fase do estadual. Juntando as duas tabelas, o Tigre vai fazer oito jogos entre 24 de janeiro e 18 de fevereiro:</p>
<ol class="m-linha">
  <li><time>24.01</time><div><b>Paulistão</b>Botafogo-SP x FURIA Novorizontino, em Ribeirão Preto.</div></li>
  <li><time>27-28.01</time><div><b>Série A · 1ª rodada</b>Novorizontino x Coritiba, no Jorjão. A estreia na elite.</div></li>
  <li><time>31.01</time><div><b>Paulistão</b>FURIA Novorizontino x Portuguesa, no Jorjão.</div></li>
  <li><time>03-04.02</time><div><b>Série A · 2ª rodada</b>Bahia x Novorizontino, em Salvador.</div></li>
  <li><time>06.02</time><div><b>Paulistão</b>Juventus x FURIA Novorizontino, em São Paulo.</div></li>
  <li><time>10-11.02</time><div><b>Série A · 3ª rodada</b>Novorizontino x Santos, no Jorjão.</div></li>
  <li><time>14.02</time><div><b>Paulistão</b>FURIA Novorizontino x São Paulo, no Jorjão, fechando a primeira fase.</div></li>
  <li><time>17-18.02</time><div><b>Série A · 4ª rodada</b>Vasco x Novorizontino, no Rio de Janeiro.</div></li>
</ol>
<p>Depois da 4ª rodada, a Série A só volta em 10 e 11 de março, quando o Paulistão já tiver terminado. É nesse intervalo que entram as fases finais do estadual e a Copa do Brasil: segundo a Trivela, os clubes da Série A entram na competição pela quinta fase, que em 2027 tem datas em 24 de fevereiro, 3 de março, 17 de março e 21 de abril. A tabela completa do estadual está na <a href="/tabela">página da tabela do Tigre no Paulistão</a>, e a análise dos oito jogos da primeira fase, <a href="/noticias/paulistao-2027-tabela-novorizontino-oito-jogos-analise">nesta matéria</a>.</p>

<h2>Os clássicos paulistas: 12 jogos contra seis vizinhos</h2>
<p>A Série A 2027 vai ter sete clubes de São Paulo, o maior número entre os estados: Corinthians, Palmeiras, Santos, São Paulo, Red Bull Bragantino, Mirassol e o próprio Novorizontino. Isso quer dizer 12 jogos contra paulistas, seis em casa e seis fora.</p>
<div class="m-duo">
  <div class="m-painel">
    <h3>No Jorjão</h3>
    <p>Santos (3ª), Bragantino (5ª), Mirassol (9ª), Palmeiras (11ª), Corinthians (25ª) e São Paulo (29ª).</p>
  </div>
  <div class="m-painel">
    <h3>Fora de casa</h3>
    <p>Corinthians (6ª), São Paulo (10ª), Santos (22ª), Bragantino (24ª), Mirassol (28ª) e Palmeiras (30ª).</p>
  </div>
</div>
<p>O duelo com o Mirassol tem sabor especial. São vizinhos de região, e o Tigre está trazendo dois nomes do rival para 2027: segundo o ge, o meia Eduardo e o volante Neto Moura estão encaminhados. Os detalhes estão <a href="/noticias/eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados">nesta matéria</a>.</p>

<h2>Os rivais diretos: quem subiu junto</h2>
<p>Juventude, Vila Nova e Fortaleza subiram com o Tigre e, na leitura do portal, devem estar entre os adversários diretos na briga para ficar na Série A. A tabela coloca dois desses confrontos no fim do campeonato:</p>
<table class="m-tabela">
  <thead><tr><th>Adversário</th><th>Turno</th><th>Returno</th></tr></thead>
  <tbody>
    <tr><td>Fortaleza</td><td>12ª, fora</td><td>31ª, em casa</td></tr>
    <tr><td>Vila Nova</td><td>14ª, em casa</td><td>33ª, fora</td></tr>
    <tr><td>Juventude</td><td>19ª, em casa</td><td>38ª, fora</td></tr>
  </tbody>
</table>
<p>A última rodada, contra o Juventude, em Caxias do Sul, pode ser decisiva para os dois clubes. E a reta final é pesada: depois do Vila Nova, fora, o Tigre recebe Flamengo e Grêmio, visita o Atlético-MG, recebe o Cruzeiro e fecha no Sul.</p>

<h2>A pausa e as janelas</h2>
<ul>
  <li><strong>Copa do Mundo Feminina:</strong> a Série A para depois da 19ª rodada, em 16 e 17 de junho, e volta em 28 e 29 de julho. A Copa vai ser disputada no Brasil.</li>
  <li><strong>Janelas de transferências:</strong> segundo a Trivela, a primeira janela vai de 4 de janeiro a 2 de março e a segunda, de 19 de julho a 10 de setembro.</li>
  <li><strong>Regras novas:</strong> o regulamento de 2027 acabou com o limite de jogos para um atleta trocar de clube dentro da Série A e com o teto de contratações vindas de outros clubes da divisão, segundo o ge e a Revista Oeste. Cada clube pode inscrever 30 jogadores na Lista A e 20 na Lista B.</li>
</ul>

<h2>Análise: onde a temporada pode ser decidida</h2>
<figure class="m-foto">
  <img src="/img/materias/titulo-serie-b-2026-foto.webp" alt="Jogadores do Novorizontino levantam a taça de campeão da Série B no Jorjão" loading="lazy">
  <figcaption>O elenco levanta a taça da Série B no Jorjão, em 15 de novembro: a base do título segue para a Série A · Foto: Juan Rodrigues e Rainier Moura/Novorizontino</figcaption>
</figure>
<p>Na leitura do portal, a tabela tem três trechos que merecem atenção.</p>
<ol>
  <li><strong>O começo em casa:</strong> o Tigre faz três dos cinco primeiros jogos no Jorjão (Coritiba, Santos e Bragantino). Somar pontos cedo, ainda com a empolgação da estreia, dá margem para o resto do ano.</li>
  <li><strong>Maio:</strong> entre a 13ª e a 18ª rodada vêm Fluminense, Vila Nova, Flamengo, Grêmio, Atlético-MG e Cruzeiro, em sequência. O jogo com o Vila Nova, em casa, é o mais importante desse bloco para a meta de permanência.</li>
  <li><strong>Outubro e novembro:</strong> a reta final tem Vila Nova fora e Juventude fora, dois rivais diretos, entre jogos contra quatro clubes grandes. O elenco vai precisar chegar inteiro a essa fase.</li>
</ol>
<p>O outro lado da conta é o Jorjão. O estádio vai receber 19 jogos, incluindo Palmeiras, Corinthians, São Paulo, Santos, Flamengo e Grêmio. Para a cidade, são datas históricas; para o time, a principal arma na luta para ficar na elite.</p>

<div class="m-painel">
  <h3>Para acompanhar o Tigre</h3>
  <p>Quem está no elenco para a Série A está na página do <a href="/elenco">elenco do FURIA Novorizontino 2027</a>, com os reforços e as notas da torcida. Todas as matérias sobre a estreia na elite ficam no <a href="/assunto/serie-a-2027">assunto Série A 2027</a>. E no <a href="/tigre-fc">Tigre FC</a>, o jogo do portal, você escala o seu time a cada rodada, aposta no placar e disputa o ranking com a torcida.</p>
</div>

<p class="m-credito">Fontes: CBF (tabela básica da Série A 2027, 19/12/2026), ge, Lance!, Trivela, Revista Oeste e Federação Paulista de Futebol.</p>
`;

const FAQ_FURIA_NOVORIZONTINO = `
<p class="m-credito">Guia · com informações oficiais do clube e da FURIA e reportagens da imprensa, sempre com a fonte</p>

<p>Em menos de um mês, o Novorizontino ganhou nome novo, uma pantera no peito, uma patrocinadora multinacional e dois campeões da Kings League treinando no CT. Para quem chega agora, ou para o torcedor que ainda tem dúvidas, o Portal O Novorizontino reuniu as perguntas mais buscadas sobre o <strong>FURIA Novorizontino</strong> e responde cada uma com o que é oficial, o que a imprensa apurou e o que ainda está em aberto.</p>

<figure class="m-foto">
  <img src="/img/materias/coletiva-furia-dirigentes-foto.webp" alt="Dirigentes do Novorizontino e da FURIA posam diante de um painel do FURIA Novorizontino" loading="lazy">
  <figcaption>Dirigentes na coletiva de 30 de novembro, na sede da FPF, que oficializou a parceria · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>26.11</b><span>parceria anunciada</span></div>
  <div><b>30.11</b><span>coletiva oficial</span></div>
  <div><b>10.01</b><span>estreia do nome</span></div>
  <div><b>27.01</b><span>estreia na Série A</span></div>
</div>

<h2>1. O que é o FURIA Novorizontino?</h2>
<p>É o novo nome do Grêmio Novorizontino, clube de Novo Horizonte, no interior de São Paulo, campeão da Série B de 2026. A mudança faz parte de uma parceria com a FURIA, organização brasileira de esportes eletrônicos, anunciada pelo clube em 26 de novembro e oficializada em 30 de novembro, numa coletiva na sede da Federação Paulista de Futebol. Segundo o comunicado oficial, a parceria marca a entrada da FURIA no futebol profissional brasileiro.</p>

<h2>2. Por que o Novorizontino mudou de nome?</h2>
<p>A troca de nome está no centro do acordo. Pelo comunicado do clube, o novo nome une "a força global da organização FURIA" à gestão esportiva do Novorizontino. Na prática, o nome e a marca da FURIA passam a acompanhar o time em todas as competições, com a ideia de levar o clube a um público nacional e internacional. Para o conselheiro de administração Sandro Cabrera, expandir a marca do Novorizontino para o Brasil e o mundo "era dificultoso" antes da parceria.</p>
<p>Segundo a ESPN, a FURIA conversou antes com o Botafogo de Ribeirão Preto, que não aceitou mudar nome e uniforme. O Novorizontino topou o projeto completo.</p>

<h2>3. Quando o nome novo começa a valer?</h2>
<p>Em janeiro de 2027. A primeira partida como FURIA Novorizontino vai ser a estreia no Paulistão, contra o Corinthians, em 10 de janeiro, na Neo Química Arena. A estreia na Série A vai ser no Jorjão, contra o Coritiba, em 27 ou 28 de janeiro, pela tabela que a CBF divulgou em 19 de dezembro. Os guias do portal explicam <a href="/noticias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar">como ir a Itaquera</a> e trazem <a href="/noticias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos">os 38 jogos do Tigre na Série A</a>.</p>

<h2>4. O que é a FURIA?</h2>
<p>A FURIA é uma organização de esportes eletrônicos criada em 2017, em Uberlândia (MG). É dona de times em vários jogos e, em 13 de dezembro, conquistou o título mais importante da sua história: o Major de Singapura de Counter-Strike 2, o campeonato mundial do jogo, sendo a primeira organização brasileira campeã de um Major. A FURIA pertence à holding TMG, que tem André Akkari como CEO. A história completa da conquista está <a href="/noticias/furia-campea-major-singapura-cs2-jogadores-socios-neymar-novorizontino">nesta matéria</a>.</p>

<h2>5. Quem manda no futebol do Tigre agora?</h2>
<p>O Novorizontino. Pelo comunicado oficial, a equipe do clube continua à frente de todas as decisões do futebol: gestão esportiva, comissões técnicas, formação de atletas e operações de campo. A FURIA lidera marca, marketing, patrocínios, comunicação, conteúdo e área comercial.</p>
<div class="m-duo">
  <div class="m-painel">
    <h3>Com o Novorizontino</h3>
    <p>Elenco, contratações, comissão técnica, base e operação de jogo. O diretor executivo de futebol é <b>Edgard Montemor</b>, e o técnico, <b>Enderson Moreira</b>.</p>
  </div>
  <div class="m-painel m-painel-furia">
    <h3>Com a FURIA</h3>
    <p>Marca, marketing, patrocínios, comunicação, produção de conteúdo e desenvolvimento comercial.</p>
  </div>
</div>

<h2>6. A FURIA comprou o Novorizontino?</h2>
<p>Não. É uma parceria. Segundo o Brazil Journal e o Sport Insider, o contrato dá à FURIA uma <strong>opção de compra</strong> do clube, que pode ser exercida no futuro. Ou seja, a compra é uma possibilidade prevista, não um negócio fechado. O comunicado oficial informa que a operação teve assessoria financeira do Itaú BBA.</p>

<h2>7. Neymar é dono do FURIA Novorizontino?</h2>
<div class="m-chips"><span class="m-urgente">Não</span></div>
<p>Esta é a dúvida mais repetida, e a resposta de todos os lados é a mesma. Neymar não é dono do clube nem sócio da FURIA, segundo as partes envolvidas:</p>
<ul>
  <li><strong>André Akkari, CEO da FURIA:</strong> ao Futebol Interior, afirmou que "o Neymar não é sócio oficial da Fúria" e explicou que o jogador tem um contrato com a empresa.</li>
  <li><strong>Assessoria de Neymar:</strong> segundo o Terra, esclareceu que ele é patrocinado e embaixador da marca, sem vínculo societário.</li>
  <li><strong>ge:</strong> informou que o atacante não integra o quadro societário da FURIA nem tem função administrativa.</li>
</ul>
<p>Então, por que o nome dele aparece tanto? Neymar é embaixador da FURIA, torcedor declarado da organização e presidente do time da FURIA na Kings League. Um dos fundadores, Cris Guedes, é amigo de infância do jogador. Na época do anúncio, Akkari brincou que o FURIA Novorizontino tem tudo para virar o "segundo time dele", segundo o Globo Esporte. Brincadeira à parte, nenhuma das partes fala em participação de Neymar no clube.</p>
<p>O portal já tinha checado essa e outras teorias em <a href="/noticias/furia-novorizontino-verdade-ou-boato-10-teorias">FURIA Novorizontino: verdade ou boato?</a>.</p>

<h2>8. Quem são os dirigentes?</h2>
<p>Pela lista oficial da coletiva de 30 de novembro:</p>
<ul>
  <li><strong>Sandro Cabrera</strong>, conselheiro de administração da FURIA Novorizontino SAF;</li>
  <li><strong>Genilson Rocha</strong>, diretor-presidente da FURIA Novorizontino;</li>
  <li><strong>Roberto de Biasi</strong> e <strong>Jorge de Biasi Filho</strong>, investidores do Novorizontino;</li>
  <li><strong>Edgard Montemor</strong>, diretor executivo de futebol;</li>
  <li><strong>André Akkari</strong>, CEO da TMG, holding dona da FURIA;</li>
  <li><strong>Gustavo Chamati</strong>, COO da FURIA, e <strong>Cris Guedes</strong>, cofundador da FURIA.</li>
</ul>

<h2>9. O escudo mudou?</h2>
<p>O escudo do Grêmio Novorizontino continua na camisa, agora ao lado da pantera da FURIA. Nos uniformes de 2027, apresentados em 11 de dezembro, os dois símbolos aparecem lado a lado no peito. Segundo o release do clube, a posição dos escudos e ajustes no escudo do Grêmio Novorizontino foram discutidos num processo de cocriação com designers de Novo Horizonte, estudantes, influenciadores e torcedores.</p>
<figure class="m-foto">
  <img src="/img/materias/camisas-paulistao-2027-foto.webp" alt="Camisas 1 e 2 do FURIA Novorizontino para 2027, com a pantera da FURIA ao lado do escudo do Grêmio Novorizontino" loading="lazy">
  <figcaption>As camisas 1 e 2 do FURIA Novorizontino para o Paulistão 2027 · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>
<p>A solução dividiu a torcida. Há quem veja a pantera como símbolo da nova fase e há quem ache que o peito ficou carregado, com dois escudos, patrocínio máster e a marca da fornecedora. O portal ouviu os dois lados em <a href="/noticias/dois-escudos-camisa-furia-novorizontino-2027-torcida-repercussao">Dois escudos no peito dividem a torcida</a>.</p>

<h2>10. As cores e a camisa continuam?</h2>
<p>Sim. A camisa principal segue listrada em preto e amarelo. Os uniformes de 2027 são da fornecedora Physicus e têm a Trident, marca do grupo Mondelēz, como patrocinadora máster. Segundo levantamento do MKT Esportivo, o Tigre está entre os cinco dos 20 clubes da Série A que já tinham patrocinador máster confirmado para 2027. Veja <a href="/noticias/furia-novorizontino-camisas-2027-detalhes-oficiais-jacquard-estreia-corinthians">os detalhes oficiais das camisas</a>.</p>

<h2>11. O time vai continuar jogando em Novo Horizonte?</h2>
<figure class="m-foto">
  <img src="/img/materias/jorjao-drone-foto.webp" alt="Vista aérea do estádio Jorge Ismael de Biasi, com o gramado e as arquibancadas em preto e amarelo" loading="lazy">
  <figcaption>O Jorjão segue como casa do Tigre na era FURIA · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>
<p>Sim. Na coletiva, Sandro Cabrera foi direto: "Os jogos serão mandados em Novo Horizonte. Não tem nenhuma expectativa de jogo fora". O Estádio Jorge Ismael de Biasi, o Jorjão, segue como casa do Tigre, e a ideia de levar jogos ao Pacaembu, que circulou depois do anúncio, foi descartada para 2027.</p>

<h2>12. O que a Kings League tem a ver com o Tigre?</h2>
<p>A FURIA tem um time na Kings League Brazil, a liga de futebol de sete criada por Gerard Piqué, e é aí que entra a ligação mais curiosa da parceria. Desde 17 de dezembro, dois jogadores da FURIA na Kings League, <strong>Matheus "Dedo"</strong> e <strong>Leonardo Garcia, o Leleti</strong>, campeões da Kings World Cup Nations com a Seleção Brasileira, treinam com o elenco na pré-temporada, segundo o clube.</p>
<figure class="m-foto">
  <img src="/img/materias/dedo-leleti-treino-17-12-foto.webp" alt="Leleti e Dedo, com o uniforme de treino do Novorizontino, na academia do CT Gino de Biasi" loading="lazy">
  <figcaption>Leleti (à esquerda) e Dedo (à direita, de cabelo cacheado) no treino de 17 de dezembro, no CT · Foto: Ozzair Jr./FURIA Novorizontino</figcaption>
</figure>
<p>Por enquanto, não há contrato nem inscrição divulgados. Edgard Montemor admitiu que a transição é difícil, porque os estímulos físicos e técnicos são diferentes, mas disse que os dois são "atletas que já tiveram experiência no futebol de campo" e terminou com uma provocação: "quem sabe a gente não tem mais surpresas pela frente". Leia como foram <a href="/noticias/pre-temporada-furia-novorizontino-tres-dias-treinos-dedo-leleti">os primeiros dias de Dedo e Leleti com o elenco</a>.</p>

<h2>13. O técnico continua?</h2>
<p>Sim. Enderson Moreira, técnico do título da Série B, renovou para 2027. A renovação foi anunciada na própria coletiva da parceria, com o treinador ao vivo por videoconferência.</p>

<h2>14. O que muda para o torcedor?</h2>
<p>A promessa das duas partes é mais visibilidade, mais conteúdo e mais dinheiro entrando por patrocínios. Gustavo Chamati, da FURIA, resumiu o objetivo como criar conteúdo e experiências que aproximem as novas gerações do futebol. Para o torcedor de Novo Horizonte, o primeiro efeito visível foi a camisa nova com patrocínio máster de uma multinacional, algo que a maioria dos clubes da Série A ainda não tinha em dezembro.</p>

<h2>Análise: o que a parceria já entregou e o que ainda precisa provar</h2>
<p>Na leitura do portal, o saldo do primeiro mês é positivo, com ressalvas.</p>
<div class="m-duo">
  <div class="m-painel">
    <h3>O que já entregou</h3>
    <p>Patrocínio máster da Trident antes da maioria da Série A, exposição nacional do nome do clube, uma divisão de funções clara no papel e a manutenção do futebol com quem montou o time campeão.</p>
  </div>
  <div class="m-painel">
    <h3>O que ainda precisa provar</h3>
    <p>Que o dinheiro novo vira elenco competitivo para ficar na Série A, que a identidade do Tigre não se perde com o nome novo e que a opção de compra, se um dia for exercida, preserve o que fez o clube chegar até aqui.</p>
  </div>
</div>
<p>O ponto de atenção é a torcida tradicional. A reação aos dois escudos mostrou que parte dela ainda olha a mudança com desconfiança. A FURIA sabe engajar o público jovem dos games; o desafio agora é conquistar quem lota o Jorjão há anos.</p>

<div class="m-painel">
  <h3>Continue acompanhando</h3>
  <p>Veja quem está no <a href="/elenco">elenco do FURIA Novorizontino 2027</a>, os jogos na <a href="/tabela">tabela do Paulistão</a> e todas as matérias sobre a parceria na página do <a href="/assunto/furia">assunto FURIA</a>. E escale seu time no <a href="/tigre-fc">Tigre FC</a>, o jogo da torcida.</p>
</div>

<p class="m-credito">Fontes: comunicados oficiais do Grêmio Novorizontino (26/11 e 30/11/2026), release dos uniformes (11/12), site do clube (17/12 e 18/12), Brazil Journal, Sport Insider, ESPN, Terra, ge, Futebol Interior, Globo Esporte, MKT Esportivo e CBF.</p>
`;

const REFORCOS_ONZE_DOZE = `
<p class="m-credito">Mercado 2027 · reforços oficiais confirmados pelo clube e negociações publicadas pela imprensa, sempre com a fonte</p>

<p>O FURIA Novorizontino começou a pré-temporada da primeira Série A da sua história com cinco reforços confirmados, e o próprio clube avisa que a lista vai crescer. Em texto publicado no site oficial na sexta-feira (18), o diretor executivo de futebol Edgard Montemor projetou o tamanho do pacote: <strong>"Acredito que vamos ter de 11 a 12 nomes"</strong>. A conta, portanto, aponta para mais seis ou sete contratações até o fim da janela. O portal reuniu quem já chegou, quem está encaminhado segundo a imprensa e o que muda com as regras novas da CBF.</p>

<div class="m-stats">
  <div><b>5</b><span>reforços oficiais</span></div>
  <div><b>11 a 12</b><span>projeção do executivo</span></div>
  <div><b>6 a 7</b><span>ainda por vir</span></div>
  <div><b>4</b><span>renovações</span></div>
</div>

<figure class="m-foto">
  <img src="/img/materias/pre-temporada-avaliacao-ct-18-12-foto.webp" alt="Jogador do FURIA Novorizontino faz teste de força em aparelho no CT, acompanhado por um profissional da comissão" loading="lazy">
  <figcaption>Avaliações no CT Gino de Biasi na primeira semana da pré-temporada · Foto: Juan Rodrigues/FURIA Novorizontino</figcaption>
</figure>

<h2>Os cinco que já chegaram</h2>
<p>Segundo o site do clube, já integram o grupo:</p>
<table class="m-tabela">
  <thead><tr><th>Jogador</th><th>Posição</th><th>Veio do</th></tr></thead>
  <tbody>
    <tr><td><b>Jefferson Maciel</b></td><td>Zagueiro</td><td>Avaí</td></tr>
    <tr><td><b>Lucas Ribeiro</b></td><td>Zagueiro</td><td>Goiás</td></tr>
    <tr><td><b>Marcelo Hermes</b></td><td>Lateral-esquerdo</td><td>Criciúma</td></tr>
    <tr><td><b>Carlos Eduardo</b></td><td>Atacante</td><td>Mirassol</td></tr>
    <tr><td><b>Pedro Perotti</b></td><td>Atacante</td><td>Sport</td></tr>
  </tbody>
</table>
<p>Além deles, o zagueiro <strong>Kauan Alemão</strong> voltou do empréstimo ao Athletico-PR, e o clube renovou com o volante <strong>Léo Naldi</strong>, o atacante <strong>Ronald Barcellos</strong> e os laterais <strong>Madson</strong> e <strong>Sander</strong>. O técnico Enderson Moreira e toda a comissão técnica seguem para 2027. Quando o portal contou os <a href="/noticias/furia-novorizontino-quatro-reforcos-oficiais-serie-a-2027-quem-sao-o-que-falta">quatro primeiros reforços oficiais</a>, em 16 de dezembro, Perotti ainda não tinha sido anunciado; a chegada foi oficializada pelo clube no mesmo dia.</p>

<figure class="m-foto">
  <img src="/img/materias/treinos-pre-temporada-academia.webp" alt="Jogadores do FURIA Novorizontino fazem exercícios de força na academia do CT Gino de Biasi" loading="lazy">
  <figcaption>Trabalho de força na academia do CT, em 17 de dezembro · Foto: Ozzair Jr./FURIA Novorizontino</figcaption>
</figure>

<h2>O que disse o executivo</h2>
<p>No texto do site oficial, Montemor explicou o critério das contratações: necessidade de posição, encaixe no modelo de jogo de Enderson Moreira e histórico de jogos nas últimas temporadas. Sobre o perfil, foi claro: atletas "que realmente queiram estar em Novo Horizonte" e que vejam o Paulistão, a Série A e a Copa do Brasil "como chances de mudar de vida, de patamar".</p>
<blockquote class="m-citacao">Acredito que vamos ter de 11 a 12 nomes, nessa faixa, não tenho como cravar, mas talvez um pouco menos ou um pouco mais.</blockquote>
<p>A frase é de Edgard Montemor, diretor executivo de futebol, no texto publicado pelo clube.</p>
<p>O clube também informou que a diretoria planeja anunciar mais reforços nos próximos dias, de olho na estreia no Paulistão, em 10 de janeiro. Em entrevista exclusiva ao portal, no dia 17, Montemor já tinha antecipado uma prioridade: <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">"A gente deve trazer dois centroavantes"</a>.</p>

<h2>Quem está a caminho, segundo a imprensa</h2>
<p>Nenhum dos nomes abaixo foi anunciado pelo clube até a publicação desta matéria. Cada informação é atribuída a quem a publicou.</p>
<table class="m-tabela">
  <thead><tr><th>Jogador</th><th>Posição</th><th>Situação</th></tr></thead>
  <tbody>
    <tr><td><b>Eduardo</b> (Mirassol)</td><td>Meia</td><td>Encaminhado, segundo o ge e o jornalista Lucas Rossafa</td></tr>
    <tr><td><b>Neto Moura</b> (Mirassol)</td><td>Volante</td><td>Encaminhado, segundo o ge</td></tr>
    <tr><td><b>Hereda</b> (CRB)</td><td>Lateral-direito</td><td>Acerto próximo, segundo a Placar, em 5 de dezembro</td></tr>
    <tr><td><b>Yago Felipe</b> (Chapecoense)</td><td>Meio-campista</td><td>Encaminhado, segundo o ogol</td></tr>
    <tr><td><b>Gui Negão</b> (Corinthians)</td><td>Atacante</td><td>Em negociação por empréstimo; o Tigre ganhou prioridade, segundo o Bolavip, mas o Inter e o Göztepe, da Turquia, seguem interessados</td></tr>
    <tr><td><b>David Braga</b> (Remo)</td><td>Atacante</td><td>Conversas entre os clubes, segundo O Liberal</td></tr>
    <tr><td><b>Vinícius</b> (Náutico)</td><td>Atacante</td><td>Interesse confirmado pelo presidente do Náutico ao Lance!, sem acordo</td></tr>
  </tbody>
</table>
<p>Se os quatro primeiros nomes da lista forem confirmados, o Tigre chega a nove reforços, dentro da margem que o executivo chamou de "um pouco menos" da faixa de 11 a 12. Os casos de <a href="/noticias/eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados">Eduardo e Neto Moura</a> e de <a href="/noticias/gui-negao-prioridade-furia-novorizontino-opcao-compra-inter-goztepe">Gui Negão</a> estão detalhados em matérias próprias, e o andamento de cada negociação fica no <a href="/mercado">Placar do Mercado</a> do portal.</p>

<h2>As regras novas ajudam o Tigre</h2>
<p>O regulamento do Brasileirão 2027, divulgado pela CBF em 14 de dezembro, muda o mercado dentro da Série A. Segundo o ge e a Revista Oeste:</p>
<ul>
  <li><strong>Fim do limite de jogos:</strong> até 2026, quem disputasse mais de 12 partidas por um clube da Série A não podia jogar por outro na mesma edição. Em 2027, essa trava acaba; o limite passa a ser de dois clubes por edição.</li>
  <li><strong>Fim do teto de contratações:</strong> antes, cada clube podia contratar até cinco jogadores de outros times da Série A, no máximo três de um mesmo clube. Esse limite também caiu.</li>
  <li><strong>Inscrição:</strong> cada clube inscreve até 30 jogadores na Lista A e 20 na Lista B.</li>
</ul>
<p>Na prática, isso facilita negociações como as de Eduardo e Neto Moura, que saem do Mirassol, outro clube da Série A, e abre espaço para o Tigre buscar mais jogadores em clubes da elite, inclusive no meio do ano. Segundo a Trivela, a primeira janela de transferências vai de 4 de janeiro a 2 de março, e a segunda, de 19 de julho a 10 de setembro.</p>

<h2>Onde ainda faltam peças</h2>
<p>Cruzando as chegadas com as saídas, o portal vê quatro pontos em aberto:</p>
<ol>
  <li><strong>Centroavante:</strong> Robson, que fez 25 gols em 49 jogos em 2026, segundo o Mix Vale, não renovou, segundo a Placar, e o próprio executivo fala em dois centroavantes. Perotti é um; Gui Negão seria outro, se o Tigre vencer a disputa com o Inter.</li>
  <li><strong>Meio criativo:</strong> sem Rômulo, que volta ao Palmeiras, o time perdeu o principal articulador do acesso. Eduardo, artilheiro do Mirassol em 2026, é o nome que a imprensa liga a essa função.</li>
  <li><strong>Lateral-direita:</strong> Madson renovou, mas Hereda segue sem anúncio duas semanas depois da notícia do acerto.</li>
  <li><strong>Zaga:</strong> chegaram Jefferson Maciel e Lucas Ribeiro, e Kauan Alemão voltou, mas o Tigre pode perder Patrick. Segundo a ESPN, a venda do zagueiro ao São Paulo está encaminhada, por cerca de R$ 7,27 milhões em duas parcelas, e faltava a assinatura em 20 de dezembro. <a href="/noticias/patrick-sao-paulo-encaminhado-valores-furia-novorizontino">Veja os detalhes</a>. Se ele sair, a reposição entra na conta e o número de reforços pode passar dos 12.</li>
</ol>

<h2>Análise: pouca pressa, muito critério</h2>
<p>Na leitura do portal, o ritmo do Tigre no mercado reflete o discurso de Montemor desde novembro: manter a base campeã e trazer peças que se encaixem, em vez de um pacote grande de uma vez. É uma aposta coerente com o que deu certo em 2026, quando o elenco foi montado com o mesmo critério e terminou com a taça da Série B.</p>
<p>O risco é o calendário. Com a Série A começando em 27 de janeiro, no meio do Paulistão, quem chegar depois da estreia terá pouco tempo para entrar no ritmo do time. Por isso, os anúncios dos próximos dias, prometidos pelo próprio clube, são importantes: quanto antes os seis ou sete nomes que faltam estiverem em Novo Horizonte, maior a chance de o Tigre chegar à estreia na elite, contra o Coritiba, com o time que Enderson quer. Os 38 jogos estão <a href="/noticias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos">nesta matéria</a>.</p>

<div class="m-painel">
  <h3>Elenco atualizado</h3>
  <p>O elenco completo, com os reforços, está na página do <a href="/elenco">elenco do FURIA Novorizontino 2027</a>, e a análise setor por setor, em <a href="/noticias/elenco-furia-novorizontino-2027-setor-por-setor">O elenco do Tigre setor por setor</a>. No <a href="/tigre-fc">Tigre FC</a>, os reforços entram no seu time assim que forem oficializados.</p>
</div>

<p class="m-credito">Fontes: site oficial do FURIA Novorizontino (18/12/2026), entrevista exclusiva de Edgard Montemor ao portal (17/12), ge, Lucas Rossafa, Placar, ogol, CNN Brasil, ESPN (André Hernan, via Boca Notícias), O Liberal, Lance!, Revista Oeste e Trivela.</p>
`;

const PATRICK_ENCAMINHADO = `
<p class="m-credito">Mercado · informações da ESPN, do SPFC.net, do Avante Meu Tricolor e da Gazeta Esportiva</p>

<p>O zagueiro <strong>Patrick</strong>, titular na campanha do título da Série B, está a uma assinatura de trocar o FURIA Novorizontino pelo São Paulo. Segundo a ESPN, em reportagem publicada neste domingo (20), o clube da capital vai pagar <strong>1,2 milhão de euros, cerca de R$ 7,27 milhões</strong>, em duas parcelas, e o jogador vai assinar por três temporadas. Ainda de acordo com a emissora, todas as partes já deram o OK e falta a assinatura dos documentos. <strong>Até a publicação desta matéria, o portal não encontrou anúncio oficial de nenhum dos dois clubes.</strong></p>

<div class="m-stats">
  <div><b>27</b><span>anos</span></div>
  <div><b>116</b><span>jogos pelo Tigre</span></div>
  <div><b>46</b><span>jogos em 2026</span></div>
  <div><b>2</b><span>parcelas</span></div>
</div>

<h2>O que mudou desde sexta-feira</h2>
<p>Na sexta (18), o portal contou que <a href="/noticias/patrick-sao-paulo-proposta-zagueiro-furia-novorizontino">o São Paulo tinha feito uma proposta formal</a>, ainda sem valor conhecido. De lá para cá, a conversa andou rápido:</p>
<ol class="m-linha">
  <li><time>18.12</time><div><b>A proposta</b>A ESPN noticiou a oferta, com aval do técnico Rafael Guanaes. A Gazeta Esportiva confirmou a negociação e informou que outros clubes também tinham interesse no zagueiro.</div></li>
  <li><time>19.12</time><div><b>O sinal verde</b>A ESPN publicou que o negócio estava encaminhado e que o Novorizontino tinha aceitado vender e receber em duas vezes.</div></li>
  <li><time>20.12</time><div><b>Os valores</b>A emissora detalhou o preço e as datas: a primeira parcela em janeiro de 2027 e a segunda em julho.</div></li>
</ol>

<div class="m-painel">
  <h3>Situação em 20/12</h3>
  <p><b>Encaminhado, segundo a ESPN.</b> Falta assinar. Sem anúncio oficial de São Paulo ou FURIA Novorizontino. Enquanto os documentos não forem assinados, Patrick é jogador do Tigre.</p>
</div>

<h2>Quanto o Tigre vai receber</h2>
<p>Aqui as fontes não batem, e é importante dizer isso ao torcedor:</p>
<table class="m-tabela">
  <thead><tr><th>Veículo</th><th>Valor informado</th><th>Pagamento</th></tr></thead>
  <tbody>
    <tr><td>ESPN (20/12)</td><td>1,2 milhão de euros, cerca de R$ 7,27 milhões</td><td>Duas parcelas: janeiro e julho de 2027</td></tr>
    <tr><td>SPFC.net (19/12)</td><td>Em torno de 1 milhão de dólares, cerca de R$ 6 milhões</td><td>Duas parcelas ao longo de 2027</td></tr>
    <tr><td>Avante Meu Tricolor (20/12)</td><td>Pouco mais de R$ 6 milhões</td><td>Duas parcelas</td></tr>
  </tbody>
</table>
<p>Nenhum dos três informa se o Novorizontino vai ficar com todo o valor ou se há outros donos de parte dos direitos, nem se o clube vai manter uma porcentagem de uma venda futura. São dois pontos que podem mudar bastante o tamanho real do negócio para o Tigre.</p>
<p>O parcelamento tem um contexto. Segundo a ESPN, os dois clubes tiveram um atrito por uma pendência de R$ 1 milhão do São Paulo com o Novorizontino, ligada ao volante Djhordney, resolvida em setembro. Mesmo assim, de acordo com a emissora, o Tigre aceitou receber em duas vezes.</p>

<h2>Até quando vai o contrato</h2>
<p>Outra divergência: a base de contratos do portal e a Tribuna de Jundiaí apontam vínculo até o fim de 2027; a Gazeta Esportiva fala em 2029. O clube não detalhou a informação publicamente. A diferença importa: quanto mais longo o contrato, mais força o vendedor tem para pedir.</p>

<h2>O que o Tigre vai perder em campo</h2>
<p>Patrick chegou a Novo Horizonte depois de passagens por Portuguesa e ABC e virou titular a partir de 2025. Em 2026, fez 46 jogos, com um gol e duas assistências. No total, são 116 partidas pelo clube, segundo o Lance!.</p>
<p>Os números ajudam a entender o interesse. Segundo levantamento do Sofascore citado pelo Avante Meu Tricolor, em 2026 o zagueiro:</p>
<ul>
  <li>venceu <strong>211 duelos</strong> e teve 66% de aproveitamento pelo alto;</li>
  <li>foi driblado <strong>apenas quatro vezes</strong> em toda a temporada;</li>
  <li>não cometeu <strong>nenhum erro</strong> que terminasse em gol do adversário;</li>
  <li>acertou 81% dos passes.</li>
</ul>
<p>É o retrato de um defensor regular, que raramente vira notícia. E é justamente esse tipo de jogador que um time costuma sentir falta quando sai.</p>

<figure class="m-foto">
  <img src="/img/materias/titulo-serie-b-2026-foto.webp" alt="Jogadores do Novorizontino levantam a taça de campeão da Série B no Jorjão" loading="lazy">
  <figcaption>A festa do título da Série B no Jorjão: Patrick foi titular na campanha · Foto: Juan Rodrigues e Rainier Moura/Novorizontino</figcaption>
</figure>

<h2>Como vai ficar a zaga</h2>
<p>O setor já era o mais mexido do elenco. Sem Patrick, as opções vão ser estas:</p>
<table class="m-tabela">
  <thead><tr><th>Zagueiro</th><th>Situação</th></tr></thead>
  <tbody>
    <tr><td><b>Eduardo Brock</b></td><td>Remanescente do time campeão</td></tr>
    <tr><td><b>Jefferson Maciel</b></td><td>Reforço oficial, ex-Avaí, contrato até 2028</td></tr>
    <tr><td><b>Lucas Ribeiro</b></td><td>Reforço oficial, ex-Goiás</td></tr>
    <tr><td><b>Kauan Alemão</b></td><td>Voltou de empréstimo ao Athletico-PR</td></tr>
  </tbody>
</table>
<p>Carlinhos, que também fez parte do grupo campeão, voltou ao Noroeste no começo do mês. Na prática, a dupla de zaga que vai estrear em Itaquera pode ser quase toda nova. Com a estreia marcada para 10 de janeiro, Enderson Moreira vai ter cerca de três semanas para montá-la.</p>
<p>No site oficial, na sexta (18), o executivo Edgard Montemor projetou de 11 a 12 reforços para a temporada. Ele não falou de Patrick. Se a venda se confirmar, a reposição na zaga deve entrar nessa conta.</p>

<h2>Os pontos de vista</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Por que vender faz sentido</h3>
    <p><b>Caixa:</b> o próprio Montemor admitiu ao portal que o orçamento do Tigre é "muito inferior" ao da maioria da Série A. <b>Momento:</b> o zagueiro sai valorizado pelo título. <b>Reposição já começou:</b> dois zagueiros foram contratados e um voltou de empréstimo.</p>
  </div>
  <div class="m-painel">
    <h3>Por que preocupa</h3>
    <p><b>Entrosamento:</b> sai um titular a três semanas da estreia. <b>Experiência de casa:</b> são 116 jogos no clube. <b>Reforço para um rival:</b> o São Paulo vai estar no Paulistão e na Série A, e o Tigre vai cruzar com ele pelo menos três vezes em 2027.</p>
  </div>
</div>

<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, a venda é compreensível, mas o preço não parece alto. Pelo valor da ESPN, o São Paulo vai levar por pouco mais de R$ 7 milhões um titular campeão nacional, de 27 anos, que quase não falhou em 2026. Para um clube que vai disputar a primeira Série A da história, esse dinheiro ajuda, mas só vai valer a pena se virar reposição rapidamente.</p>
<p>O lado positivo é que a diretoria parece ter se antecipado: trouxe dois zagueiros antes de a venda avançar. O risco é de tempo. Defesa é o setor que mais depende de repetição, e o Tigre vai abrir o ano contra o Corinthians, fora de casa, com outros dois jogos na semana seguinte.</p>
<p>Também há uma leitura maior. Em um mês, o Novorizontino viu Rômulo voltar ao Palmeiras, Robson sair e agora pode perder Patrick. É o preço de ser campeão: o mercado olha para quem ganha. A resposta vai estar na qualidade de quem chega.</p>

<h2>O reencontro já tem data</h2>
<p>Se a transferência for assinada, o torcedor não vai esperar muito para rever o zagueiro. O FURIA Novorizontino recebe o São Paulo no Jorjão em <strong>14 de fevereiro</strong>, na última rodada da primeira fase do <a href="/tabela">Paulistão</a>. Na Série A, os times se enfrentam na 10ª rodada, na capital, e na 29ª, em Novo Horizonte, segundo <a href="/noticias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos">a tabela da CBF</a>.</p>

<h2>O que vem agora</h2>
<p>Segundo a ESPN, o São Paulo trabalha para concluir o negócio ainda neste domingo. Depois devem vir os exames médicos, a assinatura e o anúncio. Quando algum dos clubes confirmar, o portal publica uma nova matéria. O andamento de todas as negociações fica no <a href="/mercado">Placar do Mercado</a>.</p>

<p class="m-credito">Fontes: ESPN (18, 19 e 20/12), Gazeta Esportiva, SPFC.net, Avante Meu Tricolor (com dados do Sofascore), Tribuna de Jundiaí, Lance! e site oficial do FURIA Novorizontino.</p>
`;

const GUI_NEGAO_PRIORIDADE = `
<p class="m-credito">Mercado · informações de Bolavip, ESPN, Diário do Grande ABC e Gávea News</p>

<p>A disputa por <strong>Gui Negão</strong> mudou de figura. Segundo o Bolavip, a negociação do Corinthians com o Internacional não avançou, e o <strong>FURIA Novorizontino passou a ter prioridade</strong> para levar o atacante de 19 anos por empréstimo. O site também publicou o número que faltava: uma opção de compra de <strong>2 milhões de euros</strong>. Mas o caso não está resolvido. Neste domingo (20), o Diário do Grande ABC ainda trata a conversa com o Inter como aberta, e a ESPN informou que um clube da Turquia também estuda uma oferta.</p>

<p><strong>Até a publicação desta matéria, o portal não encontrou anúncio de nenhum dos clubes.</strong></p>

<div class="m-stats">
  <div><b>R$ 1 mi</b><span>pelo empréstimo</span></div>
  <div><b>€ 2 mi</b><span>opção de compra</span></div>
  <div><b>15%</b><span>taxa de vitrine</span></div>
  <div><b>1</b><span>ano de contrato</span></div>
</div>
<p class="m-credito">Valores da proposta do Novorizontino publicados pelo Bolavip em 19/12; o site não informa a origem dos números.</p>

<h2>O que muda em relação à primeira matéria</h2>
<p>Na <a href="/noticias/gui-negao-corinthians-furia-novorizontino-internacional-disputa-proposta">matéria anterior</a>, o portal mostrou que, segundo a imprensa, o Corinthians e o próprio jogador preferiam a proposta do Inter. Três informações publicadas neste fim de semana mexem nesse quadro:</p>
<ol>
  <li><strong>O Inter perdeu espaço.</strong> Segundo o Bolavip, o Corinthians descartou o acordo com o clube gaúcho porque outras equipes ofereceram condições melhores.</li>
  <li><strong>O Inter já se mexeu por outro nome.</strong> De acordo com a ESPN, o clube acertou o empréstimo por um ano do centroavante Pedro Raul, também do Corinthians.</li>
  <li><strong>Apareceu um concorrente de fora.</strong> A ESPN apurou que o Göztepe, da Turquia, está interessado em Gui Negão e estuda um pedido de empréstimo, ainda sem oferta oficial.</li>
</ol>

<div class="m-painel">
  <h3>Situação em 20/12</h3>
  <p><b>Tigre com prioridade, segundo o Bolavip.</b> Inter com conversa travada na questão salarial, segundo o Diário do Grande ABC. Göztepe interessado, sem proposta formal, segundo a ESPN. <b>Nada assinado.</b></p>
</div>

<h2>A proposta do Tigre, ponto a ponto</h2>
<table class="m-tabela">
  <thead><tr><th>Item</th><th>O que foi publicado</th><th>Fonte</th></tr></thead>
  <tbody>
    <tr><td>Formato</td><td>Empréstimo de um ano</td><td>Bolavip e Meu Timão</td></tr>
    <tr><td>Pagamento ao Corinthians</td><td>R$ 1 milhão pela cessão</td><td>Bolavip e Meu Timão</td></tr>
    <tr><td>Opção de compra</td><td>2 milhões de euros, ao fim do empréstimo</td><td>Bolavip</td></tr>
    <tr><td>Taxa de vitrine</td><td>15% de uma venda feita a outro clube durante o empréstimo</td><td>Bolavip e Gávea News</td></tr>
    <tr><td>Salário</td><td>Cerca de R$ 200 mil por mês, ante os R$ 120 mil atuais</td><td>Esporte News Mundo</td></tr>
  </tbody>
</table>

<h3>O que é a taxa de vitrine</h3>
<p>É uma compensação para o clube que dá espaço ao jogador. Se Gui Negão estiver no Tigre e o Corinthians vender o atacante a um terceiro clube, o Novorizontino vai ficar com uma parte do dinheiro: 15%, pelos números publicados. É uma forma de o clube não sair de mãos vazias se o jogador brilhar e for embora antes do fim do empréstimo.</p>

<h3>E a opção de 2 milhões de euros?</h3>
<p>No câmbio usado pela ESPN em outra negociação deste domingo, o valor dá cerca de R$ 12 milhões. É metade dos 4 milhões de euros que o Inter ofereceu, segundo o Esporte News Mundo, numa obrigação de compra ligada a metas. Para o Tigre, a diferença é de natureza: opção é escolha, obrigação é compromisso. Se o atacante não render, o clube devolve o jogador sem pagar a compra.</p>

<h2>Por que o Inter travou</h2>
<p>Segundo o Diário do Grande ABC, o nó é salarial. O Inter ofereceu o meia Alan Patrick, de 35 anos, dono de um dos maiores salários do elenco, e acenou com Vitinho. O Corinthians quer dividir custos ou readequar esse salário. Além disso, há pendências de registro de jogadores na Fifa que precisam ser resolvidas.</p>
<p>O Novorizontino, segundo o mesmo jornal, oferece empréstimo com aumento de salário e a vitrine da Série A. Nenhuma das fontes consultadas cita jogadores do Tigre como parte do negócio.</p>

<h2>O que ainda pode dar errado</h2>
<ul>
  <li><strong>O Corinthians prefere vender.</strong> A ESPN apurou que a prioridade do clube é uma venda, e não um empréstimo. Uma oferta de compra vinda do exterior pode mudar tudo.</li>
  <li><strong>O jogador também escolhe.</strong> Até sexta-feira (18), parte da imprensa apontava que ele via com bons olhos o projeto do Inter. O portal não encontrou declaração pública dele sobre o assunto.</li>
  <li><strong>O Göztepe.</strong> O interesse existe, segundo a ESPN, mas ainda não virou proposta.</li>
</ul>

<h2>O momento do atacante</h2>
<p>Gui Negão teve um 2026 de poucos gols: foram dois em 26 partidas pelo Corinthians, segundo a ESPN. A emissora também informa que ele não vai ter espaço com o técnico Clarence Seedorf em 2027. O contrato com o clube paulista vai até 2030.</p>
<p>Os números pedem cautela, mas explicam a oportunidade. Um atacante de 19 anos, campeão da Copa do Brasil de 2025, só fica disponível por empréstimo quando precisa jogar mais. No Tigre, ele entraria num setor que perdeu Robson, artilheiro do time, e que já recebeu Carlos Eduardo e Perotti. Em entrevista ao portal, Edgard Montemor disse que o clube <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">deve trazer dois centroavantes</a>.</p>

<figure class="m-foto">
  <img src="/img/materias/pre-temporada-avaliacao-ct-18-12-foto.webp" alt="Jogador do FURIA Novorizontino faz teste de força em aparelho no CT, acompanhado por um profissional da comissão" loading="lazy">
  <figcaption>O elenco já trabalha no CT Gino de Biasi: quem chegar agora vai ter três semanas até a estreia · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<h2>Uma vantagem no regulamento</h2>
<p>Há um detalhe que joga a favor do negócio. Pelas <a href="/noticias/regras-serie-a-2027-o-que-muda-furia-novorizontino">novas regras da Série A 2027</a>, cada clube vai ter uma Lista B só para jogadores Sub-23, com 20 vagas e trocas sem limite. Com 19 anos, Gui Negão pode entrar nela e não ocupar uma das 30 vagas da lista principal.</p>

<h2>Os pontos de vista</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>A favor</h3>
    <p><b>Risco controlado:</b> R$ 1 milhão pelo ano e compra só se o clube quiser. <b>Proteção:</b> a taxa de vitrine garante algum retorno em caso de venda. <b>Perfil:</b> juventude num ataque que tem nomes mais experientes.</p>
  </div>
  <div class="m-painel">
    <h3>Contra</h3>
    <p><b>Salário:</b> R$ 200 mil por mês pesa para quem tem orçamento menor que o dos rivais. <b>Produção:</b> dois gols na temporada é pouco para resolver o problema de centroavante. <b>Compra cara:</b> cerca de R$ 12 milhões seria um valor alto para o padrão do clube.</p>
  </div>
</div>

<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, se os números do Bolavip se confirmarem, o Tigre montou uma boa proposta. Ela não depende de troca, coloca dinheiro no caixa do Corinthians e deixa o risco maior para depois, quando o clube já vai saber se o jogador deu certo.</p>
<p>Mas o torcedor precisa segurar a expectativa. Prioridade não é acordo, e a informação da prioridade vem de um veículo, enquanto outro ainda vê o Inter na conversa. Também não dá para tratar Gui Negão como o substituto de Robson. Ele seria uma aposta, e das boas, para dividir o ataque com um centroavante pronto.</p>

<h2>O que vem agora</h2>
<p>A decisão está com o Corinthians, que volta aos treinos em 26 de dezembro, segundo a Tribuna de Jundiaí. Há uma coincidência no caminho: o clube é o primeiro adversário do Tigre em 2027, em 10 de janeiro, em Itaquera. Não há informação pública sobre uma cláusula que impeça o atacante de jogar essa partida em caso de empréstimo.</p>
<p>Se houver definição, o portal publica uma nova matéria. Acompanhe também o <a href="/mercado">Placar do Mercado</a>.</p>

<p class="m-credito">Fontes: Bolavip (19/12), ESPN (19 e 20/12), Diário do Grande ABC (20/12), Gávea News e Esporte News Mundo (via Terra), Meu Timão e Tribuna de Jundiaí. Foto do jogador na capa: reprodução.</p>
`;

const REGRAS_SERIE_A_2027 = `
<p class="m-credito">Brasileirão Série A 2027 · com informações oficiais da CBF, divulgadas em 18 de dezembro de 2026</p>

<p>A primeira Série A do FURIA Novorizontino vai ser disputada com regras novas. No Conselho Técnico realizado na sexta-feira (18), no Rio de Janeiro, a CBF apresentou aos 20 clubes as mudanças do regulamento de 2027. Há novidades no mercado, na montagem do elenco, no uso do VAR e até na estrutura dos estádios, com um prazo que atinge diretamente o Jorjão: <strong>os clubes que subiram precisam ter o impedimento semiautomático instalado até 19 de janeiro</strong>. O portal explica cada ponto e o que ele significa para o Tigre.</p>

<div class="m-stats">
  <div><b>50</b><span>inscritos por clube</span></div>
  <div><b>8</b><span>estrangeiros por jogo</span></div>
  <div><b>19.01</b><span>prazo para a tecnologia no estádio</span></div>
  <div><b>27.01</b><span>1ª rodada</span></div>
</div>

<h2>1. Acabou o limite de 12 jogos para trocar de clube</h2>
<p>Até 2026, um jogador que passasse de 12 partidas por um clube no Brasileirão não podia defender outro na mesma edição. Esse limite caiu. Também deixou de existir o teto de cinco atletas que cada time podia contratar de outros clubes da Série A durante o campeonato.</p>
<p>Uma trava continua: <strong>cada atleta só pode jogar por mais um clube</strong> no mesmo Brasileirão.</p>
<div class="m-painel">
  <h3>O que muda para o Tigre</h3>
  <p>É uma regra de dois lados. O clube vai poder buscar, no meio do ano, jogadores que estejam sem espaço em outros times da elite, mesmo que já tenham jogado bastante. Mas também pode ver um destaque seu sair para um rival da própria Série A em pleno campeonato.</p>
</div>

<h2>2. Elenco dividido em duas listas</h2>
<p>Cada clube vai poder inscrever até 50 jogadores:</p>
<table class="m-tabela">
  <thead><tr><th>Lista</th><th>Vagas</th><th>Quem pode</th><th>Trocas</th></tr></thead>
  <tbody>
    <tr><td><b>A</b></td><td>30</td><td>Qualquer idade</td><td>Até 8 no campeonato</td></tr>
    <tr><td><b>B</b></td><td>20</td><td>Sub-23, nascidos a partir de 2004</td><td>Sem limite</td></tr>
  </tbody>
</table>
<p>Mudar um atleta de uma lista para a outra não conta como substituição. A partir de 2030, a divisão vai ser de 25 e 25.</p>
<p>Um esclarecimento: a primeira comunicação da CBF deu a entender que a Lista A era só para jogadores acima de 23 anos, e parte da imprensa publicou assim. A própria entidade corrigiu: a lista principal não tem restrição de idade.</p>
<div class="m-painel">
  <h3>O que muda para o Tigre</h3>
  <p>Jovens passam a valer mais. Um reforço Sub-23 pode entrar na Lista B e deixar livre uma das 30 vagas principais. É o caso de <a href="/noticias/gui-negao-prioridade-furia-novorizontino-opcao-compra-inter-goztepe">Gui Negão</a>, de 19 anos, que o clube negocia com o Corinthians. A regra também abre caminho para o aproveitamento da base.</p>
</div>

<h2>3. As datas das janelas</h2>
<ul>
  <li><strong>Primeira janela:</strong> de 4 de janeiro a 2 de março.</li>
  <li><strong>Exceção dos estaduais:</strong> de 3 de março a 2 de abril, só dentro do país e para jogadores que comprovem participação nos estaduais.</li>
  <li><strong>Segunda janela:</strong> de 19 de julho a 10 de setembro.</li>
  <li><strong>Último dia para inscrever:</strong> a véspera da 30ª rodada, prevista para 7 de outubro.</li>
  <li><strong>Último dia para substituir na lista:</strong> até o início da 32ª rodada, prevista para 17 de outubro.</li>
</ul>
<p>A exceção de março é interessante para quem sobe. O Paulistão termina em 7 de março e costuma revelar jogadores de clubes menores, que o Tigre vai poder buscar logo depois do estadual.</p>

<h2>4. Menos estrangeiros a cada ano</h2>
<p>Em 2027, cada time vai poder relacionar até <strong>oito estrangeiros por jogo</strong>. O número vai cair ano a ano: sete em 2028, seis em 2029 e cinco em 2030. Segundo a CBF, o objetivo é dar mais espaço a brasileiros Sub-23.</p>

<h2>5. A tecnologia que o Jorjão vai precisar ter</h2>
<p>Todos os jogos da Série A vão ter impedimento semiautomático, sistema que ajuda a arbitragem a marcar a posição dos jogadores com mais rapidez. Para os estádios de quem subiu, a instalação deve ser feita até <strong>19 de janeiro</strong>, oito dias antes da data prevista para a primeira rodada.</p>
<p>O Novorizontino estreia justamente em casa, contra o Coritiba, em 27 ou 28 de janeiro. Ou seja, o Jorjão vai precisar estar pronto já na rodada de abertura. O portal não encontrou informação pública do clube sobre o andamento da instalação.</p>

<figure class="m-foto">
  <img src="/img/materias/jorjao-drone-foto.webp" alt="Vista aérea do estádio Jorge Ismael de Biasi, com o gramado e as arquibancadas em preto e amarelo" loading="lazy">
  <figcaption>O Jorjão vai receber a tecnologia de impedimento semiautomático antes da estreia · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<h2>6. O que muda dentro de campo</h2>
<ul>
  <li><strong>VAR em escanteio:</strong> o árbitro de vídeo vai poder corrigir um escanteio marcado por engano, desde que isso não atrase o reinício do jogo.</li>
  <li><strong>Parada para hidratação:</strong> pausa de três minutos aos 22 minutos de cada tempo, em todos os jogos, até 31 de março. Vai valer nas primeiras rodadas, no auge do calor.</li>
</ul>

<h2>7. Desempate: a ordem continua a mesma</h2>
<p>Para quem vai brigar para ficar na elite, cada critério conta:</p>
<ol>
  <li>Número de vitórias</li>
  <li>Saldo de gols</li>
  <li>Gols marcados</li>
  <li>Confronto direto (só quando o empate é entre dois clubes)</li>
  <li>Menos cartões vermelhos</li>
  <li>Menos cartões amarelos</li>
  <li>Sorteio</li>
</ol>
<p>O primeiro item tem um recado claro: com os mesmos pontos, quem venceu mais fica na frente. Um time que empata muito sai perdendo.</p>

<h2>8. Dívidas podem tirar pontos</h2>
<p>A CBF também endureceu as regras para clubes em recuperação judicial. A partir de 2027, quem atrasar por mais de 60 dias uma parcela devida a credores do futebol, como clubes, atletas e comissão técnica, vai perder <strong>seis pontos</strong>. Antes da punição, o clube tem dez dias para provar que não há atraso. A partir de 2028, o próprio pedido de recuperação vai custar nove pontos.</p>
<p>É uma mudança que pode mexer na tabela de rivais ao longo do ano e, por isso, interessa a todos que lutam contra a queda.</p>

<h2>9. Técnicos com licença</h2>
<p>O treinador precisa ter a Licença PRO da CBF, ou estar matriculado no curso. Para os auxiliares, a exigência é a Licença A. Profissionais estrangeiros vão precisar de licenças homologadas pela CBF Academy.</p>

<h2>10. A pausa no meio do ano</h2>
<p>O campeonato vai parar para a Copa do Mundo Feminina, que o Brasil vai receber. A última rodada antes da pausa é a 19ª, em 16 e 17 de junho, e a volta vai ser em 28 de julho. No intervalo, os clubes têm recesso de 24 de junho a 11 de julho e uma nova pré-temporada de 12 a 26 de julho.</p>
<p>Repare na coincidência: a segunda janela abre em 19 de julho, no meio dessa preparação. Quem precisar corrigir o elenco vai ter tempo de treinar com os reforços.</p>

<h2>Os pontos de vista</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Onde o Tigre pode ganhar</h3>
    <p><b>Mercado interno mais aberto</b> para achar oportunidades no meio do ano. <b>Lista B</b> que valoriza jovens, mais baratos. <b>Pausa longa</b> para ajustar o time antes do returno.</p>
  </div>
  <div class="m-painel">
    <h3>Onde pode perder</h3>
    <p><b>Assédio dos mais ricos</b>, que agora podem tirar um destaque do elenco durante o campeonato. <b>Só oito trocas</b> na lista principal: errar contratação custa caro. <b>Prazo curto</b> para a tecnologia no estádio.</p>
  </div>
</div>

<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, o fim do limite de 12 jogos é a mudança mais importante para um clube do tamanho do Novorizontino. No papel, a regra é igual para todos. Na prática, quem tem mais dinheiro escolhe primeiro. Um atacante que fizer um grande primeiro turno pelo Tigre pode virar alvo de um concorrente direto em julho.</p>
<p>A defesa contra isso é contratual: vínculos mais longos e multas altas. As renovações recentes, como a de Léo Naldi até 2029, vão nessa direção.</p>
<p>Já as listas premiam o planejamento. Com apenas oito trocas na Lista A, o elenco de janeiro precisa nascer perto do que vai terminar o ano. É mais um motivo para acompanhar de perto os reforços que ainda vão chegar.</p>

<h2>O que vem agora</h2>
<p>A CBF prevê para o início de janeiro a "Rodada 0", encontro em que os clubes vão discutir e votar as diretrizes de arbitragem. Para saber quando e contra quem o Tigre joga, veja <a href="/noticias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos">os 38 jogos da Série A 2027</a>.</p>

<p class="m-credito">Fontes: CBF (Conselho Técnico da Série A 2027, 18/12/2026, e tabela básica, 19/12/2026) e Diário do Nordeste (15/12).</p>
`;

const EXAMES_CARDIO_2027 = `<p class="m-credito">Fotos: Ozzair Jr./FURIA Novorizontino · Fonte: Assessoria de Imprensa do FURIA Novorizontino · Capa: foto de Ozzair Jr./FURIA Novorizontino, arte do Portal O Novorizontino</p>

<p>O FURIA Novorizontino fechou a primeira semana de pré-temporada com o coração do elenco passado a limpo. Na tarde de sábado (19), os jogadores fizeram o ecocardiograma, divididos em grupos, e concluíram a bateria de exames cardiológicos que abre a preparação para a temporada de 2027, a da estreia do clube na Série A. As informações são da assessoria de imprensa do clube.</p>

<p>Os exames foram acompanhados pelos médicos cardiologistas Guilherme Ferreira e Ricardo Marques. Além do eletrocardiograma e do ecocardiograma, a semana incluiu exames de sangue, avaliações físicas, testes de força, avaliação isocinética e análise de composição corporal.</p>

<figure class="m-foto">
  <img src="/img/materias/exames-cardio-2027-1.webp" alt="Atleta do FURIA Novorizontino faz o ecocardiograma na pré-temporada" loading="lazy">
  <figcaption>Ecocardiograma na tarde de sábado (19), no encerramento da primeira semana de pré-temporada · Foto: Ozzair Jr./FURIA Novorizontino</figcaption>
</figure>

<div class="m-stats">
  <div><b>19.12</b><span>dia do ecocardiograma, no fim da 1ª semana</span></div>
  <div><b>2</b><span>cardiologistas acompanharam os exames</span></div>
  <div><b>6</b><span>tipos de avaliação na semana</span></div>
  <div><b>21</b><span>dias até a estreia no Paulistão, em 10/01</span></div>
</div>

<h2>Por que os exames vêm primeiro</h2>
<p>Não é uma escolha do clube. A Confederação Brasileira de Futebol (CBF) determina que os clubes apresentem atestado de aptidão física e a relação dos exames realizados antes de registrar o contrato de cada atleta. Sem essa documentação em dia, o jogador não pode ser inscrito.</p>
<p>Por isso a avaliação cardiológica costuma abrir a pré-temporada em todo o futebol profissional. É ela que confirma que o atleta pode encarar a carga de treinos e de jogos que vem pela frente, e é também a etapa que pode identificar alguma alteração que exija acompanhamento antes que ela vire um problema em campo.</p>

<blockquote class="m-citacao">No esporte de alto rendimento, a saúde também faz parte da performance.<cite>Guilherme Ferreira, médico cardiologista</cite></blockquote>

<p>Segundo o especialista, a avaliação cardíaca serve para identificar doenças, prevenir eventos cardíacos e dar segurança aos atletas, preservando a saúde e o desempenho de cada um.</p>

<div class="m-painel">
  <h3>Entenda os exames</h3>
  <p class="m-credito">Explicação: Redação O Novorizontino, com base em descrições gerais dos exames; os exames feitos no clube constam da nota oficial.</p>
  <p><b>Eletrocardiograma.</b> Registra a atividade elétrica do coração. É rápido, feito com eletrodos no peito, e mostra o ritmo e o funcionamento elétrico do músculo cardíaco.</p>
  <p><b>Ecocardiograma.</b> É um ultrassom do coração. Mostra a estrutura, o tamanho das câmaras, as válvulas e como o coração bombeia o sangue.</p>
  <p><b>Avaliação isocinética.</b> Mede, em um aparelho específico, a força dos músculos em velocidade controlada e compara os dois lados do corpo, o que ajuda a apontar desequilíbrios que aumentam o risco de lesão.</p>
  <p><b>Composição corporal.</b> Separa o que é massa muscular, gordura e água no corpo do atleta, para orientar a preparação e a alimentação.</p>
</div>

<figure class="m-foto">
  <img src="/img/materias/exames-cardio-2027-2.webp" alt="Jogador do FURIA Novorizontino durante avaliação cardiológica" loading="lazy">
  <figcaption>Os atletas foram divididos em grupos para os exames · Foto: Ozzair Jr./FURIA Novorizontino</figcaption>
</figure>

<h2>O que o clube faz com os resultados</h2>
<p>Os dados não ficam só na pasta da CBF. De acordo com o clube, as informações vão servir para definir as cargas de treino, montar os protocolos de prevenção de lesões e fazer ajustes individuais na preparação física de cada jogador para o início da temporada.</p>
<p>Na prática, é o retrato de como cada atleta voltou das férias. Quem chega mais pesado, quem perdeu força em uma perna, quem precisa de um trabalho específico: tudo isso aparece nesta primeira semana e orienta o que a comissão técnica de Enderson Moreira vai fazer até a estreia.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O calendário apertado</h3>
    <p>Entre a reapresentação, em <b>16 de dezembro</b>, e a estreia no Paulistão, em <b>10 de janeiro</b>, são menos de quatro semanas de preparação, com as festas de fim de ano no meio.</p>
  </div>
  <div class="m-painel">
    <h3>Ano de Série A</h3>
    <p>O Tigre vai jogar a primeira divisão pela primeira vez na história. Um elenco bem avaliado desde o primeiro dia é parte do plano para aguentar uma temporada mais longa e mais exigente.</p>
  </div>
</div>

<h2>E os reforços?</h2>
<p>O clube lembrou que já anunciou cinco reforços que ainda não se integraram ao elenco. Como a exigência da CBF vale para o registro de todos os contratos, eles também vão passar pela avaliação médica quando chegarem a Novo Horizonte.</p>

<p class="m-chips-titulo">Reforços anunciados, ainda fora do grupo</p>
<div class="m-chips">
  <span><a href="/noticias/jefferson-maciel-oficial-furia-novorizontino-zagueiro">Jefferson Maciel · ZAG</a></span>
  <span><a href="/noticias/furia-novorizontino-quatro-reforcos-oficiais-serie-a-2027-quem-sao-o-que-falta">Lucas Ribeiro · ZAG</a></span>
  <span><a href="/noticias/marcelo-hermes-furia-novorizontino-2027">Marcelo Hermes · LAT</a></span>
  <span><a href="/noticias/carlos-eduardo-oficial-furia-novorizontino-atacante">Carlos Eduardo · ATA</a></span>
  <span><a href="/noticias/perotti-acerta-furia-novorizontino-atacante-sport">Perotti · ATA</a></span>
</div>

<p>Enquanto isso, a base é a mesma que levantou a taça: o clube manteve a espinha dorsal do time campeão da Série B de 2026.</p>


<h2>Os próximos passos</h2>
<ol class="m-linha">
  <li><time>16.12</time><div><b>Reapresentação</b>O elenco voltou das férias e começou a primeira semana de trabalho.</div></li>
  <li><time>19.12</time><div><b>Exames cardiológicos</b>Ecocardiograma encerra a bateria de avaliações da primeira semana.</div></li>
  <li><time>10.01</time><div><b>Estreia no Paulistão</b>Corinthians x FURIA Novorizontino, em Itaquera, na primeira rodada.</div></li>
</ol>

<p>A pré-temporada segue intensa nas próximas semanas, e a expectativa do clube é de um Tigre competitivo desde a primeira rodada. Para quem vai acompanhar a estreia, o portal já reuniu <a href="/noticias/corinthians-x-furia-novorizontino-onde-assistir-horario-ingressos-escalacoes-paulistao-2027">horário, onde assistir e ingressos de Corinthians x FURIA Novorizontino</a> e <a href="/noticias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar">como chegar a Itaquera</a>.</p>

<p>Leia também: <a href="/noticias/reapresentacao-furia-novorizontino-quarta-16-carlos-eduardo-jefferson-maciel-leo-naldi">como foi a reapresentação do elenco</a>.</p>

<p class="m-credito">Fonte: <a href="https://www.gremionovorizontino.com.br/2026/12/20/furia-novorizontino-conclui-exames-cardiologicos-na-primeira-semana-de-pre-temporada/" target="_blank" rel="noopener">Assessoria de Imprensa do FURIA Novorizontino (nota de 20/12/2026)</a> · Fotos: Ozzair Jr./FURIA Novorizontino</p>
`;

const EXCLUSIVO_ESCUDO_SEM_GREMIO = `<p class="m-credito">Apuração exclusiva do Portal O Novorizontino · Escudos: reprodução do site oficial do clube · Foto da camisa: Divulgação/FURIA Novorizontino · Artes: Portal O Novorizontino</p>

<p>O portal apurou que o FURIA Novorizontino já trocou o escudo no próprio site oficial. Desde a manhã de sábado (19), o símbolo que aparece no topo de gremionovorizontino.com.br e ao lado do nome do time na tabela de jogos não traz mais a palavra <strong>“Grêmio”</strong>. Na faixa preta que corta o escudo, onde antes se lia “Grêmio Novorizontino”, agora está escrito apenas <strong>“Novorizontino”</strong>. A data de fundação, 01-03-2010, continua no círculo do alto, e as listras amarelas e pretas seguem no lugar.</p>

<p>A troca não foi anunciada. Até a tarde deste domingo (20), não havia nota no site oficial nem notícia em outros veículos sobre um escudo novo. O que existe é o registro técnico da mudança, que fica público no sistema do site do clube, e uma pista que estava à vista de todos desde o dia 11: o escudo bordado na camisa de 2027 já é esse mesmo desenho, sem o “Grêmio”.</p>

<div class="m-stats">
  <div><b>19.12</b><span>dia em que o arquivo novo entrou no site oficial</span></div>
  <div><b>11h53</b><span>horário do cadastro do arquivo “LOGO NOVORIZONTINO ATUALIZADO”</span></div>
  <div><b>1</b><span>palavra a menos na faixa: sai o “Grêmio”</span></div>
  <div><b>2010</b><span>ano de fundação, mantido no círculo do escudo</span></div>
</div>

<figure class="m-foto">
  <img src="/img/materias/escudo-sem-gremio-comparativo.webp" alt="Comparação entre o escudo antigo, com Grêmio Novorizontino na faixa, e o escudo publicado no site oficial em 19 de dezembro, só com Novorizontino" loading="lazy">
  <figcaption>À esquerda, o escudo que o site usava; à direita, o arquivo publicado em 19/12 · Escudos: reprodução do site oficial do clube · Arte: Portal O Novorizontino</figcaption>
</figure>

<h2>O registro da troca</h2>
<p>O site oficial do clube funciona em WordPress, e o sistema guarda a data de cada arquivo enviado. Foi aí que a mudança apareceu. No sábado, às 11h53 (horário de Brasília), entrou no site um arquivo de imagem com o título <strong>“LOGO NOVORIZONTINO ATUALIZADO”</strong>. Um minuto depois, às 11h54, o cadastro do time no sistema de jogos do site foi atualizado: a ficha, criada em fevereiro de 2022 e que ainda tem o endereço “gremio-novorizontino”, passou a usar o escudo novo e aparece com o nome <strong>FURIA Novorizontino</strong>. O servidor do site confirma o horário: as versões do arquivo foram gravadas às 14h53 no horário de Greenwich, que são 11h53 em Brasília.</p>

<p>É por isso que, desde sábado, qualquer torcedor que abre o calendário de jogos no site vê o Tigre listado com o escudo sem o “Grêmio”. O título do arquivo também diz muito: o clube não o chamou de rascunho nem de versão de teste, mas de logo “atualizado”.</p>

<figure class="m-foto">
  <img src="/img/materias/escudo-sem-gremio-registro.webp" alt="Ficha com os dados do arquivo do escudo novo no site oficial: cadastrado em 19 de dezembro, às 11h53, com o time chamado FURIA Novorizontino" loading="lazy">
  <figcaption>Os dados públicos do sistema do site oficial, consultados pelo portal em 20/12 · Arte: Portal O Novorizontino</figcaption>
</figure>

<div class="m-duo">
  <div class="m-painel">
    <h3>O que já mudou no site</h3>
    <p>O escudo do topo da página e o escudo do time na tabela de jogos. O nome do time no calendário, que já é <b>FURIA Novorizontino</b>.</p>
  </div>
  <div class="m-painel">
    <h3>O que ainda não mudou</h3>
    <p>O endereço do site, gremionovorizontino.com.br, o título da página, “Grêmio Novorizontino”, e a imagem que aparece quando alguém compartilha o site, que ainda é o escudo com o “Grêmio”, num arquivo de 2022.</p>
  </div>
</div>

<h2>O que mudou no desenho</h2>
<p>O portal comparou, ponto a ponto, o escudo novo com o arquivo do escudo antigo, que o próprio site do clube ainda guarda. A estrutura é a mesma: o formato de brasão, o círculo com a data de fundação, a faixa preta na diagonal e as listras verticais em amarelo e preto. As diferenças estão nos detalhes, e são quatro.</p>

<ol class="m-linha">
  <li><time>1</time><div><b>Sai o “Grêmio”</b>A faixa diagonal agora traz só “NOVORIZONTINO”. Com uma palavra a menos, as letras ficaram maiores e ocupam a faixa quase de ponta a ponta.</div></li>
  <li><time>2</time><div><b>Fica a data de fundação</b>O círculo com 01-03-2010 continua no alto, à esquerda, com uma fonte mais limpa.</div></li>
  <li><time>3</time><div><b>Cores novas</b>O amarelo ficou mais quente, quase dourado (de #FAEC24 para #F5DC35), e o preto absoluto deu lugar a um grafite escuro (de #000000 para #282626), segundo a medição do portal nos arquivos.</div></li>
  <li><time>4</time><div><b>Traço mais leve</b>Some a sombra que dava um efeito 3D à borda inferior, e o contorno ficou mais largo: a proporção entre largura e altura passou de cerca de 1,02 para 1,10.</div></li>
</ol>

<p>Não é um escudo novo do zero, mas um redesenho. A identidade que o torcedor reconhece de longe, o aurinegro listrado, está toda lá. O que muda é o nome escrito nela e o acabamento, que ficou mais parecido com o de uma marca pensada para telas, aplicativos e transmissões.</p>

<h2>A pista estava na camisa</h2>
<p>O desenho não surgiu agora. Ele já estava no peito do novo uniforme, apresentado pelo clube na noite de 11 de dezembro. Na camisa 1 de 2027, feita pela Physicus, a pantera da FURIA aparece bordada ao lado do escudo do Tigre, e esse escudo já mostra só “NOVORIZONTINO” na faixa, com a data 01-03-2010 no círculo. Na época, a atenção ficou toda na convivência dos dois símbolos no peito, e a mudança dentro do escudo passou quase despercebida.</p>

<figure class="m-foto">
  <img src="/img/materias/camisas-2027-escudos.webp" alt="Detalhe da camisa do FURIA Novorizontino 2027 com a pantera da FURIA bordada ao lado do escudo com a faixa escrita Novorizontino" loading="lazy">
  <figcaption>No detalhe da camisa de 2027, o escudo bordado já aparece só com “Novorizontino” na faixa · Reprodução/Instagram FURIA Novorizontino</figcaption>
</figure>

<p>O próprio texto oficial do lançamento deixou a pista. Segundo a nota da assessoria do clube, de 11 de dezembro, o processo de criação dos uniformes foi liderado pelo marketing da FURIA Novorizontino e, nos detalhes finais, “para definir as posições do escudo FURIA e as modificações no escudo do Grêmio Novorizontino”, envolveu designers de Novo Horizonte, estudantes de Jornalismo e Publicidade da região, influenciadores locais e torcedores de diferentes gerações.</p>

<blockquote class="m-citacao">A nova camisa e os elementos da identidade visual serão apresentados nas próximas semanas a partir desse processo criativo.<cite>Nota oficial do clube sobre a cocriação dos uniformes, 9 de dezembro</cite></blockquote>

<p>Ou seja: o clube falou em “modificações no escudo” e em “elementos da identidade visual” a apresentar, mas não detalhou quais seriam. A troca do arquivo no site, no sábado, é a primeira vez que o desenho modificado aparece como o escudo do time fora da camisa, sozinho, no canal oficial do clube.</p>

<figure class="m-foto">
  <img src="/img/materias/release-uniforme-1.webp" alt="Uniforme 1 do FURIA Novorizontino 2027 com a pantera da FURIA e o escudo do Novorizontino no peito" loading="lazy">
  <figcaption>O uniforme 1 de 2027, com os dois símbolos lado a lado · Foto: Divulgação/FURIA Novorizontino</figcaption>
</figure>

<h2>O que já se falava sobre o escudo</h2>
<p>A mudança no escudo era esperada desde o anúncio da parceria. Três veículos trataram do tema, cada um com uma versão:</p>
<ul>
  <li><b>UOL, 27 de novembro:</b> o UOL apurou que o logo da FURIA deveria ser incorporado ao do Novorizontino, que ainda não havia protótipo e que a mudança precisaria ser aprovada pela SAF do clube e pelo conselho de administração.</li>
  <li><b>ge, 1º de dezembro:</b> na reportagem sobre a coletiva da parceria, o ge publicou que o escudo estava em processo de mudança e que o novo desenho deveria incluir características da FURIA, mantendo a identidade visual do time de Novo Horizonte.</li>
  <li><b>Vavel, 1º de dezembro:</b> o site publicou que a reformulação do escudo foi revelada pelo streamer Luqueta, presidente do Dendele FC, durante uma transmissão ao vivo.</li>
</ul>
<p>O que o site oficial mostra hoje não bate exatamente com nenhuma dessas versões. O escudo publicado no sábado não tem a pantera nem qualquer elemento da FURIA dentro dele. A FURIA aparece ao lado, como um segundo símbolo, do jeito que está na camisa. A diferença é que o nome antigo saiu.</p>

<h2>Por que o “Grêmio” pesa</h2>
<p>A palavra não está no escudo por acaso. Segundo a história contada pelo próprio clube no site oficial, o Grêmio Novorizontino surgiu em 2010 como uma nova associação para preencher a lacuna deixada pelo fechamento do extinto Grêmio Esportivo Novorizontino, em 1999. O “Grêmio” é, portanto, o fio que liga o Tigre de hoje ao time que a cidade perdeu no fim dos anos 1990. Foi com esse nome que o clube subiu da Segunda Divisão paulista até a Série A do Brasileiro, com o título da Série B em 2026.</p>

<p>A ligação também é de família. O estádio do Tigre leva o nome de Jorge Ismael de Biasi, que o ge descreveu como o lendário presidente do antigo Grêmio Esportivo Novorizontino. Os donos da SAF de hoje são da família Biasi, e foi Roberto de Biasi quem contou, na coletiva da parceria, como o clube renasceu em 2010:</p>

<blockquote class="m-citacao">Em 2010, vendo aquele elefante branco, totalmente estragado, que era o nosso estádio, aquilo doía no coração, sabendo que meu tio Jorge fez tanto e aquilo estava detonado. (...) Fizemos uma parceria e trouxemos o Novorizontino de volta.<cite>Roberto de Biasi, investidor e dono da SAF do Novorizontino, ao ge, em 30 de novembro</cite></blockquote>

<p>Repare na frase: “trouxemos o Novorizontino de volta”. É o nome da cidade, e não o “Grêmio”, que o próprio dirigente usa para falar do clube. É também a palavra que ficou no escudo.</p>

<p>Com a parceria, o nome que vai a campo muda em janeiro: o time passa a se chamar FURIA Novorizontino na estreia do Paulistão, em 10 de janeiro, contra o Corinthians. Manter “Grêmio Novorizontino” escrito no escudo criaria uma situação curiosa, com três nomes no peito: FURIA na pantera, Grêmio e Novorizontino no escudo. Tirar o “Grêmio” deixa o escudo coerente com o nome novo, já que a parte que ficou, “Novorizontino”, é justamente a que está em “FURIA Novorizontino”.</p>

<div class="m-painel">
  <h3>O que ainda não se sabe</h3>
  <p><b>Se é definitivo.</b> O clube não anunciou o escudo novo, e o desenho pode ser uma etapa antes de outro, com elementos da FURIA, como UOL e ge chegaram a publicar.</p>
  <p><b>Se muda o nome da empresa.</b> Nada indica, até aqui, mudança na razão social. O UOL se referiu à SAF como Grêmio Novorizontino SAF, e a nota oficial de 30 de novembro chamou o conselheiro Sandro Cabrera de conselheiro de administração da FURIA Novorizontino SAF.</p>
  <p><b>Se vale para todo lugar.</b> Ainda não há sinal de troca no estádio, nos perfis oficiais ou nos documentos da federação.</p>
</div>

<h2>Análise: três leituras da mudança</h2>
<p><b>A leitura de marca.</b> A FURIA assumiu, pela parceria, marca, marketing, comunicação e conteúdo do clube. Simplificar o escudo, deixar o nome mais legível e tirar a sombra 3D é o tipo de ajuste que faz sentido para quem trabalha com redes sociais, transmissões e jogos digitais, onde o escudo aparece pequeno, numa tela de celular. Um escudo com menos texto funciona melhor num ícone de aplicativo, num placar de TV ou num avatar.</p>

<p><b>A leitura do passo a passo.</b> O clube já mostrou que prefere revelar a identidade nova aos poucos: primeiro o nome, depois a camisa com os dois símbolos e agora o escudo sem o “Grêmio” no site. A nota de 9 de dezembro falava em “elementos da identidade visual” a serem apresentados “nas próximas semanas”. A troca no site pode ser só o primeiro desses elementos a aparecer, antes de um anúncio formal, que ainda pode vir com mais novidades.</p>

<p><b>A leitura da arquibancada.</b> A reação aos dois escudos na camisa mostrou que parte da torcida tradicional olha as mudanças com desconfiança, como o portal contou em <a href="/noticias/dois-escudos-camisa-furia-novorizontino-2027-torcida-repercussao">Dois escudos no peito dividem a torcida</a>. Para quem cresceu com o “Grêmio Novorizontino”, a palavra é parte da memória do clube. Para o torcedor mais novo, que chegou com a FURIA e a Kings League, o escudo mais limpo combina com o nome novo. O cuidado do clube, até aqui, foi manter tudo o que identifica o Tigre de longe: as cores, as listras, o formato e a data de fundação.</p>

<p>Para o portal, a mudança é coerente com o rumo da parceria, mas pede explicação. Um escudo é o símbolo mais sensível de um clube, e o torcedor merece saber, pela voz do clube, se o “Grêmio” saiu de vez e por quê.</p>

<h2>A linha do tempo</h2>
<ol class="m-linha">
  <li><time>26.11</time><div><b>Parceria anunciada</b>FURIA e Grêmio Novorizontino anunciam a união e o nome FURIA Novorizontino a partir de 2027.</div></li>
  <li><time>27.11</time><div><b>UOL fala em escudo novo</b>Segundo o UOL, o logo da FURIA deveria ser incorporado ao do Novorizontino.</div></li>
  <li><time>30.11</time><div><b>Oficialização na FPF</b>A FURIA fica com marca, marketing e comunicação; o futebol segue com a estrutura do Novorizontino.</div></li>
  <li><time>09.12</time><div><b>Cocriação com a cidade</b>Clube reúne designers, estudantes, influenciadores e torcedores de Novo Horizonte na sede da FURIA.</div></li>
  <li><time>11.12</time><div><b>Camisa de 2027</b>Uniforme sai com a pantera ao lado do escudo, já sem o “Grêmio” na faixa.</div></li>
  <li><time>19.12</time><div><b>Troca no site</b>Às 11h53, o escudo sem o “Grêmio” entra no site oficial como o escudo do time.</div></li>
  <li><time>10.01</time><div><b>Estreia do nome novo</b>Corinthians x FURIA Novorizontino, em Itaquera, na primeira rodada do Paulistão.</div></li>
</ol>

<p>Até a estreia, o portal vai acompanhar se o clube anuncia oficialmente o escudo e se a mudança chega ao estádio, aos perfis oficiais e aos documentos do campeonato. Quer entender o resto da parceria? O portal reuniu <a href="/noticias/furia-novorizontino-perguntas-e-respostas-parceria-neymar-escudo-kings-league">as perguntas e respostas sobre o FURIA Novorizontino</a> e contou <a href="/noticias/furia-novorizontino-apresenta-camisas-2027-physicus-trident">como foi o lançamento das camisas de 2027</a>.</p>

<p class="m-credito">Fontes: apuração do Portal O Novorizontino no site oficial do clube (<a href="https://www.gremionovorizontino.com.br/" target="_blank" rel="noopener">gremionovorizontino.com.br</a>, consultado em 20/12/2026); <a href="https://www.gremionovorizontino.com.br/2026/12/11/furia-novorizontino-apresenta-camisa-que-une-tradicao-identidade-e-inovacao-para-a-estreia-no-paulistao-2027/" target="_blank" rel="noopener">nota oficial do clube sobre a camisa (11/12)</a>; <a href="https://www.gremionovorizontino.com.br/2026/12/09/furia-novorizontino-reune-torcedores-influenciadores-e-designers-locais-para-co-criar-suas-camisas-oficiais-para-2027/" target="_blank" rel="noopener">nota oficial sobre a cocriação (09/12)</a>; <a href="https://www.gremionovorizontino.com.br/2026/11/30/furia-novorizontino-oficializa-parceria-apresenta-projeto-para-2027-anuncia-renovacao-com-o-tecnico-enderson-moreira/" target="_blank" rel="noopener">nota oficial da parceria (30/11)</a>; <a href="https://www.gremionovorizontino.com.br/o-clube/" target="_blank" rel="noopener">história do clube no site oficial</a>; <a href="https://www.uol.com.br/esporte/futebol/ultimas-noticias/2026/11/27/novorizontino-furia-escudo-mudanca.ghtm" target="_blank" rel="noopener">UOL (27/11)</a>; <a href="https://ge.globo.com/sp/tem-esporte/futebol/times/novorizontino/noticia/2026/12/01/entenda-por-que-o-novorizontino-aceitou-mudar-de-nome.ghtml" target="_blank" rel="noopener">ge (01/12)</a>; <a href="https://www.vavel.com/br/futebol/2026/12/01/1281745-furia-novorizontino-novo-escudo-neymar-e-sede-em-2027.html" target="_blank" rel="noopener">Vavel (01/12)</a>. Imagens: escudos reproduzidos do site oficial do clube; camisa: Divulgação e reprodução/Instagram FURIA Novorizontino; artes: Portal O Novorizontino.</p>
`;

const GUIA_TORCIDAS = `
<p class="m-credito">Arte de capa: Portal O Novorizontino, sobre foto de Juan Rodrigues/Novorizontino (divulgação do clube, jogo contra o Operário-PR, 1º/11/2026)</p>

<p>Novo Horizonte tem cerca de 38 mil habitantes, um estádio para 16 mil pessoas e, a partir de janeiro, um time na Série A com nome novo. Quem procura “torcida do Novorizontino” ou “torcida organizada do Novorizontino” encontra pouca coisa organizada num lugar só. Este guia junta o que o portal apurou sobre quem empurra o Tigre: a organizada que nasceu antes do próprio clube atual, o torcedor que virou personagem, a arquibancada que lota nos jogos grandes e esvazia nos pequenos, o rival da 017 e a comunidade que chega com a FURIA. No fim, o que muda para a torcida na primeira temporada do <strong>FURIA Novorizontino</strong> na elite.</p>

<div class="m-stats">
  <div><b>1985</b><span>fundação da Garra do Tigre</span></div>
  <div><b>16 mil</b><span>capacidade do Jorjão</span></div>
  <div><b>10.899</b><span>maior público de 2026</span></div>
  <div><b>7.529</b><span>presentes no jogo do acesso</span></div>
</div>

<h2>Garra do Tigre: a organizada que é mais velha que o clube</h2>
<p>A principal torcida organizada do Novorizontino é a <strong>Garra do Tigre</strong>. No Instagram (@garradotigre), ela se apresenta como “torcida oficial do Novorizontino desde 1985”, e a página no Facebook usa o endereço garradotigre1985. A data diz muito: a Garra nasceu no tempo do antigo <strong>Grêmio Esportivo Novorizontino</strong>, o clube que foi vice-campeão paulista em 1990 e campeão da Série C em 1994 e que fechou as portas em 1999. O Grêmio Novorizontino atual só foi fundado em 1º de março de 2010, segundo o site oficial do clube. Ou seja, a torcida atravessou mais de uma década sem time profissional na cidade e estava lá quando o futebol voltou.</p>

<p>A Garra também tem reconhecimento oficial na cidade. Os registros da Câmara Municipal de Novo Horizonte mostram ao menos três moções de aplauso para a torcida: em setembro de 2015, à “Agremiação dos Torcedores Esportivos Garra do Tigre”, pelos 30 anos de história no município; em abril de 2023, pelo apoio ao clube; e em 10 de novembro de 2026, três dias depois do acesso, “pelo apoio e incentivo ao Grêmio Novorizontino”, na mesma sessão em que a Câmara aplaudiu a diretoria pelo feito.</p>

<div class="m-painel">
  <h3>Garra do Tigre em resumo</h3>
  <p><b>Desde:</b> 1985, segundo a própria torcida</p>
  <p><b>Nome da associação:</b> Agremiação dos Torcedores Esportivos Garra do Tigre de Novo Horizonte (como aparece na moção da Câmara de 2015)</p>
  <p><b>Onde encontrar:</b> Instagram @garradotigre e Facebook garradotigre1985</p>
  <p><b>Amizade:</b> Guerreiros da Nação Galista, do Independente de Limeira</p>
</div>

<p>A história da Garra é feita de estrada. Em reportagem do Estadão sobre a torcida, publicada quando o Tigre enfrentava o Palmeiras no Paulistão e ainda planejava a estreia na Série D, o então presidente da organizada, Wanninho Sanches, dizia ter ido a mais de 700 jogos do Grêmio Novorizontino. A sede da torcida funcionava na casa dele. Ele contou ao jornal uma viagem em que a caravana chegou a uma cidade e não havia ingresso nem bilheteria: “Conversamos com os policiais, eles abriram o portão e nós entramos de graça”. Em 2016, a TV Novorizontino entrevistou Marildo, apresentado como presidente da Garra, sobre a caravana para a estreia daquele ano e as ações sociais da torcida.</p>

<p>Em 2026, a Garra seguiu presente. Depois da vitória sobre o Operário-PR, em 1º de novembro, o perfil da organizada publicou: “Garra do Tigre sempre presente e apaixonada”. Em janeiro de 2025, o próprio clube anunciou a presença da Garra ao lado do mascote Tigrão no espaço montado na Praça da Fonte para receber a taça do Paulistão.</p>

<h3>Uma amizade rara: Garra do Tigre e Guerreiros</h3>
<p>No futebol do interior, organizadas costumam ter mais rivais do que amigos. A Garra é uma exceção. Ela mantém uma relação de paz com os <strong>Guerreiros da Nação Galista</strong>, torcida uniformizada do Independente de Limeira. Os dois clubes decidiram a Série A3 de 2014, vencida pelo Novorizontino, e as torcidas transformaram a final em encontro, com churrasco e batucada, como mostram vídeos publicados por torcedores na época. Em fevereiro de 2015, no reencontro em Limeira pela A2, outro vídeo registrou as duas juntas sob o título “Paz nos estádios”. A Wikipédia descreve a relação como um pacto de paz e confraternização firmado em 2014.</p>

<h2>Sheik do Acesso: o torcedor que virou promessa</h2>
<p>Se a Garra é a memória, o <strong>Sheik do Acesso</strong> é o símbolo da era recente. O personagem foi criado por <strong>Cristiano Alves Marinho</strong>, cabeleireiro nascido em Novo Horizonte, que passou a ir aos jogos decisivos vestido de sheik, com turbante, para “chamar” o acesso à Série A. Em entrevista ao Lance! na série Figuras da Torcida, em junho de 2025, ele explicou a origem: “Surgiu da fé. Quando tudo parecia distante, eu vesti o turbante e disse: ‘vamos subir!’ Alguns riram. Outros duvidaram. Mas eu segui”.</p>

<blockquote class="m-citacao">“O Novorizontino é a alma de Novo Horizonte. É a camisa que as crianças desenham na escola. É o bar que para ver o jogo. É o orgulho de quem mora aqui.” Sheik do Acesso, ao Lance! (2025)</blockquote>

<p>Na mesma entrevista, o Sheik cobrou uma relação mais próxima entre clube e torcida e lembrou a volta de uma semifinal do Paulistão, em São Paulo, quando a torcida esperou um aceno do time depois da derrota. O recado era de quem quer pertencer: “Que o clube suba com consciência. E que não se esqueça de quem empurrou a escada”. Em novembro de 2026, a promessa do turbante se cumpriu: o Tigre subiu no Jorjão e foi campeão da Série B uma semana depois.</p>

<h2>A arquibancada em números: lota no jogo grande, esvazia no pequeno</h2>
<p>A torcida do Tigre é conhecida na região pela paixão. A Wikipédia a define como “bem fanática”, e o Estadão contou histórias de moradores com um time só, como um colecionador com 376 camisas, todas as que o Grêmio Novorizontino já usou. Os números de público, porém, contam uma história com dois lados.</p>

<table class="m-tabela">
  <thead><tr><th>Jogo ou período</th><th>Público</th><th>Fonte</th></tr></thead>
  <tbody>
    <tr><td>Novorizontino x Bragantino, Paulistão 1990</td><td>22 mil (recorde histórico do Jorjão)</td><td>Site oficial do clube</td></tr>
    <tr><td>Paulistão 2026, média em casa</td><td>6.263 por jogo</td><td>ge</td></tr>
    <tr class="m-destaque"><td>Semifinal contra o Corinthians, 2026</td><td><b>10.899</b> (maior do ano, com muitos visitantes)</td><td>ge e Futebol Interior</td></tr>
    <tr><td>Série B 2026, média até setembro</td><td>1.406 por jogo (3ª pior da competição)</td><td>ge, com levantamento do Gato Mestre</td></tr>
    <tr><td>Contra o Operário-PR, 1º/11/2026</td><td>6.297 (recorde na Série B até então)</td><td>ge e Futebol Interior</td></tr>
    <tr class="m-destaque"><td>Contra o Fortaleza, jogo do acesso, 7/11/2026</td><td><b>7.529 presentes</b> (6.103 pagantes)</td><td>Site oficial do clube</td></tr>
  </tbody>
</table>

<p>O Paulistão puxou a média para cima porque, dos sete jogos no Jorjão, quatro foram contra grandes, como explicou o ge. Nos outros, os públicos ficaram entre 1.200 e 2.100 pessoas. Na Série B, o líder do campeonato chegou a setembro com a terceira pior média da competição, e o menor público foi de 353 pessoas numa noite fria e chuvosa de domingo, contra o Botafogo-SP.</p>

<p>A virada veio na reta final. O clube lançou o <strong>Ingresso Solidário</strong>, que trocava 1 kg de alimento por uma entrada na Arquibancada Geral, com doação para entidades da cidade. “O torcedor sempre foi o nosso diferencial”, disse o diretor-presidente Genilson da Rocha Santos no anúncio. O resultado apareceu: 6.297 pessoas contra o Operário e 7.529 no jogo do acesso.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O lado do campo</h3>
    <p>A baixa presença incomoda o clube há anos. O técnico Enderson Moreira já disse que o jogador sente “uma carga” em casa quando a corneta aparece no primeiro erro. Em julho de 2026, o meia Rômulo discutiu com torcedores e pediu apoio, como registrou o ge.</p>
  </div>
  <div class="m-painel">
    <h3>O lado da arquibancada</h3>
    <p>Do outro lado, torcedores pedem mais aproximação, como o Sheik do Acesso no Lance!. Horários de noite, frio, dia de semana e uma cidade pequena, a mais de uma hora de Rio Preto, pesam na conta de quem vem de fora.</p>
  </div>
</div>

<h2>O rival: Mirassol e o Clássico da 017</h2>
<p>O grande rival do Tigre é o <strong>Mirassol</strong>. As cidades ficam a cerca de 100 km uma da outra, dentro do DDD 017, por isso o jogo ganhou o apelido de <strong>Clássico da 017</strong>, como registrou o Metrópoles. O ge também o chama de “Clássico Tião”, de Tigre mais Leão. Os dois já se enfrentaram na Série C de 2021, na Série B de 2023 e 2024 e, em 2027, vão se encontrar pela primeira vez na Série A, um jogo em Novo Horizonte e outro em Mirassol.</p>

<p>Segundo o ge, “as torcidas se tornaram rivais com a multiplicação dos confrontos nos últimos tempos”. A rivalidade já começou nas redes: em 11 de dezembro, quando um usuário desejou ao Tigre o rebaixamento em último, o perfil oficial do FURIA Novorizontino respondeu que “esse lugar já está reservado para o Mirassol”, como mostrou o Metrópoles. Há uma ironia no nome: a principal organizada do Mirassol se chama <strong>Fúria do Leão</strong>, segundo as páginas da própria torcida. Em 2027, o Tigre que virou FURIA vai encarar a Fúria do vizinho.</p>

<p>Fora de campo, as diretorias se elogiam. Na apresentação do FURIA Novorizontino, o investidor Roberto de Biasi disse ao ge: “Fora do campo, nós somos amigos, parceiros e admiradores do trabalho que é feito pelo Júnior (Antunes) e pelo Mirassol”. A rivalidade saudável, de provocação e música, é o melhor cenário para as duas cidades.</p>

<h2>A chegada da FURIA: novos torcedores, nova arquibancada</h2>
<p>A parceria anunciada em 26 de novembro trouxe uma comunidade que não existia em Novo Horizonte: os fãs da FURIA, a organização de esportes eletrônicos que tem Neymar entre os sócios e um time na Kings League. O primeiro encontro aconteceu em 30 de novembro, quando uma caravana saiu do Jorjão rumo à Trident Arena, em São Paulo, para empurrar a FURIA FC na Kings Cup. Segundo a organização da caravana, a bateria ficou por conta da <strong>Dezorganizada</strong>, e o pedido era lotar a arena de preto e amarelo.</p>

<p>O clube também chamou a cidade para dentro da mudança. Em dezembro, torcedores, influenciadores e designers de Novo Horizonte passaram um fim de semana na sede da FURIA para ajudar a criar as camisas de 2027, segundo nota oficial. A camisa saiu com a pantera da FURIA ao lado do escudo do Tigre e dividiu opiniões, como o portal mostrou em <a href="/noticias/dois-escudos-camisa-furia-novorizontino-2027-torcida-repercussao">Dois escudos no peito dividem a torcida</a>.</p>

<p>É aqui que mora o maior desafio da torcida em 2027. De um lado, a tradição de 1985, o Tigre, o hino herdado do antigo Grêmio Esportivo. Do outro, um público jovem, digital, que conheceu o clube pela FURIA e pode estar em qualquer lugar do país. Como o portal defendeu em <a href="/noticias/opiniao-torcida-novorizontino-era-furia-todos-jogam-junto">Arquibancada, rádio e redes: na era FURIA, todo torcedor do Tigre joga junto</a>, ninguém é dono do Tigre. A torcida que vai dar certo é a que soma.</p>

<h2>O que muda para a torcida em 2027</h2>
<ul>
  <li><b>A casa continua o Jorjão.</b> Na coletiva de apresentação da parceria, o clube garantiu que todos os jogos como mandante em 2027 serão em Novo Horizonte. A ideia de levar partidas ao Pacaembu, que circulou depois do anúncio, foi descartada.</li>
  <li><b>Visitante vai encher o estádio.</b> Na volta da final do Paulistão de 2026, no Jorjão, o Palmeiras recebeu 5.964 ingressos e o Novorizontino ficou com 5.849, segundo números divulgados pelo clube e publicados pelo Palmeiras Online. Na Série A, com os grandes clubes do país no calendário, a disputa por espaço na arquibancada vai ser rotina.</li>
  <li><b>Organizada tem regra.</b> Pela Lei Geral do Esporte (Lei 14.597/2023), toda torcida organizada precisa manter um cadastro atualizado dos membros, com foto e documentos, e responde, junto com dirigentes e membros, pelos danos causados no estádio, nos arredores ou no trajeto. A torcida que promover tumulto ou violência pode ser impedida de ir a jogos por até cinco anos.</li>
  <li><b>Biometria.</b> A mesma lei exige identificação biométrica nos estádios com mais de 20 mil lugares. O Jorjão tem capacidade para 16 mil, segundo o clube, mas os grandes estádios onde o Tigre vai jogar como visitante já usam o sistema.</li>
  <li><b>Ingresso e sócio.</b> A venda oficial é pela Total Ticket e pelo programa de sócio-torcedor do clube, na plataforma Eu Sou Torcedor, que promete prioridade na compra e benefícios em parceiros. Até a tarde de 21 de dezembro, o site ainda não mostrava jogos à venda.</li>
</ul>

<h3>Na estreia, em Itaquera</h3>
<p>O primeiro jogo do FURIA Novorizontino é contra o Corinthians, em 10 de janeiro, na Neo Química Arena. O Corinthians ainda não abriu a venda nem informou o setor da torcida visitante. O portal explica <a href="/noticias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar">como chegar a Itaquera</a> e publica uma matéria nova assim que os ingressos saírem. Para quem vem de fora ver o Tigre em casa, há os guias de <a href="/noticias/como-chegar-novo-horizonte-jorjao-carro-onibus-aviao">como chegar ao Jorjão</a> e de <a href="/noticias/onde-se-hospedar-novo-horizonte-jogo-jorjao-catanduva-rio-preto">onde se hospedar</a>.</p>

<h2>Análise: a torcida que a Série A pede</h2>
<p>A história da torcida do Tigre mostra três coisas. A primeira é <b>resistência</b>: a Garra do Tigre existia antes do clube atual e atravessou os anos sem futebol profissional na cidade. A segunda é <b>potencial</b>: quando o jogo é grande ou o momento é decisivo, Novo Horizonte coloca quase um em cada cinco moradores no estádio, como mostrou o recorde de 2024 contado pelo ge e pela TV Cultura. A terceira é <b>irregularidade</b>: na rotina da Série B, a arquibancada esvaziou, e o clube precisou de campanhas para enchê-la.</p>

<p>Na Série A, o ponto de vista muda. O clube terá mais visibilidade, mais dinheiro de TV e uma marca nacional, a FURIA, para atrair público. Mas o risco é real: se o torcedor da cidade não ocupar o Jorjão, quem vai ocupar é o visitante, como já aconteceu na final do Paulistão. Para o portal, o caminho passa por ingresso acessível, horários que ajudem quem trabalha na cana e no comércio, caravanas organizadas e uma relação mais próxima entre clube e organizadas, sem perder a cultura de paz que a Garra mostrou com os Guerreiros de Limeira.</p>

<p>E você, de que lado da arquibancada fica? Conta pra gente no Bate-Bola da Torcida, logo abaixo, e responda a enquete. Se você faz parte de uma torcida ou grupo de torcedores do Tigre que não aparece aqui, fale com a redação: este guia vai crescer em novas matérias.</p>

<p class="m-credito">Fontes: <a href="https://www.instagram.com/garradotigre/" target="_blank" rel="noopener">Instagram da Garra do Tigre</a> e <a href="https://www.facebook.com/garradotigre1985/" target="_blank" rel="noopener">página no Facebook</a>; <a href="https://novohorizonte.siscam.com.br/Vereadores/Proposituras/27?documento=141" target="_blank" rel="noopener">Câmara Municipal de Novo Horizonte (moções 87/2015 e 108/2026)</a> e registros de proposituras da Câmara (moção 21/2023); <a href="https://www.estadao.com.br/esportes/futebol/torcida-fanatica-e-trunfo-do-novorizontino-contra-o-palmeiras/" target="_blank" rel="noopener">Estadão</a>; <a href="https://www.youtube.com/watch?v=e6FsTX5P0ko" target="_blank" rel="noopener">TV Novorizontino (2016)</a>; vídeos de torcedores no YouTube sobre <a href="https://www.youtube.com/watch?v=BYOfABfuRRk" target="_blank" rel="noopener">o encontro com os Guerreiros</a> e <a href="https://www.youtube.com/watch?v=XHIqAGbKjU4" target="_blank" rel="noopener">a paz em Limeira (2015)</a>; <a href="https://pt.wikipedia.org/wiki/Gr%C3%AAmio_Novorizontino" target="_blank" rel="noopener">Wikipédia</a>; <a href="https://www.lance.com.br/futebol-nacional/figuras-da-torcida-sheik-do-acesso-e-a-voz-do-novorizontino-na-luta-para-sair-do-quase.html" target="_blank" rel="noopener">Lance! (14/06/2025)</a>; <a href="https://ge.globo.com/sp/tem-esporte/futebol/times/novorizontino/noticia/2026/09/18/lider-da-serie-b-novorizontino-tem-a-terceira-pior-media-de-publico-da-competicao.ghtml" target="_blank" rel="noopener">ge (18/09/2026)</a>, <a href="https://ge.globo.com/sp/tem-esporte/futebol/times/novorizontino/noticia/2026/11/03/embalado-e-cada-vez-mais-perto-do-acesso-novorizontino-bate-seu-recorde-de-publico-nesta-serie-b.ghtml" target="_blank" rel="noopener">ge (03/11/2026)</a>, <a href="https://ge.globo.com/sp/tem-esporte/futebol/noticia/2026/12/04/a-nova-rivalidade-da-serie-a-conheca-diferencas-e-semelhancas-entre-mirassol-e-novorizontino.ghtml" target="_blank" rel="noopener">ge (04/12/2026)</a> e <a href="https://ge.globo.com/sp/tem-esporte/futebol/times/novorizontino/noticia/2024/09/16/novorizontino-bate-seu-recorde-de-publico-e-coloca-quase-20percent-da-populacao-no-estadio-entenda.ghtml" target="_blank" rel="noopener">ge (16/09/2024)</a>; <a href="https://www.futebolinterior.com.br/torcida-bate-recorde-novorizontino/" target="_blank" rel="noopener">Futebol Interior (03/11/2026)</a>; site oficial do clube: <a href="https://www.gremionovorizontino.com.br/estrutura/" target="_blank" rel="noopener">estrutura do Jorjão</a>, <a href="https://www.gremionovorizontino.com.br/2026/10/26/novorizontino-lanca-ingresso-solidario-e-convoca-torcida-para-jogos-decisivos-da-serie-b-no-jorjao/" target="_blank" rel="noopener">Ingresso Solidário</a>, <a href="https://www.gremionovorizontino.com.br/2026/11/08/gremio-novorizontino-e-serie-a/" target="_blank" rel="noopener">jogo do acesso</a>, <a href="https://www.gremionovorizontino.com.br/2025/01/20/novorizontino-recebe-a-inter-nesta-terca-no-jorjao-taca-do-paulistao-estara-na-praca-da-fonte/" target="_blank" rel="noopener">taça na Praça da Fonte</a> e <a href="https://www.gremionovorizontino.com.br/2026/12/09/furia-novorizontino-reune-torcedores-influenciadores-e-designers-locais-para-co-criar-suas-camisas-oficiais-para-2027/" target="_blank" rel="noopener">cocriação das camisas</a>; <a href="https://www.metropoles.com/esportes/na-elite-do-brasileirao-furia-novorizontino-provoca-mirassol-nas-redes" target="_blank" rel="noopener">Metrópoles (11/12/2026)</a>; <a href="https://www.facebook.com/furiadoleaodemirassol/" target="_blank" rel="noopener">página da Torcida Fúria do Leão</a>; <a href="https://palmeirasonline.com/2026/03/03/torcida-do-palmeiras-tera-maioria-dos-ingressos-para-volta-da-final-contra-novorizontino/" target="_blank" rel="noopener">Palmeiras Online (03/03/2026)</a>; <a href="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14597.htm" target="_blank" rel="noopener">Lei 14.597/2023, artigos 148, 178, 183 e 184</a>; <a href="https://novorizontino.eusoutorcedor.com.br/" target="_blank" rel="noopener">programa de sócio-torcedor</a>; matérias do Portal O Novorizontino sobre a <a href="/noticias/caravana-novo-horizonte-kings-cup-furia">caravana da Kings Cup</a> e a <a href="/noticias/coletiva-furia-novorizontino-ao-vivo">coletiva da parceria</a>. Imagem: foto de Juan Rodrigues/Novorizontino (divulgação do clube), tratada pelo Portal O Novorizontino.</p>
`;

const JORJAO_SERIE_A_2027 = `
<p class="m-credito">Capa: projeção conceitual em vista aérea · Fotos: Portal O Novorizontino · Projeções: estudo conceitual do portal, sem vínculo com o clube</p>

<div class="m-painel m-painel-nota">
  <h3>Antes de ler</h3>
  <p>As imagens marcadas como <strong>projeção</strong> são estudos conceituais feitos pelo portal O Novorizontino a partir de fotos reais do estádio. Não são um projeto do clube, não há obra anunciada, e o Espaço Trident é uma proposta do portal, não uma ação anunciada pela marca. As fotos marcadas como <strong>hoje</strong> são registros originais da nossa redação.</p>
</div>

<p>A chegada à elite coloca o FURIA Novorizontino diante de um desafio de engenharia e de operação: adequar o <strong>Estádio Dr. Jorge Ismael de Biasi</strong>, o Jorjão, ao caderno de encargos da CBF para a Série A de 2027. Na coletiva de apresentação da parceria, na sede da Federação Paulista de Futebol, ao lado dos demais sócios e do CEO da FURIA, o conselheiro da SAF <strong>Sandro Cabrera</strong> garantiu que todos os jogos como mandante em 2027 serão em Novo Horizonte, no Jorjão. A garantia também está no comunicado oficial do clube (<a href="/noticias/repercussao-coletiva-furia-novorizontino">veja a repercussão da coletiva</a>).</p>

<p>Para atender às exigências de transmissão, hospitalidade e segurança sem demolir arquibancadas, o portal reuniu cinco frentes de modernização e percorreu o entorno do estádio para mostrar, setor por setor, como ele é hoje e como poderia ficar.</p>

<figure class="m-foto">
  <img src="/img/materias/estadio-jorge-ismael-de-biasi-jorjao-fachada-principal-panoramica-novo-horizonte.webp" alt="Foto panorâmica da fachada principal do Estádio Dr. Jorge Ismael de Biasi (Jorjão), em Novo Horizonte (SP), amarela e preta, com o escudo do clube, a estátua e a loja" width="1600" height="674" loading="lazy">
  <figcaption><b>Hoje</b> · Fachada principal do Jorjão, em vista panorâmica a partir do estacionamento · Foto: Portal O Novorizontino</figcaption>
</figure>

<figure class="m-foto">
  <img src="/img/materias/projecao-jorjao-serie-a-2027-vista-aerea-setores.webp" alt="Projeção conceitual em vista aérea do Jorjão para a Série A 2027, com cobertura nas cadeiras, camarotes nos cantos e na Geral, Portão 3 e vidro no lugar do alambrado" width="1344" height="756" loading="lazy">
  <figcaption><b>Projeção conceitual</b> · Visão geral dos cinco setores · Arte: Portal O Novorizontino</figcaption>
</figure>

<h2>1. Fachada e Cadeiras Inferiores: cobertura integral e imprensa de Série A</h2>

<div class="m-duo">
  <div class="m-painel"><h3>Hoje</h3><p>A marquise metálica cobre só o miolo central das Cadeiras Inferiores e deixa as alas Norte e Sul descobertas. As cabines de imprensa atendem a Série B, mas ficam abaixo do volume esperado na elite.</p></div>
  <div class="m-painel m-painel-furia"><h3>Como pode ficar</h3><p>Cobertura de ponta a ponta com telhas termoacústicas, cerca de 100 posições de imprensa num pavimento técnico envidraçado, brises metálicos em preto e amarelo e catracas com reconhecimento facial. O nome oficial e a estátua do fundador continuam.</p></div>
</div>

<figure class="m-foto">
  <img src="/img/materias/estadio-jorjao-fachada-lateral-portao-1-estatua-novo-horizonte.webp" alt="Fachada lateral do Estádio Jorjão em Novo Horizonte, com o Portão 1, a estátua do fundador e a parede amarela com faixas pretas" width="1600" height="900" loading="lazy">
  <figcaption><b>Hoje</b> · Ala lateral da fachada, com o Portão 1 e a estátua · Foto: Portal O Novorizontino</figcaption>
</figure>

<figure class="m-foto">
  <img src="/img/materias/projecao-jorjao-serie-a-2027-fachada-cobertura-biometria.webp" alt="Projeção conceitual da fachada do Estádio Dr. Jorge Ismael de Biasi com cobertura de ponta a ponta, brises ventilados, biometria facial e loja oficial" width="1344" height="756" loading="lazy">
  <figcaption><b>Projeção conceitual</b> · Mesma fachada, com cobertura contínua, brises e acesso por biometria · Arte: Portal O Novorizontino</figcaption>
</figure>

<h2>2. Cantos das Inferiores: camarotes permanentes</h2>

<div class="m-duo">
  <div class="m-painel"><h3>Hoje</h3><p>Os recuos planos nas pontas das Cadeiras Inferiores, perto das bandeirinhas de escanteio, recebem estruturas tubulares provisórias com tendas em jogos de grande apelo.</p></div>
  <div class="m-painel m-painel-furia"><h3>Como pode ficar</h3><p>Dois blocos pré-moldados permanentes de dois andares, nos cantos Norte e Sul, ligados à nova cobertura. Com cerca de seis camarotes por andar, seriam até 24 camarotes, de 180 a 360 convidados, com piso elevado para enxergar por cima dos bancos de reservas.</p></div>
</div>

<figure class="m-foto">
  <img src="/img/materias/estadio-jorjao-muro-lateral-entrada-ambulancia-refletor-novo-horizonte.webp" alt="Muro lateral amarelo do Estádio Jorjão em Novo Horizonte, com o portão da entrada de ambulância, a torre de iluminação e o placar" width="1600" height="900" loading="lazy">
  <figcaption><b>Hoje</b> · Lateral do estádio na entrada de ambulância, área próxima de um dos cantos · Foto: Portal O Novorizontino</figcaption>
</figure>

<h2>3. Portão 3, acesso da Geral: biometria, FURIA Standard e Espaço Trident</h2>

<div class="m-duo">
  <div class="m-painel"><h3>Hoje</h3><p>O acesso pelo Portão 3 tem rampa com corrimão, piso de brita no recuo lateral, portões tradicionais e quase nenhuma estrutura de pré-jogo na rua.</p></div>
  <div class="m-painel m-painel-furia"><h3>Como pode ficar</h3><p>Praça com piso intertravado, pórtico em preto e amarelo e catracas com reconhecimento facial na rampa. O recuo vira uma vila de experiências para o dia de jogo, com a Loja FURIA Standard e o <strong>Espaço Trident</strong>, de ativação e degustação.</p></div>
</div>

<div class="m-painel m-painel-nota">
  <h3>Por que a Trident</h3>
  <p>A Trident é a <strong>patrocinadora máster</strong> da camisa do FURIA Novorizontino e é uma marca da <strong>Mondelēz International</strong>. Levar a marca do peito da camisa para a entrada do estádio, com degustação e ações antes do jogo, transforma o patrocínio em experiência para o torcedor. É a mesma lógica das vilas de patrocinadores das arenas da Série A.</p>
</div>

<figure class="m-foto">
  <img src="/img/materias/estadio-jorjao-rampa-acesso-geral-portao-3-rua-novo-horizonte.webp" alt="Rampa de acesso à arquibancada Geral do Estádio Jorjão, vista da rua em Novo Horizonte, com a placa Estádio Jorjão, os anúncios no alambrado e o Portão 3 ao fundo" width="1600" height="900" loading="lazy">
  <figcaption><b>Hoje</b> · Rampa de acesso à Geral, vista da rua, com o Portão 3 ao fundo · Foto: Portal O Novorizontino</figcaption>
</figure>

<div class="m-duo">
  <figure class="m-foto">
    <img src="/img/materias/estadio-jorjao-portao-3-geral-vista-da-rampa-novo-horizonte.webp" alt="Portão 3 da Geral do Estádio Jorjão visto do alto da rampa, com o pátio de brita e os postes de luz" width="900" height="1600" loading="lazy">
    <figcaption><b>Hoje</b> · O Portão 3 visto da rampa · Foto: Portal O Novorizontino</figcaption>
  </figure>
  <figure class="m-foto">
    <img src="/img/materias/estadio-jorjao-portao-3-geral-fechado-torre-de-iluminacao-novo-horizonte.webp" alt="Portões pretos fechados do Portão 3 do Estádio Jorjão em Novo Horizonte, com a torre de iluminação atrás" width="900" height="1600" loading="lazy">
    <figcaption><b>Hoje</b> · Portões da Geral e a torre de iluminação · Foto: Portal O Novorizontino</figcaption>
  </figure>
</div>

<figure class="m-foto">
  <img src="/img/materias/projecao-jorjao-serie-a-2027-portao-3-vila-de-experiencias.webp" alt="Projeção conceitual do acesso do Portão 3 do Jorjão com Loja FURIA Standard, Espaço Trident (Mondelēz), pórtico de acesso geral e camarotes pré-moldados" width="864" height="1152" loading="lazy">
  <figcaption><b>Projeção conceitual</b> · Mesmo trecho, com a Loja FURIA Standard, o Espaço Trident e o novo pórtico · Arte: Portal O Novorizontino</figcaption>
</figure>

<h2>4. Arquibancada Geral: camarotes sobre a laje</h2>

<div class="m-duo">
  <div class="m-painel"><h3>Hoje</h3><p>A Geral sobe até o corredor superior. Logo atrás fica a edificação térrea dos banheiros e cantinas, e a arquibancada recebe o sol da tarde de frente.</p></div>
  <div class="m-painel m-painel-furia"><h3>Como pode ficar</h3><p>Módulos pré-moldados leves apoiados na laje dos banheiros e cantinas, sem mexer nos degraus. Brises quebra-sol e vidros de controle solar contra o sol poente, e um módulo central para DJ, bateria e criadores de conteúdo da FURIA.</p></div>
</div>

<h2>5. Dentro das quatro linhas: sem alambrado e com tecnologia</h2>

<ul>
  <li><strong>Vidro no perímetro:</strong> no lugar do alambrado metálico, painéis de vidro laminado, que melhoram a visão das câmeras baixas e aproximam a torcida.</li>
  <li><strong>Impedimento semiautomático e energia:</strong> hastes para as câmeras de rastreamento, iluminação LED aferida para transmissão e geradores de backup.</li>
</ul>

<h2>Resumo das mudanças</h2>

<table class="m-tabela">
  <thead><tr><th>Setor</th><th>Hoje</th><th>Projeção para 2027</th></tr></thead>
  <tbody>
    <tr><td>Cadeiras Inferiores</td><td>Cobertura só no centro</td><td>Cobertura de ponta a ponta e cerca de 100 posições de imprensa</td></tr>
    <tr><td>Cantos das Inferiores</td><td>Espaço livre e tendas provisórias</td><td>2 blocos permanentes de 2 andares, até 24 camarotes</td></tr>
    <tr><td>Arquibancada Geral</td><td>Laje térrea de banheiros e cantinas</td><td>Camarotes pré-moldados sobre a laje, com proteção contra o sol</td></tr>
    <tr><td>Portão 3 (Geral)</td><td>Pátio de brita e portões comuns</td><td>Praça pavimentada, biometria facial, Loja FURIA Standard e Espaço Trident (Mondelēz)</td></tr>
    <tr><td>Perímetro do campo</td><td>Alambrado metálico</td><td>Vidro, placas de LED e hastes do impedimento semiautomático</td></tr>
  </tbody>
</table>

<p class="m-credito">As fotos desta matéria são originais do Portal O Novorizontino. Para reproduzir, cite a fonte com link. Veja a <a href="/creditos-e-direitos-de-imagem">política de créditos e direitos de imagem</a>.</p>
`;

const KAUAN_ALEMAO_VOLTA = `
<p class="m-credito">Elenco · informações do FURIA Novorizontino, do ge, da Federação Paranaense de Futebol e do Transfermarkt · Foto do jogador: Divulgação/FURIA Novorizontino</p>

<p>O zagueiro <strong>Kauan Alemão</strong> está de volta ao FURIA Novorizontino, e volta campeão. Depois de três meses emprestado ao Athletico-PR, o defensor de 19 anos, revelado nas categorias de base do Tigre, conquistou a <strong>Copa Paraná</strong>, estreou na Série A do Brasileiro e agora se junta ao elenco de Enderson Moreira para a primeira temporada do clube na elite. O retorno é oficial: o próprio clube confirmou a volta do jogador na reapresentação do elenco, em 16 de dezembro. Nesta segunda-feira (21), em entrevista ao <strong>ge</strong>, Alemão falou pela primeira vez sobre a nova fase: <em>"Acredito estar pronto para novas oportunidades na próxima temporada"</em>.</p>

<div class="m-stats">
  <div><b>19</b><span>anos</span></div>
  <div><b>13</b><span>jogos pelo Tigre</span></div>
  <div><b>11</b><span>jogos pelo Athletico</span></div>
  <div><b>1</b><span>título</span></div>
</div>

<div class="m-painel">
  <h3>Situação em 21/12</h3>
  <p><b>Oficial.</b> O Athletico não exerceu a opção de compra prevista no empréstimo, que ia até 31 de dezembro, e o zagueiro voltou ao clube que o formou. Segundo o ge, ele já está integrado ao grupo que faz a pré-temporada em Novo Horizonte desde a quarta-feira (16).</p>
</div>

<h2>Quem é Kauan Alemão</h2>
<p>O nome de registro é Kauan Felipe Klisman Rocha. Nascido em 9 de fevereiro de 2007, em Pontal, no interior paulista, o zagueiro tem 1,86 m e chuta com a perna direita, segundo o Transfermarkt. O apelido Alemão acompanha o jogador desde a base, e é assim que ele aparece nas súmulas e no site oficial do clube.</p>
<p>Formado no Novorizontino, ele subiu ao profissional em 2026 e, segundo o ge, disputou <strong>13 partidas e marcou um gol</strong> pelo Tigre antes de ser emprestado ao Athletico, em setembro. O próprio jogador lembra que fez parte do grupo que chegou à <strong>final do Campeonato Paulista</strong> deste ano, perdida para o Palmeiras.</p>

<h2>O retrospecto de 2026, competição por competição</h2>
<p>Foi um ano cheio para um jogador que ainda nem completou 20 anos. Os números abaixo são os informados pelo ge e pelo site oficial do FURIA Novorizontino.</p>

<div class="m-hud">
  <div class="m-hud-top"><span>Pelo Novorizontino (até setembro)</span><span><b>13</b> jogos · 1 gol</span></div>
  <div class="m-barra"><i style="width: 100%"></i></div>
  <div class="m-hud-top"><span>Copa Paraná, pelo Athletico</span><span><b>10</b> jogos · campeão</span></div>
  <div class="m-barra"><i style="width: 77%"></i></div>
  <div class="m-hud-top"><span>Série A, pelo Athletico</span><span><b>1</b> jogo · estreia na elite</span></div>
  <div class="m-barra"><i style="width: 8%"></i></div>
  <div class="m-hud-leg"><span>Gráfico: jogos em 2026 por time e competição</span><span>Fontes: ge e FURIA Novorizontino</span></div>
</div>

<p>Somadas, são <strong>24 partidas na temporada</strong> em dois clubes e três competições diferentes. Para um zagueiro da base, a quantidade de jogos importa tanto quanto a qualidade: é o tipo de minutagem que dificilmente ele teria em Novo Horizonte, no meio de uma briga pelo acesso à Série A com uma zaga já definida.</p>

<h2>A passagem pelo Athletico: titular, pênalti decisivo e título</h2>
<p>No Athletico, Alemão foi integrado ao time de aspirantes, que disputou a Copa Paraná. Segundo o ge, ganhou a vaga de titular e foi um dos destaques da campanha. Foi dele, por exemplo, o pênalti que garantiu a classificação do Furacão à semifinal, contra o Londrina.</p>
<p>A decisão contra o Paraná Clube foi dramática. O Athletico venceu a ida por 1 a 0, na Arena da Baixada, e perdeu a volta por 2 a 1, na Vila Capanema, em 21 de novembro. O gol que levou o jogo aos pênaltis saiu nos acréscimos. Segundo o relato da Federação Paranaense de Futebol, Alemão quase marcou no segundo tempo, de cabeça, numa bola que foi salva em cima da linha.</p>
<p>Nos pênaltis, os 20 jogadores de linha converteram, e os dois goleiros acertaram o travessão. A ordem recomeçou, e <strong>Kauan Alemão bateu e marcou a 12ª cobrança do Athletico</strong>. Logo depois, o goleiro Matheus Soares defendeu a cobrança do Paraná e confirmou o título por 11 a 10, segundo a FPF.</p>

<ol class="m-linha">
  <li><time>09.2026</time><div><b>O empréstimo</b>Alemão é emprestado ao Athletico até 31 de dezembro, com opção de compra. O Transfermarkt registra a chegada em 11 de setembro.</div></li>
  <li><time>Quartas</time><div><b>O pênalti da vaga</b>Ele converte a cobrança que coloca o Athletico na semifinal da Copa Paraná, contra o Londrina, segundo o ge.</div></li>
  <li><time>21.11</time><div><b>O título</b>Na final contra o Paraná Clube, marca a 12ª cobrança na vitória por 11 a 10 nos pênaltis, segundo a FPF.</div></li>
  <li><time>Série A</time><div><b>A estreia na elite</b>Joga uma partida pelo Brasileirão, contra o Vitória, segundo o ge.</div></li>
  <li><time>16.12</time><div><b>A volta</b>O FURIA Novorizontino confirma, na reapresentação, o retorno do zagueiro.</div></li>
</ol>

<p>Um registro para o torcedor: no texto da reapresentação, o site oficial do clube fala em "vice-campeonato" da Copa Paraná. A Federação Paranaense de Futebol, o ge e outros veículos registram o <strong>título do Athletico</strong> na final contra o Paraná Clube. O portal segue a federação, que organiza a competição.</p>

<h2>Por que o Athletico não comprou</h2>
<p>O empréstimo tinha uma opção de compra, e o Athletico decidiu não usá-la, como confirmou o ge. O valor dessa opção não foi divulgado. Os motivos também não foram explicados publicamente pelo clube paranaense, e o portal não vai especular sobre eles. O que importa para o torcedor do Tigre é o resultado: o Novorizontino recupera um zagueiro jovem, formado em casa, que volta mais rodado e com um título no currículo.</p>
<p>O Transfermarkt estima o valor de mercado do jogador em 150 mil euros, cerca de R$ 900 mil. É uma estimativa do site, não um preço de negociação, mas ajuda a dimensionar o ativo que o clube tem nas mãos.</p>

<h2>O que ele disse</h2>
<blockquote class="m-citacao">Este ano marcou a minha carreira de forma especial. Chegar à final do Paulista com o Novorizontino, estrear na equipe principal do Athletico e conquistar um título de nível profissional me fez amadurecer como atleta.</blockquote>
<p>Ao ge, o zagueiro também falou do título paranaense: <em>"A Copa Paraná foi a coroação de uma temporada de muito trabalho e dedicação, tanto pessoal quanto do coletivo. Tivemos resiliência nos momentos decisivos, principalmente nas fases finais da competição, e conseguimos sair com o título"</em>. E projetou 2027: <em>"Estou ansioso para a próxima temporada. Que seja um ano de novas conquistas e oportunidades. Vou trabalhar firme para conquistar os objetivos"</em>.</p>

<h2>Como fica a zaga do Tigre para 2027</h2>
<p>A zaga é o setor mais mexido do elenco nesta janela. Com Alemão, o grupo tem hoje estes nomes:</p>
<table class="m-tabela">
  <thead><tr><th>Zagueiro</th><th>Situação</th></tr></thead>
  <tbody>
    <tr><td><b>Eduardo Brock</b></td><td>Remanescente do time campeão da Série B</td></tr>
    <tr><td><b>Patrick</b></td><td>Titular do título; o São Paulo negocia a compra, sem acordo anunciado</td></tr>
    <tr><td><b>Jefferson Maciel</b></td><td>Reforço oficial, ex-Avaí</td></tr>
    <tr><td><b>Lucas Ribeiro</b></td><td>Reforço oficial, ex-Goiás</td></tr>
    <tr class="m-destaque"><td><b>Kauan Alemão</b></td><td>Volta de empréstimo ao Athletico-PR</td></tr>
  </tbody>
</table>
<p>Carlinhos, que também fez parte do grupo do acesso, voltou ao Noroeste no começo do mês. E a situação de Patrick muda bastante a leitura do setor. Segundo o ge, o estafe do zagueiro se reúne nesta segunda-feira (21) com a diretoria do Tigre para discutir a proposta do São Paulo. O portal acompanha a negociação <a href="/noticias/patrick-reuniao-decisiva-sao-paulo-a-vista-ou-parcelado-furia-novorizontino">nesta matéria</a>.</p>

<h2>Projeção: qual vai ser o espaço de Alemão</h2>
<p>A partir daqui, é análise do portal. Com Patrick no elenco, Alemão chega como a quinta opção para a zaga, atrás de dois remanescentes do título e de dois reforços contratados para a Série A. Sem Patrick, ele sobe para a quarta opção num setor em que normalmente jogam dois. Na prática, isso quer dizer que ele vai ter minutos.</p>
<p>O calendário ajuda. O Paulistão começa em 10 de janeiro, contra o Corinthians, em Itaquera, e a Série A começa ainda durante o estadual, segundo a tabela da CBF. São duas competições ao mesmo tempo no começo do ano. É comum que treinadores usem o Paulistão para rodar o elenco e dar chances aos mais jovens, ainda mais com a primeira divisão nacional como prioridade do ano.</p>
<div class="m-duo">
  <div class="m-painel">
    <h3>O que joga a favor</h3>
    <p><b>Jogos nas pernas:</b> 24 partidas em 2026, com experiência de final e de Série A. <b>Pênaltis e bola aérea:</b> mostrou personalidade na cobrança do título e presença na área adversária. <b>Conhece a casa:</b> é cria da base e já trabalhou com o grupo.</p>
  </div>
  <div class="m-painel">
    <h3>O que pesa contra</h3>
    <p><b>Concorrência:</b> dois zagueiros foram contratados justamente para a Série A. <b>Idade:</b> aos 19 anos, ainda vai ser cobrado como jovem num campeonato que pune erros. <b>Pouca Série A:</b> foi só um jogo na elite até aqui.</p>
  </div>
</div>

<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, a volta de Alemão é uma boa notícia que custou pouco ao Tigre. O clube emprestou um jovem da base, ele jogou, foi campeão, estreou na Série A e voltou valorizado, sem que o Tigre perdesse o jogador. É exatamente o que um empréstimo bem feito deveria entregar.</p>
<p>Também há um ponto de gestão. Num ano em que o mercado está levando titulares do Tigre, como mostra o interesse do São Paulo em Patrick, ter jogadores formados em casa e prontos para o profissional é uma forma de proteger o elenco. Alemão não vai ser cobrado como titular absoluto em janeiro, mas pode virar uma peça importante ao longo de uma temporada com três competições.</p>
<p>Por fim, há o lado simbólico. O Tigre que estreia na Série A vai ter reforços de fora, a chegada da FURIA e um orçamento maior. Ver um garoto da base voltar campeão e dizer que está pronto para a elite é um recado para quem está nas categorias de base: há caminho até o time principal.</p>

<h2>O reencontro com o Athletico</h2>
<p>Alemão não vai demorar para rever o ex-clube. O Athletico também está na Série A de 2027, e os dois times se enfrentam na 8ª e na 27ª rodadas, segundo <a href="/noticias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos">a tabela da CBF</a>. No retrospecto, o Tigre tem uma vitória e uma derrota em dois jogos contra o Furacão, pelos números do Transfermarkt e do ogol.</p>

<h2>O que vem agora</h2>
<p>O zagueiro segue a pré-temporada com o grupo, em Novo Horizonte, até a estreia no Paulistão, em 10 de janeiro. O portal acompanha a montagem do elenco no <a href="/mercado">Placar do Mercado</a> e na página do <a href="/elenco">elenco 2027</a>.</p>

<p class="m-credito">Fontes: ge (21/12, entrevista de Kauan Alemão), site oficial do FURIA Novorizontino (16/12, reapresentação), Federação Paranaense de Futebol (21/11, final da Copa Paraná), Transfermarkt (dados pessoais e valor de mercado), ogol e tabela da CBF. Foto do jogador: Divulgação/FURIA Novorizontino. Fundo da capa: Juan Rodrigues/FURIA Novorizontino. Artes: Portal O Novorizontino.</p>
`;

const PATRICK_REUNIAO_DECISIVA = `
<p class="m-credito">Mercado · informações do ge, do UOL, do TuFutbolero e de Jorge Nicola (R7), via Blog do São Paulo · Foto do jogador: Divulgação/FURIA Novorizontino</p>

<p>O futuro do zagueiro <strong>Patrick</strong> vai ser discutido nesta segunda-feira (21) numa reunião que pode decidir a venda do titular do título da Série B ao São Paulo. Segundo o <strong>ge</strong>, o estafe do jogador vai se reunir com a diretoria do FURIA Novorizontino para tentar fechar o acordo. O ponto que trava o negócio não é tanto o preço, mas a forma de pagamento: <strong>o Tigre prioriza receber à vista</strong>, e o <strong>São Paulo propõe pagar em duas parcelas, em março e em junho de 2027</strong>. Até a publicação desta matéria, nenhum dos dois clubes anunciou acordo, e Patrick segue jogador do Tigre.</p>

<div class="m-stats">
  <div><b>27</b><span>anos</span></div>
  <div><b>116</b><span>jogos pelo Tigre</span></div>
  <div><b>46</b><span>jogos em 2026</span></div>
  <div><b>30%</b><span>dos direitos com a Portuguesa</span></div>
</div>

<div class="m-painel">
  <h3>Situação em 21/12</h3>
  <p><b>Em negociação.</b> Reunião marcada para esta segunda, segundo o ge e o UOL. O São Paulo quer parcelar; o Tigre quer o dinheiro à vista. Sem anúncio oficial de nenhum dos clubes. Enquanto não houver assinatura, Patrick é jogador do FURIA Novorizontino.</p>
</div>

<h2>O que vai ser discutido na reunião</h2>
<p>Segundo o ge, três assuntos estão na mesa. O primeiro é o <strong>prazo de pagamento</strong>: o São Paulo quer quitar a compra em março e junho do ano que vem, e o Novorizontino prefere receber à vista. O segundo é a <strong>liberação do jogador</strong>: apesar do otimismo dos envolvidos, o Tigre ainda não liberou o zagueiro para negociar. O terceiro é a <strong>Portuguesa</strong>, que tem 30% dos direitos econômicos de Patrick e também deve conversar com o estafe do atleta.</p>
<p>O jornalista Jorge Nicola, do R7, trouxe outros detalhes, reproduzidos pelo Blog do São Paulo. Segundo ele, o São Paulo aceita pagar a multa rescisória de <strong>1,2 milhão de euros, cerca de R$ 7,3 milhões</strong>, mas quer mudar o prazo. A cláusula prevê pagamento em duas parcelas com intervalo de no máximo 30 dias, e o clube da capital gostaria de pagar metade em março e o resto no segundo semestre. Ainda segundo Nicola, a reunião estava prevista para sábado e foi adiada para esta segunda.</p>

<h2>Quanto vale Patrick, segundo cada veículo</h2>
<p>Os valores divulgados não batem, e o portal mostra todos para o torcedor comparar:</p>
<div class="m-hud">
  <div class="m-hud-top"><span>Jorge Nicola, R7 (21/12)</span><span><b>R$ 7,3 mi</b> · €1,2 mi</span></div>
  <div class="m-barra"><i style="width: 100%"></i></div>
  <div class="m-hud-top"><span>ESPN (20/12)</span><span><b>R$ 7,27 mi</b> · €1,2 mi</span></div>
  <div class="m-barra"><i style="width: 99%"></i></div>
  <div class="m-hud-top"><span>UOL (20/12)</span><span><b>R$ 6,4 mi</b> · pouco mais de €1 mi</span></div>
  <div class="m-barra"><i style="width: 88%"></i></div>
  <div class="m-hud-top"><span>SPFC.net (19/12)</span><span><b>cerca de R$ 6 mi</b></span></div>
  <div class="m-barra"><i style="width: 82%"></i></div>
  <div class="m-hud-leg"><span>Gráfico: valor da negociação por veículo</span><span>Barra cheia = R$ 7,3 mi</span></div>
</div>
<p>A diferença entre o maior e o menor valor passa de R$ 1 milhão. Uma explicação possível é que uns falam da multa rescisória e outros da proposta inicial do São Paulo, mas nenhum dos clubes confirmou os números.</p>

<h2>Quanto pode ficar com o Tigre</h2>
<p>Aqui entra uma conta que poucos fizeram. Se a Portuguesa tiver mesmo 30% dos direitos econômicos, como informam o ge e Jorge Nicola, o FURIA Novorizontino não vai ficar com todo o dinheiro da venda. O formato do acordo com a Portuguesa não foi divulgado, então a tabela abaixo é só uma <strong>simulação do portal</strong>, que aplica os 30% sobre cada valor publicado:</p>
<table class="m-tabela">
  <thead><tr><th>Valor da venda</th><th>Portuguesa (30%)</th><th>Tigre (70%)</th></tr></thead>
  <tbody>
    <tr><td>R$ 7,3 milhões (Nicola)</td><td>cerca de R$ 2,2 milhões</td><td><b>cerca de R$ 5,1 milhões</b></td></tr>
    <tr><td>R$ 6,4 milhões (UOL)</td><td>cerca de R$ 1,9 milhão</td><td><b>cerca de R$ 4,5 milhões</b></td></tr>
  </tbody>
</table>
<p>A conta pode mudar. Segundo Nicola, o empresário do jogador cogita oferecer ao Tigre <strong>10% de uma eventual venda futura</strong> de Patrick para aproximar as partes. Se isso entrar no acordo, o Novorizontino ganha uma segunda chance de receber pelo zagueiro, caso o São Paulo o negocie mais adiante.</p>

<h2>Por que o Tigre desconfia do parcelamento</h2>
<p>A resistência tem histórico. Segundo o ge, o São Paulo deixou de pagar o Novorizontino pela contratação do volante Djhordney, e o caso chegou à Agência Nacional de Regulação e Sustentabilidade do Futebol, a Anresf, que poderia impor ao clube da capital a proibição de registrar jogadores.</p>
<ol class="m-linha">
  <li><time>2026</time><div><b>A dívida</b>O São Paulo atrasa o pagamento pela compra de Djhordney, e o Novorizontino leva o caso à Anresf, segundo o ge.</div></li>
  <li><time>Acordo</time><div><b>O parcelamento</b>Depois de semanas de conversa, o Tigre aceita receber R$ 1,1 milhão em três parcelas de R$ 366,7 mil, segundo o ge.</div></li>
  <li><time>14.12</time><div><b>A quitação</b>O São Paulo paga a última parcela, de acordo com a Anresf, citada pelo ge.</div></li>
  <li><time>21.12</time><div><b>A nova conversa</b>A mesma pergunta volta: o Tigre vai aceitar receber em parcelas de novo?</div></li>
</ol>
<p>Há uma divergência que o torcedor precisa conhecer. Em 20 de dezembro, a ESPN informou que a pendência de Djhordney tinha sido resolvida em setembro. O ge, com base na Anresf, fala na última parcela paga em 14 de dezembro. De qualquer forma, as duas versões contam a mesma história: o dinheiro demorou a chegar, e isso pesa agora.</p>

<h2>As datas de pagamento em disputa</h2>
<table class="m-tabela">
  <thead><tr><th>Versão</th><th>Como o dinheiro chega</th><th>Fonte</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td>O que o Tigre quer</td><td>À vista</td><td>ge (21/12)</td></tr>
    <tr><td>O que a cláusula prevê</td><td>Duas parcelas, com no máximo 30 dias entre elas</td><td>Jorge Nicola (21/12)</td></tr>
    <tr><td>O que o São Paulo propõe</td><td>Duas parcelas, em março e junho de 2027</td><td>ge (21/12)</td></tr>
    <tr><td>Versão de domingo</td><td>Duas parcelas, em janeiro e julho de 2027</td><td>ESPN (20/12)</td></tr>
  </tbody>
</table>
<p>Na versão do ge, o Tigre esperaria cerca de seis meses para receber todo o dinheiro. Num ano de estreia na Série A, com folha maior e reforços chegando, receber em janeiro ou em junho faz diferença no planejamento.</p>

<h2>O retrospecto de Patrick no Tigre</h2>
<p>Revelado pela Portuguesa, Patrick está no Novorizontino desde 2024, segundo o ge, e virou titular absoluto. Pelo levantamento do Lance!, são <strong>116 jogos pelo clube</strong>, com dois gols e três assistências. Em 2026, foram <strong>46 partidas</strong>, com um gol e duas assistências, na campanha do vice-campeonato paulista e do título da Série B.</p>
<p>Os números de defesa ajudam a explicar o interesse. Segundo dados do Sofascore citados pelo Avante Meu Tricolor, em 2026 o zagueiro venceu <strong>211 duelos</strong>, teve 66% de aproveitamento pelo alto, foi driblado apenas quatro vezes em toda a temporada, não cometeu nenhum erro que terminasse em gol do adversário e acertou 81% dos passes.</p>
<div class="m-hud">
  <div class="m-hud-top"><span>Passes certos em 2026</span><span><b>81%</b></span></div>
  <div class="m-barra"><i style="width: 81%"></i></div>
  <div class="m-hud-top"><span>Duelos aéreos vencidos em 2026</span><span><b>66%</b></span></div>
  <div class="m-barra"><i style="width: 66%"></i></div>
  <div class="m-hud-leg"><span>Gráfico: aproveitamento de Patrick</span><span>Fonte: Sofascore, via Avante Meu Tricolor</span></div>
</div>
<p>Segundo o ge, o zagueiro recebeu quatro propostas na última temporada, de Atlético-MG, Santos, Orlando City e FC Dallas, e não saiu durante a Série B. O Dallas chegou a mandar representantes para ver a final do Paulistão contra o Palmeiras, e o Tigre recusou a investida. Ainda de acordo com Jorge Nicola, Patrick recebe hoje cerca de R$ 230 mil por mês e já aceitou a proposta salarial do São Paulo.</p>

<h2>Até quando vai o contrato</h2>
<p>O ge e o TuFutbolero informam contrato até 2029. Em matérias anteriores, o portal registrou divergência: a base de contratos do portal e a Tribuna de Jundiaí apontavam vínculo até o fim de 2027, e a Gazeta Esportiva falava em 2029. O clube não detalhou o contrato publicamente. A diferença importa: um contrato mais longo dá ao Tigre mais força para exigir o pagamento à vista.</p>

<h2>Por que o São Paulo tem pressa</h2>
<p>Segundo o UOL, a defesa é uma das prioridades do São Paulo no mercado. Rafael Tolói não vai ter o contrato renovado, Arboleda pode sair, e Sabino e Domingos Duarte se recuperam de lesões no joelho e só devem voltar na metade final do primeiro semestre. Patrick foi aprovado pelo novo técnico, Rafael Guanaes, e seria o primeiro reforço do clube para 2027, segundo o ge.</p>
<p>Essa pressa é uma carta na mão do Tigre. Quem precisa do jogador para começar a temporada é o São Paulo.</p>

<h2>Os cenários depois da reunião</h2>
<p>Com base no que foi publicado, o portal vê três caminhos. É uma projeção, não uma informação:</p>
<div class="m-duo">
  <div class="m-painel">
    <h3>1. Acordo com parcelas</h3>
    <p>O Tigre aceita parcelar, talvez com prazos menores que março e junho e com os 10% de venda futura oferecidos pelo empresário. É o caminho mais rápido para o negócio sair.</p>
  </div>
  <div class="m-painel">
    <h3>2. Dinheiro antecipado</h3>
    <p>Segundo Nicola, se o Tigre não aceitar o parcelamento, o empresário avalia buscar um parceiro que antecipe os recursos. O Novorizontino receberia nos moldes da cláusula.</p>
  </div>
</div>
<div class="m-painel">
  <h3>3. Sem acordo</h3>
  <p>Se ninguém ceder, Patrick segue no Tigre, com contrato longo, para a Série A. Para o torcedor, não é o pior cenário: o clube mantém o titular da zaga campeã sem perder dinheiro.</p>
</div>

<h2>Como fica a zaga, com ou sem Patrick</h2>
<table class="m-tabela">
  <thead><tr><th>Zagueiro</th><th>Situação</th></tr></thead>
  <tbody>
    <tr><td><b>Eduardo Brock</b></td><td>Remanescente do time campeão</td></tr>
    <tr><td><b>Jefferson Maciel</b></td><td>Reforço oficial, ex-Avaí</td></tr>
    <tr><td><b>Lucas Ribeiro</b></td><td>Reforço oficial, ex-Goiás</td></tr>
    <tr><td><b>Kauan Alemão</b></td><td>Voltou de empréstimo ao Athletico-PR, campeão da Copa Paraná</td></tr>
  </tbody>
</table>
<p>Sem Patrick, o Tigre vai ter quatro zagueiros, e a dupla da estreia em Itaquera, em 10 de janeiro, pode ser quase toda nova. O portal contou a volta de Kauan Alemão <a href="/noticias/kauan-alemao-volta-furia-novorizontino-titulo-copa-parana-athletico">nesta matéria</a>.</p>

<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, a posição do Tigre é correta. O clube já enfrentou um atraso do mesmo comprador neste ano e só recebeu tudo em dezembro, segundo o ge. Aceitar de novo um pagamento espalhado por seis meses, sem garantia, seria repetir o risco. Se a cláusula prevê duas parcelas em até 30 dias, é razoável que o Novorizontino cobre exatamente isso.</p>
<p>Ao mesmo tempo, o Tigre não deve perder de vista o valor. Com a Portuguesa ficando com uma parte, a venda de um titular campeão pode render ao clube algo perto de R$ 5 milhões, pela simulação do portal. Esse dinheiro só faz sentido se virar reposição rápida. Os 10% de venda futura, se entrarem, são uma boa compensação para um jogador de 27 anos que pode ser revendido.</p>
<p>E há o lado esportivo. Defesa é o setor que mais depende de entrosamento, e a pré-temporada já começou. Quanto antes a novela acabar, para um lado ou para o outro, melhor para Enderson Moreira montar a zaga da Série A.</p>

<h2>O reencontro já tem data</h2>
<p>Se a venda sair, o torcedor vai rever Patrick logo. O FURIA Novorizontino recebe o São Paulo no Jorjão em <strong>14 de fevereiro</strong>, na última rodada da primeira fase do <a href="/tabela">Paulistão</a>. Na Série A, os times se enfrentam na 10ª rodada, na capital, e na 29ª, em Novo Horizonte. No retrospecto, são 8 jogos, com 1 vitória do Tigre, 4 empates e 3 derrotas, pelos números do Transfermarkt e do ogol. O jogo mais lembrado é o 1 a 1 no Morumbis, nas quartas do Paulistão de 2024, com classificação do Tigre nos pênaltis, por 5 a 4.</p>

<h2>O que vem agora</h2>
<p>O resultado da reunião desta segunda deve definir o rumo do negócio. Se houver acordo, os próximos passos vão ser os exames médicos, a assinatura e o anúncio oficial. Quando algum dos clubes se manifestar, o portal publica uma nova matéria. O andamento de todas as negociações fica no <a href="/mercado">Placar do Mercado</a>.</p>

<p class="m-credito">Fontes: ge (21/12), UOL (20/12), TuFutbolero (21/12, com base no ge), Jorge Nicola (R7), reproduzido pelo Blog do São Paulo (21/12), ESPN (20/12), SPFC.net (19/12), Lance!, Avante Meu Tricolor (com dados do Sofascore), Gazeta Esportiva, Tribuna de Jundiaí, Transfermarkt, ogol e tabela da CBF. Foto do jogador: Divulgação/FURIA Novorizontino. Fundo da capa: Juan Rodrigues/FURIA Novorizontino. Artes: Portal O Novorizontino.</p>
`;

const GUI_NEGAO_OK_EMPRESTIMO = `
<p class="m-credito">Mercado · informações de Itatiaia, ge, CNN Brasil, Band, UOL, ABCD Jornal, ESPN, Goal, Gazeta Esportiva e Oeste Esporte · Foto do jogador: reprodução</p>

<p>O caso <strong>Gui Negão</strong> ganhou nesta segunda-feira (21) a notícia mais forte desde que o FURIA Novorizontino entrou na disputa. Segundo a <strong>Rádio Itatiaia</strong>, o Corinthians deu "ok" para emprestar o atacante de 19 anos ao Tigre por uma temporada. Pelo relato, o clube paulista vai receber <strong>R$ 1 milhão</strong>, o Novorizontino vai pagar <strong>todo o salário</strong> do jogador e vai ter direito a uma <strong>taxa de vitrine de 15%</strong> se ele for vendido durante o empréstimo. E há uma novidade que muda a conta: segundo a Itatiaia, o acordo <strong>não vai ter opção de compra</strong>. No fim da tarde, às 17h17, o <strong>ge</strong> publicou os mesmos termos, com os valores, o salário, a vitrine e a ausência de opção de compra.</p>

<p>Mas o negócio ainda não está fechado. O próprio texto da Itatiaia, publicado às 12h54, diz que o Corinthians "está próximo de acertar" a cessão. E, às 14h, o comentarista Magrão, no programa Os Donos da Bola, da Band, trouxe uma condição com data: o empréstimo ao Novorizontino só vai sair se não chegar uma proposta do exterior até <strong>4 de janeiro</strong>, segundo o perfil oficial do programa. E o ge acrescentou que o estafe do jogador ainda espera uma proposta do <strong>Konyaspor</strong>, da Turquia, e que a diretoria do Corinthians ainda não dá a negociação como concretizada. <strong>Até a publicação desta matéria, nem o Corinthians nem o FURIA Novorizontino tinham anunciado acordo.</strong></p>

<div class="m-stats">
  <div><b>R$ 1 mi</b><span>ao Corinthians</span></div>
  <div><b>15%</b><span>taxa de vitrine</span></div>
  <div><b>100%</b><span>do salário com o Tigre</span></div>
  <div><b>0</b><span>opção de compra</span></div>
</div>
<p class="m-credito">Termos publicados pela Itatiaia (21/12, 12h54) e pelo ge (21/12, 17h17). Nenhum dos clubes confirmou os números.</p>

<div class="m-painel">
  <h3>Situação em 21/12, à noite</h3>
  <p><b>Termos alinhados, segundo a Itatiaia e o ge.</b> O estafe ainda espera uma oferta do Konyaspor, da Turquia, segundo o ge. Condicionado à falta de proposta do exterior até 4 de janeiro, segundo Magrão, na Band. <b>Sem anúncio oficial</b> de Corinthians ou FURIA Novorizontino. O portal trata o caso como negociação em andamento.</p>
</div>

<h2>O que a Itatiaia publicou, ponto a ponto</h2>
<p>A reportagem é de Iúri Medeiros, repórter da Itatiaia que acompanha o Corinthians. Segundo ele, o jovem quer ter mais minutos em campo e vê o clube do interior paulista como uma oportunidade de se desenvolver. Estes são os termos descritos:</p>
<table class="m-tabela">
  <thead><tr><th>Item</th><th>O que a Itatiaia publicou</th></tr></thead>
  <tbody>
    <tr><td>Formato</td><td>Empréstimo por uma temporada</td></tr>
    <tr><td>Pagamento ao Corinthians</td><td>R$ 1 milhão pela cessão</td></tr>
    <tr><td>Salário</td><td>Pago integralmente pelo Novorizontino</td></tr>
    <tr><td>Taxa de vitrine</td><td>15% se o atacante for negociado durante o empréstimo</td></tr>
    <tr class="m-destaque"><td>Opção de compra</td><td><b>Não vai existir</b></td></tr>
  </tbody>
</table>
<p>Meia hora depois, às 13h23, a <strong>CNN Brasil</strong> publicou a mesma informação com o título "Corinthians aprova empréstimo de Gui Negão ao Novorizontino" e o verbo no passado: "acertou". Há um detalhe importante para o torcedor: a própria CNN informa, no fim do texto, que a matéria foi produzida com base no conteúdo da Itatiaia, que é parceira da emissora. Ou seja, <strong>não são duas apurações independentes</strong>, e sim uma apuração publicada em dois lugares. Por isso, o portal considera a Itatiaia como a fonte da informação e o texto original dela, que fala em "próximo de acertar", como a versão de referência.</p>
<p>A segunda apuração independente veio do <strong>ge</strong>, às 17h17, assinada por Arcilio Neto, Gabriel Castro, Gabriel Oliveira e Yago Rudá. Segundo o ge, o Novorizontino acertou com o Corinthians a possibilidade de transferência: R$ 1 milhão pelo empréstimo de um ano, <strong>sem opção de compra</strong>, com os salários pagos integralmente pelo Tigre e taxa de vitrine de 15%. É a mesma conta da Itatiaia, agora confirmada por um segundo veículo.</p>

<h2>A versão que pede calma</h2>
<p>Ao mesmo tempo, três relatos indicam que o negócio ainda pode mudar antes da assinatura.</p>
<ul>
  <li><strong>ge, 21/12, 17h17:</strong> mesmo com os termos alinhados, o estafe de Gui Negão espera uma proposta do <strong>Konyaspor</strong>, da Turquia, e dá preferência a uma transferência para o exterior. Segundo o ge, a diretoria do Corinthians ainda não dá a negociação com o Novorizontino como concretizada.</li>
  <li><strong>Band, 21/12, 14h:</strong> no Os Donos da Bola, Magrão disse que, se Gui Negão não receber proposta do exterior até janeiro, o Corinthians vai emprestá-lo ao Novorizontino. O perfil oficial do programa no TikTok deu a data exata da fala: <strong>4 de janeiro</strong>. Pela leitura do portal, a informação é compatível com a da Itatiaia: o Tigre seria o destino, mas só depois de a janela internacional passar sem uma oferta melhor.</li>
  <li><strong>ABCD Jornal, 20/12, 11h55:</strong> no domingo, o jornal do Grande ABC escreveu que o Corinthians "engessa" as conversas e espera ofertas maiores. Segundo o texto, a diretoria prefere uma venda definitiva, por causa da crise financeira, e acredita que o mercado europeu pode oferecer mais. O jornal também registrou que o Tigre chegou a aparecer em vantagem por se dispor a pagar o salário.</li>
  <li><strong>UOL, 20/12:</strong> segundo o UOL, o estafe do jogador não tem pressa e trabalha com a possibilidade de resolver o futuro dele na virada do ano. O portal também informou que o Novorizontino acenou com o salário integral e até com um valor maior, além da vitrine da Série A.</li>
</ul>
<p>Quem está do outro lado da mesa também existe. Segundo a Itatiaia, um clube da <strong>Polônia</strong> já formalizou proposta ao Corinthians, e um clube da <strong>Turquia</strong> sinalizou que vai apresentar outra. Aqui há uma divergência. No sábado (19), a ESPN identificou o interessado turco como o <strong>Göztepe</strong>, que estudava um empréstimo. Nesta segunda, o ge apontou o <strong>Konyaspor</strong>: segundo o ge, o clube sinalizou com uma oferta de empréstimo e avisou aos empresários que também deve apresentar uma <strong>proposta de compra de 4 milhões de euros</strong>, cerca de R$ 24,27 milhões. O clube polonês não foi identificado nas reportagens consultadas.</p>

<h2>As versões lado a lado</h2>
<table class="m-tabela">
  <thead><tr><th>Veículo</th><th>Quando</th><th>O que disse</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td>ge</td><td>21/12, 17h17</td><td>Termos alinhados com o Tigre, sem opção de compra; estafe espera o Konyaspor; Corinthians não dá como concretizado</td></tr>
    <tr><td>Itatiaia</td><td>21/12, 12h54</td><td>Corinthians dá "ok" e está próximo de acertar o empréstimo ao Tigre, sem opção de compra</td></tr>
    <tr><td>CNN Brasil</td><td>21/12, 13h23</td><td>Mesma informação, com base na Itatiaia, tratada como acerto</td></tr>
    <tr><td>Band (Magrão)</td><td>21/12, 14h</td><td>Empréstimo ao Tigre só sai se não houver proposta do exterior até 4 de janeiro</td></tr>
    <tr><td>Oeste Esporte</td><td>21/12, 10h</td><td>Nenhum dos destinos estava confirmado na manhã de segunda</td></tr>
    <tr><td>ABCD Jornal</td><td>20/12, 11h55</td><td>Corinthians prefere vender e espera ofertas maiores do exterior</td></tr>
    <tr><td>Itatiaia</td><td>20/12, 10h28</td><td>A ida para o Internacional esfriou</td></tr>
    <tr><td>ESPN</td><td>19/12</td><td>Göztepe estuda empréstimo; Corinthians prioriza uma venda</td></tr>
  </tbody>
</table>

<h2>A grande mudança: sem opção de compra</h2>
<p>No domingo (20), o portal mostrou que, segundo o Bolavip, a proposta do Tigre previa uma <strong>opção de compra de 2 milhões de euros</strong> ao fim do empréstimo. A versão da Itatiaia desta segunda diz o contrário: <strong>o contrato não vai prever compra</strong>. À tarde, o ge publicou a mesma coisa. Agora são dois veículos contra um, mas nenhum dos clubes esclareceu qual versão vale. O portal registra as duas.</p>
<p>Se a versão da Itatiaia e do ge se confirmar, o desenho do negócio muda de natureza. Com opção de compra, o Tigre teria o direito de ficar com o atacante se ele desse certo. Sem ela, vai ser um <strong>aluguel de um ano</strong>: o Novorizontino paga pela cessão e pelo salário, aproveita o jogador em 2027 e o devolve ao Corinthians no fim. A compensação para o caso de o atacante explodir é a taxa de vitrine, que só vale para uma venda feita durante o empréstimo.</p>

<h3>Quanto o empréstimo pode custar ao Tigre</h3>
<p>O valor da cessão foi publicado. O salário, não. A única cifra que circulou foi a do Esporte News Mundo, reproduzida pelo Terra em 18 de dezembro: cerca de <strong>R$ 200 mil por mês</strong>, ante os R$ 120 mil que ele recebe hoje. Com esse número, o portal fez a conta abaixo. É uma <strong>projeção</strong>, não um dado oficial, e não inclui encargos trabalhistas.</p>
<div class="m-hud">
  <div class="m-hud-top"><span>Cessão ao Corinthians (Itatiaia)</span><span><b>R$ 1 milhão</b></span></div>
  <div class="m-barra"><i style="width: 29%"></i></div>
  <div class="m-hud-top"><span>12 meses de salário a R$ 200 mil (Esporte News Mundo)</span><span><b>R$ 2,4 milhões</b></span></div>
  <div class="m-barra"><i style="width: 71%"></i></div>
  <div class="m-hud-top"><span>Total projetado para a temporada</span><span><b>cerca de R$ 3,4 milhões</b></span></div>
  <div class="m-barra"><i style="width: 100%"></i></div>
  <div class="m-hud-leg"><span>Gráfico: projeção do portal, sem encargos</span><span>Fontes: Itatiaia e Esporte News Mundo (via Terra)</span></div>
</div>
<p>Para comparar: em setembro, segundo a Gazeta Esportiva, o Le Mans, da França, ofereceu 200 mil euros por um empréstimo até maio de 2027, com opção de compra de 6,2 milhões de euros, e foi recusado. No câmbio do UOL, a cessão francesa daria cerca de R$ 1,2 milhão. Ou seja, o Tigre vai pagar um valor parecido pela cessão, mas, pelos números de hoje, sem a opção de compra.</p>

<h3>Quanto a vitrine pode render</h3>
<p>A taxa de vitrine é a parte do negócio que pode fazer o empréstimo dar lucro. Ela só entra em jogo se o Corinthians vender o atacante enquanto ele estiver em Novo Horizonte. Os detalhes de cálculo não foram divulgados pela Itatiaia. A simulação abaixo parte de duas premissas publicadas: o Corinthians tem <strong>80% dos direitos econômicos</strong> do jogador, segundo a Gazeta Esportiva e a CNN Brasil, e os 15% incidiriam sobre o que o Corinthians recebesse. O câmbio é o usado pelo UOL em 20/12, de cerca de R$ 6,06 por euro.</p>
<table class="m-tabela">
  <thead><tr><th>Cenário de venda</th><th>Corinthians recebe (80%)</th><th>Tigre (15%)</th></tr></thead>
  <tbody>
    <tr><td>€ 6,2 mi (opção do Le Mans, Gazeta)</td><td>€ 4,96 mi</td><td><b>cerca de € 744 mil (R$ 4,5 mi)</b></td></tr>
    <tr><td>€ 20 mi (maior valor sinalizado, CNN, dez/2025)</td><td>€ 16 mi</td><td><b>€ 2,4 mi (R$ 14,5 mi)</b></td></tr>
    <tr><td>€ 25 mi (pedida do Corinthians, CNN, dez/2025)</td><td>€ 20 mi</td><td><b>€ 3 mi (R$ 18,2 mi)</b></td></tr>
  </tbody>
</table>
<p class="m-credito">Simulação do portal. Os valores de venda são referências publicadas pela imprensa, não propostas atuais. A base de cálculo da taxa pode ser outra no contrato.</p>
<p>Os números mostram por que o modelo interessa aos dois lados. O Corinthians mantém o jogador e ganha dinheiro agora. O Tigre aposta que a vitrine da Série A pode valorizar o atacante, e que parte dessa valorização volte para Novo Horizonte se ele for vendido no meio do ano.</p>

<h2>O retrospecto de Gui Negão</h2>
<p>Revelado no Corinthians, Gui Negão subiu ao profissional em 2025 e teve um primeiro ano marcante, com participação no título da Copa do Brasil. Em 2026, perdeu espaço. Os números abaixo são os publicados pela Itatiaia nesta segunda e pelo Goal. Os de titularidade e gols em 2025 resultam da diferença entre o total da carreira e o ano de 2026.</p>
<div class="m-hud">
  <div class="m-hud-top"><span>Jogos em 2025</span><span><b>24</b> (14 como titular)</span></div>
  <div class="m-barra"><i style="width: 100%"></i></div>
  <div class="m-hud-top"><span>Jogos em 2026</span><span><b>24</b> (9 como titular)</span></div>
  <div class="m-barra"><i style="width: 100%"></i></div>
  <div class="m-hud-top"><span>Gols em 2025</span><span><b>5</b></span></div>
  <div class="m-barra"><i style="width: 71%"></i></div>
  <div class="m-hud-top"><span>Gols em 2026</span><span><b>2</b></span></div>
  <div class="m-barra"><i style="width: 29%"></i></div>
  <div class="m-hud-leg"><span>Gráfico: jogos e gols pelo Corinthians por temporada</span><span>Fontes: Itatiaia e Goal</span></div>
</div>
<p>No total, são <strong>48 jogos, 23 como titular, 7 gols e 2 assistências</strong> pelo Corinthians, segundo a Itatiaia. O contrato com o clube paulista vai até 2030 (junho de 2030, segundo o ge), com multa rescisória de <strong>R$ 140 milhões</strong> para clubes brasileiros e de 100 milhões de euros para o exterior, valores divulgados na renovação e publicados pelo Meu Timão e pela Itatiaia. Há uma divergência pequena para 2026: a ESPN fala em 26 partidas, e a Itatiaia, o Goal e o ge, em 24. Os dois gols são consenso.</p>
<p>O ge trouxe o dado que melhor mostra a queda: foram <strong>1.262 minutos em campo em 2025</strong> e <strong>1.041 em 2026</strong>, mesmo com o mesmo número de jogos. Ou seja, ele entrou tanto quanto antes, mas jogou menos tempo, com mais partidas saindo do banco.</p>
<div class="m-hud">
  <div class="m-hud-top"><span>Minutos em 2025</span><span><b>1.262</b></span></div>
  <div class="m-barra"><i style="width: 100%"></i></div>
  <div class="m-hud-top"><span>Minutos em 2026</span><span><b>1.041</b></span></div>
  <div class="m-barra"><i style="width: 82%"></i></div>
  <div class="m-hud-leg"><span>Gráfico: minutos pelo Corinthians por temporada</span><span>Fonte: ge</span></div>
</div>
<p>A leitura dos números é clara. Em 2025, ele foi titular em mais da metade dos jogos e marcou um gol a cada cinco partidas. Em 2026, virou opção de banco: foi titular em menos de quatro de cada dez jogos e marcou um gol a cada 12. Segundo a ESPN, ele não vai ter espaço com o técnico Clarence Seedorf em 2027. É exatamente o perfil de jogador que um empréstimo pode recuperar.</p>

<h2>Como o caso chegou até aqui</h2>
<ol class="m-linha">
  <li><time>02.09</time><div><b>O primeiro "não"</b>O Corinthians recusa o Le Mans e, segundo a Gazeta Esportiva, também ofertas de clubes da Polônia, da Turquia, da Espanha e da MLS.</div></li>
  <li><time>16.12</time><div><b>O Inter entra</b>O Internacional tenta o empréstimo, segundo o ge. Segundo o Meu Timão e a TMC, oferece uma troca envolvendo o meia Alan Patrick; segundo o UOL, as conversas também envolviam uma obrigação de compra de 4 milhões de euros ligada a metas.</div></li>
  <li><time>17.12</time><div><b>O Tigre na disputa</b>TMC e Meu Timão noticiam a proposta do Novorizontino: um ano de empréstimo e R$ 1 milhão. A CNN diz que os dois clubes já acertaram as bases com o jogador.</div></li>
  <li><time>19.12</time><div><b>A prioridade</b>O Bolavip informa que o Tigre passou à frente e cita opção de compra de 2 milhões de euros. A ESPN revela o interesse do Göztepe.</div></li>
  <li><time>20.12</time><div><b>O freio</b>O UOL fala em travas com o Inter; a Itatiaia diz que a ida ao Inter esfriou; o ABCD Jornal diz que o Corinthians espera ofertas do exterior.</div></li>
  <li><time>21.12</time><div><b>O "ok"</b>A Itatiaia publica que o Corinthians deu aval ao empréstimo ao Tigre, sem opção de compra. À tarde, Magrão condiciona o negócio a 4 de janeiro.</div></li>
  <li><time>21.12</time><div><b>A confirmação e o rival turco</b>O ge confirma os termos com o Tigre, sem opção de compra, mas informa que o estafe espera uma oferta do Konyaspor, que acena com compra de 4 milhões de euros.</div></li>
</ol>

<h2>Onde ele entraria no Tigre</h2>
<p>O ataque é o setor que mais mudou no elenco para 2027. O artilheiro Robson não renovou, segundo o clube. Para o setor, o FURIA Novorizontino já anunciou <strong>Carlos Eduardo</strong> e <strong>Pedro Perotti</strong>, centroavante que fez 18 gols em 2026, segundo a Gazeta Esportiva, e renovou com <strong>Ronald Barcellos</strong>. Em entrevista exclusiva ao portal, o executivo Edgard Montemor disse que o clube deve trazer <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">dois centroavantes</a>.</p>
<p>Gui Negão seria a peça jovem do grupo. Pelo regulamento da Série A 2027, ele poderia entrar na Lista B, reservada a atletas Sub-23, e não ocuparia uma das 30 vagas da lista principal, como o portal explicou na matéria sobre as <a href="/noticias/regras-serie-a-2027-o-que-muda-furia-novorizontino">novas regras</a>.</p>

<h2>Projeção: o que pode acontecer agora</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Cenário 1: o Tigre leva</h3>
    <p>Sem oferta do exterior, o Corinthians vai assinar o empréstimo nos termos da Itatiaia. Depois vêm os exames, a assinatura e o anúncio. O atacante vai poder ser inscrito no Paulistão e na Série A, e o Tigre vai ter um ano de vitrine para valorizá-lo.</p>
  </div>
  <div class="m-painel">
    <h3>Cenário 2: o exterior atravessa</h3>
    <p>Se o Konyaspor apresentar a proposta de compra de 4 milhões de euros citada pelo ge, ou se a Polônia melhorar a oferta, o Corinthians pode preferir vender. É o que indicam o ge, a Band e o ABCD Jornal. O Tigre perderia o jogador sem custo e voltaria ao mercado.</p>
  </div>
</div>
<p>Há ainda um calendário que pressiona todo mundo. O Corinthians volta aos treinos em 26 de dezembro, segundo a Oeste Esporte, e a estreia dos dois clubes no Paulistão é justamente o confronto entre eles, no fim de semana de <strong>10 de janeiro</strong>, com mando do Corinthians, segundo a tabela-base da Federação Paulista citada pela Oeste Esporte. Se a data de 4 de janeiro citada por Magrão valer, a definição vai sair seis dias antes desse jogo, e o atacante ainda vai precisar passar por exames, assinar e ser registrado a tempo. Nenhuma das reportagens consultadas fala em cláusula que impeça o atacante de enfrentar o Corinthians.</p>

<h2>Os pontos de vista</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>Por que vale a pena</h3>
    <p><b>Custo previsível:</b> um ano, sem compromisso de compra. <b>Vitrine que rende:</b> os 15% podem trazer dinheiro em caso de venda. <b>Perfil:</b> juventude e títulos num ataque de veteranos. <b>Sinal ao mercado:</b> o Tigre disputou e, pelos relatos, venceu o Inter na preferência por um jovem de clube grande.</p>
  </div>
  <div class="m-painel">
    <h3>Por que pode não compensar</h3>
    <p><b>Sem opção:</b> se ele brilhar, o lucro maior fica com o Corinthians. <b>Produção recente:</b> dois gols em 2026. <b>Custo alto para o porte:</b> a projeção passa de R$ 3 milhões no ano. <b>Incerteza:</b> o negócio ainda pode cair até janeiro.</p>
  </div>
</div>

<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, a notícia de hoje é real como apuração e importante como sinal: dois veículos sérios, a Itatiaia e o ge, dizem que os termos do Tigre estão alinhados com o Corinthians. Mas ainda não é um acordo assinado. O próprio ge informa que o estafe prefere o exterior e espera o Konyaspor, e a Band trouxe uma data que pode empurrar tudo para 4 de janeiro. O Tigre está na frente, mas a decisão final ainda depende de uma proposta turca que pode ou não chegar.</p>
<p>Também vale olhar para o desenho do contrato. Um empréstimo sem opção de compra protege o caixa do Tigre agora, mas limita o ganho depois. Para o FURIA Novorizontino, o negócio faz mais sentido como reforço esportivo de um ano do que como investimento. Se der certo em campo, ótimo. O retorno financeiro vai depender de uma venda feita pelo Corinthians no meio do caminho.</p>

<h2>O que vem agora</h2>
<p>O próximo passo é o anúncio de um dos clubes, ou a notícia de que chegou proposta do exterior. Pela informação de Magrão, a data a observar é <strong>4 de janeiro</strong>. Quando houver fato novo, o portal publica uma nova matéria. O andamento de todas as negociações do Tigre fica no <a href="/mercado">Placar do Mercado</a>. Para relembrar o caso, leia as matérias sobre a <a href="/noticias/gui-negao-corinthians-furia-novorizontino-internacional-disputa-proposta">disputa com o Inter</a> e sobre a <a href="/noticias/gui-negao-prioridade-furia-novorizontino-opcao-compra-inter-goztepe">prioridade do Tigre</a>.</p>

<p class="m-credito">Fontes: Rádio Itatiaia (21/12, 12h54, e 20/12, 10h28), ge (21/12, 17h17), CNN Brasil (21/12, 13h23, com base na Itatiaia; 17/12; 27/12/2025), Band, Os Donos da Bola (21/12, 14h, e perfil oficial do programa no TikTok), Oeste Esporte (21/12), UOL (20/12), ABCD Jornal (20/12), ESPN (19/12), Bolavip (19/12), Goal (18/12), Esporte News Mundo via Terra (18/12), ge (16/12), Meu Timão, TMC (17/12) e Gazeta Esportiva (02/09). Foto do jogador: reprodução. Fundo da capa: Juan Rodrigues/FURIA Novorizontino. Arte: Portal O Novorizontino.</p>
`;

const EDUARDO_OFICIAL = `
<p class="m-credito">Elenco · anúncio oficial do FURIA Novorizontino (22/12) · números do Transfermarkt · repercussão do ge e do Lance! · Foto do jogador: card oficial/FURIA Novorizontino</p>

<p>Tem campeão da Libertadores no Tigre. O FURIA Novorizontino anunciou nesta terça-feira (22) a contratação do meia <strong>Eduardo</strong>, de 37 anos, para a temporada de 2027. No texto oficial, o clube tratou a chegada como "mais um presente de Natal antecipado para o nosso torcedor" e abriu o anúncio com a frase <em>"Tem reforço campeão no Tigre!"</em>. O card de boas-vindas, em amarelo e preto, mostra o jogador já com a camisa 2027 do clube.</p>

<p>O reforço vem, outra vez, do vizinho e rival regional. Eduardo foi o <strong>artilheiro do Mirassol em 2026</strong>, com 11 gols em 44 jogos, segundo o próprio Novorizontino, entre Libertadores, Brasileirão, Copa do Brasil e Paulistão. É o terceiro jogador do elenco do Leão de 2026 a acertar com o Tigre nesta janela, depois do atacante Carlos Eduardo, anunciado em 14 de dezembro, e do volante Neto Moura, oficializado na noite de segunda-feira (21). O portal já tinha contado que o acerto estava encaminhado <a href="/noticias/eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados">na matéria sobre a dupla do Mirassol</a>, em 19 de dezembro. Agora, é oficial.</p>

<div class="m-stats">
  <div><b>37</b><span>anos</span></div>
  <div><b>11</b><span>gols em 2026</span></div>
  <div><b>621</b><span>jogos na carreira</span></div>
  <div><b>162</b><span>gols na carreira</span></div>
</div>

<div class="m-painel">
  <h3>Situação em 22/12</h3>
  <p><b>Oficial.</b> Anunciado pelo FURIA Novorizontino nesta terça-feira (22). <b>Duração do contrato:</b> o texto oficial do clube não informa. Em 18 de dezembro, quando o acerto ainda estava encaminhado, o ge publicou que o vínculo seria de um ano; o portal aguarda a confirmação do clube. <b>Valores:</b> não divulgados. O contrato com o Mirassol terminou com o fim da temporada, e o ge informou na segunda-feira (21) que Eduardo já tinha deixado o clube, por isso ele chega sem custo de transferência.</p>
</div>

<h2>Não confunda: são dois Carlos Eduardos</h2>
<p>Um esclarecimento antes de seguir, porque a dúvida vai aparecer nas redes. O nome de registro do novo meia é <strong>Carlos Eduardo de Oliveira Alves</strong>. O elenco do Tigre já tem um <strong>Carlos Eduardo</strong> que veio do Mirassol: o atacante de 30 anos anunciado em 14 de dezembro, que joga pelos lados do campo. São jogadores diferentes. O reforço desta terça usa no futebol brasileiro o nome <strong>Eduardo</strong> e, no mundo árabe, ficou conhecido como <strong>"Sheik Cadu"</strong>, apelido que o próprio clube lembrou no anúncio.</p>

<h2>O que diz a ficha oficial</h2>
<p>A ficha técnica divulgada pelo FURIA Novorizontino traz estes dados: meia, nascido em <strong>17 de outubro de 1989</strong>, em <strong>Ribeirão Preto (SP)</strong>, com <strong>1,84 m</strong> e <strong>77 kg</strong>. Ou seja, ele faz 38 anos durante a temporada de 2027. O Transfermarkt registra a mesma data de nascimento e a mesma altura, e classifica o jogador como meia ofensivo.</p>

<figure class="m-foto">
  <img src="/img/materias/eduardo-card-oficial-furia-novorizontino.webp" alt="Card oficial do FURIA Novorizontino dando as boas-vindas ao meia Eduardo" loading="lazy">
  <figcaption>Card de boas-vindas publicado pelo clube em 22/12. Arte: FURIA Novorizontino/Divulgação</figcaption>
</figure>

<p>A lista de clubes da ficha oficial ajuda a dimensionar a trajetória: Mirassol, Cruzeiro, Botafogo, Al-Ahli Jeddah (Arábia Saudita), Al-Ahli (Emirados Árabes Unidos), Al-Hilal (Arábia Saudita), Nice (França), FC Porto (Portugal), Estoril Praia (Portugal), Grêmio Barueri, Fluminense, Ituano, São Bento e Desportivo Brasil, onde foi revelado. São 14 clubes em cinco países.</p>

<h2>Quem é Eduardo</h2>
<p>Paulista de Ribeirão Preto, Eduardo começou no <strong>Desportivo Brasil</strong>, o clube-empresa de Porto Feliz, e jogou as primeiras temporadas como profissional no futebol paulista, entre o Campeonato Paulista e a Série A. Ainda jovem, foi para Portugal, onde fez carreira no <strong>Estoril</strong>, campeão da segunda divisão portuguesa em 2012, segundo o Transfermarkt, e chegou ao <strong>Porto</strong>, pelo qual disputou a Liga Europa na temporada 2013/14. Depois passou pelo <strong>Nice</strong>, da França, onde fez 10 gols em 30 jogos da Ligue 1 em 2014/15.</p>
<p>Foi na Arábia Saudita que virou ídolo. No <strong>Al-Hilal</strong>, entre 2015 e 2020, foi capitão e tornou-se o <strong>maior artilheiro estrangeiro da história do clube</strong>, como informou o Lance! em setembro de 2019 e como o Novorizontino repetiu no anúncio. Pela soma do portal com os números do Transfermarkt, foram 78 gols em cerca de 150 jogos pelo clube saudita. Ganhou a <strong>Liga dos Campeões da Ásia de 2019</strong>, três campeonatos sauditas e disputou o Mundial de Clubes. O clube fala em 11 títulos no Al-Hilal; o Transfermarkt lista nove. Depois, ainda jogou no Shabab Al-Ahli, dos Emirados, e no Al-Ahli, de Jedá.</p>
<p>De volta ao Brasil em 2022, viveu no <strong>Botafogo</strong> a fase mais vitoriosa da carreira no país: foi <strong>campeão da Libertadores e do Brasileirão em 2024</strong>, no ano histórico do clube carioca. Em 2025 defendeu o <strong>Cruzeiro</strong> e, em 2026, o <strong>Mirassol</strong>, onde terminou a temporada como artilheiro do time.</p>

<ol class="m-linha">
  <li><time>Base</time><div><b>Desportivo Brasil</b>Revelado no clube de Porto Feliz, segundo o FURIA Novorizontino.</div></li>
  <li><time>2010–14</time><div><b>Estoril e Porto</b>Título da segunda divisão portuguesa com o Estoril (2012) e Liga Europa pelo Porto, segundo o Transfermarkt.</div></li>
  <li><time>2014/15</time><div><b>Nice</b>10 gols em 30 jogos da Ligue 1, na França.</div></li>
  <li><time>2015–20</time><div><b>Al-Hilal</b>Capitão, maior artilheiro estrangeiro da história do clube e campeão da Champions da Ásia em 2019.</div></li>
  <li><time>2020–22</time><div><b>Emirados e Jedá</b>Shabab Al-Ahli e Al-Ahli, antes da volta ao Brasil.</div></li>
  <li><time>2024</time><div><b>Botafogo campeão</b>Libertadores e Brasileirão no mesmo ano.</div></li>
  <li><time>2026</time><div><b>Artilheiro do Mirassol</b>11 gols em 44 jogos na temporada da estreia do Leão na Libertadores.</div></li>
  <li><time>22.12</time><div><b>FURIA Novorizontino</b>Anúncio oficial do Tigre.</div></li>
</ol>

<h2>Os números da carreira</h2>
<p>Pelos dados do Transfermarkt, Eduardo soma <strong>621 partidas como profissional</strong>, com <strong>162 gols</strong> e 55 assistências, em 41.450 minutos jogados. Dá um gol a cada 256 minutos, uma marca muito alta para um meia. Onze desses gols foram de pênalti, o que sugere um jogador que também costuma ser escolhido para bater.</p>

<div class="m-hud">
  <div class="m-hud-top"><span>Al-Hilal</span><span><b>78</b> gols · cerca de 150 jogos</span></div>
  <div class="m-barra"><i style="width: 100%"></i></div>
  <div class="m-hud-top"><span>Botafogo</span><span><b>23</b> gols · 98 jogos</span></div>
  <div class="m-barra"><i style="width: 29%"></i></div>
  <div class="m-hud-top"><span>Shabab Al-Ahli</span><span><b>15</b> gols · 54 jogos</span></div>
  <div class="m-barra"><i style="width: 19%"></i></div>
  <div class="m-hud-top"><span>Estoril e Porto</span><span><b>14</b> gols · 123 jogos</span></div>
  <div class="m-barra"><i style="width: 18%"></i></div>
  <div class="m-hud-top"><span>Mirassol</span><span><b>11</b> gols · 44 jogos</span></div>
  <div class="m-barra"><i style="width: 14%"></i></div>
  <div class="m-hud-top"><span>Nice</span><span><b>10</b> gols · 30 jogos</span></div>
  <div class="m-barra"><i style="width: 13%"></i></div>
  <div class="m-hud-top"><span>Cruzeiro e Al-Ahli Jeddah</span><span><b>5</b> gols cada · 51 e 13 jogos</span></div>
  <div class="m-barra"><i style="width: 6%"></i></div>
  <div class="m-hud-leg"><span>Gráfico: gols por clube na carreira</span><span>Fonte: Transfermarkt (22/12), soma do portal por temporada</span></div>
</div>

<p class="m-credito">Os totais por clube são uma soma feita pelo portal a partir das temporadas listadas no Transfermarkt. Em 2020, a temporada saudita e a asiática se misturaram por causa da pandemia, por isso o número de jogos do Al-Hilal aparece arredondado.</p>

<h3>Onde ele jogou</h3>
<table class="m-tabela">
  <thead><tr><th>Competição</th><th>Jogos</th><th>Gols</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td><b>Série A do Brasileirão</b></td><td>148</td><td>21</td></tr>
    <tr><td><b>Campeonato Saudita</b></td><td>108</td><td>59</td></tr>
    <tr><td><b>Liga dos Campeões da Ásia</b></td><td>39</td><td>13</td></tr>
    <tr><td><b>Campeonato Paulista</b></td><td>36</td><td>1</td></tr>
    <tr><td><b>Copa do Brasil</b></td><td>16</td><td>7</td></tr>
    <tr><td><b>Sul-Americana</b></td><td>16</td><td>3</td></tr>
    <tr><td><b>Libertadores</b></td><td>13</td><td>4</td></tr>
  </tbody>
</table>
<p class="m-credito">Fonte: Transfermarkt. A linha do Paulista soma a fase de grupos e a fase final.</p>

<p>Para o Tigre, a linha que mais pesa é a primeira: <strong>148 jogos de Série A</strong>. Some a isso 13 jogos e quatro gols de Libertadores, com um título, e 39 partidas de Liga dos Campeões da Ásia, também com um título. Num elenco que vai disputar a elite pela primeira vez, poucos jogadores chegam com esse currículo de jogos grandes.</p>

<h2>A temporada de 2026 no Mirassol</h2>
<p>O ano no Mirassol foi o que mais chamou a atenção do Tigre. Pelos números do Transfermarkt, que batem com os 44 jogos e 11 gols do anúncio oficial, a temporada ficou assim:</p>
<table class="m-tabela">
  <thead><tr><th>Competição</th><th>Jogos</th><th>Gols</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td><b>Brasileirão Série A</b></td><td>30</td><td>8</td></tr>
    <tr><td><b>Libertadores</b></td><td>6</td><td>2</td></tr>
    <tr><td><b>Campeonato Paulista</b></td><td>5</td><td>1</td></tr>
    <tr><td><b>Copa do Brasil</b></td><td>3</td><td>0</td></tr>
    <tr><td><b>Total</b></td><td><b>44</b></td><td><b>11</b></td></tr>
  </tbody>
</table>
<p class="m-credito">Fonte: Transfermarkt (22/12) e FURIA Novorizontino (total da temporada).</p>
<p>Os oito gols no Brasileirão são o dado mais forte. Num Mirassol que, depois do 4º lugar histórico em 2025, viveu um ano bem mais difícil no Brasileirão, Eduardo terminou a temporada como o artilheiro do time, como informaram o ge e o próprio Novorizontino. Os números do Transfermarkt também mostram como ele foi usado: dos 44 jogos, entrou no decorrer de 15 e saiu antes do fim em 25. Foram 2.421 minutos no ano, cerca de 55 por partida. É o retrato de um jogador experiente que o técnico dosou ao longo da temporada, e que respondeu com gols. A média, de um gol a cada 220 minutos, é de atacante.</p>

<h2>Meia que pisa na área</h2>
<p>O perfil de Eduardo é o de um meia que chega à área. Em entrevista ao Lance!, em 2019, ainda no Al-Hilal, ele resumiu o próprio jogo assim: <em>"Minha característica sempre foi chegar bem na área pra finalizar. Mesmo jogando de volante sempre procuro chegar até o gol"</em>. A frase ajuda a entender a versatilidade: no futebol saudita ele chegou a ser escalado mais recuado, como volante, sem perder o faro de gol.</p>
<p>Esse é exatamente o tipo de peça que costuma faltar a um time que sobe de divisão: alguém que, num jogo travado, aparece de surpresa na área e resolve.</p>

<h2>Como fica o meio-campo do Tigre</h2>
<p>Eduardo chega a um setor que já tinha peças importantes do time campeão da Série B. Pelo que está confirmado e apurado até aqui, o meio do FURIA Novorizontino para 2027 fica assim:</p>
<table class="m-tabela">
  <thead><tr><th>Jogador</th><th>Função</th><th>Situação para 2027</th></tr></thead>
  <tbody>
    <tr><td><b>Léo Naldi</b></td><td>Volante</td><td>Comprado do Vitória; renovou até 2029 (oficial)</td></tr>
    <tr><td><b>Neto Moura</b></td><td>Volante</td><td>Reforço oficial, ex-Mirassol (21/12)</td></tr>
    <tr><td><b>Juninho</b></td><td>Volante</td><td>Autor do gol do título da Série B; contrato até 2028</td></tr>
    <tr><td><b>Luís Oyama</b></td><td>Volante</td><td>Renovado para 2027</td></tr>
    <tr><td><b>Matheus Bianqui</b></td><td>Meia</td><td>Permanência encaminhada até 2029, segundo o ge (21/12); sem anúncio oficial</td></tr>
    <tr><td><b>Diego Galo</b></td><td>Meia</td><td>Contrato até 2028</td></tr>
    <tr><td><b>Tavinho</b></td><td>Meia-atacante</td><td>Contrato até 2028</td></tr>
    <tr class="m-destaque"><td><b>Eduardo</b></td><td>Meia</td><td>Reforço oficial, ex-Mirassol (22/12)</td></tr>
  </tbody>
</table>
<p>Com Neto Moura e Eduardo, o Tigre traz do Mirassol uma dupla que se conhece. Os dois dividiram o meio-campo do Leão na temporada passada: Neto Moura como o volante que protege e distribui, Eduardo como o homem que chega à frente para finalizar. É uma parceria já testada na Série A e na Libertadores, que o técnico Enderson Moreira pode aproveitar desde o primeiro treino.</p>
<p>A concorrência mais direta de Eduardo deve ser com <strong>Matheus Bianqui</strong>, que viveu em 2026 a temporada mais artilheira da carreira, com nove gols em 43 jogos, segundo o ge, e com Diego Galo e Tavinho na criação. Por idade e por perfil, o mais provável é que Eduardo não jogue todas as partidas do ano. A tendência é que seja usado nos jogos grandes e como a opção de experiência para virar ou segurar resultados, como aconteceu no Mirassol.</p>

<h2>Projeção: o que ele acrescenta</h2>
<p>A partir daqui, é análise do portal. A primeira coisa que Eduardo acrescenta é <strong>gol vindo do meio</strong>. Em 2026, o Novorizontino subiu com um time forte coletivamente, e a Série A vai exigir mais poder de decisão. Um meia que fez oito gols na elite no ano passado é uma resposta direta a essa necessidade.</p>
<p>A segunda é <strong>casca de campeão</strong>. Eduardo ganhou a Libertadores e o Brasileirão em 2024 e a Champions da Ásia em 2019. Num vestiário que vai viver a primeira Série A da história do clube, isso pesa nas semanas difíceis, na pressão dos estádios grandes e nas sequências sem vitória que todo time que sobe enfrenta.</p>
<p>A terceira é <strong>conhecimento do caminho</strong>. Eduardo e Neto Moura viveram por dentro o Mirassol que subiu do interior para a elite, se segurou e chegou à Libertadores. É exatamente o roteiro que o FURIA Novorizontino quer seguir. E os dois vão reencontrar o ex-clube cedo: Tigre e Mirassol se enfrentam na 9ª rodada da Série A, no Jorjão, e na 28ª, em Mirassol, segundo a tabela da CBF.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O que joga a favor</h3>
    <p><b>Gols:</b> 11 em 2026, oito deles no Brasileirão. <b>Títulos:</b> Libertadores e Brasileirão 2024, Champions da Ásia 2019. <b>Elite:</b> 148 jogos de Série A. <b>Custo:</b> chega sem taxa de transferência. <b>Entrosamento:</b> já jogou com Neto Moura.</p>
  </div>
  <div class="m-painel">
    <h3>O que pesa contra</h3>
    <p><b>Idade:</b> faz 38 anos em outubro de 2027. <b>Minutagem:</b> média de 55 minutos por jogo em 2026; não deve aguentar a temporada inteira como titular. <b>Disciplina:</b> uma expulsão no Brasileirão de 2026, segundo o Transfermarkt.</p>
  </div>
</div>

<h2>O sétimo reforço da janela</h2>
<p>Pela contagem do portal, Eduardo é o <strong>sétimo reforço vindo de fora anunciado pelo FURIA Novorizontino</strong> para 2027. Antes dele, o clube oficializou o zagueiro Jefferson Maciel, ex-Avaí, o atacante Carlos Eduardo, ex-Mirassol, o zagueiro Lucas Ribeiro, ex-Goiás, o lateral-esquerdo Marcelo Hermes, ex-Criciúma, o centroavante Pedro Perotti, ex-Sport, e o volante Neto Moura, ex-Mirassol. O zagueiro Kauan Alemão voltou de empréstimo ao Athletico-PR.</p>
<p>O executivo de futebol Edgard Montemor falou em 11 a 12 contratações para a temporada, no site oficial do clube, em 18 de dezembro. Em entrevista exclusiva ao portal, ele avisou que o clube deve buscar <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">dois centroavantes</a>. Ou seja, ainda faltam alguns nomes. Entre as negociações em andamento, a de maior repercussão é a do atacante Gui Negão, do Corinthians, cujo empréstimo foi tratado pela imprensa nos últimos dias, mas ainda não foi anunciado pelo Tigre.</p>

<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, é uma contratação de impacto técnico e simbólico. Técnico, porque o Tigre traz o artilheiro de um time de Série A sem pagar transferência, num momento em que o orçamento do clube, como o próprio Montemor reconhece, é menor que o da maioria dos rivais da elite. Simbólico, porque é a terceira peça que sai do Mirassol para Novo Horizonte em poucos dias, o que mostra que o projeto FURIA Novorizontino passou a atrair jogadores estabelecidos no interior paulista.</p>
<p>O ponto de atenção é a idade, e não dá para esconder isso. Aos 37 anos, Eduardo não chega para ser titular em todas as rodadas de um calendário com Paulistão e Série A. O segredo vai estar na gestão: usar o jogador nos momentos certos, como o Mirassol fez em 2026, quando ele foi decisivo jogando pouco mais de meio jogo por partida. Se o Tigre repetir essa receita, terá um meia que resolve jogos e que ensina pelo exemplo um grupo que nunca disputou a primeira divisão.</p>
<p>Para o torcedor, o recado do clube no anúncio resume bem o momento. É um presente de Natal: um campeão da América vestindo amarelo e preto na estreia do Tigre na elite.</p>

<h2>O que vem agora</h2>
<p>Eduardo se junta ao grupo que faz a pré-temporada em Novo Horizonte desde 16 de dezembro. A estreia oficial do Tigre em 2027 é no dia 10 de janeiro, contra o Corinthians, na Neo Química Arena, pela primeira rodada do Paulistão. O portal acompanha a montagem do elenco no <a href="/mercado">Placar do Mercado</a> e na página do <a href="/elenco">elenco 2027</a>. Quando o clube divulgar a duração do contrato ou o número da camisa, o portal publica uma nova matéria.</p>

<p class="m-credito">Fontes: FURIA Novorizontino (anúncio oficial, ficha técnica e card de boas-vindas, 22/12; site oficial, 18/12), ge (18/12, sobre o acerto encaminhado; 21/12, sobre as saídas do Mirassol e sobre Matheus Bianqui), Lance! (27/09/2019, sobre o Al-Hilal), Transfermarkt (números da carreira, temporada de 2026, títulos e altura) e tabela da CBF. Somas por clube e por competição: cálculo do portal a partir do Transfermarkt. Foto do jogador e card: FURIA Novorizontino/Divulgação.</p>
`;

const NETO_MOURA_OFICIAL = `
<p class="m-credito">Elenco · anúncio oficial do FURIA Novorizontino no Instagram (21/12) · números do ge e do Transfermarkt · Foto do jogador: card oficial/FURIA Novorizontino</p>

<p>Agora é oficial. O FURIA Novorizontino anunciou na noite desta segunda-feira (21) a contratação do volante <strong>Neto Moura</strong>, de 30 anos, para a temporada de 2027. O anúncio saiu às 21h no Instagram oficial do clube, com o card "Bem-vindo à FURIA Novorizontino" e a legenda: <em>"O volante @_netomouraa chega para reforçar o elenco em 2027. Bem-vindo, guerreiro!"</em>. Meia hora depois, o clube publicou também um vídeo de boas-vindas ao jogador.</p>

<p>O reforço chega do maior rival regional. Neto Moura é o jogador que mais vezes vestiu a camisa do <strong>Mirassol</strong> na história, com 200 partidas, segundo o ge. O contrato com o Leão terminava em dezembro, e as partes não chegaram a um acordo salarial para renovar. Na sexta-feira (18), o jornalista Lucas Rossafa e o ge informaram que o acerto com o Tigre estava encaminhado, como o portal contou <a href="/noticias/eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados">na matéria sobre a dupla do Mirassol</a>. Três dias depois, veio a confirmação.</p>

<div class="m-stats">
  <div><b>30</b><span>anos</span></div>
  <div><b>200</b><span>jogos pelo Mirassol</span></div>
  <div><b>126</b><span>jogos de Série A</span></div>
  <div><b>412</b><span>jogos na carreira</span></div>
</div>

<div class="m-painel">
  <h3>Situação em 21/12</h3>
  <p><b>Oficial.</b> Anunciado pelo FURIA Novorizontino no Instagram, às 21h. <b>Duração do contrato:</b> não divulgada pelo clube até a publicação desta matéria. <b>Valores:</b> não divulgados. Como o vínculo com o Mirassol termina em dezembro, ele chega sem custo de transferência.</p>
</div>

<h2>O que diz o card oficial</h2>
<p>O card publicado pelo clube traz a ficha do jogador: nome de registro <strong>Antônio Francisco Moura Neto</strong>, volante, nascido em <strong>6 de agosto de 1996</strong>, em <strong>Atalaia, Alagoas</strong>, com <strong>1,78 m</strong>. A arte, em amarelo e preto, mostra o reforço já com a camisa 2027 do clube, com a Trident no peito, a Physicus como fornecedora e a Canção nos ombros, e com o escudo do Novorizontino ao lado da pantera da FURIA.</p>

<figure class="m-foto">
  <img src="/img/materias/neto-moura-card-oficial-furia-novorizontino.webp" alt="Card oficial do FURIA Novorizontino anunciando o volante Neto Moura" loading="lazy">
  <figcaption>Card de anúncio publicado no Instagram oficial do clube em 21/12. Arte: FURIA Novorizontino/Divulgação</figcaption>
</figure>

<p>Um detalhe para quem gosta de números: o Transfermarkt registra 1,76 m de altura. O portal segue o dado do clube, que é o empregador do atleta e quem divulgou a ficha oficial.</p>

<h2>Quem é Neto Moura</h2>
<p>Alagoano de Atalaia, Neto Moura foi <strong>revelado pelo Sport</strong>, onde fez 93 jogos, segundo o Transfermarkt. Passou ainda por América-MG, Vila Nova, Ponte Preta, Remo e Cruzeiro antes de virar ídolo no interior paulista. Chegou ao Mirassol em 2019, segundo o ge, e, em diferentes passagens pelo clube, viveu a maior subida de um time do interior nos últimos anos.</p>
<p>Esteve no <strong>título da Série D de 2020</strong>, nas campanhas que levaram o Mirassol até a elite nacional pela primeira vez, no <strong>4º lugar do Brasileirão de 2025</strong> e na <strong>estreia do clube na Libertadores</strong>, em 2026. Nesta temporada, disputou 42 jogos, 34 como titular, com uma assistência, segundo o ge. Seu último gol pelo Leão foi de cabeça, contra o São Paulo.</p>

<ol class="m-linha">
  <li><time>Base</time><div><b>Sport</b>Revelado no clube pernambucano, onde fez 93 partidas e 4 gols, pelos números do Transfermarkt.</div></li>
  <li><time>Rodagem</time><div><b>América-MG, Vila Nova, Ponte, Remo e Cruzeiro</b>Passagens por clubes de Série A, B e C, que somam 132 jogos no Transfermarkt.</div></li>
  <li><time>2019</time><div><b>Chega ao Mirassol</b>Desembarca no interior paulista, segundo o ge, e começa a história no clube.</div></li>
  <li><time>2020</time><div><b>Campeão da Série D</b>Primeiro título nacional da trajetória do Mirassol rumo à elite.</div></li>
  <li><time>2025</time><div><b>4º lugar na Série A</b>Melhor campanha da história do Leão no Brasileirão.</div></li>
  <li><time>2026</time><div><b>Libertadores e recorde</b>Estreia continental e marca de 200 jogos, a maior da história do clube, segundo o ge.</div></li>
  <li><time>21.12</time><div><b>FURIA Novorizontino</b>Anúncio oficial do Tigre, no Instagram.</div></li>
</ol>

<h2>Os números da carreira</h2>
<p>Pelos dados do Transfermarkt, Neto Moura soma <strong>412 partidas como profissional</strong>, com 15 gols e 8 assistências, em 26.516 minutos jogados. É uma média de cerca de 64 minutos por jogo, o que mostra um jogador que começa a maioria das partidas e costuma ficar em campo boa parte delas.</p>

<div class="m-hud">
  <div class="m-hud-top"><span>Mirassol</span><span><b>187</b> jogos · 5 gols · 3 assist.</span></div>
  <div class="m-barra"><i style="width: 100%"></i></div>
  <div class="m-hud-top"><span>Sport</span><span><b>93</b> jogos · 4 gols · 2 assist.</span></div>
  <div class="m-barra"><i style="width: 50%"></i></div>
  <div class="m-hud-top"><span>Cruzeiro</span><span><b>52</b> jogos · 3 assist.</span></div>
  <div class="m-barra"><i style="width: 28%"></i></div>
  <div class="m-hud-top"><span>Vila Nova</span><span><b>30</b> jogos · 3 gols</span></div>
  <div class="m-barra"><i style="width: 16%"></i></div>
  <div class="m-hud-top"><span>Ponte Preta</span><span><b>30</b> jogos · 1 gol</span></div>
  <div class="m-barra"><i style="width: 16%"></i></div>
  <div class="m-hud-top"><span>América-MG e Remo</span><span><b>10</b> jogos cada · 1 gol cada</span></div>
  <div class="m-barra"><i style="width: 5%"></i></div>
  <div class="m-hud-leg"><span>Gráfico: jogos por clube na carreira</span><span>Fonte: Transfermarkt (21/12)</span></div>
</div>

<p>Um esclarecimento importante: o Transfermarkt conta 187 jogos de Neto Moura pelo Mirassol, e o ge, com base no clube, fala em 200. A diferença tem explicação provável na própria lista do site, que não traz a Copa Paulista entre as competições disputadas por ele, justamente o torneio em que estreou pelo Mirassol. Para o recorde, o portal usa o número de 200, informado pelo ge.</p>

<h3>Onde ele jogou</h3>
<table class="m-tabela">
  <thead><tr><th>Competição</th><th>Jogos</th><th>Gols</th></tr></thead>
  <tbody>
    <tr><td><b>Série B</b></td><td>130</td><td>6</td></tr>
    <tr class="m-destaque"><td><b>Série A</b></td><td>126</td><td>2</td></tr>
    <tr><td><b>Campeonato Paulista</b></td><td>52</td><td>2</td></tr>
    <tr><td><b>Copa do Brasil</b></td><td>26</td><td>2</td></tr>
    <tr><td><b>Libertadores e Sul-Americana</b></td><td>7</td><td>0</td></tr>
  </tbody>
</table>
<p class="m-credito">Fonte: Transfermarkt. A linha do Paulista soma a fase de grupos e a fase final (50 + 2 jogos).</p>

<p>O número que mais importa para o Tigre está na segunda linha: <strong>126 jogos de Série A</strong>. Num elenco que vai disputar a elite pela primeira vez, ter um volante que já passou mais de uma centena de vezes pelo Brasileirão da primeira divisão é um ativo raro. Some a isso os <strong>seis jogos de Libertadores</strong> e as 26 partidas de Copa do Brasil, e o perfil fica claro: é um jogador acostumado a jogos grandes.</p>

<h2>Volante, mas não só</h2>
<p>O registro de posições do Transfermarkt ajuda a entender o tipo de jogador que chega. Das partidas em que a função foi anotada, <strong>143 foram como volante</strong> e <strong>110 como meia central</strong>, além de 14 como meia ofensivo. Ou seja: Neto Moura não é só o cão de guarda à frente da zaga. Ele também joga como segundo homem do meio, o que chega mais à frente, e já foi usado mais adiantado.</p>
<p>Essa versatilidade pesa na hora de montar o time. Enderson Moreira costuma trabalhar com dois volantes, e um jogador que pode fazer as duas funções dá ao técnico a chance de mudar o desenho do meio sem precisar mexer em peças.</p>
<p>Há também o outro lado da moeda, que o torcedor precisa conhecer. Pelo Transfermarkt, ele recebeu <strong>95 cartões amarelos</strong> na carreira, além de uma expulsão direta e uma por dois amarelos. É a marca de um volante que disputa muito, mas que também exige cuidado com suspensões, como aconteceu em setembro, quando ficou fora de um jogo do Mirassol contra o Flamengo por suspensão, segundo o ge.</p>

<h2>Como fica o meio-campo do Tigre</h2>
<p>Neto Moura chega a um setor que já tinha base sólida do time campeão da Série B. Pelo que está confirmado e apurado até aqui, as opções para a função são estas:</p>
<table class="m-tabela">
  <thead><tr><th>Volante</th><th>Situação para 2027</th></tr></thead>
  <tbody>
    <tr><td><b>Léo Naldi</b></td><td>Comprado do Vitória; renovou até 2029 (oficial)</td></tr>
    <tr><td><b>Juninho</b></td><td>Autor do gol do título da Série B; contrato até 2028</td></tr>
    <tr><td><b>Luís Oyama</b></td><td>Remanescente do acesso; renovado para 2027</td></tr>
    <tr><td><b>Matheus Bianqui</b></td><td>Permanência encaminhada até 2029, segundo o ge (21/12); sem anúncio oficial</td></tr>
    <tr class="m-destaque"><td><b>Neto Moura</b></td><td>Reforço oficial, ex-Mirassol</td></tr>
  </tbody>
</table>
<p>É um setor concorrido. Bianqui, que viveu em 2026 a temporada mais artilheira da carreira, com nove gols em 43 jogos, segundo o ge, tende a jogar como o homem que chega à área. Naldi é o volante de saída de bola que o clube decidiu comprar. Juninho e Oyama conhecem o grupo e foram peças do acesso.</p>

<h2>Projeção: o que ele acrescenta</h2>
<p>A partir daqui, é análise do portal. A primeira coisa que Neto Moura acrescenta é <strong>experiência de elite</strong>. Dos volantes do elenco, ele chega como o mais rodado em Série A, com 126 jogos, e como um dos poucos com jogos de Libertadores. No primeiro ano do Tigre na primeira divisão, isso vale muito nos jogos fora de casa, contra clubes grandes, quando o time precisa segurar resultado.</p>
<p>A segunda é <strong>regularidade</strong>. Em 2026, mesmo num Mirassol que disputou quatro competições, ele foi titular em 34 dos 42 jogos que fez. É o tipo de jogador que treinadores escalam quando precisam de alguém que não erre o simples.</p>
<p>A terceira é <strong>conhecimento do adversário direto</strong>. O Novorizontino tem o Mirassol como rival regional, e os dois clubes se enfrentam na 9ª rodada da Série A, no Jorjão, e na 28ª, em Mirassol, segundo a tabela da CBF que o portal publicou. Neto Moura conhece por dentro o vizinho, o calor da região e o calendário apertado do interior paulista.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O que joga a favor</h3>
    <p><b>Série A:</b> 126 jogos na elite e seis de Libertadores. <b>Versatilidade:</b> joga como primeiro ou segundo volante. <b>Custo:</b> chega sem taxa de transferência. <b>Adaptação:</b> vem da mesma região e conhece o Paulistão.</p>
  </div>
  <div class="m-painel">
    <h3>O que pesa contra</h3>
    <p><b>Concorrência:</b> o setor tem Naldi, Juninho, Oyama e Bianqui. <b>Cartões:</b> 95 amarelos na carreira pedem atenção. <b>Gols:</b> são 15 em 412 jogos; não é o volante que decide na frente.</p>
  </div>
</div>

<h2>O sexto reforço da janela</h2>
<p>Pela contagem do portal, Neto Moura é o <strong>sexto reforço vindo de fora anunciado pelo FURIA Novorizontino</strong> para 2027. Antes dele, o clube oficializou o zagueiro Jefferson Maciel, ex-Avaí, o atacante Carlos Eduardo, também ex-Mirassol, o zagueiro Lucas Ribeiro, ex-Goiás, o lateral-esquerdo Marcelo Hermes, ex-Criciúma, e o centroavante Pedro Perotti, ex-Sport. O zagueiro Kauan Alemão voltou de empréstimo ao Athletico-PR.</p>
<p>O executivo de futebol Edgard Montemor já tinha falado em 11 a 12 contratações para a temporada, no site oficial do clube, em 18 de dezembro. Em entrevista exclusiva ao portal, ele avisou que o clube deve buscar <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">dois centroavantes</a>. Ou seja, ainda há metade do caminho pela frente.</p>
<p>E o mercado com o Mirassol pode não parar aqui. O meia <strong>Eduardo</strong>, artilheiro do Leão em 2026, também teve o acerto com o Tigre informado pelo ge na sexta-feira (18), mas, até a publicação desta matéria, ainda não tinha sido anunciado pelo clube. Se for confirmado, serão três jogadores do Mirassol de 2026 no elenco do Novorizontino de 2027.</p>

<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, é uma contratação de baixo risco e de impacto imediato. O Tigre traz, sem pagar transferência, um jogador no auge da idade para a função, com mais de cem jogos de Série A e com a vivência de um clube que fez exatamente o caminho que o Novorizontino quer fazer agora: subir, se manter e crescer na elite. Não é um nome para encher os olhos do torcedor na hora do anúncio. É um nome que costuma aparecer na súmula toda semana.</p>
<p>Há também um recado simbólico. Tirar do rival o seu recordista de jogos mostra que o projeto FURIA Novorizontino virou atraente para jogadores que já estavam estabelecidos no interior. O Mirassol tentou renovar e não conseguiu chegar a um acordo salarial, segundo o ge. O Tigre conseguiu. Num ano em que o próprio Montemor reconhece que o orçamento do clube é menor que o da maioria dos rivais da Série A, essa é uma vitória de mercado que merece registro.</p>
<p>O desafio agora é de campo. Com cinco nomes para duas vagas, a briga por posição no meio vai ser uma das mais interessantes da pré-temporada. Para o torcedor, isso é boa notícia: concorrência costuma subir o nível de todo mundo.</p>

<h2>O que vem agora</h2>
<p>Neto Moura se junta ao grupo que faz a pré-temporada em Novo Horizonte desde 16 de dezembro. A estreia oficial do Tigre em 2027 é no dia 10 de janeiro, contra o Corinthians, na Neo Química Arena, pela primeira rodada do Paulistão. O portal acompanha a montagem do elenco no <a href="/mercado">Placar do Mercado</a> e na página do <a href="/elenco">elenco 2027</a>. Quando o clube divulgar a duração do contrato, ou quando houver qualquer novidade sobre Eduardo, o portal publica uma nova matéria.</p>

<p class="m-credito">Fontes: FURIA Novorizontino (Instagram oficial, card de anúncio e vídeo de boas-vindas, 21/12, e site oficial, 18/12), ge (18/12, Arcílio Neto e Gabriel Castro; 21/12, sobre Matheus Bianqui; setembro de 2026, sobre a suspensão contra o Flamengo), Lucas Rossafa (18/12), Transfermarkt (números da carreira, posições e altura) e tabela da CBF. Foto do jogador e card: FURIA Novorizontino/Divulgação. Artes: Portal O Novorizontino.</p>
`;

const PATRICK_ACERTO_PRESIDENTE = `
<p class="m-credito">Mercado · informações da entrevista do presidente Genilson Rocha Santos à rádio Energia 97, reproduzida pelo Blog do São Paulo, e do ge · Foto do jogador: Divulgação/FURIA Novorizontino</p>

<p>O zagueiro <strong>Patrick</strong> vai deixar o <strong>FURIA Novorizontino</strong> para jogar no <strong>São Paulo</strong>. Quem disse foi o próprio presidente do Tigre, <strong>Genilson Rocha Santos</strong>, em entrevista à rádio Energia 97 na segunda-feira (22). Segundo ele, o acordo com o São Paulo e com a Portuguesa, que tem parte dos direitos do jogador, já está fechado, e só falta trocar a documentação: <em>"A situação está acertada e definida, apenas dependendo ali de trocar papéis"</em>. E completou que o negócio <em>"não tem mais volta"</em>.</p>

<div class="m-stats">
  <div><b>27</b><span>anos</span></div>
  <div><b>116</b><span>jogos pelo Tigre</span></div>
  <div><b>€1 mi</b><span>valor, segundo o ge</span></div>
  <div><b>30%</b><span>dos direitos com a Portuguesa</span></div>
</div>

<div class="m-painel">
  <h3>Situação em 23/12</h3>
  <p><b>Confirmado pela diretoria.</b> O presidente do FURIA Novorizontino confirmou o acerto em entrevista de rádio. Ainda não há anúncio oficial no site ou nas redes do Tigre nem do São Paulo, e o contrato ainda não foi assinado. Até lá, Patrick segue jogador do FURIA Novorizontino.</p>
</div>

<h2>O que o presidente disse</h2>
<p>A fala de Genilson Rocha Santos foi a primeira manifestação pública da diretoria do Tigre sobre a venda. Segundo o relato do Blog do São Paulo, que reproduziu a entrevista à Energia 97, o presidente contou que a negociação com o São Paulo já estava bem encaminhada, mas ainda faltava resolver a parte da Portuguesa. Esse ponto, de acordo com ele, foi acertado numa conversa direta com o presidente do clube do Canindé, no fim da tarde de domingo (21).</p>
<p>Na manhã seguinte, ainda segundo o relato, os departamentos jurídicos dos clubes já trabalhavam nas últimas minutas do contrato. Nas palavras do presidente, a situação está <em>"acertada e definida"</em> e depende apenas de <em>"trocar papéis"</em>. Ao classificar o desfecho, ele foi direto: <em>"não tem mais volta"</em>.</p>
<p>Na prática, a negociação saiu da fase de conversa e entrou na fase burocrática. Faltam a assinatura dos contratos entre os clubes, o contrato de trabalho de Patrick com o São Paulo, os exames médicos e o anúncio oficial.</p>

<h2>Como a negociação chegou até aqui</h2>
<ol class="m-linha">
  <li><time>18.12</time><div><b>A proposta</b>O São Paulo entra na disputa pelo zagueiro, aprovado pelo novo técnico, Rafael Guanaes. O portal noticiou a proposta no mesmo dia.</div></li>
  <li><time>20.12</time><div><b>Os valores</b>A ESPN fala em cerca de 1,2 milhão de euros, pagos em duas parcelas, e em contrato de três anos com o São Paulo.</div></li>
  <li><time>21.12</time><div><b>A reunião</b>Pela manhã, o Tigre ainda resiste ao parcelamento. À tarde, segundo o ge, os clubes chegam a um acordo em reunião, e o pagamento fica dividido em março e junho de 2027.</div></li>
  <li><time>21.12</time><div><b>A Portuguesa</b>No fim da tarde, segundo o presidente do Tigre, ele acerta com o presidente da Portuguesa como a Lusa vai receber a sua parte.</div></li>
  <li><time>22.12</time><div><b>"Não tem mais volta"</b>Genilson Rocha Santos confirma o acerto na rádio Energia 97. Os advogados fecham as minutas.</div></li>
  <li><time>23.12</time><div><b>Primeiro reforço</b>O ge trata Patrick como o primeiro acerto do São Paulo para 2027, dentro de uma estratégia de buscar destaques da Série B.</div></li>
</ol>
<p>Os textos anteriores do portal sobre o caso continuam no ar como registro de cada etapa: <a href="/noticias/patrick-sao-paulo-encaminhado-valores-furia-novorizontino">os valores divulgados pela ESPN</a> e <a href="/noticias/patrick-reuniao-decisiva-sao-paulo-a-vista-ou-parcelado-furia-novorizontino">a reunião decisiva sobre o pagamento</a>.</p>

<h2>O formato do pagamento</h2>
<p>O ponto que travava o negócio era a forma de pagamento. O Tigre queria receber à vista, e o São Paulo propunha parcelar. Segundo o ge, o FURIA Novorizontino acabou aceitando o parcelamento em <strong>duas vezes, em março e em junho de 2027</strong>, por um valor de <strong>cerca de 1 milhão de euros, perto de R$ 6 milhões</strong>.</p>
<p>A Portuguesa, que revelou Patrick e tem <strong>30% dos direitos econômicos</strong>, precisava aceitar receber a sua parte só na segunda parcela, em junho. O ge informava, na tarde de segunda, que esse era o último detalhe. Pela fala do presidente do Tigre, esse ponto está resolvido. Os clubes não divulgaram os termos exatos do acordo com a Lusa.</p>
<table class="m-tabela">
  <thead><tr><th>Ponto</th><th>Como fica</th><th>Fonte</th></tr></thead>
  <tbody>
    <tr><td>Valor</td><td>Cerca de €1 milhão (R$ 6 milhões)</td><td>ge (21/12)</td></tr>
    <tr><td>Parcelas</td><td>Duas: março e junho de 2027</td><td>ge (21/12)</td></tr>
    <tr><td>Parte da Portuguesa</td><td>30%, a ser paga na parcela de junho</td><td>ge (21/12)</td></tr>
    <tr class="m-destaque"><td>Acordo com a Lusa</td><td>Definido entre os presidentes, termos não divulgados</td><td>Presidente do Tigre à Energia 97 (22/12)</td></tr>
    <tr><td>Contrato com o Tigre</td><td>Até 2029</td><td>ge</td></tr>
  </tbody>
</table>

<h2>Quanto fica com o Tigre</h2>
<p>Os clubes não detalharam a divisão do dinheiro, então a conta abaixo é uma <strong>simulação do portal</strong>. Ela parte do valor de R$ 6 milhões informado pelo ge, considera duas parcelas iguais e coloca a parte da Portuguesa na parcela de junho, como o ge descreveu:</p>
<div class="m-hud">
  <div class="m-hud-top"><span>Março de 2027 · Tigre</span><span><b>R$ 3,0 mi</b></span></div>
  <div class="m-barra"><i style="width: 71%"></i></div>
  <div class="m-hud-top"><span>Junho de 2027 · Tigre</span><span><b>R$ 1,2 mi</b></span></div>
  <div class="m-barra"><i style="width: 29%"></i></div>
  <div class="m-hud-top"><span>Junho de 2027 · Portuguesa</span><span><b>R$ 1,8 mi</b></span></div>
  <div class="m-barra"><i style="width: 43%"></i></div>
  <div class="m-hud-leg"><span>Simulação do portal: duas parcelas iguais de R$ 3 mi</span><span>Barra cheia = R$ 4,2 mi, total do Tigre</span></div>
</div>
<p>Se a simulação estiver perto do real, o FURIA Novorizontino fica com <strong>cerca de R$ 4,2 milhões</strong>, e a maior parte chega já em março, no meio do Paulistão e antes da estreia na Série A. Há uma informação que pode mexer nessa conta: segundo o jornalista Jorge Nicola, do R7, em relato reproduzido pelo Blog do São Paulo em 21/12, o empresário do jogador cogitava oferecer ao Tigre <strong>10% de uma venda futura</strong>. Nenhum dos clubes confirmou se essa cláusula entrou no acordo final.</p>

<h2>Por que o Tigre aceitou parcelar</h2>
<p>A resistência inicial tinha motivo. Segundo o ge, o São Paulo atrasou o pagamento pela compra do volante Djhordney neste ano, e o caso chegou à Agência Nacional de Regulação e Sustentabilidade do Futebol, a Anresf. A última parcela daquele negócio só foi paga em 14 de dezembro.</p>
<p>O presidente não explicou na entrevista o que fez o clube mudar de posição. Na análise do portal, três fatores ajudam a entender. Primeiro, a dívida antiga foi quitada uma semana antes da reunião, o que tira o principal argumento contra o parcelamento. Segundo, Patrick já tinha aceitado a proposta salarial do São Paulo, segundo Nicola. Segurar um atleta insatisfeito na primeira Série A da história costuma custar caro dentro do vestiário. Terceiro, receber em março e junho, e não ao longo de todo o ano, mantém o dinheiro dentro da primeira metade da temporada.</p>

<h2>O que o Tigre perde em campo</h2>
<p>Patrick chegou ao Novorizontino em 2024, revelado pela Portuguesa, e virou titular absoluto. Pelo levantamento do Lance!, são <strong>116 jogos pelo clube</strong>, com dois gols e três assistências. Em 2026, foram <strong>46 partidas</strong>, com um gol e duas assistências, na campanha do vice-campeonato paulista e do título da Série B.</p>
<ul>
  <li><strong>Canhoto:</strong> é o perfil que o São Paulo buscava, segundo o Blog do São Paulo, e um tipo de zagueiro raro no mercado.</li>
  <li><strong>Saída de bola:</strong> acertou 81% dos passes em 2026, pelos dados do Sofascore citados pelo Avante Meu Tricolor.</li>
  <li><strong>Defesa:</strong> venceu 211 duelos e 66% das disputas pelo alto na temporada, foi driblado apenas quatro vezes e não cometeu erro que terminasse em gol, pela mesma fonte.</li>
  <li><strong>Vitrine:</strong> recebeu propostas de Atlético-MG, Santos, Orlando City e FC Dallas na temporada, segundo o ge, e ficou para ser campeão da Série B.</li>
</ul>

<h2>Como fica a zaga do FURIA Novorizontino</h2>
<p>Sem Patrick, o elenco para 2027 conta hoje com estes zagueiros, pela lista do portal conferida em 22/12:</p>
<table class="m-tabela">
  <thead><tr><th>Zagueiro</th><th>Situação</th></tr></thead>
  <tbody>
    <tr><td><b>Eduardo Brock</b></td><td>Titular do time campeão, contrato até o fim de 2027</td></tr>
    <tr><td><b>Jefferson Maciel</b></td><td>Reforço oficial, 23 anos, ex-Avaí, contrato até 2028</td></tr>
    <tr><td><b>Lucas Ribeiro</b></td><td>Reforço oficial, 27 anos, ex-Goiás</td></tr>
    <tr><td><b>Kauan Alemão</b></td><td>19 anos, voltou do Athletico-PR campeão da Copa Paraná</td></tr>
    <tr><td><b>Gabriel Bahia</b></td><td>Contrato até o fim de 2026, situação a definir</td></tr>
  </tbody>
</table>
<p>O clube não informou se algum deles joga pela esquerda, como Patrick. Na leitura do portal, a reposição ideal seria um zagueiro canhoto, mas a diretoria não falou publicamente em nenhum nome para a vaga. O executivo Edgard Montemor disse ao clube, em 18/12, que o Tigre trabalha com 11 a 12 contratações para 2027. O andamento das chegadas fica no <a href="/mercado">Placar do Mercado</a>.</p>

<h2>Quem ganha com o negócio</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>O Tigre</h3>
    <p>Recebe perto de R$ 4 milhões, pela simulação do portal, por um jogador que chegou da Portuguesa, valorizou e saiu como titular de um título nacional. O dinheiro pode ajudar a pagar os reforços da Série A.</p>
  </div>
  <div class="m-painel">
    <h3>O São Paulo</h3>
    <p>Ganha um zagueiro canhoto, titular e acostumado a decisões, sem pagar à vista. Segundo o ge, a nova gestão quer contratações pontuais e foca em destaques da Série B.</p>
  </div>
</div>
<div class="m-painel">
  <h3>A Portuguesa e o jogador</h3>
  <p>A Lusa recebe a sua parte de um atleta que formou. Patrick, que já tinha recusado sair durante a Série B, vai ter a chance de jogar num clube grande e reencontrar o Tigre em campo já em 2027.</p>
</div>

<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, o Tigre fez um negócio razoável num cenário difícil. O clube queria à vista, não conseguiu, mas fechou com prazo curto, numa conta em que boa parte do dinheiro chega em março. Com a dívida do caso Djhordney quitada, o risco de calote ficou menor do que parecia na semana passada.</p>
<p>O ponto fraco é o valor. Perto de R$ 4 milhões líquidos, pela simulação, é pouco para o zagueiro titular de um time que acabou de subir, num mercado em que zagueiros canhotos costumam valer mais. Se a cláusula de 10% de venda futura tiver entrado, a conta melhora. Se não entrou, o clube abriu mão de ganhar de novo com um jogador de 27 anos que pode ser revendido.</p>
<p>No campo, a saída obriga a diretoria a acertar a reposição antes de 10 de janeiro. Defesa depende de entrosamento, e a dupla da estreia contra o Corinthians, em Itaquera, pode ser toda nova. Esse é o recado que a venda deixa: o projeto da Série A vai depender de acertar as contratações que ainda faltam.</p>

<h2>O reencontro já tem data</h2>
<p>O torcedor vai rever Patrick logo. O FURIA Novorizontino recebe o São Paulo no Jorjão em <strong>14 de fevereiro</strong>, na última rodada da primeira fase do <a href="/tabela">Paulistão</a>. Na Série A, os times se enfrentam na 10ª rodada, na capital, e na 29ª, em Novo Horizonte. No retrospecto, são 8 jogos, com 1 vitória do Tigre, 4 empates e 3 derrotas, pelos números do Transfermarkt e do ogol.</p>

<h2>O que vem agora</h2>
<p>Os próximos passos vão ser a assinatura dos documentos entre os três clubes, os exames médicos, o contrato de Patrick com o São Paulo e o anúncio oficial. O São Paulo se reapresenta em 2 de janeiro, segundo o ge, e, na leitura do portal, a ideia do clube da capital vai ser ter o zagueiro já no começo da pré-temporada. Quando o FURIA Novorizontino ou o São Paulo oficializar a transferência, o portal publica uma nova matéria.</p>

<p class="m-credito">Fontes: entrevista do presidente Genilson Rocha Santos à rádio Energia 97, reproduzida pelo Blog do São Paulo (22/12); ge (21/12 e 23/12); ESPN (20/12); Jorge Nicola (R7), via Blog do São Paulo (21/12); Lance!; Avante Meu Tricolor, com dados do Sofascore; site oficial do FURIA Novorizontino (18/12); Transfermarkt; ogol e tabela da CBF. Foto do jogador: Divulgação/FURIA Novorizontino. Fundo da capa: Juan Rodrigues/FURIA Novorizontino. Artes: Portal O Novorizontino.</p>
`;

const RETRO_2026_PARTE1_PAULISTAO = `
<p class="m-credito">Retrospectiva 2026 · Parte 1 de uma série · Dados da FPF, da Agência Brasil, da Orb Sports e do ge · Arte: Portal O Novorizontino</p>

<p>Antes do título da Série B e do acesso, houve um campeonato que mostrou ao Brasil o que o Tigre podia fazer. Entre janeiro e março de 2026, o <strong>Novorizontino</strong> terminou a primeira fase do <strong>Paulistão</strong> em primeiro lugar, goleou o Palmeiras por 4 a 0, eliminou Santos e Corinthians e chegou à primeira final estadual da sua história. Nesta primeira parte da retrospectiva, o portal volta àquela campanha jogo a jogo e mostra um dado que pesa para 2027: <strong>os quatro jogadores do Tigre escolhidos para a seleção do campeonato já não estão no clube</strong>.</p>

<div class="m-stats">
  <div><b>1º</b><span>na primeira fase</span></div>
  <div><b>16</b><span>gols em 8 jogos</span></div>
  <div><b>100%</b><span>em casa na 1ª fase</span></div>
  <div><b>4</b><span>na seleção do Paulistão</span></div>
</div>

<div class="m-painel">
  <h3>Como ler esta série</h3>
  <p>A <a href="/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes">retrospectiva mês a mês</a> conta o ano inteiro em poucos parágrafos. Esta série vai por partes, com mais detalhe: a parte 1 é o Paulistão. A campanha da Série B tem os seus números em <a href="/noticias/os-numeros-do-titulo-novorizontino-serie-b-2026">outra matéria do portal</a>.</p>
</div>

<h2>Um campeonato com fórmula nova</h2>
<p>O Paulistão de 2026 estreou um formato inédito. Os 16 clubes foram divididos em quatro potes, e cada um jogou oito partidas contra uma tabela própria de adversários, numa classificação geral. Os oito primeiros iam às quartas de final, e os dois últimos caíam para a A2. O Novorizontino estava no pote B, ao lado de Bragantino, Mirassol e São Bernardo, segundo a FPF.</p>
<p>O presidente Genilson Rocha Santos elogiou a fórmula em entrevista ao site da FPF, antes da final: <em>"Tivemos mais equilíbrio nos jogos, e a cada rodada havia surpresas"</em>. O equilíbrio aparece na tabela: o Tigre, o Palmeiras e o Bragantino terminaram empatados com 16 pontos, e o Novorizontino ficou em primeiro pelos critérios de desempate.</p>

<h2>A primeira fase, jogo a jogo</h2>
<table class="m-tabela">
  <thead><tr><th>Jogo</th><th>Placar</th><th>Onde</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td>Novorizontino x Palmeiras</td><td><b>4 x 0</b></td><td>Jorjão</td></tr>
    <tr><td>Novorizontino x Botafogo-SP</td><td><b>2 x 0</b></td><td>Jorjão</td></tr>
    <tr><td>Novorizontino x Guarani</td><td><b>2 x 0</b></td><td>Jorjão</td></tr>
    <tr><td>Novorizontino x São Bernardo</td><td><b>2 x 1</b></td><td>Jorjão</td></tr>
    <tr><td>Primavera x Novorizontino</td><td><b>3 x 4</b></td><td>fora</td></tr>
    <tr><td>Mirassol x Novorizontino</td><td>1 x 1</td><td>fora</td></tr>
    <tr><td>Santos x Novorizontino</td><td>2 x 1</td><td>fora</td></tr>
    <tr><td>Bragantino x Novorizontino</td><td>3 x 0</td><td>fora</td></tr>
  </tbody>
</table>
<p>A campanha teve <strong>cinco vitórias, um empate e duas derrotas</strong>, com <strong>16 gols marcados</strong>, o melhor ataque da fase, e 10 sofridos, segundo a tabela da FPF. Em casa, o aproveitamento foi de 100%: quatro jogos, quatro vitórias, oito gols marcados e só um sofrido. Fora, o time oscilou, com a vitória maluca por 4 a 3 sobre o Primavera e as derrotas para Santos e Bragantino.</p>
<div class="m-hud">
  <div class="m-hud-top"><span>Pontos em casa</span><span><b>12 de 12</b></span></div>
  <div class="m-barra"><i style="width: 100%"></i></div>
  <div class="m-hud-top"><span>Pontos fora</span><span><b>4 de 12</b></span></div>
  <div class="m-barra"><i style="width: 33%"></i></div>
  <div class="m-hud-leg"><span>Gráfico: aproveitamento na primeira fase</span><span>Fonte: tabela da FPF</span></div>
</div>
<p>Na leitura do portal, a diferença entre casa e fora é a primeira lição daquele Paulistão para 2027. O Jorjão foi uma fortaleza, e é isso que o time vai precisar de novo na Série A, onde os pontos em Novo Horizonte vão valer a permanência.</p>

<h2>A noite do 4 a 0</h2>
<p>O jogo que colocou o Tigre no mapa foi numa terça-feira, 20 de janeiro, pela quarta rodada. O Palmeiras chegou a Novo Horizonte com 100% de aproveitamento e saiu goleado. Segundo a Orb Sports, <strong>Robson</strong> abriu o placar de cabeça aos 19 minutos, depois de um escanteio, ampliou aos 41 e completou o hat-trick aos 16 do segundo tempo. Aos 26, <strong>Hélio Borges</strong> aproveitou cruzamento de <strong>Léo Naldi</strong> e fechou o 4 a 0. Entre um gol e outro, o goleiro <strong>Jordi</strong> fez defesas importantes quando o Palmeiras pressionou.</p>
<p>Segundo o ge, foi a maior derrota do Palmeiras sob o comando de Abel Ferreira até ali. Para Robson, o adversário era um velho conhecido: segundo a FPF, foi o time contra o qual ele mais marcou na carreira, oito gols ao todo.</p>

<h2>O mata-mata: Santos, Corinthians e a final</h2>
<ol class="m-linha">
  <li><time>22.02</time><div><b>Quartas: 2 x 1 no Santos</b>No Jorjão, Rômulo abriu o placar, Gabriel Bontempo empatou e, no último lance, Léo Naldi cabeceou o cruzamento de Vinícius Paiva para a vaga na semifinal.</div></li>
  <li><time>28.02</time><div><b>Semifinal: 1 x 0 no Corinthians</b>Em jogo único em Novo Horizonte, Rômulo achou Robson pela direita, e Robson cruzou para Mayk marcar aos 28 minutos do segundo tempo, segundo a Agência Brasil.</div></li>
  <li><time>04.03</time><div><b>Final, ida: Palmeiras 1 x 0</b>Na Arena Barueri, Flaco López fez o gol aos 35 minutos do primeiro tempo, diante de 26.802 torcedores, segundo a FPF.</div></li>
  <li><time>08.03</time><div><b>Final, volta: 1 x 2 no Jorjão</b>Murilo abriu o placar para o Palmeiras aos 6 minutos, Matheus Bianqui empatou aos 25, e Vitor Roque fez o gol do título palmeirense aos 16 do segundo tempo.</div></li>
</ol>
<p>A classificação contra o Corinthians tem um peso extra. Foi a primeira final do clube fundado em 2010 e a volta de Novo Horizonte a uma decisão de Paulistão 36 anos depois do antigo Grêmio Esportivo Novorizontino, vice em 1990, como lembrou a Agência Brasil. A trajetória também impressiona pelo tempo: segundo a FPF, foram só 16 anos da última divisão do futebol paulista até a final da elite.</p>

<h2>Os prêmios do Tigre</h2>
<p>O vice veio com reconhecimento. Na premiação oficial da FPF, o Novorizontino teve <strong>quatro nomes na seleção do campeonato</strong>, mais do que qualquer clube além do campeão Palmeiras, e ainda levou o troféu de fair play:</p>
<ul>
  <li><strong>Robson:</strong> artilheiro do Paulistão e Craque do Interior. Segundo a FPF, tinha sete gols antes da final.</li>
  <li><strong>Rômulo:</strong> meia da seleção. Até a final, eram cinco gols e três assistências, pela FPF.</li>
  <li><strong>Dantas:</strong> zagueiro da seleção, ao lado de Gustavo Gómez, do Palmeiras.</li>
  <li><strong>Mayk:</strong> lateral-esquerdo da seleção e autor do gol que eliminou o Corinthians.</li>
  <li><strong>Fair play:</strong> o clube ganhou o Troféu Djalma Santos, dado ao time mais disciplinado do campeonato.</li>
</ul>

<h2>O dado que pesa para 2027: o time do Paulistão foi desmontado</h2>
<p>Aqui está o ponto que a torcida precisa ter em mente antes de 9 de janeiro. Dos quatro jogadores do Tigre na seleção do Paulistão de 2026, <strong>nenhum vai estar no elenco de 2027</strong>. E outros nomes importantes daquela campanha também saíram, pela lista do portal conferida com o clube e a imprensa:</p>
<table class="m-tabela">
  <thead><tr><th>Jogador</th><th>No Paulistão 2026</th><th>Situação</th></tr></thead>
  <tbody>
    <tr><td><b>Mayk</b></td><td>Seleção, gol da semifinal</td><td>Saiu para o Remo em março de 2026</td></tr>
    <tr><td><b>Dantas</b></td><td>Seleção</td><td>Vendido ao Athletico-PR em julho de 2026</td></tr>
    <tr><td><b>Robson</b></td><td>Artilheiro, hat-trick no Palmeiras</td><td>Saiu sem acordo para renovar, segundo Edgard Montemor (18/12)</td></tr>
    <tr><td><b>Rômulo</b></td><td>Seleção, gol nas quartas</td><td>Volta ao Palmeiras, dono do contrato, segundo Montemor (18/12)</td></tr>
    <tr><td><b>Hélio Borges</b></td><td>Gol no 4 a 0</td><td>Saída confirmada pela diretoria; destino Santa Cruz</td></tr>
    <tr><td><b>Vinícius Paiva</b></td><td>Assistência nas quartas</td><td>Saída confirmada pela diretoria em 05/12</td></tr>
    <tr><td><b>Patrick</b></td><td>Zagueiro titular</td><td>Acertado com o São Paulo, segundo o presidente (22/12); falta assinar</td></tr>
  </tbody>
</table>
<p>Quem fica é a espinha dorsal. <strong>Jordi</strong> segue no gol, com contrato até o fim de 2027. <strong>Léo Naldi</strong>, autor do gol da classificação contra o Santos, foi comprado do Vitória e renovou até 2029. Também seguem <strong>Eduardo Brock</strong>, <strong>Luís Oyama</strong>, <strong>Juninho</strong>, <strong>Sander</strong> e <strong>Madson</strong>. <strong>Matheus Bianqui</strong>, que marcou na final, aparece na lista do portal com contrato até o fim de 2026 e situação ainda a definir.</p>

<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, aquele Paulistão provou duas coisas. A primeira é que o modelo de jogo de Enderson Moreira funciona contra qualquer um quando o time joga em casa: 100% de aproveitamento, goleada no Palmeiras e vitória sobre o Corinthians, tudo no Jorjão. A segunda é que o elenco tinha peças fora da curva para o tamanho do clube, e por isso mesmo o mercado foi buscá-las.</p>
<p>O desafio de 2027 é refazer o ataque. Robson e Rômulo somaram, só até a semifinal, 12 gols no Paulistão, pelos números da FPF. A diretoria trouxe nomes como Eduardo, artilheiro do Mirassol, e o centroavante Perotti, mas nenhum deles jogou ainda com esse grupo. A boa notícia é que a base defensiva e o técnico continuam, e foi assim que o Tigre construiu as duas campanhas de 2026.</p>
<p>Há ainda um detalhe que dá o tom do recomeço: a estreia do Paulistão de 2027, no sábado, 9 de janeiro, às 16h, vai ser justamente contra o Corinthians, o time eliminado naquela semifinal, agora em Itaquera.</p>

<h2>O que vem na série</h2>
<p>A parte 2 da retrospectiva vai contar a Série B pelos jogos que viraram a campanha, da derrota para o Londrina na estreia até o gol de Juninho em Criciúma. Enquanto isso, o portal acompanha a montagem do elenco no <a href="/mercado">Placar do Mercado</a>, e a tabela completa do estadual está <a href="/noticias/paulistao-2027-tabela-novorizontino-oito-jogos-analise">nesta matéria</a>.</p>

<p class="m-credito">Fontes: tabela e premiação oficial da FPF (via Wikipedia); site da FPF, matéria de Guilherme Campos (03/03/2026); Agência Brasil (01/03/2026); Orb Sports (20/01/2026); ge; Edgard Montemor no site oficial do FURIA Novorizontino (18/12/2026); Placar; base de elenco do Portal O Novorizontino. Arte: Portal O Novorizontino.</p>
`;

const GUI_NEGAO_ERZURUMSPOR = `
<p class="m-credito">Mercado · informações do ge, da Identidade Corinthiana, da Placar, da Band, da ESPN, do UOL e da CNN Brasil · Arte: Portal O Novorizontino</p>

<p>O <strong>Erzurumspor</strong>, da Turquia, vai apresentar ao Corinthians uma proposta pelo atacante <strong>Gui Negão</strong>, de 19 anos, segundo o <strong>ge</strong> nesta quarta-feira (23). A oferta já está com os empresários do jogador e deve chegar ao clube paulista nos próximos dias. O FURIA Novorizontino, que já tinha alinhado os termos de um empréstimo de um ano, ganha concorrência de última hora.</p>

<p>A informação foi dada primeiro pelo perfil Identidade Corinthiana e confirmada pelo ge. <strong>Até a publicação desta matéria, nem o Corinthians nem o FURIA Novorizontino tinham anunciado acordo</strong>, e o Erzurumspor não tinha se manifestado.</p>

<div class="m-stats">
  <div><b>19</b><span>anos</span></div>
  <div><b>R$ 1 mi</b><span>oferta do Tigre</span></div>
  <div><b>€3,5 mi</b><span>opção de compra turca</span></div>
  <div><b>6 meses</b><span>de empréstimo na Turquia</span></div>
</div>
<p class="m-credito">Valores publicados pelo ge (21/12 e 23/12). Nenhum dos clubes confirmou os números.</p>

<div class="m-painel">
  <h3>Situação em 23/12</h3>
  <p><b>Em negociação.</b> Os termos com o FURIA Novorizontino estão alinhados, segundo o ge, mas não há assinatura. O estafe do jogador espera a proposta oficial do Erzurumspor para decidir com o Corinthians. <b>Sem anúncio oficial</b> de nenhum clube. Enquanto não houver assinatura, Gui Negão não é reforço do Tigre.</p>
</div>

<h2>O que o clube turco vai oferecer</h2>
<p>Segundo o ge, a proposta do Erzurumspor vai ter estes termos:</p>
<table class="m-tabela">
  <thead><tr><th>Item</th><th>O que o ge publicou</th></tr></thead>
  <tbody>
    <tr><td>Formato</td><td>Empréstimo de seis meses</td></tr>
    <tr><td>Pagamento ao Corinthians</td><td>Cerca de US$ 100 mil, perto de R$ 567 mil</td></tr>
    <tr><td>Salário</td><td>Pago integralmente pelo clube turco</td></tr>
    <tr class="m-destaque"><td>Opção de compra</td><td><b>3,5 milhões de euros</b>, pouco mais de R$ 21 milhões</td></tr>
  </tbody>
</table>
<p>Há pequenas diferenças entre os relatos. A revista <strong>Placar</strong>, citando o ge, fala em cerca de 100 mil euros, e não dólares, e acrescenta bônus ligados a metas esportivas, que o texto do ge não menciona. Já a Identidade Corinthiana, segundo o site Brasileirão, diz que a proposta já foi apresentada e que as conversas estão em fase inicial, com a opção de compra e as metas ainda em discussão. O portal registra todas as versões e usa a do ge como referência.</p>

<h2>O que o FURIA Novorizontino oferece</h2>
<p>A proposta do Tigre segue na mesa. Segundo o ge, os termos com o Corinthians estão alinhados desde segunda-feira (21):</p>
<ul>
  <li><strong>Empréstimo:</strong> um ano.</li>
  <li><strong>Pagamento ao Corinthians:</strong> R$ 1 milhão.</li>
  <li><strong>Salário:</strong> pago integralmente pelo Tigre.</li>
  <li><strong>Taxa de vitrine:</strong> 15% para o Tigre se o jogador for vendido durante o empréstimo.</li>
  <li><strong>Opção de compra:</strong> não tem.</li>
</ul>

<h2>As duas propostas lado a lado</h2>
<table class="m-tabela">
  <thead><tr><th>Item</th><th>FURIA Novorizontino</th><th>Erzurumspor</th></tr></thead>
  <tbody>
    <tr><td>Duração</td><td>Um ano</td><td>Seis meses</td></tr>
    <tr><td>Pagamento agora</td><td><b>R$ 1 milhão</b></td><td>Cerca de R$ 567 mil</td></tr>
    <tr><td>Salário</td><td>100% com o Tigre</td><td>100% com o clube turco</td></tr>
    <tr class="m-destaque"><td>Opção de compra</td><td>Não tem</td><td><b>€3,5 milhões</b></td></tr>
    <tr><td>Taxa de vitrine</td><td>15%</td><td>Não informada</td></tr>
  </tbody>
</table>
<p class="m-credito">Termos segundo o ge (21/12 e 23/12). Conversão para reais feita pelo ge, na cotação do dia.</p>
<p>A comparação mostra uma coisa que muda a leitura do caso: <strong>o Tigre paga mais agora</strong>, quase o dobro, e por um prazo maior. O trunfo dos turcos não é o dinheiro imediato, e sim a opção de compra já fixada em 3,5 milhões de euros, que abre a porta para uma venda grande ao Corinthians.</p>

<h2>A Turquia, de novo, com outro nome</h2>
<p>Não é a primeira vez que um clube turco aparece no caso. Em uma semana, a imprensa citou três clubes diferentes:</p>
<ol class="m-linha">
  <li><time>19.12</time><div><b>Göztepe</b>A ESPN informa que o Göztepe estuda um pedido de empréstimo, ainda sem oferta oficial.</div></li>
  <li><time>21.12</time><div><b>Konyaspor</b>Segundo o ge, o estafe espera uma oferta do Konyaspor, que acenava com compra de 4 milhões de euros.</div></li>
  <li><time>21.12</time><div><b>O prazo</b>Na Band, Magrão diz que o empréstimo ao Tigre só sai se não chegar proposta do exterior até 4 de janeiro.</div></li>
  <li><time>23.12</time><div><b>Erzurumspor</b>O ge confirma a proposta de seis meses com opção de compra de 3,5 milhões de euros.</div></li>
</ol>
<p>O ge não explica se o Erzurumspor substitui o Konyaspor na disputa ou se os dois seguem interessados. O que a sequência mostra é que o mercado turco está atento ao jogador e que o estafe tem motivo para esperar.</p>

<h2>O que pode decidir</h2>
<p>Segundo o ge, mesmo com os termos alinhados com o FURIA Novorizontino, o estafe de Gui Negão vai esperar a apresentação oficial da proposta turca antes de definir o futuro do jogador com o Corinthians. Diferentes cenários ainda são discutidos, e <strong>os representantes do atacante preferem uma transferência para o exterior</strong>.</p>
<p>O Internacional, outro clube que entrou na disputa, saiu de cena. Segundo o ge, o Inter procurou o estafe na semana passada e ofereceu o meia Alan Patrick ou o atacante Vitinho em troca, num empréstimo até o fim de 2027. Depois, encaminhou o empréstimo de Pedro Raul.</p>
<p>Há ainda o prazo citado na Band: segundo Magrão, no programa Os Donos da Bola, o Corinthians só vai emprestar o jogador ao Tigre se não chegar uma proposta do exterior até 4 de janeiro. Com a oferta do Erzurumspor a caminho, essa condição pode ser testada antes da data.</p>

<h2>Quem é Gui Negão</h2>
<p>Centroavante formado no Corinthians, Gui Negão tem 19 anos e, segundo a CNN Brasil, fez 48 jogos e 7 gols pelo time profissional. Participou da campanha do título da Copa do Brasil de 2025. Tem contrato com o clube paulista até agosto de 2030, segundo o Meu Timão.</p>

<h2>Por que o Tigre quer Gui Negão</h2>
<p>Em entrevista exclusiva ao portal, o executivo Edgard Montemor avisou: <strong>"A gente deve trazer dois centroavantes pra suprir a saída do Robson"</strong>. O primeiro já chegou: Pedro Perotti, ex-Sport, com pré-contrato para 2027 e 2028.</p>
<p>Gui Negão seria a segunda peça, com um perfil diferente: jovem, de clube grande e com margem para crescer. A taxa de vitrine de 15% no acordo mostra que o Tigre também enxerga potencial de venda. Leia a <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">entrevista completa de Montemor</a>.</p>

<h2>Quem leva vantagem</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>Para o Corinthians, a proposta turca tem um atrativo claro: deixa fixado um preço alto de venda. Em 19 de dezembro, a ESPN informou que o clube priorizava uma venda, e não um empréstimo. A do Tigre põe mais dinheiro na mesa agora e dá ao jogador um ano inteiro de Paulistão e Série A, com minutos e vitrine no Brasil.</p>
<p>Para um atacante de 19 anos, jogar a elite brasileira como titular pode valer mais do que seis meses numa liga que ele não conhece. Mas, se o estafe prefere mesmo o exterior, como diz o ge, o FURIA Novorizontino corre risco real de perder o negócio.</p>

<h2>O que pesa contra o Tigre</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>O tempo joga contra. A estreia no Paulistão é em 10 de janeiro, contra o Corinthians, e o estafe não tem pressa: segundo o UOL, em 20 de dezembro, trabalhava com a possibilidade de resolver o futuro do jogador na virada do ano. Uma decisão nessa data encurta a preparação de quem chegar. O recado para o torcedor é paciência: enquanto não houver assinatura, Gui Negão não é reforço. E o Tigre precisa ter um plano B para a segunda vaga de centroavante.</p>
<blockquote class="m-citacao">Termos alinhados não são contrato assinado. A palavra final, por enquanto, está com o estafe e com o Corinthians.</blockquote>

<h2>O que vem agora</h2>
<p>A proposta do Erzurumspor deve chegar ao Corinthians nos próximos dias, segundo o ge. Quando houver decisão, o portal publica uma nova matéria. Acompanhe o caso no <a href="/mercado">Placar do Mercado</a> e relembre as etapas da disputa: <a href="/noticias/gui-negao-corinthians-furia-novorizontino-internacional-disputa-proposta">a queda de braço com o Inter</a>, <a href="/noticias/gui-negao-prioridade-furia-novorizontino-opcao-compra-inter-goztepe">a prioridade do Tigre</a> e <a href="/noticias/gui-negao-corinthians-ok-emprestimo-furia-novorizontino-sem-opcao-compra">os termos alinhados</a>.</p>

<p class="m-credito">Fontes: ge (23/12, Yago Rudá; e 21/12), Identidade Corinthiana (via ge e site Brasileirão), revista Placar (23/12), Band, programa Os Donos da Bola (21/12, Magrão), ESPN (19/12), UOL (20/12), CNN Brasil, Meu Timão e entrevista exclusiva de Edgard Montemor ao Portal O Novorizontino. Fundo da capa: Divulgação/FURIA Novorizontino. Arte: Portal O Novorizontino.</p>
`;

const MERCADO_VIRADA_ANO_2026 = `
<p class="m-credito">Mercado · balanço com base nos anúncios oficiais do FURIA Novorizontino, nas falas da diretoria e nas apurações de ge, Itatiaia, Band, Esporte News Mundo (Terra), Placar, ogol, O Liberal e Lance! · Artes: Portal O Novorizontino</p>

<p>O <strong>FURIA Novorizontino</strong> chega à virada do ano com <strong>oito reforços oficiais</strong>, quatro renovações e quinze saídas no <a href="/mercado">Placar do Mercado</a> do portal. O balanço vai até 23 de dezembro e mostra um time que se reforçou bem na defesa e no meio, mas que ainda vai precisar de atacantes antes da estreia no Paulistão, no sábado, 9 de janeiro, contra o Corinthians, em Itaquera.</p>

<div class="m-stats">
  <div><b>8</b><span>reforços oficiais</span></div>
  <div><b>4</b><span>renovações</span></div>
  <div><b>15</b><span>saídas</span></div>
  <div><b>5</b><span>negociações em aberto</span></div>
</div>

<div class="m-painel">
  <h3>Como ler este balanço</h3>
  <p>Só entra na conta de chegadas e saídas o que foi anunciado pelo clube ou confirmado publicamente pela diretoria. O que a imprensa apura, mas o Tigre ainda não anunciou, aparece como <b>negociação</b>, sempre com o nome de quem deu a informação. Boatos sem confirmação ficam na aba de especulações do <a href="/mercado">Placar do Mercado</a> e não contam aqui.</p>
</div>

<h2>A meta da diretoria e o que já foi feito</h2>
<p>A diretoria nunca escondeu o tamanho da reformulação. O assessor executivo <strong>Marcio Flores</strong> disse ao portal, em entrevista exclusiva, que o clube programava <a href="/noticias/exclusivo-marcio-flores-novorizontino-dez-reforcos-2027">pelo menos dez reforços</a> para 2027. Em 18 de dezembro, no site oficial do clube, o executivo de futebol <strong>Edgard Montemor</strong> falou em algo entre 11 e 12 contratações.</p>
<p>Com oito nomes anunciados, o Tigre já cumpriu dois terços dessa projeção. Pelos números do próprio Montemor, ainda vão faltar de três a quatro contratações. E as cinco negociações em aberto, quase todas no ataque, mostram onde essas vagas devem ser preenchidas.</p>

<h2>Quem chegou: os oito reforços oficiais</h2>
<table class="m-tabela">
  <thead><tr><th>Jogador</th><th>Posição</th><th>Último clube</th><th>Anúncio</th></tr></thead>
  <tbody>
    <tr><td>Jefferson Maciel</td><td>Zagueiro</td><td>Avaí</td><td>14/12</td></tr>
    <tr><td>Carlos Eduardo</td><td>Atacante</td><td>Mirassol</td><td>14/12</td></tr>
    <tr><td>Lucas Ribeiro</td><td>Zagueiro</td><td>Goiás</td><td>15/12</td></tr>
    <tr><td>Marcelo Hermes</td><td>Lateral-esquerdo</td><td>Criciúma</td><td>15/12</td></tr>
    <tr><td>Kauan Alemão</td><td>Zagueiro</td><td>Athletico-PR (volta de empréstimo)</td><td>16/12</td></tr>
    <tr><td>Perotti</td><td>Centroavante</td><td>Sport</td><td>16/12</td></tr>
    <tr><td>Neto Moura</td><td>Volante</td><td>Mirassol</td><td>21/12</td></tr>
    <tr><td>Eduardo</td><td>Meia</td><td>Mirassol</td><td>22/12</td></tr>
  </tbody>
</table>
<p>Os oito reforços têm perfis bem diferentes. Na zaga, <a href="/noticias/jefferson-maciel-oficial-furia-novorizontino-zagueiro">Jefferson Maciel</a> é a aposta jovem: tem 23 anos, 1,92 m e contrato até 2028. <strong>Lucas Ribeiro</strong>, de 27 anos, vem do Goiás com experiência de Série B. <strong>Kauan Alemão</strong> volta depois do empréstimo ao Athletico-PR e completa um setor que perdeu peças importantes.</p>
<p>Na lateral esquerda, <a href="/noticias/marcelo-hermes-furia-novorizontino-2027">Marcelo Hermes</a>, de 31 anos, chega do Criciúma para disputar posição com Sander, que renovou até o fim de 2027. No ataque, <a href="/noticias/carlos-eduardo-oficial-furia-novorizontino-atacante">Carlos Eduardo</a>, de 30 anos, e o centroavante <a href="/noticias/perotti-acerta-furia-novorizontino-atacante-sport">Perotti</a>, de 29, que assinou pré-contrato para 2027 e 2028, são até aqui os únicos nomes novos da frente.</p>
<p>No meio-campo, os dois últimos anúncios trouxeram rodagem. <a href="/noticias/neto-moura-oficial-furia-novorizontino-volante-recordista-mirassol">Neto Moura</a>, de 30 anos, é o jogador com mais partidas na história do Mirassol. <a href="/noticias/eduardo-oficial-furia-novorizontino-meia-campeao-libertadores-artilheiro-mirassol">Eduardo</a>, de 37, foi o artilheiro do Mirassol em 2026 e tem no currículo a Libertadores de 2024 pelo Botafogo.</p>

<h2>A rota Mirassol–Novo Horizonte</h2>
<p>Três dos oito reforços vieram do mesmo lugar: Carlos Eduardo, Neto Moura e Eduardo jogaram o Brasileirão de 2026 pelo Mirassol. Não é coincidência. São jogadores que conhecem o futebol do interior paulista, que já disputaram a Série A e que chegam sem custo de adaptação ao calor e às viagens do estado.</p>
<p>Na leitura do portal, a escolha também diz muito sobre a estratégia do clube para o primeiro ano na elite. Em vez de apostar em nomes caros de fora, o Tigre foi buscar atletas testados num clube de estrutura parecida, que fez campanha forte na Série A. O lado de cá da conta é a idade: Eduardo tem 37 anos, e a comissão técnica vai precisar dosar a minutagem dele ao longo de uma temporada com Paulistão e 38 rodadas de Brasileirão.</p>

<h2>Quem ficou: as quatro renovações</h2>
<ul>
  <li><b>Léo Naldi:</b> o volante foi comprado do Vitória e renovou até 2029, o contrato mais longo do elenco anunciado nesta janela.</li>
  <li><b>Sander:</b> o lateral-esquerdo renovou até o fim de 2027.</li>
  <li><b>Madson:</b> o lateral-direito também renovou para 2027.</li>
  <li><b>Ronald Barcellos:</b> o atacante renovou, sem duração divulgada.</li>
</ul>
<p>As renovações mantêm parte da espinha dorsal do título da Série B. A <a href="/noticias/leo-naldi-compra-definitiva-renova-ate-2029-novorizontino">compra de Léo Naldi</a> foi o movimento mais forte: o Tigre deixou de ter um jogador emprestado para ter um ativo próprio, com contrato longo, no setor que mais sofreu com saídas no meio do ano.</p>

<h2>Quem saiu: quinze nomes, sete deles atacantes</h2>
<p>A lista de saídas é longa e tem um recorte claro. Dos quinze jogadores que deixaram o clube, <strong>sete são atacantes</strong>: Robson, Nicolas Careca, Hélio Borges, Carlão, Diego Mathias, Vinícius Paiva e Titi Ortiz. Somando o meia-atacante Rômulo, que voltou ao Palmeiras, são oito jogadores de frente a menos.</p>
<div class="m-duo">
  <div>
    <h3>Ataque</h3>
    <p><b>Saíram 8</b> (Robson, Rômulo, Nicolas Careca, Hélio Borges, Carlão, Diego Mathias, Vinícius Paiva e Titi Ortiz).</p>
    <p><b>Chegaram 2</b> (Carlos Eduardo e Perotti).</p>
  </div>
  <div>
    <h3>Defesa</h3>
    <p><b>Saíram 6</b> (Patrick, Carlinhos, Renato Palm, Alvariño, Maykon Jesus e Jhilmar Lora).</p>
    <p><b>Chegaram 4</b> (Jefferson Maciel, Lucas Ribeiro, Kauan Alemão e Marcelo Hermes).</p>
  </div>
</div>
<p>As duas perdas mais pesadas foram anunciadas pela própria diretoria. Segundo Montemor, não houve acordo financeiro para renovar com <strong>Robson</strong>, artilheiro e craque do interior no Paulistão de 2026. E <strong>Rômulo</strong>, que estava emprestado, voltou ao Palmeiras, dono do contrato. Os dois estavam na seleção do Paulistão. A história de como aquele time da final foi desmontado está na <a href="/noticias/retrospectiva-2026-parte-1-paulistao-novorizontino-final-selecao-desmontada">primeira parte da retrospectiva de 2026</a>.</p>
<p>A terceira saída de peso é a do zagueiro <strong>Patrick</strong>. O presidente Genilson Rocha Santos confirmou à rádio Energia 97, em 22 de dezembro, que a venda ao São Paulo <a href="/noticias/patrick-sao-paulo-presidente-confirma-acerto-nao-tem-mais-volta-furia-novorizontino">"não tem mais volta"</a>. Pelo ge, o negócio vale cerca de €1 milhão, pago em março e junho, e a Portuguesa tem 30% dos direitos. Até o fechamento deste balanço, os clubes ainda não tinham anunciado a transferência oficialmente.</p>
<p>O restante da lista mistura fins de empréstimo (Carlinhos e Diego Mathias, que foram para o Noroeste, e Maykon Jesus, que voltou ao Atlético-MG), contratos que não foram renovados e a aposentadoria do zagueiro Renato Palm. Nicolas Careca foi anunciado pelo Ceará, Hélio Borges pelo Santa Cruz e Alvariño pelo Botafogo-SP. Marlon se despediu depois de quatro temporadas.</p>

<h2>O que ainda está em aberto</h2>
<p>Cinco negociações seguem vivas no Placar do Mercado. Nenhuma foi anunciada pelo clube, e por isso nenhuma entra na conta de chegadas.</p>

<h3>Gui Negão, atacante, Corinthians</h3>
<p>É a negociação mais adiantada, e também a mais disputada. Segundo a rádio Itatiaia e o ge, Corinthians e FURIA Novorizontino <a href="/noticias/gui-negao-corinthians-ok-emprestimo-furia-novorizontino-sem-opcao-compra">alinharam os termos</a> do empréstimo do atacante de 19 anos por uma temporada. Pelo que foi publicado, o Corinthians vai receber R$ 1 milhão, o Tigre vai pagar o salário integral e vai ter direito a 15% de uma eventual venda feita durante o empréstimo, como taxa de vitrine. Não há opção de compra.</p>
<p>O problema é a concorrência de fora. Segundo o ge, o <a href="/noticias/gui-negao-erzurumspor-turquia-disputa-furia-novorizontino">Erzurumspor, da Turquia, vai apresentar uma proposta</a>: empréstimo de seis meses, cerca de US$ 100 mil ao Corinthians e opção de compra de 3,5 milhões de euros. E o comentarista Magrão, no programa Os Donos da Bola, da Band, falou num prazo: o empréstimo ao Tigre só vai sair se nenhuma proposta do exterior chegar até 4 de janeiro. Antes disso, o portal já tinha mostrado que o FURIA Novorizontino <a href="/noticias/gui-negao-prioridade-furia-novorizontino-opcao-compra-inter-goztepe">era prioridade</a> na disputa com o Internacional e o Göztepe, segundo o Bolavip.</p>
<p>Na leitura do portal, a oferta turca muda o cenário. Para o Corinthians, uma opção de compra milionária pesa mais que um empréstimo sem compra. Para o Tigre, a vantagem é oferecer um ano inteiro de vitrine na Série A, e não seis meses.</p>

<h3>Hereda, lateral-direito, ex-CRB</h3>
<p>A contratação foi dada como encaminhada pelo ge, pela Placar e pelo jornalista Lucas Rossafa ainda em meados de dezembro. Até 23/12, o clube não tinha feito anúncio. Com a saída de Jhilmar Lora, Hereda vai disputar a lateral direita com Madson.</p>

<h3>Yago Felipe, meio-campista, ex-Chapecoense</h3>
<p>Segundo o ogol, o meio-campista, que está livre no mercado, tem acerto encaminhado com o Tigre. Também não houve anúncio do clube.</p>

<h3>David Braga, atacante, Remo</h3>
<p>Segundo o jornal O Liberal, de Belém, há conversas entre os clubes. O jogador tem contrato com o Remo até 2027, o que exige negociação com o clube paraense.</p>

<h3>Vinícius, atacante, Náutico</h3>
<p>O presidente do Náutico confirmou ao Lance! o interesse do Tigre, mas falou em primeiro contato e em nada fechado.</p>

<div class="m-painel">
  <h3>Situação em 23/12</h3>
  <p>Das cinco negociações, <b>três são de atacantes</b> (Gui Negão, David Braga e Vinícius). Se todas avançarem, o Tigre chega a 13 reforços, um a mais que o teto falado por Montemor. Na prática, a tendência é que nem todas se confirmem.</p>
</div>

<h2>Análise: o elenco por setor na virada do ano</h2>
<ul>
  <li><b>Goleiros:</b> não houve movimento de mercado na posição nesta janela, segundo o Placar do portal.</li>
  <li><b>Zaga:</b> o setor mais mexido. Saíram Patrick, Carlinhos, Renato Palm e Alvariño, e chegaram três zagueiros. A defesa vai ter caras novas, mas o número de opções foi mantido.</li>
  <li><b>Laterais:</b> Sander e Madson renovaram, Marcelo Hermes chegou e Hereda está encaminhado. Se Hereda for anunciado, o setor fica completo.</li>
  <li><b>Meio-campo:</b> com Léo Naldi comprado, Neto Moura e Eduardo, o setor ganhou experiência. Yago Felipe seria mais uma peça.</li>
  <li><b>Ataque:</b> é a maior lacuna. Saíram oito jogadores de frente e chegaram dois. Ronald Barcellos renovou, mas o Tigre ainda vai precisar de pelo menos mais um ou dois atacantes para encarar o Paulistão e a Série A.</li>
</ul>
<p>A crítica mais forte que se pode fazer ao mercado até aqui é que o clube trouxe bons nomes, mas ainda não substituiu Robson e Rômulo, os dois que mais decidiram jogos no Paulistão de 2026. Na leitura do portal, é uma crítica justa. Carlos Eduardo e Perotti têm perfis diferentes dos dois: Perotti é centroavante de área, e Carlos Eduardo joga pelos lados. Falta, por enquanto, o jogador de criação e de último passe que Rômulo era.</p>
<p>Há também uma leitura mais paciente. A reapresentação foi em 16 de dezembro, e a estreia é só em 9 de janeiro. O clube tem pouco mais de duas semanas para fechar o elenco, e mercados de começo de ano costumam esquentar justamente depois do Natal, quando os clubes da Série A definem quem vão emprestar. É o caso de Gui Negão.</p>

<h2>O calendário que pressiona o mercado</h2>
<ol class="m-linha">
  <li><time>02.01</time><div><b>Copinha</b>Os garotos do Tigre estreiam na Copa São Paulo de Futebol Júnior.</div></li>
  <li><time>09.01</time><div><b>Estreia no Paulistão</b>Corinthians x FURIA Novorizontino, às 16h, em Itaquera, segundo a tabela detalhada da FPF. O reencontro com o adversário da semifinal de 2026.</div></li>
  <li><time>12.01</time><div><b>Primeiro jogo em casa</b>FURIA Novorizontino x Capivariano, às 19h, no Jorjão.</div></li>
</ol>
<p>Até a estreia, o elenco precisa estar fechado e com tempo de treino junto. Cada semana sem os atacantes que faltam é uma semana a menos de entrosamento para quem chegar.</p>

<h2>O que esperar da primeira semana de janeiro</h2>
<p>Pelo que foi publicado até aqui, o caso de Gui Negão deve se resolver até 4 de janeiro, o prazo citado na Band, e vai depender da resposta do Corinthians à proposta turca. Hereda e Yago Felipe, dados como encaminhados há mais tempo, podem ser oficializados a qualquer momento. O caso de Patrick vai se resolver com a assinatura dos documentos entre os três clubes.</p>
<p>Cada anúncio oficial vira uma matéria nova no portal e entra na conta do <a href="/mercado">Placar do Mercado</a>, que é atualizado sempre que o clube confirma uma chegada, uma saída ou uma renovação.</p>

<p class="m-credito">Fontes: anúncios oficiais do FURIA Novorizontino no site e nas redes (14/12 a 22/12); Marcio Flores, em entrevista exclusiva ao portal; Edgard Montemor, no site oficial do clube (18/12); presidente Genilson Rocha Santos à rádio Energia 97, via Blog do São Paulo (22/12); ge (21/12 e 23/12); rádio Itatiaia e CNN Brasil (21/12); Os Donos da Bola, da Band (21/12); Esporte News Mundo, no Terra (22/12); Bolavip; Placar; Lucas Rossafa; ogol; O Liberal; Lance!; Diário do Nordeste; Esperança FM; tabela detalhada do Paulistão 2027 divulgada pela FPF, via Band e Estadão Conteúdo (22/12). Artes: Portal O Novorizontino, com foto de Juan Rodrigues/FURIA Novorizontino.</p>

`;

const RETRO_2026_PARTE2_SERIE_B = `
<p class="m-credito">Retrospectiva 2026 · resultados da ESPN; relatos da Agência Futebol Interior, GZH e Correio; gols do perfil oficial do clube · Artes: Portal O Novorizontino</p>

<p>O título da Série B de 2026 começou com uma derrota em casa e terminou com um gol saído do banco, em Santa Catarina. Entre um e outro, o <strong>FURIA Novorizontino</strong>, então Grêmio Novorizontino, caiu para sexto, ficou nove pontos atrás do líder e fez o melhor returno do campeonato. Na segunda parte da retrospectiva de 2026, o portal conta a campanha pelos jogos que mudaram o rumo do ano.</p>

<div class="m-stats">
  <div><b>30</b><span>pontos no 1º turno</span></div>
  <div><b>43</b><span>pontos no 2º turno</span></div>
  <div><b>13</b><span>vitórias nos últimos 19 jogos</span></div>
  <div><b>9</b><span>jogos sem perder no fim</span></div>
</div>

<div class="m-painel">
  <h3>Como esta série funciona</h3>
  <p>A <a href="/noticias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes">retrospectiva mês a mês</a> conta o ano inteiro em poucos parágrafos. A <a href="/noticias/retrospectiva-2026-parte-1-paulistao-novorizontino-final-selecao-desmontada">parte 1</a> foi o Paulistão. Esta parte 2 é a Série B, jogo a jogo. Os números gerais do título estão em <a href="/noticias/os-numeros-do-titulo-novorizontino-serie-b-2026">outra matéria do portal</a>.</p>
</div>

<h2>1. O susto da estreia: Novorizontino 1 x 3 Londrina</h2>
<p><strong>22 de março, Jorjão, 1ª rodada.</strong> Duas semanas depois de perder a final do Paulistão para o Palmeiras, o Tigre abriu a Série B em casa e levou três gols no primeiro tempo. Segundo o relato da GZH, Bruno Santos marcou aos 3 minutos, Lucas Marques ampliou aos 12, e Bruno Santos fez o terceiro aos 43. O Tigre ainda diminuiu, mas o 3 a 1 ficou.</p>
<p>O resultado acendeu um alerta conhecido. O torcedor vinha de três Séries B batendo na trave, com dois quintos lugares e um sétimo. Perder a estreia em casa para um time que acabaria rebaixado parecia o começo do mesmo roteiro.</p>

<h2>2. A primeira arrancada: dez jogos sem perder</h2>
<p><strong>De 3 de maio a 4 de julho, da 7ª à 16ª rodada.</strong> Depois de um começo irregular, com duas vitórias, dois empates e duas derrotas nas seis primeiras rodadas, o time de Enderson Moreira engatou a primeira grande sequência do ano. Foram dez jogos sem derrota, com seis vitórias e quatro empates, pelos resultados da ESPN.</p>
<ul>
  <li><b>12 de abril:</b> antes da sequência, o 3 a 0 no América-MG, em Belo Horizonte, foi a primeira vitória da campanha.</li>
  <li><b>10 de junho:</b> o 4 a 0 no Goiás, em Goiânia, foi a maior goleada do Tigre fora de casa no campeonato.</li>
  <li><b>4 de julho:</b> o 3 a 0 no Atlético-GO, no Jorjão, fechou o primeiro turno em alta, com 30 pontos.</li>
</ul>

<h2>3. O fundo do poço: Novorizontino 0 x 1 Criciúma</h2>
<p><strong>21 de julho, Jorjão, 19ª rodada.</strong> Depois de perder para o Operário-PR e para o Fortaleza, fora de casa, o Tigre recebeu o líder Criciúma precisando reagir. Segundo a Agência Futebol Interior, o time de Novo Horizonte foi melhor e criou as chances, mas desperdiçou todas. Diego Gonçalves fez o gol da vitória catarinense.</p>
<p>Foi a terceira derrota seguida. Com o resultado, o Criciúma chegou à sexta vitória consecutiva e a 39 pontos, na liderança. O Tigre ficou em sexto, com 30. <strong>Nove pontos atrás do líder</strong>, na metade do campeonato.</p>
<div class="m-painel">
  <h3>O retrato da 19ª rodada</h3>
  <p>Criciúma 39 pontos, em 1º. Novorizontino 30 pontos, em 6º. Três derrotas seguidas. Na leitura de quem acompanhava, o Tigre estava mais perto de repetir o quinto lugar dos anos anteriores do que de brigar pelo título.</p>
</div>

<h2>4. A reação: Londrina 1 x 4 Novorizontino</h2>
<p><strong>26 de julho, Londrina, 20ª rodada.</strong> O primeiro jogo do segundo turno foi contra o mesmo adversário da estreia, e a resposta veio no placar. Segundo o perfil oficial do clube, Rômulo, Robson, Reidiney e Carlão marcaram na vitória por 4 a 1 fora de casa.</p>
<p>O resultado encerrou a sequência de derrotas e virou a chave do campeonato. A partir dali, foram 19 jogos com 13 vitórias, quatro empates e só duas derrotas.</p>

<h2>5. A entrada no G-6: Novorizontino 3 x 0 América-MG</h2>
<p><strong>20 de agosto, Jorjão, 23ª rodada.</strong> A Série B de 2026 tinha uma zona de play-offs, o G-6, além das vagas de acesso direto. Segundo a Agência Futebol Interior, a vitória sobre o América-MG, com gols de Patrick, Robson e Carlão, colocou o Tigre de volta nessa zona, de onde não sairia mais.</p>
<p>Na sequência, vieram quatro vitórias seguidas: 4 a 1 no Athletic, fora de casa, 2 a 1 no Sport, 3 a 1 no Avaí e 3 a 1 no Botafogo-SP, em Ribeirão Preto. Foram cinco vitórias em cinco jogos entre agosto e setembro.</p>

<h2>6. A goleada da vice-liderança: Novorizontino 5 x 1 Ponte Preta</h2>
<p><strong>12 de outubro, Jorjão, 33ª rodada.</strong> No jogo mais movimentado da campanha, o Tigre goleou a Ponte Preta mesmo com Patrick expulso. Segundo a Agência Futebol Interior, Ronald Barcellos, Juninho, Rômulo, Carlão e Eduardo Brock marcaram, e Danilo Peu descontou. Foram três expulsões no jogo, segundo o vídeo de melhores momentos publicado pela agência.</p>
<p>Com a vitória, o Tigre chegou a 60 pontos e assumiu a vice-liderança. O acesso direto passou a depender só do próprio time.</p>

<h2>7. A volta à liderança: Novorizontino 2 x 1 Operário-PR</h2>
<p><strong>1º de novembro, Jorjão, 36ª rodada.</strong> Segundo a Agência Futebol Interior, Nicolas Careca, aos 33, e Matheus Bianqui, aos 38 minutos do primeiro tempo, fizeram os gols. Joseph descontou no começo do segundo tempo. O Tigre chegou a 67 pontos, assumiu a liderança isolada e emendou o sétimo jogo seguido sem perder.</p>
<p>A conta ficou simples: uma vitória sobre o Fortaleza, na rodada seguinte, garantiria pelo menos o segundo lugar e o acesso direto.</p>

<h2>8. O acesso: Novorizontino 2 x 1 Fortaleza</h2>
<p><strong>7 de novembro, Jorjão, 37ª rodada.</strong> O confronto direto foi o jogo mais tenso do ano. O Fortaleza saiu na frente em Novo Horizonte, e o Tigre virou para 2 a 1, com gols de Matheus Bianqui e Luís Oyama. Estava garantida a primeira Série A da história do clube.</p>

<h2>9. O título: Criciúma 0 x 1 Novorizontino</h2>
<p><strong>14 de novembro, Heriberto Hülse, 38ª rodada.</strong> O campeonato terminou contra o time que tinha imposto ao Tigre a derrota mais dura do ano, quatro meses antes, no Jorjão. Desta vez, Juninho saiu do banco e marcou aos 23 minutos do segundo tempo. O 1 a 0 confirmou o título com 73 pontos, dois a mais que o Juventude.</p>
<p>A escalação da taça foi Jordi; Madson (Iván Alvariño), Carlinhos, Eduardo Brock e Sander; Luís Oyama, Matheus Bianqui e Rômulo (Juninho); Reidiney (Ronald Barcellos), Robson (Carlão) e Diego Galo (Maykon Jesus). Técnico: Enderson Moreira.</p>

<h2>A campanha em nove datas</h2>
<ol class="m-linha">
  <li><time>22.03</time><div><b>1 x 3 Londrina</b>Derrota na estreia, em casa, com três gols sofridos no primeiro tempo.</div></li>
  <li><time>12.04</time><div><b>3 x 0 América-MG</b>Primeira vitória, em Belo Horizonte.</div></li>
  <li><time>04.07</time><div><b>3 x 0 Atlético-GO</b>Fim de uma série de dez jogos sem perder.</div></li>
  <li><time>21.07</time><div><b>0 x 1 Criciúma</b>Terceira derrota seguida. Sexto lugar, nove pontos atrás do líder.</div></li>
  <li><time>26.07</time><div><b>4 x 1 Londrina</b>A reação começa onde o campeonato tinha começado mal.</div></li>
  <li><time>20.08</time><div><b>3 x 0 América-MG</b>Entrada no G-6, para não sair mais.</div></li>
  <li><time>12.10</time><div><b>5 x 1 Ponte Preta</b>Goleada com um a menos e a vice-liderança.</div></li>
  <li><time>07.11</time><div><b>2 x 1 Fortaleza</b>Virada no confronto direto e o acesso inédito.</div></li>
  <li><time>14.11</time><div><b>1 x 0 Criciúma</b>O gol de Juninho e o título, contra o algoz de julho.</div></li>
</ol>

<h2>Os dois turnos lado a lado</h2>
<table class="m-tabela">
  <thead><tr><th></th><th>1º turno</th><th>2º turno</th></tr></thead>
  <tbody>
    <tr><td>Pontos</td><td>30</td><td>43</td></tr>
    <tr><td>Vitórias</td><td>8</td><td>13</td></tr>
    <tr><td>Empates</td><td>6</td><td>4</td></tr>
    <tr><td>Derrotas</td><td>5</td><td>2</td></tr>
    <tr><td>Gols marcados</td><td>28</td><td>39</td></tr>
    <tr><td>Gols sofridos</td><td>18</td><td>14</td></tr>
  </tbody>
</table>
<p class="m-credito">Cálculo do portal a partir dos 38 resultados publicados pela ESPN. A soma bate com a campanha oficial: 21 vitórias, 10 empates, 7 derrotas, 67 gols marcados e 32 sofridos.</p>

<h2>Análise: o que explica a virada de chave</h2>
<p>A diferença entre os dois turnos é o retrato do título. No primeiro, o Tigre fez 30 pontos, uma média de time que briga por play-off. No segundo, fez 43, ritmo de campeão. O time marcou mais e sofreu menos ao mesmo tempo.</p>
<p>Na leitura do portal, três fatores pesaram. O primeiro foi o ataque espalhado: só nos jogos contados aqui, mais de dez jogadores diferentes marcaram, de Robson e Rômulo a Juninho, Reidiney e Eduardo Brock. O segundo foi a força no Jorjão na reta final: o Tigre venceu os quatro últimos jogos em casa, contra Goiás, Ponte Preta, Operário-PR e Fortaleza. O terceiro foi o banco: o gol do título saiu de um jogador que entrou no segundo tempo.</p>
<p>Um contraponto justo é lembrar que o time também oscilou no segundo turno. Perdeu em casa para o Juventude, o vice, e fora para o Ceará, e empatou com CRB, Cuiabá, São Bernardo e Vila Nova. A diferença é que as derrotas deixaram de vir em sequência: depois de julho, o Tigre nunca mais perdeu dois jogos seguidos.</p>
<p>Há também o ponto de vista de quem lembra os anos anteriores. Em 2023 e 2024, o Tigre ficou a um ponto do G4. Em 2026, com um formato diferente e um elenco mais regular, o time não dependeu de ninguém nas últimas rodadas. Ganhou os dois confrontos diretos que decidiam o acesso e o título.</p>

<h2>O que ficou para 2027</h2>
<p>Muitos dos nomes desta história não vão estar no elenco da Série A. Robson e Rômulo, autores de gols decisivos ao longo do campeonato, já saíram. Patrick, Nicolas Careca, Carlão, Carlinhos, Iván Alvariño e Maykon Jesus também deixaram o clube. O balanço completo do mercado está na <a href="/noticias/mercado-furia-novorizontino-virada-do-ano-oito-reforcos-quinze-saidas-falta-ataque">matéria sobre o mercado na virada do ano</a>.</p>
<p>Ficam Enderson Moreira, renovado até o fim de 2027, e jogadores como Jordi, Madson, Sander, Eduardo Brock, Léo Naldi, Luís Oyama, Juninho e Ronald Barcellos. A base que fez o segundo turno de campeão segue em Novo Horizonte. A estreia em 2027 é no sábado, 9 de janeiro, às 16h, contra o Corinthians, em Itaquera, pelo Paulistão.</p>

<p class="m-credito">Fontes: resultados da ESPN (Série B 2026); Agência Futebol Interior (21/07, 20/08, 12/10 e 01/11); GZH (22/03); perfil oficial do clube no Facebook (26/07); Correio e Sofascore, citados na matéria "Os números do título" do portal. Cálculos de turno e sequências: Portal O Novorizontino. Artes: Portal O Novorizontino.</p>

`;

const REENCONTRO_CORINTHIANS_SEMIFINAL = `
<p class="m-credito">Paulistão 2027 · ficha e relato da semifinal pela Agência Futebol Interior; situação do elenco pelo Placar do Mercado do portal; técnico do Corinthians pela Agência Brasil e pelo ge · Artes: Portal O Novorizontino</p>

<p>Dez meses e meio depois da noite em que eliminou o Corinthians no Jorjão, o <strong>FURIA Novorizontino</strong> reencontra o mesmo adversário na estreia do Paulistão de 2027, no <strong>sábado, 9 de janeiro, às 16h, em Itaquera</strong>. Só que quase nada é igual. O Tigre mudou de nome, subiu para a Série A e trocou boa parte do time. O Corinthians trocou de técnico duas vezes. E um jogador que entrou em campo pelo Corinthians naquela semifinal pode estar do lado aurinegro no reencontro.</p>

<div class="m-stats">
  <div><b>1 x 0</b><span>semifinal de 2026</span></div>
  <div><b>10.899</b><span>torcedores no Jorjão</span></div>
  <div><b>7</b><span>titulares de saída</span></div>
  <div><b>09/01</b><span>o reencontro, às 16h</span></div>
</div>

<h2>A noite de 28 de fevereiro</h2>
<p>A semifinal do Paulistão de 2026 foi em jogo único, no Jorjão, num sábado à noite. Segundo o relato da Agência Futebol Interior, o Corinthians, então campeão paulista e em busca do bicampeonato, teve mais a bola durante quase todo o jogo, mas não conseguiu transformar o domínio em chances claras. O Tigre de Enderson Moreira jogou organizado atrás e apostou nos contra-ataques.</p>
<p>O primeiro tempo terminou sem gols. No segundo, a história se repetiu até que a defesa corintiana falhou na marcação e <strong>Mayk</strong> apareceu livre na área para completar o cruzamento. A Agência Futebol Interior registra o gol aos 29 minutos do segundo tempo. Depois disso, o Corinthians colocou mais atacantes, mas não chegou ao empate. O Novorizontino estava na sua primeira final de Paulistão, 36 anos depois do antigo Grêmio Esportivo Novorizontino.</p>

<div class="m-painel">
  <h3>Ficha da semifinal</h3>
  <p><b>Novorizontino 1 x 0 Corinthians</b>, 28/02/2026, estádio Jorge Ismael de Biasi. Gol: Mayk, aos 29 do 2º tempo. Público: 10.899. Renda: R$ 1.179.530. Árbitro: João Vitor Gobi. Técnicos: Enderson Moreira e Dorival Júnior.</p>
</div>

<h2>O time do Tigre naquela noite, e onde cada um está</h2>
<p>Pela ficha da Agência Futebol Interior, o Novorizontino começou com Jordi; Iván Alvariño, Dantas, Patrick e Mayk; Léo Naldi, Luís Oyama e Matheus Bianqui; Rômulo e Vinícius Paiva; Robson. Entraram Juninho, Castrillon, Eduardo Brock e Tavinho.</p>
<table class="m-tabela">
  <thead><tr><th>Jogador</th><th>Na semifinal</th><th>Situação em dezembro de 2026</th></tr></thead>
  <tbody>
    <tr><td>Jordi</td><td>Titular</td><td>Sem saída anunciada</td></tr>
    <tr><td>Iván Alvariño</td><td>Titular</td><td>Saiu, foi para o Botafogo-SP</td></tr>
    <tr><td>Dantas</td><td>Titular</td><td>Saiu, foi para o Athletico-PR</td></tr>
    <tr><td>Patrick</td><td>Titular</td><td>Venda ao São Paulo confirmada pelo presidente</td></tr>
    <tr><td>Mayk</td><td>Titular, autor do gol</td><td>Saiu, foi para o Remo</td></tr>
    <tr><td>Léo Naldi</td><td>Titular</td><td>Comprado do Vitória, renovou até 2029</td></tr>
    <tr><td>Luís Oyama</td><td>Titular</td><td>Sem saída anunciada</td></tr>
    <tr><td>Matheus Bianqui</td><td>Titular</td><td>Sem saída anunciada</td></tr>
    <tr><td>Rômulo</td><td>Titular</td><td>Voltou ao Palmeiras</td></tr>
    <tr><td>Vinícius Paiva</td><td>Titular</td><td>Saída confirmada</td></tr>
    <tr><td>Robson</td><td>Titular</td><td>Saiu, sem acordo para renovar</td></tr>
  </tbody>
</table>
<p>Dos onze titulares, <strong>sete já não estão no clube ou estão de saída</strong>: Alvariño, Dantas, Patrick, Mayk, Rômulo, Vinícius Paiva e Robson. Dos que entraram no segundo tempo, Juninho, que depois faria o gol do título da Série B, e Eduardo Brock seguem sem saída anunciada. O portal não encontrou informação pública recente sobre Castrillon e Tavinho.</p>
<p>A espinha dorsal que sobra é o goleiro Jordi e o meio-campo formado por Léo Naldi, Luís Oyama e Matheus Bianqui. Não é pouco. Foi esse trio que sustentou a marcação do Tigre naquela semifinal, com o Corinthians tendo mais a bola.</p>

<h2>O detalhe Gui Negão</h2>
<p>Na ficha do Corinthians, um nome chama a atenção. Aos 18 anos, <strong>Gui Negão</strong> entrou no lugar de Allan no segundo tempo e ainda levou cartão amarelo. Dez meses depois, ele é o principal alvo do FURIA Novorizontino no mercado.</p>
<p>Segundo a Itatiaia e o ge, os clubes <a href="/noticias/gui-negao-corinthians-ok-emprestimo-furia-novorizontino-sem-opcao-compra">alinharam os termos de um empréstimo</a> de uma temporada. Mas o ge também informou que o <a href="/noticias/gui-negao-erzurumspor-turquia-disputa-furia-novorizontino">Erzurumspor, da Turquia, vai fazer uma proposta</a>, e o comentarista Magrão, da Band, falou num prazo até 4 de janeiro para o Corinthians decidir. Até 23 de dezembro, nada estava assinado.</p>
<p>Se o empréstimo sair, o reencontro vai ter um personagem do outro lado. Se ele vai poder jogar contra o clube dono do seu contrato já na estreia, vai depender dos termos do acordo e do prazo de inscrição, que ainda não foram divulgados.</p>

<h2>O Corinthians também mudou</h2>
<p>Do outro lado, o técnico daquela noite era <strong>Dorival Júnior</strong>. Em outubro de 2026, o Corinthians anunciou o holandês <strong>Clarence Seedorf</strong>, com contrato até o fim de 2027, no lugar de Fernando Diniz, segundo a Agência Brasil e o ge. Ou seja, o Tigre vai encarar em Itaquera o terceiro técnico corintiano desde a semifinal.</p>
<p>Na semifinal, o Corinthians começou com Hugo Souza; Matheuzinho, Gabriel Paulista, Gustavo Henrique e Matheus Bidu; Breno Bidon, Raniele, Allan, Rodrigo Garro e André; Memphis Depay. A composição do elenco corintiano para 2027 ainda depende do mercado do clube da capital, e o portal vai acompanhar a lista de relacionados quando ela for divulgada.</p>

<h2>O que mudou no Tigre em dez meses</h2>
<ul>
  <li><b>O nome:</b> desde a parceria anunciada em 26 de novembro, o clube passa a se chamar FURIA Novorizontino a partir do Paulistão de 2027. A estreia em Itaquera vai ser o primeiro jogo oficial com o nome novo.</li>
  <li><b>A divisão:</b> o Tigre foi campeão da Série B e vai disputar a Série A pela primeira vez. A história da campanha está na <a href="/noticias/retrospectiva-2026-parte-2-serie-b-novorizontino-jogos-que-decidiram-titulo">segunda parte da retrospectiva de 2026</a>.</li>
  <li><b>O elenco:</b> oito reforços oficiais e quinze saídas até 23 de dezembro, segundo o <a href="/mercado">Placar do Mercado</a> do portal. O balanço completo está na <a href="/noticias/mercado-furia-novorizontino-virada-do-ano-oito-reforcos-quinze-saidas-falta-ataque">matéria do mercado na virada do ano</a>.</li>
  <li><b>O técnico:</b> Enderson Moreira continua. Ele renovou até o fim de 2027 e é o único dos dois treinadores da semifinal que vai estar em campo no reencontro.</li>
</ul>

<h2>Análise: dá para repetir a receita fora de casa?</h2>
<p>A vitória de fevereiro teve uma receita clara: deixar o Corinthians com a bola, marcar bem no meio e decidir numa jogada. Na leitura do portal, essa receita continua possível em Itaquera, mas com dois obstáculos. O primeiro é o estádio. Em Novo Horizonte, o Tigre tinha 10.899 torcedores a favor. Em Itaquera, a pressão vai estar do lado de lá. O segundo é o entrosamento: com tantos jogadores novos, a estreia vai ser também o primeiro jogo oficial de boa parte do time junto.</p>
<p>Há um lado favorável. Enderson Moreira conhece o adversário daquela noite e manteve o meio-campo que neutralizou o Corinthians. E reforços como Neto Moura, recordista de jogos do Mirassol, e Eduardo, artilheiro do Mirassol em 2026, chegam com experiência de jogar contra os grandes da capital. Um ponto em Itaquera já seria um bom começo de campanha. Uma vitória seria o melhor cartão de visitas possível para a era FURIA Novorizontino.</p>
<p>O contraponto também precisa ser dito. A semifinal foi um jogo só, em casa, e o retrospecto geral entre os clubes é amplamente favorável ao Corinthians, segundo números publicados pela Gazeta Esportiva antes daquele jogo. O Tigre chega com o moral do acesso, mas o favorito em Itaquera continua sendo o dono da casa.</p>

<h2>Por que a estreia pesa mais do que três pontos</h2>
<p>O Paulistão de 2027 mantém o formato de 2026, segundo a Gazeta Esportiva, como o portal mostrou na <a href="/noticias/paulistao-2027-tabela-novorizontino-oito-jogos-analise">análise da tabela</a>. São 16 clubes numa classificação única, cada um com oito jogos na primeira fase. Os oito primeiros vão às quartas de final, e os dois últimos caem.</p>
<p>Num campeonato tão curto, cada rodada vale muito. E a largada do Tigre é pesada: Corinthians fora, Capivariano e Red Bull Bragantino em casa, três jogos em oito dias logo depois da pré-temporada. Sair de Itaquera com pontos tira pressão dos dois jogos seguintes no Jorjão. Sair sem pontos não elimina ninguém, mas obriga o time a ganhar em casa logo em seguida.</p>
<p>Há ainda o peso simbólico. Na última rodada da primeira fase, o adversário no Jorjão vai ser o São Paulo, para onde foi vendido o zagueiro Patrick, titular daquela semifinal. A primeira fase do Paulistão de 2027 começa e termina com reencontros.</p>

<h2>A semana do reencontro</h2>
<ol class="m-linha">
  <li><time>02.01</time><div><b>Copinha</b>A base do Tigre estreia na Copa São Paulo de Futebol Júnior.</div></li>
  <li><time>04.01</time><div><b>Prazo de Gui Negão</b>Data citada na Band para o Corinthians decidir entre o empréstimo ao Tigre e uma proposta do exterior.</div></li>
  <li><time>09.01</time><div><b>Corinthians x FURIA Novorizontino</b>Estreia no Paulistão, às 16h, na Neo Química Arena, em Itaquera.</div></li>
  <li><time>12.01</time><div><b>Primeiro jogo em casa</b>FURIA Novorizontino x Capivariano, às 19h, no Jorjão.</div></li>
  <li><time>16.01</time><div><b>Segundo jogo em casa</b>FURIA Novorizontino x Red Bull Bragantino, às 17h, no Jorjão.</div></li>
</ol>
<p>Quem pensa em ir a Itaquera encontra o passo a passo no <a href="/noticias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar">guia de como chegar de Novo Horizonte à Arena</a>. O horário foi definido pela FPF na tabela detalhada divulgada em 22 de dezembro: sábado, às 16h. A transmissão e a venda de ingressos ainda vão ser confirmadas. Quando saírem, o portal publica uma nova matéria.</p>

<p class="m-credito">Fontes: Agência Futebol Interior, ficha e relato de Novorizontino 1 x 0 Corinthians (28/02/2026); Agência Brasil e ge (11/10/2026); Itatiaia, ge e Band sobre Gui Negão (21/12 e 23/12); Gazeta Esportiva (retrospecto e formato do Paulistão 2027); tabela detalhada da FPF, via Band e Estadão Conteúdo (22/12); Placar do Mercado do Portal O Novorizontino (situação dos jogadores até 23/12). Artes: Portal O Novorizontino.</p>

`;

const ESTREIA_PAULISTAO_SABADO_9_JANEIRO = `
<p class="m-credito">Paulistão 2027 · datas e horários confirmados pela assessoria de imprensa do FURIA Novorizontino e pelo site oficial do Corinthians; transmissões pela tabela da FPF publicada pelo ge · Arte: Portal O Novorizontino</p>

<p>Agora é oficial: o <strong>FURIA Novorizontino</strong> estreia no Paulistão de 2027 no <strong>sábado, 9 de janeiro, às 16h</strong>, contra o Corinthians, na Neo Química Arena, em São Paulo. A data foi publicada pelo clube na terça-feira (22), depois que a Federação Paulista de Futebol (FPF) detalhou a tabela da primeira fase. O jogo abre o campeonato.</p>

<p>A mudança mexe com o planejamento de quem acompanha o Tigre. Até aqui, a referência era a tabela básica divulgada em novembro, que colocava a estreia no domingo, 10 de janeiro. Com o detalhamento, <strong>os três primeiros jogos foram antecipados em um dia</strong>, e a primeira semana do ano ficou ainda mais curta.</p>

<div class="m-stats">
  <div><b>09/01</b><span>a estreia, às 16h</span></div>
  <div><b>3</b><span>jogos em 8 dias</span></div>
  <div><b>12/01</b><span>primeiro jogo no Jorjão</span></div>
  <div><b>11</b><span>jogos em 37 dias</span></div>
</div>

<h2>A primeira semana, jogo a jogo</h2>
<p>Segundo a nota oficial do clube, a estreia em casa vai ser já na terça-feira seguinte, contra o Capivariano, e o fim de semana fecha com o Red Bull Bragantino, também no Estádio Jorge Ismael de Biasi, o Jorjão. O site oficial do Corinthians também já mostra a partida de abertura marcada para 9 de janeiro, às 16h.</p>

<table class="m-tabela">
  <thead><tr><th>Data</th><th>Jogo</th><th>Local e TV</th></tr></thead>
  <tbody>
    <tr><td>Sáb, 09/01, 16h</td><td>Corinthians x FURIA Novorizontino</td><td>Neo Química Arena · TNT e HBO Max</td></tr>
    <tr><td>Ter, 12/01, 19h</td><td>FURIA Novorizontino x Capivariano</td><td>Jorjão · HBO Max</td></tr>
    <tr><td>Sáb, 16/01, 17h</td><td>FURIA Novorizontino x Red Bull Bragantino</td><td>Jorjão · HBO Max</td></tr>
  </tbody>
</table>
<p>As transmissões estão na tabela da FPF publicada pelo ge. A nota do clube confirma a HBO Max no jogo contra o Bragantino.</p>

<h2>O que mudou em relação à tabela básica</h2>
<p>Em novembro, quando a FPF sorteou os confrontos, só a ordem dos jogos e as datas de referência eram conhecidas. Foi com elas que o portal publicou a <a href="/noticias/paulistao-2027-tabela-novorizontino-oito-jogos-analise">análise dos oito jogos do Tigre</a> e o <a href="/noticias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar">guia de como chegar a Itaquera</a>. Agora a tabela detalhada traz dia, horário e transmissão de cada partida, e quase todas as datas andaram um dia.</p>
<table class="m-tabela">
  <thead><tr><th>Rodada</th><th>Jogo</th><th>Tabela básica</th><th>Tabela detalhada</th></tr></thead>
  <tbody>
    <tr><td>1ª</td><td>Corinthians x FURIA</td><td>Dom, 10/01</td><td><b>Sáb, 09/01, 16h</b></td></tr>
    <tr><td>2ª</td><td>FURIA x Capivariano</td><td>Qua, 13/01</td><td><b>Ter, 12/01, 19h</b></td></tr>
    <tr><td>3ª</td><td>FURIA x Red Bull Bragantino</td><td>Dom, 17/01</td><td><b>Sáb, 16/01, 17h</b></td></tr>
    <tr><td>4ª</td><td>São Bernardo x FURIA</td><td>Qua, 20/01</td><td>Qua, 20/01, 19h</td></tr>
    <tr><td>5ª</td><td>Botafogo-SP x FURIA</td><td>Dom, 24/01</td><td><b>Sáb, 23/01, 18h30</b></td></tr>
    <tr><td>6ª</td><td>FURIA x Portuguesa</td><td>Dom, 31/01</td><td><b>Sáb, 30/01, 16h</b></td></tr>
    <tr><td>7ª</td><td>Juventus x FURIA</td><td>Sáb, 06/02</td><td><b>Dom, 07/02, 15h</b></td></tr>
    <tr><td>8ª</td><td>FURIA x São Paulo</td><td>Dom, 14/02</td><td>Dom, 14/02, 20h30</td></tr>
  </tbody>
</table>
<p>As datas da 4ª à 8ª rodada estão na tabela da FPF publicada pelo ge em 22 de dezembro. Segundo a mesma tabela, a HBO Max transmite todos os jogos do Tigre, e a TNT também exibe a estreia em Itaquera, o jogo com a Portuguesa e o encontro com o São Paulo.</p>

<h2>Quem vai a Itaquera: o que muda na viagem</h2>
<p>Para o torcedor de Novo Horizonte, a troca do domingo pelo sábado tem um efeito prático. A volta para casa deixa de ser na noite de domingo, véspera de segunda-feira de trabalho, e passa a ser no sábado à noite, com o domingo livre para descansar. Por outro lado, quem trabalha aos sábados vai precisar se programar com mais antecedência.</p>
<p>O horário das 16h também ajuda. Com cerca de 410 km entre Novo Horizonte e a capital, quem sair de manhã chega com folga a Itaquera. O passo a passo da viagem, de carro, de ônibus ou em caravana, está no <a href="/noticias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar">guia do portal</a>. Os detalhes de venda de ingressos para a torcida visitante ainda não foram divulgados, e o portal publica uma nova matéria quando saírem.</p>

<h2>Três jogos em oito dias depois de 24 dias de preparação</h2>
<p>O elenco do FURIA Novorizontino se reapresentou em 16 de dezembro, no Centro de Treinamentos Gino de Biasi, sob o comando de Enderson Moreira. Até a estreia vão ser 24 dias de pré-temporada. Depois disso, o calendário não dá respiro: o Tigre joga no sábado, na terça e no sábado seguinte, com a viagem de volta de São Paulo no meio.</p>
<p>Do outro lado, o Corinthians vai ter bem menos tempo de trabalho. Segundo o ge e o Canal GOAT, o clube adiou a reapresentação de todo o elenco para 2 de janeiro, alegando desgaste físico e emocional depois de lutar contra o rebaixamento no Brasileirão de 2026. Isso dá ao time de Clarence Seedorf cerca de uma semana de treinos antes de receber o Tigre.</p>

<div class="m-painel">
  <h3>Análise do portal: a vantagem da preparação</h3>
  <p>Na leitura do portal, a diferença de pré-temporada é o principal trunfo do Tigre em Itaquera. Enquanto o FURIA Novorizontino chega com mais de três semanas de treino físico e tático, o Corinthians vai entrar em campo com poucos dias de grupo completo. Jogos de abertura costumam premiar o time mais bem preparado fisicamente, e o segundo tempo pode ser o momento de explorar isso.</p>
  <p>O contraponto é o entrosamento. Com oito reforços oficiais até 23 de dezembro, segundo o <a href="/mercado">Placar do Mercado</a>, boa parte do time do Tigre vai jogar junto pela primeira vez numa partida oficial. E o Corinthians, mesmo em início de trabalho, tem elenco mais caro e joga em casa.</p>
</div>

<h2>Paulistão e Série A ao mesmo tempo</h2>
<p>A semana de abertura é só o começo de uma sequência longa. Pela tabela básica da CBF, divulgada pelo clube na mesma nota, a estreia na Série A vai ser no Jorjão, contra o Coritiba, na rodada prevista para 27 ou 28 de janeiro. Ou seja, o Brasileirão começa antes de terminar a primeira fase do Paulistão.</p>
<ol class="m-linha">
  <li><time>09.01</time><div><b>Corinthians x FURIA Novorizontino</b>Estreia no Paulistão, às 16h, em Itaquera.</div></li>
  <li><time>12.01</time><div><b>FURIA Novorizontino x Capivariano</b>Primeiro jogo no Jorjão, às 19h.</div></li>
  <li><time>16.01</time><div><b>FURIA Novorizontino x Red Bull Bragantino</b>No Jorjão, às 17h.</div></li>
  <li><time>27/28.01</time><div><b>FURIA Novorizontino x Coritiba</b>Estreia na Série A, no Jorjão, em data ainda a confirmar.</div></li>
  <li><time>03/04.02</time><div><b>Bahia x FURIA Novorizontino</b>Primeiro jogo fora de casa na Série A.</div></li>
  <li><time>10/11.02</time><div><b>FURIA Novorizontino x Santos</b>Clássico paulista no Jorjão, pela 3ª rodada.</div></li>
  <li><time>14.02</time><div><b>FURIA Novorizontino x São Paulo</b>Último jogo da primeira fase do Paulistão.</div></li>
</ol>
<p>Pela conta do portal, somando os oito jogos do Paulistão e as três primeiras rodadas da Série A, o Tigre vai fazer <strong>11 jogos em 37 dias</strong>, entre 9 de janeiro e 14 de fevereiro. Entre 20 de janeiro e 14 de fevereiro, são oito partidas em menos de quatro semanas. A CBF avisa que dias e horários do Brasileirão ainda podem mudar.</p>

<h2>Por que a estreia pesa</h2>
<p>O Paulistão de 2027 tem o mesmo formato de 2026: 16 clubes numa tabela única, oito jogos na primeira fase, os oito primeiros nas quartas de final e os dois últimos rebaixados. Num campeonato tão curto, a largada conta muito. Sair de Itaquera com pontos tira peso dos dois jogos seguintes em casa. Sair sem pontos obriga o time a vencer Capivariano e Bragantino logo na sequência.</p>
<p>Há ainda o simbolismo. A partida em Itaquera vai ser o primeiro jogo oficial do clube com o nome FURIA Novorizontino, contra o mesmo adversário que o Tigre eliminou na semifinal de 2026, no Jorjão. E vai acontecer diante do país inteiro, já que é o jogo que abre o estadual.</p>
<p>Na visão do portal, a meta realista para a primeira semana é somar pelo menos quatro pontos: buscar um resultado em Itaquera e ganhar em casa. Com o calendário que vem depois, cada ponto conquistado em janeiro vai valer muito quando o elenco começar a dividir forças com a Série A.</p>

<h2>Perguntas rápidas</h2>
<ul>
  <li><b>Quando é a estreia do FURIA Novorizontino no Paulistão 2027?</b> No sábado, 9 de janeiro de 2027, às 16h, contra o Corinthians, na Neo Química Arena.</li>
  <li><b>Onde assistir?</b> Pela tabela da FPF publicada pelo ge, na TNT e na HBO Max.</li>
  <li><b>Quando é o primeiro jogo no Jorjão?</b> Na terça-feira, 12 de janeiro, às 19h, contra o Capivariano.</li>
  <li><b>A data mudou?</b> Sim. A tabela básica de novembro indicava domingo, 10 de janeiro. A tabela detalhada, divulgada em 22 de dezembro, antecipou o jogo para o sábado.</li>
</ul>

<p class="m-credito">Fontes: assessoria de imprensa do FURIA Novorizontino, nota "FURIA Novorizontino abre o Paulistão contra o Corinthians e o Brasileirão diante do Coritiba" (22/12/2026); site oficial do Corinthians, página da partida (consultada em 23/12); ge, tabela detalhada da FPF com datas, horários e transmissões (22/12); ge e Canal GOAT sobre a reapresentação do Corinthians (22 e 23/12); Placar do Mercado do Portal O Novorizontino. Cálculos de datas e jogos: Portal O Novorizontino. Foto de capa: Juan Rodrigues e Rainier Moura/FURIA Novorizontino. Arte: Portal O Novorizontino.</p>

`;

const RAIO_X_TRES_PRIMEIROS_ADVERSARIOS = `
<p class="m-credito">Paulistão 2027 · análise do portal com informações dos sites oficiais dos clubes, da tabela da FPF publicada pelo ge e do retrospecto do Transfermarkt e do ogol · Arte: Portal O Novorizontino</p>

<p>O <strong>FURIA Novorizontino</strong> abre o Paulistão de 2027 com três jogos em oito dias: <strong>Corinthians</strong> fora, no sábado, 9 de janeiro, e <strong>Capivariano</strong> e <strong>Red Bull Bragantino</strong> no Jorjão, nos dias 12 e 16. São três adversários em momentos muito diferentes. Um grande da capital em crise e com pouco tempo de treino, um time do interior que aposta em jogadores de confiança do técnico e um clube da Série A organizado, que já começou a pré-temporada. O portal fez o raio-x de cada um.</p>

<div class="m-stats">
  <div><b>3</b><span>jogos em 8 dias</span></div>
  <div><b>1</b><span>fora, 2 no Jorjão</span></div>
  <div><b>4</b><span>vitórias em 19 jogos contra Corinthians e Bragantino</span></div>
  <div><b>09/01</b><span>a largada, às 16h</span></div>
</div>

<h2>1. Corinthians: o gigante que chega com uma semana de treino</h2>
<p><b>Sábado, 9 de janeiro, às 16h, na Neo Química Arena · TNT e HBO Max</b></p>
<p>O primeiro adversário é o mais pesado no papel e, ao mesmo tempo, o que chega em pior momento. Segundo o ge e o Canal GOAT, o Corinthians adiou a reapresentação de todo o elenco para <strong>2 de janeiro</strong>. O clube alegou desgaste físico e emocional depois de lutar contra o rebaixamento no Brasileirão de 2026 até a penúltima rodada.</p>
<p>O técnico é o holandês <strong>Clarence Seedorf</strong>, contratado em outubro, segundo a Agência Brasil e o ge. Ele vai ter cerca de uma semana com o grupo completo antes de receber o Tigre. E o calendário corintiano também aperta: depois da estreia, o time visita o Noroeste na quarta, 14, e faz o clássico com o São Paulo no domingo, 17, pela tabela da FPF publicada pelo ge.</p>
<ul>
  <li><b>Retrospecto:</b> 12 jogos, 3 vitórias do Tigre, 1 empate e 8 derrotas, segundo o Transfermarkt e o ogol, como o portal mostrou no <a href="/noticias/retrospecto-furia-novorizontino-19-adversarios-serie-a-2027-confrontos">raio-x dos 19 adversários da Série A</a>.</li>
  <li><b>Vitórias que marcaram:</b> os 3 a 1 em Itaquera, no Paulistão de 2024, e o 1 a 0 na semifinal de 2026, no Jorjão.</li>
  <li><b>Ponto de atenção:</b> elenco caro e mando de campo, com a Arena cheia na abertura do campeonato.</li>
</ul>
<div class="m-painel">
  <h3>Leitura do portal</h3>
  <p>É o jogo em que a preparação mais pode pesar a favor do Tigre. O FURIA Novorizontino vai chegar com 24 dias de pré-temporada, desde a reapresentação de 16 de dezembro, contra cerca de sete do Corinthians. A tendência é um adversário mais forte no começo e mais cansado no segundo tempo. Segurar o jogo nos primeiros 45 minutos e crescer depois é o caminho mais provável para pontuar.</p>
</div>

<h2>2. Capivariano: o time de confiança de Élio Sizenando</h2>
<p><b>Terça, 12 de janeiro, às 19h, no Jorjão · HBO Max</b></p>
<p>O Capivariano volta para a segunda temporada seguida na elite paulista. Em 2026, depois de dez anos longe da Série A1, segundo o ge, o Leão da Sorocabana terminou em 7º lugar e caiu nas quartas de final para o Palmeiras, por 4 a 0, segundo a ESPN. Os dois clubes não se enfrentaram no Paulistão de 2026.</p>
<p>Para 2027, o comando segue com o técnico <strong>Élio Sizenando</strong>, segundo o site oficial do clube, e o elenco foi montado em cima de jogadores que já conhecem o método dele. Em entrevista ao Tudo Sobre Paulista, o treinador explicou que a preparação curta favorece quem já trabalhou com ele: "Como o clube tem isso, ajuda bastante, facilita já bastante o processo a nível de treino".</p>
<ul>
  <li><b>Chegadas, segundo o site oficial do clube:</b> o lateral-esquerdo Guilherme Dal Pian, ex-Ituano, e o zagueiro Edson Miranda, que subiu para a Série B com o Santa Cruz.</li>
  <li><b>Retornos:</b> o zagueiro Octavio e o goleiro Matheus Teixeira, segundo o site oficial, e Ravanelli e Matheus Guilherme, segundo a Agência Futebol Interior. Élio também citou a volta do atacante Rodolfo.</li>
  <li><b>Calendário:</b> além do Paulistão, o Capivariano vai disputar a Copa do Brasil e a Série D em 2027, segundo o site oficial.</li>
</ul>
<div class="m-painel">
  <h3>Leitura do portal</h3>
  <p>O detalhe do calendário pode ajudar o Tigre. O Capivariano estreia no sábado, 9, às 20h30, contra o Palmeiras, em casa, e viaja para Novo Horizonte para jogar na terça, às 19h. O Tigre joga no mesmo sábado, mas quatro horas e meia antes. É o jogo em que o torcedor vai cobrar vitória: em casa, contra um adversário com menos investimento, os três pontos são obrigação para quem quer brigar pelas primeiras posições. O risco é a ansiedade da estreia no Jorjão diante de um time compacto, que conhece bem a própria forma de jogar.</p>
</div>

<h2>3. Red Bull Bragantino: o adversário mais estruturado</h2>
<p><b>Sábado, 16 de janeiro, às 17h, no Jorjão · HBO Max</b></p>
<p>O Bragantino chega como o adversário mais organizado da primeira semana. Segundo o próprio clube, terminou o Brasileirão de 2026 em 8º lugar, com 53 pontos, e garantiu vaga na Copa Sul-Americana de 2027. No Paulistão passado, teve a melhor defesa da primeira fase, com dois gols sofridos em oito jogos, antes de cair nas quartas para o São Paulo.</p>
<p>O técnico <strong>Vagner Mancini</strong> teve o contrato renovado, segundo o ge. O elenco se reapresentou em 18 de dezembro, em Atibaia, com treinos em dois períodos até o dia 22, segundo o site oficial. Na semana do Natal e do Ano-Novo, os jogadores fazem atividades à distância, e a volta ao centro de treinamento está prevista para janeiro, segundo o ge.</p>
<ul>
  <li><b>Retrospecto:</b> 7 jogos, 1 vitória do Tigre, 2 empates e 4 derrotas, segundo o Transfermarkt e o ogol. A única vitória foi por 2 a 1, em Bragança Paulista, em 2025.</li>
  <li><b>Último encontro:</b> 3 a 0 para o Bragantino, na 8ª rodada do Paulistão de 2026, com gols de Pitta, Gustavo Marques e Cleiton, segundo o site do clube.</li>
  <li><b>Mercado:</b> segundo o ge, o meia-atacante Lucas Barbosa negocia com o Palmeiras, e o volante Gabriel saiu ao fim do contrato.</li>
  <li><b>Calendário:</b> o Bragantino estreia no sábado, 9, contra o Noroeste, e visita o Guarani na quarta, 13, antes de vir ao Jorjão.</li>
</ul>
<div class="m-painel">
  <h3>Leitura do portal</h3>
  <p>É o teste mais parecido com a Série A que o Tigre vai ter em janeiro, e também a chance de responder ao 3 a 0 de fevereiro. Agora o jogo é no Jorjão, e o Bragantino vai chegar com um dia a menos de descanso, já que joga na quarta e o Tigre, na terça. Ainda assim, é o adversário que menos sofre gols entre os três, e um empate não seria mau resultado.</p>
</div>

<h2>Os três lado a lado</h2>
<table class="m-tabela">
  <thead><tr><th>Adversário</th><th>Como chega</th><th>Contra o Tigre</th></tr></thead>
  <tbody>
    <tr><td>Corinthians (fora)</td><td>Reapresentação em 2/1, Seedorf no comando</td><td>3 vitórias, 1 empate, 8 derrotas</td></tr>
    <tr><td>Capivariano (casa)</td><td>7º no Paulistão 2026, base mantida</td><td>Não se enfrentaram em 2026</td></tr>
    <tr><td>Red Bull Bragantino (casa)</td><td>8º na Série A 2026, Mancini renovado</td><td>1 vitória, 2 empates, 4 derrotas</td></tr>
  </tbody>
</table>
<p>Somando Corinthians e Bragantino, o Tigre tem 4 vitórias em 19 jogos. O número mostra por que a largada é tratada como pesada, mas não conta tudo: duas dessas vitórias são das últimas três temporadas, contra o Corinthians, e a de 2025 contra o Bragantino foi fora de casa.</p>

<h2>Análise: quantos pontos o Tigre precisa tirar dessa semana?</h2>
<p>O Paulistão tem só oito jogos na primeira fase, e os oito primeiros vão às quartas de final. Na conta do portal, a meta realista para a primeira semana é <strong>somar ao menos quatro pontos</strong>: um bom resultado em Itaquera e vitória sobre o Capivariano no Jorjão. Seis pontos ou mais deixariam o Tigre na parte de cima da tabela antes da sequência fora de casa, com São Bernardo, em 20 de janeiro, e Botafogo-SP, em 23.</p>
<p>Há também uma questão de elenco. Com oito reforços anunciados até 23 de dezembro, segundo o <a href="/mercado">Placar do Mercado</a>, Enderson Moreira vai usar essa primeira semana para encontrar o time-base. Três jogos em oito dias obrigam a rodar o grupo, e é provável que pelo menos parte da equipe mude de um jogo para o outro, principalmente na terça contra o Capivariano.</p>
<p>O contraponto: a vantagem física em janeiro é real, mas passageira. Em fevereiro, quando o Paulistão e a Série A estiverem acontecendo ao mesmo tempo, quem tiver elenco mais longo vai sofrer menos. Por isso cada ponto da primeira semana vale mais do que parece.</p>

<p>As datas novas de toda a primeira fase estão na <a href="/noticias/estreia-furia-novorizontino-paulistao-2027-sabado-9-janeiro-16h-datas-novas">matéria sobre a estreia em 9 de janeiro</a>. Quem vai a Itaquera encontra o passo a passo no <a href="/noticias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar">guia de como chegar</a>.</p>

<p class="m-credito">Fontes: assessoria de imprensa do FURIA Novorizontino (22/12/2026); tabela da FPF publicada pelo ge (22/12); ge e Canal GOAT sobre a reapresentação do Corinthians (22 e 23/12); Agência Brasil e ge sobre Seedorf; site oficial do Capivariano (04/12); Tudo Sobre Paulista, entrevista com Élio Sizenando (20/12); Agência Futebol Interior; ESPN (Paulistão 2026 do Capivariano); ge sobre a volta do Capivariano à elite; site oficial do Red Bull Bragantino, balanço de 2026 (17/12) e reapresentação (18/12); ge sobre o Bragantino (18/12); retrospecto do Transfermarkt e do ogol, reunido na matéria do portal sobre os 19 adversários da Série A. Análises: Portal O Novorizontino. Fotos dos jogadores: Divulgação/FURIA Novorizontino. Arte: Portal O Novorizontino.</p>

`;

const TIGRES_EM_ACAO_PDE_2026 = `
<p class="m-credito">Clube · informações da assessoria de imprensa do FURIA Novorizontino e da Lei 14.193/2021, a Lei da SAF · Arte: Portal O Novorizontino</p>

<p>Longe do Jorjão e dos holofotes da Série A, o <strong>FURIA Novorizontino</strong> fechou em dezembro o primeiro ano do seu principal projeto social. O <strong>Tigres em Ação</strong>, Programa de Desenvolvimento Educacional e Social do clube, levou a iniciação ao futsal a <strong>40 crianças de 6 a 10 anos</strong> da rede municipal de Novo Horizonte, entre julho e dezembro de 2026. O encerramento foi na quarta-feira, 16 de dezembro, na Escola Municipal Maria José de Oliveira.</p>

<div class="m-stats">
  <div><b>40</b><span>crianças atendidas</span></div>
  <div><b>5</b><span>meses de atividades</span></div>
  <div><b>75%</b><span>de frequência mínima</span></div>
  <div><b>50%</b><span>das vagas para meninas</span></div>
</div>

<h2>Como funciona o Tigres em Ação</h2>
<p>Segundo o clube, o programa é feito em parceria com a <strong>Secretaria de Educação de Novo Horizonte</strong> e a <strong>Escola Municipal Maria José de Oliveira</strong>. Podem participar alunos regularmente matriculados no Ensino Fundamental I da rede pública municipal. A proposta, nas palavras da nota oficial, é "trabalhar a educação por meio do futebol e o futebol por meio da educação".</p>
<p>Na quadra, as crianças trabalharam fundamentos do futsal:</p>
<ul>
  <li>domínio e controle de bola;</li>
  <li>passe, condução e finalização;</li>
  <li>sistemas táticos;</li>
  <li>princípios ofensivos e defensivos.</li>
</ul>
<p>Fora dela, o projeto acompanha a vida escolar. Para continuar no programa, cada participante precisa ter <strong>frequência mínima de 75%</strong> nas aulas e nas atividades esportivas. A ideia é usar o esporte como estímulo para a criança não faltar à escola e manter o bom desempenho.</p>

<h2>Vagas divididas entre meninas e meninos</h2>
<p>Um detalhe chama a atenção no regulamento: as vagas foram distribuídas <strong>meio a meio entre meninas e meninos</strong>, segundo o clube. Quando sobram vagas de um lado, elas podem ser preenchidas pelo outro, pela ordem de inscrição. O acesso é universal, sem distinção de cor, raça, etnia, religião ou condição social.</p>
<p>Num esporte em que as meninas ainda têm menos espaço desde cedo, a escolha tem peso. E não é só uma decisão do clube: a própria Lei da SAF determina que o programa ofereça oportunidade às alunas de escolas públicas, "a fim de realizar o direito de meninas terem acesso ao esporte".</p>

<h2>O que dizem o presidente e o professor</h2>
<div class="m-citacao">
  <p>"Foram meses de trabalho em que 40 crianças aprenderam futsal, mas acima de tudo aprenderam disciplina, respeito e convivência. O esporte foi a porta de entrada e a educação foi o caminho."</p>
  <span>Genilson da Rocha Santos, diretor-presidente do clube, à assessoria de imprensa</span>
</div>
<p>O dirigente agradeceu à Secretaria de Educação e à escola parceira e disse que o clube "segue firme no compromisso de formar cidadãos". Sobre o futuro, deu a principal notícia do encerramento: a expectativa, segundo ele, é <strong>levar o programa a mais escolas de Novo Horizonte em 2027</strong>. O clube ainda não informou quantas escolas nem quantas vagas.</p>
<p>As aulas foram conduzidas pelo educador físico <strong>Leonardo Rodrigues</strong>, da comissão técnica da base do clube, que acompanhou o grupo desde a primeira atividade. "Ver a evolução de cada criança, dentro e fora da quadra, mostra que o projeto alcançou o que buscava. O esporte ensina disciplina, respeito e trabalho em equipe", afirmou, segundo a nota oficial.</p>

<h2>Por que todo clube-empresa precisa ter um projeto assim</h2>
<p>O Tigres em Ação não é só uma iniciativa de boa vontade. Desde 2021, a Lei 14.193, que criou a Sociedade Anônima do Futebol (SAF), obriga todo clube-empresa a instituir um <strong>Programa de Desenvolvimento Educacional e Social (PDE)</strong>, em convênio com uma instituição pública de ensino. O Grêmio Novorizontino é uma SAF, e o programa é a resposta do clube a essa exigência. Segundo a nota oficial, o Tigres em Ação vai "além das disposições previstas" na lei.</p>
<p>Em 2026, a regra ficou mais rígida. A Lei 15.427 passou a dar prazo de 12 meses, a partir da criação da SAF, para o programa começar. Quem não cumprir, ou deixar o programa acabar sem criar outro em seis meses, perde o direito ao regime de tributação específico do futebol, o chamado TEF, a partir do ano seguinte, de acordo com o texto da lei.</p>
<div class="m-painel">
  <h3>O que a lei permite investir no PDE</h3>
  <p>Pelo artigo 28 da Lei da SAF, o clube pode, entre outras coisas, reformar ou construir escolas públicas, manter quadras e campos, pagar transporte e alimentação dos alunos, capacitar ex-jogadores para dar aulas, contratar preparadores físicos, nutricionistas e psicólogos e comprar equipamentos esportivos. Só participam alunos matriculados na escola conveniada que mantenham a frequência e o aproveitamento definidos no convênio.</p>
</div>

<h2>Análise: o tamanho certo para começar, e o desafio de crescer</h2>
<p>Na leitura do portal, o primeiro ano do Tigres em Ação acertou ao começar pequeno. Quarenta crianças numa única escola permitem acompanhar cada uma de perto, que é o que torna a cobrança de frequência escolar algo real, e não só uma regra no papel. A divisão igual entre meninas e meninos e a ligação direta com a Secretaria de Educação também dão ao projeto uma base sólida.</p>
<p>O desafio agora é a escala. Com a chegada à Série A, a FURIA no nome e o aumento da exposição nacional, a expectativa sobre o que o clube faz pela cidade também cresce. Ampliar para mais escolas, como prometeu o presidente, vai exigir mais professores, mais horários de quadra e, de preferência, transparência: número de vagas, critérios de inscrição e resultados escolares dos participantes, sempre preservando a identidade das crianças.</p>
<p>Há também uma oportunidade. O futsal é porta de entrada natural para a base, mas o próprio clube trata o programa como formação de cidadãos, e não como peneira. Manter essa separação clara é o que garante que o Tigres em Ação continue sendo um projeto educacional.</p>

<h2>O clube e a cidade</h2>
<p>O encerramento do programa veio duas semanas depois de outro evento que mostrou a ligação do clube com Novo Horizonte. No dia 3 de dezembro, a quinta edição do <a href="/noticias/natal-iluminado-jorjao-2026-vilarejo-de-noel">Natal Iluminado</a> transformou o Jorjão num "Vilarejo de Noel" e reuniu mais de 6 mil pessoas da cidade e da região, segundo o clube. Em ano de acesso, título e mudança de nome, são as ações fora de campo que ajudam a manter o Tigre perto de quem mora ao lado do estádio.</p>
<p>O portal vai acompanhar a segunda edição do Tigres em Ação e as escolas que entrarem no programa em 2027. Para proteger as crianças, o portal não publica nomes nem imagens dos participantes.</p>

<p class="m-credito">Fontes: assessoria de imprensa do FURIA Novorizontino, "PDE ‘Tigres em Ação’ encerra primeira temporada com 40 crianças atendidas em Novo Horizonte" (21/12/2026); Lei 14.193/2021, artigos 28 a 30, com a redação dada pela Lei 15.427/2026 (Planalto); matéria do portal sobre o Natal Iluminado de 2026. Análise: Portal O Novorizontino. Arte: Portal O Novorizontino, sem imagens de crianças.</p>
`;

const GENILSON_VOX_SPORTS = `
<p class="m-credito">Entrevista do presidente Genilson Rocha Santos ao programa Vox Sports, da Vox FM, de Novo Horizonte, ao vivo na terça-feira (22) · Falas transcritas da gravação no YouTube, com ajustes mínimos de oralidade · Foto de capa: Reprodução/YouTube Vox Sports NH · Arte: Portal O Novorizontino</p>

<p>O presidente do FURIA Novorizontino, <strong>Genilson Rocha Santos</strong>, disse na terça-feira (22) que o atacante <strong>Gui Negão</strong>, do Corinthians, é, de todos os nomes ligados ao clube, "o que tá mais próximo de ser o verdadeiro". Ao programa <strong>Vox Sports</strong>, da Vox FM, de Novo Horizonte, ele também contou que a venda do zagueiro Patrick ao São Paulo só depende de assinatura e prometeu pelo menos mais três reforços.</p>

<p>Foram quase 55 minutos de conversa no último programa do ano. Além do mercado, Genilson falou do futuro de Rômulo, do dinheiro que o clube cobra do Santos, dos dois jogadores da Kings League, da iluminação do Jorjão para a estreia na Série A e do preço dos ingressos. Abaixo, o que ele disse, tema por tema.</p>

<div class="m-stats">
  <div><b>+3</b><span>reforços, no mínimo, segundo o presidente</span></div>
  <div><b>30%</b><span>de Rômulo ainda são do Tigre, segundo ele</span></div>
  <div><b>R$ 60</b><span>ingresso mínimo no Paulistão, regra da FPF</span></div>
</div>

<h2>Gui Negão: "Quem sabe é o presente de Natal"</h2>
<p>Perguntado sobre os centroavantes ligados ao clube, Genilson disse que vários nomes foram analisados, mas destacou um.</p>
<blockquote class="m-citacao">"Esse nome, por último aí, o Gui Negão, é um nome que, de todos eles, eu diria que é o que tá mais próximo de ser o verdadeiro. As coisas estão caminhando bem." Genilson Rocha Santos, ao Vox Sports</blockquote>
<p>Segundo o presidente, o jogador "sinalizou que gostaria, sim, de vir para uma equipe como o FURIA Novorizontino". Ele contou que o empresário do atacante disse, na segunda-feira (21), que esperava resolver a situação "até amanhã". "Vamos aguardar, mas está caminhando, sim", afirmou. E brincou: "Quem sabe é o presente de Natal".</p>
<p>O negócio ainda depende do Corinthians. Nesta quarta-feira (23), segundo o ge, o Erzurumspor, da Turquia, entrou na disputa pelo atacante, como o portal mostrou em <a href="/noticias/gui-negao-erzurumspor-turquia-disputa-furia-novorizontino">Gui Negão: time turco entra na briga</a>. Até a publicação desta matéria, não havia anúncio oficial de nenhum dos clubes. Os termos do empréstimo ao Tigre noticiados pela imprensa estão <a href="/noticias/gui-negao-corinthians-ok-emprestimo-furia-novorizontino-sem-opcao-compra">nesta matéria</a>.</p>
<p><strong>Status no Placar do Mercado:</strong> em negociação.</p>

<h2>Patrick: "Só não tá assinado"</h2>
<p>Sobre o zagueiro Patrick, o presidente confirmou que a venda ao São Paulo está acertada. Segundo ele, o último obstáculo era a parte da Portuguesa, que tem um percentual do jogador.</p>
<blockquote class="m-citacao">"Teve um senão com a Portuguesa, porque tinha um percentual, mas ontem no final da tarde eu resolvi direto com o presidente da Lusa e foi tudo acordado. Hoje foram ajustados os termos." Genilson Rocha Santos</blockquote>
<p>Genilson contou que Patrick já treina separado do grupo desde o início da semana. "Tá tudo concretizado, só não tá assinado, mas já está tudo elaborado, já está tudo pronto. É algo que dificilmente vai mudar", disse. Ele não falou de valores. Em outra entrevista, à rádio Energia 97, o presidente disse que o negócio "não tem mais volta", como o portal mostrou em <a href="/noticias/patrick-sao-paulo-presidente-confirma-acerto-nao-tem-mais-volta-furia-novorizontino">Patrick no São Paulo: presidente confirma acerto</a>.</p>
<p>O presidente elogiou o zagueiro, "um atleta aguerrido, viril, que se entrega até o último momento", e disse que o departamento de mercado já busca um substituto. A ideia é trazer "um outro zagueiro" para disputar posição com Eduardo Brock, Jefferson Maciel e Lucas Ribeiro, reforços que ele disse ter gostado muito.</p>
<p><strong>Status no Placar do Mercado:</strong> saída confirmada pelo presidente, sem assinatura.</p>

<h2>Mais três reforços, no mínimo</h2>
<p>Na última pergunta, o apresentador listou nove nomes que considera contratados e quis saber quantos ainda vêm. Genilson respondeu: "Pelo menos mais três contratações nesse início". Ele não deu nomes. "Dentro do planejado, mais em encontrar e fechar com a pessoa certa", explicou.</p>
<p>O presidente também comentou outros nomes ligados ao clube:</p>
<ul>
  <li><strong>Nicão:</strong> "teve contato, de ser procurado", mas a negociação "não andou".</li>
  <li><strong>Vinícius, atacante do Náutico:</strong> "ainda tem coisas em aberto, não tá totalmente fechado".</li>
  <li><strong>Moisés e nomes do Santos, como Diego Pituca e Thaciano:</strong> segundo ele, houve mais especulação do que negociação.</li>
  <li><strong>Camisa 10:</strong> o técnico Enderson Moreira, segundo Genilson, disse que não há pressa depois da chegada de Eduardo. O clube chegou a trabalhar um nome que "não andou", e só traz alguém que "verdadeiramente se encaixe".</li>
  <li><strong>Jogador "midiático" com a FURIA:</strong> "Tem a possibilidade", disse, mas o atleta "precisa ter a sua utilidade" e se encaixar no grupo. "É algo que tá sendo trabalhado."</li>
</ul>
<p>Sobre as apresentações, ele disse que Neto Moura chega no dia 26 de dezembro, e Eduardo e Carlos Eduardo, "no início, ali dia 2", por causa do calendário estendido da Série A.</p>

<h2>Rômulo: Palmeiras tenta vender até 6 de janeiro</h2>
<p>Genilson contou que conversou na segunda-feira (21) com o executivo do Palmeiras sobre Rômulo, que estava emprestado ao Tigre e voltou ao clube paulista com o fim do contrato. Segundo ele, houve conversas com o Botafogo e propostas dos Estados Unidos, que não avançaram.</p>
<blockquote class="m-citacao">"Se até o dia 6, que é o dia da apresentação do Palmeiras, não tiver nenhuma negociação, ele se apresenta e a partir daí vão procurar no mercado interno." Genilson Rocha Santos</blockquote>
<p>O presidente disse que o empresário do meia apontou o Novorizontino como preferência e que o Palmeiras prometeu avisá-lo se algo for fechado antes. Ele lembrou que o Tigre tem uma parte do jogador: "Tem 30% do Rômulo. Então, se sair, vai ser por um bom motivo". O otimismo dele, disse, "não mudou". O caso completo está <a href="/noticias/romulo-futuro-novorizontino-palmeiras-fluminense">nesta matéria</a>.</p>
<p>Sobre <strong>Robson</strong>, artilheiro de 2026, o presidente explicou que o clube ofereceu um contrato mais longo, mas que "os valores requisitados fugiam daquilo que era o limite do clube". "Ele é um atleta que nós gostaríamos que tivesse ficado", disse, mas sem abrir mão do que chamou de "preponderante": a sustentabilidade financeira do clube.</p>

<h2>O dinheiro que o Santos deve, segundo o presidente</h2>
<p>Genilson também falou do atacante Lucas Barbosa, revelado no Novorizontino. Segundo ele, o clube ficou com 20% do jogador quando ele foi para o Santos. Na venda ao Red Bull Bragantino, "se eu não me engano, por 2,5 milhões de euros", o Tigre teria cerca de 500 mil euros a receber.</p>
<p>"O Bragantino pagou o Santos na sua totalidade. Ele ficou com o bolo todo, não repassou a nossa parte", afirmou. Segundo o presidente, é uma disputa "já ganha" na Justiça Desportiva, com bloqueios em andamento. Ele citou ainda o caso de Luizão, pelo qual, segundo ele, "não foi pago nada". "A conta chega e vai chegar corrigida", disse. O portal não ouviu o Santos sobre as declarações.</p>

<h2>Lelete e Mateus Dedo: "Tem condição, sim"</h2>
<p>Sobre os dois jogadores que vieram da Kings League e treinam com o elenco, Genilson não descartou vê-los em campo. "Se eu falasse que não tem condição, eu estaria mentindo. Tem condição, sim. Agora vamos ver como vai ser a adaptação", disse.</p>
<p>Segundo ele, Lelete é um extremo canhoto que joga dos dois lados, e Mateus Dedo, um volante "com chegada boa e bom passe". O maior desafio, avaliou, será o tamanho do campo. "A relação atleta e bola é muito boa", afirmou. "Vamos ver se você descobre quem é da Kings League, quem não é. Não tem como." O presidente contou que disse aos dois que o clube espera "o esforço, a dedicação, o empenho".</p>

<h2>Jorjão: a iluminação é a única preocupação para a Série A</h2>
<p>Perguntado se a estreia na Série A, contra o Coritiba, será mesmo em Novo Horizonte, Genilson disse que o clube faz "de tudo" para isso, mas admitiu um problema.</p>
<blockquote class="m-citacao">"O ponto mais específico que pode nos preocupar é a iluminação, porque apesar de termos melhorado, ela ainda não atinge a luminosidade exigida pela CBF." Genilson Rocha Santos</blockquote>
<p>Segundo ele, a troca dos refletores é rápida, porque os cabos já estão instalados. O problema é que o equipamento não é fabricado no Brasil. "Já pagamos frete de avião, tudo o que for possível", contou. O clube conversa com a CBF sobre um plano B. "O único senão hoje é realmente essa iluminação", disse.</p>
<p>O presidente também detalhou as obras previstas no estádio:</p>
<ul>
  <li>Cobertura e cadeiras em todo o setor de baixo, onde hoje ficam as cativas, que só têm a parte central coberta.</li>
  <li>A faixa do meio desse setor vira área de imprensa.</li>
  <li>Camarotes das diretorias local e visitante nas laterais, com uma nova entrada para o ônibus do adversário, pelo lado da represa.</li>
  <li>Camarotes de patrocinadores em cima da geral, dos dois lados.</li>
  <li>O setor visitante fica no mesmo lugar, com tamanho flexível conforme o adversário.</li>
</ul>
<p>As projeções do portal sobre o estádio estão em <a href="/noticias/como-o-jorjao-pode-ficar-serie-a-2027-estadio-jorge-ismael-de-biasi">como o Jorjão pode ficar na Série A</a>.</p>

<h2>Ingressos: R$ 60 no Paulistão e pacote anual no Brasileirão</h2>
<p>No Paulistão, segundo o presidente, a Federação Paulista exigiu preço mínimo de <strong>R$ 60 a inteira</strong> (R$ 30 a meia). O clube cobrava R$ 40.</p>
<p>Para o Brasileirão, a ideia é vender <strong>pacotes anuais</strong> para as cadeiras do setor de baixo, além de pacotes e ingressos avulsos para a geral. A venda está a cargo da FURIA, pelo acordo de parceria. Preços e regras ainda não foram definidos. "Acredito que já no início do ano, nos primeiros dias, já vai soltar", disse Genilson.</p>
<p>Ele também achou "assertivo" cobrar mais caro do torcedor visitante, como fez o Mirassol. "Nós temos que fazer valer o nosso mando com todas as nossas forças, e o torcedor é uma delas."</p>

<h2>Paulistão, Copa do Brasil e a base</h2>
<p>Sobre as metas, Genilson disse que o objetivo no Paulistão é a fase final, mas que primeiro vem a permanência, que costuma exigir oito ou nove pontos. "Todo jogo você tem que jogar como se fosse uma final", afirmou. Na Copa do Brasil, em que o Tigre entra na quinta fase pelo título da Série B, a meta é "chegar o mais longe possível".</p>
<p>Com quatro jogos do Paulistão em 11 dias e a Série A logo em seguida, o presidente disse que jogadores da base serão usados. "Sem dúvida, vai ser preciso", afirmou. Ele citou o exemplo de Diego Galo, que deixou de jogar a Copinha para ficar no profissional em 2026, e disse que alguns garotos já treinam com o elenco.</p>
<p>Por fim, sobre a camisa nova, com a Trident como patrocinadora máster: "O nosso torcedor, para ser sincero, acolheu muito bem. Ele entendeu que o Novorizontino precisava desse apoio".</p>

<h2>O que a entrevista muda</h2>
<div class="m-duo">
  <div class="m-painel">
    <h3>O que o presidente confirmou</h3>
    <ul>
      <li>Patrick está vendido ao São Paulo; só falta assinar.</li>
      <li>Pelo menos mais três reforços.</li>
      <li>Um zagueiro para repor Patrick.</li>
      <li>A FPF fixou o ingresso mínimo de R$ 60 no Paulistão.</li>
      <li>A iluminação ainda não atende à CBF.</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>O que ainda está em aberto</h3>
    <ul>
      <li>Gui Negão: depende do Corinthians e da proposta turca.</li>
      <li>Rômulo: o Palmeiras tenta vendê-lo até 6 de janeiro.</li>
      <li>A estreia na Série A no Jorjão depende dos refletores.</li>
      <li>Preços e pacotes do Brasileirão.</li>
      <li>Um camisa 10 e um jogador "midiático".</li>
    </ul>
  </div>
</div>

<p><em>Análise do Portal O Novorizontino:</em> a fala sobre Gui Negão é a mais forte, mas pede cautela. Genilson é conhecido pelo otimismo, e o negócio depende de uma terceira parte, o Corinthians, que tem proposta do exterior na mesa. Já a frase sobre a iluminação é a que mais deveria preocupar o torcedor: com a estreia na Série A marcada para o fim de janeiro, o tempo para os refletores chegarem do exterior é curto.</p>

<p class="m-credito">Fontes: entrevista de Genilson Rocha Santos ao programa Vox Sports (Vox FM/YouTube, 22/12); ge (23/12, proposta do Erzurumspor). A entrevista completa está no vídeo acima, do canal Vox Sports NH.</p>
`;

const ZENATTI_LONDRINA = `
<p>O atacante <strong>Pedro Zenatti</strong>, de 20 anos, vai jogar a temporada de 2027 pelo <strong>Londrina</strong>. O clube paranaense anunciou na terça-feira (22) a chegada do jogador por empréstimo do <strong>FURIA Novorizontino</strong>, com vínculo até o fim do ano, segundo o ge Paraná.</p>

<p>No Tubarão, Zenatti vai disputar três competições: o Campeonato Paranaense, a Copa do Brasil e a Série C do Brasileiro. É uma temporada inteira, do começo de janeiro ao fim do ano, num clube que joga com estádio cheio e cobrança de time grande do interior.</p>

<div class="m-stats">
  <div><b>20</b><span>anos</span></div>
  <div><b>5</b><span>jogos no profissional do Tigre</span></div>
  <div><b>3</b><span>competições em 2027</span></div>
  <div><b>12/2027</b><span>fim do empréstimo</span></div>
</div>

<h2>Quem é Pedro Zenatti</h2>
<p>Pedro Henrique Samanes Zenatti nasceu em 18 de julho de 2006. É um atacante de lado de campo, que também atua como meia-atacante. Começou a formação na Ferroviária, de Araraquara, e completou a base no Tigre, onde chegou ao time sub-20.</p>

<ol class="m-linha">
  <li><time>Base</time><div><b>Ferroviária e Novorizontino</b>Formação iniciada na Ferroviária e concluída nas categorias de base do Tigre, segundo o ge.</div></li>
  <li><time>2026</time><div><b>Estreia no profissional</b>Cinco jogos pelo time principal do Novorizontino na Copa Sul-Sudeste, segundo o ge.</div></li>
  <li><time>2026</time><div><b>Santo André</b>No segundo semestre, foi emprestado ao Ramalhão para a Copa Paulista, aos 19 anos.</div></li>
  <li><time>2027</time><div><b>Londrina</b>Empréstimo até o fim da temporada, com Paranaense, Copa do Brasil e Série C pela frente.</div></li>
</ol>

<p>A Copa Sul-Sudeste foi a porta de entrada de vários jovens do clube em 2026. Com o time principal focado na Série B, a competição serviu para dar minutos a quem vinha do sub-20, e foi ali que Zenatti fez os primeiros jogos como profissional.</p>

<h2>O que ele vai encontrar no Londrina</h2>
<p>Zenatti é o sétimo reforço anunciado pelo Londrina para 2027, segundo o ge. Antes dele, chegaram o lateral-direito Jeferson (ex-Brusque), o meia Romarinho (ex-Ferroviária), os volantes Breno Santos (ex-Caxias) e Alison Silva (ex-Hercílio Luz) e os atacantes Lucas Cardoso e Willian Bigode.</p>

<p>A estreia do Tubarão vai ser no Paranaense, contra o Foz do Iguaçu, em 6 de janeiro, às 19h, no Estádio do ABC. Ou seja: três dias antes de o Tigre estrear no Paulistão contra o Corinthians, Zenatti já pode estar em campo pelo novo clube.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>No Londrina</h3>
    <p>Paranaense, Copa do Brasil e Série C. Elenco em montagem, com sete reforços anunciados e espaço para quem chega.</p>
  </div>
  <div class="m-painel">
    <h3>No Tigre</h3>
    <p>Paulistão, Copa do Brasil e a primeira Série A da história. Ataque com reforços oficiais e mais nomes prometidos.</p>
  </div>
</div>

<h2>Por que o empréstimo faz sentido para o Tigre</h2>
<p>Com a chegada à Série A, a briga por vaga no ataque do FURIA Novorizontino ficou muito mais dura. O clube já anunciou o atacante <a href="/noticias/carlos-eduardo-oficial-furia-novorizontino-atacante">Carlos Eduardo</a>, ex-Mirassol, e o centroavante Pedro Perotti, ex-Sport. E, em <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">entrevista exclusiva ao portal</a>, o executivo de futebol Edgard Montemor avisou: "A gente deve trazer dois centroavantes pra suprir a saída do Robson".</p>

<p>Além dos reforços, o setor ainda conta com Ronald Barcellos, renovado, e com a negociação por Gui Negão em andamento. Nesse cenário, um atacante de 20 anos teria pouquíssimos minutos em Novo Horizonte, num ano com Paulistão, Copa do Brasil e 38 rodadas de Brasileirão.</p>

<p>No Londrina, a tendência é o contrário: mais jogos, mais pressão e um calendário cheio. Para um jogador em formação, isso vale mais do que uma temporada inteira de treinos sem entrar em campo.</p>

<h2>O que ainda não se sabe</h2>
<ul>
  <li><strong>Contrato com o Tigre:</strong> o clube não divulgou até quando vai o vínculo de Zenatti com o FURIA Novorizontino.</li>
  <li><strong>Opção de compra:</strong> não foi informado se o Londrina tem direito de comprar o atleta ao fim do empréstimo.</li>
  <li><strong>Nota do clube:</strong> até a publicação desta matéria, o anúncio era do Londrina, sem nota própria do FURIA Novorizontino sobre a saída.</li>
</ul>

<h2>Como fica no Placar do Mercado</h2>
<p>Pela regra do portal, a saída entra como <strong>oficial</strong>, porque foi anunciada por um dos clubes envolvidos. Como é empréstimo, ele continua sendo atleta do Tigre e pode voltar em 2028.</p>

<p>O movimento segue uma lógica que o Tigre já vinha usando com os jovens: emprestar para dar rodagem. Foi assim com o próprio Zenatti no Santo André, na Copa Paulista. Agora o passo é maior, numa temporada completa e com uma Série C nacional no caminho.</p>

<h2>Análise do portal (opinião)</h2>
<p>O empréstimo é um movimento de formação, não de descarte. Zenatti teve só cinco jogos como profissional pelo Tigre, todos na Copa Sul-Sudeste. Uma temporada inteira, com estadual, Copa do Brasil e Série C, vale mais para o desenvolvimento dele do que treinar sem jogar atrás de reforços com rodagem de Série A.</p>

<p>Para o FURIA Novorizontino, é também uma forma de valorizar um ativo. Se ele se destacar no Paraná, volta mais pronto para disputar vaga ou com mercado para uma negociação. O ponto a acompanhar é a duração do contrato com o Tigre e se há opção de compra para o Londrina. Sem esses detalhes, não dá para dizer se é um "até logo" ou um primeiro passo de saída definitiva.</p>

<p>E fica o recado para a base: com o clube na elite, o caminho de um garoto do sub-20 até o time principal passa, cada vez mais, por empréstimos bem escolhidos. A torcida vai poder acompanhar Zenatti de perto: a estreia do Londrina é em 6 de janeiro.</p>

<p class="m-credito">Fontes: anúncio do Londrina Esporte Clube, publicado pelo ge Paraná (22/12/2026), com idade, trajetória, jogos de 2026, reforços e calendário do Londrina; data de nascimento segundo Transfermarkt; entrevista exclusiva de Edgard Montemor ao Portal O Novorizontino; anúncios oficiais do FURIA Novorizontino (Carlos Eduardo e Pedro Perotti). Análise: Portal O Novorizontino. Arte de capa: Portal O Novorizontino, com foto de fundo Divulgação/FURIA Novorizontino.</p>
`;

const MIRASSOL_2_0_TRIO = `
<p>O <strong>FURIA Novorizontino</strong> já tem três jogadores que defenderam o <strong>Mirassol</strong> em 2026 entre os reforços para a primeira Série A da sua história. O volante <strong>Neto Moura</strong>, o meia <strong>Eduardo</strong> e o atacante <strong>Carlos Eduardo</strong> deixaram o maior rival regional e chegaram a Novo Horizonte sem custo de transferência, como destacou o ge nesta quarta-feira (23).</p>

<p>Os três anúncios saíram em oito dias: Carlos Eduardo em 14 de dezembro, Neto Moura na noite de 21 e Eduardo em 22. Neto Moura e Carlos Eduardo participaram do 4º lugar do Leão no Brasileirão de 2025, a melhor campanha da história do clube. Eduardo chegou ao Mirassol em 2026, ano da primeira Libertadores do vizinho.</p>

<div class="m-stats">
  <div><b>3</b><span>reforços ex-Mirassol</span></div>
  <div><b>8</b><span>chegadas oficiais no Placar do Mercado</span></div>
  <div><b>R$ 0</b><span>em transferência, segundo o ge</span></div>
  <div><b>~100 km</b><span>entre Novo Horizonte e Mirassol</span></div>
</div>

<h2>Quem são os três</h2>

<div class="m-painel">
  <h3>Neto Moura · volante · 30 anos</h3>
  <p>O jogador que mais vezes vestiu a camisa do Mirassol: <b>200 partidas</b>, segundo o ge. Alagoano de Atalaia, revelado pelo Sport, esteve no título da Série D de 2020, no acesso à elite, no 4º lugar de 2025 e na estreia na Libertadores. Na temporada de 2026, fez 42 jogos, 34 como titular. Anunciado pelo Tigre em 21/12. <a href="/noticias/neto-moura-oficial-furia-novorizontino-volante-recordista-mirassol">Leia a matéria completa</a>.</p>
</div>

<div class="m-painel">
  <h3>Eduardo · meia · 37 anos</h3>
  <p>Artilheiro do Mirassol em 2026, com <b>11 gols em 44 jogos</b>, segundo o próprio Novorizontino. Campeão da Libertadores e do Brasileirão pelo Botafogo em 2024, passou pelo Cruzeiro em 2025 e é conhecido no mundo árabe como "Sheik Cadu". Nasceu em 17 de outubro de 1989 e faz 38 anos durante a temporada. Anunciado em 22/12. <a href="/noticias/eduardo-oficial-furia-novorizontino-meia-campeao-libertadores-artilheiro-mirassol">Leia a matéria completa</a>.</p>
</div>

<div class="m-painel">
  <h3>Carlos Eduardo · atacante · 30 anos</h3>
  <p>Revelado pelo Goiás, campeão da Sul-Americana de 2021 pelo Athletico-PR, passou por Palmeiras, Red Bull Bragantino e futebol de Portugal e da Turquia. No Mirassol desde junho de 2025, fez 62 jogos, com 4 gols e 7 assistências, segundo a Gazeta Esportiva e o ogol. Foi o primeiro dos três anunciado, em 14/12. <a href="/noticias/carlos-eduardo-oficial-furia-novorizontino-atacante">Leia a matéria completa</a>.</p>
</div>

<p>Um alerta para não confundir: o meia Eduardo também se chama Carlos Eduardo no registro (Carlos Eduardo de Oliveira Alves). No elenco, os dois vão ser tratados como <strong>Eduardo</strong>, o meia, e <strong>Carlos Eduardo</strong>, o atacante.</p>

<h2>Sem custo de transferência</h2>
<p>O ponto que o ge destacou é financeiro. Os três tinham contratos que terminavam com o fim da temporada no Mirassol, e por isso o Tigre não precisou pagar nada ao rival para tirá-los de lá. Salários e duração dos contratos não foram divulgados pelo clube.</p>

<p>Para um estreante na elite, com orçamento bem menor que o da maioria da Série A, contratar atletas com rodagem de primeira divisão sem gastar com transferência é um atalho importante. O próprio executivo Edgard Montemor, em <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">entrevista exclusiva ao portal</a>, falou do orçamento muito inferior ao dos rivais da elite e da busca por reforços em todas as posições.</p>

<h2>Rival em campo, modelo fora dele</h2>
<p>A relação entre os dois clubes é de rivalidade em campo e de admiração fora dele. Segundo o ge, o investidor Roberto de Biasi citou o Mirassol como exemplo na apresentação da parceria com a FURIA, reconhecendo que o vizinho está à frente e dizendo que o Tigre precisa copiar o que o rival faz de bom.</p>

<p>Não é difícil entender por quê. O Mirassol saiu da Série D, em 2020, para o 4º lugar da Série A em cinco anos, com uma estrutura enxuta e um elenco de jogadores experientes. É exatamente o caminho que o FURIA Novorizontino tenta repetir a partir de 2027.</p>

<ol class="m-linha">
  <li><time>14.12</time><div><b>Carlos Eduardo</b>Primeiro ex-Mirassol anunciado, no mesmo dia do zagueiro Jefferson Maciel.</div></li>
  <li><time>19.12</time><div><b>Dupla encaminhada</b>O portal contou que Neto Moura e Eduardo estavam perto do Tigre, segundo o ge e o jornalista Lucas Rossafa.</div></li>
  <li><time>21.12</time><div><b>Neto Moura</b>Anúncio oficial às 21h, no Instagram do clube.</div></li>
  <li><time>22.12</time><div><b>Eduardo</b>"Tem reforço campeão no Tigre!", escreveu o clube no anúncio.</div></li>
</ol>

<h2>Rivais na elite pela primeira vez</h2>
<ul>
  <li><strong>Distância:</strong> Mirassol e Novo Horizonte ficam a cerca de 100 km uma da outra, na região de São José do Rio Preto.</li>
  <li><strong>Série A 2027:</strong> pela primeira vez, os dois vão disputar juntos a elite do Brasileirão, e o clássico regional vai valer pontos na primeira divisão.</li>
  <li><strong>Primeiro reencontro:</strong> FURIA Novorizontino x Mirassol, no Jorjão, pela 9ª rodada, previsto para 3, 4 ou 5 de abril.</li>
  <li><strong>Volta:</strong> Mirassol x FURIA Novorizontino, pela 28ª rodada, previsto para 11, 12 ou 13 de setembro. As datas são da tabela básica da CBF e ainda podem mudar.</li>
  <li><strong>Calendário:</strong> o Tigre já está em pré-temporada para a estreia no Paulistão, no sábado, 9 de janeiro, às 16h, contra o Corinthians, em Itaquera.</li>
</ul>

<h2>Como o trio pode entrar no time</h2>
<p>No meio-campo do técnico Enderson Moreira, Neto Moura é candidato natural a uma vaga de volante, ao lado de nomes como Léo Naldi, que renovou até 2029. Eduardo tende a disputar a função de meia central, atrás do centroavante, onde chega com o peso de artilheiro do Mirassol no ano.</p>

<p>Carlos Eduardo é o mais versátil: pode jogar aberto pelos lados ou como referência. Com a saída de Robson, que não renovou, segundo a Placar, e a promessa de Montemor de trazer dois centroavantes, ele chega para disputar posição num ataque que ainda deve ganhar reforços. O centroavante Pedro Perotti, ex-Sport, já foi anunciado.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O que o trio resolve</h3>
    <p>Experiência de Série A, liderança no vestiário e conhecimento da realidade de um clube de cidade pequena no topo do futebol.</p>
  </div>
  <div class="m-painel">
    <h3>O que ainda falta</h3>
    <p>Zagueiro para o lugar de Patrick, que o presidente diz estar vendido ao São Paulo, e o segundo centroavante. Gui Negão segue em negociação.</p>
  </div>
</div>

<h2>Análise do portal (opinião)</h2>
<p>O apelido "Mirassol 2.0" é provocação, mas tem fundamento. O Mirassol provou que um clube do interior, bem organizado, pode chegar à Série A e ficar entre os quatro primeiros. O Tigre está comprando parte desse conhecimento: jogadores que sabem como é a elite e que conhecem de perto a rotina de um clube de cidade pequena.</p>

<p>O risco é a idade. Eduardo faz 38 anos durante a temporada e vai precisar ser bem administrado num calendário com Paulistão, Copa do Brasil e 38 rodadas de Brasileirão. Neto Moura e Carlos Eduardo, com 30, estão no auge físico de quem já tem muita quilometragem.</p>

<p>Mesmo assim, o saldo é positivo: três atletas com experiência de Série A, sem custo de transferência, em setores que precisavam de liderança. E há um efeito simbólico que a torcida vai sentir no primeiro clássico: ver no meio-campo do Tigre o recordista de jogos do rival e o artilheiro dele em 2026.</p>

<p>Todas as chegadas, saídas e negociações estão no <a href="/mercado">Placar do Mercado 2027</a>.</p>

<p class="m-credito">Fontes: ge (23/12/2026), recorte do trio sem custo de transferência e fala de Roberto de Biasi; anúncios oficiais do FURIA Novorizontino (Carlos Eduardo em 14/12, Neto Moura em 21/12 e Eduardo em 22/12); números de Neto Moura e Eduardo segundo o ge e o FURIA Novorizontino; números de Carlos Eduardo segundo a Gazeta Esportiva e o ogol; entrevista exclusiva de Edgard Montemor ao Portal O Novorizontino. Análise: Portal O Novorizontino. Fotos dos jogadores: Divulgação/FURIA Novorizontino. Arte: Portal O Novorizontino.</p>
`;

const TIGRE_PELO_MUNDO = `
<p>O <strong>Portal O Novorizontino</strong> foi acessado em <strong>23 países, em quatro continentes</strong>, nos últimos 30 dias. A cobertura do <strong>FURIA Novorizontino</strong>, feita em Novo Horizonte, chegou a leitores das Américas, da Europa, da Ásia e da África.</p>

<div class="m-stats">
  <div><b>23</b><span>países</span></div>
  <div><b>4</b><span>continentes</span></div>
  <div><b>30</b><span>dias de medição</span></div>
</div>

<h2>Onde o portal chegou</h2>
<ul>
  <li><strong>Américas:</strong> Brasil, Estados Unidos, Argentina, Canadá, Paraguai e Bolívia.</li>
  <li><strong>Europa:</strong> Portugal, Reino Unido, França, Alemanha, Irlanda, Bélgica, Suécia, Romênia e Ucrânia.</li>
  <li><strong>Ásia:</strong> China, Hong Kong, Singapura, Vietnã, Coreia do Sul, Israel e Arábia Saudita.</li>
  <li><strong>África:</strong> Angola.</li>
</ul>
<p>O Brasil concentra a maior parte dos acessos, como era de esperar de um portal feito por torcedor e para torcedor. Mas as bandeiras mostram que a notícia do Tigre já atravessa fronteiras.</p>

<h2>Um dezembro cheio de notícia</h2>
<p>O mês teve assunto de sobra fora de campo: a parceria com a FURIA e o nome novo, os reforços para a primeira Série A da história, a tabela do Paulistão e do Brasileirão e o lançamento do Tigre FC 2027, o jogo do portal.</p>
<p>Em 2027, com o Tigre na elite do Brasileirão e a marca FURIA ao lado, a expectativa da redação é ir ainda mais longe.</p>

<h2>Você torce pelo Tigre de fora do Brasil?</h2>
<p>Queremos conhecer a torcida do FURIA Novorizontino espalhada pelo mundo. Se você mora fora do Brasil e acompanha o Tigre, conte a sua história para a redação pelo Instagram do portal, <a href="https://www.instagram.com/o_novorizontino" target="_blank" rel="noopener">@o_novorizontino</a>.</p>

<p class="m-credito">Como medimos: os números são do Vercel Analytics, ferramenta que registra os acessos ao site, no período de 30 dias encerrado em 24/12/2026. Arte: Portal O Novorizontino.</p>
`;

const COPA_DO_BRASIL_2027 = `
<p>O <strong>FURIA Novorizontino</strong> vai estrear na <strong>Copa do Brasil de 2027</strong> direto na quinta fase, em confronto de ida e volta. A CBF reservou quatro datas para essa etapa: <strong>24 de fevereiro, 3 de março, 17 de março e 21 de abril</strong>. O adversário e a ordem dos mandos vão sair em sorteio, ainda sem data divulgada.</p>

<p>A vaga direta é um prêmio do acesso. O regulamento coloca os 20 clubes da Série A na quinta fase, a última antes das oitavas de final. O Tigre escapa das quatro primeiras, todas em jogo único.</p>

<div class="m-stats">
  <div><b>5ª</b><span>fase de entrada</span></div>
  <div><b>2</b><span>jogos, ida e volta</span></div>
  <div><b>4</b><span>datas reservadas pela CBF</span></div>
  <div><b>128</b><span>clubes na competição</span></div>
</div>

<h2>As quatro datas e o que há em volta delas</h2>
<p>A CBF ainda não disse em quais datas o Tigre joga, mas deu uma pista. Os dias 24 de fevereiro e 3 de março coincidem com a Pré-Libertadores, e os clubes envolvidos nela vão usar as outras duas datas. O FURIA Novorizontino não disputa a Libertadores. Por isso, na leitura do portal, a tendência é jogar nas duas primeiras, a menos que o sorteio traga um adversário da Pré-Libertadores.</p>

<table class="m-tabela">
    <thead><tr><th>Data</th><th>O que o Tigre tem por perto</th></tr></thead>
    <tbody>
    <tr><td><b>24 de fevereiro</b></td><td>Reta final do Paulistão, se o time passar da primeira fase</td></tr>
    <tr><td><b>3 de março</b></td><td>Semana da decisão do Paulistão, que termina em 7 de março</td></tr>
    <tr><td><b>17 de março</b></td><td>Entre Corinthians, fora (13 a 15/3), e Vitória, em casa (20 ou 21/3), pela Série A</td></tr>
    <tr><td><b>21 de abril</b></td><td>Entre Palmeiras, em casa (17 a 19/4), e Fortaleza, fora (24 a 26/4), pela Série A</td></tr>
    </tbody>
  </table>

<p>As datas da Série A são da tabela básica da CBF e ainda podem mudar. A sequência completa está na <a href="/noticias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos">matéria com os 38 jogos</a>.</p>

<h2>Quem pode ser o adversário</h2>
<p>A quinta fase vai ter 32 clubes: os 20 da Série A e 12 sobreviventes das etapas anteriores. O sorteio separa os times em dois blocos pelo Ranking Nacional de Clubes da CBF: do 1º ao 16º entre os participantes no Bloco I, do 17º ao 32º no Bloco II. Quem está em um bloco enfrenta alguém do outro.</p>

<p>Há um detalhe que interessa à torcida. Nas duas primeiras fases, o regulamento proíbe jogo entre clubes do mesmo estado. Na quinta, essa trava não aparece no texto. Um duelo paulista é possível, desde que os dois times estejam em blocos diferentes.</p>

<h2>Regras que o torcedor precisa saber</h2>
<ul>
  <li><strong>Gol fora de casa não desempata.</strong> Empate em pontos é decidido no saldo de gols. Se persistir, a vaga sai nos pênaltis.</li>
  <li><strong>A renda é do mandante.</strong> Da quinta fase até a semifinal, a renda líquida fica com o dono da casa.</li>
  <li><strong>Ingresso mínimo de R$ 30</strong>, com meia a R$ 15. É metade do piso de R$ 60 que o presidente Genilson Rocha Santos citou para o Paulistão.</li>
  <li><strong>Reforço pode chegar no meio da disputa.</strong> Cada clube pode inscrever até cinco atletas que já tenham jogado esta Copa do Brasil por outro time, desde que tenham atuado antes das quartas de final.</li>
  <li><strong>Inscrição só antes da ida.</strong> Quem for inscrito entre um jogo e outro só pode atuar na fase seguinte.</li>
</ul>

<h2>O Jorjão e os refletores</h2>
<p>O regulamento pede estádio para pelo menos 10 mil pessoas sentadas da quinta fase às quartas e recomenda iluminação média de 1.300 lux, o dobro do que sugere para as quatro primeiras fases. Se o estádio não atender às exigências, o clube precisa indicar outro.</p>

<p>A luz é o ponto sensível. Ao programa Vox Sports, no dia 22, <a href="/noticias/genilson-presidente-furia-novorizontino-gui-negao-patrick-romulo-jorjao-vox-sports">o presidente disse</a> que a iluminação do Jorjão "ainda não atinge a luminosidade exigida pela CBF". Ele falava da estreia na Série A, no fim de janeiro. Se a troca dos refletores sair até lá, o Tigre chega à Copa do Brasil com esse problema resolvido.</p>

<h2>Quanto vale</h2>
<p>A CBF ainda não divulgou as cotas de 2027. Como referência, em 2026 a quinta fase rendeu <strong>R$ 2 milhões</strong> a cada participante, e chegar às oitavas valeu mais <strong>R$ 3 milhões</strong>, segundo o ge.</p>

<p>Em setembro, o Lance! informou que o modelo de cota por fase vai ser mantido e que os clubes das Séries A e B vão ganhar também uma cota fixa, de valor ainda não definido. Esse dinheiro extra vai ter destino obrigatório: pagar dívidas em atraso ou, para quem não as tem, melhorar a infraestrutura.</p>

<h2>Em 2026, o caminho era bem mais longo</h2>
<p>Na última edição, o clube, ainda como Grêmio Novorizontino, entrou na segunda fase e caiu na quarta. Em 18 de março, empatou por 0 a 0 com o Jacuipense, fora de casa, e perdeu por 5 a 4 nos pênaltis, segundo a Gazeta Esportiva.</p>

<p>O histórico na competição é curto. Só em fevereiro de 2025 o clube passou da primeira fase pela primeira vez, ao vencer o Rio Branco-ES por 3 a 1, de virada, em Cariacica, como registrou o Diário do Rodrigo Lima. Dois anos depois, vai começar a cinco confrontos do título, contando a final.</p>

<h2>O prêmio maior</h2>
<p>O campeão vai à fase de grupos da Libertadores de 2028, e o vice, à fase preliminar. Há uma condição: o clube precisa estar na Série A de 2028. Para o Tigre, ficar na elite continua sendo a base de qualquer sonho.</p>

<h2>Análise do portal (opinião)</h2>
<p>A Copa do Brasil pode ser a competição mais generosa do ano para o FURIA Novorizontino. São dois jogos para mudar de patamar, com um dinheiro que faz diferença para quem vai encarar rivais de orçamento muito maior na Série A.</p>

<p>O risco é o calendário. Se o time estiver vivo no Paulistão, a estreia vai cair na semana mais pesada do primeiro trimestre, e Enderson Moreira vai precisar de elenco, não só de titulares. É mais um motivo para o clube fechar os reforços que faltam antes de março. As chegadas e negociações estão no <a href="/mercado">Placar do Mercado</a>.</p>

<p class="m-credito">Fontes: Regulamento Específico da Copa do Brasil 2027, calendário de 2027 (09/10/2026) e tabela da primeira fase (16/12/2026), da CBF; ge (cotas de 2026 e formato de 2027); Lance! (21/09/2026, premiação); Gazeta Esportiva (19/03/2026); Diário do Rodrigo Lima (28/02/2025); entrevista de Genilson Rocha Santos ao Vox Sports (22/12/2026). Análise: Portal O Novorizontino. Foto da capa: Divulgação/FURIA Novorizontino. Arte: Portal O Novorizontino.</p>
`;

const RAIO_X_ELENCO_ESQUADRAO = `
<p class="m-credito">Análise · elenco do FURIA Novorizontino conferido no Placar do Mercado do portal (23/12) · números de ge, Transfermarkt, Sofascore, Agência Futebol Interior, FPF e Tudo Sobre Paulista · Arte de capa: Portal O Novorizontino, com fotos de divulgação do FURIA Novorizontino</p>

<p>Faltam 16 dias para a estreia do <strong>FURIA Novorizontino</strong> no Paulistão, e o elenco que o técnico <strong>Enderson Moreira</strong> vai levar a Itaquera já tem forma. São 31 nomes no elenco que o portal acompanha, contando os que ainda têm contrato a definir e os dois campeões da Kings League integrados à pré-temporada, oito reforços oficiais e a mesma ideia de jogo que deu ao Tigre o título da Série B. O portal fez o raio-x do esquadrão no padrão de um relatório de scout: o modelo do técnico, cada setor, as três formações possíveis e o que esse grupo leva de vantagem para o Paulistão e para a primeira Série A da história.</p>

<div class="m-stats">
  <div><b>31</b><span>nomes no elenco</span></div>
  <div><b>8</b><span>reforços oficiais</span></div>
  <div><b>4-3-3</b><span>o desenho do título</span></div>
  <div><b>67</b><span>gols na Série B 2026</span></div>
</div>

<div class="m-painel">
  <h3>Como ler este raio-x</h3>
  <p>Os fatos (contratos, números, saídas e chegadas) vêm de anúncios do clube e da imprensa, sempre com a fonte. As escalações e as notas de cada setor são <strong>análise do portal</strong>: não são escalação divulgada pelo clube nem informação da comissão técnica. Negociações sem anúncio aparecem como negociação, com o nome de quem informou.</p>
</div>

<h2>O modelo de Enderson: o 4-3-3 que virou o campeonato</h2>

<p>Enderson Moreira não chega a 2027 como aposta. Pelo título de 2026, virou o primeiro técnico tetracampeão da Série B, segundo o Correio, e levou um clube à elite pela quarta vez, depois de Goiás, América-MG e Botafogo. O contrato foi renovado até o fim de 2027.</p>

<p>O desenho mais usado na reta final do título foi o <strong>4-3-3</strong>. É o esquema registrado pelo site Tudo Sobre Paulista na vitória por 1 a 0 sobre o Criciúma, que deu a taça, e foi o mesmo apontado pelo Livescore na metade da competição, com Robson de referência e Rômulo e Vinícius Paiva ajudando na criação. A escalação da taça mostra a lógica: Jordi; Madson, Carlinhos, Eduardo Brock e Sander; Luís Oyama, Matheus Bianqui e Rômulo; Reidiney, Robson e Diego Galo.</p>

<p>O técnico já mostrou que muda quando precisa. No fim de 2025, a jornalista Carolina Bertazzi descreveu o time de Enderson num 4-4-2, com dois volantes e dois meias para povoar o meio. E na semifinal do Paulistão de 2026, contra o Corinthians, o Tigre jogou com três no meio (Léo Naldi, Oyama e Bianqui), deixou o adversário com a bola e decidiu num contra-ataque, segundo o relato da Agência Futebol Interior.</p>

<div class="m-duo">
  <div class="m-painel">
    <h3>O que o time fez bem em 2026</h3>
    <ul>
      <li>Melhor ataque da Série B, com 67 gols.</li>
      <li>Maior saldo, de 35 gols, e 14 jogos sem sofrer gol, segundo o Sofascore.</li>
      <li>Gols espalhados: mais de dez jogadores diferentes marcaram nos jogos decisivos.</li>
      <li>Segundo turno de campeão: 43 pontos, 39 gols marcados e 14 sofridos.</li>
    </ul>
  </div>
  <div class="m-painel">
    <h3>O que saiu daquele time</h3>
    <ul>
      <li>O trio de frente da maior parte do ano: Robson, Rômulo e Vinícius Paiva.</li>
      <li>Rômulo, destaque da Série B com 12 gols e 10 assistências.</li>
      <li>O zagueiro Patrick, vendido ao São Paulo, segundo o presidente.</li>
      <li>Carlinhos, titular da zaga na final, de volta ao Noroeste.</li>
    </ul>
  </div>
</div>

<p>O retrato é claro: o Tigre manteve o técnico, o goleiro e o meio-campo, e perdeu quase tudo o que fazia gols. O executivo Edgard Montemor resumiu ao portal o perfil que o clube buscou para repor: <strong>"atletas com um perfil competitivo, agressivo, da mesma forma que foi esse ano"</strong>.</p>

<h2>Raio-x setor por setor</h2>

<h3>Goleiros: o setor que não precisou de mercado</h3>
<p><strong>Jordi</strong> foi o goleiro da campanha do título e da semifinal contra o Corinthians, e tem contrato até o fim de 2027. <strong>César</strong> também tem vínculo para 2027. João Scapin, Lucas Ribeiro e Paulo Henrique tinham contrato até dezembro de 2026, e a situação deles ainda não foi anunciada pelo clube.</p>
<p>Montemor disse ao portal que o clube buscava reforços em todas as posições, "menos goleiro, num primeiro momento". Na leitura do portal, é a posição mais estável do elenco: Jordi chega à Série A como dono da posição num time que passou 14 jogos sem sofrer gol na campanha.</p>

<h3>Laterais: experiência dos dois lados, pouca reposição na direita</h3>
<p>Pela direita, <strong>Madson</strong> renovou para 2027 e foi titular na conquista da Série B. Arthur Barbosa tem situação a definir. A contratação de <strong>Hereda</strong>, ex-CRB, foi dada como encaminhada pelo ge, pela Placar e pelo jornalista Lucas Rossafa, mas o clube ainda não anunciou.</p>
<p>Pela esquerda está a disputa mais interessante do elenco. <strong>Sander</strong>, de 36 anos, renovou até o fim de 2027 e foi titular na reta final. <strong>Marcelo Hermes</strong>, de 31, chegou do Criciúma depois de 51 jogos em 2026, 49 como titular. Canhoto, tem experiência de Série A (Cruzeiro e Juventude) e de Europa (Benfica), e soma 26 assistências pelo Criciúma.</p>
<ul>
  <li><strong>Ponto forte:</strong> rodagem. Marcelo Hermes traz a experiência de Série A e de Europa, e Sander, a do time campeão.</li>
  <li><strong>Atenção:</strong> sem Hereda, a lateral direita depende de Madson, que vai jogar Paulistão, Copa do Brasil e Série A.</li>
</ul>

<h3>Zagueiros: o setor mais mexido, e o mais alto</h3>
<p>Da dupla do título, ficou <strong>Eduardo Brock</strong>, que tem contrato até o fim de 2027 e marcou na goleada de 5 a 1 sobre a Ponte Preta. Saíram Carlinhos e Patrick. Para repor, o clube trouxe três nomes de perfis diferentes:</p>
<ul>
  <li><strong>Jefferson Maciel</strong> (23 anos, ex-Avaí): 1,92 m, contrato até 2028. Formado no Ceará, passou pelo Botafogo e jogou na Europa, com 14 jogos pelo Portimonense e 16 pelo FK Kapaz.</li>
  <li><strong>Lucas Ribeiro</strong> (27 anos, ex-Goiás): 43 jogos em 2026, campeão goiano. Revelado pelo Vitória, passou por Hoffenheim, Internacional e Ceará, segundo a Itatiaia.</li>
  <li><strong>Kauan Alemão</strong> (19 anos): revelado no Tigre, volta do empréstimo ao Athletico-PR com o título da Copa Paraná e a estreia na Série A. Tem 1,86 m, segundo o Transfermarkt.</li>
</ul>
<p>Gabriel Bahia, que aparecia na provável escalação do Livescore na metade da Série B, tem contrato a definir. <strong>Dedo</strong>, defensor da FURIA na Kings League, treina com o grupo desde 17 de dezembro, mas o clube não falou em contrato nem em inscrição.</p>
<p>Na leitura do portal, a zaga nova ganha em altura e em bola aérea, mas perde entrosamento. Brock deve ser a referência, e a segunda vaga fica entre Jefferson Maciel e Lucas Ribeiro, com Kauan como a aposta de futuro.</p>

<h3>Meio-campo: a espinha dorsal que sobreviveu</h3>
<p>É o setor que explica a confiança no projeto. O trio da semifinal contra o Corinthians continua junto:</p>
<ul>
  <li><strong>Léo Naldi</strong>: comprado do Vitória, renovou até 2029. Fez 42 jogos na Série B, com 2 gols e 2 assistências, segundo o Boa Informação.</li>
  <li><strong>Luís Oyama</strong>: renovou para 2027 e marcou o gol da virada sobre o Fortaleza que garantiu o acesso.</li>
  <li><strong>Matheus Bianqui</strong>: 43 jogos e 9 gols em 2026, a temporada mais artilheira da carreira, segundo o ge. A permanência em definitivo, até 2029, está encaminhada, segundo o ge, mas ainda não foi anunciada pelo clube.</li>
</ul>
<p>Atrás deles, o banco é forte. <strong>Juninho</strong>, autor do gol do título, tem contrato até 2028. E chegou <strong>Neto Moura</strong>, de 30 anos, o jogador com mais partidas na história do Mirassol, com 200 jogos, segundo o ge. Pelo Transfermarkt, ele soma 126 jogos de Série A e jogou 143 vezes como volante e 110 como meia central: serve ao primeiro e ao segundo homem do meio. Miguel Contiero, de 21 anos, completa o setor.</p>
<p>Mais à frente estão <strong>Diego Galo</strong> e <strong>Tavinho</strong>, ambos com contrato até 2028, e Hector, de 21 anos. E chegou o nome mais experiente do elenco: <strong>Eduardo</strong>, de 37 anos, artilheiro do Mirassol em 2026, com 11 gols em 44 jogos, campeão da Libertadores e do Brasileirão pelo Botafogo em 2024. Pelos números do Transfermarkt, são 621 jogos e 162 gols na carreira, um gol a cada 256 minutos, marca rara para um meia.</p>
<ul>
  <li><strong>Ponto forte:</strong> o meio campeão foi mantido e ganhou rodagem de Série A.</li>
  <li><strong>Atenção:</strong> falta o meia de último passe que Rômulo era. Eduardo é finalizador mais que armador, e vai fazer 38 anos durante a temporada.</li>
</ul>

<h3>Ataque: onde a reformulação mais pesou</h3>
<p>Dos 15 jogadores que deixaram o clube, sete são atacantes, segundo o Placar do Mercado do portal. Para a frente, chegaram dois:</p>
<ul>
  <li><strong>Perotti</strong> (29 anos, ex-Sport): centroavante de área, fez 15 gols na Série B de 2026 e 18 na temporada pelo Sport, segundo o MeuSport. Um deles foi contra o próprio Tigre, na Ilha do Retiro. Assinou pré-contrato para 2027 e 2028.</li>
  <li><strong>Carlos Eduardo</strong> (30 anos, ex-Mirassol): joga pelos lados ou de referência. No Mirassol, fez 62 jogos, com 4 gols e 7 assistências, segundo a Gazeta Esportiva e o ogol. Foi campeão da Sul-Americana de 2021 pelo Athletico-PR.</li>
</ul>
<p>Do grupo campeão ficaram <strong>Ronald Barcellos</strong>, que renovou, <strong>Reidiney</strong>, titular na final da Série B, e Jardiel, de 21 anos. <strong>Leleti</strong>, atacante da FURIA na Kings League, treina com o elenco, também sem contrato ou inscrição divulgados.</p>
<p>O mercado ainda vai mexer no setor. O alvo principal é <strong>Gui Negão</strong>, de 19 anos, do Corinthians. Segundo a Itatiaia e o ge, os clubes alinharam um empréstimo de uma temporada. Mas o ge informou que o Erzurumspor, da Turquia, vai propor um empréstimo de seis meses com opção de compra, e o ogol cita também o interesse do Konyaspor. O comentarista Magrão, da Band, falou num prazo até 4 de janeiro para o Corinthians decidir. Montemor já tinha avisado ao portal: "A gente deve trazer dois centroavantes".</p>

<h2>As três formações possíveis para 2027</h2>

<p>Com o elenco de hoje, o portal desenhou três caminhos para Enderson. São exercícios a partir do que o técnico já usou, e não escalações divulgadas pelo clube.</p>

<div class="m-painel">
  <h3>1. O 4-3-3 do título, com caras novas</h3>
  <p class="m-ficha">Jordi; Madson, Eduardo Brock, Jefferson Maciel e Marcelo Hermes; Léo Naldi, Luís Oyama e Matheus Bianqui; Carlos Eduardo, Perotti e Diego Galo.</p>
  <p class="m-ficha-tec">Exercício do portal. Bianqui depende da permanência, encaminhada segundo o ge.</p>
  <p>É o caminho da continuidade. O meio campeão fica intacto, e as mudanças estão onde o elenco perdeu: Perotti no lugar de Robson e Carlos Eduardo aberto, como Vinícius Paiva fazia. Diego Galo repete a função da final da Série B, partindo do lado para dentro.</p>
</div>

<div class="m-painel">
  <h3>2. O 4-2-3-1 com Eduardo de camisa 10</h3>
  <p class="m-ficha">Jordi; Madson, Lucas Ribeiro, Eduardo Brock e Sander; Neto Moura e Léo Naldi; Carlos Eduardo, Eduardo e Matheus Bianqui; Perotti.</p>
  <p class="m-ficha-tec">Exercício do portal com os jogadores do elenco atual.</p>
  <p>É o desenho que mais aproveita os reforços do Mirassol. Neto Moura e Naldi protegem a defesa, e Eduardo joga atrás do centroavante, perto da área, onde fez a temporada de artilheiro. Bianqui, que chega bem na área, vira meia pela esquerda. O custo é físico: o time perde um homem de marcação no meio.</p>
</div>

<div class="m-painel">
  <h3>3. O 4-4-2 compacto, para jogar fora contra os grandes</h3>
  <p class="m-ficha">Jordi; Madson, Jefferson Maciel, Lucas Ribeiro e Marcelo Hermes; Luís Oyama e Neto Moura; Eduardo e Tavinho; Carlos Eduardo e Perotti.</p>
  <p class="m-ficha-tec">Exercício do portal, a partir do 4-4-2 que Enderson usou em 2025.</p>
  <p>É a versão mais defensiva, com duas linhas de quatro, e a receita da semifinal de 2026: deixar o adversário com a bola e sair rápido. A dupla de frente combina o centroavante de área com um atacante que sabe abrir espaço pelos lados.</p>
</div>

<h2>As vantagens no Paulistão</h2>

<p>O Paulistão de 2027 mantém o formato de 2026, segundo a Gazeta Esportiva: 16 clubes, oito jogos na primeira fase, os oito primeiros vão às quartas de final e os dois últimos caem. Num campeonato tão curto, a largada pesa, e o Tigre tem três trunfos.</p>
<ul>
  <li><strong>Um time que se conhece.</strong> Técnico, goleiro e meio-campo são os mesmos do vice-campeonato paulista de 2026. Num torneio de oito rodadas, entrosamento vale ponto.</li>
  <li><strong>O Jorjão.</strong> Na primeira fase de 2026, o Tigre venceu os quatro jogos em casa, com oito gols marcados e um sofrido, segundo a tabela da FPF. Em 2027, Capivariano e Red Bull Bragantino vêm a Novo Horizonte logo depois da estreia.</li>
  <li><strong>Gente que conhece o interior.</strong> Neto Moura, Eduardo e Carlos Eduardo defenderam o Mirassol e conhecem o calor, os gramados e as viagens do futebol do interior. Só Neto Moura soma 52 jogos de Paulistão, segundo o Transfermarkt.</li>
</ul>
<p>O lado de lá da conta é o calendário: três jogos em oito dias logo depois da pré-temporada, a começar pelo Corinthians, no sábado, 9 de janeiro, às 16h, em Itaquera. E boa parte do time vai fazer o primeiro jogo oficial junto justamente fora de casa.</p>

<h2>As vantagens na Série A</h2>

<p>Na elite, a régua sobe, e o elenco foi montado pensando nisso. A estreia é em casa, contra o Coritiba, em 27 ou 28 de janeiro, pela tabela básica da CBF. O primeiro clássico com o Mirassol está previsto para a 9ª rodada, no Jorjão.</p>
<ul>
  <li><strong>Rodagem de primeira divisão.</strong> Neto Moura tem 126 jogos de Série A. Eduardo foi campeão brasileiro e da Libertadores. Marcelo Hermes e Lucas Ribeiro também já jogaram a elite. Num elenco estreante, é o tipo de experiência que pesa nos jogos grandes.</li>
  <li><strong>Altura na defesa.</strong> Com Jefferson Maciel (1,92 m) e Kauan Alemão (1,86 m) no grupo, a zaga ganha força nas bolas aéreas, que, na leitura do portal, costumam castigar os estreantes na elite.</li>
  <li><strong>Um modelo testado contra os grandes.</strong> O Tigre de Enderson goleou o Palmeiras por 4 a 0 e eliminou Santos e Corinthians no Paulistão de 2026. O time sabe jogar sem a bola.</li>
  <li><strong>Custo baixo.</strong> Os três ex-Mirassol chegaram sem custo de transferência, segundo o ge. Para um clube que, nas palavras de Montemor, tem orçamento muito inferior ao da maioria da Série A, isso deixa margem para fechar o elenco.</li>
</ul>

<h2>Os pontos fracos que o scout não esconde</h2>
<ul>
  <li><strong>Idade em setores-chave:</strong> Eduardo tem 37 anos e Sander, 36. Os dois vão precisar de minutagem controlada num ano com Paulistão, Copa do Brasil e 38 rodadas.</li>
  <li><strong>Criação:</strong> nenhum reforço repete o perfil de Rômulo, de drible e último passe.</li>
  <li><strong>Ataque curto:</strong> saíram oito jogadores de frente, contando Rômulo, e chegaram dois.</li>
  <li><strong>Cartões:</strong> pelo Transfermarkt, Neto Moura tem 95 amarelos na carreira. Num campeonato de pontos corridos, suspensões no meio-campo custam caro.</li>
  <li><strong>Lateral direita:</strong> sem Hereda anunciado, só Madson tem rodagem na posição.</li>
</ul>

<h2>Análise do portal (opinião)</h2>
<p>O elenco do FURIA Novorizontino para 2027 tem uma qualidade rara para um estreante: uma identidade. O Tigre não precisou reinventar o time para subir de divisão. Manteve o técnico, o goleiro e o meio que ganharam a Série B, e foi ao mercado atrás de jogadores para o que saiu, quase sempre com experiência de elite e sem gastar com transferência. É a cartilha que o Mirassol usou para chegar ao 4º lugar da Série A.</p>
<p>Na nossa leitura, o 4-3-3 continua sendo o ponto de partida mais lógico, porque preserva o trio Naldi, Oyama e Bianqui, que é o coração do time. O 4-2-3-1 com Eduardo é a cartada para os jogos em casa, quando o Tigre precisar propor o jogo. E o 4-4-2 compacto é o seguro para Itaquera e para as visitas aos grandes da Série A.</p>
<p>O contraponto precisa ser dito com a mesma franqueza. Um time é tão bom quanto o seu ataque permite, e hoje o Tigre tem um centroavante de área, um atacante de lado e uma lista de nomes em negociação. Sem o segundo centroavante prometido por Montemor e sem um armador, o modelo que fez 67 gols na Série B corre o risco de virar um time sólido que marca pouco. A boa notícia é que ainda há tempo: o mercado de começo de ano costuma esquentar depois do Natal, e o caso Gui Negão deve se resolver até 4 de janeiro.</p>

<h2>O que falta até a estreia</h2>
<ol class="m-linha">
  <li><time>02.01</time><div><b>Copinha</b>A base do Tigre estreia na Copa São Paulo de Futebol Júnior.</div></li>
  <li><time>04.01</time><div><b>Prazo de Gui Negão</b>Data citada na Band para o Corinthians decidir entre o empréstimo ao Tigre e as propostas da Turquia.</div></li>
  <li><time>09.01</time><div><b>Corinthians x FURIA Novorizontino</b>Estreia no Paulistão, às 16h, em Itaquera, segundo a tabela detalhada da FPF.</div></li>
  <li><time>12.01</time><div><b>Primeiro jogo em casa</b>FURIA Novorizontino x Capivariano, às 19h, no Jorjão.</div></li>
  <li><time>27/28.01</time><div><b>A primeira Série A</b>FURIA Novorizontino x Coritiba, no Jorjão, pela tabela básica da CBF.</div></li>
</ol>

<p>Quem chegou, quem saiu e quem está em negociação aparece no <a href="/mercado">Placar do Mercado</a>. O balanço do mercado está na matéria sobre a <a href="/noticias/mercado-furia-novorizontino-virada-do-ano-oito-reforcos-quinze-saidas-falta-ataque">virada do ano</a>, e o elenco por contrato, no <a href="/noticias/elenco-furia-novorizontino-2027-setor-por-setor">raio-x setor por setor de 20 de dezembro</a>. Para montar o seu time com este elenco, entre no <a href="/tigre-fc">Tigre FC</a>.</p>

<p class="m-credito">Fontes: anúncios oficiais do FURIA Novorizontino (14/12 a 22/12); Placar do Mercado do Portal O Novorizontino (23/12); Edgard Montemor, em entrevista exclusiva ao portal; Tudo Sobre Paulista (escalação e esquema de Criciúma 0 x 1 Novorizontino, 14/11/2026); Livescore (16/07/2026); Carolina Bertazzi, no X (08/11/2025); Agência Futebol Interior (semifinal do Paulistão, 28/02/2026); Correio (recorde de Enderson Moreira); Sofascore (números da Série B 2026); ge (Bianqui, 21/12; Kauan Alemão, 21/12; trio do Mirassol, 23/12; Gui Negão, 23/12); ogol (Gui Negão, 23/12); Itatiaia (Lucas Ribeiro e Gui Negão); Band, Os Donos da Bola (21/12); Boa Informação (Léo Naldi); MeuSport (Perotti); Gazeta Esportiva e ogol (Carlos Eduardo; formato do Paulistão 2027); Transfermarkt (Neto Moura, Eduardo, Kauan Alemão); FPF (Paulistão 2026 e tabela de 2027); CBF (tabela básica da Série A 2027, 19/12). Escalações e notas por setor: análise do Portal O Novorizontino. Arte de capa: Portal O Novorizontino, com fotos de divulgação do FURIA Novorizontino.</p>
`;

const SILENCIO_TROVAO = `
<p class="m-credito">Análise de bastidor · Informações do site oficial do FURIA Novorizontino, do ge, da Itatiaia, do Terra, do Lance!, da Gazeta Esportiva, da Central da Toca e da entrevista do presidente ao Vox Sports (Vox FM) · Fotos: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino</p>

<p>Desde <strong>22 de dezembro</strong>, quando anunciou o meia <a href="/elenco/eduardo">Eduardo</a>, o <strong>FURIA Novorizontino</strong> não oficializou mais nenhum reforço. O site do clube também não publica nada desde aquela terça-feira. São quatro dias de silêncio em pleno mercado da bola, a 14 dias da estreia no Paulistão, contra o Corinthians, em Itaquera, e com pelo menos três contratações prometidas pelo próprio presidente.</p>

<p>Para quem acompanha o Tigre todos os dias, o contraste é grande. Na segunda quinzena de dezembro, o clube anunciou um reforço atrás do outro. Depois, nada. O Portal O Novorizontino conferiu o site oficial, o noticiário dos últimos dias e as falas mais recentes da diretoria para entender o que está parado, o que está em aberto e por que essa calmaria tem cara de véspera. É uma análise: o que tem fonte está atribuído a ela, e o que é leitura do portal está identificado como opinião.</p>

<div class="m-stats">
  <div><b>4</b><span>dias sem anúncio oficial</span></div>
  <div><b>8</b><span>chegadas oficiais até aqui</span></div>
  <div><b>+3</b><span>reforços prometidos, no mínimo</span></div>
  <div><b>14</b><span>dias para a estreia</span></div>
</div>

<h2>O último barulho e o silêncio depois dele</h2>
<p>A sequência de dezembro foi intensa. Segundo os anúncios oficiais do clube, chegaram o zagueiro Jefferson Maciel e o atacante Carlos Eduardo, o zagueiro Lucas Ribeiro, o lateral Marcelo Hermes, o centroavante Perotti além da volta do zagueiro Kauan Alemão, do Athletico-PR. Na reta final, o volante Neto Moura foi anunciado na noite de 21 e o meia Eduardo, em 22. São oito chegadas no <a href="/mercado">Placar do Mercado</a> do portal.</p>
<p>A última notícia publicada no site oficial é de 22 de dezembro, às 16h38: a tabela do Paulistão e a estreia na Série A, contra o Coritiba, no Jorjão, prevista para 27 ou 28 de janeiro. Antes dela, o clube tinha publicado o encerramento do projeto social Tigres em Ação (21/12) e os exames cardiológicos do elenco (20/12). Desde então, nenhuma linha nova.</p>
<p>Fora do clube, o noticiário também esfriou. Na busca feita pelo portal na manhã deste sábado (26), o único texto novo sobre o Tigre nas últimas 48 horas era um perfil do zagueiro Patrick publicado pelo Lance!, que já o trata como reforço do São Paulo. O portal não encontrou comunicado do clube sobre folga de Natal no período.</p>

<ol class="m-linha">
  <li><time>16.12</time><div><b>Reapresentação</b>O elenco volta ao CT, e o clube confirma a volta de Kauan Alemão e a chegada de Perotti.</div></li>
  <li><time>19.12</time><div><b>A meta de Montemor</b>Ao ge, o executivo fala em "11 a 12 nomes" para 2027.</div></li>
  <li><time>21.12</time><div><b>Neto Moura</b>Anúncio oficial às 21h, no Instagram do clube.</div></li>
  <li><time>22.12</time><div><b>Eduardo e o presidente</b>O meia é anunciado, e Genilson Rocha Santos promete pelo menos mais três reforços.</div></li>
  <li><time>23 a 26.12</time><div><b>Silêncio</b>Nenhum anúncio oficial e nenhuma notícia nova no site do clube.</div></li>
</ol>

<h2>O que a diretoria prometeu antes de silenciar</h2>
<p>O silêncio chama atenção justamente porque veio depois de promessas. Na terça-feira (22), ao programa <strong>Vox Sports</strong>, da Vox FM, de Novo Horizonte, o presidente <strong>Genilson Rocha Santos</strong> disse que viriam "pelo menos mais três contratações nesse início", sem dar nomes. Na mesma entrevista, falou de Gui Negão como o nome "mais próximo de ser o verdadeiro" e brincou com a data.</p>

<blockquote class="m-citacao">"Quem sabe é o presente de Natal." Genilson Rocha Santos, presidente do FURIA Novorizontino, ao Vox Sports, em 22/12</blockquote>

<p>O Natal passou sem o presente. Três dias antes, em 19 de dezembro, o executivo de futebol <strong>Edgard Montemor</strong> já tinha dito ao ge que o clube deve chegar a "11 a 12 nomes, nessa faixa", e que não podia "cravar". A conta tem duas leituras. O ge escreveu que seriam mais de dez reforços além dos já apresentados. O portal, no <a href="/noticias/mercado-furia-novorizontino-virada-do-ano-oito-reforcos-quinze-saidas-falta-ataque">balanço do mercado na virada do ano</a>, fez a conta mais conservadora: com oito anunciados, faltariam de três a quatro. Nas duas leituras, a fila ainda não terminou.</p>
<p>Montemor também disse ao ge que o clube vai reforçar o departamento de futebol, com um analista de dados e "mais um ou dois profissionais muito importantes", e que já mexe no refeitório e na academia do CT. Em entrevista exclusiva ao portal, o executivo tinha falado na busca por <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">dois centroavantes</a>. Só um, Perotti, chegou.</p>

<h2>Os três reforços prometidos: onde o trovão pode cair</h2>
<p>Juntando o que a diretoria disse e o que a imprensa apurou, há pelo menos cinco frentes em aberto. Nenhuma delas tem assinatura ou anúncio oficial até a publicação desta matéria.</p>

<table class="m-tabela">
  <thead><tr><th>Frente</th><th>O que se sabe</th><th>Status</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td><b>Gui Negão</b> (atacante, Corinthians)</td><td>Termos alinhados com o Tigre, segundo o ge; Corinthians avalia propostas, segundo a Itatiaia</td><td>Em negociação</td></tr>
    <tr><td><b>Zagueiro</b> para o lugar de Patrick</td><td>Presidente diz que o departamento de mercado já busca o nome</td><td>Sem nome</td></tr>
    <tr><td><b>Hereda</b> (lateral-direito, CRB)</td><td>Encaminhado, segundo ge, Placar e Lucas Rossafa (15/12)</td><td>Em negociação</td></tr>
    <tr><td><b>Yago Felipe</b> e <b>David Braga</b></td><td>Yago encaminhado, segundo o ogol (08/12); conversas com o Remo por Braga, segundo O Liberal (11/12)</td><td>Em negociação</td></tr>
    <tr><td><b>Vinícius</b> (atacante, Náutico)</td><td>"Ainda tem coisas em aberto", disse o presidente em 22/12</td><td>Em negociação</td></tr>
  </tbody>
</table>

<h3>Gui Negão, a novela que segura o mercado</h3>
<p>É o caso que mais explica o silêncio. Segundo o ge, em 21 de dezembro o Tigre acertou com o Corinthians os termos do empréstimo do atacante de 19 anos: cerca de R$ 1 milhão pela cessão e salários pagos integralmente pelo clube do interior. A Gazeta Esportiva acrescentou que o Novorizontino receberia 15% de uma eventual venda durante o empréstimo. Segundo o Terra, o empréstimo vai até o fim de 2027 e não tem opção de compra.</p>
<p>O que travou foi a Turquia. Segundo a Itatiaia, o Erzurumspor formalizou proposta em 22 de dezembro, de empréstimo por seis meses com opção de compra de 3,5 milhões de euros. O Konyaspor sinalizou que faria uma oferta formal até sexta-feira (25). A mesma reportagem, publicada na véspera de Natal, diz que o Corinthians tem em mãos propostas do Internacional, do FURIA Novorizontino e do Erzurumspor, e que o clube paulista "vê com bons olhos" manter o jogador, por ter poucas opções no ataque. O Tigre, ainda segundo a Itatiaia, chegou a ter acordo verbal pelo empréstimo.</p>
<p>Ou seja: a decisão hoje está no Parque São Jorge, não em Novo Horizonte. Se o Corinthians liberar e o jogador escolher o Tigre, o anúncio vai ser o maior barulho do mercado aurinegro até aqui. Se não liberar, a diretoria vai precisar partir para outro nome no ataque. Os detalhes da negociação estão em <a href="/noticias/gui-negao-erzurumspor-turquia-disputa-furia-novorizontino">Gui Negão: time turco entra na briga</a>.</p>

<h3>A zaga sem Patrick</h3>
<p>A saída do zagueiro é a outra peça que ainda vai fazer barulho, nos dois sentidos. O presidente disse ao Vox Sports que a venda ao São Paulo está "tudo concretizado, só não tá assinado", depois de resolver diretamente com o presidente da Portuguesa, que tem um percentual do atleta. Segundo o blog do Jorge Nicola, no R7, o São Paulo aceitou pagar R$ 7,3 milhões. O anúncio do São Paulo ainda não saiu, mas o Lance! publicou nesta manhã um perfil do jogador já como "reforço do São Paulo".</p>
<p>Quando a saída for oficializada, a diretoria vai ter uma vaga a preencher. Genilson disse que a ideia é trazer "um outro zagueiro" para disputar posição com Eduardo Brock, Jefferson Maciel e Lucas Ribeiro.</p>

<h3>O nome "midiático" e o camisa 10</h3>
<p>Na mesma entrevista, o presidente foi perguntado sobre um jogador "midiático" ligado à FURIA. "Tem a possibilidade", respondeu, mas disse que o atleta "precisa ter a sua utilidade" e se encaixar no grupo. "É algo que tá sendo trabalhado", completou, sem dar nomes. O portal não apurou quem seria e não vai especular sobre isso.</p>
<p>Sobre o camisa 10, Genilson contou que o técnico <strong>Enderson Moreira</strong> disse que não há pressa depois da chegada de Eduardo. O clube chegou a trabalhar um nome que "não andou" e só vai trazer alguém que "verdadeiramente se encaixe".</p>

<h2>Por que o silêncio não é só do Tigre</h2>
<p>Há uma explicação simples para parte da calmaria: é a semana do Natal. Contratos dependem de diretorias, empresários, advogados e, às vezes, de clubes estrangeiros, e a véspera de Natal e o próprio dia 25 tiram quase todo mundo da mesa. Em 24 de dezembro, a Central da Toca, site de notícias do Cruzeiro, listou os reforços dos clubes da Série A e resumiu o momento: as movimentações ainda são "tímidas".</p>
<p>O próprio presidente indicou que parte da espera tem data. Segundo ele, Neto Moura se apresenta em <strong>26 de dezembro</strong>, e Eduardo e Carlos Eduardo, "no início, ali dia 2", por causa do calendário estendido do Mirassol na Série A. Rômulo, que voltou ao Palmeiras, depende de uma decisão do clube paulista até <strong>6 de janeiro</strong>, dia da reapresentação alviverde, ainda segundo Genilson. O Tigre tem 30% do jogador, segundo o presidente.</p>

<div class="m-painel">
  <h3>O relógio do Tigre até a estreia</h3>
  <p><b>26/12</b> · Neto Moura se apresenta, segundo o presidente</p>
  <p><b>02/01</b> · Eduardo e Carlos Eduardo chegam ao CT, segundo o presidente</p>
  <p><b>04/01</b> · Estreia na Copinha, contra o Bahia, em Jaú</p>
  <p><b>06/01</b> · Prazo do Palmeiras para definir o futuro de Rômulo</p>
  <p><b>09/01</b> · Corinthians x FURIA Novorizontino, 16h, em Itaquera</p>
  <p><b>12/01</b> · Estreia no Jorjão, contra o Capivariano, 19h</p>
</div>

<h2>A base também entra em cena</h2>
<p>Enquanto o profissional espera reforços, a base vai fazer barulho primeiro. Segundo a tabela do site oficial, o Tigre estreia na Copa São Paulo de Futebol Júnior em <strong>4 de janeiro</strong>, contra o Bahia, no Estádio Zezinho Magalhães, em Jaú. Depois enfrenta o XV de Jaú, em 7 de janeiro, e o Ji-Paraná, em 10 de janeiro, no mesmo estádio. É a primeira Copinha com o nome FURIA Novorizontino e uma vitrine para quem pode subir ao elenco da Série A.</p>

<h2>O que o silêncio pode estar escondendo</h2>
<p>Há quem leia a quietude como sinal de problema. Para esse lado, quatro dias sem anúncio, depois de uma promessa de "presente de Natal", mostram que a negociação mais importante emperrou e que o clube não tem um plano B pronto. O argumento tem fatos a seu favor: o Corinthians, segundo a Itatiaia, considera manter Gui Negão, e há clubes turcos com dinheiro maior na mesa.</p>
<p>Há quem leia o contrário. Para esse lado, o silêncio é método. A diretoria anunciou reforço atrás de reforço em dezembro, sem vazamento de valores e com o presidente evitando citar alvos. Em 22 de dezembro, Genilson disse que trabalha "mais em encontrar e fechar com a pessoa certa" do que em fazer volume. O mesmo clube que contratou três jogadores do Mirassol sem custo de transferência, segundo o ge, prefere fechar antes de falar.</p>
<p>E há a leitura do calendário: com Eduardo e Carlos Eduardo chegando só em 2 de janeiro e a estreia em 9, a pré-temporada ainda tem uma semana inteira de trabalho com o elenco completo. Anunciar reforços entre o Natal e o Ano-Novo nunca foi garantia de nada no futebol brasileiro.</p>

<h2>Análise do portal (opinião)</h2>
<p>O silêncio de agora é diferente do silêncio de quem não tem o que dizer. A diretoria do FURIA Novorizontino falou muito até 22 de dezembro: prometeu três reforços, disse que procura um zagueiro, falou em dois centroavantes e deixou no ar um nome com apelo de marca. Quem promete tanto em público e depois fica quieto, em geral, está esperando a assinatura para falar de novo.</p>
<p>O ponto sensível é o ataque. Das oito chegadas, só Perotti é centroavante de origem, e o Tigre perdeu Robson, Nicolas Careca, Carlão e Pedro Zenatti, entre outros, como mostra o Placar do Mercado. A resposta para Gui Negão vai definir o tamanho do próximo anúncio: se vier o atacante do Corinthians, é o trovão que a torcida espera. Se não vier, a diretoria vai ter poucos dias para achar outro nome antes de Itaquera.</p>
<p>Pelo calendário, a janela mais provável para o barulho voltar é a primeira semana de janeiro, entre a chegada de Eduardo e Carlos Eduardo ao CT, no dia 2, e a estreia, no dia 9. Até lá, cada dia sem anúncio aumenta a expectativa. E, em Novo Horizonte, a torcida já aprendeu que silêncio na sala da diretoria costuma vir antes de foto nova com a camisa aurinegra.</p>

<p>Todas as chegadas, saídas e negociações, com o status de cada uma, estão no <a href="/mercado">Placar do Mercado 2027</a>. No <a href="/tigre-fc">Tigre FC</a>, o jogo do portal, a escalação para Corinthians x FURIA Novorizontino já está aberta.</p>

<p class="m-credito">Fontes: site oficial do FURIA Novorizontino (posts de 18, 20, 21 e 22/12/2026 e tabela da Copinha); anúncios oficiais do clube (Perotti e Kauan Alemão em 16/12, Neto Moura em 21/12 e Eduardo em 22/12); entrevista do presidente Genilson Rocha Santos ao Vox Sports, da Vox FM (22/12); ge (19/12, Edgard Montemor; 21/12, Gui Negão; 23/12, trio ex-Mirassol sem custo); Itatiaia (24/12, propostas por Gui Negão); Terra (22/12); Gazeta Esportiva; blog do Jorge Nicola, no R7 (20/12); Lance! (26/12); Central da Toca (24/12); ge, Placar e Lucas Rossafa (Hereda); ogol (Yago Felipe); O Liberal (David Braga). Análise e opinião: Portal O Novorizontino. Fotos: Divulgação/FURIA Novorizontino. Arte: Portal O Novorizontino.</p>
`;

const ROMULO_ESPERANCA = `
<p class="m-credito">Mercado · Informações da entrevista do presidente Genilson Rocha Santos ao NewsFut (25/12) e à rádio Futebol Energia 97 (22/12), do Palmeiras Online, da CartaCapital, do ge, do site oficial do FURIA Novorizontino e da Gazeta Digital · Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino</p>

<p>O presidente do <strong>FURIA Novorizontino</strong>, <strong>Genilson Rocha Santos</strong>, não desistiu de <strong>Rômulo</strong>. Em entrevista ao canal <strong>NewsFut</strong>, publicada no YouTube na sexta-feira (25), ele disse que o meia "sempre será bem-vindo" em Novo Horizonte e que espera que o Palmeiras, dono do contrato, olhe "com bons olhos" uma nova volta do camisa 10 do acesso, a não ser que apareça uma grande venda.</p>

<p>A fala reacende uma história que parecia encerrada. Em 18 de dezembro, o executivo de futebol Edgard Montemor tinha dito no site oficial do clube que "a gente perdeu ali o Rômulo que tem contrato com o Palmeiras". Uma semana depois, o presidente deixa claro que a porta continua aberta. O portal reuniu o que Genilson disse nas duas últimas entrevistas, o que a imprensa do Palmeiras publicou e os números do jogador para explicar por que a esperança ainda faz sentido, e o que pode acabar com ela. É especulação de mercado: tudo o que tem fonte está atribuído, e a leitura do portal aparece identificada como análise.</p>

<div class="m-stats">
  <div><b>18</b><span>gols em 2026, segundo o ge</span></div>
  <div><b>13</b><span>assistências na temporada</span></div>
  <div><b>2028</b><span>fim do contrato com o Palmeiras</span></div>
  <div><b>6/1</b><span>reapresentação do Palmeiras, prazo citado pelo presidente</span></div>
</div>

<h2>O que o presidente disse no NewsFut</h2>
<p>A entrevista foi gravada durante a Confut Nordeste 2026, no Recife Expo Center, e tem pouco mais de 26 minutos. O assunto Rômulo surgiu quando o entrevistador lembrou a final do Paulistão, em março, e perguntou se Genilson tentaria de novo ter o meia no Tigre. A resposta foi imediata: "É claro".</p>
<p>Em seguida, o presidente explicou como enxerga a situação do jogador hoje. Segundo ele, Rômulo é "metade do Palmeiras, metade do Novo Horizontino": o vínculo federativo pertence ao clube paulistano, mas o Tigre manteve uma parte dos direitos econômicos quando vendeu o meia, em 2024.</p>

<blockquote class="m-citacao">"O Novo Horizontino hoje mostrou que, no Novo Horizontino, o Rômulo sempre será bem-vindo e ele sempre vai conseguir ser projetado e valorizado." Genilson Rocha Santos, presidente do FURIA Novorizontino, ao NewsFut</blockquote>

<p>O argumento central é a vitrine. "E agora a nossa vitrine ficou melhor ainda, né? Nós temos um Paulistão e um Brasileiro de Série A. Se Rômulo repete o que ele fez esse ano numa Série A, todo mundo ganha com isso", disse. Para Genilson, a volta de 2025 já foi um bom negócio para os dois lados: o Palmeiras recuperou um jogador valorizado, e o Tigre teve o seu principal criador na campanha do título.</p>
<p>O presidente também fez questão de lembrar a relação entre os clubes. "Espero que novamente o Palmeiras aí, se não tiver uma grande negociação, né? Mas no mínimo eles vão nos olhar com bons olhos. Somos parceiros, somos equipes aí parceiras e amigas", afirmou. As frases foram conferidas pelo portal na legenda em português do vídeo do NewsFut, gerada automaticamente pelo YouTube, e podem ter pequenas diferenças em relação à fala exata.</p>

<h2>"Um filho de volta": o resgate de 2025</h2>
<p>Na mesma resposta, Genilson contou como enxergou a primeira volta do jogador. Segundo ele, Rômulo vivia "um momento da carreira preocupante": não tinha conseguido sequência no Palmeiras, também não tinha se firmado no Ceará e estava "perdendo a confiança". "O Novo Horizontino trouxe, vamos dizer assim, um filho de volta, onde ele se sentiu em casa, se sentiu acolhido", disse.</p>
<p>O presidente admitiu que a recuperação não foi imediata. "Num primeiro momento, demorou um pouco para adquirir a melhor condição dele, mas uma vez que adquiriu, todos ganhamos", afirmou. A frase resume bem a trajetória do meia, que voltou a Novo Horizonte em agosto de 2025 e terminou 2026 como o jogador mais decisivo do Tigre.</p>

<ol class="m-linha">
  <li><time>2019</time><div><b>A chegada</b>Depois de passar pela base de União São João, Independente de Limeira e Matonense, Rômulo chega ao Novorizontino para o sub-20.</div></li>
  <li><time>2021</time><div><b>Acesso à Série B</b>Já no time principal, participa da campanha do acesso da Série C para a Série B, segundo a Gazeta Digital.</div></li>
  <li><time>2023</time><div><b>O primeiro grande ano</b>São 51 jogos, 11 gols e nove assistências, e o Tigre bate na trave do acesso à Série A.</div></li>
  <li><time>Fev/2024</time><div><b>A venda</b>O Palmeiras anuncia a contratação até o fim de 2028. Na época, o clube paulistano ficou com 70% dos direitos econômicos, segundo a Gazeta Digital.</div></li>
  <li><time>2025</time><div><b>Sem espaço</b>Com poucos jogos no Palmeiras, é emprestado ao Ceará em fevereiro e perde espaço no meio do ano. Em agosto, volta a Novo Horizonte, também por empréstimo.</div></li>
  <li><time>2026</time><div><b>O auge</b>Meia da seleção do Paulistão, campeão da Série B e dono de 18 gols e 13 assistências no ano, segundo o ge.</div></li>
  <li><time>Dez/2026</time><div><b>Fim do empréstimo</b>O vínculo com o Tigre termina, e o jogador fica à disposição do Palmeiras para 2027.</div></li>
</ol>

<h2>O camisa 10 que carregou o Tigre em 2026</h2>
<p>Os números explicam a insistência do presidente. Segundo o ge, Rômulo fechou 2026 com <strong>18 gols e 13 assistências</strong>, o melhor ano da carreira. Só na Série B, foram 12 gols e dez passes para gol na campanha do título inédito. A CartaCapital, em texto publicado neste sábado (26), registra os mesmos 18 gols e 13 assistências, em 50 partidas.</p>
<ul>
  <li><b>Paulistão:</b> foi escolhido para a seleção do campeonato. Até a final, tinha cinco gols e três assistências, pelos números da FPF. Marcou o primeiro gol na vitória por 2 a 1 sobre o Santos, nas quartas, e deu o passe que começou a jogada do gol de Mayk contra o Corinthians, na semifinal.</li>
  <li><b>Série B:</b> 12 gols e dez assistências, segundo o ge, numa parceria marcante com o atacante Robson, que também deixou o clube.</li>
  <li><b>Temporada:</b> 18 gols e 13 assistências, ou 31 participações diretas em gols.</li>
</ul>
<p>Depois do título, contra o Criciúma, o próprio jogador já tinha deixado o futuro em aberto. "Realmente pode ser que sim, que seja meu último jogo, mas também pode ser que não. A gente não sabe, vamos ver o que acontece", disse ao ge, em 15 de novembro. "É um clube que vou guardar no coração para sempre."</p>

<h2>A final que ficou sem ele</h2>
<p>A pergunta do NewsFut tocou numa ferida da torcida. Na final do Paulistão de 2026, contra o próprio Palmeiras, Rômulo só poderia jogar se o Novorizontino pagasse uma multa prevista no contrato de empréstimo. Segundo Genilson contou ao ge em 2 de março, a cláusula previa R$ 1 milhão por jogo, ou R$ 2 milhões pelas duas partidas.</p>
<p>O Palmeiras avisou que não abriria mão do valor, e o presidente, na época, tratou o assunto com elegância. "Contrato é para ser cumprido e honrado. Quem dera todos tivessem esse posicionamento", disse ao ge. O Tigre perdeu a ida por 1 a 0, em Barueri, e a volta por 2 a 1, no Jorjão, e ficou com o vice. Agora, ao ser perguntado se tentaria de novo, Genilson não hesitou. A leitura do portal é que a relação com a presidente do Palmeiras, Leila Pereira, segue cordial o bastante para uma nova conversa, mesmo depois daquele episódio.</p>

<h2>Quanto do Rômulo é do Tigre: 30% ou 50%?</h2>
<p>Há uma diferença de números nas falas recentes do próprio presidente, e o portal prefere mostrar as duas. No NewsFut, gravado no Recife e publicado em 25/12, Genilson disse: "direitos econômicos nós temos 50%". Três dias antes, em 22/12, ao programa <strong>Vox Sports</strong>, da Vox FM, de Novo Horizonte, ele tinha falado em 30%: "Tem 30% do Rômulo. Então, se sair, vai ser por um bom motivo".</p>
<p>O número de 30% bate com o que foi publicado na época da venda. Em fevereiro de 2024, a Gazeta Digital informou que o Palmeiras adquiriu 70% dos direitos econômicos do atleta e que o restante seguiu com o Novorizontino. O clube não divulgou nenhuma mudança nesse acordo desde então. Seja qual for o número exato, o ponto do presidente é o mesmo: o Tigre tem uma fatia do jogador e ganha com qualquer valorização dele.</p>

<h2>O que o Palmeiras quer fazer</h2>
<p>Do outro lado, os sinais apontam para uma venda. A CartaCapital, com conteúdo do Esporte News Mundo, publicou neste sábado (26) que a prioridade da diretoria palmeirense é negociar Rômulo em definitivo, para arrecadar recursos e investir em outras contratações, enquanto o Novorizontino gostaria de manter o jogador. Segundo o texto, os números de 2026 valorizaram o meia, mas não devem garantir espaço no elenco de Abel Ferreira.</p>
<p>O nome dele também apareceu numa negociação maior. O Palmeiras tentou contratar o volante Danilo, do Botafogo, e chegou a oferecer dinheiro e os direitos econômicos de Rômulo, segundo a CartaCapital. Na terça-feira (22), porém, Genilson disse ao programa Tempo de Jogo, da rádio Futebol Energia 97, que o meia estava descartado dessa troca, porque as conversas não avançaram, como registrou o Palmeiras Online em 23/12. No mesmo programa, segundo o site, o presidente afirmou que o Novorizontino ainda vai tentar negociar com o Palmeiras a permanência do jogador em 2027.</p>
<p>A versão do Palmeiras, porém, ainda inclui o meia. Na manhã de sábado (26), o Notícias ao Minuto publicou que o clube paulistano ofereceu ao Botafogo 15 milhões de euros mais Rômulo pelo volante, considera que chegou ao limite e não pretende aumentar a proposta. Danilo também tem interessados no exterior, segundo o site. Se o Botafogo recusar, Rômulo fica livre dessa negociação. Se aceitar, o meia vai para o Rio, e a esperança do Tigre acaba ali.</p>
<p>No Vox Sports, também em 22/12, Genilson deu mais detalhes. Ele contou que conversou com o executivo do Palmeiras na véspera, que houve conversas com o Botafogo e propostas dos Estados Unidos que não avançaram, e que o empresário do meia apontou o Novorizontino como preferência. O prazo, segundo ele, é a reapresentação do elenco palmeirense.</p>

<blockquote class="m-citacao">"Se até o dia 6, que é o dia da apresentação do Palmeiras, não tiver nenhuma negociação, ele se apresenta e a partir daí vão procurar no mercado interno." Genilson Rocha Santos, ao Vox Sports, em 22/12</blockquote>

<p>Antes disso, no início de dezembro, outros clubes já tinham aparecido no radar. Segundo a ESPN, o Fluminense sondou a situação do meia, e o Portal do Palestra apontou o Botafogo como observador, como o portal mostrou na matéria <a href="/noticias/romulo-futuro-novorizontino-palmeiras-fluminense">"Rômulo fica?"</a>, de 1º de dezembro. Nenhuma dessas conversas virou proposta oficial anunciada.</p>

<table class="m-tabela">
  <thead><tr><th>Caminho</th><th>O que se sabe</th><th>Status</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td><b>Novo empréstimo ao FURIA</b></td><td>Presidente quer e diz que o empresário prefere o Tigre; Palmeiras não se manifestou publicamente</td><td>Especulação</td></tr>
    <tr><td><b>Venda definitiva</b></td><td>Prioridade do Palmeiras, segundo a CartaCapital (26/12)</td><td>Especulação</td></tr>
    <tr><td><b>Troca por Danilo</b></td><td>Descartado, segundo o presidente (22/12); ainda na proposta do Palmeiras, segundo o Notícias ao Minuto (26/12)</td><td>Em aberto</td></tr>
    <tr><td><b>Estados Unidos e Botafogo</b></td><td>Conversas que não avançaram, segundo o presidente ao Vox Sports</td><td>Sem avanço</td></tr>
    <tr><td><b>Ficar no Palmeiras</b></td><td>Contrato até 2028; reapresentação em 6/1, segundo o presidente</td><td>Indefinido</td></tr>
  </tbody>
</table>

<h2>Por que a esperança não morreu</h2>
<p>Juntando as peças, há três motivos concretos para o torcedor do Tigre ainda sonhar. O primeiro é o calendário. Se o Palmeiras não vender Rômulo até a reapresentação, o clube vai procurar uma solução no mercado interno, como disse o presidente, e um novo empréstimo a um clube da Série A que já conhece o jogador é uma solução natural.</p>
<p>O segundo é a parte dos direitos econômicos. Com 30% ou 50%, o Novorizontino ganha com a valorização do meia. Um ano de Série A bem jogado aumenta o preço para o Palmeiras e para o Tigre ao mesmo tempo. É exatamente o argumento da vitrine que Genilson usou no NewsFut.</p>
<p>O terceiro é o próprio jogador. O empresário apontou o Novorizontino como preferência, segundo o presidente, e Rômulo falou em novembro de quase seis anos de clube e de um sonho realizado. "O Novorizontino abriu as portas para mim, me acolheu, e sempre procurei fazer o meu melhor para retribuir", disse ao ge depois do título.</p>

<h2>O que pode acabar com ela</h2>
<p>A esperança, porém, tem prazo e tem preço. Se aparecer uma proposta grande, o Palmeiras vai vender, e o próprio presidente reconheceu isso ao dizer "se não tiver uma grande negociação". A CartaCapital indica que a venda é a prioridade alviverde, e a janela do mercado brasileiro ainda vai movimentar muitos clubes até o fim de janeiro.</p>
<p>Há também a questão financeira. O Tigre de 2027 tem outra receita, mas Genilson, na mesma entrevista ao NewsFut, defendeu cautela: falou em manter "uma espinha dorsal" e trazer "peças pontuais que também se encaixem dentro daquilo que é a realidade do teu clube". Um empréstimo com salário alto ou com taxa de vínculo pesada pode não caber nessa conta, e nenhum valor foi divulgado por nenhum dos clubes.</p>
<p>Por fim, o elenco não espera. A estreia no Paulistão é no sábado, 9 de janeiro, contra o Corinthians, em Itaquera, só três dias depois da data citada pelo presidente. Mesmo que um acordo saia logo depois da reapresentação, Rômulo dificilmente estaria pronto para o primeiro jogo.</p>

<div class="m-painel">
  <p><b>Em resumo</b></p>
  <ul>
    <li>O presidente quer Rômulo de volta e disse ao NewsFut (25/12) que ele "sempre será bem-vindo".</li>
    <li>O Palmeiras tem o contrato até 2028 e, segundo a CartaCapital (26/12), prioriza vender o meia.</li>
    <li>O prazo citado pelo presidente é 6 de janeiro, dia da reapresentação do Palmeiras.</li>
    <li>O Tigre tem parte dos direitos econômicos: 50%, segundo o presidente em 25/12, ou 30%, segundo ele mesmo em 22/12 e a Gazeta Digital em 2024.</li>
    <li>Não há proposta oficial anunciada por nenhum dos clubes.</li>
  </ul>
</div>

<h2>Análise do portal (opinião)</h2>
<p>Presidente de clube não fala de jogador de outro time à toa, ainda mais duas vezes na mesma semana. Ao repetir em público que Rômulo é bem-vindo e ao lembrar que os clubes são "parceiros e amigos", Genilson faz o que pode fazer sem ferir a negociação: deixa claro ao Palmeiras, ao empresário e ao próprio jogador que o FURIA Novorizontino vai estar pronto se a venda não sair.</p>
<p>A volta de Rômulo também conversaria com o discurso do próprio presidente sobre a Série A. Ele não é um nome caro e consagrado de fora, do tipo que Genilson disse querer evitar. É alguém que conhece o clube, o técnico Enderson Moreira e o jeito de jogar do Tigre, e que já mostrou em 2026 o que rende quando se sente em casa. Para um clube que acabou de perder Robson e que ainda busca peças no ataque, como mostra o <a href="/mercado">Placar do Mercado</a>, seria uma reposição de impacto sem precisar de adaptação.</p>
<p>O mais provável, pelo que se sabe hoje, é que a resposta venha só depois do dia 6. Até lá, a palavra certa é mesmo esperança: não é promessa, não é negociação anunciada, mas também não é um caso encerrado. Se nenhuma proposta grande aparecer na mesa do Palmeiras, o camisa 10 do acesso pode voltar a vestir aurinegro, agora na Série A.</p>

<p>Leia também a <a href="/noticias/genilson-presidente-furia-novorizontino-gui-negao-patrick-romulo-jorjao-vox-sports">entrevista completa do presidente ao Vox Sports</a> e a análise <a href="/noticias/silencio-que-antecede-o-trovao-furia-novorizontino-mercado-reforcos">"o silêncio que antecede o trovão"</a>, sobre os reforços que ainda faltam. No <a href="/tigre-fc">Tigre FC</a>, o jogo do portal, a escalação para Corinthians x FURIA Novorizontino já está aberta.</p>

<p class="m-credito">Fontes: entrevista de Genilson Rocha Santos ao NewsFut, publicada no YouTube em 25/12/2026 e gravada na Confut Nordeste 2026, no Recife (falas conferidas na legenda automática em português do vídeo); entrevista ao programa Tempo de Jogo, da rádio Futebol Energia 97 (22/12/2026), como publicou o Palmeiras Online (23/12/2026); entrevista ao Vox Sports, da Vox FM (22/12/2026); CartaCapital, com Esporte News Mundo (26/12/2026); Notícias ao Minuto (26/12/2026, proposta por Danilo); ge (2/3/2026, multa da final; 15/11/2026, números de 2026 e declarações de Rômulo); site oficial do FURIA Novorizontino (18/12/2026, Edgard Montemor); Gazeta Digital (fevereiro de 2024, venda ao Palmeiras); FPF (números do Paulistão 2026); ESPN e Portal do Palestra (interesse de outros clubes, citados na matéria do portal de 1/12/2026). Análise e opinião: Portal O Novorizontino. Foto: Divulgação/FURIA Novorizontino. Arte: Portal O Novorizontino.</p>
`;

const GUI_NEGAO_FICA = `
<p class="m-credito">Mercado · informações de Bolavip (Time do Povo), Itatiaia, ge, Gazeta Esportiva, R7/Estadão Conteúdo, Timão Web e Band · Foto do jogador: reprodução</p>

<p>O caso <strong>Gui Negão</strong> ganhou no dia de Natal a virada mais forte desde que o FURIA Novorizontino entrou na disputa pelo atacante. O presidente eleito do Corinthians, <strong>Sérgio Janikian</strong>, disse ao canal <strong>Time do Povo</strong> que o jogador de 19 anos vai ficar no clube em 2027. A fala foi publicada pelo <strong>Bolavip</strong> na sexta-feira (25), às 17h30: <em>"Todos que estão especulando sobre nosso atacante estão errados. Gui Negão jogará no Corinthians em 2027"</em>.</p>

<p>Segundo o Bolavip, o presidente eleito garantiu que o camisa 56 não vai ser negociado nesta janela de transferências e vai ficar à disposição do técnico Clarence Seedorf. É uma declaração dada à imprensa, e não um comunicado. <strong>Até a manhã deste domingo (27), nem o Corinthians nem o FURIA Novorizontino tinham publicado nota oficial sobre o atacante.</strong> E há um detalhe de calendário que pesa: Janikian só vai tomar posse em <strong>4 de janeiro de 2027</strong>, segundo o Conselho Deliberativo do clube, em informação do Estadão Conteúdo publicada pelo R7.</p>

<div class="m-stats">
  <div><b>25/12</b><span>dia da fala do presidente eleito</span></div>
  <div><b>4/1</b><span>posse de Janikian</span></div>
  <div><b>3</b><span>propostas na mesa, segundo a Itatiaia</span></div>
  <div><b>9/1</b><span>Corinthians x FURIA Novorizontino</span></div>
</div>
<p class="m-credito">Fala: Bolavip, citando o Time do Povo (25/12, 17h30). Posse: R7/Estadão Conteúdo (23/12). Propostas: Itatiaia (24/12). Jogo: tabela do Paulistão 2027.</p>

<div class="m-painel">
  <h3>Situação em 27/12, de manhã</h3>
  <p><b>O presidente eleito do Corinthians diz que Gui Negão fica em 2027.</b> Antes da fala, a Itatiaia informou que o clube tinha três propostas na mesa, incluindo a do Tigre, e que via com bons olhos a permanência por falta de atacantes. <b>Sem nota oficial</b> de Corinthians ou FURIA Novorizontino. O portal trata a permanência como posição pública da futura diretoria, ainda não como decisão anunciada pelo clube.</p>
</div>

<h2>O que o presidente eleito disse</h2>
<p>A frase veio de um contato do canal Time do Povo com Janikian e foi publicada pelo jornalista Pedro Zanuzzi, do Bolavip. O texto diz que o nome de Gui Negão vinha sendo cotado como um dos próximos a deixar o Corinthians, porque vários contatos de interessados chegaram nos últimos dias. Para o presidente eleito, essas especulações "não condizem com a verdade".</p>
<p>O Bolavip lista os interessados citados nos últimos dias: clubes da Turquia, o Internacional e o FURIA Novorizontino. Segundo o site, as ofertas envolviam empréstimos com opção de compra, e "a falta de opções no setor deve pesar na decisão final pela permanência". O mesmo texto lembra que Yuri Alberto, Lingard, Vitinho e possivelmente Kaio César aparecem como nomes de saída do elenco corintiano para 2027.</p>
<p>A fala correu as redes no mesmo dia. No sábado (26), o 1News, do Correio Braziliense, e o Timão Web repercutiram a declaração, sempre com o Bolavip e o Time do Povo como origem. Nenhum dos dois trouxe fala nova do presidente, do jogador ou dos empresários.</p>

<h2>Por que a palavra de um presidente eleito pesa, mas ainda não fecha o caso</h2>
<p>Janikian foi eleito em novembro para o triênio 2027 a 2029. A posse dele chegou a ser suspensa pela Justiça por causa de questionamentos sobre o processo eleitoral, mas foi liberada. Em 23 de dezembro, a presidência do Conselho Deliberativo confirmou a data: a nova gestão vai assumir o Corinthians em <strong>4 de janeiro</strong>, segundo o R7, com informação do Estadão Conteúdo.</p>
<p>Isso significa que, na prática, quem responde hoje pelos contratos do Corinthians ainda é a gestão que está saindo. A fala de Janikian mostra o que a próxima diretoria vai querer fazer, e ela vai ter a caneta a partir do dia 4. Mas uma declaração a um canal não é um documento, e o mercado ainda vai ficar aberto depois da posse.</p>
<p>A data de 4 de janeiro tem uma coincidência que o torcedor do Tigre já conhece. Em 21 de dezembro, o comentarista Magrão, no programa Os Donos da Bola, da Band, disse que o empréstimo ao Novorizontino só sairia se não chegasse proposta do exterior até 4 de janeiro, segundo o perfil oficial do programa. Agora, o dia que era prazo para uma proposta de fora também vai ser o primeiro dia da gestão que diz que o atacante fica.</p>

<h2>Como o caso chegou até aqui</h2>
<div class="m-linha">
  <p><b>Antes de 21/12</b> O Internacional procura os empresários e oferece empréstimo até o fim de 2027, com Alan Patrick ou Vitinho na negociação, segundo o ge.</p>
  <p><b>21/12, 12h54</b> A Itatiaia publica que o Corinthians deu "ok" para emprestar o atacante ao Tigre por R$ 1 milhão, com salário pago pelo Novorizontino e 15% de vitrine, sem opção de compra.</p>
  <p><b>21/12, 17h17</b> O ge confirma os termos com o FURIA Novorizontino, mas diz que o estafe espera uma oferta da Turquia.</p>
  <p><b>22/12</b> O Erzurumspor, da Turquia, formaliza proposta ao Corinthians, segundo a Itatiaia e a Gazeta Esportiva.</p>
  <p><b>23/12</b> O ge detalha a oferta turca: seis meses de empréstimo, cerca de US$ 100 mil e opção de compra de 3,5 milhões de euros.</p>
  <p><b>24/12, 14h39</b> A Itatiaia informa três propostas na mesa e diz que o Corinthians vê com bons olhos a permanência, pelas poucas opções no ataque.</p>
  <p><b>25/12, 17h30</b> O Bolavip publica a fala de Janikian ao Time do Povo: "Gui Negão jogará no Corinthians em 2027".</p>
  <p><b>4/1</b> Posse da nova diretoria do Corinthians.</p>
  <p><b>9/1, 16h</b> Corinthians x FURIA Novorizontino, na Neo Química Arena, pela primeira rodada do Paulistão.</p>
</div>
<p class="m-credito">Linha do tempo montada pelo portal com as datas publicadas por cada veículo.</p>

<h2>As propostas que estavam na mesa</h2>
<p>Na véspera da fala do presidente eleito, a Itatiaia, em texto de Nikolas Mondadori e Iúri Medeiros, informou que o Corinthians já tinha em mãos três propostas pelo atacante, e que um quarto clube tinha sinalizado uma oferta. Veja o que cada uma oferecia, segundo os veículos:</p>
<table class="m-tabela">
  <thead><tr><th>Clube</th><th>O que oferecia</th><th>Fonte</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td>FURIA Novorizontino</td><td>Empréstimo de um ano, R$ 1 milhão, 100% do salário, 15% de vitrine, sem opção de compra</td><td>Itatiaia e ge (21/12)</td></tr>
    <tr><td>Erzurumspor (Turquia)</td><td>Seis meses de empréstimo, cerca de US$ 100 mil (R$ 567 mil), salário integral, opção de compra de €3,5 milhões (cerca de R$ 21 milhões)</td><td>ge (23/12) e Gazeta Esportiva (23/12)</td></tr>
    <tr><td>Internacional</td><td>Empréstimo com obrigação de compra por metas, com Alan Patrick e Vitinho oferecidos na negociação</td><td>Itatiaia (24/12) e ge (23/12)</td></tr>
    <tr><td>Konyaspor (Turquia)</td><td>Sinalizou que faria oferta formal até 25/12</td><td>Itatiaia (24/12)</td></tr>
  </tbody>
</table>
<p class="m-credito">Valores em real conforme a conversão publicada pelo ge e pela Gazeta Esportiva. Nenhum clube confirmou os números.</p>
<p>A Itatiaia também registrou que o Novorizontino "chegou a ter um acordo verbal" com o Corinthians, mas que o interesse de clubes do exterior travou a negociação. No caso do Inter, segundo a rádio, a conversa esfriou depois que o clube gaúcho contratou um novo camisa 9, mas a oferta seguiu de pé. O portal não encontrou registro, até a manhã deste domingo, de que a proposta do Konyaspor tenha sido formalizada.</p>

<h2>Por que o Corinthians mudou de ideia</h2>
<p>O ponto central é o ataque. Segundo a Itatiaia, depois de liberar Gui Negão para procurar interessados, o Corinthians passou a ver com bons olhos a permanência dele pelas poucas opções no setor ofensivo. A informação foi dada primeiro pelo perfil Identidade Corinthiana e confirmada pela rádio.</p>
<p>A lista explica a preocupação. Segundo a Itatiaia, Yuri Alberto está de saída, Pedro Raul está fechado com o Internacional e Vitinho e Kaio César têm futuro indefinido. Sem Gui Negão, Seedorf começaria o Paulistão com poucas peças para o comando de ataque, e a estreia é justamente contra o FURIA Novorizontino.</p>
<p>A própria Itatiaia, porém, fez uma ressalva no texto de 24 de dezembro: o clube ia analisar as propostas e "pensar também no lado de Gui Negão, que quer mais minutos em campo". A fala de Janikian, um dia depois, deixa de lado essa análise e diz que a decisão está tomada.</p>

<h2>O que o jogador busca: minutos</h2>
<p>Desde o começo, o motivo do empréstimo era tempo de jogo. Revelado na base, Gui Negão ganhou espaço no time principal em 2025, com Dorival Júnior, e perdeu espaço ao longo de 2026, segundo a Gazeta Esportiva. Os números contam essa história:</p>
<div class="m-hud">
  <div class="m-barra"><span>Minutos em 2025</span><i style="width:100%"></i><b>1.262</b></div>
  <div class="m-barra"><span>Minutos em 2026</span><i style="width:82%"></i><b>1.041</b></div>
  <div class="m-barra"><span>Média por jogo em 2025</span><i style="width:100%"></i><b>52,6 min</b></div>
  <div class="m-barra"><span>Média por jogo em 2026</span><i style="width:83%"></i><b>43,4 min</b></div>
</div>
<p class="m-credito">Minutos: dados publicados pelo ge e reproduzidos pelo Timão Web. Médias calculadas sobre 24 jogos em cada temporada.</p>
<table class="m-tabela">
  <thead><tr><th>Recorte</th><th>Jogos</th><th>Como titular</th><th>Gols</th><th>Assistências</th></tr></thead>
  <tbody>
    <tr><td>Pelo Corinthians (total)</td><td>48</td><td>23</td><td>7</td><td>2</td></tr>
    <tr><td>Em 2026</td><td>24</td><td>9</td><td>2</td><td>0</td></tr>
  </tbody>
</table>
<p class="m-credito">Fonte: Itatiaia (24/12) e Gazeta Esportiva (23/12). O Bolavip fala em 26 jogos em 2026; o portal usa os 24 jogos de Itatiaia, ge e Gazeta.</p>
<p>Segundo o ge, os representantes de Gui Negão davam preferência a uma transferência para o exterior. Segundo a Gazeta Esportiva, a possibilidade de uma saída era vista "com bons olhos" pelo estafe, que busca mais minutos. O contrato com o Corinthians vai até junho de 2030, segundo a Gazeta, com multa de R$ 140 milhões para clubes do Brasil, segundo o Meu Timão e a Itatiaia. Até agora, nem o jogador nem os empresários falaram publicamente sobre a declaração do presidente eleito.</p>

<h2>O que muda para o FURIA Novorizontino</h2>
<p>Para o Tigre, a fala de Janikian fecha, ao menos por enquanto, a porta que parecia mais aberta do mercado. Em 21 de dezembro, o Novorizontino era o único interessado com termos alinhados, segundo a Itatiaia e o ge. Seis dias depois, o atacante aparece como peça do Corinthians para 2027, na palavra de quem vai comandar o clube.</p>
<p>O FURIA Novorizontino não comentou a negociação em nenhum momento, nem antes nem depois da fala. Também não há informação pública de que o clube tenha retirado a proposta. Por isso, o portal não pode afirmar que o Tigre desistiu, nem que vai insistir. O que dá para dizer é que, se a posição do presidente eleito se mantiver, o Novorizontino vai precisar de outra solução para o ataque.</p>
<p>Há também o lado financeiro. Na matéria de 22 de dezembro, o portal fez uma projeção do custo do empréstimo para o Tigre, somando os R$ 1 milhão da cessão e o salário publicado pelo Esporte News Mundo: cerca de R$ 3,4 milhões em um ano. Sem o negócio, esse dinheiro vai ficar livre para outra contratação. A conta é uma projeção do portal, e não um número divulgado pelo clube.</p>

<h2>Gui Negão contra o Tigre na estreia</h2>
<p>Se a fala do presidente eleito se confirmar, o primeiro jogo de Gui Negão em 2027 pode ser justamente contra o clube que tentou contratá-lo. O Corinthians vai receber o FURIA Novorizontino no sábado, <strong>9 de janeiro, às 16h</strong>, na Neo Química Arena, pela primeira rodada do Paulistão.</p>
<p>Segundo o Timão Web, que cita nota oficial do clube, o elenco corintiano vai se reapresentar em 2 de janeiro. Ou seja, Gui Negão vai ter sete dias de treino com Seedorf antes do jogo, e a nova diretoria vai assumir cinco dias antes da estreia. Se vai ser titular ou reserva, só o técnico vai responder.</p>

<h2>Pontos de vista</h2>
<div class="m-duo">
  <div>
    <h3>O lado do Corinthians</h3>
    <p>Segurar um centroavante de 19 anos, com contrato longo e multa alta, num elenco que está perdendo atacantes, é uma decisão que faz sentido esportivo. Emprestar para um rival direto na estreia do Paulistão também nunca seria a opção mais confortável para a futura diretoria.</p>
  </div>
  <div>
    <h3>O lado do jogador</h3>
    <p>O estafe queria minutos e preferia o exterior, segundo o ge. Ficar no Corinthians só vai resolver isso se ele de fato entrar mais em campo. Se a minutagem continuar caindo, a conversa sobre empréstimo pode voltar no meio do ano.</p>
  </div>
</div>
<div class="m-duo">
  <div>
    <h3>O lado do FURIA Novorizontino</h3>
    <p>O Tigre fez uma proposta que, segundo a Itatiaia, chegou a ter acordo verbal. Perder o jogador para uma decisão interna do dono do atleta é parte do jogo. O clube não se pronunciou, e o silêncio é coerente com quem nunca tratou o caso em público.</p>
  </div>
  <div>
    <h3>O lado da torcida</h3>
    <p>Para o torcedor do Tigre, a notícia frustra, mas não surpreende quem acompanhou a semana: o atacante vinha valorizando com ofertas da Turquia e do Inter. A boa notícia é que o mercado do Novorizontino não depende de um nome só.</p>
  </div>
</div>

<h2>Os cenários daqui para frente</h2>
<p>O portal vê três caminhos possíveis. São leituras do portal com base no que foi publicado, e não informações de bastidor:</p>
<ol>
  <li><b>Fica e joga.</b> É o cenário que o presidente eleito descreveu. Gui Negão se reapresenta em 2 de janeiro, entra na rotação de Seedorf e pode até enfrentar o Tigre no dia 9.</li>
  <li><b>Fica agora e o assunto volta mais tarde.</b> Se os minutos não aparecerem, um empréstimo pode voltar à mesa numa janela futura. O contrato até 2030 dá tempo ao Corinthians para esperar.</li>
  <li><b>Reviravolta.</b> Uma proposta muito alta do exterior, com opção ou obrigação de compra, mudaria a conta financeira de um clube que, segundo o ge, vive atrasos salariais. Hoje, nada indica esse caminho, e a fala do presidente vai no sentido contrário.</li>
</ol>
<p>Em nenhum dos três cenários o retorno ao FURIA Novorizontino aparece como provável no curto prazo, a não ser que a nova diretoria mude de posição.</p>

<h2>Análise do portal</h2>
<p>A fala de Janikian é a informação mais forte até agora sobre o futuro de Gui Negão, porque vem de quem vai decidir. Mas ela tem três limites que o torcedor precisa conhecer. Primeiro, foi dada a um canal, e não em nota oficial. Segundo, quem fala ainda não tomou posse. Terceiro, o próprio Corinthians, segundo a Itatiaia, ainda estava analisando propostas um dia antes.</p>
<p>Para o FURIA Novorizontino, o caso deixa uma lição de mercado: um empréstimo sem opção de compra é barato, mas deixa o Tigre na mão de quem é dono do jogador. Quando surgiram propostas com dinheiro de compra, e quando o Corinthians percebeu que estava sem atacantes, a oferta do Novorizontino perdeu força, mesmo com os termos alinhados.</p>
<p>O portal vai seguir acompanhando. Se o Corinthians ou o FURIA Novorizontino se pronunciarem, ou se surgir fato novo, a informação vai virar uma nova matéria.</p>

<h2>O que ainda falta confirmar</h2>
<ul>
  <li>Nota oficial do Corinthians ou do FURIA Novorizontino sobre o atacante.</li>
  <li>Se o Tigre vai manter ou retirar a proposta.</li>
  <li>Se o Konyaspor formalizou a oferta que a Itatiaia esperava até 25/12.</li>
  <li>A posição do jogador e dos empresários depois da fala do presidente eleito.</li>
</ul>

<h2>Fontes</h2>
<ul>
  <li>Bolavip, Pedro Zanuzzi, 25/12/2026, 17h30, com fala de Sérgio Janikian ao Time do Povo.</li>
  <li>Rádio Itatiaia, Nikolas Mondadori e Iúri Medeiros, 24/12/2026, 14h39; e Iúri Medeiros, 21/12/2026, 12h54.</li>
  <li>ge, 21/12/2026 (17h17) e 23/12/2026.</li>
  <li>Gazeta Esportiva, Andre Costa, 23/12/2026, 13h28.</li>
  <li>R7, com Estadão Conteúdo, 23/12/2026, 18h22 (posse da nova diretoria).</li>
  <li>Timão Web, 26/12/2026 (reapresentação e minutos) e 1News/Correio Braziliense, 26/12/2026 (repercussão).</li>
  <li>Band, programa Os Donos da Bola, 21/12/2026, via perfil oficial do programa.</li>
  <li>Projeção de custo: matéria do Portal O Novorizontino de 22/12/2026, com salário publicado pelo Esporte News Mundo.</li>
</ul>
<p class="m-credito">Foto do jogador: reprodução · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino</p>

`;

const LIDERA_MERCADO_SERIE_A = `
<p class="m-credito">Mercado · informações do ge, da TV Sim Brasil, do Bolavip e do site oficial do FURIA Novorizontino · Fotos dos jogadores: Divulgação/FURIA Novorizontino</p>

<p>O FURIA Novorizontino é o clube da Série A 2027 com mais contratações anunciadas até agora. Segundo um levantamento do <strong>ge</strong> publicado neste domingo (27), o Tigre do Vale soma <strong>sete reforços oficiais e um acerto encaminhado</strong>, à frente dos outros 19 times da elite, a um mês do início do Brasileirão.</p>

<p>O segundo lugar é do <strong>Vila Nova</strong>, com seis contratações. Os dois subiram juntos da Série B ao fim de 2026, lembra o ge. Na outra ponta, sete clubes ainda não anunciaram nenhum reforço: Atlético-MG, Corinthians, Cruzeiro, Flamengo, Fluminense, Fortaleza e Santos.</p>

<div class="m-stats">
  <div><b>7</b><span>reforços anunciados</span></div>
  <div><b>1</b><span>acerto encaminhado</span></div>
  <div><b>1º</b><span>no mercado da Série A</span></div>
  <div><b>7</b><span>clubes da elite sem reforço</span></div>
</div>
<p class="m-credito">Contagem do ge, publicada em 27/12/2026. O levantamento só conta jogadores que chegam de outros clubes.</p>

<h2>Quem chegou ao FURIA Novorizontino</h2>
<p>A lista do ge para o Tigre tem oito nomes: os sete anunciados pelo clube e um acerto ainda sem anúncio.</p>
<table class="m-tabela">
  <thead><tr><th>Jogador</th><th>Posição</th><th>Situação</th></tr></thead>
  <tbody>
    <tr><td>Jefferson Maciel</td><td>Zagueiro</td><td>Anunciado</td></tr>
    <tr><td>Lucas Ribeiro</td><td>Zagueiro</td><td>Anunciado</td></tr>
    <tr><td>Marcelo Hermes</td><td>Lateral-esquerdo</td><td>Anunciado</td></tr>
    <tr><td>Neto Moura</td><td>Volante</td><td>Anunciado</td></tr>
    <tr><td>Eduardo</td><td>Meio-campista</td><td>Anunciado</td></tr>
    <tr><td>Carlos Eduardo</td><td>Atacante</td><td>Anunciado</td></tr>
    <tr><td>Pedro Perotti</td><td>Atacante</td><td>Anunciado</td></tr>
    <tr class="m-destaque"><td>Hereda</td><td>Lateral-direito</td><td>Acerto encaminhado, segundo o ge</td></tr>
  </tbody>
</table>
<p>Como o levantamento só conta quem chega de fora, a compra definitiva do volante Léo Naldi, que pertencia ao Vitória e renovou até 2029, não entra na lista. O mesmo vale para as renovações do elenco do título da Série B.</p>
<p>Três dos reforços vieram juntos do Mirassol: Neto Moura, Eduardo e Carlos Eduardo. Segundo o ge, os três chegaram sem custo de transferência. O portal contou essa história na matéria <a href="/noticias/mirassol-2-0-furia-novorizontino-trio-neto-moura-eduardo-carlos-eduardo">Mirassol 2.0?</a>.</p>

<h2>Como estão os outros 19 clubes</h2>
<p>O ge separa quem já anunciou de quem só tem acerto encaminhado. Pela ordem da lista:</p>
<table class="m-tabela">
  <thead><tr><th>Clube</th><th>Reforços</th></tr></thead>
  <tbody>
    <tr class="m-destaque"><td><b>FURIA Novorizontino</b></td><td><b>7 anunciados e 1 encaminhado</b></td></tr>
    <tr><td>Vila Nova</td><td>6 anunciados</td></tr>
    <tr><td>Juventude</td><td>5 encaminhados</td></tr>
    <tr><td>Grêmio</td><td>4 encaminhados</td></tr>
    <tr><td>Vasco</td><td>3 encaminhados</td></tr>
    <tr><td>Bahia, Mirassol e São Paulo</td><td>2 encaminhados cada</td></tr>
    <tr><td>Athletico-PR</td><td>1 anunciado (Luan Cândido)</td></tr>
    <tr><td>Bragantino, Coritiba, Palmeiras e Vitória</td><td>1 encaminhado cada</td></tr>
    <tr><td>Atlético-MG, Corinthians, Cruzeiro, Flamengo, Fluminense, Fortaleza e Santos</td><td>Nenhum</td></tr>
  </tbody>
</table>
<p class="m-credito">Fonte: ge, "Raio-X do mercado: saiba como estão as contratações dos 20 times a um mês do início da Série A" (Samuel Conrado, 27/12/2026).</p>
<p>Segundo o ge, a maioria dos jogadores ainda está de férias, e os clubes só anunciam quando o contrato está assinado e o atleta passou pelos exames médicos. Por isso tantos times aparecem só com acertos encaminhados.</p>

<h3>Os clubes que não podem contratar</h3>
<p>Três dos sete times zerados têm um motivo a mais. Segundo o ge, <strong>Corinthians, Santos e Fortaleza</strong> estão impedidos de registrar jogadores por punições da Fifa, os chamados transfer bans. Para inscrever reforços no BID da CBF, precisam quitar as dívidas e provar o pagamento à Fifa.</p>
<p>No caso do Corinthians, a TV Sim Brasil informa que a Fifa retirou seis punições do clube em dezembro, mas que duas seguem ativas, ligadas a dívidas de cerca de R$ 13,5 milhões.</p>

<h2>Patrick aparece na conta do São Paulo</h2>
<p>Um dos dois acertos encaminhados do São Paulo no levantamento é justamente o zagueiro <strong>Patrick</strong>, titular do Tigre no título da Série B. Segundo a TV Sim Brasil, o acordo é de 1 milhão de euros, cerca de R$ 6,05 milhões, e a Portuguesa, dona de 30% dos direitos econômicos do jogador, só deve receber a parte dela no meio do ano.</p>
<p>O percentual da Portuguesa segue sem confirmação dos clubes: o ge e a TV Sim falam em 30%, e o Avante Meu Tricolor e a TMC falaram em 15%. No <a href="/mercado">Placar do Mercado</a> do portal, a saída de Patrick aparece como confirmada pela diretoria, porque o presidente Genilson Rocha Santos disse que o negócio <a href="/noticias/patrick-sao-paulo-presidente-confirma-acerto-nao-tem-mais-volta-furia-novorizontino">"não tem mais volta"</a>. O anúncio oficial ainda não saiu.</p>

<h2>E Gui Negão?</h2>
<p>O atacante do Corinthians, que o Tigre tentava trazer por empréstimo, não entra na conta. No dia 25, o presidente eleito do Corinthians, Sérgio Janikian, disse ao Time do Povo, em fala publicada pelo Bolavip, que Gui Negão vai jogar no clube em 2027. Janikian só toma posse em 4 de janeiro, e nenhum dos clubes publicou nota oficial. O portal explicou o caso em <a href="/noticias/gui-negao-fica-corinthians-2027-janikian-furia-novorizontino">Gui Negão fica no Corinthians em 2027?</a>.</p>

<h2>O que vem pela frente</h2>
<ul>
  <li><strong>Janela de transferências:</strong> abre em 4 de janeiro e fecha em 2 de março, segundo a TV Sim Brasil.</li>
  <li><strong>Mais reforços:</strong> o presidente Genilson Rocha Santos prometeu pelo menos mais três contratações, em entrevista ao programa Vox Sports, da Vox FM, em 22 de dezembro. No site oficial do clube, em 18 de dezembro, o executivo Edgard Montemor projetou de 11 a 12 reforços para a temporada.</li>
  <li><strong>Paulistão:</strong> a estreia é no sábado, 9 de janeiro, às 16h, contra o Corinthians, na Neo Química Arena.</li>
  <li><strong>Série A:</strong> o Brasileirão começa em 27 de janeiro, segundo o ge, e o Tigre estreia contra o Coritiba, segundo o site oficial do clube.</li>
</ul>

<h2>Por que liderar o mercado importa</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>Sair na frente não ganha jogo, mas mostra planejamento. O FURIA Novorizontino montou a base cedo e buscou jogadores que já se conhecem, como o trio do Mirassol. Para um estreante na elite, isso pesa: quem chega primeiro tem mais tempo de pré-temporada para entrar no jeito de jogar do técnico Enderson Moreira antes do Paulistão.</p>
<p>O calendário reforça o ponto. Com a Série A começando em 27 de janeiro, no meio do estadual, quem contratar tarde vai ter pouco tempo para encaixar as peças.</p>

<h2>O que ainda falta</h2>
<p><em>Análise do Portal O Novorizontino</em></p>
<p>A conta não fecha. A própria diretoria fala em mais reforços, a saída de Patrick abre um buraco no lado esquerdo da zaga, e a tentativa por Gui Negão esfriou com a fala do presidente eleito do Corinthians. O torcedor vai querer ver, além do volume, um nome de peso no ataque.</p>
<p>E há um detalhe que dá sabor à estreia: o primeiro adversário do Tigre em 2027 é um Corinthians que, até aqui, não anunciou nenhum reforço e ainda tem punições da Fifa para resolver.</p>
<blockquote class="m-citacao">Liderar o mercado em dezembro é um bom começo. O que conta é o time que entra em campo em janeiro.</blockquote>

<p>Acompanhe todas as chegadas e saídas no <a href="/mercado">Placar do Mercado 2027</a> e o grupo atualizado em <a href="/elenco">Elenco 2027</a>.</p>

<p class="m-credito">Fontes: ge (levantamento de Samuel Conrado, 27/12/2026; e matérias sobre os reforços do Mirassol); TV Sim Brasil (27/12/2026); Bolavip, com fala ao Time do Povo (25/12/2026); Avante Meu Tricolor e TMC (22/12/2026); site oficial do FURIA Novorizontino (18/12 e 22/12/2026); programa Vox Sports, da Vox FM (22/12/2026). Fotos dos jogadores e fundo da capa: Divulgação/FURIA Novorizontino. Arte: Portal O Novorizontino.</p>
`;

const PRIMEIRA_COLETIVA_JORJAO = `
<p class="m-credito">Bastidores · informações da assessoria de imprensa do FURIA Novorizontino e da redação · Arte: Portal O Novorizontino</p>

<p>O <strong>Portal O Novorizontino</strong> vai participar, nesta <strong>segunda-feira (28), às 13h30</strong>, da sua primeira entrevista coletiva presencial. Será na sala de imprensa Walter de Biasi, no Jorjão, com o técnico <strong>Enderson Moreira</strong> e o diretor executivo de futebol <strong>Edgard Montemor</strong>. A credencial foi confirmada pela assessoria de imprensa do FURIA Novorizontino no sábado (26).</p>

<p>A data tem um gosto especial para nós: ela chega quando o portal completa <strong>seis meses</strong>. Um projeto independente, feito de torcedor para torcedor em Novo Horizonte, vai ocupar uma cadeira na mesma sala em que também são esperadas equipes de veículos nacionais, como <strong>CazéTV</strong> e <strong>ESPN</strong>.</p>

<div class="m-stats">
  <div><b>1ª</b><span>coletiva presencial do portal</span></div>
  <div><b>6</b><span>meses de O Novorizontino</span></div>
  <div><b>20+</b><span>países com acessos ao portal</span></div>
  <div><b>12</b><span>dias da coletiva até a estreia</span></div>
</div>
<p class="m-credito">Países: medição de acessos da Vercel, de junho a dezembro de 2026.</p>

<h2>O que é a coletiva desta segunda</h2>
<ul>
  <li><strong>Quem fala:</strong> Enderson Moreira, técnico, e Edgard Montemor, diretor executivo de futebol.</li>
  <li><strong>Quando:</strong> segunda-feira, 28 de dezembro de 2026, às 13h30.</li>
  <li><strong>Onde:</strong> sala de imprensa Walter de Biasi, no Estádio Dr. Jorge Ismael de Biasi, o Jorjão, em Novo Horizonte (SP).</li>
  <li><strong>Pelo portal:</strong> o jornalista e editor-chefe Felipe Makarios.</li>
</ul>
<p>O encontro acontece a 12 dias do primeiro jogo oficial da temporada. É a chance de ouvir, lado a lado, quem monta o elenco e quem vai colocar o time em campo no ano em que o Tigre disputa a Série A do Brasileiro pela primeira vez.</p>

<h2>Da tela para a sala de imprensa</h2>
<p>Em 30 de novembro, quando o clube fez a <a href="/noticias/coletiva-furia-novorizontino-ao-vivo">primeira coletiva com o novo nome</a>, na sede da Federação Paulista, o portal acompanhou pela transmissão oficial e publicou depois a <a href="/noticias/repercussao-coletiva-furia-novorizontino">repercussão</a>. Em dezembro veio um passo maior: a <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">entrevista exclusiva com Edgard Montemor</a>, em que ele avisou que o clube deveria trazer dois centroavantes.</p>
<p>Agora a conversa será cara a cara. Para quem cobre o Tigre todos os dias, estar na sala muda o trabalho: dá para perguntar, ouvir a resposta inteira e levar ao torcedor o contexto que um corte de rede social não mostra.</p>

<h2>O que o torcedor quer saber</h2>
<p>Estes são os assuntos que a redação considera mais quentes para a conversa:</p>
<ul>
  <li><strong>Reforços:</strong> o Tigre <a href="/noticias/furia-novorizontino-lidera-mercado-serie-a-2027-sete-reforcos">lidera o mercado da Série A</a>, com sete contratações anunciadas, segundo levantamento do ge. Em 18 de dezembro, Montemor projetou de 11 a 12 nomes no site oficial. Quem ainda vem, e para quais posições?</li>
  <li><strong>Defesa:</strong> o presidente Genilson Rocha Santos disse que a ida de Patrick para o São Paulo <a href="/noticias/patrick-sao-paulo-presidente-confirma-acerto-nao-tem-mais-volta-furia-novorizontino">"não tem mais volta"</a>. Como fica a zaga?</li>
  <li><strong>Rômulo:</strong> o presidente ainda <a href="/noticias/romulo-esperanca-nao-morreu-furia-novorizontino-palmeiras-2027">não descarta uma nova volta</a> do camisa 10 do acesso.</li>
  <li><strong>Time da estreia:</strong> quanto do <a href="/noticias/raio-x-elenco-furia-novorizontino-2027-esquadrao-enderson-moreira">elenco de 2027</a> Enderson já terá pronto para Itaquera?</li>
</ul>

<h2>A contagem para o Corinthians</h2>
<p>O FURIA Novorizontino estreia no Paulistão no <strong>sábado, 9 de janeiro, às 16h</strong>, contra o Corinthians, na Neo Química Arena. O primeiro jogo no Jorjão será na terça-feira, 12 de janeiro, às 19h, contra o Capivariano. Quem vai a São Paulo pode conferir o nosso guia de <a href="/noticias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar">como chegar a Itaquera</a>.</p>

<h2>Seis meses de um portal feito em Novo Horizonte</h2>
<p>O Novorizontino nasceu para cobrir um clube que quase sempre aparecia no rodapé do noticiário nacional. Em seis meses, o torcedor passou a ter aqui notícias diárias, o <a href="/mercado">Placar do Mercado</a>, guias para quem visita a cidade e entrevistas próprias. E a história viajou: o portal já recebeu acessos de <strong>mais de 20 países</strong>.</p>
<p>Também nasceu o <a href="/tigre-fc">Tigre FC</a>, o jogo gratuito em que o torcedor escala os 11, escolhe o capitão, crava o placar e disputa o ranking com a arquibancada. Sem aposta e sem dinheiro: só resenha. A primeira rodada de 2027 será justamente contra o Corinthians.</p>

<h2>Análise do portal: por que uma cadeira importa</h2>
<p><em>Opinião da redação.</em> A Série A traz para Novo Horizonte câmeras que antes passavam longe. Isso é ótimo para o clube e para a cidade. Mas a imprensa nacional vem, cobre e vai embora; quem fica é a imprensa daqui. Ter um veículo local e independente na sala, ao lado dos grandes, é garantir que também sejam feitas as perguntas de quem mora perto do Jorjão.</p>
<p>Independência, para nós, quer dizer respeito e pergunta honesta ao mesmo tempo. O portal não tem vínculo com o clube nem com a FURIA. Vai à coletiva para ouvir, perguntar e contar.</p>

<h2>Como acompanhar</h2>
<p>O que Enderson Moreira e Edgard Montemor disserem vai virar matéria aqui no portal, com as falas e a análise da redação. E a pergunta pode ser sua: conte na enquete abaixo qual assunto não pode faltar.</p>

<p class="m-credito">Fontes: assessoria de imprensa do FURIA Novorizontino (credenciamento, 26/12/2026); Federação Paulista de Futebol (tabela do Paulistão); ge (27/12/2026, levantamento de contratações); site oficial do clube (18/12/2026); arquivo do Portal O Novorizontino. Arte da capa: Portal O Novorizontino.</p>
`;

const ROMULO_TROCA_DANILO = `
<p>O meia Rômulo, destaque do <strong>FURIA Novorizontino</strong> no título da Série B de 2026, está no centro de uma negociação entre Palmeiras e Botafogo. Segundo o ge, na quinta-feira (24), o Palmeiras incluiu o jogador na proposta pelo volante Danilo, mas o Botafogo via o acordo como distante.</p>
<p>No sábado (26), o site Futebol Baiano informou que o Botafogo não se mostrou satisfeito com as propostas recebidas, incluindo a do Palmeiras com Rômulo, e mantém a pedida de 25 milhões de euros por Danilo.</p>
<p>Rômulo estava emprestado ao Tigre e voltou ao Palmeiras, dono de 70% dos direitos, com o fim do contrato em dezembro. O FURIA Novorizontino tem os outros 30%, segundo o presidente Genilson Rocha Santos.</p>
<h2>O que diz o ge</h2>
<p>A primeira oferta do Palmeiras, segundo o ge, foi de 15 milhões de euros mais Rômulo. O Palmeiras avalia o meia em 6 milhões de euros e, por isso, calcula ter oferecido mais de 20 milhões de euros por Danilo.</p>
<p>O Botafogo quer cerca de 25 milhões de euros e mais dinheiro na mão. Segundo o ge, o clube carioca também precisa do aval do novo técnico, Paulo Pezzolano, anunciado na quarta-feira (23), para aceitar ou não Rômulo no negócio.</p>
<ul>
  <li><b>Oferta do Palmeiras:</b> 15 milhões de euros + Rômulo (avaliado em 6 milhões de euros), segundo o ge.</li>
  <li><b>Pedida do Botafogo:</b> cerca de 25 milhões de euros, segundo o ge.</li>
  <li><b>Outras ofertas por Danilo:</b> Dínamo Moscou (19 milhões de euros), Besiktas (18,5 milhões) e um clube inglês (17 milhões + 2 milhões por metas), segundo o ge.</li>
  <li><b>Preferência de Danilo:</b> jogar no Palmeiras, segundo o ge.</li>
</ul>
<h2>O que o presidente do Tigre já disse</h2>
<p>Ao Vox Sports, na quarta-feira (23), Genilson contou que conversou com o executivo do Palmeiras na segunda (21). Segundo ele, o Palmeiras tenta vender Rômulo até 6 de janeiro, houve conversas com o Botafogo e propostas dos Estados Unidos que não avançaram.</p>
<p>O presidente disse que o empresário do meia apontou o Novorizontino como preferência e que o Palmeiras prometeu avisar o Tigre antes de fechar qualquer coisa. “Tem 30% do Rômulo. Então, se sair, vai ser por um bom motivo”, afirmou.</p>
<h2>Os números de Rômulo pelo Tigre em 2026</h2>
<ul>
  <li><b>Série B:</b> 12 gols e 10 assistências, eleito para a seleção do campeonato.</li>
  <li><b>Temporada:</b> 18 gols e 13 assistências.</li>
  <li><b>Paulistão 2026:</b> na seleção do campeonato, no vice do Tigre.</li>
</ul>
<h2>Os três cenários para o FURIA Novorizontino</h2>
<ol>
  <li><b>Rômulo vai ao Botafogo na troca por Danilo.</b> O Tigre perde a chance de tê-lo de volta. O que o clube recebe pelos 30% vai depender de como os direitos forem tratados na troca; nenhuma fonte informou isso até agora.</li>
  <li><b>Palmeiras vende para outro clube até 6 de janeiro.</b> Mesmo caso: o meia sai do radar, e a parte do Tigre entra na conta.</li>
  <li><b>Nenhuma venda sai.</b> Abre espaço para a volta, que o presidente diz desejar. Hoje é só especulação: não há proposta do Tigre informada por nenhuma fonte.</li>
</ol>
<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, a negociação é uma faca de dois gumes. Se Rômulo for avaliado em 6 milhões de euros numa troca, isso mostra o quanto o meia se valorizou em Novo Horizonte, e os 30% viram um ativo real.</p>
<p>Por outro lado, cada dia que o nome dele aparece em negócios de clubes grandes, mais distante fica a volta do camisa 10 do acesso. O meio-campo de 2027 já ganhou Eduardo e Neto Moura, mas nenhum dos reforços repete o perfil de Rômulo: decisivo no último terço, com gol e assistência.</p>
<p>Na nossa leitura, o Tigre faz bem em não entrar num leilão contra Botafogo e clubes do exterior. O mais importante é garantir que os 30% sejam respeitados em qualquer saída. Se o negócio com o Botafogo travar até 6 de janeiro, aí sim a preferência do empresário pelo Novorizontino pode voltar a pesar.</p>
`;

const COLETIVA_O_QUE_ESPERAR = `
<p>O <strong>Jorjão</strong> abre a semana com a palavra do comando do futebol. Nesta <strong>segunda-feira (28), às 13h30</strong>, o técnico <strong>Enderson Moreira</strong> e o diretor executivo de futebol <strong>Edgard Montemor</strong> falam à imprensa na sala Walter de Biasi, em Novo Horizonte. A informação é da assessoria do <strong>FURIA Novorizontino</strong>, e o Portal O Novorizontino estará presente.</p>
<p>A conversa acontece a 12 dias da estreia no Paulistão, marcada para sábado, 9 de janeiro, às 16h, contra o Corinthians, na Neo Química Arena.</p>
<h2>O elenco que chega à coletiva</h2>
<p>Até aqui, o <a href="/mercado">Placar do Mercado</a> registra como oficiais os meias Neto Moura e Eduardo, os atacantes Perotti e Carlos Eduardo, os zagueiros Kauan Alemão, Lucas Ribeiro e Jefferson Maciel e o lateral-esquerdo Marcelo Hermes.</p>
<p>Em 18 de dezembro, Montemor projetou de 11 a 12 nomes, segundo o site oficial do clube. A tendência é que o dirigente seja perguntado sobre quais posições ainda serão reforçadas. Na <a href="/noticias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes">entrevista exclusiva ao portal</a>, ele avisou que o clube deveria trazer dois centroavantes.</p>
<h2>Os temas que devem aparecer</h2>
<ul>
  <li><strong>Zaga:</strong> o presidente Genilson Rocha Santos disse que a ida de Patrick para o São Paulo "não tem mais volta". A dúvida é como o setor será recomposto.</li>
  <li><strong>Rômulo:</strong> o Palmeiras incluiu o meia na proposta pelo volante Danilo, do Botafogo, segundo o ge. O <a href="/noticias/romulo-botafogo-palmeiras-danilo-proposta-furia-novorizontino-30-por-cento">negócio não está fechado</a>, e o Tigre tem 30% dos direitos, segundo o presidente.</li>
  <li><strong>Preparação:</strong> quanto do time da estreia Enderson já consegue desenhar e como serão os dias até Itaquera.</li>
  <li><strong>Série A:</strong> será a primeira vez do Tigre na elite do Brasileiro, e o planejamento para a competição deve entrar na pauta.</li>
</ul>
<h2>Análise do portal (opinião)</h2>
<p>Na opinião do portal, a coletiva vale menos por um anúncio e mais pelo recado. Com a estreia tão perto, o torcedor quer saber se o elenco estará pronto a tempo e qual é a ambição realista para a primeira Série A. Respostas claras sobre a zaga e o ataque dariam essa medida.</p>
<p>O portal vai acompanhar a coletiva e publicar o que Enderson e Montemor disserem.</p>
`;

export const MATERIAS_ESTATICAS: MateriaEstatica[] = [
  {
    id: 'estatica-primeira-coletiva-portal-jorjao',
    titulo: 'O Novorizontino vai à sua 1ª coletiva no Jorjão, com Enderson e Montemor',
    slug: 'primeira-coletiva-portal-o-novorizontino-jorjao-enderson-montemor',
    categoria: 'Bastidores',
    resumo_ia: 'Aos seis meses, o Portal O Novorizontino estreia na sala de imprensa do Jorjão nesta segunda (28), às 13h30, na coletiva com Enderson Moreira e Edgard Montemor. Veja o que está em pauta a 12 dias da estreia contra o Corinthians.',
    titulo_seo: 'Coletiva no Jorjão: Enderson e Montemor falam na segunda',
    descricao_seo: 'Enderson Moreira e Edgard Montemor falam nesta segunda (28), às 13h30, no Jorjão. Será a primeira coletiva presencial do Portal O Novorizontino.',
    palavras_chave: ['coletiva Novorizontino', 'Enderson Moreira', 'Edgard Montemor', 'FURIA Novorizontino', 'Jorjão', 'Portal O Novorizontino', 'Corinthians x Novorizontino'],
    faq: [
      { pergunta: 'Quando é a coletiva de Enderson Moreira e Edgard Montemor?', resposta: 'Na segunda-feira, 28 de dezembro de 2026, às 13h30, na sala de imprensa Walter de Biasi, no Jorjão, em Novo Horizonte (SP).' },
      { pergunta: 'Quando o FURIA Novorizontino estreia em 2027?', resposta: 'No sábado, 9 de janeiro, às 16h, contra o Corinthians, na Neo Química Arena, pelo Paulistão.' },
    ],
    enquete: { pergunta: 'Qual assunto não pode faltar na coletiva?', opcoes: ['Novos reforços', 'A zaga sem Patrick', 'Uma nova volta de Rômulo', 'O time da estreia'] },
    conteudo: PRIMEIRA_COLETIVA_JORJAO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/primeira-coletiva-portal-o-novorizontino-jorjao-enderson-montemor-v2.webp',
    capa_mobile: '/img/materias/primeira-coletiva-portal-o-novorizontino-jorjao-enderson-montemor-v2-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-27T18:08:00-03:00',
    fonte_nome: 'Assessoria de imprensa do FURIA Novorizontino; FPF; ge; redação do portal',
    fonte_url: 'https://www.onovorizontino.com.br',
  },
  {
    id: 'estatica-lidera-mercado-serie-a-2027',
    titulo: 'FURIA Novorizontino lidera o mercado da Série A 2027 com sete reforços',
    slug: 'furia-novorizontino-lidera-mercado-serie-a-2027-sete-reforcos',
    categoria: 'Mercado',
    resumo_ia: 'Levantamento do ge coloca o Tigre do Vale no topo das contratações entre os 20 clubes da elite, com sete reforços anunciados e um acerto encaminhado, a um mês do Brasileirão. Sete times, entre eles Flamengo e Corinthians, ainda não anunciaram ninguém. Veja a lista, o ranking, Patrick, Gui Negão e a análise do portal.',
    titulo_seo: 'Novorizontino lidera o mercado da Série A 2027, diz ge',
    descricao_seo: 'Levantamento do ge põe o FURIA Novorizontino no topo das contratações da Série A 2027, com sete reforços. Flamengo e Corinthians seguem sem reforços.',
    palavras_chave: ['FURIA Novorizontino', 'reforços Novorizontino 2027', 'contratações Série A 2027', 'mercado da bola Série A', 'Novorizontino lidera mercado', 'Vila Nova reforços 2027', 'mercado Novorizontino'],
    faq: [
      { pergunta: 'Qual clube da Série A 2027 fez mais contratações?', resposta: 'Segundo levantamento do ge de 27 de dezembro de 2026, o FURIA Novorizontino, com sete reforços anunciados e um acerto encaminhado. O Vila Nova vem em segundo, com seis.' },
      { pergunta: 'Quem são os reforços do Novorizontino para 2027?', resposta: 'Pela lista do ge: os zagueiros Jefferson Maciel e Lucas Ribeiro, o lateral-esquerdo Marcelo Hermes, o volante Neto Moura, o meia Eduardo, os atacantes Carlos Eduardo e Pedro Perotti e, ainda sem anúncio, o lateral-direito Hereda.' },
      { pergunta: 'Quais clubes da Série A ainda não contrataram?', resposta: 'Atlético-MG, Corinthians, Cruzeiro, Flamengo, Fluminense, Fortaleza e Santos, segundo o ge. Corinthians, Santos e Fortaleza ainda têm punições da Fifa que impedem registrar jogadores.' },
      { pergunta: 'Quando abre a janela de transferências de 2027?', resposta: 'Em 4 de janeiro, e fecha em 2 de março, segundo a TV Sim Brasil.' },
    ],
    enquete: { pergunta: 'Liderar o mercado em dezembro deixa o Tigre mais forte para 2027?', opcoes: ['Sim, é planejamento', 'Só se vier um nome de peso', 'Ainda é cedo para dizer'] },
    conteudo: LIDERA_MERCADO_SERIE_A.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/furia-novorizontino-lidera-mercado-serie-a-2027-sete-reforcos.webp',
    capa_mobile: '/img/materias/furia-novorizontino-lidera-mercado-serie-a-2027-sete-reforcos-mobile.webp',
    credito_capa: 'Fotos dos jogadores e fundo: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino · Dados: ge',
    criado_em: '2026-12-27T11:30:00-03:00',
    fonte_nome: 'ge (levantamento de 27/12); TV Sim Brasil; Bolavip; site oficial do FURIA Novorizontino',
    fonte_url: 'https://ge.globo.com/ce/futebol/brasileirao-serie-a/noticia/2026/12/27/raio-x-do-mercado-saiba-como-estao-as-contratacoes-dos-20-times-a-um-mes-do-inicio-da-serie-a.ghtml',
  },
  {
    id: 'estatica-gui-negao-fica-corinthians-2027',
    titulo: "Gui Negão fica no Corinthians em 2027, diz presidente eleito; o que muda para o FURIA Novorizontino",
    slug: 'gui-negao-fica-corinthians-2027-janikian-furia-novorizontino',
    categoria: 'Mercado',
    resumo_ia: "O presidente eleito do Corinthians, Sérgio Janikian, disse ao Time do Povo que Gui Negão vai jogar no clube em 2027. A fala foi publicada pelo Bolavip em 25/12. Ele só toma posse em 4 de janeiro, e nenhum dos clubes publicou nota oficial. Veja as propostas que estavam na mesa, os números do atacante, os cenários e o que muda para o Tigre.",
    titulo_seo: "Gui Negão fica no Corinthians, diz presidente eleito",
    descricao_seo: "Sérgio Janikian diz que Gui Negão joga no Corinthians em 2027. Sem nota oficial. As propostas, os números e o que muda para o FURIA Novorizontino.",
    palavras_chave: ["Gui Negão", "Gui Negão Corinthians 2027", "Gui Negão Novorizontino", "Sérgio Janikian", "Gui Negão fica", "FURIA Novorizontino", "mercado Novorizontino", "Corinthians x Novorizontino"],
    faq: [
      { pergunta: "O Gui Negão vai jogar no FURIA Novorizontino em 2027?", resposta: "Hoje, a tendência é que não. O presidente eleito do Corinthians, Sérgio Janikian, disse ao Time do Povo, em fala publicada pelo Bolavip em 25/12, que o atacante vai jogar no Corinthians em 2027. Nenhum dos clubes publicou nota oficial." },
      { pergunta: "O que o presidente do Corinthians disse sobre Gui Negão?", resposta: "\"Todos que estão especulando sobre nosso atacante estão errados. Gui Negão jogará no Corinthians em 2027\", segundo o Bolavip, citando o canal Time do Povo." },
      { pergunta: "Quando Sérgio Janikian assume o Corinthians?", resposta: "Em 4 de janeiro de 2027, segundo o Conselho Deliberativo do clube, em informação do Estadão Conteúdo publicada pelo R7 em 23/12." },
      { pergunta: "Quais clubes fizeram proposta por Gui Negão?", resposta: "Segundo a Itatiaia (24/12), o Corinthians tinha propostas do Internacional, do FURIA Novorizontino e do Erzurumspor, da Turquia, e o Konyaspor sinalizou uma oferta formal." },
      { pergunta: "Gui Negão pode enfrentar o Novorizontino na estreia?", resposta: "Pode. O Corinthians recebe o FURIA Novorizontino no sábado, 9 de janeiro, às 16h, na Neo Química Arena, pela primeira rodada do Paulistão." },
    ],
    enquete: { pergunta: "O Gui Negão fica mesmo no Corinthians em 2027?", opcoes: ["Fica e joga", "Fica agora e sai no meio do ano", "Ainda vai para a Turquia", "Ainda vem para o Tigre"] },
    conteudo: GUI_NEGAO_FICA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/gui-negao-fica-corinthians-2027-janikian-furia-novorizontino.webp',
    capa_mobile: '/img/materias/gui-negao-fica-corinthians-2027-janikian-furia-novorizontino-mobile.webp',
    credito_capa: 'Foto do jogador: reprodução · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-27T10:33:00-03:00',
    fonte_nome: 'Bolavip (Time do Povo); Rádio Itatiaia; ge; Gazeta Esportiva; R7/Estadão Conteúdo; Timão Web; Band',
    fonte_url: 'https://br.bolavip.com/corinthians/gui-negao-sergio-janikian-corinthians-mercado',
  },
  {
    id: 'estatica-romulo-esperanca-nao-morreu',
    titulo: 'Rômulo: a esperança não morreu, e o presidente do FURIA explica por quê',
    slug: 'romulo-esperanca-nao-morreu-furia-novorizontino-palmeiras-2027',
    categoria: 'Mercado',
    resumo_ia: 'Ao NewsFut, o presidente Genilson Rocha Santos disse que Rômulo "sempre será bem-vindo" e espera que o Palmeiras olhe "com bons olhos" uma nova volta, se não houver uma grande venda. O Palmeiras prioriza negociar o meia, e o prazo citado pelo presidente é 6 de janeiro. Entenda o caso, os números e o que pode acabar com a esperança.',
    titulo_seo: 'Rômulo no Novorizontino em 2027? A esperança não morreu',
    descricao_seo: 'Presidente do FURIA Novorizontino diz que Rômulo sempre será bem-vindo e espera nova volta do Palmeiras. Prazo, direitos, números e o que falta.',
    palavras_chave: ['Rômulo Novorizontino', 'Rômulo Palmeiras', 'Rômulo 2027', 'FURIA Novorizontino', 'Genilson Rocha Santos', 'mercado Novorizontino', 'reforços Novorizontino 2027', 'Novorizontino Série A 2027'],
    faq: [
      { pergunta: 'O Rômulo vai voltar ao FURIA Novorizontino em 2027?', resposta: 'Não há definição. O presidente Genilson Rocha Santos disse ao NewsFut, em 25/12, que espera que o Palmeiras olhe com bons olhos uma nova volta, se não houver uma grande negociação. Nenhum dos clubes anunciou proposta.' },
      { pergunta: 'Até quando o Palmeiras decide o futuro do Rômulo?', resposta: 'Segundo o presidente do Novorizontino ao Vox Sports, em 22/12, se não houver negociação até 6 de janeiro, dia da reapresentação do Palmeiras, o jogador se apresenta e o clube procura uma solução no mercado interno.' },
      { pergunta: 'Quanto dos direitos do Rômulo pertence ao Novorizontino?', resposta: 'O presidente falou em 50% dos direitos econômicos ao NewsFut, em 25/12, e em 30% ao Vox Sports, em 22/12. Na venda, em 2024, a Gazeta Digital informou que o Palmeiras comprou 70%.' },
      { pergunta: 'Quantos gols o Rômulo fez em 2026?', resposta: 'Foram 18 gols e 13 assistências na temporada, segundo o ge, com 12 gols e dez assistências na Série B, que o Novorizontino venceu.' },
    ],
    enquete: { pergunta: 'O Rômulo volta para o Tigre em 2027?', opcoes: ['Volta por empréstimo', 'Palmeiras vende para outro clube', 'Fica no Palmeiras', 'Só depois do dia 6 saberemos'] },
    conteudo: ROMULO_ESPERANCA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/romulo-esperanca-nao-morreu-furia-novorizontino-palmeiras-2027.webp',
    capa_mobile: '/img/materias/romulo-esperanca-nao-morreu-furia-novorizontino-palmeiras-2027-mobile.webp',
    credito_capa: 'Fotos: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-27T09:00:00-03:00',
    fonte_nome: 'NewsFut (YouTube); Futebol Energia 97 via Palmeiras Online; Vox Sports (Vox FM); CartaCapital; ge; site oficial do FURIA Novorizontino; Gazeta Digital',
    fonte_url: 'https://www.youtube.com/watch?v=2X2gtvqyGU4',
  },
  {
    id: 'estatica-silencio-que-antecede-o-trovao',
    titulo: 'FURIA Novorizontino: o silêncio que antecede o trovão no mercado',
    slug: 'silencio-que-antecede-o-trovao-furia-novorizontino-mercado-reforcos',
    categoria: 'Análise',
    resumo_ia: 'Desde 22 de dezembro, o FURIA Novorizontino não anuncia reforço e o site oficial não publica nada. O presidente prometeu pelo menos mais três contratações, e a decisão sobre Gui Negão está com o Corinthians. Veja o que está em aberto, o relógio até a estreia e a análise do portal.',
    titulo_seo: 'Novorizontino: o silêncio que antecede o trovão no mercado',
    descricao_seo: 'Quatro dias sem anúncio no FURIA Novorizontino. O que está em aberto: Gui Negão, um zagueiro para o lugar de Patrick, Hereda, Vinícius e o relógio até 9/01.',
    palavras_chave: ['FURIA Novorizontino', 'mercado Novorizontino', 'reforços Novorizontino 2027', 'Gui Negão Novorizontino', 'Novorizontino Série A 2027', 'Paulistão 2027', 'Corinthians x Novorizontino'],
    faq: [
      { pergunta: 'Quando o FURIA Novorizontino anunciou o último reforço?', resposta: 'Em 22 de dezembro, o meia Eduardo, ex-Mirassol. Até a manhã de 26/12 não houve outro anúncio oficial, e o site do clube não publicava nada desde aquele dia.' },
      { pergunta: 'Quantos reforços ainda vão chegar ao Novorizontino?', resposta: 'O presidente Genilson Rocha Santos disse ao Vox Sports, em 22/12, que vêm pelo menos mais três. O executivo Edgard Montemor falou ao ge em 11 a 12 nomes.' },
      { pergunta: 'O Gui Negão vai jogar no Novorizontino?', resposta: 'Ainda não há definição. Segundo a Itatiaia (24/12), o Corinthians tem propostas do Internacional, do FURIA Novorizontino e do Erzurumspor, e considera manter o atacante.' },
      { pergunta: 'Quando o Novorizontino estreia em 2027?', resposta: 'No sábado, 9 de janeiro, às 16h, contra o Corinthians, em Itaquera, pelo Paulistão. A base estreia antes, na Copinha, em 4 de janeiro, contra o Bahia, em Jaú.' },
    ],
    enquete: { pergunta: 'Qual vai ser o trovão do Tigre antes da estreia?', opcoes: ['Gui Negão', 'Um zagueiro novo', 'Um nome com apelo da FURIA', 'Nada até 9 de janeiro'] },
    conteudo: SILENCIO_TROVAO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/silencio-que-antecede-o-trovao-furia-novorizontino-mercado-reforcos.webp',
    capa_mobile: '/img/materias/silencio-que-antecede-o-trovao-furia-novorizontino-mercado-reforcos-mobile.webp',
    credito_capa: 'Fotos: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-26T10:00:00-03:00',
    fonte_nome: 'Site oficial do FURIA Novorizontino; Vox Sports (Vox FM); ge; Itatiaia; Terra; Gazeta Esportiva; Lance!; Central da Toca',
    fonte_url: 'https://www.itatiaia.com.br/esportes/futebol/futebol-nacional/futebol-paulista/corinthians/corinthians-acumula-propostas-por-gui-negao-internacional-segue-na-disputa/',
  },
  {
    id: 'estatica-tigre-pelo-mundo-23-paises',
    titulo: 'O Tigre pelo mundo: Portal O Novorizontino chega a 23 países',
    slug: 'portal-o-novorizontino-23-paises-tigre-pelo-mundo',
    categoria: 'Torcida',
    resumo_ia: 'Em dezembro, o Portal O Novorizontino foi acessado em 23 países, em quatro continentes: da Argentina a Angola, de Portugal à Coreia do Sul. Veja as bandeiras e conte se você torce pelo Tigre de fora do Brasil.',
    titulo_seo: 'Portal O Novorizontino chega a 23 países',
    descricao_seo: 'Em 30 dias, o Portal O Novorizontino foi acessado em 23 países e quatro continentes. Veja onde a cobertura do FURIA Novorizontino chegou.',
    palavras_chave: ['Portal O Novorizontino', 'FURIA Novorizontino', 'torcida do Novorizontino no exterior', 'Tigre pelo mundo', 'notícias do Novorizontino'],
    enquete: { pergunta: 'De onde você acompanha o Tigre?', opcoes: ['Novo Horizonte', 'Outra cidade de SP', 'Outro estado', 'Fora do Brasil'] },
    conteudo: TIGRE_PELO_MUNDO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/portal-o-novorizontino-23-paises-tigre-pelo-mundo.webp',
    capa_mobile: '/img/materias/portal-o-novorizontino-23-paises-tigre-pelo-mundo-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino · Dados: Vercel Analytics',
    criado_em: '2026-12-24T23:45:00-03:00',
    fonte_nome: 'Vercel Analytics (acessos ao portal, 30 dias até 24/12/2026)',
    fonte_url: 'https://vercel.com/docs/analytics',
  },
  {
    id: 'estatica-raio-x-elenco-esquadrao-enderson-2027',
    titulo: 'Raio-x do elenco do FURIA Novorizontino: o esquadrão de Enderson para 2027',
    slug: 'raio-x-elenco-furia-novorizontino-2027-esquadrao-enderson-moreira',
    categoria: 'Análise',
    resumo_ia: 'Oito reforços, o meio-campo campeão mantido e um ataque ainda em obras: o portal analisa o elenco do FURIA Novorizontino setor por setor, mostra três formações possíveis para Enderson Moreira e o que o Tigre leva de vantagem para o Paulistão e a Série A.',
    titulo_seo: 'Elenco do Novorizontino 2027: raio-x e formações de Enderson',
    descricao_seo: 'Raio-x do elenco do FURIA Novorizontino: o 4-3-3 do título, setor por setor, três formações possíveis e as vantagens no Paulistão e na Série A 2027.',
    palavras_chave: ['elenco Novorizontino 2027', 'FURIA Novorizontino escalação', 'Enderson Moreira esquema tático', 'Novorizontino 4-3-3', 'Novorizontino Série A 2027', 'Novorizontino Paulistão 2027', 'reforços Novorizontino'],
    faq: [
      { pergunta: 'Qual esquema o Novorizontino de Enderson Moreira usa?', resposta: 'O 4-3-3 foi o desenho mais usado na reta final do título da Série B 2026, segundo o Tudo Sobre Paulista e o Livescore. Em 2025, Enderson também usou um 4-4-2 com dois volantes e dois meias.' },
      { pergunta: 'Quantos reforços o FURIA Novorizontino anunciou para 2027?', resposta: 'Oito até 23 de dezembro: Jefferson Maciel, Carlos Eduardo, Lucas Ribeiro, Marcelo Hermes, Kauan Alemão (volta de empréstimo), Perotti, Neto Moura e Eduardo.' },
      { pergunta: 'Quando o FURIA Novorizontino estreia em 2027?', resposta: 'No Paulistão, contra o Corinthians, no sábado, 9 de janeiro, às 16h, em Itaquera. Na Série A, a estreia é em casa contra o Coritiba, em 27 ou 28 de janeiro.' },
    ],
    enquete: { pergunta: 'Qual formação você quer ver na estreia contra o Corinthians?', opcoes: ['4-3-3 do título', '4-2-3-1 com Eduardo de 10', '4-4-2 com Perotti e Carlos Eduardo'] },
    conteudo: RAIO_X_ELENCO_ESQUADRAO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/raio-x-elenco-furia-novorizontino-2027-esquadrao-enderson-moreira.webp',
    capa_mobile: '/img/materias/raio-x-elenco-furia-novorizontino-2027-esquadrao-enderson-moreira-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino, com fotos de divulgação do FURIA Novorizontino',
    criado_em: '2026-12-24T11:40:00-03:00',
    fonte_nome: 'FURIA Novorizontino; ge; Transfermarkt; Agência Futebol Interior; FPF; CBF',
    fonte_url: 'https://ge.globo.com/sp/tem-esporte/futebol/times/novorizontino/',
  },
  {
    id: 'estatica-copa-do-brasil-2027',
    titulo: 'Copa do Brasil 2027: quando o FURIA Novorizontino estreia e como funciona',
    slug: 'copa-do-brasil-2027-furia-novorizontino-quando-estreia-quinta-fase-regras',
    categoria: 'Copa do Brasil',
    resumo_ia: 'O Tigre entra direto na quinta fase, com jogos de ida e volta e quatro datas possíveis entre fevereiro e abril. Veja quem pode ser o adversário, as regras, o dinheiro em jogo e o que o Jorjão precisa ter.',
    titulo_seo: 'Copa do Brasil 2027: quando o Novorizontino estreia',
    descricao_seo: 'FURIA Novorizontino entra na quinta fase da Copa do Brasil 2027, em ida e volta. Veja as quatro datas, os possíveis adversários, as regras e a premiação.',
    palavras_chave: ['Copa do Brasil 2027', 'Novorizontino Copa do Brasil', 'FURIA Novorizontino', 'quinta fase Copa do Brasil 2027', 'datas Copa do Brasil 2027', 'premiação Copa do Brasil'],
    faq: [
      { pergunta: 'Em que fase o FURIA Novorizontino entra na Copa do Brasil 2027?', resposta: 'Na quinta fase, junto com os demais clubes da Série A, em confronto de ida e volta.' },
      { pergunta: 'Quando o Novorizontino estreia na Copa do Brasil 2027?', resposta: 'Em uma das quatro datas reservadas pela CBF para a quinta fase: 24 de fevereiro, 3 de março, 17 de março e 21 de abril. A data exata ainda vai ser definida.' },
      { pergunta: 'Quem é o adversário do Novorizontino?', resposta: 'Ainda não há adversário. O confronto e os mandos de campo vão sair em sorteio da CBF.' },
      { pergunta: 'Quem transmite a Copa do Brasil 2027?', resposta: 'Grupo Globo, Disney e Amazon têm os direitos. O Prime Video exibe jogos a partir da quinta fase, e as partidas não escolhidas pelas emissoras ficam na CBF TV, segundo a CBF.' },
    ],
    enquete: { pergunta: 'Até onde o Tigre vai na Copa do Brasil?', opcoes: ['Cai na estreia', 'Oitavas', 'Quartas ou mais'] },
    conteudo: COPA_DO_BRASIL_2027.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/copa-do-brasil-2027-furia-novorizontino-quando-estreia-quinta-fase-regras.webp',
    capa_mobile: '/img/materias/copa-do-brasil-2027-furia-novorizontino-quando-estreia-quinta-fase-regras-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-24T12:00:00-03:00',
    fonte_nome: 'CBF (regulamento e calendário de 2027)',
    fonte_url: 'https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro/a/cbf-oficializa-calendario-do-futebol-profissional-masculino-de-2027',
  },
  {
    id: 'estatica-mirassol-2-0-trio',
    titulo: 'Mirassol 2.0? FURIA Novorizontino já tem trio do rival para a Série A',
    slug: 'mirassol-2-0-furia-novorizontino-trio-neto-moura-eduardo-carlos-eduardo',
    categoria: 'Mercado',
    resumo_ia: 'Neto Moura, Eduardo e Carlos Eduardo deixaram o Mirassol e chegaram ao FURIA Novorizontino sem custo de transferência, segundo o ge. São três das oito chegadas oficiais do Tigre para a primeira Série A. Veja quem são, como podem entrar no time, a admiração pelo rival e a análise do portal.',
    titulo_seo: 'Mirassol 2.0? Novorizontino tem trio do rival para 2027',
    descricao_seo: 'Neto Moura, Eduardo e Carlos Eduardo trocaram o Mirassol pelo FURIA Novorizontino sem custo de transferência. Veja quem são e como entram no time da Série A.',
    palavras_chave: ['Mirassol Novorizontino', 'Neto Moura Novorizontino', 'Eduardo Novorizontino', 'Carlos Eduardo Novorizontino', 'reforços Novorizontino 2027', 'FURIA Novorizontino Série A'],
    faq: [
      { pergunta: 'Quais jogadores do Mirassol foram para o Novorizontino?', resposta: 'O volante Neto Moura, o meia Eduardo e o atacante Carlos Eduardo, todos anunciados oficialmente pelo FURIA Novorizontino em dezembro de 2026.' },
      { pergunta: 'O Novorizontino pagou ao Mirassol pelos três?', resposta: 'Não. Segundo o ge, os três chegaram sem custo de transferência, porque os contratos com o Mirassol terminavam com o fim da temporada. Salários e duração dos contratos não foram divulgados.' },
      { pergunta: 'Quando o Novorizontino estreia em 2027?', resposta: 'No Paulistão, no sábado, 9 de janeiro, às 16h, contra o Corinthians, em Itaquera.' },
    ],
    enquete: { pergunta: 'Qual ex-Mirassol vai fazer mais falta ao rival?', opcoes: ['Neto Moura', 'Eduardo', 'Carlos Eduardo'] },
    conteudo: MIRASSOL_2_0_TRIO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/mirassol-2-0-furia-novorizontino-trio-neto-moura-eduardo-carlos-eduardo.webp',
    capa_mobile: '/img/materias/mirassol-2-0-furia-novorizontino-trio-neto-moura-eduardo-carlos-eduardo-mobile.webp',
    credito_capa: 'Fotos dos jogadores: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-24T09:00:00-03:00',
    fonte_nome: 'FURIA Novorizontino (anúncios oficiais); ge',
    fonte_url: 'https://www.gremionovorizontino.com.br/',
  },
  {
    id: 'estatica-pedro-zenatti-londrina-2027',
    titulo: 'Pedro Zenatti deixa o FURIA Novorizontino e vai jogar 2027 no Londrina',
    slug: 'pedro-zenatti-emprestado-londrina-2027-furia-novorizontino',
    categoria: 'Elenco',
    resumo_ia: 'O atacante de 20 anos, cria da base do Tigre, foi emprestado ao Londrina até o fim de 2027 para disputar Paranaense, Copa do Brasil e Série C. Ele estreou no profissional em 2026, com cinco jogos na Copa Sul-Sudeste. Veja a trajetória, o que ele vai encontrar no Paraná e a análise do portal.',
    titulo_seo: 'Pedro Zenatti é emprestado pelo Novorizontino ao Londrina',
    descricao_seo: 'O atacante Pedro Zenatti, de 20 anos, deixa o FURIA Novorizontino e vai jogar 2027 no Londrina, por empréstimo, no Paranaense, na Copa do Brasil e na Série C.',
    palavras_chave: ['Pedro Zenatti', 'Zenatti Londrina', 'Londrina reforço 2027', 'Novorizontino empréstimo', 'base Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Pedro Zenatti saiu do Novorizontino?', resposta: 'Sim, por empréstimo. O Londrina anunciou em 22/12 a chegada do atacante, emprestado pelo FURIA Novorizontino até o fim de 2027, segundo o ge Paraná.' },
      { pergunta: 'Quais campeonatos Zenatti vai jogar pelo Londrina?', resposta: 'O Campeonato Paranaense, a Copa do Brasil e a Série C do Brasileiro. A estreia do Londrina é em 6 de janeiro, contra o Foz do Iguaçu, no Estádio do ABC.' },
      { pergunta: 'Quantos jogos Zenatti fez pelo profissional do Tigre?', resposta: 'Cinco, todos pela Copa Sul-Sudeste de 2026, segundo o ge. No mesmo ano, ele foi emprestado ao Santo André para a Copa Paulista.' },
    ],
    enquete: { pergunta: 'O empréstimo de Zenatti foi uma boa decisão?', opcoes: ['Sim, ele precisa jogar', 'Não, devia ficar no elenco', 'Depende de ter opção de volta'] },
    conteudo: ZENATTI_LONDRINA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/pedro-zenatti-emprestado-londrina-2027-furia-novorizontino.webp',
    capa_mobile: '/img/materias/pedro-zenatti-emprestado-londrina-2027-furia-novorizontino-mobile.webp',
    credito_capa: 'Fundo: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-23T22:30:00-03:00',
    fonte_nome: 'Londrina Esporte Clube, via ge Paraná',
    fonte_url: 'https://ge.globo.com/pr/futebol/times/londrina/noticia/2026/12/22/londrina-acerta-com-atacante-do-novorizontino-para-2027.ghtml',
  },
  {
    id: 'estatica-genilson-vox-sports',
    titulo: 'FURIA Novorizontino: presidente diz que Gui Negão é o mais perto de chegar',
    slug: 'genilson-presidente-furia-novorizontino-gui-negao-patrick-romulo-jorjao-vox-sports',
    categoria: 'Mercado',
    resumo_ia: 'Ao Vox Sports, o presidente Genilson Rocha Santos disse que Gui Negão é "o que tá mais próximo de ser o verdadeiro", que Patrick está vendido ao São Paulo e só falta assinar, e que vêm pelo menos mais três reforços. Ele também falou de Rômulo, do Santos, da Kings League, da iluminação do Jorjão e dos ingressos.',
    titulo_seo: 'Presidente do Novorizontino: Gui Negão perto e Patrick vendido',
    descricao_seo: 'Genilson Rocha Santos, presidente do FURIA Novorizontino, fala de Gui Negão, Patrick, Rômulo, mais três reforços, a iluminação do Jorjão e os ingressos.',
    palavras_chave: ['Genilson Rocha Santos', 'presidente Novorizontino', 'Gui Negão Novorizontino', 'Patrick São Paulo', 'Rômulo Novorizontino', 'Jorjão iluminação', 'ingressos Novorizontino', 'reforços Novorizontino 2027', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Gui Negão vai jogar no Novorizontino?', resposta: 'Ainda não há anúncio. Ao Vox Sports, em 22/12, o presidente Genilson Rocha Santos disse que Gui Negão é "o que tá mais próximo de ser o verdadeiro" entre os nomes ligados ao clube. O Corinthians analisa também uma proposta da Turquia.' },
      { pergunta: 'Patrick foi vendido ao São Paulo?', resposta: 'Segundo o presidente Genilson Rocha Santos, todos os termos foram definidos, inclusive com a Portuguesa, e só falta a assinatura. Patrick já treina separado do grupo.' },
      { pergunta: 'Quantos reforços o Novorizontino ainda vai contratar?', resposta: 'O presidente disse que serão "pelo menos mais três contratações nesse início", sem citar nomes.' },
      { pergunta: 'A estreia na Série A vai ser no Jorjão?', resposta: 'O clube quer jogar em Novo Horizonte, mas, segundo o presidente, a iluminação ainda não atinge o padrão da CBF. Os novos refletores vêm do exterior, e o clube discute um plano B com a CBF.' },
    ],
    enquete: { pergunta: 'Qual fala do presidente mais te animou?', opcoes: ['Gui Negão perto', 'Mais três reforços', 'Chance para Lelete e Dedo', 'Rômulo pode voltar'] },
    conteudo: GENILSON_VOX_SPORTS.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/genilson-presidente-furia-novorizontino-gui-negao-patrick-romulo-jorjao-vox-sports.webp',
    capa_mobile: '/img/materias/genilson-presidente-furia-novorizontino-gui-negao-patrick-romulo-jorjao-vox-sports-mobile.webp',
    credito_capa: 'Foto: Reprodução/YouTube Vox Sports NH · Arte: Portal O Novorizontino',
    video_youtube: '9mFuZ-jB75E',
    video_ao_vivo: false,
    criado_em: '2026-12-23T20:40:00-03:00',
    fonte_nome: 'Vox Sports (Vox FM, Novo Horizonte); ge',
    fonte_url: 'https://www.youtube.com/watch?v=9mFuZ-jB75E',
  },
  {
    id: "estatica-tigres-em-acao-pde-2026",
    titulo: "Tigres em Ação: projeto social do FURIA Novorizontino atende 40 crianças",
    slug: "tigres-em-acao-projeto-social-furia-novorizontino-40-criancas-futsal-novo-horizonte",
    categoria: "Clube",
    resumo_ia: "O PDE Tigres em Ação, do FURIA Novorizontino com a Secretaria de Educação de Novo Horizonte, levou o futsal a 40 crianças de 6 a 10 anos entre julho e dezembro, com frequência escolar mínima de 75% e metade das vagas para meninas. O clube quer levar o projeto a mais escolas em 2027. Veja como funciona, o que diz a Lei da SAF e a análise do portal.",
    titulo_seo: "Tigres em Ação: o projeto social do Novorizontino",
    descricao_seo: "O PDE Tigres em Ação, do FURIA Novorizontino, levou o futsal a 40 crianças de Novo Horizonte em 2026 e quer chegar a mais escolas em 2027.",
    palavras_chave: ["Tigres em Ação", "projeto social Novorizontino", "PDE Novorizontino", "FURIA Novorizontino Novo Horizonte", "Lei da SAF PDE", "futsal Novo Horizonte"],
    faq: [{"pergunta": "O que é o Tigres em Ação?", "resposta": "É o Programa de Desenvolvimento Educacional e Social (PDE) do FURIA Novorizontino, que leva iniciação ao futsal a crianças da rede municipal de Novo Horizonte em parceria com a Secretaria de Educação."}, {"pergunta": "Quantas crianças participaram em 2026?", "resposta": "40 crianças de 6 a 10 anos, entre julho e dezembro, segundo o clube."}, {"pergunta": "O projeto vai continuar em 2027?", "resposta": "Segundo o diretor-presidente Genilson da Rocha Santos, a expectativa é levar o programa a mais escolas de Novo Horizonte em 2027."}],
    conteudo: TIGRES_EM_ACAO_PDE_2026.trim(),
    autor_ia: "Redação O Novorizontino",
    imagem_capa: "/img/materias/tigres-em-acao-projeto-social-furia-novorizontino-40-criancas-futsal-novo-horizonte-v2.webp",
    capa_mobile: "/img/materias/tigres-em-acao-projeto-social-furia-novorizontino-40-criancas-futsal-novo-horizonte-v2-mobile.webp",
    credito_capa: "Ilustração e arte: Portal O Novorizontino",
    criado_em: "2026-12-27T14:00:00-03:00",
    fonte_nome: "Assessoria de imprensa do FURIA Novorizontino; Lei 14.193/2021",
    fonte_url: "https://www.gremionovorizontino.com.br/2026/12/21/pde-tigres-em-acao-encerra-primeira-temporada-com-40-criancas-atendidas-em-novo-horizonte/",
  },
  {
    id: "estatica-raio-x-tres-primeiros-adversarios-paulistao-2027",
    titulo: "Raio-x da largada: Corinthians, Capivariano e Bragantino contra o Tigre",
    slug: "raio-x-corinthians-capivariano-bragantino-primeiros-adversarios-furia-novorizontino-paulistao-2027",
    categoria: "Paulistão",
    resumo_ia: "O FURIA Novorizontino abre o Paulistão 2027 com três jogos em oito dias. O Corinthians volta aos treinos só em 2 de janeiro, o Capivariano aposta em jogadores de confiança de Élio Sizenando e o Bragantino, 8º na Série A, já começou a pré-temporada. Veja como chega cada um, o retrospecto e a análise do portal.",
    titulo_seo: "Raio-x: os 3 primeiros adversários do Novorizontino",
    descricao_seo: "Corinthians, Capivariano e Bragantino: como chegam os três primeiros adversários do FURIA Novorizontino no Paulistão 2027, retrospecto e análise.",
    palavras_chave: ["adversários Novorizontino Paulistão 2027", "Corinthians x Novorizontino", "Novorizontino x Capivariano", "Novorizontino x Bragantino", "retrospecto Novorizontino", "FURIA Novorizontino Paulistão"],
    faq: [{"pergunta": "Quais são os três primeiros adversários do FURIA Novorizontino no Paulistão 2027?", "resposta": "Corinthians, fora, em 9/1; Capivariano, no Jorjão, em 12/1; e Red Bull Bragantino, no Jorjão, em 16/1."}, {"pergunta": "Qual é o retrospecto do Novorizontino contra o Corinthians?", "resposta": "12 jogos, com 3 vitórias do Tigre, 1 empate e 8 derrotas, segundo o Transfermarkt e o ogol."}, {"pergunta": "Qual foi o último jogo contra o Bragantino?", "resposta": "Bragantino 3 x 0 Novorizontino, pela 8ª rodada do Paulistão de 2026."}],
    enquete: {"pergunta": "Qual dos três jogos é o mais difícil?", "opcoes": ["Corinthians, em Itaquera", "Capivariano, no Jorjão", "Bragantino, no Jorjão"]},
    conteudo: RAIO_X_TRES_PRIMEIROS_ADVERSARIOS.trim(),
    autor_ia: "Redação O Novorizontino",
    imagem_capa: "/img/materias/raio-x-corinthians-capivariano-bragantino-primeiros-adversarios-furia-novorizontino-paulistao-2027.webp",
    capa_mobile: "/img/materias/raio-x-corinthians-capivariano-bragantino-primeiros-adversarios-furia-novorizontino-paulistao-2027-mobile.webp",
    credito_capa: "Fotos dos jogadores: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino",
    criado_em: "2026-12-26T16:00:00-03:00",
    fonte_nome: "FURIA Novorizontino; Red Bull Bragantino; Capivariano; FPF via ge; ge; Canal GOAT",
    fonte_url: "https://www.redbullbragantino.com/br-pt/noticias/red-bull-bragantino-encerra-2026-com-59-jogos-disputados-e-vaga-na-conmebol-sudamericana",
  },
  {
    id: "estatica-estreia-paulistao-2027-sabado-9-janeiro",
    titulo: "FURIA Novorizontino estreia no Paulistão no sábado, 9 de janeiro, às 16h",
    slug: "estreia-furia-novorizontino-paulistao-2027-sabado-9-janeiro-16h-datas-novas",
    categoria: "Paulistão",
    resumo_ia: "A tabela detalhada da FPF antecipou a estreia do Tigre para o sábado, 9 de janeiro, às 16h, contra o Corinthians, em Itaquera, com TNT e HBO Max. O primeiro jogo no Jorjão é terça, 12/01, contra o Capivariano. Veja as datas novas dos oito jogos, o que muda para quem vai a Itaquera e a maratona com a Série A.",
    titulo_seo: "Novorizontino estreia no Paulistão sábado, 9/1, às 16h",
    descricao_seo: "Oficial: FURIA Novorizontino abre o Paulistão 2027 contra o Corinthians no sábado, 9/1, às 16h, com TNT e HBO Max. Veja as datas novas dos oito jogos.",
    palavras_chave: ["estreia Novorizontino Paulistão 2027", "Corinthians x Novorizontino", "Corinthians x FURIA Novorizontino", "tabela Paulistão 2027 Novorizontino", "Novorizontino x Capivariano", "jogos do Novorizontino", "FURIA Novorizontino"],
    faq: [{"pergunta": "Quando é a estreia do FURIA Novorizontino no Paulistão 2027?", "resposta": "No sábado, 9 de janeiro de 2027, às 16h, contra o Corinthians, na Neo Química Arena, segundo o clube e o site oficial do Corinthians."}, {"pergunta": "Onde assistir a Corinthians x FURIA Novorizontino?", "resposta": "Pela tabela da FPF publicada pelo ge, na TNT e na HBO Max."}, {"pergunta": "Quando é o primeiro jogo do Tigre no Jorjão?", "resposta": "Na terça-feira, 12 de janeiro, às 19h, contra o Capivariano."}, {"pergunta": "A data da estreia mudou?", "resposta": "Sim. A tabela básica de novembro indicava domingo, 10 de janeiro. A tabela detalhada de 22 de dezembro antecipou o jogo para sábado, 9."}],
    enquete: {"pergunta": "Quantos pontos o Tigre faz na primeira semana?", "opcoes": ["0 a 3 pontos", "4 pontos", "6 pontos", "9 pontos"]},
    conteudo: ESTREIA_PAULISTAO_SABADO_9_JANEIRO.trim(),
    autor_ia: "Redação O Novorizontino",
    imagem_capa: "/img/materias/estreia-furia-novorizontino-paulistao-2027-sabado-9-janeiro-16h-datas-novas.webp",
    capa_mobile: "/img/materias/estreia-furia-novorizontino-paulistao-2027-sabado-9-janeiro-16h-datas-novas-mobile.webp",
    credito_capa: "Foto: Juan Rodrigues e Rainier Moura/FURIA Novorizontino · Arte: Portal O Novorizontino",
    criado_em: "2026-12-23T19:35:00-03:00",
    fonte_nome: "Assessoria de imprensa do FURIA Novorizontino; site oficial do Corinthians; FPF via ge",
    fonte_url: "https://www.gremionovorizontino.com.br/2026/12/22/duas-estreias-em-janeiro-furia-novorizontino-abre-o-paulistao-contra-o-corinthians-e-o-brasileirao-diante-do-coritiba/",
  },
  {
    id: "estatica-mercado-virada-do-ano-2026",
    titulo: "Mercado do FURIA Novorizontino na virada do ano: 8 chegaram, falta o ataque",
    slug: "mercado-furia-novorizontino-virada-do-ano-oito-reforcos-quinze-saidas-falta-ataque",
    categoria: "Mercado",
    resumo_ia: "O Tigre fecha 2026 com oito reforços oficiais, quatro renovações e quinze saídas. Sete dos que saíram são atacantes, e três das cinco negociações em aberto também. Veja quem chegou, quem ficou, quem saiu, o caso Gui Negão e a análise setor por setor.",
    titulo_seo: "Mercado do Novorizontino: 8 reforços, 15 saídas e o que falta",
    descricao_seo: "Balanço do mercado do FURIA Novorizontino na virada do ano: quem chegou, quem renovou, quem saiu e as negociações de Gui Negão, Hereda, Yago Felipe, David Braga e Vinícius.",
    palavras_chave: ["mercado Novorizontino", "reforços Novorizontino 2027", "FURIA Novorizontino contratações", "Gui Negão Novorizontino", "Novorizontino Série A 2027", "FURIA Novorizontino"],
    faq: [
      { pergunta: "Quantos reforços o FURIA Novorizontino já anunciou para 2027?", resposta: "Oito, até 23 de dezembro: Jefferson Maciel, Carlos Eduardo, Lucas Ribeiro, Marcelo Hermes, Kauan Alemão, Perotti, Neto Moura e Eduardo." },
      { pergunta: "O Gui Negão vai jogar no Novorizontino?", resposta: "Segundo a Itatiaia e o ge, os termos do empréstimo estão alinhados, mas o Erzurumspor, da Turquia, vai fazer uma proposta, segundo o ge. Até 23/12 não havia anúncio oficial." },
      { pergunta: "Quantos reforços ainda faltam?", resposta: "O executivo Edgard Montemor falou em 11 a 12 contratações. Com oito anunciadas, faltam de três a quatro." },
    ],
    enquete: { pergunta: "Qual posição o Tigre mais precisa reforçar até a estreia?", opcoes: ["Ataque", "Meio-campo", "Lateral direita", "Zaga"] },
    conteudo: MERCADO_VIRADA_ANO_2026.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/mercado-furia-novorizontino-virada-do-ano-oito-reforcos-quinze-saidas-falta-ataque.webp',
    capa_mobile: '/img/materias/mercado-furia-novorizontino-virada-do-ano-oito-reforcos-quinze-saidas-falta-ataque-mobile.webp',
    credito_capa: "Fotos dos jogadores: Divulgação/FURIA Novorizontino · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino",
    criado_em: "2026-12-26T18:00:00-03:00",
    fonte_nome: "Anúncios do FURIA Novorizontino; Itatiaia e CNN Brasil; ge; Band",
    fonte_url: "https://www.cnnbrasil.com.br/esportes/futebol/corinthians/corinthians-aprova-emprestimo-de-gui-negao-ao-novorizontino/",
  },
  {
    id: "estatica-retrospectiva-2026-parte-2-serie-b",
    titulo: "Retrospectiva 2026: do sexto lugar à taça, os jogos que deram a Série B ao Tigre",
    slug: "retrospectiva-2026-parte-2-serie-b-novorizontino-jogos-que-decidiram-titulo",
    categoria: "Brasileirão",
    resumo_ia: "O FURIA Novorizontino perdeu a estreia em casa, ficou nove pontos atrás do líder na metade da Série B e fez 43 pontos no segundo turno. A segunda parte da retrospectiva de 2026 conta o título em nove jogos, com os dois turnos comparados.",
    titulo_seo: "Retrospectiva 2026: os jogos do título da Série B do Tigre",
    descricao_seo: "Do 1 a 3 para o Londrina na estreia ao gol de Juninho em Criciúma: a campanha do título da Série B do FURIA Novorizontino em 2026, jogo a jogo.",
    palavras_chave: ["Novorizontino Série B 2026", "título Série B Novorizontino", "retrospectiva Novorizontino 2026", "FURIA Novorizontino campeão", "Juninho Criciúma Novorizontino"],
    faq: [
      { pergunta: "Em que posição o Novorizontino estava na metade da Série B 2026?", resposta: "Em sexto, com 30 pontos, nove atrás do líder Criciúma, depois da derrota por 1 a 0 no Jorjão em 21 de julho, segundo a Agência Futebol Interior." },
      { pergunta: "Quantos pontos o Tigre fez no segundo turno?", resposta: "43, com 13 vitórias, 4 empates e 2 derrotas, pelo cálculo do portal com os resultados da ESPN." },
      { pergunta: "Quem fez o gol do título?", resposta: "Juninho, que saiu do banco e marcou aos 23 minutos do segundo tempo no 1 a 0 sobre o Criciúma, em 14 de novembro." },
    ],
    enquete: { pergunta: "Qual foi o jogo mais importante da Série B de 2026?", opcoes: ["4 x 1 Londrina, a reação", "5 x 1 Ponte Preta", "2 x 1 Fortaleza, o acesso", "1 x 0 Criciúma, o título"] },
    conteudo: RETRO_2026_PARTE2_SERIE_B.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/retrospectiva-2026-parte-2-serie-b-novorizontino-jogos-que-decidiram-titulo.webp',
    capa_mobile: '/img/materias/retrospectiva-2026-parte-2-serie-b-novorizontino-jogos-que-decidiram-titulo-mobile.webp',
    credito_capa: "Fotos dos jogadores: Divulgação/Novorizontino · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino",
    criado_em: "2026-12-27T10:00:00-03:00",
    fonte_nome: "ESPN; Agência Futebol Interior; GZH",
    fonte_url: "https://www.espn.com.br/futebol/time/resultados/_/id/18127/liga/BRA.2/temporada/2026",
  },
  {
    id: "estatica-corinthians-x-furia-reencontro-semifinal",
    titulo: "Corinthians x FURIA Novorizontino: o reencontro da semifinal e o que mudou",
    slug: "corinthians-x-furia-novorizontino-reencontro-semifinal-o-que-mudou",
    categoria: "Paulistão",
    resumo_ia: "Dez meses depois do 1 a 0 no Jorjão, o Tigre reencontra o Corinthians na estreia do Paulistão 2027, no sábado, 9 de janeiro, às 16h, em Itaquera. Sete dos onze titulares daquela semifinal não seguem no clube, o Corinthians está no terceiro técnico e Gui Negão, que entrou pelo rival, pode mudar de lado.",
    titulo_seo: "Corinthians x Novorizontino: o reencontro da semifinal",
    descricao_seo: "A estreia do Paulistão 2027 em Itaquera, sábado (9) às 16h, repete a semifinal de 2026. Veja quem ficou do time do 1 a 0, o que mudou no Corinthians e o caso Gui Negão.",
    palavras_chave: ["Corinthians x Novorizontino", "Corinthians x FURIA Novorizontino", "estreia Paulistão 2027 Novorizontino", "semifinal Paulistão 2026 Novorizontino Corinthians", "Novorizontino Itaquera"],
    faq: [
      { pergunta: "Quando é Corinthians x FURIA Novorizontino?", resposta: "No sábado, 9 de janeiro de 2027, às 16h, na Neo Química Arena, pela 1ª rodada do Paulistão, segundo a tabela detalhada da FPF divulgada em 22 de dezembro." },
      { pergunta: "Quem fez o gol na semifinal de 2026?", resposta: "Mayk, no 1 a 0 de 28 de fevereiro de 2026, no Jorjão." },
      { pergunta: "Quantos titulares daquela semifinal seguem no Tigre?", resposta: "Quatro, sem saída anunciada até 23 de dezembro: Jordi, Léo Naldi, Luís Oyama e Matheus Bianqui." },
    ],
    enquete: { pergunta: "Qual resultado você espera em Itaquera?", opcoes: ["Vitória do Tigre", "Empate", "Derrota"] },
    conteudo: REENCONTRO_CORINTHIANS_SEMIFINAL.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/corinthians-x-furia-novorizontino-reencontro-semifinal-o-que-mudou.webp',
    capa_mobile: '/img/materias/corinthians-x-furia-novorizontino-reencontro-semifinal-o-que-mudou-mobile.webp',
    credito_capa: "Fotos dos jogadores: Divulgação/Novorizontino · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino",
    criado_em: "2026-12-27T18:00:00-03:00",
    fonte_nome: "Agência Futebol Interior; FPF via Band e Estadão Conteúdo; Agência Brasil; ge",
    fonte_url: "https://www.futebolinterior.com.br/novorizontino-vence-corinthians-paulist/",
  },
  {
    id: 'estatica-gui-negao-erzurumspor',
    titulo: 'Gui Negão: time turco entra na briga com o FURIA Novorizontino, diz o ge',
    slug: 'gui-negao-erzurumspor-turquia-disputa-furia-novorizontino',
    categoria: 'Mercado',
    resumo_ia: 'Segundo o ge, o Erzurumspor, da Turquia, vai propor ao Corinthians empréstimo de seis meses e opção de compra de 3,5 milhões de euros pelo atacante de 19 anos. O Tigre oferece R$ 1 milhão por um ano, sem opção de compra. Compare as propostas, veja os cenários e a análise do portal.',
    titulo_seo: 'Gui Negão: clube turco disputa com o Novorizontino',
    descricao_seo: 'Segundo o ge, o Erzurumspor vai propor seis meses de empréstimo e compra de €3,5 mi por Gui Negão. O Tigre oferece R$ 1 mi por um ano. Compare.',
    palavras_chave: ['Gui Negão', 'Gui Negão Novorizontino', 'Gui Negão Erzurumspor', 'Gui Negão Turquia', 'Gui Negão Corinthians', 'Gui Negão empréstimo', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Gui Negão vai jogar no Novorizontino?', resposta: 'Ainda não há acordo assinado. Segundo o ge, os termos com o FURIA Novorizontino estão alinhados, mas o estafe espera a proposta oficial do Erzurumspor, da Turquia, antes de decidir com o Corinthians.' },
      { pergunta: 'O que o Erzurumspor oferece por Gui Negão?', resposta: 'Segundo o ge, empréstimo de seis meses, cerca de US$ 100 mil ao Corinthians, salário pago integralmente e opção de compra de 3,5 milhões de euros.' },
      { pergunta: 'O que o Novorizontino oferece por Gui Negão?', resposta: 'Segundo o ge, R$ 1 milhão pelo empréstimo de um ano, salário pago integralmente pelo Tigre, taxa de vitrine de 15% e nenhuma opção de compra.' },
    ],
    enquete: { pergunta: 'Gui Negão: onde você acha que ele vai jogar em 2027?', opcoes: ['No Tigre, por empréstimo', 'Na Turquia', 'Fica no Corinthians', 'Em outro clube'] },
    conteudo: GUI_NEGAO_ERZURUMSPOR.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/gui-negao-erzurumspor-turquia-disputa-furia-novorizontino.webp',
    capa_mobile: '/img/materias/gui-negao-erzurumspor-turquia-disputa-furia-novorizontino-mobile.webp',
    credito_capa: 'Fundo: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-23T12:14:00-03:00',
    fonte_nome: 'ge; Identidade Corinthiana; Placar; Band; ESPN',
    fonte_url: 'https://ge.globo.com/futebol/times/corinthians/noticia/2026/12/23/time-da-turquia-entra-na-disputa-para-contratar-o-atacante-gui-negao-do-corinthians.ghtml',
  },
  {
    id: 'estatica-patrick-presidente-confirma-acerto',
    titulo: 'Patrick no São Paulo: presidente do FURIA Novorizontino confirma acerto',
    slug: 'patrick-sao-paulo-presidente-confirma-acerto-nao-tem-mais-volta-furia-novorizontino',
    categoria: 'Mercado',
    resumo_ia: 'Genilson Rocha Santos disse à rádio Energia 97 que a venda do zagueiro Patrick ao São Paulo "não tem mais volta" e que só falta trocar os papéis. Segundo o ge, o negócio é de cerca de 1 milhão de euros, pago em março e junho, e a Portuguesa tem 30%. Veja quanto fica com o Tigre, como fica a zaga e a análise do portal.',
    titulo_seo: 'Patrick no São Paulo: presidente do Tigre confirma acerto',
    descricao_seo: 'Presidente do FURIA Novorizontino diz que a venda de Patrick ao São Paulo "não tem mais volta". Valores, parcelas, a parte da Portuguesa e a zaga sem ele.',
    palavras_chave: ['Patrick São Paulo', 'Patrick Novorizontino', 'Patrick zagueiro', 'presidente Novorizontino Patrick', 'Genilson Rocha Santos', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'O Patrick vai para o São Paulo?', resposta: 'Segundo o presidente do FURIA Novorizontino, Genilson Rocha Santos, sim: o acordo com o São Paulo e com a Portuguesa está fechado e só falta trocar a documentação. Até 23 de dezembro, nenhum dos clubes tinha feito anúncio oficial.' },
      { pergunta: 'Quanto o Novorizontino vai receber por Patrick?', resposta: 'Segundo o ge, o negócio é de cerca de 1 milhão de euros, perto de R$ 6 milhões, pago em março e junho de 2027. A Portuguesa tem 30% dos direitos econômicos. Pela simulação do portal, o Tigre fica com cerca de R$ 4,2 milhões.' },
    ],
    enquete: { pergunta: 'A venda de Patrick foi um bom negócio para o Tigre?', opcoes: ['Sim, bom negócio', 'Não, valia mais', 'Só se a reposição vier logo'] },
    conteudo: PATRICK_ACERTO_PRESIDENTE.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/patrick-sao-paulo-presidente-confirma-acerto-nao-tem-mais-volta-furia-novorizontino.webp',
    capa_mobile: '/img/materias/patrick-sao-paulo-presidente-confirma-acerto-nao-tem-mais-volta-furia-novorizontino-mobile.webp',
    credito_capa: 'Foto do jogador: Divulgação/FURIA Novorizontino · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-23T12:07:00-03:00',
    fonte_nome: 'Presidente Genilson Rocha Santos à rádio Energia 97, via Blog do São Paulo; ge',
    fonte_url: 'https://saopaulo.blog/2026/12/22/presidente-novorizontino-confirma-acordo-patrick-sao-paulo-portuguesa/',
  },
  {
    id: 'estatica-retrospectiva-2026-parte-1-paulistao',
    titulo: 'Retrospectiva 2026, parte 1: o Paulistão que apresentou o Tigre ao Brasil',
    slug: 'retrospectiva-2026-parte-1-paulistao-novorizontino-final-selecao-desmontada',
    categoria: 'Paulistão',
    resumo_ia: 'Líder da primeira fase, 4 a 0 no Palmeiras, Santos e Corinthians eliminados e a primeira final da história. A primeira parte da retrospectiva de 2026 conta o Paulistão jogo a jogo e mostra que os quatro do Tigre na seleção do campeonato já não estão no clube.',
    titulo_seo: 'Retrospectiva 2026: o Paulistão do Novorizontino jogo a jogo',
    descricao_seo: 'Líder da 1ª fase, 4 a 0 no Palmeiras e a primeira final. Relembre o Paulistão 2026 do Novorizontino e veja quem daquele time saiu para 2027.',
    palavras_chave: ['retrospectiva Novorizontino 2026', 'Novorizontino Paulistão 2026', 'Novorizontino 4 x 0 Palmeiras', 'Robson artilheiro Paulistão', 'seleção do Paulistão 2026', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Como foi o Novorizontino no Paulistão 2026?', resposta: 'Terminou a primeira fase em primeiro lugar, com 16 pontos, eliminou o Santos (2 a 1) e o Corinthians (1 a 0) e perdeu a final para o Palmeiras, por 1 a 0 em Barueri e 2 a 1 no Jorjão.' },
      { pergunta: 'Quem do Novorizontino entrou na seleção do Paulistão 2026?', resposta: 'Dantas, Mayk, Rômulo e Robson, que também foi o artilheiro do campeonato. Nenhum dos quatro está no elenco de 2027.' },
    ],
    enquete: { pergunta: 'Qual foi o maior jogo do Tigre no Paulistão 2026?', opcoes: ['4 a 0 no Palmeiras', '2 a 1 no Santos', '1 a 0 no Corinthians'] },
    conteudo: RETRO_2026_PARTE1_PAULISTAO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/retrospectiva-2026-parte-1-paulistao-novorizontino-final-selecao-desmontada.webp',
    capa_mobile: '/img/materias/retrospectiva-2026-parte-1-paulistao-novorizontino-final-selecao-desmontada-mobile.webp',
    credito_capa: 'Fotos dos jogadores: Divulgação/Novorizontino · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-26T10:00:00-03:00',
    fonte_nome: 'FPF; Agência Brasil; Orb Sports; ge',
    fonte_url: 'https://futebolpaulista.com.br/Noticias/Detalhe.aspx?Noticia=32070',
  },
  {
    id: 'estatica-eduardo-oficial',
    titulo: 'Tem campeão no Tigre: FURIA Novorizontino anuncia Eduardo, meia campeão da Libertadores e artilheiro do Mirassol',
    slug: 'eduardo-oficial-furia-novorizontino-meia-campeao-libertadores-artilheiro-mirassol',
    categoria: 'Mercado',
    resumo_ia: 'O FURIA Novorizontino anunciou nesta terça-feira (22) o meia Eduardo, de 37 anos, artilheiro do Mirassol em 2026 com 11 gols em 44 jogos. Campeão da Libertadores e do Brasileirão pelo Botafogo em 2024 e ídolo do Al-Hilal, ele chega com 148 jogos de Série A. Veja a carreira, os números, como fica o meio-campo e a análise do portal.',
    titulo_seo: 'Eduardo no Novorizontino: meia campeão é anunciado',
    descricao_seo: 'Oficial: o FURIA Novorizontino anuncia o meia Eduardo, artilheiro do Mirassol em 2026 e campeão da Libertadores. Carreira, números e o que muda no meio.',
    palavras_chave: ['Eduardo', 'Eduardo Novorizontino', 'Eduardo Mirassol', 'Eduardo meia', 'Sheik Cadu', 'Carlos Eduardo de Oliveira Alves', 'reforços Novorizontino 2027', 'contratações Novorizontino', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Eduardo foi contratado pelo Novorizontino?', resposta: 'Sim. O FURIA Novorizontino anunciou a contratação do meia em 22 de dezembro de 2026, para a temporada 2027.' },
      { pergunta: 'Quantos gols Eduardo fez pelo Mirassol em 2026?', resposta: 'Foram 11 gols em 44 jogos, segundo o FURIA Novorizontino, entre Libertadores, Brasileirão, Copa do Brasil e Paulistão. Ele terminou a temporada como artilheiro do Mirassol.' },
      { pergunta: 'Eduardo é o mesmo Carlos Eduardo que já tinha sido anunciado?', resposta: 'Não. O meia Eduardo se chama Carlos Eduardo de Oliveira Alves e tem 37 anos. O atacante Carlos Eduardo, de 30 anos, também ex-Mirassol, foi anunciado em 14 de dezembro. São jogadores diferentes.' },
      { pergunta: 'Qual é a duração do contrato de Eduardo?', resposta: 'O clube não informou no anúncio. Em 18 de dezembro, o ge publicou que o vínculo seria de um ano.' },
      { pergunta: 'Quais títulos Eduardo tem na carreira?', resposta: 'Entre outros, a Libertadores e o Brasileirão de 2024 pelo Botafogo e a Liga dos Campeões da Ásia de 2019 pelo Al-Hilal, onde também foi campeão saudita três vezes, segundo o Transfermarkt.' },
    ],
    enquete: { pergunta: 'Qual vai ser o papel de Eduardo no Tigre em 2027?', opcoes: ['Titular no meio', 'Arma para os jogos grandes', 'Reserva de luxo', 'Líder do vestiário'] },
    conteudo: EDUARDO_OFICIAL.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/eduardo-oficial-furia-novorizontino-meia-campeao-libertadores-artilheiro-mirassol.webp',
    capa_mobile: '/img/materias/eduardo-oficial-furia-novorizontino-meia-campeao-libertadores-artilheiro-mirassol-mobile.webp',
    credito_capa: 'Foto do jogador: FURIA Novorizontino/Divulgação · Arte: Portal O Novorizontino',
    criado_em: '2026-12-22T14:50:00-03:00',
    fonte_nome: 'FURIA Novorizontino (anúncio oficial); Transfermarkt; ge; Lance!',
    fonte_url: 'https://www.transfermarkt.com.br/eduardo/erfolge/spieler/110078',
  },
  {
    id: 'estatica-neto-moura-oficial',
    titulo: 'Oficial: FURIA Novorizontino anuncia Neto Moura, volante recordista de jogos do Mirassol',
    slug: 'neto-moura-oficial-furia-novorizontino-volante-recordista-mirassol',
    categoria: 'Mercado',
    resumo_ia: 'O FURIA Novorizontino anunciou nesta segunda-feira (21) o volante Neto Moura, de 30 anos, jogador com mais partidas na história do Mirassol (200, segundo o ge). Ele chega com 126 jogos de Série A e seis de Libertadores. Veja a carreira, os números, como fica o meio-campo e a análise do portal.',
    titulo_seo: 'Neto Moura no Novorizontino: volante é anunciado',
    descricao_seo: 'Oficial: o FURIA Novorizontino anuncia o volante Neto Moura, recordista de jogos do Mirassol, com 126 partidas de Série A. Carreira, números e o que muda.',
    palavras_chave: ['Neto Moura', 'Neto Moura Novorizontino', 'Neto Moura Mirassol', 'Neto Moura volante', 'reforços Novorizontino 2027', 'contratações Novorizontino', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Neto Moura foi contratado pelo Novorizontino?', resposta: 'Sim. O FURIA Novorizontino anunciou a contratação do volante no Instagram oficial na noite de 21 de dezembro de 2026, para a temporada 2027.' },
      { pergunta: 'Quantos jogos Neto Moura fez pelo Mirassol?', resposta: 'Segundo o ge, 200 partidas, o maior número da história do clube. O Transfermarkt registra 187, sem contar a Copa Paulista.' },
      { pergunta: 'Qual é a duração do contrato de Neto Moura?', resposta: 'O clube não divulgou a duração do vínculo até a publicação da matéria.' },
      { pergunta: 'Neto Moura tem experiência de Série A?', resposta: 'Sim. Pelos números do Transfermarkt, são 126 jogos na primeira divisão do Brasileiro, além de seis partidas de Libertadores.' },
    ],
    enquete: { pergunta: 'Neto Moura chega para ser titular do Tigre?', opcoes: ['Sim, ao lado de Naldi', 'Vai brigar com Bianqui pela vaga', 'Chega como opção de banco', 'Depende do esquema do Enderson'] },
    conteudo: NETO_MOURA_OFICIAL.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/neto-moura-e-do-tigre-furia-novorizontino-200-jogos.webp',
    capa_mobile: '/img/materias/neto-moura-e-do-tigre-furia-novorizontino-200-jogos-mobile.webp',
    credito_capa: 'Foto do jogador: FURIA Novorizontino/Divulgação · Arte: Portal O Novorizontino',
    criado_em: '2026-12-21T22:04:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram oficial); ge; Transfermarkt',
    fonte_url: 'https://www.instagram.com/p/DhOt4PNtnYX/',
  },
  {
    id: 'estatica-gui-negao-ok-emprestimo',
    titulo: 'Gui Negão: Itatiaia e ge dizem que termos com o FURIA Novorizontino estão alinhados; estafe ainda espera oferta da Turquia',
    slug: 'gui-negao-corinthians-ok-emprestimo-furia-novorizontino-sem-opcao-compra',
    categoria: 'Mercado',
    resumo_ia: 'Segundo a Itatiaia e o ge, Corinthians e FURIA Novorizontino alinharam o empréstimo de Gui Negão por um ano: R$ 1 milhão, salário pago pelo Tigre, vitrine de 15% e sem opção de compra. Mas o estafe espera uma oferta do Konyaspor, segundo o ge, e Magrão, na Band, fala em prazo até 4 de janeiro. Veja custo, vitrine, números e cenários.',
    titulo_seo: 'Gui Negão no Novorizontino: termos alinhados, diz ge',
    descricao_seo: 'Itatiaia e ge dizem que Corinthians e FURIA Novorizontino alinharam o empréstimo de Gui Negão, sem opção de compra. Estafe ainda espera a Turquia.',
    palavras_chave: ['Gui Negão Novorizontino', 'Gui Negão empréstimo', 'Gui Negão Corinthians', 'Corinthians empresta Gui Negão', 'Gui Negão Konyaspor', 'Gui Negão opção de compra', 'taxa de vitrine Gui Negão', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Gui Negão vai jogar no Novorizontino em 2027?', resposta: 'Segundo a Itatiaia e o ge, os termos do empréstimo estão alinhados, mas o ge informa que a diretoria do Corinthians ainda não dá o negócio como concretizado. Até 21 de dezembro, nenhum dos clubes tinha anunciado acordo.' },
      { pergunta: 'Quais são os termos do empréstimo de Gui Negão?', resposta: 'Segundo a Itatiaia e o ge, R$ 1 milhão ao Corinthians, salário pago integralmente pelo Novorizontino, taxa de vitrine de 15% em caso de venda durante o empréstimo e nenhuma opção de compra.' },
      { pergunta: 'O empréstimo de Gui Negão ainda pode cair?', resposta: 'Sim. Segundo o ge, o estafe do atacante espera uma proposta do Konyaspor, da Turquia, que acena com compra de 4 milhões de euros. Na Band, Magrão disse que o empréstimo ao Novorizontino só sai se não chegar proposta do exterior até 4 de janeiro.' },
    ],
    enquete: { pergunta: 'Empréstimo de Gui Negão sem opção de compra: vale para o Tigre?', opcoes: ['Vale, é reforço para 2027', 'Só valeria com opção de compra', 'Não vale o custo'] },
    conteudo: GUI_NEGAO_OK_EMPRESTIMO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/gui-negao-corinthians-ok-emprestimo-furia-novorizontino-sem-opcao-compra.webp',
    capa_mobile: '/img/materias/gui-negao-corinthians-ok-emprestimo-furia-novorizontino-sem-opcao-compra-mobile.webp',
    credito_capa: 'Foto do jogador: reprodução · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-21T21:41:00-03:00',
    fonte_nome: 'Rádio Itatiaia; ge; CNN Brasil; Band',
    fonte_url: 'https://www.itatiaia.com.br/esportes/futebol/futebol-nacional/futebol-paulista/corinthians/corinthians-da-ok-para-emprestimo-de-gui-negao-ao-novorizontino/',
  },
  {
    id: 'estatica-patrick-reuniao-decisiva',
    titulo: 'Patrick: reunião decisiva com o São Paulo vai discutir pagamento à vista ou em parcelas',
    slug: 'patrick-reuniao-decisiva-sao-paulo-a-vista-ou-parcelado-furia-novorizontino',
    categoria: 'Mercado',
    resumo_ia: 'Segundo o ge, o FURIA Novorizontino quer receber à vista pelo zagueiro Patrick, e o São Paulo propõe pagar em março e junho. A Portuguesa tem 30% dos direitos. Veja os valores, quanto pode ficar com o Tigre e os cenários da reunião.',
    titulo_seo: 'Patrick no São Paulo: reunião decide pagamento',
    descricao_seo: 'Reunião desta segunda pode decidir a venda de Patrick ao São Paulo. O Tigre quer à vista; o São Paulo propõe parcelas. Valores, cenários e o que muda.',
    palavras_chave: ['Patrick São Paulo', 'Patrick Novorizontino', 'reunião Patrick São Paulo', 'Patrick zagueiro valores', 'Patrick multa rescisória', 'Portuguesa Patrick direitos', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Patrick já foi vendido ao São Paulo?', resposta: 'Não há anúncio oficial. Segundo o ge, o estafe do zagueiro se reúne com a diretoria do FURIA Novorizontino nesta segunda-feira, 21 de dezembro, para tentar um acordo.' },
      { pergunta: 'Por que a negociação de Patrick travou?', resposta: 'Pela forma de pagamento. Segundo o ge, o Novorizontino prefere receber à vista, e o São Paulo quer pagar em duas parcelas, em março e junho de 2027.' },
      { pergunta: 'Quanto o São Paulo vai pagar por Patrick?', resposta: 'Os valores divergem: Jorge Nicola fala em 1,2 milhão de euros, cerca de R$ 7,3 milhões; o UOL, em pouco mais de 1 milhão de euros, cerca de R$ 6,4 milhões.' },
      { pergunta: 'Quem mais tem direitos sobre Patrick?', resposta: 'A Portuguesa, que revelou o zagueiro, tem 30% dos direitos econômicos, segundo o ge.' },
    ],
    enquete: { pergunta: 'O Tigre deve aceitar receber Patrick em parcelas?', opcoes: ['Só à vista', 'Parcelado, com garantia', 'Parcelado, com 10% de venda futura', 'Não vendia'] },
    conteudo: PATRICK_REUNIAO_DECISIVA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/patrick-reuniao-decisiva-sao-paulo-a-vista-ou-parcelado-furia-novorizontino.webp',
    capa_mobile: '/img/materias/patrick-reuniao-decisiva-sao-paulo-a-vista-ou-parcelado-furia-novorizontino-mobile.webp',
    credito_capa: 'Foto do jogador: Divulgação/FURIA Novorizontino · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-21T12:46:00-03:00',
    fonte_nome: 'ge; UOL; Jorge Nicola (R7)',
    fonte_url: 'https://ge.globo.com/futebol/times/sao-paulo/noticia/2026/12/21/sao-paulo-tenta-avancar-por-patrick-e-aguarda-reuniao-decisiva-veja-o-que-falta-para-o-acordo.ghtml',
  },
  {
    id: 'estatica-kauan-alemao-volta',
    titulo: 'Kauan Alemão volta ao FURIA Novorizontino campeão da Copa Paraná: "Pronto para novas oportunidades"',
    slug: 'kauan-alemao-volta-furia-novorizontino-titulo-copa-parana-athletico',
    categoria: 'Elenco',
    resumo_ia: 'O zagueiro de 19 anos, revelado no Tigre, volta do empréstimo ao Athletico-PR depois de marcar um dos pênaltis do título da Copa Paraná e estrear na Série A. Veja os números de 2026, o que ele disse e como fica a zaga para 2027.',
    titulo_seo: 'Kauan Alemão volta ao Novorizontino após título no Athletico',
    descricao_seo: 'Zagueiro de 19 anos, Kauan Alemão volta ao FURIA Novorizontino campeão da Copa Paraná. Números de 2026, o pênalti do título e o espaço na zaga.',
    palavras_chave: ['Kauan Alemão', 'Kauan Alemão Novorizontino', 'Alemão zagueiro Novorizontino', 'Kauan Alemão Athletico', 'Copa Paraná 2026', 'zaga Novorizontino 2027', 'elenco FURIA Novorizontino 2027', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Kauan Alemão vai jogar no Novorizontino em 2027?', resposta: 'Sim. O Athletico não exerceu a opção de compra e o FURIA Novorizontino confirmou a volta do zagueiro na reapresentação, em 16 de dezembro.' },
      { pergunta: 'Quantos jogos Kauan Alemão fez em 2026?', resposta: 'Segundo o ge, 13 jogos e um gol pelo Novorizontino, 10 jogos pelo Athletico na Copa Paraná e um na Série A, contra o Vitória.' },
      { pergunta: 'Kauan Alemão foi campeão pelo Athletico?', resposta: 'Sim. O Athletico venceu a Copa Paraná de 2026 nos pênaltis, por 11 a 10, contra o Paraná Clube, e Alemão marcou a 12ª cobrança, segundo a Federação Paranaense de Futebol.' },
    ],
    enquete: { pergunta: 'Kauan Alemão vai ganhar espaço na zaga em 2027?', opcoes: ['Sim, já no Paulistão', 'Aos poucos, ao longo do ano', 'Vai ser reserva', 'Deveria ser emprestado de novo'] },
    conteudo: KAUAN_ALEMAO_VOLTA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/kauan-alemao-volta-furia-novorizontino-titulo-copa-parana-athletico.webp',
    capa_mobile: '/img/materias/kauan-alemao-volta-furia-novorizontino-titulo-copa-parana-athletico-mobile.webp',
    credito_capa: 'Foto do jogador: Divulgação/FURIA Novorizontino · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-21T12:45:00-03:00',
    fonte_nome: 'ge; FURIA Novorizontino; Federação Paranaense de Futebol',
    fonte_url: 'https://ge.globo.com/sp/tem-esporte/futebol/times/novorizontino/noticia/2026/12/21/apos-titulo-pelo-athletico-alemao-retorna-ao-novorizontino-pronto-para-novas-oportunidades.ghtml',
  },
  {
    id: 'estatica-guia-torcidas-novorizontino',
    titulo: 'Guia das torcidas do FURIA Novorizontino: da Garra do Tigre de 1985 ao Sheik do Acesso e à era FURIA',
    slug: 'torcida-organizada-novorizontino-guia-garra-do-tigre-furia',
    categoria: 'Torcida',
    resumo_ia: 'Quem empurra o Tigre: a Garra do Tigre, organizada fundada em 1985, antes do clube atual; o Sheik do Acesso; os números de público do Jorjão; o rival Mirassol no Clássico da 017; a chegada da comunidade FURIA e o que muda para a torcida na Série A de 2027.',
    titulo_seo: 'Torcida organizada do Novorizontino: o guia completo 2027',
    descricao_seo: 'Garra do Tigre, Sheik do Acesso, público do Jorjão, o rival Mirassol e a era FURIA: o guia da torcida do FURIA Novorizontino para a Série A 2027.',
    palavras_chave: ['torcida organizada novorizontino', 'torcida novorizontino', 'torcida do novorizontino', 'Garra do Tigre', 'Garra do Tigre Novorizontino', 'Sheik do Acesso', 'torcida FURIA Novorizontino', 'Clássico da 017', 'Novorizontino x Mirassol', 'público Jorjão', 'sócio torcedor Novorizontino'],
    faq: [
      { pergunta: 'Qual é a torcida organizada do Novorizontino?', resposta: 'A principal é a Garra do Tigre, que se apresenta como torcida oficial do Novorizontino desde 1985, do tempo do antigo Grêmio Esportivo Novorizontino. A Câmara de Novo Horizonte aprovou moções de aplauso à torcida em 2015, 2023 e 2026.' },
      { pergunta: 'Quem é o Sheik do Acesso?', resposta: 'É o personagem criado pelo torcedor Cristiano Alves Marinho, cabeleireiro de Novo Horizonte, que ia aos jogos decisivos vestido de sheik para chamar o acesso à Série A, como contou ao Lance! em 2025.' },
      { pergunta: 'Qual é o maior rival do Novorizontino?', resposta: 'O Mirassol. O jogo é chamado de Clássico da 017, por causa do DDD da região, ou de Clássico Tião, de Tigre mais Leão. Em 2027 os dois se enfrentam pela primeira vez na Série A.' },
      { pergunta: 'Qual é o recorde de público do Jorjão?', resposta: 'Segundo o clube, 22 mil pessoas, em Novorizontino x Bragantino, no Paulistão de 1990. Em 2026, o maior público foi de 10.899, na semifinal do Paulistão contra o Corinthians, e o jogo do acesso teve 7.529 presentes.' },
      { pergunta: 'Onde o FURIA Novorizontino vai jogar em casa em 2027?', resposta: 'No Estádio Jorge Ismael de Biasi, o Jorjão, em Novo Horizonte. O clube disse na coletiva da parceria com a FURIA que todos os jogos como mandante serão na cidade.' },
    ],
    enquete: { pergunta: 'Como você torce pelo Tigre?', opcoes: ['Na Garra do Tigre', 'Na arquibancada, sem organizada', 'Cheguei com a FURIA', 'De longe, pela TV e redes'] },
    conteudo: GUIA_TORCIDAS.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/torcida-organizada-novorizontino-guia-garra-do-tigre-furia.webp',
    capa_mobile: '/img/materias/torcida-organizada-novorizontino-guia-garra-do-tigre-furia-mobile.webp',
    credito_capa: 'Foto: Juan Rodrigues/Novorizontino (divulgação) · Arte: Portal O Novorizontino',
    criado_em: '2026-12-21T08:10:00-03:00',
    fonte_nome: 'Garra do Tigre (redes); Câmara Municipal de Novo Horizonte; Estadão; Lance!; ge; Futebol Interior; Metrópoles; site oficial do clube; Lei 14.597/2023; Portal O Novorizontino',
    fonte_url: 'https://www.onovorizontino.com.br/noticias/torcida-organizada-novorizontino-guia-garra-do-tigre-furia',
  },
  {
    id: 'estatica-jorjao-serie-a-2027-projecao',
    titulo: 'Do alambrado à arena conectada: como o Jorjão pode se transformar para a Série A de 2027',
    slug: 'como-o-jorjao-pode-ficar-serie-a-2027-estadio-jorge-ismael-de-biasi',
    categoria: 'Clube',
    resumo_ia: 'Com fotos originais do Estádio Dr. Jorge Ismael de Biasi e projeções conceituais do portal, mostramos como o Jorjão pode ganhar cobertura de ponta a ponta, 100 posições de imprensa, camarotes modulares, biometria facial e ativações da FURIA e da Trident para a Série A de 2027.',
    titulo_seo: 'Jorjão na Série A 2027: fotos e como o estádio pode ficar',
    descricao_seo: 'Fotos inéditas do Estádio Dr. Jorge Ismael de Biasi, o Jorjão, e projeções de como ele pode ficar para a Série A 2027: cobertura, camarotes, Portão 3 e biometria.',
    palavras_chave: ['Jorjão', 'Estádio Jorjão', 'Estádio Dr. Jorge Ismael de Biasi', 'Jorjão Novo Horizonte', 'fotos do Jorjão', 'Portão 3 Jorjão', 'estádio do Novorizontino', 'Jorjão Série A 2027', 'reforma Jorjão', 'FURIA Novorizontino estádio', 'Trident FURIA Novorizontino', 'Mondelēz Novorizontino'],
    faq: [
      { pergunta: 'Qual o nome oficial do Jorjão?', resposta: 'Estádio Dr. Jorge Ismael de Biasi, em Novo Horizonte (SP), casa do FURIA Novorizontino.' },
      { pergunta: 'O Jorjão vai passar por reforma para a Série A 2027?', resposta: 'As imagens desta matéria são projeções conceituais do portal O Novorizontino. Não são um projeto do clube e não há obra anunciada.' },
      { pergunta: 'Por onde a torcida da Geral entra no Jorjão?', resposta: 'Pelo Portão 3, que tem uma rampa de acesso a partir da rua, como mostram as fotos da matéria.' },
    ],
    enquete: { pergunta: 'O que o Jorjão precisa primeiro para a Série A?', opcoes: ['Cobertura em todo o estádio', 'Camarotes e hospitalidade', 'Acesso e biometria no Portão 3', 'Vidro no lugar do alambrado'] },
    conteudo: JORJAO_SERIE_A_2027.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/como-o-jorjao-pode-ficar-serie-a-2027-estadio-jorge-ismael-de-biasi.webp',
    credito_capa: 'Projeção conceitual · Arte: Portal O Novorizontino',
    criado_em: '2026-12-20T17:10:00-03:00',
    fotos_originais: [
      { src: '/img/materias/estadio-jorge-ismael-de-biasi-jorjao-fachada-principal-panoramica-novo-horizonte.webp', alt: 'Fachada principal do Estádio Dr. Jorge Ismael de Biasi (Jorjão), em Novo Horizonte (SP), em vista panorâmica', legenda: 'Fachada principal do Jorjão, vista panorâmica' },
      { src: '/img/materias/estadio-jorjao-fachada-lateral-portao-1-estatua-novo-horizonte.webp', alt: 'Fachada lateral do Estádio Jorjão, em Novo Horizonte (SP), com o Portão 1 e a estátua do fundador', legenda: 'Fachada lateral do Jorjão com o Portão 1' },
      { src: '/img/materias/estadio-jorjao-muro-lateral-entrada-ambulancia-refletor-novo-horizonte.webp', alt: 'Muro lateral do Estádio Jorjão, em Novo Horizonte (SP), com a entrada de ambulância e a torre de iluminação', legenda: 'Lateral do Jorjão na entrada de ambulância' },
      { src: '/img/materias/estadio-jorjao-rampa-acesso-geral-portao-3-rua-novo-horizonte.webp', alt: 'Rampa de acesso à arquibancada Geral e ao Portão 3 do Estádio Jorjão, em Novo Horizonte (SP)', legenda: 'Rampa de acesso à Geral do Jorjão' },
      { src: '/img/materias/estadio-jorjao-portao-3-geral-vista-da-rampa-novo-horizonte.webp', alt: 'Portão 3 da Geral do Estádio Jorjão, em Novo Horizonte (SP), visto do alto da rampa', legenda: 'Portão 3 do Jorjão visto da rampa' },
      { src: '/img/materias/estadio-jorjao-portao-3-geral-fechado-torre-de-iluminacao-novo-horizonte.webp', alt: 'Portões do Portão 3 da Geral do Estádio Jorjão, em Novo Horizonte (SP), com a torre de iluminação', legenda: 'Portão 3 da Geral do Jorjão' },
    ],
    fonte_nome: 'Portal O Novorizontino (fotos e projeções); coletiva na FPF e comunicado oficial do clube (mando no Jorjão); ge (Trident como patrocinadora máster)',
    fonte_url: 'https://www.onovorizontino.com.br/noticias/como-o-jorjao-pode-ficar-serie-a-2027-estadio-jorge-ismael-de-biasi',
  },
  {
    id: 'exclusivo-escudo-sem-gremio',
    titulo: 'Exclusivo: sem o “Grêmio”, escudo redesenhado já é o símbolo do FURIA Novorizontino no site oficial',
    slug: 'exclusivo-escudo-furia-novorizontino-sem-gremio-site-oficial',
    categoria: 'FURIA',
    resumo_ia: 'O portal apurou que o site oficial trocou o escudo do time no sábado (19), às 11h53, sem anúncio. O desenho novo tira a palavra Grêmio da faixa, mantém a data de fundação e é o mesmo que já aparecia bordado na camisa de 2027. Veja o que mudou, o que o clube disse e três leituras da mudança.',
    titulo_seo: 'Escudo do FURIA Novorizontino sem o Grêmio já está no site oficial',
    descricao_seo: 'Exclusivo: o site oficial do clube trocou o escudo em 19/12 e tirou a palavra Grêmio. Veja o antes e depois, o que já se sabia e o que falta o clube explicar.',
    palavras_chave: ['escudo FURIA Novorizontino', 'novo escudo Novorizontino', 'escudo Novorizontino 2027', 'Grêmio Novorizontino escudo', 'Novorizontino tira Grêmio do escudo', 'FURIA Novorizontino', 'identidade visual Novorizontino'],
    faq: [
      { pergunta: 'O FURIA Novorizontino mudou o escudo?', resposta: 'O site oficial do clube passou a exibir, em 19 de dezembro de 2026, um escudo redesenhado sem a palavra Grêmio na faixa. O clube não fez anúncio oficial até a tarde de 20 de dezembro.' },
      { pergunta: 'O que mudou no escudo do Novorizontino?', resposta: 'A faixa diagonal traz só Novorizontino, sem o Grêmio. A data de fundação, 01-03-2010, e as listras amarelas e pretas continuam. As cores ficaram mais quentes, sem a sombra 3D, segundo a comparação do portal.' },
      { pergunta: 'O escudo novo tem a pantera da FURIA?', resposta: 'Não. O escudo publicado no site não tem elementos da FURIA. Na camisa de 2027, a pantera aparece ao lado do escudo, como um segundo símbolo.' },
      { pergunta: 'Por que o clube se chamava Grêmio Novorizontino?', resposta: 'Segundo o site oficial, o Grêmio Novorizontino surgiu em 2010 para preencher a lacuna deixada pelo fechamento do Grêmio Esportivo Novorizontino, em 1999.' },
    ],
    enquete: { pergunta: 'O que você achou do escudo sem o “Grêmio”?', opcoes: ['Aprovei', 'Gosto, mas sinto falta do Grêmio', 'Preferia o antigo', 'Quero ver a versão final'] },
    conteudo: EXCLUSIVO_ESCUDO_SEM_GREMIO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/exclusivo-escudo-furia-novorizontino-sem-gremio-site-oficial.webp',
    capa_mobile: '/img/materias/exclusivo-escudo-furia-novorizontino-sem-gremio-site-oficial-mobile.webp',
    credito_capa: 'Escudos: reprodução do site oficial do clube · Foto do Jorjão: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-20T20:00:00-03:00',
    fonte_nome: 'Apuração do Portal O Novorizontino no site oficial do clube; FURIA Novorizontino; UOL; ge; Vavel',
    fonte_url: 'https://www.gremionovorizontino.com.br/',
  },
  {
    id: 'exames-cardiologicos-pre-temporada-2027',
    titulo: 'FURIA Novorizontino conclui exames cardiológicos e fecha a primeira semana de pré-temporada',
    slug: 'furia-novorizontino-exames-cardiologicos-pre-temporada-2027',
    categoria: 'Clube',
    resumo_ia: 'Elenco fez o ecocardiograma no sábado (19), sob os cuidados dos cardiologistas Guilherme Ferreira e Ricardo Marques. Exames são exigência da CBF para registrar contratos e orientam as cargas de treino até a estreia no Paulistão, em 10 de janeiro.',
    titulo_seo: 'FURIA Novorizontino conclui exames cardiológicos na pré-temporada 2027',
    descricao_seo: 'Elenco do FURIA Novorizontino fez eletro e ecocardiograma na primeira semana de pré-temporada. Entenda os exames, a exigência da CBF e os próximos passos até a estreia.',
    palavras_chave: ['FURIA Novorizontino', 'pré-temporada', 'exames cardiológicos', 'ecocardiograma', 'eletrocardiograma', 'CBF', 'Paulistão 2027', 'Série A 2027'],
    faq: [
      { pergunta: 'Por que o FURIA Novorizontino fez exames cardiológicos?', resposta: 'A CBF exige que os clubes apresentem atestado de aptidão física e a relação dos exames realizados antes do registro dos contratos dos atletas. Os dados também orientam as cargas de treino e a prevenção de lesões.' },
      { pergunta: 'Quais exames o elenco fez na primeira semana?', resposta: 'Eletrocardiograma, ecocardiograma, exames de sangue, avaliações físicas, testes de força, avaliação isocinética e composição corporal, segundo o clube.' },
      { pergunta: 'Quando o FURIA Novorizontino estreia em 2027?', resposta: 'Em 10 de janeiro, contra o Corinthians, em Itaquera, pela primeira rodada do Campeonato Paulista.' },
    ],
    conteudo: EXAMES_CARDIO_2027.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/furia-novorizontino-exames-cardiologicos-pre-temporada-2027.webp',
    capa_mobile: '/img/materias/furia-novorizontino-exames-cardiologicos-pre-temporada-2027-mobile.webp',
    credito_capa: 'Foto: Ozzair Jr./FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-20T13:34:00-03:00',
    fonte_nome: 'FURIA Novorizontino (assessoria de imprensa)',
    fonte_url: 'https://www.gremionovorizontino.com.br/2026/12/20/furia-novorizontino-conclui-exames-cardiologicos-na-primeira-semana-de-pre-temporada/',
  },
  {
    id: 'estatica-patrick-sao-paulo-encaminhado',
    titulo: 'Patrick está perto do São Paulo: ESPN fala em R$ 7,27 milhões, duas parcelas e contrato de três anos',
    slug: 'patrick-sao-paulo-encaminhado-valores-furia-novorizontino',
    categoria: 'Mercado',
    resumo_ia: 'Segundo a ESPN, o FURIA Novorizontino aceitou vender o zagueiro Patrick ao São Paulo por 1,2 milhão de euros, em duas parcelas. Falta assinar, e não há anúncio oficial. Veja os valores, o que o Tigre perde e como vai ficar a zaga.',
    titulo_seo: 'Patrick no São Paulo: valores e o que falta para fechar',
    descricao_seo: 'Segundo a ESPN, o São Paulo vai pagar R$ 7,27 milhões ao FURIA Novorizontino pelo zagueiro Patrick, em duas parcelas. Veja o que falta e como fica a zaga.',
    palavras_chave: ['Patrick São Paulo', 'Patrick Novorizontino', 'zagueiro Patrick valores', 'São Paulo reforço 2027', 'venda Patrick Novorizontino', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Patrick já foi vendido ao São Paulo?', resposta: 'Ainda não há anúncio oficial. Segundo a ESPN, em 20 de dezembro, as partes já deram o OK e falta a assinatura dos documentos.' },
      { pergunta: 'Quanto o São Paulo vai pagar por Patrick?', resposta: 'Segundo a ESPN, 1,2 milhão de euros, cerca de R$ 7,27 milhões, em duas parcelas. O SPFC.net e o Avante Meu Tricolor falam em cerca de R$ 6 milhões.' },
      { pergunta: 'Quem são os zagueiros do Novorizontino para 2027 sem Patrick?', resposta: 'Eduardo Brock, Jefferson Maciel, Lucas Ribeiro e Kauan Alemão.' },
    ],
    enquete: { pergunta: 'Vender Patrick por cerca de R$ 7 milhões: bom negócio?', opcoes: ['Sim, valor justo', 'Não, saiu barato', 'Só se vier reposição', 'Não vendia'] },
    conteudo: PATRICK_ENCAMINHADO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/patrick-sao-paulo-encaminhado-valores-furia-novorizontino.webp',
    capa_mobile: '/img/materias/patrick-sao-paulo-encaminhado-valores-furia-novorizontino-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-20T12:08:00-03:00',
    fonte_nome: 'ESPN; Gazeta Esportiva; SPFC.net; Avante Meu Tricolor',
    fonte_url: 'https://www.espn.com.br/futebol/mercado-da-bola/artigo/_/id/17661086/sao-paulo-ajusta-detalhes-finais-patrick-novorizontino-valores',
  },
  {
    id: 'estatica-gui-negao-prioridade',
    titulo: 'Gui Negão: Tigre ganha prioridade, segundo o Bolavip, com opção de compra de 2 milhões de euros; Inter e clube turco seguem no páreo',
    slug: 'gui-negao-prioridade-furia-novorizontino-opcao-compra-inter-goztepe',
    categoria: 'Mercado',
    resumo_ia: 'Segundo o Bolavip, a conversa do Corinthians com o Inter não avançou e o FURIA Novorizontino passou à frente por Gui Negão. A ESPN cita o interesse do Göztepe, da Turquia. Nada está assinado. Veja a proposta ponto a ponto.',
    titulo_seo: 'Gui Negão: Novorizontino ganha prioridade na disputa',
    descricao_seo: 'Segundo o Bolavip, o FURIA Novorizontino tem prioridade por Gui Negão, do Corinthians. Veja a opção de compra, a taxa de vitrine e o que falta.',
    palavras_chave: ['Gui Negão Novorizontino', 'Gui Negão Corinthians', 'Gui Negão Göztepe', 'Gui Negão Inter', 'opção de compra Gui Negão', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Gui Negão vai jogar no Novorizontino?', resposta: 'Ainda não há acordo anunciado. Segundo o Bolavip, o Tigre passou a ter prioridade na negociação com o Corinthians.' },
      { pergunta: 'Qual a opção de compra de Gui Negão?', resposta: '2 milhões de euros ao fim do empréstimo de um ano, segundo o Bolavip.' },
      { pergunta: 'O que é a taxa de vitrine?', resposta: 'É a parte que o clube que recebe o jogador emprestado ganha se ele for vendido a outro time no período. Neste caso, 15%, segundo o Bolavip e o Gávea News.' },
    ],
    enquete: { pergunta: 'Opção de compra de € 2 milhões por Gui Negão: vale?', opcoes: ['Vale, é aposta certa', 'Só se ele render em 2027', 'Cara demais para o Tigre'] },
    conteudo: GUI_NEGAO_PRIORIDADE.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/gui-negao-prioridade-furia-novorizontino-opcao-compra-inter-goztepe.webp',
    capa_mobile: '/img/materias/gui-negao-prioridade-furia-novorizontino-opcao-compra-inter-goztepe-mobile.webp',
    credito_capa: 'Foto: reprodução · Arte: Portal O Novorizontino',
    criado_em: '2026-12-20T12:07:00-03:00',
    fonte_nome: 'Bolavip; ESPN; Diário do Grande ABC; Gávea News; Esporte News Mundo',
    fonte_url: 'https://br.bolavip.com/corinthians/novorizontino-gui-negao-corinthians-prioridade',
  },
  {
    id: 'estatica-regras-serie-a-2027',
    titulo: 'As novas regras da Série A 2027 e o que muda para o FURIA Novorizontino: mercado, listas, estrangeiros e a tecnologia no Jorjão',
    slug: 'regras-serie-a-2027-o-que-muda-furia-novorizontino',
    categoria: 'Brasileirão',
    resumo_ia: 'Fim do limite de 12 jogos, elenco em duas listas, oito estrangeiros por partida e impedimento semiautomático em todos os estádios. O portal explica as regras da CBF para 2027 e o que cada uma significa para o Tigre.',
    titulo_seo: 'Regras da Série A 2027: o que muda para o Novorizontino',
    descricao_seo: 'Transferências sem limite de 12 jogos, listas A e B, estrangeiros, VAR e impedimento semiautomático no Jorjão: as regras da Série A 2027 explicadas.',
    palavras_chave: ['regras Série A 2027', 'regulamento Brasileirão 2027', 'limite de 12 jogos Brasileirão', 'Lista A e Lista B CBF', 'impedimento semiautomático', 'janela de transferências 2027', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Acabou o limite de 12 jogos para trocar de clube no Brasileirão?', resposta: 'Sim. A partir de 2027, segundo a CBF, não há mais limite de partidas. Cada atleta, porém, só pode atuar por mais um clube na mesma edição.' },
      { pergunta: 'Quantos jogadores cada clube pode inscrever na Série A 2027?', resposta: 'Até 50: 30 na Lista A, sem restrição de idade, e 20 na Lista B, para jogadores Sub-23 nascidos a partir de 2004.' },
      { pergunta: 'Quando abre a janela de transferências em 2027?', resposta: 'A primeira vai de 4 de janeiro a 2 de março e a segunda, de 19 de julho a 10 de setembro, segundo a CBF.' },
      { pergunta: 'O Jorjão vai ter impedimento semiautomático?', resposta: 'A CBF informou que todos os jogos da Série A vão ter a tecnologia e que os estádios dos clubes que subiram devem recebê-la até 19 de janeiro.' },
    ],
    enquete: { pergunta: 'Qual mudança mais afeta o Tigre em 2027?', opcoes: ['Fim do limite de 12 jogos', 'Listas A e B', 'Menos estrangeiros', 'Impedimento semiautomático'] },
    conteudo: REGRAS_SERIE_A_2027.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/regras-serie-a-2027-o-que-muda-furia-novorizontino.webp',
    capa_mobile: '/img/materias/regras-serie-a-2027-o-que-muda-furia-novorizontino-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-20T12:06:00-03:00',
    fonte_nome: 'CBF; Diário do Nordeste',
    fonte_url: 'https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro-serie-a/a/conselho-tecnico-cbf-apresenta-novidades-do-brasileirao-de-2027',
  },
  {
    id: 'estatica-retrospecto-19-rivais-serie-a-2027',
    titulo: 'Raio-x da Série A: o retrospecto do FURIA Novorizontino contra cada um dos 19 adversários de 2027',
    slug: 'retrospecto-furia-novorizontino-19-adversarios-serie-a-2027-confrontos',
    categoria: 'Brasileirão',
    resumo_ia: 'O Tigre já enfrentou 16 dos 19 adversários da Série A 2027. O Santos nunca venceu em Novo Horizonte, o Palmeiras ganhou 9 de 13 jogos e Flamengo, Fluminense e Atlético-MG vão ser estreias absolutas. Veja o retrospecto confronto a confronto, os jogos marcantes e a análise do portal.',
    titulo_seo: 'Novorizontino x rivais da Série A 2027: o retrospecto',
    descricao_seo: 'Retrospecto do FURIA Novorizontino contra os 19 adversários da Série A 2027: freguesias, tabus, jogos marcantes e os três rivais que o Tigre nunca enfrentou.',
    palavras_chave: ['retrospecto Novorizontino', 'Novorizontino x Santos retrospecto', 'Novorizontino x Palmeiras retrospecto', 'Novorizontino x Coritiba', 'confrontos Novorizontino Série A 2027', 'adversários Novorizontino Brasileirão 2027', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'O Novorizontino já venceu o Coritiba, adversário da estreia na Série A?', resposta: 'Ainda não. Foram 4 jogos, todos pela Série B de 2024 e 2025, com 3 empates e 1 vitória do Coritiba, segundo o Transfermarkt.' },
      { pergunta: 'Qual é o retrospecto do Novorizontino contra o Santos?', resposta: 'Em 13 jogos, o Tigre venceu 7, empatou 4 e perdeu 2, com 22 gols a favor e 17 contra. Pelos registros do Transfermarkt, o Santos nunca venceu em Novo Horizonte.' },
      { pergunta: 'Quais adversários da Série A 2027 o Novorizontino nunca enfrentou?', resposta: 'Flamengo, Fluminense e Atlético-MG. Os três primeiros encontros vão ser em maio, na 13ª, 15ª e 17ª rodadas.' },
      { pergunta: 'Qual o retrospecto do Novorizontino contra o Palmeiras?', resposta: 'São 13 jogos, com 2 vitórias do Tigre, 2 empates e 9 vitórias do Palmeiras. A maior vitória do Novorizontino no confronto foi o 4 a 0 no Jorjão, em janeiro de 2026.' },
    ],
    enquete: { pergunta: 'Qual tabu o Tigre quebra primeiro na Série A?', opcoes: ['Vencer o Coritiba na estreia', 'Vencer o Palmeiras de novo', 'Vencer o Cruzeiro', 'Vencer o Vitória'] },
    conteudo: RETROSPECTO_19_RIVAIS.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/retrospecto-furia-novorizontino-19-adversarios-serie-a-2027-confrontos.webp',
    capa_mobile: '/img/materias/retrospecto-furia-novorizontino-19-adversarios-serie-a-2027-confrontos-mobile.webp',
    credito_capa: 'Fotos: Divulgação/FURIA Novorizontino · Dados: Transfermarkt e ogol · Arte: Portal O Novorizontino',
    criado_em: '2026-12-21T14:00:00-03:00',
    fonte_nome: 'Transfermarkt; ogol; ge; ESPN; Gazeta Esportiva',
    fonte_url: 'https://www.transfermarkt.com/gremio-novorizontino-sp-/bilanz/verein/37474',
  },
  {
    id: 'estatica-tabela-serie-a-2027-coritiba',
    titulo: 'Tabela do FURIA Novorizontino na Série A 2027: estreia no Jorjão contra o Coritiba e os 38 jogos rodada a rodada',
    slug: 'tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos',
    categoria: 'Brasileirão',
    resumo_ia: 'A CBF divulgou a tabela básica do Brasileirão 2027. O Tigre estreia na elite em casa, contra o Coritiba, em 27 ou 28 de janeiro, e fecha contra o Juventude, em 1º de dezembro. Veja os 38 jogos, o aperto com o Paulistão e a análise do portal.',
    titulo_seo: 'Tabela do Novorizontino na Série A 2027: os 38 jogos',
    descricao_seo: 'O FURIA Novorizontino estreia na Série A 2027 contra o Coritiba, no Jorjão. Veja os 38 jogos rodada a rodada, as datas previstas e a análise do portal.',
    palavras_chave: ['tabela Novorizontino Série A 2027', 'jogos do Novorizontino Brasileirão 2027', 'Novorizontino x Coritiba', 'estreia Novorizontino Série A', 'tabela Brasileirão 2027', 'quando começa o Brasileirão 2027', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Quando o Novorizontino estreia na Série A 2027?', resposta: 'Na rodada de abertura, em 27 ou 28 de janeiro, contra o Coritiba, no Jorjão, em Novo Horizonte. O dia e o horário ainda vão ser definidos pela CBF.' },
      { pergunta: 'Quando começa e termina o Brasileirão 2027?', resposta: 'A primeira rodada está prevista para 27 e 28 de janeiro e a última, para 1º de dezembro, segundo a tabela básica da CBF.' },
      { pergunta: 'Quando o Novorizontino enfrenta os grandes de São Paulo na Série A?', resposta: 'Em casa: Santos (3ª rodada), Palmeiras (11ª), Corinthians (25ª) e São Paulo (29ª). Fora: Corinthians (6ª), São Paulo (10ª), Santos (22ª) e Palmeiras (30ª).' },
      { pergunta: 'Já tem horário e transmissão dos jogos do Novorizontino na Série A?', resposta: 'Ainda não. Horários e canais saem na tabela detalhada, que a CBF divulga aos poucos depois de acertar com as emissoras.' },
    ],
    enquete: { pergunta: 'Qual jogo da Série A você mais quer ver no Jorjão?', opcoes: ['Estreia contra o Coritiba', 'Palmeiras', 'Corinthians', 'Flamengo', 'São Paulo'] },
    conteudo: TABELA_SERIE_A_2027.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos.webp',
    capa_mobile: '/img/materias/tabela-furia-novorizontino-serie-a-2027-estreia-coritiba-38-jogos-mobile.webp',
    credito_capa: 'Fotos: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-20T12:00:00-03:00',
    fonte_nome: 'CBF; ge; Lance!; Trivela; Revista Oeste',
    fonte_url: 'https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro-serie-a/a/cbf-divulga-tabela-do-campeonato-brasileiro-serie-a-2027',
  },
  {
    id: 'estatica-faq-furia-novorizontino',
    titulo: 'FURIA Novorizontino: perguntas e respostas sobre o nome novo, o escudo, a Kings League e se Neymar é dono do clube',
    slug: 'furia-novorizontino-perguntas-e-respostas-parceria-neymar-escudo-kings-league',
    categoria: 'FURIA',
    resumo_ia: 'O que é o FURIA Novorizontino, por que o nome mudou, quem manda no futebol, se a FURIA comprou o clube, se Neymar é dono, o que muda no escudo e o que a Kings League tem a ver. As 14 respostas, com fonte, e a análise do portal.',
    titulo_seo: 'FURIA Novorizontino: perguntas e respostas sobre a parceria',
    descricao_seo: 'Neymar é dono do FURIA Novorizontino? Por que o nome mudou? Quem manda no futebol? As respostas, com fonte, sobre a parceria entre a FURIA e o Tigre.',
    palavras_chave: ['FURIA Novorizontino', 'o que é FURIA Novorizontino', 'Neymar é dono do Novorizontino', 'Neymar Novorizontino', 'por que o Novorizontino mudou de nome', 'escudo FURIA Novorizontino', 'Kings League Novorizontino', 'FURIA comprou o Novorizontino'],
    faq: [
      { pergunta: 'Neymar é dono do FURIA Novorizontino?', resposta: 'Não. Segundo André Akkari, CEO da FURIA, ao Futebol Interior, Neymar não é sócio oficial da organização e tem um contrato com a empresa. A assessoria do jogador disse ao Terra que ele é patrocinado e embaixador da marca, sem vínculo societário.' },
      { pergunta: 'Por que o Novorizontino mudou de nome?', resposta: 'A troca para FURIA Novorizontino faz parte da parceria com a FURIA, anunciada em 26 de novembro de 2026. O nome passa a valer em janeiro de 2027, na estreia do Paulistão.' },
      { pergunta: 'A FURIA comprou o Novorizontino?', resposta: 'Não. É uma parceria. Segundo o Brazil Journal e o Sport Insider, o contrato dá à FURIA uma opção de compra que pode ser exercida no futuro.' },
      { pergunta: 'Quem manda no futebol do FURIA Novorizontino?', resposta: 'A estrutura do Novorizontino, segundo o comunicado oficial. A FURIA cuida de marca, marketing, patrocínios, comunicação, conteúdo e área comercial.' },
      { pergunta: 'O FURIA Novorizontino vai jogar fora de Novo Horizonte?', resposta: 'Não. Na coletiva oficial, o conselheiro Sandro Cabrera afirmou que os jogos como mandante vão ser em Novo Horizonte, no Jorjão.' },
    ],
    enquete: { pergunta: 'O que você acha da parceria com a FURIA até aqui?', opcoes: ['Aprovo', 'Aprovo com ressalvas', 'Ainda não sei', 'Não aprovo'] },
    conteudo: FAQ_FURIA_NOVORIZONTINO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/furia-novorizontino-perguntas-e-respostas-parceria-neymar-escudo-kings-league.webp',
    capa_mobile: '/img/materias/furia-novorizontino-perguntas-e-respostas-parceria-neymar-escudo-kings-league-mobile.webp',
    credito_capa: 'Fotos: Divulgação e Ozzair Jr./FURIA Novorizontino · Escudos: marcas de seus titulares · Arte: Portal O Novorizontino',
    criado_em: '2026-12-21T10:00:00-03:00',
    fonte_nome: 'Grêmio Novorizontino; Brazil Journal; Sport Insider; ESPN; Terra; ge; Futebol Interior',
    fonte_url: 'https://www.gremionovorizontino.com.br/2026/11/26/gremio-novorizontino-e-furia-se-unem-em-parceria-inedita-no-futebol-brasileiro/',
  },
  {
    id: 'estatica-reforcos-onze-doze-previstos',
    titulo: 'Cinco reforços confirmados e mais seis ou sete a caminho: a conta do FURIA Novorizontino para montar o elenco da Série A',
    slug: 'reforcos-furia-novorizontino-2027-cinco-oficiais-onze-doze-previstos-quem-falta',
    categoria: 'Mercado',
    resumo_ia: 'O clube confirmou cinco reforços, e o executivo Edgard Montemor projeta de 11 a 12 nomes. Veja quem chegou, quem está encaminhado segundo a imprensa, como as regras novas da CBF ajudam e onde ainda faltam peças.',
    titulo_seo: 'Reforços do Novorizontino 2027: 5 oficiais e 11 a 12 previstos',
    descricao_seo: 'O FURIA Novorizontino tem cinco reforços oficiais e o executivo prevê de 11 a 12. Veja quem chegou, quem está a caminho e onde ainda faltam peças.',
    palavras_chave: ['reforços Novorizontino 2027', 'contratações Novorizontino', 'FURIA Novorizontino reforços', 'Edgard Montemor reforços', 'Perotti Novorizontino', 'Hereda Novorizontino', 'mercado Novorizontino Série A'],
    faq: [
      { pergunta: 'Quantos reforços o Novorizontino já tem para 2027?', resposta: 'Cinco confirmados pelo clube: Jefferson Maciel, Lucas Ribeiro, Marcelo Hermes, Carlos Eduardo e Pedro Perotti. O zagueiro Kauan Alemão voltou de empréstimo.' },
      { pergunta: 'Quantos reforços o Novorizontino ainda vai contratar?', resposta: 'O executivo Edgard Montemor disse ao site do clube que acredita em 11 a 12 nomes no total, o que indica mais seis ou sete.' },
      { pergunta: 'Quem está encaminhado com o Novorizontino?', resposta: 'Segundo a imprensa, Eduardo e Neto Moura, do Mirassol (ge), Hereda, do CRB (Placar), e Yago Felipe, ex-Chapecoense (ogol). Nenhum foi anunciado pelo clube.' },
    ],
    enquete: { pergunta: 'Qual posição o Tigre deve priorizar nos próximos reforços?', opcoes: ['Centroavante', 'Meia criativo', 'Lateral', 'Zagueiro'] },
    conteudo: REFORCOS_ONZE_DOZE.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/reforcos-furia-novorizontino-2027-cinco-oficiais-onze-doze-previstos-quem-falta.webp',
    capa_mobile: '/img/materias/reforcos-furia-novorizontino-2027-cinco-oficiais-onze-doze-previstos-quem-falta-mobile.webp',
    credito_capa: 'Fotos: Reprodução/Instagram @furianovorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-21T18:00:00-03:00',
    fonte_nome: 'FURIA Novorizontino (site oficial); ge; Placar; CNN Brasil; ESPN; Revista Oeste; Trivela',
    fonte_url: 'https://www.gremionovorizontino.com.br/2026/12/18/planejamento-metodo-e-integracao-como-o-furia-novorizontino-estrutura-a-temporada-2027/',
  },
  {
    id: 'estatica-dupla-mirassol-eduardo-neto-moura',
    titulo: 'Do rival para o Tigre: FURIA Novorizontino encaminha Eduardo, artilheiro do Mirassol, e Neto Moura, recordista de jogos do vizinho',
    slug: 'eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados',
    categoria: 'Mercado',
    resumo_ia: 'Segundo o ge e o jornalista Lucas Rossafa, o FURIA Novorizontino encaminhou o meia Eduardo, de 37 anos, artilheiro do Mirassol em 2026, e o volante Neto Moura, de 30, recordista de jogos do clube. Os dois deixam o Mirassol ao fim do contrato, e o Tigre ainda não anunciou.',
    titulo_seo: 'Eduardo e Neto Moura, do Mirassol, encaminhados com o Novorizontino',
    descricao_seo: 'Segundo o ge, o FURIA Novorizontino encaminhou Eduardo, artilheiro do Mirassol, e Neto Moura, recordista de jogos. Veja números, encaixe e análise.',
    palavras_chave: ['Eduardo Novorizontino', 'Neto Moura Novorizontino', 'Eduardo Mirassol', 'Neto Moura Mirassol', 'reforços Novorizontino 2027', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Eduardo e Neto Moura já foram anunciados pelo Novorizontino?', resposta: 'Não. Até 19 de dezembro, o clube não tinha anunciado. Segundo o ge, os acertos estão encaminhados.' },
      { pergunta: 'Quantos gols Eduardo fez em 2026?', resposta: '11 gols em 44 jogos pelo Mirassol, segundo o FogãoNET, que cita o ge. Foi o artilheiro do time na temporada.' },
      { pergunta: 'Quantos jogos Neto Moura tem pelo Mirassol?', resposta: '200, o recorde do clube, segundo o ge.' },
    ],
    enquete: { pergunta: 'Eduardo e Neto Moura no Tigre: aprova?', opcoes: ['Aprovo os dois', 'Só o Neto Moura', 'Só o Eduardo', 'Não aprovo'] },
    conteudo: DUPLA_MIRASSOL.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados.webp',
    capa_mobile: '/img/materias/eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados-mobile.webp',
    credito_capa: 'Fotos: reprodução · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-19T16:00:00-03:00',
    fonte_nome: 'ge; Lucas Rossafa; FogãoNET; O Dia; FURIA Novorizontino',
    fonte_url: 'https://www.agenciarazao.com.br/noticia/5101/esporte/recordista-de-jogos-no-mirassol-neto-moura-encaminha-acerto-com-rival-novorizontino.html',
  },
  {
    id: 'estatica-gui-negao-disputa-inter',
    titulo: 'Gui Negão: o que o FURIA Novorizontino oferece, por que o Corinthians prefere o Inter e o que pode decidir a disputa',
    slug: 'gui-negao-corinthians-furia-novorizontino-internacional-disputa-proposta',
    categoria: 'Mercado',
    resumo_ia: 'O Tigre propôs empréstimo de um ano, cerca de R$ 1 milhão ao Corinthians e salário maior ao atacante de 19 anos, segundo a imprensa. O Inter acena com troca e obrigação de compra, e o Corinthians prefere a proposta colorada. Veja o que pode decidir.',
    titulo_seo: 'Gui Negão: a proposta do Novorizontino e a disputa com o Inter',
    descricao_seo: 'O FURIA Novorizontino disputa Gui Negão, do Corinthians, com o Inter. Veja o que cada clube oferece, o que pode decidir e a análise do portal.',
    palavras_chave: ['Gui Negão Novorizontino', 'Gui Negão Inter', 'Gui Negão Corinthians', 'proposta Novorizontino Gui Negão', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'O Novorizontino vai contratar Gui Negão?', resposta: 'Ainda não há acordo. Segundo a imprensa, o Tigre ofereceu empréstimo de um ano e disputa o jogador com o Internacional, preferido pelo Corinthians.' },
      { pergunta: 'Quanto o Novorizontino ofereceu por Gui Negão?', resposta: 'Cerca de R$ 1 milhão pela cessão, segundo TMC e Meu Timão, e salário de cerca de R$ 200 mil, segundo o Esporte News Mundo.' },
      { pergunta: 'Quantos gols Gui Negão tem pelo Corinthians?', resposta: 'Sete gols em 48 jogos, segundo a CNN Brasil.' },
    ],
    enquete: { pergunta: 'Gui Negão no Tigre: vale R$ 200 mil por mês?', opcoes: ['Vale, é aposta com futuro', 'Não, prefiro experientes', 'Só com opção de compra barata'] },
    conteudo: GUI_NEGAO_DISPUTA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/gui-negao-corinthians-furia-novorizontino-internacional-disputa-proposta.webp',
    capa_mobile: '/img/materias/gui-negao-corinthians-furia-novorizontino-internacional-disputa-proposta-mobile.webp',
    credito_capa: 'Foto: reprodução · Fundo: Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-19T20:00:00-03:00',
    fonte_nome: 'CNN Brasil; TMC; Meu Timão; Esporte News Mundo; Gávea News',
    fonte_url: 'https://www.cnnbrasil.com.br/esportes/futebol/corinthians/gui-negao-fica-perto-de-deixar-o-corinthians-por-emprestimo/',
  },
  {
    id: 'estatica-furia-visita-uniformes-patches',
    titulo: 'A FURIA vem a Novo Horizonte pelo uniforme: fornecedor local vai aplicar os patches dos patrocinadores',
    slug: 'furia-visita-novo-horizonte-uniformes-patches-patrocinadores-fornecedor-local',
    categoria: 'Clube',
    resumo_ia: 'O Portal O Novorizontino apurou que integrantes da FURIA vão estar em Novo Horizonte na próxima semana para tratar dos uniformes de 2027 com um fornecedor local, que vai aplicar os patches dos patrocinadores à medida que os acordos forem fechados.',
    titulo_seo: 'FURIA vem a Novo Horizonte tratar dos uniformes 2027',
    descricao_seo: 'Apuração do portal: integrantes da FURIA vêm a Novo Horizonte tratar dos uniformes com um fornecedor local, que vai aplicar os patches dos patrocinadores.',
    palavras_chave: ['FURIA Novo Horizonte', 'uniforme FURIA Novorizontino 2027', 'patrocinadores Novorizontino 2027', 'camisa Novorizontino patch', 'fornecedor local camisa Novorizontino', 'camisa FURIA Novorizontino venda', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'A FURIA vem a Novo Horizonte?', resposta: 'Segundo apuração do Portal O Novorizontino, integrantes da FURIA vão estar na cidade na próxima semana para tratar dos uniformes de 2027 com um fornecedor local.' },
      { pergunta: 'O que o fornecedor local vai fazer nas camisas?', resposta: 'Segundo a apuração do portal, vai aplicar os patches dos patrocinadores à medida que os acordos forem fechados. As camisas devem estar em fase final, ainda sem as marcas.' },
      { pergunta: 'Quais patrocinadores já aparecem na camisa 2027 do Novorizontino?', resposta: 'Nas imagens oficiais, Trident no centro do peito, Canção no alto do peito e Logitech nas costas, com a Physicus como fornecedora de material esportivo.' },
      { pergunta: 'Quando a camisa 2027 começa a ser vendida?', resposta: 'O clube informou que ainda em dezembro, nas lojas autorizadas, sem data exata nem preço divulgados.' },
    ],
    enquete: { pergunta: 'Qual marca você quer ver na manga do Tigre em 2027?', opcoes: ['Uma empresa de Novo Horizonte', 'Uma marca grande nacional', 'Uma marca ligada aos games', 'Prefiro a manga limpa'] },
    conteudo: FURIA_VISITA_UNIFORMES.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/furia-visita-novo-horizonte-uniformes-patches-patrocinadores-fornecedor-local.webp',
    capa_mobile: '/img/materias/furia-visita-novo-horizonte-uniformes-patches-patrocinadores-fornecedor-local-mobile.webp',
    credito_capa: 'Camisa: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-19T14:00:00-03:00',
    fonte_nome: 'Apuração do Portal O Novorizontino; FURIA Novorizontino; Tribuna de Jundiaí; Máquina do Esporte',
    fonte_url: 'https://www.onovorizontino.com.br/noticias/furia-novorizontino-apresenta-camisas-2027-physicus-trident',
  },
  {
    id: 'estatica-patrick-sao-paulo-proposta',
    titulo: 'São Paulo faz proposta por Patrick, zagueiro do título da Série B; o que está em jogo para o Tigre',
    slug: 'patrick-sao-paulo-proposta-zagueiro-furia-novorizontino',
    categoria: 'Mercado',
    resumo_ia: 'Segundo o Lance!, o São Paulo fez proposta formal pelo zagueiro Patrick, com aval de Rafael Guanaes. Valor e formato não foram divulgados, e o FURIA Novorizontino ainda não se manifestou. O portal analisa o peso da saída na zaga reformulada.',
    titulo_seo: 'São Paulo faz proposta por Patrick, do Novorizontino',
    descricao_seo: 'Segundo o Lance!, o São Paulo fez proposta formal pelo zagueiro Patrick, do FURIA Novorizontino. Veja o que se sabe, os números e o que muda na zaga do Tigre.',
    palavras_chave: ['Patrick Novorizontino', 'Patrick São Paulo', 'zagueiro Patrick', 'proposta São Paulo Novorizontino', 'Rafael Guanaes', 'mercado Novorizontino', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'O São Paulo fez proposta por Patrick?', resposta: 'Segundo o Lance!, que cita a ESPN como primeira a noticiar, o São Paulo fez uma proposta formal pelo zagueiro, com aval do técnico Rafael Guanaes. O FURIA Novorizontino não se manifestou.' },
      { pergunta: 'Qual o valor da proposta por Patrick?', resposta: 'O valor e o formato do negócio, compra ou empréstimo, não foram divulgados.' },
      { pergunta: 'Até quando vai o contrato de Patrick com o Novorizontino?', resposta: 'Na base de contratos do Portal O Novorizontino, o vínculo vai até dezembro de 2027.' },
    ],
    enquete: { pergunta: 'O Tigre deve vender Patrick ao São Paulo?', opcoes: ['Sim, se a proposta for boa', 'Não, ele é peça da Série A', 'Só com reposição garantida'] },
    conteudo: PATRICK_SAO_PAULO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/patrick-sao-paulo-proposta-zagueiro-furia-novorizontino.webp',
    capa_mobile: '/img/materias/patrick-sao-paulo-proposta-zagueiro-furia-novorizontino-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-18T15:00:00-03:00',
    fonte_nome: 'Lance! (com informação da ESPN); FURIA Novorizontino',
    fonte_url: 'https://www.onovorizontino.com.br/mercado',
  },
  {
    id: 'estatica-pre-temporada-tres-dias',
    titulo: 'Avaliações, academia, campo e os campeões da Kings League: como foram os três primeiros dias da pré-temporada do Tigre',
    slug: 'pre-temporada-furia-novorizontino-tres-dias-treinos-dedo-leleti',
    categoria: 'Clube',
    resumo_ia: 'Desde a reapresentação, o elenco do FURIA Novorizontino passou por avaliações em cinco grupos, treina em dois períodos no CT Gino de Biasi e tem Dedo e Leleti, da FURIA, no grupo. O portal reúne o dia a dia e analisa a preparação para a estreia em 10 de janeiro.',
    titulo_seo: 'Pré-temporada do Novorizontino: os três primeiros dias',
    descricao_seo: 'Avaliações, academia, treinos em dois períodos e Dedo e Leleti no grupo: veja como foram os três primeiros dias da pré-temporada do FURIA Novorizontino.',
    palavras_chave: ['pré-temporada Novorizontino', 'treino Novorizontino', 'Dedo Novorizontino', 'Leleti Novorizontino', 'Enderson Moreira', 'CT Gino de Biasi', 'FURIA Novorizontino 2027'],
    faq: [
      { pergunta: 'Quando o Novorizontino se reapresentou?', resposta: 'Na quarta-feira, 16 de dezembro, no CT Gino de Biasi, com avaliações físicas e exames médicos divididos em cinco grupos.' },
      { pergunta: 'Dedo e Leleti foram contratados pelo Novorizontino?', resposta: 'O clube informou que os dois treinam com o elenco desde 17 de dezembro, mas não divulgou contrato nem inscrição em competições.' },
    ],
    enquete: { pergunta: 'Dedo e Leleti merecem chance no profissional?', opcoes: ['Sim, os dois', 'Só um deles', 'Ainda é cedo'] },
    conteudo: TREINOS_PRE_TEMPORADA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/pre-temporada-furia-novorizontino-tres-dias-treinos-dedo-leleti.webp',
    capa_mobile: '/img/materias/pre-temporada-furia-novorizontino-tres-dias-treinos-dedo-leleti-mobile.webp',
    credito_capa: 'Fotos: Ozzair Jr. e Juan Rodrigues/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-19T10:00:00-03:00',
    fonte_nome: 'FURIA Novorizontino (site oficial e redes sociais)',
    fonte_url: 'https://www.onovorizontino.com.br/elenco',
  },
  {
    id: 'estatica-copinha-2027-jau-guia',
    titulo: 'Copinha 2027 em Jaú: tabela do Tigre, como chegar, onde ficar, ingresso e onde assistir',
    slug: 'copinha-2027-jau-novorizontino-tabela-como-chegar-onde-ficar-ingressos',
    categoria: 'Serviço',
    resumo_ia: 'O FURIA Novorizontino está no grupo 11 da Copa São Paulo, em Jaú, contra Bahia (04/01), XV de Jaú (07/01) e Ji-Paraná (10/01). Guia com tabela, distância, hotéis, como foi a entrada em 2026 e transmissão.',
    titulo_seo: 'Copinha 2027 em Jaú: guia do Novorizontino',
    descricao_seo: 'Tabela do Novorizontino na Copinha 2027 em Jaú (grupo 11), distância de Novo Horizonte, onde ficar, como foi o ingresso em 2026 e onde assistir.',
    palavras_chave: ['Copinha 2027', 'Copinha Jaú', 'Novorizontino Copinha', 'Copa São Paulo 2027 grupo 11', 'Bahia x Novorizontino', 'XV de Jaú x Novorizontino', 'Novorizontino x Ji-Paraná'],
    faq: [
      { pergunta: 'Quando o Novorizontino joga na Copinha 2027?', resposta: 'Segundo a tabela da FPF: Bahia x Novorizontino em 04/01, às 21h; XV de Jaú x Novorizontino em 07/01, às 19h; e Novorizontino x Ji-Paraná em 10/01, às 15h.' },
      { pergunta: 'Quanto custa o ingresso da Copinha em Jaú?', resposta: 'A FPF ainda não divulgou as regras de 2027. Em 2026, a entrada no Jauzão foi gratuita, com retirada online, cadastro facial e doação de 1 kg de alimento.' },
      { pergunta: 'Qual a distância de Novo Horizonte a Jaú?', resposta: 'Cerca de 123 km de estrada, segundo a calculadora DistanceCalculator.' },
    ],
    enquete: { pergunta: 'Até onde o Tigre vai na Copinha 2027?', opcoes: ['Fase de grupos', 'Mata-mata inicial', 'Quartas ou semi', 'Final no Pacaembu'] },
    conteudo: COPINHA_JAU.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/copinha-2027-jau-novorizontino-tabela-como-chegar-onde-ficar-ingressos.webp',
    capa_mobile: '/img/materias/copinha-2027-jau-novorizontino-tabela-como-chegar-onde-ficar-ingressos-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-19T18:00:00-03:00',
    fonte_nome: 'FPF (tabela via Futebol Interior), AtletaPro, Diário do Norte, XV de Jaú, Brasilturis, Panrotas, DistanceCalculator',
    fonte_url: 'https://www.onovorizontino.com.br/base',
  },
  {
    id: 'estatica-paulistao-2027-oito-jogos',
    titulo: 'Paulistão 2027: os oito jogos do Tigre na primeira fase, o formato e onde o campeonato vai ser decidido',
    slug: 'paulistao-2027-tabela-novorizontino-oito-jogos-analise',
    categoria: 'Análise',
    resumo_ia: 'Vice-campeão paulista, o FURIA Novorizontino estreia contra o Corinthians em 10/01 e faz quatro jogos no Jorjão e quatro fora na primeira fase. O portal explica o formato com 16 clubes e analisa a tabela rodada a rodada.',
    titulo_seo: 'Paulistão 2027: tabela e análise do Novorizontino',
    descricao_seo: 'Os oito jogos do FURIA Novorizontino no Paulistão 2027, o formato com 16 clubes e quartas em jogo único, e a análise do portal rodada a rodada.',
    palavras_chave: ['Paulistão 2027', 'tabela Paulistão 2027', 'Novorizontino Paulistão', 'Corinthians x Novorizontino', 'jogos do Novorizontino', 'formato Paulistão 2027'],
    faq: [
      { pergunta: 'Quando o Novorizontino estreia no Paulistão 2027?', resposta: 'Em 10 de janeiro, contra o Corinthians, na Arena de Itaquera. O horário ainda vai ser definido pela FPF.' },
      { pergunta: 'Como funciona o Paulistão 2027?', resposta: 'Segundo a Gazeta Esportiva, são 16 clubes em quatro potes e uma tabela única. Os oito primeiros vão às quartas, em jogo único, e os dois últimos caem para a A2.' },
    ],
    enquete: { pergunta: 'Qual o objetivo do Tigre no Paulistão 2027?', opcoes: ['Classificar', 'Semifinal', 'Voltar à final', 'Ser campeão'] },
    conteudo: PAULISTAO_TABELA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/paulistao-2027-tabela-novorizontino-oito-jogos-analise.webp',
    capa_mobile: '/img/materias/paulistao-2027-tabela-novorizontino-oito-jogos-analise-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-20T10:00:00-03:00',
    fonte_nome: 'Federação Paulista de Futebol; Gazeta Esportiva; Placar',
    fonte_url: 'https://www.onovorizontino.com.br/tabela',
  },
  {
    id: 'estatica-estreia-itaquera-guia',
    titulo: 'Estreia em Itaquera: como ir de Novo Horizonte à Arena para Corinthians x FURIA Novorizontino',
    slug: 'estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar',
    categoria: 'Serviço',
    resumo_ia: 'Guia para a estreia do FURIA Novorizontino no Paulistão, no sábado, 9 de janeiro, às 16h, na Arena de Itaquera: estrada, ônibus até o Tietê, metrô até Corinthians-Itaquera, estacionamento e o que ainda falta ser divulgado.',
    titulo_seo: 'Como ir de Novo Horizonte a Itaquera na estreia',
    descricao_seo: 'Carro, ônibus e metrô: como ir de Novo Horizonte à Arena de Itaquera para Corinthians x FURIA Novorizontino, no sábado, 09/01, às 16h. Ingressos ainda a definir.',
    palavras_chave: ['Corinthians x Novorizontino', 'como chegar Arena de Itaquera', 'Novo Horizonte São Paulo ônibus', 'estreia Novorizontino Paulistão', 'Neo Química Arena', 'caravana Novorizontino'],
    faq: [
      { pergunta: 'Qual o horário de Corinthians x Novorizontino?', resposta: 'Às 16h de sábado, 9 de janeiro, na Arena de Itaquera, segundo a tabela detalhada da Federação Paulista de Futebol.' },
      { pergunta: 'Como chegar de metrô à Arena de Itaquera?', resposta: 'Pela Linha 3-Vermelha até a estação Corinthians-Itaquera, que também recebe a Linha 11-Coral da CPTM. Segundo o Lance!, a caminhada até o estádio leva de 10 a 15 minutos.' },
    ],
    enquete: { pergunta: 'Você vai a Itaquera ver a estreia?', opcoes: ['Vou de carro', 'Vou de caravana ou ônibus', 'Vou ver pela TV'] },
    conteudo: ESTREIA_ITAQUERA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar.webp',
    capa_mobile: '/img/materias/estreia-paulistao-2027-corinthians-novorizontino-itaquera-como-chegar-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-20T14:00:00-03:00',
    fonte_nome: 'Federação Paulista de Futebol; Lance!; EmSampa; Omio',
    fonte_url: 'https://www.onovorizontino.com.br/tabela',
  },
  {
    id: 'estatica-bahia-x-novorizontino-copinha-2027',
    titulo: 'Bahia x Novorizontino na Copinha 2027: horário, onde assistir, ingresso e como chegar ao Jauzão',
    slug: 'bahia-x-novorizontino-copinha-2027-horario-onde-assistir-ingresso-jauzao',
    categoria: 'Base',
    resumo_ia: 'A base do FURIA Novorizontino estreia na Copinha 2027 contra o Bahia, segunda-feira, 04/01, às 21h, no Jauzão, em Jaú. Veja onde assistir, como foi a entrada em 2026, como chegar de Novo Horizonte, a tabela do grupo 11 e a análise do jogo.',
    titulo_seo: 'Bahia x Novorizontino na Copinha: horário e onde assistir',
    descricao_seo: 'Bahia x Novorizontino pela Copinha 2027: segunda, 04/01, às 21h, no Jauzão, em Jaú. Onde assistir, ingresso, como chegar e a tabela do grupo 11.',
    palavras_chave: ['Bahia x Novorizontino', 'Bahia x Novorizontino Copinha', 'Copinha 2027', 'Novorizontino Copinha 2027', 'Copinha Jaú', 'Jauzão Copinha', 'onde assistir Copinha', 'Bahia sub-20 Copinha', 'grupo 11 Copinha 2027'],
    faq: [
      { pergunta: 'Quando é Bahia x Novorizontino na Copinha 2027?', resposta: 'Na segunda-feira, 4 de janeiro de 2027, às 21h (horário de Brasília), pela primeira rodada do grupo 11, segundo a tabela da FPF.' },
      { pergunta: 'Onde é o jogo Bahia x Novorizontino?', resposta: 'No Estádio Zezinho Magalhães, o Jauzão, em Jaú (SP), sede do grupo 11 da Copinha 2027.' },
      { pergunta: 'Onde assistir Bahia x Novorizontino?', resposta: 'Segundo o site ECBahia, a partir da tabela da FPF, o jogo vai passar no canal do Paulistão no YouTube.' },
      { pergunta: 'Quanto custa o ingresso da Copinha em Jaú?', resposta: 'As regras de 2027 ainda não foram divulgadas. Em 2026, a entrada no Jauzão foi gratuita, com retirada online, cadastro facial e doação de 1 kg de alimento.' },
    ],
    enquete: { pergunta: 'Qual o seu palpite para Bahia x Novorizontino?', opcoes: ['Vitória do Tigre', 'Empate', 'Vitória do Bahia'] },
    conteudo: BAHIA_X_NOVORIZONTINO_COPINHA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/bahia-x-novorizontino-copinha-2027-horario-onde-assistir-ingresso-jauzao.webp',
    capa_mobile: '/img/materias/bahia-x-novorizontino-copinha-2027-horario-onde-assistir-ingresso-jauzao-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2027-01-02T10:00:00-03:00',
    fonte_nome: 'FPF (tabela via Bahia Notícias, ECBahia e Futebol Interior), EC Bahia, AtletaPro, The Rio Times, Tribuna de Jundiaí, XV de Jaú, Soccerway, Lance!, O Povo, DistanceCalculator',
    fonte_url: 'https://www.onovorizontino.com.br/base',
  },
  {
    id: 'estatica-corinthians-x-furia-novorizontino-estreia-2027',
    titulo: 'Corinthians x FURIA Novorizontino: onde assistir, horário, ingressos e prováveis escalações da estreia no Paulistão 2027',
    slug: 'corinthians-x-furia-novorizontino-onde-assistir-horario-ingressos-escalacoes-paulistao-2027',
    categoria: 'Paulistão',
    resumo_ia: 'O FURIA Novorizontino estreia no Paulistão 2027 contra o Corinthians, sábado, 09/01, às 16h, na Neo Química Arena. Veja onde assistir, o que falta sobre ingressos, o retrospecto, o momento dos dois times e com que peças o Tigre conta.',
    titulo_seo: 'Corinthians x Novorizontino: onde assistir e horário',
    descricao_seo: 'Corinthians x FURIA Novorizontino, 09/01, às 16h, na Neo Química Arena, pela 1ª rodada do Paulistão 2027: onde assistir, horário, ingressos e escalações.',
    palavras_chave: ['Corinthians x Novorizontino', 'Corinthians x FURIA Novorizontino', 'onde assistir Corinthians x Novorizontino', 'horário Corinthians x Novorizontino', 'Paulistão 2027 1ª rodada', 'estreia Novorizontino Paulistão 2027', 'ingressos Corinthians x Novorizontino', 'escalação Novorizontino', 'Neo Química Arena'],
    faq: [
      { pergunta: 'Quando é Corinthians x FURIA Novorizontino?', resposta: 'No sábado, 9 de janeiro de 2027, às 16h, na Neo Química Arena, em Itaquera, pela primeira rodada do Paulistão 2027.' },
      { pergunta: 'Qual o horário de Corinthians x Novorizontino?', resposta: '16h (de Brasília), segundo a tabela detalhada da Federação Paulista de Futebol.' },
      { pergunta: 'Onde assistir Corinthians x Novorizontino?', resposta: 'Na TNT e no HBO Max, segundo a tabela detalhada da Federação Paulista de Futebol.' },
      { pergunta: 'Qual o retrospecto entre Corinthians e Novorizontino?', resposta: 'Segundo a Gazeta Esportiva, eram 30 jogos antes da semifinal de 2026, com 16 vitórias do Corinthians, 7 do Novorizontino e 7 empates. Na semifinal, o Tigre venceu por 1 a 0.' },
    ],
    enquete: { pergunta: 'Qual o seu palpite para a estreia em Itaquera?', opcoes: ['Vitória do Tigre', 'Empate', 'Vitória do Corinthians'] },
    conteudo: CORINTHIANS_X_FURIA_ESTREIA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/corinthians-x-furia-novorizontino-onde-assistir-horario-ingressos-escalacoes-paulistao-2027.webp',
    capa_mobile: '/img/materias/corinthians-x-furia-novorizontino-onde-assistir-horario-ingressos-escalacoes-paulistao-2027-mobile.webp',
    credito_capa: 'Fotos: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2027-01-08T10:00:00-03:00',
    fonte_nome: 'FPF (tabela detalhada de 22/12/2026), Diário do Grande ABC, Meio & Mensagem, Gazeta Esportiva, Band, Lance!, Revista Oeste, O Liberal, O Povo, Bem Paraná, Placar, EmSampa',
    fonte_url: 'https://www.onovorizontino.com.br/tabela',
  },
  {
    id: 'estatica-elenco-setor-por-setor',
    titulo: 'O elenco do Tigre setor por setor a três semanas da estreia: quem chegou, quem renovou, quem saiu e onde faltam peças',
    slug: 'elenco-furia-novorizontino-2027-setor-por-setor',
    categoria: 'Análise',
    resumo_ia: 'Cinco reforços, quatro renovações, uma volta de empréstimo e catorze saídas: o portal passa o elenco do FURIA Novorizontino a limpo, do gol ao ataque, e aponta centroavante, zaga e profundidade como os pontos que ainda pedem reforço.',
    titulo_seo: 'Elenco do Novorizontino 2027 setor por setor',
    descricao_seo: 'Quem chegou, quem renovou e quem saiu do FURIA Novorizontino, setor por setor, e onde ainda faltam peças a três semanas da estreia no Paulistão.',
    palavras_chave: ['elenco Novorizontino 2027', 'reforços Novorizontino', 'saídas Novorizontino', 'FURIA Novorizontino elenco', 'centroavante Novorizontino', 'Patrick Novorizontino'],
    faq: [
      { pergunta: 'Quais são os reforços do Novorizontino para 2027?', resposta: 'Até 20 de dezembro, o clube anunciou Jefferson Maciel, Lucas Ribeiro, Marcelo Hermes, Carlos Eduardo e Perotti, e recebeu de volta Kauan Alemão.' },
      { pergunta: 'Quem renovou com o Novorizontino?', resposta: 'Léo Naldi, Ronald Barcellos, Madson e Sander, segundo o clube.' },
    ],
    enquete: { pergunta: 'Qual setor mais precisa de reforço agora?', opcoes: ['Centroavante', 'Zaga', 'Laterais', 'Meio-campo'] },
    conteudo: ELENCO_POR_SETOR.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/elenco-furia-novorizontino-2027-setor-por-setor.webp',
    capa_mobile: '/img/materias/elenco-furia-novorizontino-2027-setor-por-setor-mobile.webp',
    credito_capa: 'Fotos: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-20T18:00:00-03:00',
    fonte_nome: 'FURIA Novorizontino; Placar; ESPN; ge; Bolavip; entrevista exclusiva ao Portal O Novorizontino',
    fonte_url: 'https://www.onovorizontino.com.br/elenco',
  },
  {
    id: 'estatica-exclusivo-edgard-montemor-entrevista',
    titulo: 'Exclusivo: Edgard Montemor revela o plano do Tigre para a Série A e avisa: “A gente deve trazer dois centroavantes”',
    slug: 'exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes',
    categoria: 'Mercado',
    resumo_ia: 'Em entrevista exclusiva ao O Novorizontino, o executivo de futebol fala do orçamento muito inferior ao da Série A, do papel da FURIA no mercado, dos reforços em todas as posições menos goleiro e dos dois centroavantes para o lugar de Robson.',
    titulo_seo: 'Edgard Montemor: Novorizontino vai trazer dois centroavantes',
    descricao_seo: 'Exclusivo: Edgard Montemor, executivo do FURIA Novorizontino, diz que o clube deve trazer dois centroavantes para o lugar de Robson e reforços em todas as posições.',
    palavras_chave: ['Edgard Montemor', 'Edgard Montemor entrevista', 'reforços Novorizontino 2027', 'centroavante Novorizontino', 'Robson Novorizontino', 'FURIA Novorizontino Série A', 'mercado Novorizontino'],
    faq: [
      { pergunta: 'Quantos centroavantes o Novorizontino vai contratar?', resposta: 'Ao Portal O Novorizontino, o executivo de futebol Edgard Montemor disse: “A gente deve trazer dois centroavantes pra suprir a saída do Robson”. Ele não citou nomes.' },
      { pergunta: 'Em quais posições o Novorizontino busca reforços?', resposta: 'Segundo Edgard Montemor, em todas as posições, menos goleiro, num primeiro momento, sempre com atletas de perfil competitivo e agressivo.' },
      { pergunta: 'O que a FURIA muda no futebol do Novorizontino?', resposta: 'Para Montemor, a FURIA traz visibilidade, troca de tecnologia e mais pessoas que podem ajudar na montagem do elenco, na avaliação de atletas e na abordagem a jogadores.' },
    ],
    enquete: { pergunta: 'O Tigre deve trazer dois centroavantes ou apostar mais na base?', opcoes: ['Dois centroavantes', 'Um centroavante e a base', 'Mais espaço para a base'] },
    conteudo: EXCLUSIVO_EDGARD_MONTEMOR.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes.webp',
    capa_mobile: '/img/materias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes-mobile.webp',
    credito_capa: 'Foto: Higor Basso/Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-17T12:45:00-03:00',
    fonte_nome: 'Entrevista exclusiva ao Portal O Novorizontino; Folha de Pernambuco, CNN, O Liberal, Placar, Mix Vale, Gazeta Esportiva, TMC e Meu Timão',
    fonte_url: 'https://www.onovorizontino.com.br/mercado',
  },
  {
    id: 'estatica-exclusivo-jogador-de-nome-parceria',
    titulo: 'Exclusivo: FURIA Novorizontino só vai trazer “jogador de nome” se ele se encaixar no projeto da parceria',
    slug: 'exclusivo-furia-novorizontino-jogador-de-nome-parceria-deyverson-vinicius-moises-hereda',
    categoria: 'Mercado',
    resumo_ia: 'Fonte da diretoria disse ao O Novorizontino que o reforço de peso só vem se encaixar muito bem na parceria Grêmio x FURIA. Deyverson, Vinícius, Moisés e Hereda estão entre os nomes ligados ao Tigre.',
    titulo_seo: 'Exclusivo: jogador de nome no Novorizontino só se encaixar',
    descricao_seo: 'O Novorizontino apurou com uma fonte da diretoria que o “jogador de nome” só vem se encaixar na parceria Grêmio x FURIA. Veja os nomes ligados ao Tigre: Deyverson, Vinícius, Moisés e Hereda.',
    palavras_chave: ['jogador de nome Novorizontino', 'Deyverson Novorizontino', 'Vinícius Náutico Novorizontino', 'Moisés Novorizontino', 'Hereda Novorizontino', 'reforços Novorizontino 2027', 'parceria FURIA Novorizontino'],
    faq: [
      { pergunta: 'O FURIA Novorizontino vai contratar um jogador de nome?', resposta: 'Segundo uma fonte da diretoria ouvida pelo O Novorizontino, só se ele se encaixar muito bem na parceria Grêmio x FURIA. Caso contrário, o clube não vai trazer.' },
      { pergunta: 'Deyverson vai jogar no Novorizontino?', resposta: 'Não há acordo anunciado. Segundo a ESPN, o atacante, livre após deixar a LDU, está na mira do FURIA Novorizontino e do Vila Nova.' },
    ],
    enquete: { pergunta: 'Quem seria o jogador de nome ideal para o Tigre?', opcoes: ['Deyverson', 'Vinícius', 'Moisés', 'Outro nome'] },
    conteudo: EXCLUSIVO_JOGADOR_DE_NOME.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/exclusivo-furia-novorizontino-jogador-de-nome-parceria-deyverson-vinicius-moises-hereda.webp',
    capa_mobile: '/img/materias/exclusivo-furia-novorizontino-jogador-de-nome-parceria-deyverson-vinicius-moises-hereda-mobile.webp',
    credito_capa: 'Montagem ilustrativa · Camisa: Divulgação/FURIA Novorizontino · Fotos: reprodução · Arte: Portal O Novorizontino',
    criado_em: '2026-12-16T07:40:00-03:00',
    fonte_nome: 'Apuração O Novorizontino, ESPN, ge, O Popular, Lance!, 365Scores e Diario de Pernambuco',
    fonte_url: 'https://www.onovorizontino.com.br/mercado',
  },
  {
    id: 'estatica-quatro-reforcos-oficiais-serie-a-2027',
    titulo: 'FURIA Novorizontino já tem quatro reforços oficiais para a Série A de 2027; veja quem são e o que falta',
    slug: 'furia-novorizontino-quatro-reforcos-oficiais-serie-a-2027-quem-sao-o-que-falta',
    categoria: 'Mercado',
    resumo_ia: 'Jefferson Maciel, Carlos Eduardo, Lucas Ribeiro e Marcelo Hermes chegam. Léo Naldi, Ronald Barcellos e Sander renovaram. O que cada um acrescenta e onde o elenco ainda precisa de peças.',
    titulo_seo: 'Reforços do Novorizontino 2027: os 4 oficiais e o que falta',
    descricao_seo: 'O FURIA Novorizontino já anunciou Jefferson Maciel, Carlos Eduardo, Lucas Ribeiro e Marcelo Hermes para a Série A de 2027. Veja quem são e onde o elenco ainda precisa de peças.',
    palavras_chave: ['reforços Novorizontino 2027', 'FURIA Novorizontino contratações', 'Lucas Ribeiro Novorizontino', 'Marcelo Hermes Novorizontino', 'Jefferson Maciel Novorizontino', 'Carlos Eduardo Novorizontino', 'mercado Novorizontino Série A'],
    faq: [
      { pergunta: 'Quais reforços o FURIA Novorizontino já anunciou para 2027?', resposta: 'O zagueiro Jefferson Maciel, ex-Avaí, o atacante Carlos Eduardo, ex-Mirassol, o zagueiro Lucas Ribeiro, ex-Goiás, e o lateral-esquerdo Marcelo Hermes, ex-Criciúma.' },
      { pergunta: 'Quem renovou com o Novorizontino para 2027?', resposta: 'O volante Léo Naldi, comprado do Vitória e renovado até 2029, o atacante Ronald Barcellos e o lateral Sander, até o fim de 2027. O técnico Enderson Moreira e o executivo Edgard Montemor também seguem.' },
    ],
    enquete: { pergunta: 'Qual setor mais precisa de reforço agora?', opcoes: ['Ataque', 'Meio-campo', 'Defesa', 'Laterais'] },
    conteudo: AMPLIADA_REFORCOS_OFICIAIS.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/reapresentacao-furia-novorizontino-quarta-16-carlos-eduardo-jefferson-maciel-leo-naldi.webp',
    capa_mobile: '/img/materias/reapresentacao-furia-novorizontino-quarta-16-carlos-eduardo-jefferson-maciel-leo-naldi-mobile.webp',
    credito_capa: 'Fotos: Reprodução/Instagram @furianovorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-16T07:00:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram oficial), Itatiaia, Placar, ge, ogol, Lance!, Boa Informação e NSC Total',
    fonte_url: 'https://www.instagram.com/furianovorizontino/',
  },
  {
    id: 'estatica-patrocinio-master-bets-trident-analise',
    titulo: 'Com as bets fora das camisas, 15 clubes da Série A seguem sem patrocínio máster; o que a Trident significa para o Tigre',
    slug: 'bets-fora-camisas-15-clubes-serie-a-sem-patrocinio-master-trident-furia-novorizontino',
    categoria: 'Clube',
    resumo_ia: 'Só 5 dos 20 clubes da Série A têm marca no peito para 2027, entre eles o FURIA Novorizontino, com a Trident. Por que tantos grandes estão sem máster, quanto valia o espaço e quais são os limites da vantagem do Tigre.',
    titulo_seo: 'Patrocínio máster 2027: o que a Trident vale para o Tigre',
    descricao_seo: 'Com as bets proibidas nas camisas, 15 clubes da Série A 2027 seguem sem patrocínio máster. Veja por que, quanto valia o espaço e o que a Trident significa para o FURIA Novorizontino.',
    palavras_chave: ['patrocínio máster Série A 2027', 'Novorizontino Trident', 'clubes sem patrocínio máster', 'MP 1.394 bets futebol', 'FURIA Novorizontino patrocínio', 'Mondelēz futebol'],
    faq: [
      { pergunta: 'Quais clubes da Série A têm patrocínio máster para 2027?', resposta: 'Segundo o levantamento do MKT Esportivo detalhado pela Máquina do Esporte, apenas Palmeiras (Pierre Finance), Mirassol (Bebidas Poty), RB Bragantino (Red Bull), Vila Nova (BYD) e FURIA Novorizontino (Trident).' },
      { pergunta: 'As bets podem voltar às camisas?', resposta: 'A Medida Provisória 1.394/2026 vale até 4 de março. Se não for votada pelo Congresso até lá, perde a validade, e as apostas podem voltar, segundo a Máquina do Esporte.' },
    ],
    enquete: { pergunta: 'A FURIA vai trazer mais marcas para o Tigre em 2027?', opcoes: ['Sim, muitas', 'Algumas', 'Só a Trident por enquanto'] },
    conteudo: AMPLIADA_PATROCINIO_MASTER.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/furia-novorizontino-entre-cinco-clubes-serie-a-com-patrocinio-master-2027.webp',
    capa_mobile: '/img/materias/furia-novorizontino-entre-cinco-clubes-serie-a-com-patrocinio-master-2027-mobile.webp',
    credito_capa: 'Camisas: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-16T06:57:00-03:00',
    fonte_nome: 'Máquina do Esporte e MKT Esportivo',
    fonte_url: 'https://maquinadoesporte.com.br/',
  },
  {
    id: 'estatica-moises-santos-analise-pros-contras',
    titulo: 'Moisés no Tigre? Os prós e contras do atacante do Santos sondado pelo FURIA Novorizontino',
    slug: 'moises-santos-furia-novorizontino-pros-contras-sondagem',
    categoria: 'Mercado',
    resumo_ia: 'O ponta de 30 anos perdeu espaço no Santos, tem contrato até 2028 e interessa também a Vitória, Fortaleza e Juventude. Por enquanto, é sondagem. Por que o nome combina com o que o Tigre perdeu e o que pode atrapalhar.',
    titulo_seo: 'Moisés no Novorizontino? Prós e contras da sondagem',
    descricao_seo: 'O FURIA Novorizontino é um dos quatro clubes que consultaram o Santos sobre o atacante Moisés, de 30 anos. Veja por que o nome faz sentido e o que pode atrapalhar.',
    palavras_chave: ['Moisés Novorizontino', 'Moisés Santos', 'reforços Novorizontino 2027', 'mercado Novorizontino', 'atacante Novorizontino'],
    faq: [
      { pergunta: 'O Novorizontino fez proposta por Moisés?', resposta: 'Não há proposta formal informada. Segundo o ge, o clube consultou o Santos sobre a situação do jogador, assim como Vitória, Fortaleza e Juventude.' },
      { pergunta: 'O Santos vai negociar Moisés?', resposta: 'Segundo o Jornal Cruzeiro, a diretoria santista já iniciou conversas depois das consultas e considera provável uma negociação nesta janela. O contrato vai até 31 de dezembro de 2028.' },
    ],
    enquete: { pergunta: 'Moisés no Tigre: vem ou não vem?', opcoes: ['Quero ele no Tigre', 'Não quero', 'Depende do salário'] },
    conteudo: AMPLIADA_MOISES.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/moises-santos-novorizontino-sondagem-vitoria-fortaleza-juventude.webp',
    capa_mobile: '/img/materias/moises-santos-novorizontino-sondagem-vitoria-fortaleza-juventude-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-16T06:54:00-03:00',
    fonte_nome: 'ge e Jornal Cruzeiro',
    fonte_url: 'https://ge.globo.com/',
  },
  {
    id: 'estatica-perotti-negociacao-avanca',
    titulo: 'Perotti: negociação com o FURIA Novorizontino avança, mas ainda não está fechada',
    slug: 'perotti-negociacao-furia-novorizontino-avanca-ainda-nao-fechada',
    categoria: 'Mercado',
    resumo_ia: 'Um dos artilheiros da Série B de 2026, o centroavante de 29 anos está livre no mercado. Jornalista fala em acerto, outro veículo diz que as conversas seguem. O que se sabe, o que falta e o que ele pode acrescentar ao Tigre.',
    titulo_seo: 'Perotti no Novorizontino: negociação avança, sem anúncio',
    descricao_seo: 'O centroavante Perotti, ex-Sport e um dos artilheiros da Série B de 2026, negocia com o FURIA Novorizontino. Veja o que se sabe, os números e por que ele faz sentido.',
    palavras_chave: ['Perotti Novorizontino', 'Perotti Sport', 'centroavante Novorizontino 2027', 'reforços Novorizontino 2027', 'mercado Novorizontino'],
    faq: [
      { pergunta: 'Perotti já foi anunciado pelo Novorizontino?', resposta: 'Não. Até a manhã de 16 de dezembro, não havia anúncio oficial. O jornalista Lucas Rossaffa publicou que houve acerto; o Boa Informação diz que as conversas seguem, com otimismo da diretoria.' },
      { pergunta: 'Quantos gols Perotti fez em 2026?', resposta: 'Segundo o Boa Informação, 17 gols em 42 jogos pelo Sport, 15 deles na Série B, em que dividiu a artilharia com Chrystian Barletta. O MeuSport contabiliza 18 gols em 50 partidas.' },
    ],
    enquete: { pergunta: 'Perotti no Tigre: vem ou não vem?', opcoes: ['Vem', 'Não vem', 'Quero ver o anúncio primeiro'] },
    conteudo: AMPLIADA_PEROTTI.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/perotti-acerta-furia-novorizontino-atacante-sport.webp',
    capa_mobile: '/img/materias/perotti-acerta-furia-novorizontino-atacante-sport-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-16T06:51:00-03:00',
    fonte_nome: 'MeuSport (Lucas Rossaffa), Boa Informação e Diário do Iguaçu',
    fonte_url: 'https://boainformacao.com.br/2026/12/novorizontino-oficializa-leo-naldi-e-busca-perotti/',
  },
  {
    id: 'estatica-leo-naldi-compra-analise',
    titulo: 'Por que a compra de Léo Naldi até 2029 diz muito sobre o novo momento do FURIA Novorizontino',
    slug: 'leo-naldi-compra-ate-2029-novo-momento-furia-novorizontino-analise',
    categoria: 'Mercado',
    resumo_ia: 'O volante de 25 anos, peça do título da Série B e autor do gol que eliminou o Santos no Paulistão, deixa de ser emprestado e vira patrimônio do clube. A trajetória, os números e o que a compra revela sobre o Tigre.',
    titulo_seo: 'Léo Naldi até 2029: o que a compra revela sobre o Tigre',
    descricao_seo: 'O FURIA Novorizontino comprou Léo Naldi do Vitória e renovou até 2029. Veja a trajetória do volante, os números do título e o que o negócio diz sobre o clube.',
    palavras_chave: ['Léo Naldi Novorizontino', 'Léo Naldi 2029', 'Léo Naldi Vitória', 'volante Novorizontino', 'renovação Novorizontino 2027'],
    faq: [
      { pergunta: 'Até quando vai o contrato de Léo Naldi?', resposta: 'Até 2029. O FURIA Novorizontino comprou o volante do Vitória, que confirmou a venda. Os valores não foram divulgados.' },
      { pergunta: 'Quais os números de Léo Naldi em 2026?', resposta: 'Segundo o Boa Informação, foram 42 jogos na campanha do título da Série B, com 2 gols e 2 assistências.' },
    ],
    enquete: { pergunta: 'Léo Naldi vai ser titular na Série A?', opcoes: ['Sim, absoluto', 'Vai disputar posição', 'Vai ser reserva'] },
    conteudo: AMPLIADA_LEO_NALDI.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/leo-naldi-compra-definitiva-renova-ate-2029-novorizontino.webp',
    capa_mobile: '/img/materias/leo-naldi-compra-definitiva-renova-ate-2029-novorizontino-mobile.webp',
    credito_capa: 'Foto: Reprodução/Instagram @furianovorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-16T06:48:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram oficial), Gazeta Esportiva, Boa Informação, Lance! e Placar',
    fonte_url: 'https://www.instagram.com/furianovorizontino/',
  },
  {
    id: 'estatica-carlos-eduardo-analise',
    titulo: 'Carlos Eduardo no Tigre: o que o atacante ex-Mirassol acrescenta e o que ainda precisa provar',
    slug: 'carlos-eduardo-furia-novorizontino-o-que-acrescenta-o-que-precisa-provar',
    categoria: 'Mercado',
    resumo_ia: 'Aos 30 anos, campeão da Sul-Americana pelo Athletico e com duas temporadas de Série A pelo vizinho Mirassol, ele chega livre, com pré-contrato, para a estreia do Tigre na elite. A ficha, a carreira e a análise do reforço.',
    titulo_seo: 'Carlos Eduardo no Novorizontino: o que ele acrescenta',
    descricao_seo: 'O atacante Carlos Eduardo, ex-Mirassol, Palmeiras e Athletico, chega livre ao FURIA Novorizontino para 2027. Veja a ficha, a carreira e o que ele ainda precisa provar.',
    palavras_chave: ['Carlos Eduardo Novorizontino', 'Carlos Eduardo Mirassol', 'atacante Novorizontino 2027', 'reforços Novorizontino 2027', 'FURIA Novorizontino contratações'],
    faq: [
      { pergunta: 'De onde vem Carlos Eduardo?', resposta: 'Do Mirassol, onde estava desde junho de 2025 e fez 62 partidas, com 4 gols e 7 assistências. Ele chega livre, com pré-contrato, para 2027.' },
      { pergunta: 'Quais títulos Carlos Eduardo tem?', resposta: 'O Campeonato Paranaense de 2020 e a Copa Sul-Americana de 2021, pelo Athletico-PR.' },
    ],
    enquete: { pergunta: 'Carlos Eduardo chega como titular?', opcoes: ['Sim', 'Vai disputar posição', 'Chega como opção'] },
    conteudo: AMPLIADA_CARLOS_EDUARDO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/carlos-eduardo-oficial-furia-novorizontino-atacante.webp',
    capa_mobile: '/img/materias/carlos-eduardo-oficial-furia-novorizontino-atacante-mobile.webp',
    credito_capa: 'Foto: Reprodução/Instagram @furianovorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-16T06:45:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram oficial), Gazeta Esportiva, ogol e Placar',
    fonte_url: 'https://www.instagram.com/furianovorizontino/',
  },
  {
    id: 'estatica-reapresentacao-tres-oficiais',
    titulo: 'FURIA Novorizontino se reapresenta nesta quarta com quatro novidades oficiais: Carlos Eduardo, Jefferson Maciel, Marcelo Hermes e Léo Naldi',
    slug: 'reapresentacao-furia-novorizontino-quarta-16-carlos-eduardo-jefferson-maciel-leo-naldi',
    categoria: 'Clube',
    resumo_ia: 'O elenco volta nesta quarta (16) para a pré-temporada da Série A. O atacante Carlos Eduardo, o zagueiro Jefferson Maciel e o lateral Marcelo Hermes chegam, e o volante Léo Naldi renovou até 2029. Veja o grupo, quem ainda pode chegar e o calendário.',
    titulo_seo: 'Reapresentação do Novorizontino: 4 novidades oficiais',
    descricao_seo: 'O FURIA Novorizontino se reapresenta na quarta (16) com Carlos Eduardo, Jefferson Maciel, Marcelo Hermes e Léo Naldi oficializados. Veja o grupo e quem pode chegar.',
    palavras_chave: ['reapresentação Novorizontino', 'Novorizontino 16 de dezembro', 'reforços Novorizontino 2027', 'Carlos Eduardo Novorizontino', 'Jefferson Maciel Novorizontino', 'Léo Naldi Novorizontino', 'Marcelo Hermes Novorizontino', 'pré-temporada Novorizontino'],
    faq: [
      { pergunta: 'Quando o Novorizontino se reapresenta?', resposta: 'Na quarta-feira, 16 de dezembro de 2026, segundo o ge. Até a publicação, o clube não tinha divulgado horário nem programação no site oficial.' },
      { pergunta: 'Quais reforços o Novorizontino já anunciou para 2027?', resposta: 'O atacante Carlos Eduardo, ex-Mirassol, o zagueiro Jefferson Maciel, ex-Avaí, com contrato até 2028, e o lateral-esquerdo Marcelo Hermes, ex-Criciúma. O volante Léo Naldi foi comprado do Vitória e renovou até 2029.' },
    ],
    conteudo: REAPRESENTACAO_TRES_OFICIAIS.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/reapresentacao-furia-novorizontino-quarta-16-carlos-eduardo-jefferson-maciel-leo-naldi.webp',
    capa_mobile: '/img/materias/reapresentacao-furia-novorizontino-quarta-16-carlos-eduardo-jefferson-maciel-leo-naldi-mobile.webp',
    credito_capa: 'Fotos: Reprodução/Instagram @furianovorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-16T01:30:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram oficial), ge, Gazeta Esportiva, Itatiaia e Placar',
    fonte_url: 'https://www.instagram.com/furianovorizontino/',
  },
  {
    id: 'estatica-patrocinio-master-5-de-20',
    titulo: 'Só 5 dos 20 clubes da Série A têm patrocínio máster para 2027, e o FURIA Novorizontino é um deles',
    slug: 'furia-novorizontino-entre-cinco-clubes-serie-a-com-patrocinio-master-2027',
    categoria: 'Clube',
    resumo_ia: 'Levantamento do MKT Esportivo mostra que, com a proibição das bets, 15 clubes da elite seguem sem marca no peito. O Tigre, com a Trident, está ao lado de Palmeiras, Vila Nova, Mirassol e Bragantino.',
    titulo_seo: 'Patrocínio máster 2027: Novorizontino entre 5 clubes com marca',
    descricao_seo: 'Só 5 dos 20 clubes da Série A 2027 têm patrocinador máster confirmado, segundo o MKT Esportivo. O FURIA Novorizontino, com a Trident, é um deles.',
    palavras_chave: ['patrocínio máster Série A 2027', 'Novorizontino Trident', 'clubes sem patrocínio máster', 'proibição bets futebol', 'FURIA Novorizontino patrocínio'],
    faq: [
      { pergunta: 'Quais clubes da Série A têm patrocínio máster para 2027?', resposta: 'Segundo o MKT Esportivo, apenas Palmeiras (Pierre Finance), Vila Nova (BYD), FURIA Novorizontino (Trident), Mirassol (Bebidas Poty) e Red Bull Bragantino (Red Bull).' },
      { pergunta: 'Por que tantos clubes estão sem patrocínio máster?', resposta: 'A Medida Provisória 1.394/2026 proibiu o patrocínio de casas de apostas, que ocupavam o espaço máster de 14 dos 20 clubes da Série A.' },
    ],
    conteudo: PATROCINIO_MASTER_5_DE_20.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/furia-novorizontino-entre-cinco-clubes-serie-a-com-patrocinio-master-2027.webp',
    capa_mobile: '/img/materias/furia-novorizontino-entre-cinco-clubes-serie-a-com-patrocinio-master-2027-mobile.webp',
    credito_capa: 'Camisas: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-15T07:30:00-03:00',
    fonte_nome: 'MKT Esportivo',
    fonte_url: 'https://www.instagram.com/mktesportivo/',
  },
  {
    id: 'estatica-leo-naldi-renova-2029',
    titulo: 'Léo Naldi fica: FURIA Novorizontino compra o volante e renova até 2029',
    slug: 'leo-naldi-compra-definitiva-renova-ate-2029-novorizontino',
    categoria: 'Mercado',
    resumo_ia: 'O volante campeão da Série B, autor do gol da classificação sobre o Santos no Paulistão, estava emprestado pelo Vitória. O clube oficializou a compra e a renovação até 2029.',
    titulo_seo: 'Léo Naldi renova com o Novorizontino até 2029',
    descricao_seo: 'O FURIA Novorizontino comprou Léo Naldi em definitivo do Vitória e renovou o contrato do volante até 2029. Veja a trajetória do campeão da Série B.',
    palavras_chave: ['Léo Naldi Novorizontino', 'Léo Naldi renova', 'Léo Naldi 2029', 'Novorizontino compra Léo Naldi', 'Léo Naldi Vitória'],
    faq: [
      { pergunta: 'Léo Naldi continua no Novorizontino?', resposta: 'Sim. O clube anunciou em 14 de dezembro de 2026 a renovação do volante até 2029, após a compra em definitivo junto ao Vitória.' },
      { pergunta: 'Léo Naldi era emprestado?', resposta: 'Sim. Ele chegou em 2026 emprestado pelo Vitória, e o Novorizontino oficializou a compra em definitivo.' },
    ],
    conteudo: LEO_NALDI_RENOVA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/leo-naldi-compra-definitiva-renova-ate-2029-novorizontino.webp',
    capa_mobile: '/img/materias/leo-naldi-compra-definitiva-renova-ate-2029-novorizontino-mobile.webp',
    credito_capa: 'Foto: Reprodução/Instagram @furianovorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-14T22:25:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram oficial) e Gazeta Esportiva',
    fonte_url: 'https://www.gazetaesportiva.com/times/gremio-novorizontino/ex-palmeiras-e-mirassol-carlos-eduardo-e-anunciado-pelo-furia-novorizontino/',
  },
  {
    id: 'estatica-carlos-eduardo-oficial',
    titulo: 'Oficial: FURIA Novorizontino anuncia o atacante Carlos Eduardo, ex-Mirassol e Palmeiras',
    slug: 'carlos-eduardo-oficial-furia-novorizontino-atacante',
    categoria: 'Mercado',
    resumo_ia: 'O atacante de 30 anos chega livre do Mirassol, com pré-contrato, para a estreia na Série A. Campeão da Sul-Americana pelo Athletico, ele é o segundo reforço anunciado nesta segunda (14).',
    titulo_seo: 'Carlos Eduardo é oficialmente reforço do FURIA Novorizontino',
    descricao_seo: 'O FURIA Novorizontino anunciou o atacante Carlos Eduardo, de 30 anos, ex-Mirassol, Palmeiras e Athletico. Veja a ficha e a trajetória do reforço.',
    palavras_chave: ['Carlos Eduardo Novorizontino', 'reforço Novorizontino atacante', 'Carlos Eduardo Mirassol', 'FURIA Novorizontino anuncia', 'mercado Novorizontino 2027'],
    faq: [
      { pergunta: 'O Novorizontino contratou Carlos Eduardo?', resposta: 'Sim. O FURIA Novorizontino anunciou o atacante em 14 de dezembro de 2026. Ele chega do Mirassol com pré-contrato assinado; a duração do vínculo não foi divulgada.' },
      { pergunta: 'Por quais clubes Carlos Eduardo passou?', resposta: 'Goiás, Pyramids (Egito), Palmeiras, Athletico-PR, Red Bull Bragantino, Estoril (Portugal), Alanyaspor (Turquia), Vitória e Mirassol.' },
    ],
    conteudo: CARLOS_EDUARDO_OFICIAL.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/carlos-eduardo-oficial-furia-novorizontino-atacante.webp',
    capa_mobile: '/img/materias/carlos-eduardo-oficial-furia-novorizontino-atacante-mobile.webp',
    credito_capa: 'Foto: Reprodução/Instagram @furianovorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-14T22:26:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram oficial) e Gazeta Esportiva',
    fonte_url: 'https://www.gazetaesportiva.com/times/gremio-novorizontino/ex-palmeiras-e-mirassol-carlos-eduardo-e-anunciado-pelo-furia-novorizontino/',
  },
  {
    id: 'estatica-como-chegar-jorjao',
    titulo: 'Como chegar a Novo Horizonte e ao Jorjão: carro, ônibus e avião para ver o FURIA Novorizontino',
    slug: 'como-chegar-novo-horizonte-jorjao-carro-onibus-aviao',
    categoria: 'Serviço',
    resumo_ia: 'O Tigre recebe Capivariano, Bragantino, Portuguesa e São Paulo no Jorjão pelo Paulistão 2027. Veja rotas e pedágios saindo da capital e da região, a rodoviária, o aeroporto mais próximo e o endereço do estádio.',
    titulo_seo: 'Como chegar ao Jorjão, estádio do Novorizontino',
    descricao_seo: 'Rotas de carro de São Paulo, Catanduva, Rio Preto e Ribeirão, ônibus para a rodoviária, aeroporto mais próximo e endereço do Jorjão, casa do FURIA Novorizontino.',
    palavras_chave: ['como chegar Novo Horizonte', 'como chegar ao Jorjão', 'Novo Horizonte SP distância São Paulo', 'ônibus São Paulo Novo Horizonte', 'aeroporto mais próximo Novo Horizonte', 'Estádio Jorge Ismael de Biasi endereço', 'FURIA Novorizontino Paulistão 2027'],
    faq: [
      { pergunta: 'Qual a distância entre São Paulo e Novo Horizonte?', resposta: 'Cerca de 410 km pela Bandeirantes, Washington Luís, SP-331 e SP-304, com sete praças de pedágio, segundo o guia EmSampa. Pela SP-333, via Itápolis, são cerca de 419 km.' },
      { pergunta: 'Qual o endereço do Jorjão?', resposta: 'Avenida Domingos Baraldo, na Vila Patti, em Novo Horizonte (SP). A página de estrutura do clube traz o número 2879.' },
      { pergunta: 'Qual o aeroporto mais próximo de Novo Horizonte?', resposta: 'O de São José do Rio Preto, a 93 km do Jorjão, segundo o ge, com oferta limitada de voos diretos.' },
      { pergunta: 'Tem ônibus de São Paulo para Novo Horizonte?', resposta: 'Sim. A Piracicabana liga a Rodoviária do Tietê à rodoviária de Novo Horizonte. Na consulta de 14 de dezembro, eram três saídas diretas por dia, com a viagem mais rápida em cerca de 7h20.' },
    ],
    conteudo: COMO_CHEGAR_JORJAO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/como-chegar-novo-horizonte-jorjao.webp',
    capa_mobile: '/img/materias/como-chegar-novo-horizonte-jorjao-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-14T17:33:00-03:00',
    fonte_nome: 'FURIA Novorizontino, ge, EmSampa, Como Chegar e Omio',
    fonte_url: 'https://www.gremionovorizontino.com.br/estrutura/',
  },
  {
    id: 'estatica-onde-ficar-novo-horizonte',
    titulo: 'Onde se hospedar para ver o Tigre no Jorjão: as poucas vagas em Novo Horizonte e as opções em Catanduva e Rio Preto',
    slug: 'onde-se-hospedar-novo-horizonte-jogo-jorjao-catanduva-rio-preto',
    categoria: 'Serviço',
    resumo_ia: 'Novo Horizonte tem só quatro opções de hospedagem no cadastro da cidade, e a maior recebe a concentração do clube. Veja por que os visitantes ficam em Catanduva ou Rio Preto e o que considerar na volta depois do jogo.',
    titulo_seo: 'Onde ficar em Novo Horizonte para ver o Tigre',
    descricao_seo: 'Hotéis e pousadas em Novo Horizonte são poucos. Veja as opções na cidade, em Catanduva (52 km) e em Rio Preto para ver o FURIA Novorizontino no Jorjão.',
    palavras_chave: ['hotel Novo Horizonte SP', 'onde ficar em Novo Horizonte', 'pousada Novo Horizonte SP', 'hotel Catanduva perto de Novo Horizonte', 'hospedagem jogo Novorizontino', 'Jorjão hotel perto'],
    faq: [
      { pergunta: 'Quantos hotéis tem em Novo Horizonte?', resposta: 'Segundo levantamento do ge no cadastro da prefeitura, são quatro opções de hospedagem: dois hotéis e duas pousadas, três delas pequenas.' },
      { pergunta: 'Onde os times visitantes ficam quando jogam em Novo Horizonte?', resposta: 'Em geral em Catanduva, a 52 km, ou em São José do Rio Preto, segundo o ge. O Palmeiras ficou em Catanduva antes da final do Paulistão 2026.' },
      { pergunta: 'Qual a distância de Catanduva até o Jorjão?', resposta: 'São 52 km, cerca de 50 minutos pela SP-321, segundo o ge.' },
    ],
    conteudo: ONDE_FICAR.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/onde-ficar-novo-horizonte-jorjao.webp',
    capa_mobile: '/img/materias/onde-ficar-novo-horizonte-jorjao-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-14T17:34:00-03:00',
    fonte_nome: 'ge, Antenados no Futebol, Accor e Uber',
    fonte_url: 'https://www.antenadosnofutebol.com.br/campeonatos-nacionais/8b2a534c-c227-42db-a9f9-fcdbb6a125c2-aeroporto-a-93-km-e-poucas-opcoes-de-hospedagem-devem-desafiar-rivais-do-novorizontino-na-serie-a-de-2027',
  },
  {
    id: 'estatica-perotti-acerto',
    titulo: 'Perotti, ex-Sport, acerta com o FURIA Novorizontino, segundo jornalista',
    slug: 'perotti-acerta-furia-novorizontino-atacante-sport',
    categoria: 'Mercado',
    resumo_ia: 'Segundo o jornalista Lucas Rossaffa, o centroavante de 29 anos, livre após deixar o Sport, acertou com o Tigre. Foram 50 jogos e 18 gols pelo clube pernambucano em 2026. Ainda não é oficial.',
    titulo_seo: 'Perotti acerta com o Novorizontino, diz jornalista',
    descricao_seo: 'O atacante Perotti, de 29 anos, ex-Sport e Chapecoense, acertou com o FURIA Novorizontino, segundo o jornalista Lucas Rossaffa. Veja os números.',
    palavras_chave: ['Perotti Novorizontino', 'Pedro Perotti', 'Novorizontino atacante 2027', 'reforços FURIA Novorizontino', 'Perotti Sport'],
    faq: [
      { pergunta: 'Perotti vai jogar no Novorizontino?', resposta: 'Segundo o jornalista Lucas Rossaffa, o atacante acertou com o FURIA Novorizontino, mas o clube ainda não oficializou a contratação.' },
      { pergunta: 'Quantos gols Perotti fez pelo Sport?', resposta: 'Foram 18 gols em 50 partidas, 15 deles na Série B, segundo os números divulgados na repercussão da notícia.' },
    ],
    conteudo: PEROTTI_ACERTO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/perotti-acerta-furia-novorizontino-atacante-sport.webp',
    capa_mobile: '/img/materias/perotti-acerta-furia-novorizontino-atacante-sport-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-14T17:35:00-03:00',
    fonte_nome: 'Lucas Rossaffa (via MeuSport)',
    fonte_url: 'https://meusport.com/noticias-do-sport-recife/perotti-acerta-clube-serie-a/',
  },
  {
    id: 'estatica-jefferson-maciel-oficial',
    titulo: 'Oficial: FURIA Novorizontino anuncia o zagueiro Jefferson Maciel, ex-Avaí, até 2028',
    slug: 'jefferson-maciel-oficial-furia-novorizontino-zagueiro',
    categoria: 'Mercado',
    resumo_ia: 'O clube anunciou nesta segunda (14) o zagueiro de 23 anos, 1,92 m, nascido em Santa Luzia (PB), com passagens por Ceará, Botafogo, futebol português e Avaí. Contrato até 2028.',
    titulo_seo: 'Jefferson Maciel é oficialmente reforço do FURIA Novorizontino',
    descricao_seo: 'O FURIA Novorizontino anunciou o zagueiro Jefferson Maciel, de 23 anos, ex-Avaí, com contrato até 2028. Veja a ficha e a trajetória do reforço.',
    palavras_chave: ['Jefferson Maciel Novorizontino oficial', 'reforço Novorizontino 2027', 'FURIA Novorizontino anuncia zagueiro', 'Jefferson Maciel Bento', 'Novorizontino contratação Avaí'],
    faq: [
      { pergunta: 'O Novorizontino contratou Jefferson Maciel?', resposta: 'Sim. O FURIA Novorizontino anunciou a contratação do zagueiro em 14 de dezembro de 2026, com contrato até 2028.' },
      { pergunta: 'Quem é Jefferson Maciel?', resposta: 'Zagueiro de 23 anos e 1,92 m, nascido em Santa Luzia (PB), formado no Ceará, com passagens por Botafogo, Portimonense, FK Kapaz e Avaí.' },
    ],
    conteudo: JEFFERSON_MACIEL_OFICIAL.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/jefferson-maciel-oficial-furia-novorizontino-zagueiro.webp',
    capa_mobile: '/img/materias/jefferson-maciel-oficial-furia-novorizontino-zagueiro-mobile.webp',
    credito_capa: 'Foto: Reprodução/Instagram @furianovorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-14T17:24:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram oficial)',
    fonte_url: 'https://www.instagram.com/furianovorizontino/',
  },
  {
    id: 'estatica-jefferson-maciel-acordo',
    titulo: 'Zagueiro Jefferson Maciel deixa o Avaí e tem acordo verbal com o FURIA Novorizontino',
    slug: 'jefferson-maciel-novorizontino-zagueiro-avai-acordo',
    categoria: 'Mercado',
    resumo_ia: 'Segundo a Agência Futebol Interior, o Tigre tem acordo verbal com o zagueiro de 23 anos, ex-Ceará, Botafogo e Portimonense, com vínculo previsto até o fim de 2028. O clube ainda não oficializou.',
    titulo_seo: 'Jefferson Maciel: zagueiro do Avaí tem acordo com o Novorizontino',
    descricao_seo: 'O FURIA Novorizontino tem acordo verbal com o zagueiro Jefferson Maciel, de saída do Avaí, segundo o Futebol Interior. Vínculo previsto até 2028.',
    palavras_chave: ['Jefferson Maciel Novorizontino', 'Novorizontino zagueiro Avaí', 'reforços Novorizontino 2027', 'mercado FURIA Novorizontino', 'Jefferson Maciel Avaí'],
    faq: [
      { pergunta: 'O Novorizontino contratou Jefferson Maciel?', resposta: 'Ainda não oficialmente. Segundo a Agência Futebol Interior, há um acordo verbal com o zagueiro para 2027, mas o clube não anunciou a contratação.' },
      { pergunta: 'Até quando seria o contrato de Jefferson Maciel com o Novorizontino?', resposta: 'A previsão, segundo o Futebol Interior, é de um vínculo até o fim de 2028.' },
    ],
    conteudo: JEFFERSON_MACIEL_ACORDO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/jefferson-maciel-novorizontino-zagueiro-avai-acordo.webp',
    capa_mobile: '/img/materias/jefferson-maciel-novorizontino-zagueiro-avai-acordo-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-14T17:15:00-03:00',
    fonte_nome: 'Agência Futebol Interior',
    fonte_url: 'https://www.futebolinterior.com.br/novorizontino-encaminha-zagueiro-avai/',
  },
  {
    id: 'estatica-numeros-titulo-serie-b-2026',
    titulo: 'Os números do título: 73 pontos, melhor ataque e um técnico recordista na Série B do Novorizontino',
    slug: 'os-numeros-do-titulo-novorizontino-serie-b-2026',
    categoria: 'Brasileirão',
    resumo_ia: 'Setenta e três pontos, 67 gols, saldo de 35 e 14 jogos sem sofrer gol. Os números da campanha do título do Novorizontino na Série B 2026, os nomes da taça e o recorde de Enderson Moreira.',
    titulo_seo: 'Os números do título do Novorizontino na Série B 2026',
    descricao_seo: '73 pontos, 67 gols, saldo de 35 e 14 jogos sem sofrer gol: os números da campanha do Novorizontino campeão da Série B 2026.',
    palavras_chave: ['números Novorizontino Série B 2026', 'Novorizontino campeão Série B', 'Rômulo Novorizontino gols', 'Enderson Moreira tetracampeão Série B', 'melhor ataque Série B 2026'],
    faq: [
      { pergunta: 'Quantos pontos o Novorizontino fez na Série B 2026?', resposta: '73 pontos em 38 jogos, com 21 vitórias, 10 empates e 7 derrotas, dois a mais que o vice, Juventude.' },
      { pergunta: 'Quem foi o destaque do Novorizontino na Série B 2026?', resposta: 'Rômulo, com 12 gols e 10 assistências, eleito para a seleção do campeonato. Juninho marcou o gol do título contra o Criciúma.' },
    ],
    conteudo: NUMEROS_TITULO_2026.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/os-numeros-do-titulo-novorizontino-serie-b-2026.webp',
    capa_mobile: '/img/materias/os-numeros-do-titulo-novorizontino-serie-b-2026-mobile.webp',
    credito_capa: 'Foto da taça: CBF/Divulgação · Arte: Portal O Novorizontino',
    criado_em: '2026-12-25T08:00:00-03:00',
    fonte_nome: 'CBF, Flashscore, Sofascore e Correio',
    fonte_url: 'https://www.flashscore.com.br/noticias/futebol-brasileirao-serie-b-novorizontino-supera-criciuma-fora-de-casa-e-conquista-titulo-da-serie-b/dEAU4I15/',
  },
  {
    id: 'estatica-retrospectiva-2026-mes-a-mes',
    titulo: 'Retrospectiva 2026: do vice paulista ao título da Série B, o ano em que o Tigre chegou à elite',
    slug: 'retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes',
    categoria: 'Clube',
    resumo_ia: 'Final de Paulistão depois de 36 anos, título da Série B, acesso inédito à Série A e o novo nome FURIA Novorizontino. Relembre, mês a mês, o ano mais importante da história do Tigre.',
    titulo_seo: 'Retrospectiva 2026 do Novorizontino: o ano do acesso',
    descricao_seo: 'Vice paulista, título da Série B e acesso inédito à Série A: relembre mês a mês o 2026 histórico do FURIA Novorizontino.',
    palavras_chave: ['retrospectiva Novorizontino 2026', 'Novorizontino acesso Série A', 'Novorizontino campeão Série B', 'Novorizontino vice paulista 2026', 'FURIA Novorizontino'],
    faq: [
      { pergunta: 'Quando o Novorizontino garantiu o acesso à Série A?', resposta: 'Em 7 de novembro de 2026, ao vencer o Fortaleza por 2 a 1, de virada, no Jorjão, pela 37ª rodada da Série B.' },
      { pergunta: 'Como foi o Novorizontino no Paulistão 2026?', resposta: 'Terminou a primeira fase com a melhor campanha, eliminou Santos e Corinthians e foi vice-campeão, perdendo a final para o Palmeiras por 3 a 1 no placar agregado.' },
    ],
    conteudo: RETRO_2026_MES_A_MES.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes.webp',
    capa_mobile: '/img/materias/retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes-mobile.webp',
    credito_capa: 'Foto da taça: CBF/Divulgação · Arte: Portal O Novorizontino',
    criado_em: '2026-12-23T08:00:00-03:00',
    fonte_nome: 'CBF, Band, Gazeta Esportiva e ESPN',
    fonte_url: 'https://www.cbf.com.br/futebol-brasileiro/noticias/campeonato-brasileiro-serie-b/a/novorizontino-e-campeao-da-serie-b',
  },
  {
    id: 'estatica-guia-reapresentacao-2027',
    titulo: 'Guia da reapresentação: quem volta, quem pode chegar e o que observar no primeiro dia do FURIA Novorizontino',
    slug: 'guia-reapresentacao-furia-novorizontino-16-dezembro-quem-volta-quem-chega',
    categoria: 'Clube',
    resumo_ia: 'O elenco se reapresenta nesta quarta (16), a 25 dias da estreia no Paulistão contra o Corinthians. Veja quem tem contrato para 2027, os reforços encaminhados, os contratos que terminam em dezembro e o que observar no primeiro dia.',
    titulo_seo: 'Reapresentação do Novorizontino em 16/12: guia completo',
    descricao_seo: 'O FURIA Novorizontino se reapresenta na quarta (16) para a pré-temporada da Série A. Quem tem contrato, quem pode chegar, contratos no fim e o calendário até a estreia.',
    palavras_chave: ['reapresentação Novorizontino', 'pré-temporada Novorizontino 2027', 'FURIA Novorizontino elenco 2027', 'reforços Novorizontino', 'Novorizontino 16 de dezembro', 'estreia Paulistão 2027 Novorizontino'],
    faq: [
      { pergunta: 'Quando o elenco do Novorizontino se reapresenta?', resposta: 'Na quarta-feira, 16 de dezembro de 2026, para o início da pré-temporada de 2027. Até a publicação deste guia, o clube não tinha divulgado horário nem programação.' },
      { pergunta: 'Quantos dias de pré-temporada o Tigre terá até a estreia?', resposta: 'São 25 dias entre a reapresentação, em 16 de dezembro, e a estreia contra o Corinthians, fora de casa, em 10 de janeiro, pela primeira rodada do Paulistão.' },
      { pergunta: 'Quem já tem contrato com o Novorizontino para 2027?', resposta: 'Pelos contratos informados até aqui: Jordi, César, Madson, Sander, Patrick, Eduardo Brock, Luís Oyama, Juninho, Diego Galo e Tavinho, além do técnico Enderson Moreira.' },
    ],
    conteudo: GUIA_REAPRESENTACAO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/guia-reapresentacao-furia-novorizontino-16-dezembro-quem-volta-quem-chega.webp',
    capa_mobile: '/img/materias/guia-reapresentacao-furia-novorizontino-16-dezembro-quem-volta-quem-chega-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-15T08:00:00-03:00',
    fonte_nome: 'NSC Total, ge, Lance! e O Liberal',
    fonte_url: 'https://www.nsctotal.com.br/esportes/novorizontino-anuncia-primeiro-reforco-para-a-disputa-da-serie-a-de-2027',
  },
  {
    id: 'estatica-moises-sondagem',
    titulo: 'Moisés, do Santos, na mira: Novorizontino é um dos quatro clubes da Série A que consultaram o atacante',
    slug: 'moises-santos-novorizontino-sondagem-vitoria-fortaleza-juventude',
    categoria: 'Mercado',
    resumo_ia: 'O FURIA Novorizontino procurou o Santos para saber a situação do atacante Moisés, de 30 anos, segundo o ge. Vitória, Fortaleza e Juventude também consultaram. Por enquanto é sondagem, sem proposta formal.',
    titulo_seo: 'Moisés, do Santos, é sondado pelo Novorizontino',
    descricao_seo: 'Novorizontino, Vitória, Fortaleza e Juventude consultaram o Santos sobre o atacante Moisés, de 30 anos e contrato até 2028. Veja quem é e o que se sabe.',
    palavras_chave: ['Moisés Novorizontino', 'Moisés Santos', 'reforços Novorizontino 2027', 'mercado Novorizontino', 'FURIA Novorizontino contratações', 'atacante Novorizontino'],
    faq: [
      { pergunta: 'O Novorizontino fez proposta por Moisés?', resposta: 'Não há proposta formal informada. Segundo o ge, o clube consultou o Santos sobre a situação do jogador, assim como Vitória, Fortaleza e Juventude.' },
      { pergunta: 'Até quando vai o contrato de Moisés com o Santos?', resposta: 'Até o fim de 2028. O Santos deve negociar o atacante, que perdeu espaço no segundo semestre de 2026.' },
    ],
    enquete: { pergunta: 'Moisés no Tigre: vem ou não vem?', opcoes: ['Quero ele no Tigre', 'Não quero', 'Depende do salário'] },
    conteudo: MOISES_SONDAGEM.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/moises-santos-novorizontino-sondagem-vitoria-fortaleza-juventude.webp',
    capa_mobile: '/img/materias/moises-santos-novorizontino-sondagem-vitoria-fortaleza-juventude-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-14T00:50:00-03:00',
    fonte_nome: 'ge, via Bolavip, Terra e Arena Rubro-Negra',
    fonte_url: 'https://br.bolavip.com/mercado-da-bola/moises-santos-interesse-quatro-clubes',
  },
  {
    id: 'estatica-ferias-elenco-2027',
    titulo: 'Castelo, parque, até o dono do clube e 15 horas de voo: como o elenco do Tigre curtiu as férias',
    slug: 'ferias-elenco-furia-novorizontino-disney-orlando-juninho-reapresentacao',
    categoria: 'Clube',
    resumo_ia: 'Jordi e Patrick no Magic Kingdom, Renato Palm num roteiro pelos parques de Orlando, Carlinhos em Paris, o dono do clube, Roberto Biasi, com o grupo e Juninho voltando de Indonésia, Tailândia e Malásia. O que os jogadores publicaram na folga antes da reapresentação de quarta (16).',
    titulo_seo: 'Férias do elenco do Novorizontino: Disney, Orlando e Juninho',
    descricao_seo: 'Jordi, Patrick e Renato Palm em Orlando, Juninho de volta da Indonésia, Tailândia e Malásia: como o elenco do FURIA Novorizontino curtiu as férias antes da reapresentação de 16 de dezembro.',
    palavras_chave: ['férias Novorizontino', 'jogadores Novorizontino Disney', 'Jordi Novorizontino', 'Patrick Novorizontino', 'Juninho Novorizontino', 'Renato Palm', 'Carlinhos', 'Roberto Biasi', 'reapresentação Novorizontino 2027', 'FURIA Novorizontino pré-temporada'],
    faq: [
      { pergunta: 'Quando o elenco do Novorizontino se reapresenta?', resposta: 'A reapresentação está marcada para quarta-feira, 16 de dezembro, em Novo Horizonte, para o início da pré-temporada de 2027.' },
      { pergunta: 'Quando é a estreia do FURIA Novorizontino em 2027?', resposta: 'Contra o Corinthians, fora de casa, em 10 de janeiro, pela primeira rodada do Paulistão.' },
    ],
    conteudo: FERIAS_ELENCO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/ferias-elenco-furia-novorizontino-disney-orlando-juninho-reapresentacao.webp',
    capa_mobile: '/img/materias/ferias-elenco-furia-novorizontino-disney-orlando-juninho-reapresentacao-mobile.webp',
    credito_capa: 'Fotos: Reprodução/Instagram · Arte: Portal O Novorizontino',
    criado_em: '2026-12-14T08:00:00-03:00',
    fonte_nome: 'Instagram dos jogadores e NSC Total',
    fonte_url: 'https://www.nsctotal.com.br/esportes/novorizontino-anuncia-primeiro-reforco-para-a-disputa-da-serie-a-de-2027',
  },
  {
    id: 'estatica-raio-x-mercado-2027',
    titulo: 'Raio-X do mercado: quem fica, quem chega, quem negocia e quem sai do FURIA Novorizontino para a Série A',
    slug: 'raio-x-mercado-furia-novorizontino-2027-reforcos-especulacoes-saidas',
    categoria: 'Mercado',
    resumo_ia: 'Hereda, Marcelo Hermes e Yago Felipe encaminhados, Vinícius e David Braga em negociação, Rômulo em aberto, Carlos Eduardo só na especulação e dez saídas confirmadas. O Portal separa o que é fato do que é boato antes da reapresentação de quarta (16).',
    titulo_seo: 'Mercado do Novorizontino 2027: reforços, especulações e saídas',
    descricao_seo: 'Tudo sobre o mercado do FURIA Novorizontino para a Série A 2027: Hereda, Marcelo Hermes, Yago Felipe, Vinícius, David Braga, Rômulo, renovações e as dez saídas.',
    palavras_chave: ['mercado Novorizontino 2027', 'reforços Novorizontino Série A', 'FURIA Novorizontino contratações', 'Hereda Novorizontino', 'Marcelo Hermes Novorizontino', 'David Braga Novorizontino', 'Vinícius Novorizontino', 'saídas Novorizontino 2027'],
    faq: [
      { pergunta: 'Quem já está encaminhado no Novorizontino para 2027?', resposta: 'Segundo a imprensa, o lateral-direito Hereda (CRB), o lateral-esquerdo Marcelo Hermes (Criciúma) e o meia Yago Felipe (ex-Chapecoense) estão encaminhados. Nenhum foi anunciado oficialmente.' },
      { pergunta: 'Com quem o Novorizontino negocia?', resposta: 'O presidente da SAF confirmou interesse e um primeiro contato com o atacante Vinícius, do Náutico. O Liberal informou negociação em andamento por David Braga, do Remo.' },
      { pergunta: 'Quando o elenco se reapresenta?', resposta: 'A reapresentação está marcada para 16 de dezembro. A estreia no Paulistão será contra o Corinthians, em 10 de janeiro.' },
    ],
    enquete: { pergunta: 'Qual desses nomes você mais quer ver vestindo a camisa do Tigre em 2027?', opcoes: ['Hereda', 'Marcelo Hermes', 'Yago Felipe', 'Vinícius', 'David Braga'] },
    conteudo: RAIO_X_MERCADO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/raio-x-mercado-2027.webp',
    capa_mobile: '/img/materias/raio-x-mercado-2027-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-13T21:25:00-03:00',
    fonte_nome: 'Lance!, ge, O Liberal, Rádio TMC e Futebol Interior',
    fonte_url: 'https://www.futebolinterior.com.br/furia-novorizontino-reformulacao-acesso/',
  },
  {
    id: 'estatica-furia-campea-major-singapura',
    titulo: 'A pantera do Tigre é campeã do mundo: quem são os heróis da FURIA no Major de Singapura',
    slug: 'furia-campea-major-singapura-cs2-jogadores-socios-neymar-novorizontino',
    categoria: 'FURIA',
    resumo_ia: 'A FURIA venceu a NAVI por 3 a 1 e conquistou o Major de Singapura, o mundial de CS2. Conheça os campeões, de FalleN, que adiou a aposentadoria, a molodoy, o MVP, os sócios da organização, a torcida de Neymar e o que o título significa para o FURIA Novorizontino.',
    titulo_seo: 'FURIA campeã do Major de Singapura: jogadores, sócios e Neymar',
    descricao_seo: 'FURIA vence a NAVI por 3 a 1 e é campeã do PGL Major Singapore 2026. A história de FalleN, KSCERATO, yuurih, YEKINDAR e molodoy, dos sócios Akkari, Cris Guedes e Jaime Pádua, de Neymar e a ligação com o FURIA Novorizontino.',
    palavras_chave: ['FURIA campeã Major', 'Major de Singapura 2026', 'FURIA NAVI final', 'FalleN terceiro Major', 'molodoy MVP', 'Cris Guedes Neymar FURIA', 'André Akkari FURIA', 'FURIA Novorizontino'],
    conteudo: FURIA_MAJOR.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/furia-campea-major-singapura-cs2-jogadores-socios-neymar-novorizontino.webp',
    capa_mobile: '/img/materias/furia-campea-major-singapura-cs2-jogadores-socios-neymar-novorizontino-mobile.webp',
    credito_capa: 'Foto: Divulgação/PGL · Arte: Portal O Novorizontino',
    criado_em: '2026-12-13T19:05:00-03:00',
    fonte_nome: 'HLTV',
    fonte_url: 'https://www.hltv.org/news/46243/furia-crowned-pgl-major-singapore-champions-with-3-1-victory-over-navi',
  },
  {
    id: 'estatica-dois-escudos-repercussao',
    titulo: 'Dois escudos no peito dividem a torcida, e um torcedor propõe a solução: um de cada vez',
    slug: 'dois-escudos-camisa-furia-novorizontino-2027-torcida-repercussao',
    categoria: 'Torcida',
    resumo_ia: 'A pantera da FURIA ao lado do escudo do Tigre virou o assunto da camisa 2027. Parte da torcida achou carregado, parte aprovou. O clube diz que a posição foi definida com torcedores, e um designer torcedor propõe um terceiro uniforme com escudo holográfico.',
    titulo_seo: 'Dois escudos na camisa do Novorizontino dividem a torcida',
    descricao_seo: 'Pantera da FURIA ao lado do escudo do Grêmio Novorizontino: veja o que a torcida achou da camisa 2027, o que diz o clube e o conceito de terceiro uniforme com escudo holográfico.',
    palavras_chave: ['dois escudos camisa Novorizontino', 'escudo FURIA Novorizontino', 'camisa Novorizontino 2027 torcida', 'terceiro uniforme Novorizontino', 'pantera FURIA camisa'],
    conteudo: DOIS_ESCUDOS.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/dois-escudos-repercussao.webp',
    capa_mobile: '/img/materias/dois-escudos-repercussao-mobile.webp',
    credito_capa: 'Divulgação/FURIA Novorizontino',
    criado_em: '2026-12-12T12:40:00-03:00',
    fonte_nome: 'Grêmio Novorizontino (release oficial)',
    fonte_url: 'https://www.gremionovorizontino.com.br/2026/12/11/furia-novorizontino-apresenta-camisa-que-une-tradicao-identidade-e-inovacao-para-a-estreia-no-paulistao-2027/',
  },
  {
    id: 'estatica-jorjao-naming-rights',
    titulo: 'Jorjão à venda? Os pontos que ligam o Tigre a um possível naming rights do estádio',
    slug: 'jorjao-naming-rights-furia-novorizontino-mondelez-analise',
    categoria: 'Análise',
    resumo_ia: 'Não há negociação conhecida, mas os fatos se cruzam: a Mondelēz deixa o MorumBIS em dezembro e estreia no peito do Tigre, a FURIA assume o comercial e o estádio é do próprio clube. Veja o que pesa a favor e contra.',
    titulo_seo: 'Jorjão pode ter naming rights? Análise',
    descricao_seo: 'Mondelēz sai do MorumBIS e chega ao peito do FURIA Novorizontino. Com a FURIA no comercial e o estádio próprio, o Jorjão pode ganhar nome comercial? Análise do Portal O Novorizontino.',
    palavras_chave: ['naming rights Jorjão', 'estádio Jorge Ismael de Biasi', 'Jorjão FURIA', 'MorumBIS Mondelez fim do contrato', 'FURIA Novorizontino estádio', 'Novorizontino naming rights'],
    conteudo: JORJAO_NAMING.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/jorjao-naming-rights.webp',
    capa_mobile: '/img/materias/jorjao-naming-rights-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-12T01:40:00-03:00',
    fonte_nome: 'Meio & Mensagem',
    fonte_url: 'https://www.meioemensagem.com.br/marketing/morumbis-como-fica-o-contrato-da-mondelez-com-o-sao-paulo',
  },
  {
    id: 'estatica-trident-master-2027',
    titulo: 'Trident no peito: quem é a gigante que virou patrocinadora master do FURIA Novorizontino',
    slug: 'trident-patrocinadora-master-furia-novorizontino-2027-mondelez',
    categoria: 'Mercado',
    resumo_ia: 'A Trident, da Mondelēz, dona de Lacta, Oreo e Bis, é a patrocinadora master do Tigre em 2027. A multinacional faturou US$ 38,5 bilhões em 2025 e já era parceira da FURIA por meio do Bis, o que explica a rapidez do acordo.',
    titulo_seo: 'Trident é a patrocinadora master do FURIA Novorizontino',
    descricao_seo: 'Trident, da Mondelēz (US$ 38,5 bi de receita em 2025), estampa o peito do FURIA Novorizontino em 2027. Veja como a FURIA trouxe a marca em duas semanas e quem são os outros patrocinadores.',
    palavras_chave: ['Trident Novorizontino', 'patrocinador FURIA Novorizontino', 'Mondelez futebol', 'patrocínio master Novorizontino 2027', 'Canção Novorizontino', 'Logitech Novorizontino'],
    faq: [
      { pergunta: 'Quem é o patrocinador master do FURIA Novorizontino em 2027?', resposta: 'A Trident, marca de goma de mascar da Mondelēz, estampada no centro do peito da camisa.' },
      { pergunta: 'Quanto fatura a dona da Trident?', resposta: 'A Mondelēz International teve receita líquida de US$ 38,5 bilhões em 2025, segundo o relatório anual da empresa.' },
      { pergunta: 'Quais são os patrocinadores da camisa do Novorizontino 2027?', resposta: 'Trident no peito, Canção no alto do peito, Logitech nas costas e Physicus como fornecedora de material esportivo.' },
    ],
    conteudo: TRIDENT_MASTER.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/trident-master-2027.webp',
    capa_mobile: '/img/materias/trident-master-2027-mobile.webp',
    credito_capa: 'Divulgação/FURIA Novorizontino',
    criado_em: '2026-12-12T01:10:00-03:00',
    fonte_nome: 'Mondelēz International (relatório anual 2025)',
    fonte_url: 'https://ir.mondelezinternational.com/',
  },
  {
    id: 'estatica-opiniao-loja-serie-a',
    titulo: 'O Tigre chegou à Série A. A loja, não',
    slug: 'opiniao-novorizontino-loja-camisa-serie-a-venda-online',
    categoria: 'Opinião',
    resumo_ia: 'Comprar a camisa do Novorizontino sempre foi difícil para quem mora fora da cidade. Com a Série A e a FURIA, a estrutura de venda precisa crescer junto com o clube.',
    titulo_seo: 'Opinião: o Novorizontino precisa de uma loja de Série A',
    descricao_seo: 'Coluna: a camisa 2027 do FURIA Novorizontino chegou, mas a venda segue restrita. Por que o clube precisa de uma loja online à altura da Série A.',
    palavras_chave: ['loja Novorizontino', 'comprar camisa Novorizontino', 'camisa FURIA Novorizontino 2027', 'loja oficial FURIA Novorizontino', 'opinião Novorizontino'],
    conteudo: OPINIAO_LOJA.trim(),
    autor_ia: 'Felipe Makarios',
    imagem_capa: '/img/materias/opiniao-loja-serie-a.webp',
    capa_mobile: '/img/materias/opiniao-loja-serie-a-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-11T23:55:00-03:00',
  },
  {
    id: 'estatica-onde-comprar-camisa-2027',
    titulo: 'Onde comprar a camisa 2027 do FURIA Novorizontino? O que se sabe e o que falta responder',
    slug: 'onde-comprar-camisa-furia-novorizontino-2027-loja-online-preco',
    categoria: 'Clube',
    resumo_ia: 'O clube promete as camisas 2027 nas lojas autorizadas ainda em dezembro, mas não divulgou preço, lojas nem venda online. Hoje a Sport Billy, de Novo Horizonte, vende os modelos de 2026 por R$ 289,90 e entrega em todo o país.',
    titulo_seo: 'Onde comprar a camisa do FURIA Novorizontino 2027',
    descricao_seo: 'Venda prometida para dezembro nas lojas autorizadas. Veja onde a camisa do Novorizontino é vendida hoje, preços de 2026 e o que o clube ainda não respondeu.',
    palavras_chave: ['onde comprar camisa Novorizontino', 'camisa FURIA Novorizontino 2027 preço', 'loja oficial Novorizontino', 'Sport Billy Novorizontino', 'camisa Novorizontino online', 'comprar camisa Novorizontino'],
    faq: [
      { pergunta: 'Quando a camisa 2027 do FURIA Novorizontino começa a ser vendida?', resposta: 'Segundo o clube, ainda em dezembro de 2026, nas lojas autorizadas. A data exata não foi divulgada.' },
      { pergunta: 'Quanto custa a camisa do Novorizontino?', resposta: 'O preço da camisa 2027 não foi divulgado. Os modelos de 2026 custavam R$ 289,90 na loja virtual da Sport Billy em 11/12/2026.' },
      { pergunta: 'Dá para comprar a camisa do Novorizontino pela internet?', resposta: 'A Sport Billy, loja de Novo Horizonte, vende pela internet e entrega em todo o país. O clube ainda não disse onde a camisa 2027 será vendida online.' },
    ],
    conteudo: ONDE_COMPRAR.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/onde-comprar-camisa-2027.webp',
    capa_mobile: '/img/materias/onde-comprar-camisa-2027-mobile.webp',
    credito_capa: 'Divulgação/FURIA Novorizontino',
    criado_em: '2026-12-11T23:40:00-03:00',
    fonte_nome: 'Grêmio Novorizontino e Sport Billy',
    fonte_url: 'https://www.sportbilly.com.br/',
  },
  {
    id: 'estatica-camisas-2027-release-oficial',
    titulo: 'Jacquard, escudos 3D e patch de campeão: o clube detalha as camisas do Tigre para 2027',
    slug: 'furia-novorizontino-camisas-2027-detalhes-oficiais-jacquard-estreia-corinthians',
    categoria: 'Clube',
    resumo_ia: 'O release oficial confirma uniforme 1 amarelo com listras pretas de larguras diferentes e uniforme 2 branco com pincelada no peito. As camisas têm jacquard, escudos 3D e patch de campeão da Série B, e estreiam em 10 de janeiro contra o Corinthians.',
    titulo_seo: 'Camisas 2027 do FURIA Novorizontino: detalhes oficiais',
    descricao_seo: 'Jacquard personalizado, escudos 3D, patch de campeão da Série B e referências ao Jorjão: o que o clube revelou sobre os uniformes 2027, que estreiam contra o Corinthians.',
    palavras_chave: ['camisa FURIA Novorizontino 2027', 'uniforme 2 Novorizontino branco', 'camisa Novorizontino jacquard', 'Physicus Novorizontino 2027', 'Novorizontino x Corinthians Paulistão 2027', 'onde comprar camisa Novorizontino'],
    faq: [
      { pergunta: 'Quando o FURIA Novorizontino estreia as camisas de 2027?', resposta: 'Em 10 de janeiro de 2027, contra o Corinthians, na Neo Química Arena, pela primeira rodada do Paulistão.' },
      { pergunta: 'Quando a camisa nova chega às lojas?', resposta: 'Segundo o clube, ainda em dezembro de 2026, nas lojas autorizadas. O preço não foi divulgado.' },
      { pergunta: 'Qual é a cor do uniforme 2?', resposta: 'Branco, com detalhes amarelos nas mangas e uma faixa em pincelada amarela e preta no peito.' },
    ],
    conteudo: RELEASE_CAMISAS.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/camisas-2027-release-oficial.webp',
    capa_mobile: '/img/materias/camisas-2027-release-oficial-mobile.webp',
    credito_capa: 'Divulgação/FURIA Novorizontino',
    criado_em: '2026-12-11T23:00:00-03:00',
    fonte_nome: 'Grêmio Novorizontino (site oficial)',
    fonte_url: 'https://www.gremionovorizontino.com.br/2026/12/11/furia-novorizontino-apresenta-camisa-que-une-tradicao-identidade-e-inovacao-para-a-estreia-no-paulistao-2027/',
  },
  {
    id: 'estatica-uniforme-completo-2027',
    titulo: 'Camisa, calção e detalhes: veja o uniforme completo do FURIA Novorizontino para 2027',
    slug: 'uniforme-completo-furia-novorizontino-2027-calcao-detalhes',
    categoria: 'Clube',
    resumo_ia: 'As imagens oficiais mostram os dois uniformes completos: listrado com calção escuro e branco com calção de faixa vertical. Canção, Physicus, Trident e Logitech aparecem nos dois modelos.',
    titulo_seo: 'Uniforme completo do FURIA Novorizontino 2027',
    descricao_seo: 'Veja frente, costas e calção dos uniformes 1 e 2 do FURIA Novorizontino para 2027: listras, pantera ao lado do escudo, Physicus, Trident e Logitech.',
    palavras_chave: ['uniforme FURIA Novorizontino 2027', 'calção Novorizontino 2027', 'camisa 2 Novorizontino', 'camisa Novorizontino branca', 'nova camisa Novorizontino', 'Physicus Novorizontino'],
    conteudo: UNIFORME_COMPLETO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/uniforme-completo-2027.webp',
    capa_mobile: '/img/materias/uniforme-completo-2027-mobile.webp',
    credito_capa: 'Divulgação/FURIA Novorizontino',
    criado_em: '2026-12-11T22:55:00-03:00',
    fonte_nome: 'FURIA Novorizontino (divulgação)',
    fonte_url: 'https://www.instagram.com/furianovorizontino/',
  },
  {
    id: 'estatica-cinco-estagios-espera-manto',
    titulo: 'Os cinco estágios da espera: como a torcida do Tigre sobreviveu às quatro horas até a camisa nova',
    slug: 'torcida-novorizontino-espera-camisa-2027-memes-cinco-estagios',
    categoria: 'Torcida',
    resumo_ia: 'Da euforia do "Habemus manto" à revelação perto das 22h: a crônica da noite em que a torcida do FURIA Novorizontino virou detetive, criou teorias, memes e sofreu junto até ver as camisas de 2027.',
    titulo_seo: 'A espera pela camisa do Novorizontino virou meme',
    descricao_seo: 'Quatro horas de F5, teorias e memes: a crônica da noite em que a torcida do FURIA Novorizontino esperou as camisas de 2027, da euforia à revelação.',
    palavras_chave: ['torcida Novorizontino', 'camisa FURIA Novorizontino 2027', 'memes Novorizontino', 'Habemus manto', 'nova camisa Novorizontino', 'FURIA Novorizontino torcida'],
    conteudo: CINCO_ESTAGIOS.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/cinco-estagios-espera.webp',
    capa_mobile: '/img/materias/cinco-estagios-espera-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-11T22:50:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram)',
    fonte_url: 'https://www.instagram.com/furianovorizontino/',
  },
  {
    id: 'estatica-camisas-2027-reveladas',
    titulo: 'Duas feras, um manto: FURIA Novorizontino apresenta as camisas de 2027, com Physicus e patrocínio da Trident',
    slug: 'furia-novorizontino-apresenta-camisas-2027-physicus-trident',
    categoria: 'Clube',
    resumo_ia: 'O clube revelou as camisas de 2027 em vídeo no Instagram: listrada em amarelo e preto e branca, com a pantera da FURIA ao lado do escudo. A Physicus segue como fornecedora, e a Trident é a nova patrocinadora.',
    titulo_seo: 'Camisas do FURIA Novorizontino 2027: veja os detalhes',
    descricao_seo: 'FURIA Novorizontino apresenta as camisas de 2027: Physicus segue como fornecedora, Trident estampa o peito e a pantera da FURIA chega ao lado do escudo.',
    palavras_chave: ['camisa FURIA Novorizontino 2027', 'nova camisa Novorizontino', 'camisa Novorizontino Physicus', 'Novorizontino Trident', 'camisa Novorizontino Série A', 'uniforme FURIA Novorizontino'],
    faq: [
      { pergunta: 'Quem fabrica a camisa do FURIA Novorizontino em 2027?', resposta: 'A Physicus, de Auriflama (SP), que fornece o material esportivo do clube desde 2021.' },
      { pergunta: 'Quais são os patrocinadores da nova camisa?', resposta: 'A Trident estampa o centro da camisa, a marca Canção aparece na parte de cima do peito e a Logitech fica nas costas.' },
    ],
    conteudo: CAMISAS_2027.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/camisas-2027-reveladas.webp',
    capa_mobile: '/img/materias/camisas-2027-reveladas-mobile.webp',
    credito_capa: 'Reprodução/Instagram FURIA Novorizontino',
    criado_em: '2026-12-11T22:20:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram)',
    fonte_url: 'https://www.instagram.com/furianovorizontino/',
  },
  {
    id: 'estatica-base-sub14-mgf-cup-final',
    titulo: 'Base do Tigre: sub-14 do Novorizontino elimina o Botafogo e decide a MGF Cup contra o Maringá FC',
    slug: 'base-novorizontino-sub-14-final-mgf-cup-2026-maringa',
    categoria: 'Base',
    resumo_ia: 'O sub-14 do FURIA Novorizontino está na final da MGF Cup 2026, uma das maiores vitrines da base no país, e enfrenta o Maringá FC neste sábado (12), em Maringá.',
    titulo_seo: 'Sub-14 do Novorizontino na final da MGF Cup 2026',
    descricao_seo: 'O sub-14 do FURIA Novorizontino decide a MGF Cup 2026 contra o Maringá FC, em Maringá. Veja a campanha e o que é o torneio, vitrine da base no Brasil.',
    palavras_chave: ['Novorizontino sub-14', 'MGF Cup 2026', 'base Novorizontino', 'Maringá Cup', 'categorias de base FURIA Novorizontino', 'Novorizontino Maringá FC sub-14'],
    conteudo: BASE_SUB14_MGF_CUP.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/base-sub14-mgf-cup.webp',
    capa_mobile: '/img/materias/base-sub14-mgf-cup-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-11T22:15:00-03:00',
    fonte_nome: 'Maringá Post (MGF Cup 2026)',
    fonte_url: 'https://maringapost.com.br/2026/09/20/maringa-no-epicentro-do-futebol-de-base-da-america-latina/',
  },
  {
    id: 'estatica-cade-o-manto-paulistao-2027',
    titulo: 'Cadê o manto? Camisa do Paulistão não aparece às 18h e torcida do Tigre transforma a espera em meme',
    slug: 'furia-novorizontino-camisa-paulistao-2027-atraso-torcida-espera',
    categoria: 'Clube',
    resumo_ia: 'O FURIA Novorizontino havia marcado para as 18h desta sexta a apresentação da camisa do Paulistão 2027. Até as 21h30, nada. A torcida reagiu com humor e ansiedade.',
    titulo_seo: 'Camisa do FURIA Novorizontino atrasa e torcida reage',
    descricao_seo: 'Anunciada para as 18h, a camisa do Paulistão 2027 do FURIA Novorizontino não apareceu. Veja a reação da torcida e o que já se sabe sobre o novo manto.',
    palavras_chave: ['camisa FURIA Novorizontino 2027', 'camisa Novorizontino atraso', 'nova camisa Novorizontino', 'Habemus manto', 'camisa Paulistão 2027 Novorizontino', 'torcida Novorizontino'],
    conteudo: CADE_O_MANTO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/cade-o-manto.webp',
    capa_mobile: '/img/materias/cade-o-manto-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-11T21:45:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Instagram e site oficial)',
    fonte_url: 'https://www.gremionovorizontino.com.br/noticias/',
  },
  {
    id: 'estatica-habemus-manto-paulistao-2027',
    titulo: 'Habemus manto: FURIA Novorizontino apresenta hoje, às 18h, a camisa do Paulistão 2027',
    slug: 'furia-novorizontino-camisa-paulistao-2027-lancamento-hoje',
    categoria: 'Clube',
    resumo_ia: 'O clube anunciou o lançamento da camisa do Paulistão para esta sexta, às 18h. Akkari repostou com "Habemus Paulistão Jersey!" e prometeu mais novidades para o Brasileirão. A fornecedora ainda é segredo.',
    titulo_seo: 'Camisa do FURIA Novorizontino 2027 sai hoje às 18h',
    descricao_seo: 'FURIA Novorizontino lança hoje, às 18h, a camisa do Paulistão 2027. Akkari promete mais novidades para o Brasileirão. Veja o que se sabe sobre a fornecedora.',
    palavras_chave: ['camisa FURIA Novorizontino 2027', 'nova camisa Novorizontino', 'camisa Paulistão 2027 Novorizontino', 'FURIA Novorizontino adidas', 'Habemus manto', 'lançamento camisa Novorizontino'],
    conteudo: HABEMUS_MANTO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/habemus-manto.webp',
    capa_mobile: '/img/materias/habemus-manto-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-11T16:37:00-03:00',
    fonte_nome: 'Máquina do Esporte (FURIA e adidas)',
    fonte_url: 'https://maquinadoesporte.com.br/?p=193229',
  },
  {
    id: 'estatica-mercado-vinicius-carlos-eduardo',
    titulo: 'Mercado do Tigre: presidente confirma interesse em Vinícius, e Carlos Eduardo entra no radar',
    slug: 'mercado-novorizontino-vinicius-nautico-carlos-eduardo-mirassol',
    categoria: 'Mercado',
    resumo_ia: 'Genilson Rocha Santos confirmou o interesse e um primeiro contato com o atacante Vinícius, do Náutico. Carlos Eduardo, dispensado pelo Mirassol, é citado nas redes, sem confirmação. Veja o status de cada nome.',
    titulo_seo: 'Novorizontino: Vinícius, Carlos Eduardo e o mercado 2027',
    descricao_seo: 'Presidente do FURIA Novorizontino confirma interesse em Vinícius, do Náutico. Carlos Eduardo, ex-Mirassol, é especulado. Veja quem chega ao Tigre para 2027.',
    palavras_chave: ['Novorizontino contratações 2027', 'Vinícius Novorizontino', 'Carlos Eduardo Novorizontino', 'FURIA Novorizontino reforços', 'mercado da bola Novorizontino', 'quem chega no Novorizontino'],
    faq: [
      { pergunta: 'O Novorizontino vai contratar Vinícius, do Náutico?', resposta: 'O presidente da SAF, Genilson Rocha Santos, confirmou o interesse e um primeiro contato, mas disse que nada está fechado.' },
      { pergunta: 'Carlos Eduardo vai jogar no Novorizontino?', resposta: 'A informação foi publicada pelo perfil Transferências 24h e não foi confirmada pelo clube nem por outros veículos até a publicação.' },
    ],
    conteudo: MERCADO_1012.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/mercado-vinicius-carlos-eduardo.webp',
    capa_mobile: '/img/materias/mercado-vinicius-carlos-eduardo-mobile.webp',
    credito_capa: 'Foto: Higor Basso/Novorizontino',
    criado_em: '2026-12-10T19:35:00-03:00',
    fonte_nome: 'Lance!',
    fonte_url: 'https://www.lance.com.br/futebol-nacional/furia-novorizontino-confirma-interesse-em-destaque-do-nautico-revelado-pelo-palmeiras.html',
  },
  {
    id: 'estatica-camisa-2027-cocriacao',
    titulo: 'Torcida de Novo Horizonte ajuda a criar a camisa do FURIA Novorizontino para 2027',
    slug: 'camisa-furia-novorizontino-2027-torcedores-cocriacao',
    categoria: 'Clube',
    resumo_ia: 'Torcedores, influenciadores e designers da cidade passaram o fim de semana na sede da FURIA, em São Paulo, dando ideias para o uniforme e a identidade visual do Tigre na primeira Série A. A camisa sai nas próximas semanas.',
    titulo_seo: 'Camisa do FURIA Novorizontino 2027 é criada com a torcida',
    descricao_seo: 'Torcedores, influenciadores e designers de Novo Horizonte ajudaram a criar a camisa do FURIA Novorizontino para a Série A 2027. Veja como foi e o que falta saber.',
    palavras_chave: ['camisa FURIA Novorizontino 2027', 'nova camisa Novorizontino', 'uniforme Novorizontino Série A', 'FURIA Novorizontino camisa', 'André Akkari Novorizontino', 'identidade visual FURIA Novorizontino'],
    conteudo: CAMISA_2027.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/camisa-2027-cocriacao.webp',
    capa_mobile: '/img/materias/camisa-2027-cocriacao-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino',
    criado_em: '2026-12-09T23:00:00-03:00',
    fonte_nome: 'FURIA Novorizontino (Assessoria de Comunicação)',
    fonte_url: 'https://www.gremionovorizontino.com.br/2026/12/09/furia-novorizontino-reune-torcedores-influenciadores-e-designers-locais-para-co-criar-suas-camisas-oficiais-para-2027/',
  },
  {
    id: 'estatica-balanco-2025-imagem-salario',
    titulo: 'Raio-X do balanço: receita recorde, prejuízo e a dependência dos sócios no Tigre de 2025',
    slug: 'balanco-novorizontino-2025-direito-de-imagem-prejuizo',
    categoria: 'Clube',
    resumo_ia: 'O portal leu as demonstrações auditadas da SAF: receita recorde de R$ 69,5 milhões, prejuízo de R$ 25,3 milhões coberto por empréstimos dos sócios e o que a Série A e a FURIA podem mudar.',
    titulo_seo: 'Balanço do Novorizontino 2025: receita recorde, prejuízo e sócios',
    descricao_seo: 'Raio-X do balanço auditado do Novorizontino em 2025: receita recorde de R$ 69,5 milhões, prejuízo de R$ 25,3 milhões e o papel dos sócios.',
    palavras_chave: ['balanço Novorizontino', 'Novorizontino SAF finanças', 'Novorizontino prejuízo 2025', 'receita Novorizontino', 'FURIA Novorizontino dinheiro', 'direito de imagem Novorizontino'],
    faq: [
      { pergunta: 'Quanto o Novorizontino faturou em 2025?', resposta: 'A receita bruta foi de R$ 69,5 milhões, contra R$ 40,2 milhões em 2024, segundo as demonstrações contábeis auditadas da SAF.' },
      { pergunta: 'O Novorizontino deu lucro em 2025?', resposta: 'Não. O clube teve prejuízo de R$ 25,3 milhões, coberto por empréstimos dos sócios, que somavam R$ 145,2 milhões no fim do ano.' },
      { pergunta: 'Quanto o Novorizontino gastou com direito de imagem?', resposta: 'R$ 23,3 milhões em 2025, mais do que os R$ 18 milhões em custos com pessoal.' },
    ],
    conteudo: BALANCO_2025.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/balanco-2025.webp',
    capa_mobile: '/img/materias/balanco-2025-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-10T08:00:00-03:00',
  },
  {
    id: 'estatica-dantas-venda-athletico',
    titulo: 'Dinheiro no caixa: Athletico encaminha compra de Dantas e Tigre pode lucrar cerca de R$ 15 milhões',
    slug: 'dantas-athletico-compra-novorizontino-caixa',
    categoria: 'Mercado',
    resumo_ia: 'Segundo a Rádio TMC, o Furacão encaminhou a compra definitiva do zagueiro revelado pelo Tigre por cerca de 2,5 milhões de euros. A venda, sozinha, ficaria perto de tudo o que o clube faturou com atletas em 2025.',
    titulo_seo: 'Dantas no Athletico: venda pode render cerca de R$ 15 mi ao Novorizontino',
    descricao_seo: 'Athletico encaminha compra definitiva do zagueiro Dantas, do Novorizontino, por cerca de 2,5 milhões de euros, segundo a Rádio TMC. Veja o impacto no caixa do Tigre.',
    palavras_chave: ['Dantas Athletico', 'Dantas Novorizontino', 'venda Dantas', 'Novorizontino venda jogador', 'Athletico compra Dantas', 'mercado da bola Novorizontino'],
    conteudo: DANTAS_VENDA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/dantas-venda.webp',
    capa_mobile: '/img/materias/dantas-venda-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-09T17:00:00-03:00',
  },
  {
    id: 'estatica-montemor-enderson-ioio',
    titulo: '"O problema principal é financeiro": executivo explica por que o Tigre segurou Enderson',
    slug: 'edgard-montemor-enderson-efeito-ioio-novorizontino',
    categoria: 'Clube',
    resumo_ia: 'Na CNN, Edgard Montemor chamou a renovação de Enderson Moreira de "ganho enorme" e disse que o que derruba os clubes que sobem é o dinheiro, não a manutenção do elenco.',
    titulo_seo: 'Novorizontino: por que o clube manteve Enderson Moreira na Série A',
    descricao_seo: 'Edgard Montemor, executivo do FURIA Novorizontino, explica a renovação de Enderson Moreira e diz que o problema dos clubes que sobem é financeiro.',
    palavras_chave: ['Enderson Moreira Novorizontino', 'Edgard Montemor', 'Novorizontino Série A 2027', 'efeito ioiô', 'FURIA Novorizontino técnico'],
    conteudo: MONTEMOR_ENDERSON.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/montemor-enderson.webp',
    capa_mobile: '/img/materias/montemor-enderson-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-09T08:00:00-03:00',
  },
  {
    id: 'estatica-marcelo-hermes-encaminhado',
    titulo: 'Marcelo Hermes no Tigre: lateral ex-Criciúma é encaminhado pelo FURIA Novorizontino',
    slug: 'marcelo-hermes-furia-novorizontino-2027',
    categoria: 'Mercado',
    resumo_ia: 'Segundo Lance e Itatiaia, o lateral-esquerdo de 31 anos, ex-Grêmio, Benfica e Cruzeiro, deixou o Criciúma e deve reforçar o Tigre na Série A. Ainda não há anúncio oficial.',
    titulo_seo: 'Marcelo Hermes no Novorizontino: lateral é encaminhado para 2027',
    descricao_seo: 'Lateral-esquerdo Marcelo Hermes, ex-Criciúma, Cruzeiro e Benfica, é encaminhado pelo FURIA Novorizontino para a Série A 2027, segundo Lance e Itatiaia.',
    palavras_chave: ['Marcelo Hermes Novorizontino', 'Marcelo Hermes', 'reforço Novorizontino 2027', 'lateral-esquerdo Novorizontino', 'FURIA Novorizontino reforços', 'mercado da bola Novorizontino'],
    faq: [
      { pergunta: 'Marcelo Hermes vai jogar no Novorizontino?', resposta: 'Segundo Lance e Itatiaia, o FURIA Novorizontino encaminhou a contratação do lateral para 2027. O clube ainda não anunciou oficialmente.' },
      { pergunta: 'Onde Marcelo Hermes jogou?', resposta: 'Revelado pelo Grêmio, passou por Benfica, Marítimo, Cruzeiro, Goiás, Ponte Preta, Juventude e Criciúma, onde fez 224 jogos.' },
    ],
    conteudo: MARCELO_HERMES.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/marcelo-hermes-encaminhado.webp',
    capa_mobile: '/img/materias/marcelo-hermes-encaminhado-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-08T22:25:00-03:00',
  },
  {
    id: 'estatica-natal-iluminado-2026',
    titulo: 'Natal Iluminado: Jorjão vira Vilarejo de Noel e reúne mais de 6 mil pessoas',
    slug: 'natal-iluminado-jorjao-2026-vilarejo-de-noel',
    categoria: 'Clube',
    resumo_ia: 'A 5ª edição do evento da Usina Estiva com o FURIA Novorizontino teve Papai Noel descendo das nuvens, fogos e réplica da medalha de campeão da Série B para as crianças.',
    titulo_seo: 'Natal Iluminado no Jorjão reúne 6 mil pessoas em Novo Horizonte',
    descricao_seo: '5ª edição do Natal Iluminado transforma o estádio do FURIA Novorizontino em Vilarejo de Noel, com Papai Noel, fogos e presentes para as crianças de Novo Horizonte.',
    palavras_chave: ['Natal Iluminado Novo Horizonte', 'Natal Iluminado Jorjão', 'Vilarejo de Noel', 'Usina Estiva Natal', 'FURIA Novorizontino Natal', 'Novo Horizonte Natal 2026'],
    conteudo: NATAL_ILUMINADO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/natal-iluminado-2026.webp',
    capa_mobile: '/img/materias/natal-iluminado-2026-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-08T19:55:00-03:00',
  },
  {
    id: 'estatica-yago-felipe-encaminhado',
    titulo: 'Yago Felipe no Tigre? Meia ex-Chapecoense é encaminhado pelo FURIA Novorizontino',
    slug: 'yago-felipe-furia-novorizontino-2027',
    categoria: 'Mercado',
    resumo_ia: 'Segundo o ogol, o meia de 31 anos, que deixou a Chapecoense, deve ser um dos primeiros reforços do Tigre para a Série A, ao lado do lateral Hereda. Ainda não há anúncio oficial.',
    titulo_seo: 'Yago Felipe no Novorizontino: meia é encaminhado para 2027',
    descricao_seo: 'Meia Yago Felipe, ex-Chapecoense, Bahia e Fluminense, é encaminhado pelo FURIA Novorizontino para a Série A 2027, segundo o ogol. Veja quem é e o que falta.',
    palavras_chave: ['Yago Felipe Novorizontino', 'Yago Felipe', 'reforço Novorizontino 2027', 'FURIA Novorizontino reforços', 'Novorizontino contratações', 'mercado da bola Novorizontino'],
    faq: [
      { pergunta: 'Yago Felipe vai jogar no Novorizontino?', resposta: 'Segundo o portal ogol, o FURIA Novorizontino encaminhou a contratação do meia para 2027. O clube ainda não anunciou oficialmente.' },
      { pergunta: 'Onde Yago Felipe jogou?', resposta: 'Revelado pelo Figueirense, passou por Vitória, Goiás, Fluminense, Bahia, Mirassol, Sport e Chapecoense, de onde saiu no fim de 2026.' },
    ],
    conteudo: YAGO_FELIPE.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/yago-felipe-encaminhado.webp',
    capa_mobile: '/img/materias/yago-felipe-encaminhado-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-08T19:20:00-03:00',
  },
  {
    id: 'estatica-teaser-novo-uniforme',
    titulo: 'Novo manto vem aí: FURIA Novorizontino troca foto de perfil e mostra só a silhueta da camisa de 2027',
    slug: 'furia-novorizontino-novo-uniforme-2027-teaser',
    categoria: 'Clube',
    resumo_ia: 'O perfil oficial trocou a foto por um close de tecido listrado e publicou um vídeo com a nova camisa na luz e sombra. É o aquecimento para o lançamento do primeiro uniforme da era FURIA.',
    titulo_seo: 'Novo uniforme do FURIA Novorizontino 2027: clube faz suspense',
    descricao_seo: 'FURIA Novorizontino troca a foto de perfil e mostra só a silhueta da nova camisa para 2027. Veja o que já apareceu e o que falta saber do lançamento.',
    palavras_chave: ['novo uniforme Novorizontino', 'camisa Novorizontino 2027', 'FURIA Novorizontino camisa', 'novo manto Novorizontino', 'uniforme FURIA Novorizontino', 'lançamento camisa Novorizontino'],
    faq: [
      { pergunta: 'Quando será lançado o novo uniforme do FURIA Novorizontino?', resposta: 'O clube ainda não divulgou a data. A estreia da nova identidade está marcada para 10 de janeiro de 2027, contra o Corinthians, no Paulistão.' },
      { pergunta: 'Como é a nova camisa do Novorizontino?', resposta: 'Até agora o clube mostrou apenas um close do tecido listrado amarelo e preto e a silhueta da camisa em um vídeo de luz e sombra, sem revelar os detalhes.' },
    ],
    conteudo: TEASER_UNIFORME.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/novo-uniforme-teaser.webp',
    capa_mobile: '/img/materias/novo-uniforme-teaser-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-07T19:05:00-03:00',
  },
  {
    id: 'estatica-opiniao-torcida-furia',
    titulo: 'Arquibancada, rádio e redes: na era FURIA, todo torcedor do Tigre joga junto',
    slug: 'opiniao-torcida-novorizontino-era-furia-todos-jogam-junto',
    categoria: 'Opinião',
    resumo_ia: 'A visita de torcedores e criadores de conteúdo à sede da FURIA para discutir o novo uniforme dividiu a torcida. Mas ninguém é dono do Tigre: cada torcedor tem seu papel.',
    titulo_seo: 'Torcida do Novorizontino na era FURIA: todos jogam junto',
    descricao_seo: 'Coluna: a visita de torcedores à sede da FURIA para debater o novo uniforme dividiu a torcida do Novorizontino. Arquibancada, rádio e redes jogam do mesmo lado.',
    palavras_chave: ['torcida Novorizontino', 'FURIA Novorizontino', 'novo uniforme Novorizontino 2027', 'torcedores Novorizontino', 'opinião Novorizontino'],
    conteudo: OPINIAO_TORCIDA.trim(),
    autor_ia: 'Felipe Makarios',
    imagem_capa: '/img/materias/opiniao-torcida-furia.webp',
    capa_mobile: '/img/materias/opiniao-torcida-furia-mobile.webp',
    credito_capa: 'Foto: Juan Rodrigues e Rainier Moura/Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-06T20:30:00-03:00',
  },
  {
    id: 'estatica-marcio-flores-reforcos',
    titulo: 'Exclusivo: FURIA Novorizontino programa pelo menos dez reforços para 2027, diz Marcio Flores',
    slug: 'exclusivo-marcio-flores-novorizontino-dez-reforcos-2027',
    categoria: 'Mercado',
    resumo_ia: 'Em entrevista ao portal, o assessor executivo do clube contou que há reforços com pré-contrato e outros em negociação, em todos os setores, e que a diretoria quer um jogador de "nome" sem perder o vestiário.',
    titulo_seo: 'Novorizontino programa 10 reforços para 2027, diz dirigente',
    descricao_seo: 'Exclusivo: Marcio Flores, assessor executivo do FURIA Novorizontino, diz que o clube programa ao menos dez reforços, alguns com pré-contrato, e quer um jogador de nome.',
    palavras_chave: ['reforços Novorizontino 2027', 'Novorizontino contratações', 'Marcio Flores Novorizontino', 'FURIA Novorizontino', 'mercado da bola Novorizontino', 'Novorizontino Série A 2027'],
    faq: [
      { pergunta: 'Quantos reforços o Novorizontino vai contratar para 2027?', resposta: 'Pelo menos dez, em todos os setores, segundo Marcio Flores, assessor executivo do clube, em entrevista ao Portal O Novorizontino.' },
      { pergunta: 'O Novorizontino já tem reforços garantidos?', resposta: 'Segundo Marcio Flores, alguns jogadores já assinaram pré-contrato e outros estão em negociação. O clube ainda não anunciou nomes.' },
      { pergunta: 'Quais competições o Novorizontino disputa em 2027?', resposta: 'Paulistão, Série A do Brasileirão e Copa do Brasil.' },
    ],
    conteudo: MARCIO_FLORES_REFORCOS.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/novorizontino-dez-reforcos.webp',
    capa_mobile: '/img/materias/novorizontino-dez-reforcos-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-05T21:55:00-03:00',
  },
  {
    id: 'estatica-novorizontino-10-saidas',
    titulo: 'Reformulação: Novorizontino confirma saída de 10 jogadores do elenco campeão da Série B',
    slug: 'novorizontino-confirma-saida-de-10-jogadores',
    categoria: 'Mercado',
    resumo_ia: 'Hélio Borges, Carlão, Nicolas Careca, Maykon Jesus e mais seis jogadores deixam o FURIA Novorizontino, segundo a Placar. Veja a lista, os destinos e o que muda no elenco para a Série A.',
    titulo_seo: 'Novorizontino confirma 10 saídas: veja a lista e os destinos',
    descricao_seo: 'Hélio Borges, Carlão, Nicolas Careca, Maykon Jesus e mais seis deixam o FURIA Novorizontino. Veja quem sai, para onde e o que muda no elenco para 2027.',
    palavras_chave: ['Novorizontino saídas', 'FURIA Novorizontino', 'elenco Novorizontino 2027', 'Hélio Borges Santa Cruz', 'Carlão Novorizontino', 'Nicolas Careca Ceará', 'Maykon Jesus', 'mercado da bola Novorizontino'],
    faq: [
      { pergunta: 'Quais jogadores saíram do Novorizontino?', resposta: 'Alvariño, Nicolas Careca, Hélio Borges, Carlinhos, Diego Mathias, Maykon Jesus, Carlão, Vinícius Paiva, Titi Ortiz e Jhilmar Lora, segundo a Placar.' },
      { pergunta: 'Para onde vai Hélio Borges?', resposta: 'Para o Santa Cruz, segundo a Placar.' },
      { pergunta: 'O Novorizontino já contratou alguém para 2027?', resposta: 'O lateral-direito Hereda, do CRB, está com negociação avançada, mas ainda não foi anunciado.' },
    ],
    conteudo: SAIDAS_10.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/novorizontino-10-saidas.webp',
    capa_mobile: '/img/materias/novorizontino-10-saidas-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-05T20:45:00-03:00',
    fonte_nome: 'Placar',
    fonte_url: 'https://placar.com.br/mercado-da-bola/campeao-da-serie-b-novorizontino-confirma-saida-de-dez-jogadores/',
  },
  {
    id: 'estatica-hereda-novorizontino',
    titulo: 'Hereda no Tigre: lateral-direito do CRB está perto de fechar com o FURIA Novorizontino',
    slug: 'hereda-acerta-com-furia-novorizontino-2027',
    categoria: 'Mercado',
    resumo_ia: 'O lateral-direito de 28 anos, que teve a melhor temporada da carreira pelo CRB, seria o primeiro reforço do Tigre para a Série A de 2027. Ainda não há anúncio oficial.',
    titulo_seo: 'Hereda no Novorizontino: lateral do CRB perto de fechar',
    descricao_seo: 'Hereda, lateral-direito do CRB, está perto de fechar com o FURIA Novorizontino para 2027, segundo a Placar e o jornalista Lucas Rossafa. Veja os números.',
    palavras_chave: ['Hereda', 'Hereda Novorizontino', 'Hereda CRB', 'reforço Novorizontino 2027', 'FURIA Novorizontino', 'mercado da bola Novorizontino'],
    faq: [
      { pergunta: 'Hereda fechou com o Novorizontino?', resposta: 'A negociação está avançada, segundo a revista Placar e o jornalista Lucas Rossafa. O clube ainda não anunciou oficialmente.' },
      { pergunta: 'Quais os números de Hereda em 2026?', resposta: 'Três gols e sete assistências em 47 jogos pelo CRB, segundo o Lance.' },
    ],
    conteudo: HEREDA_NOVORIZONTINO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/hereda-novorizontino.webp',
    capa_mobile: '/img/materias/hereda-novorizontino-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-05T20:30:00-03:00',
    fonte_nome: 'Placar',
    fonte_url: 'https://placar.com.br/mercado-da-bola/campeao-da-serie-b-novorizontino-confirma-saida-de-dez-jogadores/',
  },
  {
    id: 'estatica-cesar-martins-novo-horizonte',
    titulo: 'César Martins voltou? Ex-zagueiro do Tigre aparece na festa de Natal, mas está fechado com o Vila Nova',
    slug: 'cesar-martins-visto-novo-horizonte-vila-nova',
    categoria: 'Mercado',
    resumo_ia: 'O zagueiro, que defendeu o Novorizontino de 2023 a 2025, foi visto na festa de Natal do clube em Novo Horizonte. No mesmo dia, foi anunciado pelo Vila Nova para 2027.',
    titulo_seo: 'César Martins voltou ao Novorizontino? O que se sabe',
    foco: '45% 30%',
    descricao_seo: 'César Martins foi visto na festa de Natal do FURIA Novorizontino, mas o ex-zagueiro do Tigre acabou de assinar com o Vila Nova para 2027. Entenda.',
    palavras_chave: ['César Martins', 'César Martins Novorizontino', 'César Martins Vila Nova', 'FURIA Novorizontino', 'Novorizontino 2027', 'mercado da bola Novorizontino'],
    faq: [
      { pergunta: 'César Martins voltou ao Novorizontino?', resposta: 'Não. Ele foi visto na festa de Natal do clube, mas foi anunciado pelo Vila Nova para 2027, com contrato de uma temporada.' },
      { pergunta: 'Para qual time César Martins vai em 2027?', resposta: 'Vila Nova, de Goiânia, que também disputa a Série A em 2027.' },
      { pergunta: 'Quantos jogos César Martins fez pelo Novorizontino?', resposta: 'Foram 78 jogos e 9 gols entre 2023 e 2025.' },
    ],
    conteudo: CESAR_MARTINS_NH.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/cesar-martins-novo-horizonte.webp',
    capa_mobile: '/img/materias/cesar-martins-novo-horizonte-mobile.webp',
    credito_capa: 'Foto: Gustavo Ribeiro / Novorizontino',
    criado_em: '2026-12-04T08:00:00-03:00',
    fonte_nome: 'O Popular',
    fonte_url: 'https://opopular.com.br/esporte/vila-nova-contrata-zagueiro-cesar-martins-ex-criciuma-1.3487898',
  },
  {
    id: 'estatica-verdade-ou-boato-10-teorias',
    titulo: 'FURIA Novorizontino: verdade ou boato? Checamos 10 teorias sobre o futuro do Tigre',
    slug: 'furia-novorizontino-verdade-ou-boato-10-teorias',
    categoria: 'Checagem',
    resumo_ia: 'Neymar dono do clube, jogos no Pacaembu, a FURIA comprando a SAF, o futuro de Rômulo: o portal checou, com fonte, as 10 teorias mais repetidas sobre o FURIA Novorizontino.',
    titulo_seo: 'FURIA Novorizontino: verdade ou boato? 10 teorias checadas',
    descricao_seo: 'Neymar dono do Tigre? Jogo no Pacaembu? FURIA vai comprar a SAF? Rômulo fica? Checamos 10 teorias sobre o futuro do FURIA Novorizontino, com fontes.',
    palavras_chave: ['FURIA Novorizontino', 'Novorizontino 2027', 'Neymar Novorizontino', 'Novorizontino Pacaembu', 'Rômulo Novorizontino', 'SAF Novorizontino', 'mercado da bola Novorizontino', 'Enderson Moreira'],
    faq: [
      { pergunta: "Neymar é dono do FURIA Novorizontino?", resposta: "Não. Neymar é embaixador da FURIA e não tem vínculo societário com o projeto, segundo a assessoria do jogador." },
      { pergunta: "A FURIA vai mandar no futebol do Novorizontino?", resposta: "Não. A FURIA cuida de marca, marketing, patrocínios e comunicação. O futebol segue com a estrutura do Novorizontino." },
      { pergunta: "A FURIA vai comprar o Novorizontino?", resposta: "É possível. O contrato com os donos da SAF prevê uma opção de compra que pode ser exercida no futuro." },
      { pergunta: "O FURIA Novorizontino vai jogar no Pacaembu?", resposta: "Não em 2027. O clube garantiu que todos os jogos como mandante serão no Jorjão, em Novo Horizonte." },
      { pergunta: "Enderson Moreira continua no Novorizontino?", resposta: "Sim. O técnico renovou o contrato até o fim de 2027." },
      { pergunta: "Rômulo fica no Novorizontino em 2027?", resposta: "Ainda não há definição. O empréstimo termina em dezembro e o Palmeiras, dono de 70% dos direitos, quer vendê-lo." },
      { pergunta: "Quando o Novorizontino passa a se chamar FURIA Novorizontino?", resposta: "Em janeiro de 2027, na estreia do Campeonato Paulista contra o Corinthians." },
    ],
    conteudo: VERDADE_OU_BOATO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/verdade-ou-boato-10-teorias.webp',
    capa_mobile: '/img/materias/verdade-ou-boato-10-teorias-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-02T21:45:00-03:00',
    fonte_nome: 'Comunicado oficial do FURIA Novorizontino',
    fonte_url: 'https://www.gremionovorizontino.com.br/2026/11/30/furia-novorizontino-oficializa-parceria-apresenta-projeto-para-2027-anuncia-renovacao-com-o-tecnico-enderson-moreira/',
  },
  {
    id: 'estatica-romulo-futuro',
    titulo: 'Rômulo fica? Fluminense de olho, Palmeiras quer US$ 5 milhões e o Tigre pode perder o camisa 10 do acesso',
    slug: 'romulo-futuro-novorizontino-palmeiras-fluminense',
    categoria: 'Mercado',
    resumo_ia: 'O empréstimo do destaque do acesso termina em dezembro. O Palmeiras quer vendê-lo, o Fluminense sondou e o Novorizontino quer mantê-lo, mas esbarra no preço. Entenda o caso.',
    conteudo: ROMULO_FUTURO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/romulo-futuro.webp',
    capa_mobile: '/img/materias/romulo-futuro-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-01T21:30:00-03:00',
    fonte_nome: 'The Football',
    fonte_url: 'https://thefootball.com.br/protagonista-no-acesso-do-novorizontino-romulo-se-valoriza-e-palmeiras-estipula-preco-para-venda-em-definitivo/',
  },
  {
    id: 'estatica-marlon-despedida',
    titulo: 'Fim de ciclo: Marlon se despede do FURIA Novorizontino após quatro temporadas',
    slug: 'marlon-se-despede-do-novorizontino',
    categoria: 'Mercado',
    resumo_ia: 'O meio-campista Marlon Prezotti deixa o Tigre depois de quatro temporadas, do acesso à elite paulista ao título da Série B. Relembre a trajetória.',
    conteudo: MARLON_DESPEDIDA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/marlon-despedida.webp',
    capa_mobile: '/img/materias/marlon-despedida-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-01T19:30:00-03:00',
    fonte_nome: 'Esperança FM',
    fonte_url: 'https://www.instagram.com/esperancafm/',
  },
  {
    id: 'estatica-checagem-patrick-reinaldo-bolasie',
    titulo: 'Checagem: Patrick de Paula, Reinaldo e Bolasie no Tigre? Ainda não há confirmação',
    slug: 'checagem-patrick-de-paula-reinaldo-bolasie-novorizontino',
    categoria: 'Checagem',
    resumo_ia: 'A lista de reforços que viralizou nas redes nasceu num perfil de torcida e não tem confirmação do clube. Veja de onde veio o boato e a situação de cada jogador.',
    conteudo: CHECAGEM_PATRICK_REINALDO_BOLASIE.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/checagem-patrick-reinaldo-bolasie.webp',
    capa_mobile: '/img/materias/checagem-patrick-reinaldo-bolasie-mobile.webp',
    credito_capa: 'Arte: Portal O Novorizontino',
    criado_em: '2026-12-01T18:45:00-03:00',
    fonte_nome: 'ge, via Mix Vale',
    fonte_url: 'https://www.mixvale.com.br/2026/11/26/patrick-de-paula-manifesta-desejo-de-permanecer-no-sport-em-2027-e-deixa-decisao-com-a-diretoria',
  },
  {
    id: 'estatica-mercado-carlao-nicolas-careca-ceara',
    titulo: 'Mercado: Carlão e Nicolas Careca, campeões pelo Tigre, encaminham ida para o Ceará',
    slug: 'mercado-carlao-nicolas-careca-ceara',
    categoria: 'Mercado',
    resumo_ia: 'Os dois atacantes do elenco campeão da Série B estão encaminhados com o Ceará para 2027, segundo a imprensa de Fortaleza. Ainda não há anúncio oficial.',
    conteudo: MERCADO_CARLAO_CARECA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/mercado-carlao-nicolas-careca-ceara.webp',
    capa_mobile: '/img/materias/mercado-carlao-nicolas-careca-ceara-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-01T14:15:00-03:00',
    fonte_nome: 'Esportes O POVO',
    fonte_url: 'https://mais.opovo.com.br/jornal/esportes/2026/12/01/ceara-encaminha-mais-tres-contratacoes-para-temporada-de-2027.html',
  },
  {
    id: 'estatica-repercussao-coletiva-furia-novorizontino',
    titulo: 'Termômetro: Enderson fica, Jorjão segue casa, e a parceria com a FURIA ferve na mídia e nas redes',
    slug: 'repercussao-coletiva-furia-novorizontino',
    categoria: 'Análise',
    resumo_ia: 'A primeira coletiva do FURIA Novorizontino confirmou Enderson Moreira para 2027 e todos os jogos em casa no Jorjão. Veja o que o clube oficializou, como a imprensa e as redes reagiram e o que ainda falta saber.',
    conteudo: REPERCUSSAO_COLETIVA.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/novorizontino-furia-parceria.webp',
    credito_capa: 'Escudos: FURIA Novorizontino e FURIA · marcas de seus titulares',
    criado_em: '2026-11-30T15:30:00-03:00',
    fonte_nome: 'Assessoria de imprensa FURIA Novorizontino',
    fonte_url: 'https://www.gremionovorizontino.com.br/2026/11/30/furia-novorizontino-oficializa-parceria-apresenta-projeto-para-2027-anuncia-renovacao-com-o-tecnico-enderson-moreira/',
  },
  {
    id: 'estatica-coletiva-furia-novorizontino-ao-vivo',
    titulo: 'Assista: a primeira coletiva do FURIA Novorizontino',
    slug: 'coletiva-furia-novorizontino-ao-vivo',
    categoria: 'Coletiva',
    resumo_ia: 'A íntegra da primeira coletiva de imprensa com o novo nome, na sede da Federação Paulista, pela transmissão oficial do clube.',
    conteudo: COLETIVA_AO_VIVO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/novorizontino-furia-parceria.webp',
    credito_capa: 'Escudos: FURIA Novorizontino e FURIA · marcas de seus titulares',
    criado_em: '2026-11-30T11:30:00-03:00',
    video_youtube: 'mMcECzxdMJA',
    video_ao_vivo: false,
    fonte_nome: 'TV FURIA Novorizontino (YouTube)',
    fonte_url: 'https://www.youtube.com/watch?v=mMcECzxdMJA',
  },
  {
    id: 'estatica-caravana-kings-cup-furia',
    titulo: 'Capítulo 1: a torcida do Tigre pega a estrada para empurrar a FURIA na Kings Cup',
    slug: 'caravana-novo-horizonte-kings-cup-furia',
    categoria: 'Torcida',
    resumo_ia: 'Hoje a primeira caravana da parceria sai do Jorjão rumo à Trident Arena. A FURIA FC, atual campeã, pega o Podpah Funkbol às 18h e pode decidir o bi às 21h. Veja como vai ser o primeiro encontro das torcidas.',
    conteudo: CARAVANA_KINGS_CUP.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/caravana-kings-cup-furia-novorizontino.webp',
    credito_capa: 'Arte: divulgação da caravana',
    foco: '50% 22%',
    capa_mobile: '/img/materias/caravana-kings-cup-furia-novorizontino-mobile.webp',
    criado_em: '2026-11-30T08:00:00-03:00',
    fonte_nome: 'Organização da caravana e Kings League Brazil',
    fonte_url: 'https://kingsleague.pro/',
  },
  {
    id: 'estatica-balanco-contratos-elenco-2027',
    titulo: 'Quem fica, quem sai: o balanço dos contratos do Tigre para 2027',
    slug: 'balanco-contratos-elenco-novorizontino-2027',
    categoria: 'Mercado',
    resumo_ia: 'Onze jogadores do elenco campeão já têm contrato para 2027, Sander e Madson renovaram, Renato Palm se aposentou e Iván Alvariño se despediu. Veja até quando vai cada vínculo e quem ainda vai ser definido.',
    conteudo: BALANCO_CONTRATOS.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/balanco-contratos-elenco-2027.webp',
    credito_capa: 'Arte: Portal O Novorizontino · fotos dos atletas: divulgação do clube',
    foco: '50% 28%',
    criado_em: '2026-11-29T21:30:00-03:00',
    fonte_nome: 'Grêmio Novorizontino, NSC Total, Esporte News Mundo, Tribuna de Jundiaí e Um Dois Esportes',
    fonte_url: 'https://www.nsctotal.com.br/esportes/novorizontino-anuncia-primeiro-reforco-para-a-disputa-da-serie-a-de-2027',
  },
  {
    id: 'estatica-ivan-alvarino-se-despede-do-novorizontino',
    titulo: 'Obrigado, Iván: Alvariño se despede do Novorizontino depois do ano do título',
    slug: 'ivan-alvarino-se-despede-do-novorizontino',
    categoria: 'Mercado',
    resumo_ia: 'O zagueiro argentino anunciou a saída neste sábado e agradeceu ao clube. Ele fez parte do elenco vice-campeão paulista e campeão da Série B em 2026.',
    conteudo: ALVARINO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/ivan-alvarino-despedida.webp',
    credito_capa: 'Foto: arquivo do Portal O Novorizontino',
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
    credito_capa: 'Taça do Brasileirão Série B · CBF/Divulgação',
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
    credito_capa: 'Escudos: Grêmio Novorizontino e FURIA · marcas de seus titulares',
    criado_em: '2026-11-28T20:01:00-03:00',
    fonte_nome: 'Brazil Journal, Exame e Gazeta Esportiva',
    fonte_url: 'https://braziljournal.com/o-gremio-novorizontino-subiu-a-serie-a-a-furia-vai-junto',
  },
  {
    id: 'estatica-romulo-botafogo-palmeiras-danilo-proposta-furia-novorizontino-30-por-cento',
    titulo: 'Rômulo no Botafogo? Palmeiras usa o ex-camisa 10 do Tigre para tentar Danilo',
    slug: 'romulo-botafogo-palmeiras-danilo-proposta-furia-novorizontino-30-por-cento',
    categoria: 'Mercado',
    resumo_ia: 'Segundo o ge, o Palmeiras ofereceu 15 milhões de euros e Rômulo pelo volante Danilo. O Botafogo mantém a pedida, e o FURIA Novorizontino tem 30% do meia.',
    titulo_seo: 'Rômulo no Botafogo? Palmeiras oferece o ex-meia do Tigre por Danilo',
    descricao_seo: 'Segundo o ge, o Palmeiras ofereceu 15 milhões de euros e Rômulo por Danilo. O FURIA Novorizontino tem 30% do meia. Veja valores, cenários e análise.',
    palavras_chave: ['Rômulo Botafogo', 'Rômulo Novorizontino', 'Rômulo Palmeiras', 'Danilo Palmeiras', 'FURIA Novorizontino', 'mercado Novorizontino 2027'],
    faq: [
      { pergunta: 'O Novorizontino tem parte de Rômulo?', resposta: 'Sim, 30%, segundo o presidente Genilson Rocha Santos.' },
      { pergunta: 'Rômulo vai para o Botafogo?', resposta: 'Não há acordo. Segundo o ge, o Palmeiras o incluiu na proposta por Danilo, mas o negócio é visto como distante.' },
    ],
    conteudo: ROMULO_TROCA_DANILO.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/romulo-futuro.webp',
    capa_mobile: '/img/materias/romulo-futuro-mobile.webp',
    credito_capa: 'Foto: Divulgação/FURIA Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-27T23:20:00-03:00',
    fonte_nome: 'ge, Vox Sports e Futebol Baiano',
    fonte_url: 'https://futebolbaiano.com.br/2026/12/botafogo-rejeita-propostas-por-danilo-e-mantem-pedida-de-25-milhoes-de-euros.html',
  },
  {
    id: 'estatica-coletiva-enderson-montemor-hoje-13h30-jorjao-o-que-esperar',
    titulo: 'Coletiva hoje no Jorjão: o que esperar de Enderson e Montemor',
    slug: 'coletiva-enderson-montemor-hoje-13h30-jorjao-o-que-esperar',
    categoria: 'Clube',
    resumo_ia: 'Enderson Moreira e Edgard Montemor falam nesta segunda (28), às 13h30, no Jorjão. Reforços, zaga, Rômulo e preparação para a estreia devem estar em pauta.',
    titulo_seo: 'Coletiva no Jorjão hoje, 13h30: o que esperar do Novorizontino',
    descricao_seo: 'Enderson Moreira e Edgard Montemor falam nesta segunda (28), às 13h30. Veja os temas esperados a 12 dias da estreia contra o Corinthians.',
    palavras_chave: ['coletiva Novorizontino', 'Enderson Moreira', 'Edgard Montemor', 'Jorjão', 'FURIA Novorizontino'],
    conteudo: COLETIVA_O_QUE_ESPERAR.trim(),
    autor_ia: 'Redação O Novorizontino',
    imagem_capa: '/img/materias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes.webp',
    capa_mobile: '/img/materias/exclusivo-edgard-montemor-entrevista-novorizontino-serie-a-2027-dois-centroavantes-mobile.webp',
    credito_capa: 'Foto: Higor Basso/Novorizontino · Arte: Portal O Novorizontino',
    criado_em: '2026-12-28T00:12:00-03:00',
    fonte_nome: 'Assessoria de imprensa e site oficial do FURIA Novorizontino; ge',
    fonte_url: 'https://www.gremionovorizontino.com.br',
  },
];

/** Agendamento: matéria com criado_em no futuro fica fora do ar até o horário (as páginas revalidam a cada 60 s). */
export function estaPublicada(m: MateriaEstatica, agora = Date.now()): boolean {
  return new Date(m.criado_em).getTime() <= agora;
}
export function materiasPublicadas(): MateriaEstatica[] {
  const agora = Date.now();
  return MATERIAS_ESTATICAS.filter((m) => estaPublicada(m, agora));
}

export function getMateriaEstatica(slug: string): MateriaEstatica | null {
  return materiasPublicadas().find((m) => m.slug === slug) ?? null;
}

/** Outras matérias para o "Leia também": mesma categoria primeiro, depois as mais recentes. */
export function materiasRelacionadas(slug: string, limite = 3): MateriaEstatica[] {
  const atual = getMateriaEstatica(slug);
  return [...materiasPublicadas()]
    .filter((m) => m.slug !== slug)
    .sort((a, b) => {
      const ca = atual && a.categoria === atual.categoria ? 1 : 0;
      const cb = atual && b.categoria === atual.categoria ? 1 : 0;
      return cb - ca || b.criado_em.localeCompare(a.criado_em);
    })
    .slice(0, limite);
}

/** Matéria estática mais recente (usada como manchete quando for mais nova que a do banco). */
export function materiaEstaticaMaisRecente(): MateriaEstatica | null {
  return [...materiasPublicadas()].sort((a, b) => b.criado_em.localeCompare(a.criado_em))[0] ?? null;
}
