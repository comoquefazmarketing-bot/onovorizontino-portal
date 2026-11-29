// Matérias publicadas direto no código, sem depender do painel do Supabase.
// Têm prioridade sobre a tabela `postagens` quando o slug coincide.
// Para migrar para o banco depois, use supabase/conteudo/2026-11-nova-era.sql.

export interface MateriaEstatica {
  id: string;
  titulo: string;
  slug: string;
  categoria: string;
  resumo_ia: string;
  conteudo: string;
  autor_ia: string;
  imagem_capa: string | null;
  criado_em: string;
  fonte_nome: string;
  fonte_url: string;
}

export const MATERIAS_ESTATICAS: MateriaEstatica[] = [
  {
    id: 'estatica-novorizontino-campeao-serie-b-2026-acesso-serie-a',
    titulo: "Campeão e na elite: o Novorizontino cumpriu a promessa de 2026",
    slug: "novorizontino-campeao-serie-b-2026-acesso-serie-a",
    categoria: "Brasileirão",
    resumo_ia: "Depois de três temporadas batendo na trave, o Tigre do Vale garantiu o acesso inédito contra o Fortaleza e fechou a Série B com o título diante do Criciúma.",
    conteudo: "<p>No começo do ano, este portal publicou um manifesto que dizia que o acesso era questão de honra. Em novembro, o Novorizontino transformou a frase em fato: o Tigre do Vale vai disputar a Série A do Campeonato Brasileiro pela primeira vez em sua história, e chega lá como campeão da Série B 2026.</p>\n\n<h2>7 de novembro: o dia do acesso</h2>\n<p>Pela 37ª e penúltima rodada, o Novorizontino recebeu o Fortaleza no Jorjão precisando vencer. Saiu atrás no placar, mas virou para 2 a 1, com gols de Matheus Bianqui e Luís Oyama, e garantiu matematicamente uma das vagas diretas na elite. Com o resultado, o time chegou aos 70 pontos e manteve a liderança.</p>\n<p>O acesso também entrou para a história de Enderson Moreira. Foi a quarta vez que o técnico levou um clube à Série A, depois de Goiás, América-MG e Botafogo, igualando a marca de Guto Ferreira e Givanildo Oliveira.</p>\n\n<h2>14 de novembro: a taça</h2>\n<p>Na última rodada, já com a vaga garantida, o Tigre foi a Criciúma e venceu por 1 a 0 no Heriberto Hulse. O resultado confirmou o título da Série B. O Juventude, que também subiu, ficou com o vice.</p>\n<p>Entre os destaques da campanha está Rômulo, com 12 gols e 10 assistências.</p>\n\n<h2>Três anos de \"quase\"</h2>\n<p>O título tem um peso especial porque veio depois de muita frustração. Em 2023 e 2024, o Novorizontino terminou em quinto lugar, a um ponto do grupo de acesso. Em 2025, perdeu força no segundo turno e fechou em sétimo. Em 2026, o roteiro mudou.</p>\n\n<h2>O que vem agora</h2>\n<p>Fundado em 2010, o clube de uma cidade de cerca de 40 mil habitantes estreia na Série A em 2027. Antes disso, em janeiro, entra em campo no Campeonato Paulista com um novo nome: FURIA Novorizontino, fruto da parceria anunciada em 26 de novembro.</p>\n<p>O Portal O Novorizontino segue fazendo o que faz desde o primeiro dia: cobertura independente, de torcedor pra torcedor. Era questão de honra. Cumprimos.</p>",
    autor_ia: "Redação O Novorizontino",
    imagem_capa: null,
    criado_em: '2026-11-28T20:00:00-03:00',
    fonte_nome: "Flashscore, O Povo, Revista Oeste e TVT News",
    fonte_url: "https://www.flashscore.com.br/noticias/futebol-brasileirao-serie-b-novorizontino-vira-sobre-fortaleza-e-garante-acesso-inedito-a-serie-a/lYzYbKRs/",
  },
  {
    id: 'estatica-novorizontino-anuncia-parceria-furia-novo-nome-2027',
    titulo: "FURIA Novorizontino: o que muda com a parceria anunciada pelo clube",
    slug: "novorizontino-anuncia-parceria-furia-novo-nome-2027",
    categoria: "Clube",
    resumo_ia: "Campeão da Série B, o Novorizontino anunciou parceria com a FURIA e passará a se chamar FURIA Novorizontino a partir de janeiro de 2027. A gestão do futebol segue com a diretoria atual.",
    conteudo: "<p>Duas semanas depois de levantar a taça da Série B, o Grêmio Novorizontino anunciou, na quinta-feira (26), uma parceria com a FURIA, organização brasileira conhecida mundialmente nos esportes eletrônicos e que tem o atacante Neymar entre os sócios.</p>\n\n<h2>Novo nome a partir de janeiro</h2>\n<p>Com o acordo, o clube passa a se chamar FURIA Novorizontino. A nova identidade estreia já no Campeonato Paulista de 2027 e acompanha o time na primeira participação da história na Série A do Brasileirão.</p>\n\n<h2>Quem cuida do quê</h2>\n<p>A divisão de responsabilidades é o ponto central do acordo:</p>\n<ul>\n  <li><strong>Futebol:</strong> a gestão esportiva continua com os atuais dirigentes do Novorizontino.</li>\n  <li><strong>FURIA:</strong> assume as áreas de marca, marketing, patrocínios, comunicação, produção de conteúdo e desenvolvimento comercial.</li>\n</ul>\n<p>Segundo o Brazil Journal, a frente será comandada por André Akkari e pelo COO da FURIA, Gustavo Chamati. A publicação informa ainda que o acordo dá à FURIA uma opção de compra do clube e que a operação faz parte do plano da organização de se tornar um grupo de mídia, esportes e entretenimento.</p>\n\n<h2>O que muda para o torcedor</h2>\n<p>A promessa das duas partes é ampliar a visibilidade do clube e atrair novas oportunidades comerciais. Na prática, a expectativa é de mais conteúdo, mais presença digital e uma aproximação entre a torcida tradicional de Novo Horizonte e o público jovem que acompanha a FURIA nos games.</p>\n<p>Ainda faltam detalhes importantes, como a nova identidade visual, o uniforme de 2027 e os primeiros patrocinadores da nova fase. O Portal O Novorizontino vai acompanhar cada anúncio.</p>\n\n<h2>Nossa posição</h2>\n<p>O Portal O Novorizontino é um veículo independente e não tem vínculo com o clube nem com a FURIA. Seguimos com a mesma linha editorial: informação, bastidores e a voz da torcida aurinegra, agora na elite do futebol brasileiro.</p>",
    autor_ia: "Redação O Novorizontino",
    imagem_capa: null,
    criado_em: '2026-11-28T20:01:00-03:00',
    fonte_nome: "Brazil Journal, Exame e Gazeta Esportiva",
    fonte_url: "https://braziljournal.com/o-gremio-novorizontino-subiu-a-serie-a-a-furia-vai-junto",
  },
];

export function getMateriaEstatica(slug: string): MateriaEstatica | null {
  return MATERIAS_ESTATICAS.find((m) => m.slug === slug) ?? null;
}

/** Matéria estática mais recente (usada como manchete quando for mais nova que a do banco). */
export function materiaEstaticaMaisRecente(): MateriaEstatica | null {
  return [...MATERIAS_ESTATICAS].sort((a, b) => b.criado_em.localeCompare(a.criado_em))[0] ?? null;
}
