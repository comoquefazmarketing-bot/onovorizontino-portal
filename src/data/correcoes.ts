// Registro público de correções (as matérias não ganham aviso no texto; a transparência fica aqui).
export type Correcao = { data: string; slug: string; titulo: string; oQue: string };
export const CORRECOES: Correcao[] = [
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
