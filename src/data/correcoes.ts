// Registro público de correções (as matérias não ganham aviso no texto; a transparência fica aqui).
export type Correcao = { data: string; slug: string; titulo: string; oQue: string };
export const CORRECOES: Correcao[] = [
  {
    data: '2026-12-24',
    slug: 'retrospectiva-2026-novorizontino-ano-do-acesso-mes-a-mes',
    titulo: 'Retrospectiva 2026: do vice paulista ao título da Série B, o ano em que o Tigre chegou à elite',
    oQue: 'A matéria dizia que a estreia no Paulistão seria em 10 de janeiro, data da tabela básica. A tabela detalhada da FPF, divulgada em 22 de dezembro, marcou o jogo para 9 de janeiro. O texto foi corrigido.',
  },
  {
    data: '2026-12-21',
    slug: 'kauan-alemao-volta-furia-novorizontino-titulo-copa-parana-athletico',
    titulo: 'Kauan Alemão volta ao FURIA Novorizontino campeão da Copa Paraná: "Pronto para novas oportunidades"',
    oQue: 'A matéria dizia que a entrevista de Kauan Alemão ao ge foi publicada no domingo (21). O dia 21 de dezembro é uma segunda-feira. O texto foi corrigido.',
  },
  {
    data: '2026-12-21',
    slug: 'neto-moura-oficial-furia-novorizontino-volante-recordista-mirassol',
    titulo: 'Oficial: FURIA Novorizontino anuncia Neto Moura, volante recordista de jogos do Mirassol',
    oQue: 'A matéria dizia que o anúncio saiu na noite de domingo (21). O dia 21 de dezembro é uma segunda-feira. Também dizia que o Mirassol disputava três competições em 2026; foram quatro: Paulistão, Brasileirão, Copa do Brasil e Libertadores. O texto foi corrigido.',
  },
  {
    data: '2026-12-20',
    slug: 'eduardo-neto-moura-mirassol-furia-novorizontino-encaminhados',
    titulo: 'Do rival para o Tigre: FURIA Novorizontino encaminha Eduardo, artilheiro do Mirassol, e Neto Moura, recordista de jogos do vizinho',
    oQue: 'A matéria dizia que as informações foram publicadas na quinta-feira (18). O dia 18 de dezembro é uma sexta-feira. O texto foi corrigido.',
  },
  {
    data: '2026-12-14',
    slug: 'raio-x-mercado-furia-novorizontino-2027-reforcos-especulacoes-saidas',
    titulo: 'Raio-X do mercado: quem fica, quem chega, quem negocia e quem sai do FURIA Novorizontino para a Série A',
    oQue: 'A matéria dizia que o atacante David Braga pretende se reapresentar ao Remo na quarta-feira (17). O dia 17 de dezembro é uma quinta-feira. O texto foi corrigido.',
  },
  {
    data: '2026-12-13',
    slug: 'raio-x-mercado-furia-novorizontino-2027-reforcos-especulacoes-saidas',
    titulo: 'Raio-X do mercado: quem fica, quem chega, quem negocia e quem sai do FURIA Novorizontino para a Série A',
    oQue: 'A matéria dizia que a reapresentação do elenco, em 16 de dezembro, seria numa terça-feira, a dois dias da publicação. O dia 16 é uma quarta-feira, três dias depois. O texto foi corrigido.',
  },
];
