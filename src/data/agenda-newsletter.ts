// Agenda de e-mails especiais do Bom dia, Tigre de dezembro de 2026 até a 3ª rodada do Paulistão (17/01/2027).
// Cada evento entra como bloco de destaque (e assunto) no e-mail da manhã ou da noite daquele dia.
// Só fatos confirmados: reapresentação em 16/12 (NSC Total), Copinha de 2 a 25/01 com a base no grupo 11 em Jaú (FPF),
// estreia no Paulistão em 09/01, às 16h, contra o Corinthians, fora, e 12/01, às 19h, contra o Capivariano, em casa (tabela detalhada da FPF, 22/12).
// Copinha do Tigre (tabela da FPF de 15/12): 04/01 21h Bahia, 07/01 19h XV de Jaú, 10/01 15h Ji-Paraná, no Zezinho Magalhães; 2ª fase 12 e 13/01.
// 3ª rodada do Paulistão: 16/01, 17h, x Red Bull Bragantino, em casa (HBO Max). Textos de 04/01 a 17/01 aprovados pelo Felipe em 29/12.
// Horários de jogo não entram enquanto não forem confirmados. Base: nunca nome de atleta (menores de idade).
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
    texto: 'O elenco se reapresenta nesta quarta-feira (16) e começa a preparação para a estreia no Paulistão. Veja quem tem contrato, quem pode chegar e o que observar no primeiro dia.',
    cta: { texto: 'Ler o guia da reapresentação', link: '/noticias/guia-reapresentacao-furia-novorizontino-16-dezembro-quem-volta-quem-chega' },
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
    assunto: '🌙 Menos de duas semanas para a estreia: o Tigre está pronto?',
    titulo: 'Faltam 13 dias para a estreia',
    texto: 'No sábado, 9 de janeiro, às 16h, o FURIA Novorizontino estreia no Paulistão contra o Corinthians. Veja o elenco 2027, os números de cada jogador e prepare a sua escalação.',
    cta: { texto: 'Conhecer o elenco 2027', link: '/elenco' },
  },
  {
    dia: '2026-12-31', momento: 'noite',
    assunto: '🎆 2026, o ano do acesso. Feliz 2027, Tigre!',
    titulo: 'Obrigado por 2026',
    texto: 'Título da Série B, acesso inédito à elite e o começo da parceria com a FURIA. Que 2027 seja ainda maior. Feliz Ano-Novo de todo o Portal O Novorizontino.',
    cta: { texto: 'Relembrar a campanha do título', link: '/noticias/novorizontino-campeao-serie-b-2026-acesso-serie-a' },
  },
  {
    dia: '2027-01-01', momento: 'manha',
    assunto: '☀️ Feliz 2027! A agenda de janeiro do Tigre',
    titulo: 'Janeiro é mês de estreia',
    texto: 'O ano começa com a base do FURIA Novorizontino na Copinha: a estreia é na segunda-feira (4), às 21h, contra o Bahia, em Jaú. No sábado (9), às 16h, o time principal estreia no Paulistão contra o Corinthians, na Neo Química Arena, e na terça (12), às 19h, faz o primeiro jogo em casa, contra o Capivariano. Confira a tabela completa da primeira fase.',
    cta: { texto: 'Ver a tabela do Paulistão', link: '/tabela' },
  },
  {
    dia: '2027-01-02', momento: 'noite',
    assunto: '🌙 Começou a Copinha: a base do Tigre em Jaú',
    titulo: 'A Copinha começou',
    texto: 'A Copa São Paulo de Futebol Júnior começou hoje e vai até 25 de janeiro. A base do FURIA Novorizontino joga no grupo 11, em Jaú, contra XV de Jaú, Bahia e Ji-Paraná. Acompanhe a cobertura das categorias de base no portal.',
    cta: { texto: 'Acompanhar a base', link: '/assunto/base' },
  },
  {
    dia: '2027-01-03', momento: 'noite',
    assunto: '🌙 Seis dias para a estreia no Paulistão',
    titulo: 'Faltam 6 dias para Corinthians x FURIA Novorizontino',
    texto: 'No próximo sábado, 9 de janeiro, às 16h, o Tigre estreia no Paulistão contra o Corinthians, fora de casa. É a primeira partida oficial com o nome FURIA Novorizontino. Conheça o elenco que vai disputar a temporada.',
    cta: { texto: 'Conhecer o elenco 2027', link: '/elenco' },
  },
  {
    dia: '2027-01-04', momento: 'manha',
    assunto: '☀️ Hoje a base do Tigre estreia na Copinha',
    titulo: 'Copinha: Bahia x FURIA Novorizontino, às 21h',
    texto: 'Começa hoje a campanha da base do FURIA Novorizontino na Copa São Paulo de Futebol Júnior. O primeiro jogo é contra o Bahia, às 21h, no Estádio Zezinho Magalhães, em Jaú, pelo grupo 11. O grupo ainda tem o XV de Jaú e o Ji-Paraná, e os dois primeiros seguem para a segunda fase.',
    cta: { texto: 'Acompanhar a base', link: '/base' },
  },
  {
    dia: '2027-01-05', momento: 'noite',
    assunto: '🌙 Como foi a estreia da base na Copinha',
    titulo: 'Copinha: o primeiro jogo do grupo 11',
    texto: 'A base do FURIA Novorizontino estreou ontem à noite contra o Bahia, em Jaú. Veja no portal como foi o jogo e como ficou o grupo. O próximo compromisso é na quinta-feira (7), às 19h, contra o XV de Jaú, o dono da casa.',
    cta: { texto: 'Ver a cobertura da base', link: '/base' },
  },
  {
    dia: '2027-01-06', momento: 'noite',
    assunto: '🌙 Faltam 3 dias: monte seu time no Tigre FC',
    titulo: 'A 1ª rodada do Tigre FC vem aí',
    texto: 'Sábado, às 16h, tem Corinthians x FURIA Novorizontino. Monte a sua escalação no Tigre FC, escolha o capitão e crave o placar para ganhar pontos extras.',
    cta: { texto: 'Montar meu time', link: '/tigre-fc' },
  },
  {
    dia: '2027-01-07', momento: 'manha',
    assunto: '☀️ Hoje tem Copinha: XV de Jaú x FURIA Novorizontino, às 19h',
    titulo: 'Copinha: segunda rodada do grupo 11',
    texto: 'A base do Tigre volta a campo hoje, às 19h, contra o XV de Jaú, no Estádio Zezinho Magalhães. Enquanto isso, o time principal faz os últimos treinos antes da estreia no Paulistão, no sábado, às 16h, contra o Corinthians.',
    cta: { texto: 'Acompanhar a base', link: '/base' },
  },
  {
    dia: '2027-01-08', momento: 'noite',
    assunto: '🌙 Amanhã é dia de estreia',
    titulo: 'Amanhã: Corinthians x FURIA Novorizontino',
    texto: 'Começa a temporada da primeira Série A da história. Amanhã, às 16h, o Tigre estreia no Paulistão contra o Corinthians, fora de casa. Ainda dá tempo de ajustar a escalação no Tigre FC.',
    cta: { texto: 'Ver a central do jogo', link: '/jogo/paulistao-2027-r1-corinthians' },
  },
  {
    dia: '2027-01-09', momento: 'manha',
    assunto: '☀️ Hoje tem estreia do Tigre no Paulistão',
    titulo: 'Hoje é dia de Corinthians x FURIA Novorizontino',
    texto: 'O primeiro jogo oficial da era FURIA é hoje. Acompanhe o lance a lance ao vivo no portal e confira a sua escalação no Tigre FC antes de a bola rolar.',
    cta: { texto: 'Acompanhar ao vivo', link: '/jogo/paulistao-2027-r1-corinthians' },
  },
  {
    dia: '2027-01-09', momento: 'noite',
    assunto: '🌙 Como foi a estreia do Tigre',
    titulo: 'O resumo da estreia',
    texto: 'Veja abaixo tudo o que o portal publicou sobre a estreia no Paulistão e confira a sua pontuação na 1ª rodada do Tigre FC.',
    cta: { texto: 'Ver minha pontuação', link: '/tigre-fc' },
  },
  {
    dia: '2027-01-10', momento: 'manha',
    assunto: '☀️ Domingo de Copinha: último jogo do grupo, às 15h',
    titulo: 'Copinha: FURIA Novorizontino x Ji-Paraná',
    texto: 'A base do FURIA Novorizontino fecha a primeira fase da Copinha hoje, às 15h, contra o Ji-Paraná, de Rondônia, em Jaú. Os dois melhores do grupo 11 avançam, e a FPF marcou a segunda fase para 12 e 13 de janeiro. Depois da estreia do time principal ontem, é mais um dia de Tigre em campo.',
    cta: { texto: 'Acompanhar a base', link: '/base' },
  },
  {
    dia: '2027-01-11', momento: 'noite',
    assunto: '🌙 Amanhã tem Tigre no Jorjão',
    titulo: 'Amanhã: FURIA Novorizontino x Capivariano',
    texto: 'O primeiro jogo em casa da temporada é amanhã, às 19h, contra o Capivariano, pela 2ª rodada do Paulistão. Escale seu time no Tigre FC para a rodada.',
    cta: { texto: 'Ver a central do jogo', link: '/jogo/paulistao-2027-r2-capivariano' },
  },
  {
    dia: '2027-01-12', momento: 'manha',
    assunto: '☀️ Hoje o Tigre estreia em casa',
    titulo: 'Hoje é dia de FURIA Novorizontino x Capivariano',
    texto: 'Primeiro jogo da temporada no Jorjão, às 19h. Acompanhe o lance a lance ao vivo no portal e confira sua escalação no Tigre FC.',
    cta: { texto: 'Acompanhar ao vivo', link: '/jogo/paulistao-2027-r2-capivariano' },
  },
  {
    dia: '2027-01-12', momento: 'noite',
    assunto: '🌙 Primeiro jogo em casa: o resumo da noite',
    titulo: 'FURIA Novorizontino x Capivariano no Jorjão',
    texto: 'O Tigre fez hoje o primeiro jogo da temporada no Jorge Ismael de Biasi, pela 2ª rodada do Paulistão. Veja no portal o que aconteceu e confira quantos pontos você fez no Tigre FC. No sábado (16) tem mais jogo em casa: Red Bull Bragantino, às 17h.',
    cta: { texto: 'Ver minha pontuação', link: '/tigre-fc' },
  },
  {
    dia: '2027-01-14', momento: 'noite',
    assunto: '🌙 Sábado tem Red Bull Bragantino no Jorjão',
    titulo: 'Faltam 2 dias para FURIA Novorizontino x Red Bull Bragantino',
    texto: 'O terceiro jogo do Tigre no Paulistão é no sábado (16), às 17h, de novo em Novo Horizonte, com transmissão do HBO Max, segundo a tabela da FPF. É a segunda partida seguida em casa, antes de duas viagens: São Bernardo na quarta (20) e Botafogo-SP no sábado (23). Veja a ficha do jogo e se programe para ir ao estádio.',
    cta: { texto: 'Ver a central do jogo', link: '/jogo/paulistao-2027-r3-red-bull-bragantino' },
  },
  {
    dia: '2027-01-15', momento: 'noite',
    assunto: '🌙 Amanhã tem Tigre: feche a escalação no Tigre FC',
    titulo: 'A 3ª rodada do Tigre FC fecha amanhã',
    texto: 'Amanhã, às 17h, o FURIA Novorizontino recebe o Red Bull Bragantino. Escolha os titulares e o capitão no Tigre FC e crave o placar antes de a bola rolar para somar pontos extras.',
    cta: { texto: 'Montar meu time', link: '/tigre-fc' },
  },
  {
    dia: '2027-01-16', momento: 'manha',
    assunto: '☀️ Hoje tem FURIA Novorizontino x Red Bull Bragantino',
    titulo: 'Dia de jogo no Jorjão, às 17h',
    texto: 'O Tigre recebe hoje o Red Bull Bragantino pela 3ª rodada do Paulistão, às 17h, em Novo Horizonte, com transmissão do HBO Max. Acompanhe o lance a lance no portal e confira a sua escalação no Tigre FC antes do início.',
    cta: { texto: 'Acompanhar ao vivo', link: '/jogo/paulistao-2027-r3-red-bull-bragantino' },
  },
  {
    dia: '2027-01-16', momento: 'noite',
    assunto: '🌙 Como foi FURIA Novorizontino x Red Bull Bragantino',
    titulo: 'O resumo da 3ª rodada',
    texto: 'Veja abaixo o que o portal publicou sobre o jogo deste sábado e confira a sua pontuação na 3ª rodada do Tigre FC. Na quarta-feira (20), às 19h, o Tigre visita o São Bernardo.',
    cta: { texto: 'Ver minha pontuação', link: '/tigre-fc' },
  },
  {
    dia: '2027-01-17', momento: 'noite',
    assunto: '🌙 Três rodadas de Paulistão: onde está o Tigre',
    titulo: 'Três jogos feitos, duas viagens pela frente',
    texto: 'Com três rodadas disputadas, confira na tabela como o FURIA Novorizontino está no Paulistão e quem lidera o ranking do Tigre FC. A próxima semana tem duas partidas fora de casa: São Bernardo na quarta (20), às 19h, e Botafogo-SP no sábado (23), às 18h30.',
    cta: { texto: 'Ver a tabela', link: '/tabela' },
  },
];

export function eventoDo(dia: string, momento: 'manha' | 'noite') {
  return AGENDA_NEWSLETTER.find((e) => e.dia === dia && e.momento === momento) ?? null;
}
