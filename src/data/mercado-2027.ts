// Placar do Mercado 2027 — chegadas, saídas e negociações do FURIA Novorizontino.
// Atualize aqui a cada novidade: o painel da home e a página /mercado leem este arquivo.
// Regra editorial: só entra o que tem fonte. "status" diz o grau de confirmação.

export type TipoMovimento = 'chegada' | 'saida' | 'negociacao' | 'renovacao';
export type StatusMovimento =
  | 'oficial'          // anunciado pelo clube
  | 'diretoria'        // confirmado pela diretoria à imprensa
  | 'encaminhado'      // apurado por veículo sério, sem anúncio
  | 'negociacao'       // conversa em andamento
  | 'aberto'           // futuro indefinido
  | 'aposentadoria';

export interface Movimento {
  nome: string;
  posicao: string;
  tipo: TipoMovimento;
  status: StatusMovimento;
  /** Para onde vai (saída) ou de onde vem (chegada/negociação). */
  clube?: string;
  detalhe?: string;
  fonte: string;
  /** Matéria do portal sobre o caso. */
  materia?: string;
  data: string; // AAAA-MM-DD da informação
  /** Id em ELENCO_2027 quando há homônimo no elenco (evita mostrar o caso na página do outro jogador). */
  atletaId?: string;
}

export const MERCADO_ATUALIZADO_EM = '2027-01-02';

/** Projeção da diretoria, mostrada enquanto não há chegadas anunciadas. */
export const MERCADO_PROJECAO = { texto: 'A diretoria programa pelo menos dez reforços, alguns já com pré-contrato, segundo o assessor executivo Marcio Flores ao portal.', materia: 'exclusivo-marcio-flores-novorizontino-dez-reforcos-2027' };

export const MERCADO_2027: Movimento[] = [
  // ── Chegadas (mais recentes primeiro)
  { nome: 'Hereda', posicao: 'Lateral-direito', tipo: 'chegada', status: 'oficial', clube: 'CRB', detalhe: '28 anos; 47 jogos, 3 gols e 7 assistências pelo CRB em 2026; contrato não divulgado', fonte: 'FURIA Novorizontino (Instagram e X oficiais, 01/01)', materia: 'hereda-oficial-furia-novorizontino-lateral-direito-ex-crb-2027', data: '2027-01-01' },
  { nome: 'Vinícius', posicao: 'Meia-atacante', tipo: 'chegada', status: 'oficial', clube: 'Náutico', detalhe: '33 anos; artilheiro do Náutico em 2026; chega sem custo após rescisão na CNRD; contrato não divulgado', fonte: 'FURIA Novorizontino (Instagram oficial, 29/12)', materia: 'vinicius-oficial-furia-novorizontino-meia-atacante-artilheiro-nautico', data: '2026-12-29' },
  { nome: 'Neto Moura', posicao: 'Volante', tipo: 'chegada', status: 'oficial', clube: 'Mirassol', detalhe: '30 anos; recordista de jogos do Mirassol; contrato não divulgado', fonte: 'FURIA Novorizontino (Instagram oficial, 21/12)', materia: 'neto-moura-oficial-furia-novorizontino-volante-recordista-mirassol', data: '2026-12-21' },
  { nome: 'Eduardo', posicao: 'Meia', tipo: 'chegada', status: 'oficial', clube: 'Mirassol', detalhe: '37 anos; artilheiro do Mirassol em 2026; campeão da Libertadores 2024; contrato não divulgado', fonte: 'FURIA Novorizontino (anúncio oficial, 22/12)', materia: 'eduardo-oficial-furia-novorizontino-meia-campeao-libertadores-artilheiro-mirassol', data: '2026-12-22' },
  { nome: 'Perotti', posicao: 'Centroavante', tipo: 'chegada', status: 'oficial', clube: 'Sport', detalhe: '29 anos; pré-contrato para 2027 e 2028', fonte: 'FURIA Novorizontino (X e site oficial, 16/12)', materia: 'perotti-acerta-furia-novorizontino-atacante-sport', data: '2026-12-16' },
  { nome: 'Kauan Alemão', posicao: 'Zagueiro', tipo: 'chegada', status: 'oficial', clube: 'Athletico-PR', detalhe: 'Volta de empréstimo e integra o elenco 2027', fonte: 'FURIA Novorizontino (site oficial, 16/12)', data: '2026-12-16' },
  { nome: 'Marcelo Hermes', posicao: 'Lateral-esquerdo', tipo: 'chegada', status: 'oficial', clube: 'Criciúma', detalhe: '31 anos; contrato não divulgado', fonte: 'FURIA Novorizontino (Itatiaia, 15/12)', materia: 'marcelo-hermes-furia-novorizontino-2027', data: '2026-12-15' },
  { nome: 'Lucas Ribeiro', posicao: 'Zagueiro', tipo: 'chegada', status: 'oficial', clube: 'Goiás', detalhe: '27 anos; contrato não divulgado', fonte: 'FURIA Novorizontino (Mais Goiás e Itatiaia, 15/12)', materia: 'furia-novorizontino-quatro-reforcos-oficiais-serie-a-2027-quem-sao-o-que-falta', data: '2026-12-15', atletaId: 'lucas-ribeiro-zagueiro' },
  { nome: 'Carlos Eduardo', posicao: 'Atacante', tipo: 'chegada', status: 'oficial', clube: 'Mirassol', detalhe: '30 anos; pré-contrato, vínculo não divulgado', fonte: 'FURIA Novorizontino', materia: 'carlos-eduardo-oficial-furia-novorizontino-atacante', data: '2026-12-14' },
  { nome: 'Jefferson Maciel', posicao: 'Zagueiro', tipo: 'chegada', status: 'oficial', clube: 'Avaí', detalhe: '23 anos, 1,92 m; contrato até 2028', fonte: 'FURIA Novorizontino', materia: 'jefferson-maciel-oficial-furia-novorizontino-zagueiro', data: '2026-12-14' },

  // ── Renovações (quem fica)
  { nome: 'Matheus Bianqui', posicao: 'Meia', tipo: 'renovacao', status: 'oficial', detalhe: 'Fica em definitivo até dez/2029; o Coritiba mantém um percentual dos direitos', fonte: 'oGol (renovação confirmada pelo clube, 28/12) e Bem Paraná (22/12)', materia: 'elenco-furia-novorizontino-2027-quem-fica-quem-chega-o-que-falta', data: '2026-12-28' },
  { nome: 'Ronald Barcellos', posicao: 'Atacante', tipo: 'renovacao', status: 'oficial', detalhe: 'Renovou; duração não divulgada', fonte: 'FURIA Novorizontino (site oficial, 16/12)', data: '2026-12-16' },
  { nome: 'Léo Naldi', posicao: 'Volante', tipo: 'renovacao', status: 'oficial', detalhe: 'Comprado do Vitória; renovou até 2029', fonte: 'FURIA Novorizontino (redes oficiais, 14/12)', materia: 'leo-naldi-compra-definitiva-renova-ate-2029-novorizontino', data: '2026-12-14' },
  { nome: 'Sander', posicao: 'Lateral-esquerdo', tipo: 'renovacao', status: 'oficial', detalhe: 'Renovou até o fim de 2027', fonte: 'FURIA Novorizontino (Agenda do Poder, 15/12)', data: '2026-11-30' },
  { nome: 'Madson', posicao: 'Lateral-direito', tipo: 'renovacao', status: 'oficial', detalhe: 'Renovou para 2027', fonte: 'FURIA Novorizontino (Agenda do Poder, 15/12)', data: '2026-11-30' },

  // ── Em negociação / em aberto
  { nome: 'Gui Negão', posicao: 'Atacante', tipo: 'negociacao', status: 'negociacao', clube: 'Corinthians', detalhe: 'Empréstimo; o Tigre tem prioridade, segundo o Bolavip. Inter e Göztepe também interessados; nada assinado', fonte: 'Bolavip e ESPN (19/12); Diário do Grande ABC (20/12)', materia: 'gui-negao-prioridade-furia-novorizontino-opcao-compra-inter-goztepe', data: '2026-12-20' },
  { nome: 'Patrick', posicao: 'Zagueiro', tipo: 'saida', status: 'oficial', clube: 'São Paulo', detalhe: 'Transferência definitiva; contrato com o São Paulo até 31/12/2029; cerca de €1 milhão em duas parcelas, segundo o ge', fonte: 'São Paulo (site oficial) e FURIA Novorizontino (Instagram oficial), 02/01', materia: 'patrick-despedida-furia-novorizontino-homenagem-sao-paulo-oficial-2029', data: '2027-01-02' },
  { nome: 'Yago Felipe', posicao: 'Meio-campista', tipo: 'negociacao', status: 'negociacao', clube: 'Chapecoense', detalhe: 'Encaminhado, segundo o ogol; livre no mercado e sem anúncio do clube', fonte: 'ogol', materia: 'yago-felipe-furia-novorizontino-2027', data: '2026-12-08' },
  { nome: 'David Braga', posicao: 'Atacante', tipo: 'negociacao', status: 'negociacao', clube: 'Remo', detalhe: 'Conversas entre os clubes em andamento; contrato com o Remo até 2027', fonte: 'O Liberal', data: '2026-12-11' },

  // ── Saídas (mais recentes primeiro)
  { nome: 'Rômulo', posicao: 'Meia-atacante', tipo: 'saida', status: 'diretoria', clube: 'Palmeiras', detalhe: 'Fim do empréstimo; volta ao Palmeiras, dono do contrato', fonte: 'Edgard Montemor, executivo, no site do clube (18/12)', materia: 'romulo-futuro-novorizontino-palmeiras-fluminense', data: '2026-12-18' },
  { nome: 'Robson', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', detalhe: 'Não houve acordo financeiro para renovar', fonte: 'Edgard Montemor, executivo, no site do clube (18/12)', materia: 'reapresentacao-furia-novorizontino-quarta-16-carlos-eduardo-jefferson-maciel-leo-naldi', data: '2026-12-18' },
  { nome: 'Nicolas Careca', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', clube: 'Ceará', detalhe: 'Anunciado pelo Ceará em 04/12, contrato até dez/2027', fonte: 'Placar e Ceará (Diário do Nordeste)', materia: 'mercado-carlao-nicolas-careca-ceara', data: '2026-12-05' },
  { nome: 'Hélio Borges', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', clube: 'Santa Cruz', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Carlão', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', detalhe: 'Saída confirmada pela diretoria (Placar). Destino Ceará só segundo a imprensa cearense (O Povo, 01/12); sem anúncio', fonte: 'Placar e O Povo', materia: 'mercado-carlao-nicolas-careca-ceara', data: '2026-12-05' },
  { nome: 'Alvariño', posicao: 'Defensor', tipo: 'saida', status: 'diretoria', clube: 'Botafogo-SP', fonte: 'Placar', materia: 'ivan-alvarino-se-despede-do-novorizontino', data: '2026-12-05' },
  { nome: 'Carlinhos', posicao: 'Zagueiro', tipo: 'saida', status: 'diretoria', clube: 'Noroeste', detalhe: 'Fim de empréstimo', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Diego Mathias', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', clube: 'Noroeste', detalhe: 'Fim de empréstimo', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Maykon Jesus', posicao: 'Lateral-esquerdo', tipo: 'saida', status: 'diretoria', clube: 'Atlético-MG', detalhe: 'Fim de empréstimo', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Vinícius Paiva', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Titi Ortiz', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Jhilmar Lora', posicao: 'Lateral-direito', tipo: 'saida', status: 'diretoria', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Marlon', posicao: 'Meio-campista', tipo: 'saida', status: 'diretoria', detalhe: 'Despediu-se após quatro temporadas', fonte: 'Esperança FM', materia: 'marlon-se-despede-do-novorizontino', data: '2026-12-01' },
  { nome: 'Renato Palm', posicao: 'Zagueiro', tipo: 'saida', status: 'aposentadoria', detalhe: 'Encerrou a carreira', fonte: 'Anúncio do jogador', materia: 'balanco-contratos-elenco-novorizontino-2027', data: '2026-11-25' },
];

export const ROTULO_STATUS: Record<StatusMovimento, string> = {
  oficial: 'Oficial',
  diretoria: 'Confirmado',
  encaminhado: 'Encaminhado',
  negociacao: 'Em negociação',
  aberto: 'Em aberto',
  aposentadoria: 'Aposentadoria',
};

// ── Especulações e nomes citados
// Aba separada do placar: nomes que circularam (imprensa, redes, torcida) SEM confirmação.
// Sempre diga de onde veio o nome e o que o portal apurou. Nunca trate como contratação.
export interface Especulacao {
  id: string;            // a-z0-9- (usado na votação da torcida)
  nome: string;
  posicao: string;
  origem: string;        // onde o nome surgiu
  apuracao: string;      // o que o portal apurou
  materia?: string;
  data: string;
}

export const ESPECULACOES_2027: Especulacao[] = [
  { id: 'moises', nome: 'Moisés', posicao: 'Atacante', origem: 'ge (13/12)', apuracao: 'Novorizontino é um dos quatro clubes que consultaram o Santos; sem proposta formal', materia: 'moises-santos-novorizontino-sondagem-vitoria-fortaleza-juventude', data: '2026-12-13' },
  { id: 'carlos-eduardo', nome: 'Carlos Eduardo', posicao: 'Atacante', origem: 'Perfil Transferências 24h', apuracao: 'Confirmado: anunciado pelo clube em 14/12', materia: 'mercado-novorizontino-vinicius-nautico-carlos-eduardo-mirassol', data: '2026-12-10' },
  { id: 'patrick-de-paula', nome: 'Patrick de Paula', posicao: 'Meio-campista', origem: 'Perfil de torcida nas redes', apuracao: 'Sem confirmação do clube ou da imprensa', materia: 'checagem-patrick-de-paula-reinaldo-bolasie-novorizontino', data: '2026-12-02' },
  { id: 'reinaldo', nome: 'Reinaldo', posicao: 'Lateral-esquerdo', origem: 'Perfil de torcida nas redes', apuracao: 'Sem confirmação do clube ou da imprensa', materia: 'checagem-patrick-de-paula-reinaldo-bolasie-novorizontino', data: '2026-12-02' },
  { id: 'bolasie', nome: 'Bolasie', posicao: 'Atacante', origem: 'Perfil de torcida nas redes', apuracao: 'Sem confirmação do clube ou da imprensa', materia: 'checagem-patrick-de-paula-reinaldo-bolasie-novorizontino', data: '2026-12-02' },
];

/** Card do "mistério" na aba de especulações. Apague ou troque quando o nome for revelado. */
export const MISTERIO_MERCADO = {
  titulo: 'Quem é o jogador de "nome"?',
  texto: 'A diretoria quer trazer um reforço de peso, mas sem mexer no vestiário, segundo o assessor executivo Marcio Flores ao portal. Quem você traria?',
  materia: 'exclusivo-marcio-flores-novorizontino-dez-reforcos-2027',
};
