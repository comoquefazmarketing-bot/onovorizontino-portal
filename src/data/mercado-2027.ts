// Placar do Mercado 2027 — chegadas, saídas e negociações do FURIA Novorizontino.
// Atualize aqui a cada novidade: o painel da home e a página /mercado leem este arquivo.
// Regra editorial: só entra o que tem fonte. "status" diz o grau de confirmação.

export type TipoMovimento = 'chegada' | 'saida' | 'negociacao';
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
}

export const MERCADO_ATUALIZADO_EM = '2026-12-14';

/** Projeção da diretoria, mostrada enquanto não há chegadas anunciadas. */
export const MERCADO_PROJECAO = { texto: 'A diretoria programa pelo menos dez reforços, alguns já com pré-contrato, segundo o assessor executivo Marcio Flores ao portal.', materia: 'exclusivo-marcio-flores-novorizontino-dez-reforcos-2027' };

export const MERCADO_2027: Movimento[] = [
  // ── Em negociação / em aberto
  { nome: 'Vinícius', posicao: 'Atacante', tipo: 'negociacao', status: 'negociacao', clube: 'Náutico', detalhe: 'Interesse confirmado pelo presidente; primeiro contato, nada fechado', fonte: 'Lance! (entrevista a Tharcys Michel)', materia: 'mercado-novorizontino-vinicius-nautico-carlos-eduardo-mirassol', data: '2026-12-10' },
  { nome: 'Perotti', posicao: 'Centroavante', tipo: 'negociacao', status: 'encaminhado', clube: 'Sport', detalhe: '29 anos; livre após o fim do vínculo com a Chapecoense', fonte: 'Lucas Rossaffa (MeuSport)', materia: 'perotti-acerta-furia-novorizontino-atacante-sport', data: '2026-12-14' },
  { nome: 'Carlos Eduardo', posicao: 'Atacante', tipo: 'chegada', status: 'oficial', clube: 'Mirassol', detalhe: '30 anos; pré-contrato, vínculo não divulgado', fonte: 'FURIA Novorizontino', materia: 'carlos-eduardo-oficial-furia-novorizontino-atacante', data: '2026-12-14' },
  { nome: 'Jefferson Maciel', posicao: 'Zagueiro', tipo: 'chegada', status: 'oficial', clube: 'Avaí', detalhe: '23 anos, 1,92 m; contrato até 2028', fonte: 'FURIA Novorizontino', materia: 'jefferson-maciel-oficial-furia-novorizontino-zagueiro', data: '2026-12-14' },
  { nome: 'Marcelo Hermes', posicao: 'Lateral-esquerdo', tipo: 'negociacao', status: 'negociacao', clube: 'Criciúma', detalhe: 'Encaminhado; já se despediu da torcida do Criciúma', fonte: 'Lance e Itatiaia', materia: 'marcelo-hermes-furia-novorizontino-2027', data: '2026-12-08' },
  { nome: 'Yago Felipe', posicao: 'Meio-campista', tipo: 'negociacao', status: 'negociacao', clube: 'Chapecoense', detalhe: 'Encaminhado; livre no mercado', fonte: 'ogol', materia: 'yago-felipe-furia-novorizontino-2027', data: '2026-12-08' },
  { nome: 'Hereda', posicao: 'Lateral-direito', tipo: 'negociacao', status: 'negociacao', clube: 'CRB', detalhe: 'Contratação encaminhada', fonte: 'ge, Placar e Lucas Rossafa', materia: 'hereda-acerta-com-furia-novorizontino-2027', data: '2026-12-05' },
  { nome: 'David Braga', posicao: 'Atacante', tipo: 'negociacao', status: 'negociacao', clube: 'Remo', detalhe: 'Conversas entre os clubes em andamento; contrato com o Remo até 2027', fonte: 'O Liberal', data: '2026-12-11' },
  { nome: 'Rômulo', posicao: 'Meia-atacante', tipo: 'negociacao', status: 'aberto', detalhe: 'Do Palmeiras; empréstimo termina em dezembro', fonte: 'ESPN e The Football', materia: 'romulo-futuro-novorizontino-palmeiras-fluminense', data: '2026-12-01' },

  // ── Saídas
  { nome: 'Nicolas Careca', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', clube: 'Ceará', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Hélio Borges', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', clube: 'Santa Cruz', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Carlão', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', detalhe: 'Encaminhado com o Ceará, segundo a imprensa cearense', fonte: 'Placar', materia: 'mercado-carlao-nicolas-careca-ceara', data: '2026-12-05' },
  { nome: 'Alvariño', posicao: 'Defensor', tipo: 'saida', status: 'diretoria', clube: 'Botafogo-SP', fonte: 'Placar', materia: 'ivan-alvarino-se-despede-do-novorizontino', data: '2026-12-05' },
  { nome: 'Carlinhos', posicao: 'Zagueiro', tipo: 'saida', status: 'diretoria', clube: 'Noroeste', detalhe: 'Fim de empréstimo', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Diego Mathias', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', clube: 'Noroeste', detalhe: 'Fim de empréstimo', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Maykon Jesus', posicao: 'Lateral-esquerdo', tipo: 'saida', status: 'diretoria', clube: 'Atlético-MG', detalhe: 'Fim de empréstimo', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Vinícius Paiva', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Titi Ortiz', posicao: 'Atacante', tipo: 'saida', status: 'diretoria', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Jhilmar Lora', posicao: 'Lateral-direito', tipo: 'saida', status: 'diretoria', fonte: 'Placar', materia: 'novorizontino-confirma-saida-de-10-jogadores', data: '2026-12-05' },
  { nome: 'Marlon', posicao: 'Meio-campista', tipo: 'saida', status: 'encaminhado', detalhe: 'Fim de ciclo após quatro temporadas', fonte: 'Esperança FM', materia: 'marlon-se-despede-do-novorizontino', data: '2026-12-01' },
  { nome: 'Renato Palm', posicao: 'Zagueiro', tipo: 'saida', status: 'aposentadoria', detalhe: 'Encerrou a carreira', fonte: 'Anúncio do jogador', materia: 'balanco-contratos-elenco-novorizontino-2027', data: '2026-11-25' },
];

export const ROTULO_STATUS: Record<StatusMovimento, string> = {
  oficial: 'Oficial',
  diretoria: 'Confirmado',
  encaminhado: 'Confirmado',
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
  { id: 'robson', nome: 'Robson', posicao: 'Atacante', origem: 'Perfil @transferencias_dofut (14/12)', apuracao: 'Perfil diz que não houve acordo para renovar; contrato vai até 31/12/2026 e a imprensa vinha informando que a diretoria negocia a permanência (Bolavip, 12/12). Sem posição oficial do clube', data: '2026-12-14' },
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
