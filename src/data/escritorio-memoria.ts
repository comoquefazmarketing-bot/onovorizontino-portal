// Memória e habilidades da equipe do escritório (23/12, a pedido do Felipe).
// É usada de verdade: entra no contexto da IA que responde às direções na hora (src/lib/escritorio-fila.ts) e é lida pela
// tarefa agendada do Claude antes de executar. O repositório é público: aqui só entra o que pode ser público
// (nada de contrato, valor, contato, senha ou dado de torcedor).

export type Fato = { tema: 'clube' | 'calendario' | 'regra' | 'marca' | 'jogo' | 'audiencia'; texto: string; em: string };

export const MEMORIA: Fato[] = [
  { tema: 'clube', em: '26/11/2026', texto: 'O clube se chama FURIA Novorizontino desde a parceria de 26/11/2026. Textos históricos mantêm o nome da época. O portal continua O Novorizontino: mídia independente, sem vínculo com o clube ou com a FURIA.' },
  { tema: 'clube', em: '14/11/2026', texto: 'Vice-campeão paulista e campeão da Série B em 2026. Joga a Série A pela primeira vez em 2027. Técnico: Enderson Moreira. Casa: Jorjão, em Novo Horizonte.' },
  { tema: 'calendario', em: '22/12/2026', texto: 'Tabela detalhada da FPF: 09/01 (sáb, 16h) Corinthians, fora, na Neo Química Arena; 12/01 (ter, 19h) Capivariano, Jorjão; 16/01 (sáb, 17h) Red Bull Bragantino, Jorjão; 20/01 (qua, 19h) São Bernardo, fora; 23/01 (sáb, 18h30) Botafogo-SP, fora; 30/01 (sáb, 16h) Portuguesa, Jorjão; 07/02 (dom, 15h) Juventus, fora; 14/02 (dom, 20h30) São Paulo, Jorjão. A data antiga, 10/01, não vale mais.' },
  { tema: 'calendario', em: '20/12/2026', texto: 'Série A: estreia em casa contra o Coritiba, em 27 ou 28 de janeiro. Copinha em Jaú: 04/01 Bahia, 07/01 XV de Jaú, 10/01 Ji-Paraná.' },
  { tema: 'regra', em: '23/12/2026', texto: 'Informação nova vira matéria nova; matéria publicada não é alterada sem o ok do Felipe. Antes de soltar, checar se surgiu fato novo e se outra conversa já publicou o assunto.' },
  { tema: 'regra', em: '22/12/2026', texto: 'Anúncio oficial do clube, já revisado, pode sair sem esperar o Felipe. Especulação e notícia só da imprensa esperam o ok dele e sempre levam a fonte.' },
  { tema: 'regra', em: '23/12/2026', texto: 'Nunca nome ou foto de menor de idade; nunca nome ou telefone de print de WhatsApp; nenhum e-mail sem consentimento; nunca inventar dado. Negociação em andamento se escreve no futuro. Matéria robusta, com análise marcada como opinião, sempre com a fonte das imagens e das informações.' },
  { tema: 'regra', em: '23/12/2026', texto: 'Em tema crítico sobre o clube, tom neutro e título suave.' },
  { tema: 'marca', em: '23/12/2026', texto: 'Arte: logo do tigre no alto à esquerda, fundo #070707 com listras diagonais, amarelo #F5C400, título em Anton caixa alta em duas cores, texto em Inter, selo amarelo com o tema, atletas recortados e crédito no rodapé. Arte simples, repetida ou só com legenda sobre print é recusada.' },
  { tema: 'jogo', em: '23/12/2026', texto: 'Tigre FC: diversão em primeiro lugar; tudo fácil, prático e rápido, sem barreira de entrada. Cara de game, não de site. Sem aposta, sem prêmio em dinheiro. Não usar a palavra "viciado".' },
  { tema: 'audiencia', em: '23/12/2026', texto: 'Meta da semana da estreia: 750 visitantes e 4.000 páginas vistas. Em 23/12 a semana já tinha 762 visitantes e 2.528 páginas: o que falta agora é página por visita, não visitante.' },
  { tema: 'audiencia', em: '23/12/2026', texto: 'No Instagram, o que mais alcançou até aqui foi bastidor com mistério (2.652 contas) e projeção do Jorjão (2.641). Anúncio de reforço sozinho alcançou de 158 a 658.' },
  { tema: 'marca', em: '30/12/2026', texto: 'Argumento comercial (Breno e Victor): em dezembro de 2026, o Meczyki.pl, site esportivo da Polônia, ouviu o Portal O Novorizontino ao lado do UOL numa reportagem sobre o FURIA Novorizontino. Para o comércio de Novo Horizonte: "Sua marca no portal da cidade que a imprensa da Europa procurou para entender o Tigre." Não dizer "fonte oficial" nem "maior portal da Polônia": o portal é independente e foi ouvido como voz da torcida. Selo nas páginas Sobre e Anuncie.' },
];

/** Habilidades de cada um: o que ele domina e o padrão que precisa cumprir. */
export const HABILIDADES: Record<string, string[]> = {
  duda: ['Triagem: separa pergunta, tarefa e decisão do chefe', 'Revisão de matéria: data, nome, número, fonte e crédito', 'Suporte ao torcedor pelas regras oficiais do jogo'],
  radar: ['Leitura de Google Notícias, Bing e site do clube', 'Filtro do Grêmio gaúcho e de notícia repetida', 'Alerta de furo com o link da fonte'],
  termometro: ['Nota de pertinência de 0 a 100', 'Trava para especulação, base e assunto repetido em 48 h'],
  redator: ['Crítica de pauta: o que falta ouvir e o que já foi dito', 'Ângulo original para notícia que ninguém aproveitou'],
  vigia: ['Comparação do elenco oficial com o do portal', 'Revisão por regras fixas e boletins do dia'],
  sentinela: ['Erro de script, imagem quebrada e layout vazando no celular', 'Checagem das páginas principais e do login'],
  narrador: ['Lance a lance pela fonte do jogo', 'Matéria de resultado no apito final'],
  igor: ['Título de 55 a 75 caracteres para Google Notícias', 'Status do Placar do Mercado: Oficial, Confirmado, Encaminhado, Em negociação, Especulação', 'Dados estruturados NewsArticle e checagem de fato novo'],
  claude: ['Direção de arte no padrão do portal, com recorte de atleta', 'Legenda que puxa comentário com fato checado', 'Desenvolvimento do site e do Tigre FC', 'Som, impacto e ritmo de jogo no navegador'],
  automacao: ['Escalação oficial, scouts e fechamento de rodada', 'Rotina que pode repetir sem estragar o que já foi feito'],
  conferencia: ['Conferência de pontos contra a estatística oficial', 'Segura o ranking quando algo grave não bate'],
  engajamento: ['Ranking da rodada em arte e texto', 'Convite para duelo e retorno na rodada seguinte'],
  canal: ['Matéria sob pedido, do ângulo à capa', 'Pauta nas brechas que os grandes não cobrem'],
  bomdia: ['Assunto de e-mail que abre', 'Envio só para quem pediu'],
  x: ['Chamada curta com gancho', 'Contagem regressiva e dia de jogo'],
  fimdesemana: ['Grade de matérias e posts de sábado e domingo'],
  elenco: ['Leitura de audiência da Vercel', 'Pauta de continuação a partir do que trouxe gente'],
  noite: ['Fechamento: revisão do dia, saúde do site e pauta de amanhã'],
  manha: ['Revisão do que saiu na madrugada e boletim com grau de confirmação'],
  tarde: ['Apuração de mercado com duas fontes'],
  guinegao: ['Acompanhamento de um caso só, até o anúncio oficial'],
  assessor: ['Prioridade: o que é urgente e o que espera', 'Cobrança das metas da estreia'],
  brief: ['Resumo do que precisa do Felipe no dia'],
  checkins: ['Aviso só quando algo depende do Felipe'],
};

export const memoriaTexto = () => MEMORIA.map((m) => `- [${m.tema}, ${m.em}] ${m.texto}`).join('\n');
