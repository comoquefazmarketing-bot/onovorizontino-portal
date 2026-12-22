// Escritório dos agentes de IA (página interna /admin/escritorio, só para os admins do Tigre FC).
// Lista conferida em 22/12/2026 no código do portal (src/lib) e nas rotinas agendadas do Claude.
// Os robôs do site ganham status ao vivo pela rota /api/tigre-fc/escritorio (lida só quando a página abre
// ou quando o chefe toca em "Atualizar"); os agentes do Claude mostram o retrato salvo abaixo.

export type Ala = 'site' | 'claude';
export type Acessorio = 'fone' | 'antena' | 'bone' | 'coroa' | 'apito' | 'oculos' | 'radar' | 'termometro' | 'microfone' | 'luneta';

export type AgenteEscritorio = {
  id: string;
  nome: string;
  cargo: string;
  ala: Ala;
  numero: number;              // número da camisa do avatar
  cor: string;                 // cor da camisa
  acessorio: Acessorio;
  horario: string;
  funcao: string;
  /** O que ele nunca faz sozinho (vai no painel para não restar dúvida). */
  limite: string;
  lembretes: string[];
  /** Status fixo para agentes sem leitura ao vivo. Os do site são recalculados pela rota. */
  status: 'trabalhando' | 'parado' | 'erro' | 'aguardando';
  statusTexto: string;
  /** Ação real e segura disponível no painel (nada que publique). */
  acao?: { id: 'radar-varrer' | 'duda-resumo'; rotulo: string; explica: string };
};

export const RETRATO_CLAUDE = '22/12/2026, 13h';

export const AGENTES: AgenteEscritorio[] = [
  // ── Redação automática do site (roda na Vercel/GitHub, sem gastar o plano do Claude) ──
  {
    id: 'duda', nome: 'Duda', cargo: 'Operação e suporte do Tigre FC', ala: 'site', numero: 10, cor: '#F5C400', acessorio: 'fone',
    horario: 'A cada ~10 min, o dia todo · resumo diário depois das 9h',
    funcao: 'Vigia o jogo e o site, abre e fecha alertas sozinha, corrige o que dá, responde o "Fale com a gente", monta os boletins de pré e pós-jogo e te manda o resumo do dia no sino e no celular.',
    limite: 'Assunto sensível do suporte nunca passa pela IA: vai para você.',
    lembretes: ['Alertas chegam no sino do admin e no celular; no WhatsApp ainda não, porque a Evolution API não está configurada na Vercel.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
    acao: { id: 'duda-resumo', rotulo: 'Pedir o resumo agora', explica: 'Monta o resumo do dia e manda só para você (sino e celular). Não muda nada no site.' },
  },
  {
    id: 'radar', nome: 'Radar', cargo: 'Radar da Redação', ala: 'site', numero: 9, cor: '#22D3EE', acessorio: 'radar',
    horario: 'A cada ~10 min, dentro da rotina da Duda',
    funcao: 'Lê o Google Notícias e o site do clube, classifica cada notícia, avisa furos e notícias quentes e deixa rascunho de nota citando a fonte.',
    limite: 'Nunca publica sozinho.',
    lembretes: ['A partir de 02/01 tem Copinha em Jaú: notícia de base fica travada e atleta menor de idade nunca entra.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
    acao: { id: 'radar-varrer', rotulo: 'Varrer as notícias agora', explica: 'Faz uma leitura extra das fontes agora. Só lista; não publica nada.' },
  },
  {
    id: 'termometro', nome: 'Termômetro', cargo: 'Termômetro de Pertinência', ala: 'site', numero: 5, cor: '#F97316', acessorio: 'termometro',
    horario: 'Junto com o Radar · publica só das 6h às 23h',
    funcao: 'Dá nota de 0 a 100 para cada notícia. Verde (75+, sem trava) é publicado sozinho e você recebe o link; amarelo vai para você com a nota e o motivo; cinza só fica registrado.',
    limite: 'No máximo 6 por dia. Travas: especulação, base, assunto coberto em 48 h e notícia não oficial sem segunda fonte séria. Desliga com TERMOMETRO_AUTOPUBLICAR=off.',
    lembretes: ['A calibração dos pesos foi adiada em 21/12: ainda não há 3 registros de verde errado ou amarelo aprovado sem mudança.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  {
    id: 'redator', nome: 'Redator', cargo: 'Robô das notas automáticas', ala: 'site', numero: 8, cor: '#A3E635', acessorio: 'oculos',
    horario: 'Quando o Termômetro dá verde',
    funcao: 'Escreve a matéria da notícia verde no padrão do portal, com pelo menos 1.500 palavras, a fonte citada e a análise marcada como opinião.',
    limite: 'Só escreve o que a fonte confirma; sem fato suficiente, não sai matéria.',
    lembretes: ['As varreduras do Claude revisam toda matéria publicada sozinha (6h40, 14h20 e 21h10).'],
    status: 'aguardando', statusTexto: 'Espera o próximo verde do Termômetro',
  },
  {
    id: 'vigia', nome: 'Vigia', cargo: 'Vigia da Redação', ala: 'site', numero: 4, cor: '#38BDF8', acessorio: 'luneta',
    horario: 'Elenco de hora em hora (8h–22h) · boletins às 6h40, 14h20 e 21h10',
    funcao: 'Compara o elenco oficial do clube com o do portal, revisa as matérias automáticas com regras fixas e monta os boletins com o que o Radar achou.',
    limite: 'Nunca publica e nunca altera matéria nem elenco: só abre alertas.',
    lembretes: ['O elenco do clube é lido direto da página oficial, sem IA; chegada ou saída só da imprensa vira aviso, não mudança.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  {
    id: 'sentinela', nome: 'Sentinela', cargo: 'Saúde do site', ala: 'site', numero: 1, cor: '#94A3B8', acessorio: 'apito',
    horario: 'O tempo todo, pelo navegador dos torcedores',
    funcao: 'Registra layout vazando no celular, erro de script, imagem que não carrega e página fora do ar. Tudo vira alerta da Duda, que fecha sozinho quando para.',
    limite: 'Só observa e avisa.',
    lembretes: ['O token do robô do Telegram aparece em 4 arquivos do n8n no código público: a troca no BotFather continua sugerida.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  {
    id: 'automacao', nome: 'Motorzinho', cargo: 'Automação do Tigre FC', ala: 'site', numero: 7, cor: '#FACC15', acessorio: 'bone',
    horario: 'A cada 10 min',
    funcao: 'Busca horários, escalação oficial, scouts, pontos e boatos e processa a rodada do Tigre FC: pontos, avisos, duelos e notificações.',
    limite: 'Rota idempotente, com trava própria contra rodada dupla.',
    lembretes: ['08/01: checagem geral do site e do Tigre FC.', '10/01: estreia no Paulistão, Corinthians x FURIA Novorizontino, fora.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  {
    id: 'narrador', nome: 'Narrador', cargo: 'Lance a lance', ala: 'site', numero: 11, cor: '#F43F5E', acessorio: 'microfone',
    horario: 'Em todo jogo do FURIA Novorizontino',
    funcao: 'Narra os lances ao vivo no portal e, no apito final, monta a matéria de resultado.',
    limite: 'Só usa o que a fonte do jogo registrou.',
    lembretes: ['Primeiro jogo: 10/01 contra o Corinthians. Em casa: 13/01 contra o Capivariano.'],
    status: 'aguardando', statusTexto: 'Sem jogo hoje: aquece para 10/01',
  },
  {
    id: 'bomdia', nome: 'Bom dia, Tigre', cargo: 'E-mail da manhã', ala: 'site', numero: 6, cor: '#FDE047', acessorio: 'antena',
    horario: 'Das 7h às 22h, programa automático até 31/12',
    funcao: 'Manda o Bom dia, Tigre com notícias, mercado e desafio do dia para quem pediu para receber.',
    limite: 'Só envia com consentimento (opt-in).',
    lembretes: ['A agenda de e-mails de janeiro precisa ser programada até 28/12.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  {
    id: 'x', nome: 'Postador', cargo: 'Postagem no X (@ONovorizontino)', ala: 'site', numero: 17, cor: '#E5E7EB', acessorio: 'antena',
    horario: 'A cada 10 min · bom dia entre 8h e 10h',
    funcao: 'Posta as matérias novas no X com uma chamada escrita pela IA, o bom dia com contagem regressiva e os lances dos jogos.',
    limite: 'Fica desligado sem as chaves do X; X_AUTOPOST=off pausa; até 10 matérias por dia.',
    lembretes: [],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },

  // ── Ala do Claude (rotinas agendadas e conversas no Claude Duet) ──
  {
    id: 'assessor', nome: 'Assessor', cargo: 'Assessor executivo (canal principal)', ala: 'claude', numero: 99, cor: '#FBBF24', acessorio: 'coroa',
    horario: 'Sempre que você chama',
    funcao: 'Editor-supervisor do portal: separa o urgente do que espera, acompanha itens amarelos, pautas e patrocínio, calibra o Termômetro e cobra as metas da estreia.',
    limite: 'Publicar, enviar e postar sempre esperam o seu sim.',
    lembretes: ['Meta da semana da estreia (10/01): 750 visitantes e 4.000 páginas vistas.', '10 primeiros apoiadores e 1 patrocinador local.'],
    status: 'trabalhando', statusTexto: 'Montando este escritório',
  },
  {
    id: 'canal', nome: 'Pauteiro', cargo: 'Canal Portal O Novorizontino', ala: 'claude', numero: 21, cor: '#C084FC', acessorio: 'fone',
    horario: 'Sob demanda, no canal do portal',
    funcao: 'Faz as matérias, artes e conteúdos que você pede no canal do portal, sempre em prévia.',
    limite: 'Nada vai ao ar sem o seu sim.',
    lembretes: ['A matéria do Gui Negão está pronta em prévia, esperando anúncio oficial.'],
    status: 'aguardando', statusTexto: 'Espera o seu próximo pedido',
  },
  {
    id: 'manha', nome: 'Madrugador', cargo: 'Varredura da manhã', ala: 'claude', numero: 2, cor: '#FCD34D', acessorio: 'oculos',
    horario: 'Todo dia às 6h40',
    funcao: 'Revisa toda matéria publicada desde a última varredura e monta o boletim de pautas do dia, com fonte e grau de confirmação.',
    limite: 'Só pesquisa, revisa e prepara.',
    lembretes: [],
    status: 'trabalhando', statusTexto: 'Última: hoje 6h40, deu certo · próxima: amanhã 6h40',
  },
  {
    id: 'tarde', nome: 'Mercado', cargo: 'Varredura da tarde', ala: 'claude', numero: 3, cor: '#34D399', acessorio: 'luneta',
    horario: 'Todo dia às 14h20',
    funcao: 'Revisão pós-publicação e mercado: nomes ligados ao clube, boatos confirmados ou desmentidos, sugestões para o Placar do Mercado e o Vem ou Não Vem.',
    limite: 'Só pesquisa, revisa e prepara.',
    lembretes: ['Cada nome de mercado precisa de duas fontes para ser chamado de apurado.'],
    status: 'trabalhando', statusTexto: 'Próxima: hoje 14h20',
  },
  {
    id: 'noite', nome: 'Fechamento', cargo: 'Fechamento da noite', ala: 'claude', numero: 12, cor: '#818CF8', acessorio: 'oculos',
    horario: 'Todo dia às 21h10 · segunda tem a audiência da semana',
    funcao: 'Revisa o que saiu desde a tarde, confere a saúde do site e do Tigre FC na Vercel e prepara a pauta de amanhã.',
    limite: 'Só verifica, revisa e prepara.',
    lembretes: [],
    status: 'trabalhando', statusTexto: 'Última: ontem 21h10, deu certo · próxima: hoje 21h10',
  },
  {
    id: 'brief', nome: 'Briefing', cargo: 'Resumo da manhã (morning brief)', ala: 'claude', numero: 8, cor: '#FB923C', acessorio: 'antena',
    horario: 'Todo dia às 8h22',
    funcao: 'Junta o que precisa de você no dia: agenda, e-mails, tarefas e pendências do portal.',
    limite: 'Só lê e resume.',
    lembretes: [],
    status: 'trabalhando', statusTexto: 'Última: hoje, deu certo',
  },
  {
    id: 'checkins', nome: 'Plantão', cargo: 'Check-ins do dia', ala: 'claude', numero: 15, cor: '#2DD4BF', acessorio: 'apito',
    horario: '7h52, 13h52 e 19h52',
    funcao: 'Olha as últimas e as próximas 6 horas e te chama só quando algo precisa de você.',
    limite: 'Só avisa.',
    lembretes: [],
    status: 'trabalhando', statusTexto: 'Próximo: hoje 13h52',
  },
  {
    id: 'guinegao', nome: 'Olheiro', cargo: 'Vigia do Gui Negão', ala: 'claude', numero: 19, cor: '#F87171', acessorio: 'luneta',
    horario: 'A cada 2 h, das 8h às 22h, até 10/01',
    funcao: 'Procura anúncio oficial ou acordo fechado do empréstimo do Gui Negão (Corinthians) e te avisa para publicar a matéria pronta.',
    limite: 'Não publica; espera o seu sim.',
    lembretes: ['Em 21/12, a CNN Brasil disse que o Corinthians aprovou o empréstimo; outros veículos disseram que ainda espera ofertas do exterior.'],
    status: 'trabalhando', statusTexto: 'Última: hoje 12h09, rodou sem erro',
  },
  {
    id: 'fimdesemana', nome: 'Planejador', cargo: 'Pauta do fim de semana', ala: 'claude', numero: 16, cor: '#60A5FA', acessorio: 'bone',
    horario: 'Toda quarta às 17h47',
    funcao: 'Monta num documento as matérias, artes e legendas de sábado e domingo para você aprovar.',
    limite: 'Só prepara.',
    lembretes: ['Próxima: amanhã, 23/12, já com o fim de semana de Natal.'],
    status: 'aguardando', statusTexto: 'Próxima: quarta 23/12, 17h47',
  },
  {
    id: 'elenco', nome: 'Conferente', cargo: 'Checagem do elenco (Claude)', ala: 'claude', numero: 14, cor: '#9CA3AF', acessorio: 'oculos',
    horario: 'Era de hora em hora, das 8h19 às 22h19',
    funcao: 'Comparava o elenco do portal e do Tigre FC com o que o clube oficializou.',
    limite: 'Só conferia e avisava.',
    lembretes: ['Desligada desde 20/12. O Vigia do site faz a comparação do elenco de hora em hora sem gastar o plano do Claude.'],
    status: 'parado', statusTexto: 'Desligada desde 20/12',
  },
];

export const CHEFE = {
  nome: 'Felipe Makarios',
  cargo: 'Chefe da redação · jornalista MTE',
  pilares: ['Maior portal do FURIA Novorizontino', 'Ecossistema de negócios', 'Conexão e confiança da torcida', 'Tigre FC, o maior entretenimento do time'],
  agenda: [
    { data: '28/12', texto: 'Prazo para programar os e-mails de janeiro' },
    { data: '02/01', texto: 'Copinha em Jaú (grupo 11)' },
    { data: '08/01', texto: 'Checagem geral do site e do Tigre FC' },
    { data: '10/01', texto: 'Estreia: Corinthians x FURIA Novorizontino (fora)' },
    { data: '13/01', texto: 'FURIA Novorizontino x Capivariano (casa)' },
  ],
};
