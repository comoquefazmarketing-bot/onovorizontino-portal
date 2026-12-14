// Agenda de e-mails especiais do Bom dia, Tigre até o fim de dezembro de 2026.
// Cada evento entra como bloco de destaque (e assunto) no e-mail da manhã ou da noite daquele dia.
// Só fatos confirmados: reapresentação em 16/12 (NSC Total) e estreia no Paulistão em 10/01 contra o Corinthians, fora (FPF).
export type EventoNewsletter = {
  dia: string; // AAAA-MM-DD (Brasília)
  momento: 'manha' | 'noite';
  assunto: string;
  titulo: string;
  texto: string;
  cta: { texto: string; link: string };
};

export const AGENDA_NEWSLETTER: EventoNewsletter[] = [
  {
    dia: '2026-12-14', momento: 'noite',
    assunto: '🌙 Faltam 2 dias: o elenco aproveitou as férias assim',
    titulo: 'Contagem para a reapresentação: faltam 2 dias',
    texto: 'Na quarta-feira (16), o elenco do FURIA Novorizontino volta a Novo Horizonte para começar a pré-temporada da primeira Série A da história. Antes disso, veja por onde os jogadores passaram nas férias.',
    cta: { texto: 'Ver as férias do elenco', link: '/noticias/ferias-elenco-furia-novorizontino-disney-orlando-juninho-reapresentacao' },
  },
  {
    dia: '2026-12-15', momento: 'noite',
    assunto: '🌙 Amanhã começa a era FURIA: reapresentação na quarta',
    titulo: 'Amanhã é dia de reapresentação',
    texto: 'O elenco se reapresenta nesta quarta-feira (16) e começa a preparação para a estreia no Paulistão. Veja quem fica, quem chega, quem negocia e quem saiu antes do primeiro treino.',
    cta: { texto: 'Ler o raio-x do mercado', link: '/noticias/raio-x-mercado-furia-novorizontino-2027-reforcos-especulacoes-saidas' },
  },
  {
    dia: '2026-12-16', momento: 'manha',
    assunto: '☀️ Hoje é dia de reapresentação do Tigre',
    titulo: 'Hoje começa a pré-temporada',
    texto: 'O elenco do FURIA Novorizontino se reapresenta hoje em Novo Horizonte. É o primeiro passo da preparação para a estreia contra o Corinthians, em 10 de janeiro. Ao longo do dia, as novidades saem no portal e chegam aqui no seu e-mail.',
    cta: { texto: 'Acompanhar o mercado', link: '/mercado' },
  },
  {
    dia: '2026-12-16', momento: 'noite',
    assunto: '🌙 Primeiro dia de pré-temporada: o resumo',
    titulo: 'O primeiro dia da era FURIA',
    texto: 'A pré-temporada começou. Veja abaixo tudo o que o portal publicou hoje e diga no Vem ou Não Vem quem você quer ver chegando.',
    cta: { texto: 'Votar no Vem ou Não Vem', link: '/tigre-fc/vem-ou-nao-vem' },
  },
  {
    dia: '2026-12-20', momento: 'noite',
    assunto: '🌙 Três semanas para a estreia no Paulistão',
    titulo: 'Faltam 3 semanas para Corinthians x FURIA Novorizontino',
    texto: 'A estreia no Campeonato Paulista é em 10 de janeiro, fora de casa, contra o Corinthians. Confira os oito jogos da primeira fase e já monte o seu time no Tigre FC.',
    cta: { texto: 'Ver a tabela do Paulistão', link: '/tabela' },
  },
  {
    dia: '2026-12-24', momento: 'noite',
    assunto: '🎄 Feliz Natal, Tigre!',
    titulo: 'Feliz Natal, torcida aurinegra',
    texto: 'Foi o ano do título da Série B e do acesso inédito. O Portal O Novorizontino deseja um Natal de paz para você e sua família. Em 2027, a gente segue junto, agora na elite.',
    cta: { texto: 'Relembrar o título da Série B', link: '/noticias/novorizontino-campeao-serie-b-2026-acesso-serie-a' },
  },
  {
    dia: '2026-12-27', momento: 'noite',
    assunto: '🌙 Duas semanas para a estreia: o Tigre está pronto?',
    titulo: 'Faltam 2 semanas para a estreia',
    texto: 'Em 10 de janeiro, o FURIA Novorizontino estreia no Paulistão contra o Corinthians. Veja o elenco 2027, os números de cada jogador e prepare a sua escalação.',
    cta: { texto: 'Conhecer o elenco 2027', link: '/elenco' },
  },
  {
    dia: '2026-12-31', momento: 'noite',
    assunto: '🎆 2026, o ano do acesso. Feliz 2027, Tigre!',
    titulo: 'Obrigado por 2026',
    texto: 'Título da Série B, acesso inédito à elite e o começo da parceria com a FURIA. Que 2027 seja ainda maior. Feliz Ano-Novo de todo o Portal O Novorizontino.',
    cta: { texto: 'Relembrar a campanha do título', link: '/noticias/novorizontino-campeao-serie-b-2026-acesso-serie-a' },
  },
];

export function eventoDo(dia: string, momento: 'manha' | 'noite') {
  return AGENDA_NEWSLETTER.find((e) => e.dia === dia && e.momento === momento) ?? null;
}
