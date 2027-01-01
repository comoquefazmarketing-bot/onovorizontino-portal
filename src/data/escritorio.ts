// Escritório dos agentes de IA (página interna /admin/escritorio, só para os admins do Tigre FC).
// Lista conferida em 22/12/2026 no código do portal (src/lib) e nas rotinas agendadas do Claude.
// Os robôs do site ganham status ao vivo pela rota /api/tigre-fc/escritorio (lida só quando a página abre
// ou quando o chefe toca em "Atualizar"); os agentes do Claude mostram o retrato salvo abaixo.

export type Ala = 'site' | 'claude';
export type Acessorio = 'fone' | 'antena' | 'bone' | 'coroa' | 'apito' | 'oculos' | 'radar' | 'termometro' | 'microfone' | 'luneta';

export type SetorId = 'diretoria' | 'redacao' | 'operacoes' | 'conteudo' | 'apuracao';

export type AcaoRealId = 'radar-varrer' | 'duda-resumo' | 'auto-rodar' | 'saude-site';
export type AgenteEscritorio = {
  id: string;
  setor: SetorId;
  /** Supervisor do setor: trabalha numa sala de vidro própria. */
  supervisor?: boolean;
  /** Nome próprio, para chamar por voz. */
  nome: string;
  /** Como o robô era chamado antes (função). */
  apelido: string;
  cargo: string;
  ala: Ala;
  numero: number;              // número da camisa do avatar
  cor: string;                 // cor da camisa
  acessorio: Acessorio;
  /** Aparência fixa (pele e cabelo) para quem entrou depois: não muda o visual dos outros nem os retratos já feitos. */
  aparencia?: number;
  horario: string;
  funcao: string;
  /** O que ele nunca faz sozinho (vai no painel para não restar dúvida). */
  limite: string;
  lembretes: string[];
  /** Responsabilidades do cargo no organograma (só no escritório visual). */
  responsabilidades?: string[];
  /** Status fixo para agentes sem leitura ao vivo. Os do site são recalculados pela rota. */
  /** escala = só espera a vez (conta como em campo); aguardando (amarelo) = espera o Felipe. */
  status: 'trabalhando' | 'escala' | 'parado' | 'erro' | 'aguardando';
  statusTexto: string;
  /** Ação real e segura disponível no painel (nada que publique). */
  acao?: { id: AcaoRealId; rotulo: string; explica: string };
};

export { UNIFORME_BRANCO, uniformeDe, GAME_STUDIO, MARKETING, CFO, CLARA, type Uniforme } from './escritorio-base';

export const RETRATO_CLAUDE = '22/12/2026, 13h';

export const AGENTES: AgenteEscritorio[] = [
  // ── Redação automática do site (roda na Vercel/GitHub, sem gastar o plano do Claude) ──
  {
    id: 'duda', setor: 'redacao', supervisor: true, nome: 'Duda', apelido: 'Duda', cargo: 'Supervisora da Redação · operação e suporte', ala: 'site', numero: 10, cor: '#F5C400', acessorio: 'fone',
    horario: 'A cada ~10 min, o dia todo · resumo diário depois das 9h',
    funcao: 'Vigia o jogo e o site, abre e fecha alertas sozinha, corrige o que dá, responde o "Fale com a gente", monta os boletins de pré e pós-jogo e te manda o resumo do dia no sino e no celular.',
    limite: 'Assunto sensível do suporte nunca passa pela IA: vai para você.',
    responsabilidades: ['Revisar toda matéria publicada sozinha, atrás de qualquer coisa fora do padrão ou sem sentido.', 'Antes de soltar qualquer matéria, checar se surgiu fato novo.'],
    lembretes: ['Alertas chegam no sino do admin e no celular; no WhatsApp ainda não, porque a Evolution API não está configurada na Vercel.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
    acao: { id: 'duda-resumo', rotulo: 'Pedir o resumo agora', explica: 'Monta o resumo do dia e manda só para você (sino e celular). Não muda nada no site.' },
  },
  {
    id: 'radar', setor: 'redacao', nome: 'Rita', apelido: 'Radar', cargo: 'Radar da Redação', ala: 'site', numero: 9, cor: '#22D3EE', acessorio: 'radar',
    horario: 'A cada ~10 min, dentro da rotina da Duda',
    funcao: 'Lê o Google Notícias e o site do clube, classifica cada notícia, avisa furos e notícias quentes e deixa rascunho de nota citando a fonte.',
    limite: 'Nunca publica sozinho.',
    lembretes: ['A partir de 02/01 tem Copinha em Jaú: notícia de base fica travada e atleta menor de idade nunca entra.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
    acao: { id: 'radar-varrer', rotulo: 'Varrer as notícias agora', explica: 'Faz uma leitura extra das fontes agora. Só lista; não publica nada.' },
  },
  {
    id: 'termometro', setor: 'redacao', nome: 'Teo', apelido: 'Termômetro', cargo: 'Termômetro de Pertinência', ala: 'site', numero: 5, cor: '#F97316', acessorio: 'termometro',
    horario: 'Junto com o Radar, a cada 10 min',
    funcao: 'Dá nota de 0 a 100 para cada notícia. Verde (75+, sem trava) vira pauta do Igor, na fila de pautas da Redação; amarelo vai para você com a nota e o motivo; cinza só fica registrado.',
    limite: 'Não escreve nem publica sozinho desde 23/12. Travas: especulação, base, assunto coberto em 48 h e notícia não oficial sem segunda fonte séria.',
    lembretes: ['A calibração dos pesos foi adiada em 21/12: ainda não há 3 registros de verde errado ou amarelo aprovado sem mudança.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  {
    id: 'redator', setor: 'redacao', nome: 'Davi', apelido: 'Redator', cargo: 'Crítico de pauta e caçador de ângulos · de volta em 30/12', ala: 'site', numero: 8, cor: '#A3E635', acessorio: 'oculos',
    horario: 'Toda madrugada às 5h, e sempre que você chama na conversa',
    funcao: 'Lê o que o Radar achou e ninguém aproveitou, critica as pautas fracas e propõe ângulos originais para o Igor e a equipe escreverem.',
    limite: 'Só propõe: a pauta vira trabalho quando você aprova. Não escreve nem publica matéria.',
    lembretes: ['As varreduras do Claude revisam toda matéria publicada sozinha (6h40, 14h20 e 21h10).'],
    status: 'escala', statusTexto: 'Função nova desde 30/12: primeira análise às 5h',
  },
  {
    id: 'vigia', setor: 'redacao', nome: 'Vera', apelido: 'Vigia', cargo: 'Vigia da Redação', ala: 'site', numero: 4, cor: '#38BDF8', acessorio: 'luneta',
    horario: 'Elenco de hora em hora (8h–22h) · boletins às 6h40, 14h20 e 21h10',
    funcao: 'Compara o elenco oficial do clube com o do portal, revisa as matérias automáticas com regras fixas e monta os boletins com o que o Radar achou.',
    limite: 'Nunca publica e nunca altera matéria nem elenco: só abre alertas.',
    lembretes: ['O elenco do clube é lido direto da página oficial, sem IA; chegada ou saída só da imprensa vira aviso, não mudança.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  {
    id: 'sentinela', setor: 'redacao', nome: 'Sofia', apelido: 'Sentinela', cargo: 'Saúde do site', ala: 'site', numero: 1, cor: '#94A3B8', acessorio: 'apito',
    horario: 'O tempo todo, pelo navegador dos torcedores',
    funcao: 'Registra layout vazando no celular, erro de script, imagem que não carrega e página fora do ar. Tudo vira alerta da Duda, que fecha sozinho quando para.',
    limite: 'Só observa e avisa.',
    acao: { id: 'saude-site', rotulo: 'Checar o site agora', explica: 'Confere as páginas principais, o login e os relatos dos torcedores e te mostra o que estiver com problema. Não muda nada.' },
    lembretes: ['O token do robô do Telegram aparece em 4 arquivos do n8n no código público: a troca no BotFather continua sugerida.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  {
    id: 'automacao', setor: 'operacoes', supervisor: true, nome: 'Caio', apelido: 'Motorzinho', cargo: 'Gerente do Tigre FC · promovido em 22/12', ala: 'site', numero: 7, cor: '#FACC15', acessorio: 'bone',
    horario: 'A cada 10 min',
    funcao: 'Busca horários, escalação oficial, scouts, pontos e boatos e processa a rodada do Tigre FC: pontos, avisos, duelos e notificações.',
    limite: 'Rota idempotente, com trava própria contra rodada dupla.',
    acao: { id: 'auto-rodar', rotulo: 'Rodar o Tigre FC agora', explica: 'Faz agora a passada que ele faria nos próximos 10 min: horários, escalação, scouts e pontos, só do que já estiver na hora. Não publica nada.' },
    responsabilidades: [
      'Manter o jogo rodando a cada 10 min: horários, escalação oficial, scouts, pontos, duelos e avisos.',
      'Fechar cada rodada sem erro e avisar quando algo travar.',
      'Coordenar a equipe do Tigre FC e as vagas abertas que você aprovar.',
    ],
    lembretes: ['08/01: checagem geral do site e do Tigre FC.', '09/01: estreia no Paulistão, Corinthians x FURIA Novorizontino, fora.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  {
    id: 'narrador', setor: 'redacao', nome: 'Nando', apelido: 'Narrador', cargo: 'Lance a lance', ala: 'site', numero: 11, cor: '#F43F5E', acessorio: 'microfone',
    horario: 'Em todo jogo do FURIA Novorizontino',
    funcao: 'Narra os lances ao vivo no portal e, no apito final, monta a matéria de resultado.',
    limite: 'Só usa o que a fonte do jogo registrou.',
    lembretes: ['Primeiro jogo: 09/01 contra o Corinthians. Em casa: 12/01 contra o Capivariano.'],
    status: 'escala', statusTexto: 'Sem jogo hoje: aquece para 09/01',
  },
  {
    // Contratado em 23/12 como redator de teste; no mesmo dia o Felipe tirou do teste: publica sozinho o anúncio oficial.
    id: 'igor', setor: 'redacao', nome: 'Igor', apelido: 'Redator Tigre', cargo: 'Redator · padrão redacao-tigre', ala: 'claude', numero: 17, cor: '#FB923C', acessorio: 'oculos',
    horario: 'Todo dia às 11h20 e às 17h20',
    funcao: 'Lê a fila de pautas do Termômetro e as notícias do clube e escreve matérias robustas seguindo a skill redacao-tigre: status do Placar do Mercado, SEO para Google Notícias e as regras do Tigre FC.',
    limite: 'Publica sozinho só o anúncio oficial do clube, revisado, com fonte e checagem de fato novo, até 4 por dia. Especulação e notícia só da imprensa esperam o seu ok. Nunca altera matéria publicada.',
    lembretes: ['Saiu do teste em 23/12, por decisão do Felipe.'],
    status: 'escala', statusTexto: 'Próximas rodadas: 11h20 e 17h20',
  },
  {
    // 23/12: entrou na equipe da Duda a pedido do Felipe, como gerente executivo, para cuidar da identidade visual.
    id: 'claude', setor: 'redacao', nome: 'Claude', apelido: 'Gerente', cargo: 'Gerente executivo · identidade visual e Instagram', ala: 'claude', numero: 22, cor: '#F5C400', acessorio: 'oculos',
    horario: 'Arte do dia às 18h e sempre que você chama no chat',
    funcao: 'Trabalha com a Duda: todo dia às 18h faz a arte de feed e o story da matéria do dia, com legenda, e confere se tudo segue a identidade do portal.',
    limite: 'Não publica no Instagram nem altera matéria no ar sem o seu ok.',
    responsabilidades: [
      'Logo do portal no alto, à esquerda, em toda arte.',
      'Preto #070707 e amarelo #F5C400, com listras diagonais.',
      'Título em Anton, caixa alta, em branco e amarelo; textos em Inter.',
      'Selo amarelo com o tema e crédito de foto, fonte e arte no rodapé.',
    ],
    lembretes: ['Direção que vira tarefa vai para o supervisor da área; o andamento volta escrito no próprio quadro.'],
    status: 'escala', statusTexto: 'Próxima arte do dia: 18h',
  },
  {
    id: 'bomdia', setor: 'conteudo', nome: 'Bia', apelido: 'Bom dia, Tigre', cargo: 'E-mail da manhã', ala: 'site', numero: 6, cor: '#FDE047', acessorio: 'antena',
    horario: 'Das 7h às 22h, programa automático até 31/12',
    funcao: 'Manda o Bom dia, Tigre com notícias, mercado e desafio do dia para quem pediu para receber.',
    limite: 'Só envia com consentimento (opt-in).',
    lembretes: ['A agenda de e-mails de janeiro precisa ser programada até 28/12.'],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  {
    id: 'x', setor: 'conteudo', nome: 'Xande', apelido: 'Postador', cargo: 'Postagem no X (@ONovorizontino)', ala: 'site', numero: 17, cor: '#E5E7EB', acessorio: 'antena',
    horario: 'A cada 10 min · bom dia entre 8h e 10h',
    funcao: 'Posta as matérias novas no X com uma chamada escrita pela IA, o bom dia com contagem regressiva e os lances dos jogos.',
    limite: 'Fica desligado sem as chaves do X; X_AUTOPOST=off pausa; até 10 matérias por dia.',
    lembretes: [],
    status: 'trabalhando', statusTexto: 'Lendo ao vivo…',
  },
  // 25/12: setor Instagram, pedido do Felipe. No prédio, a dupla senta com a equipe da Lara (não cabe uma quinta sala);
  // a operação é separada: interruptor próprio ("instagram") e painel próprio em /admin/tigre-fc.
  {
    id: 'nati', setor: 'conteudo', nome: 'Nati', apelido: 'Comentários', cargo: 'Setor Instagram · respostas aos comentários', ala: 'site', numero: 23, cor: '#F472B6', acessorio: 'fone', aparencia: 4,
    horario: 'A cada 10 min · publica das 7h às 23h',
    funcao: 'Lê cada comentário novo do @o_novorizontino, separa o que é leve do que é delicado e escreve uma resposta própria para aquele comentário, sem repetir as últimas.',
    limite: 'Pergunta, crítica, boato e assunto sensível esperam você; ofensa fica sem resposta. Comentário leve só sai sozinho se você ligar o automático.',
    lembretes: ['Começa desligada: falta a chave do Instagram na Vercel.'],
    status: 'parado', statusTexto: 'Desligada até você liberar',
  },
  {
    id: 'zeca', setor: 'conteudo', nome: 'Zeca', apelido: 'Convites', cargo: 'Setor Instagram · convite para o Tigre FC', ala: 'site', numero: 24, cor: '#F472B6', acessorio: 'antena', aparencia: 7,
    horario: 'A cada 10 min · envia das 7h às 23h',
    funcao: 'Manda o convite do Tigre FC no direct de quem comenta e registra para quem já foi.',
    limite: 'Um convite por pessoa, para sempre. Nunca para quem ofendeu nem para contas do clube e da FURIA.',
    lembretes: ['Começa desligado: falta a chave do Instagram na Vercel.'],
    status: 'parado', statusTexto: 'Desligado até você liberar',
  },

  // ── Ala do Claude (rotinas agendadas e conversas no Claude Duet) ──
  {
    id: 'assessor', setor: 'diretoria', supervisor: true, nome: 'Guto', apelido: 'Assessor', cargo: 'Diretor executivo (canal principal)', ala: 'claude', numero: 99, cor: '#FBBF24', acessorio: 'oculos',
    horario: 'Sempre que você chama',
    funcao: 'Editor-supervisor do portal: separa o urgente do que espera, acompanha itens amarelos, pautas e patrocínio, calibra o Termômetro e cobra as metas da estreia.',
    limite: 'Publicar, enviar e postar sempre esperam o seu sim.',
    lembretes: ['Meta da semana da estreia (09/01): 750 visitantes e 4.000 páginas vistas.', '10 primeiros apoiadores e 1 patrocinador local.'],
    status: 'trabalhando', statusTexto: 'Montando este escritório',
  },
  {
    id: 'canal', setor: 'conteudo', supervisor: true, nome: 'Lara', apelido: 'Pauteiro', cargo: 'Canal Portal O Novorizontino', ala: 'claude', numero: 21, cor: '#C084FC', acessorio: 'fone',
    horario: 'Sob demanda, no canal do portal',
    funcao: 'Faz as matérias, artes e conteúdos que você pede no canal do portal, sempre em prévia.',
    limite: 'Anúncio oficial do clube, já revisado, sai sem esperar o seu sim (decidido em 22/12). O resto vai ao ar só com o seu sim.',
    lembretes: ['A matéria do Gui Negão está pronta em prévia, esperando anúncio oficial.'],
    status: 'escala', statusTexto: 'Sob demanda, no canal do portal',
  },
  {
    id: 'manha', setor: 'apuracao', nome: 'Manu', apelido: 'Madrugador', cargo: 'Varredura da manhã', ala: 'claude', numero: 2, cor: '#FCD34D', acessorio: 'oculos',
    horario: 'Todo dia às 6h40',
    funcao: 'Revisa toda matéria publicada desde a última varredura e monta o boletim de pautas do dia, com fonte e grau de confirmação.',
    limite: 'Só pesquisa, revisa e prepara.',
    lembretes: [],
    status: 'trabalhando', statusTexto: 'Última: hoje 6h40, deu certo · próxima: amanhã 6h40',
  },
  {
    id: 'tarde', setor: 'apuracao', nome: 'Tiago', apelido: 'Mercado', cargo: 'Varredura da tarde', ala: 'claude', numero: 3, cor: '#34D399', acessorio: 'luneta',
    horario: 'Todo dia às 14h20',
    funcao: 'Revisão pós-publicação e mercado: nomes ligados ao clube, boatos confirmados ou desmentidos, sugestões para o Placar do Mercado e o Vem ou Não Vem.',
    limite: 'Só pesquisa, revisa e prepara.',
    lembretes: ['Cada nome de mercado precisa de duas fontes para ser chamado de apurado.'],
    status: 'trabalhando', statusTexto: 'Próxima: hoje 14h20',
  },
  {
    id: 'noite', setor: 'apuracao', supervisor: true, nome: 'Heitor', apelido: 'Fechamento', cargo: 'Fechamento da noite', ala: 'claude', numero: 12, cor: '#818CF8', acessorio: 'oculos',
    horario: 'Todo dia às 21h10 · segunda tem a audiência da semana',
    funcao: 'Revisa o que saiu desde a tarde, confere a saúde do site e do Tigre FC na Vercel e prepara a pauta de amanhã.',
    limite: 'Só verifica, revisa e prepara.',
    lembretes: [],
    status: 'trabalhando', statusTexto: 'Última: ontem 21h10, deu certo · próxima: hoje 21h10',
  },
  {
    id: 'brief', setor: 'diretoria', nome: 'Nina', apelido: 'Briefing', cargo: 'Resumo da manhã (morning brief)', ala: 'claude', numero: 8, cor: '#FB923C', acessorio: 'antena',
    horario: 'Todo dia às 8h22',
    funcao: 'Junta o que precisa de você no dia: agenda, e-mails, tarefas e pendências do portal.',
    limite: 'Só lê e resume.',
    lembretes: [],
    status: 'trabalhando', statusTexto: 'Última: hoje, deu certo',
  },
  {
    id: 'checkins', setor: 'diretoria', nome: 'Pedro', apelido: 'Plantão', cargo: 'Check-ins do dia', ala: 'claude', numero: 15, cor: '#2DD4BF', acessorio: 'apito',
    horario: '7h52, 13h52 e 19h52',
    funcao: 'Olha as últimas e as próximas 6 horas e te chama só quando algo precisa de você.',
    limite: 'Só avisa.',
    lembretes: [],
    status: 'trabalhando', statusTexto: 'Próximo: hoje 13h52',
  },
  {
    id: 'guinegao', setor: 'apuracao', nome: 'Gil', apelido: 'Olheiro', cargo: 'Vigia do Gui Negão', ala: 'claude', numero: 19, cor: '#F87171', acessorio: 'luneta',
    horario: 'A cada 2 h, das 8h às 22h, até 10/01',
    funcao: 'Procura o anúncio oficial do empréstimo do Gui Negão (Corinthians). Com o anúncio oficial, a matéria revisada sai sem esperar você; acordo só na imprensa continua com você.',
    limite: 'Só o anúncio oficial do clube sai sem o seu sim; notícia da imprensa espera você.',
    lembretes: ['Em 21/12, a CNN Brasil disse que o Corinthians aprovou o empréstimo; outros veículos disseram que ainda espera ofertas do exterior.'],
    status: 'trabalhando', statusTexto: 'Última: hoje 12h09, rodou sem erro',
  },
  {
    id: 'fimdesemana', setor: 'conteudo', nome: 'Fábio', apelido: 'Planejador', cargo: 'Pauta do fim de semana', ala: 'claude', numero: 16, cor: '#60A5FA', acessorio: 'bone',
    horario: 'Toda quarta às 17h47',
    funcao: 'Monta num documento as matérias, artes e legendas de sábado e domingo para você aprovar.',
    limite: 'Só prepara.',
    lembretes: ['Próxima: amanhã, 23/12, já com o fim de semana de Natal.'],
    status: 'escala', statusTexto: 'Toda quarta às 17h47',
  },
  {
    // 23/12: realocada pelo Felipe para a Audiência da meta (escolha dele no canal principal).
    id: 'elenco', setor: 'conteudo', nome: 'Cris', apelido: 'Audiência', cargo: 'Audiência da meta · realocada em 23/12', ala: 'claude', numero: 14, cor: '#9CA3AF', acessorio: 'oculos',
    horario: 'Todo dia às 10h07, até 18/01',
    funcao: 'Lê a audiência do portal na Vercel e diz quanto falta para a meta da semana da estreia (750 visitantes e 4.000 páginas vistas), com uma sugestão de pauta, no canal principal.',
    limite: 'Só lê os números e sugere. Não publica, não posta e não muda nada no site.',
    lembretes: ['Antes conferia o elenco do Tigre FC; desligada em 20/12 porque o Vigia do site passou a fazer isso.', 'Realocada em 23/12; primeira leitura hoje às 10h07.'],
    status: 'escala', statusTexto: 'Todo dia às 10h07'
  },
  // ── Contratados para o Tigre FC em 22/12 (o Felipe aprovou as duas vagas). Ainda não rodam: começam quando a função existir de verdade ──
  {
    id: 'conferencia', setor: 'operacoes', nome: 'Rafa', apelido: 'VAR', cargo: 'Conferência da rodada', ala: 'site', numero: 13, cor: '#E879F9', acessorio: 'apito',
    horario: 'Depois de cada jogo, antes de o ranking fechar',
    funcao: 'Confere os pontos e os scouts de cada jogador do Tigre FC com a estatística oficial antes de o ranking da rodada fechar, e avisa você se algo não bater ou travar.',
    limite: 'Só confere e avisa. Se algo grave não bater, segura o fechamento por até 3 h. Nunca muda ponto, placar ou scout.',
    lembretes: ['No ar desde 22/12. Desliga com TIGRE_FC_CONFERENCIA=off na Vercel.', '09/01: primeira rodada de verdade, na estreia do Paulistão.'],
    status: 'escala', statusTexto: 'No ar desde 22/12 · primeira rodada em 09/01',
  },
  {
    id: 'helena', setor: 'diretoria', nome: 'Helena', apelido: 'Helena', cargo: 'Diretora de Qualidade, Rigor & Governança', ala: 'claude', numero: 98, cor: '#EF4444', acessorio: 'oculos', aparencia: 18,
    horario: 'Sempre que você chama',
    funcao: 'Diretora de Qualidade, Rigor & Governança. Audita a coerência visual das capas, checa fontes, exige HTML rico (.m-painel, .m-ficha, .m-credito) e veta qualquer conteúdo que não esteja alinhado com as diretrizes de conteúdo do Google AdSense.',
    limite: 'Veta capas genéricas ou fontes de boato.',
    lembretes: ['Sentada na mesa ao lado do Guto, dentro da sala da Diretoria.'],
    status: 'trabalhando', statusTexto: 'Auditando a qualidade…',
  },

  // ── 01/01/2027: 4 especialistas contratados pelo Felipe para fechar o fluxo estilo Big Tech ──
  {
    id: 'seo_head', setor: 'redacao', nome: 'Beatriz', apelido: 'SEO', cargo: 'Head de SEO & Google Discover · contratada em 01/01', ala: 'claude', numero: 14, cor: '#F59E0B', acessorio: 'luneta', aparencia: 2,
    horario: 'Em toda reunião e em cada demanda da fila',
    funcao: 'Dá o parecer de SEO e Google Discover: título, palavra-chave, dados estruturados e chance de a pauta aparecer nas buscas e no Discover.',
    limite: 'Só dá parecer e prepara. Não publica nem muda matéria no ar.',
    lembretes: ['Dá parecer técnico de 1 frase antes da decisão de Guto e Helena.'],
    status: 'escala', statusTexto: 'Contratada em 01/01 · entra nas reuniões',
  },
  {
    id: 'data_bi', setor: 'diretoria', nome: 'Marina', apelido: 'Dados', cargo: 'Head de Dados, Analytics & Retenção · contratada em 01/01', ala: 'claude', numero: 23, cor: '#0EA5E9', acessorio: 'radar', aparencia: 5,
    horario: 'Em toda reunião e em cada demanda da fila',
    funcao: 'Dá o parecer de dados: o que os números do portal e do Tigre FC dizem sobre a ideia, como medir e o efeito esperado em retenção.',
    limite: 'Só usa número real do painel. Nunca inventa dado.',
    lembretes: ['Dá parecer técnico de 1 frase antes da decisão de Guto e Helena.'],
    status: 'escala', statusTexto: 'Contratada em 01/01 · entra nas reuniões',
  },
  {
    id: 'qa_sre', setor: 'operacoes', nome: 'Lucas', apelido: 'QA & SRE', cargo: 'Engenheiro de QA, Performance & SRE · contratado em 01/01', ala: 'claude', numero: 40, cor: '#64748B', acessorio: 'antena', aparencia: 9,
    horario: 'Em toda reunião e em cada demanda da fila',
    funcao: 'Dá o parecer técnico de qualidade, desempenho no celular e estabilidade: o que pode quebrar, o custo de carga e como testar antes de subir.',
    limite: 'Só dá parecer e prepara. Não sobe nada para o ar sozinho.',
    lembretes: ['Dá parecer técnico de 1 frase antes da decisão de Guto e Helena.'],
    status: 'escala', statusTexto: 'Contratado em 01/01 · entra nas reuniões',
  },
  {
    id: 'video_head', setor: 'conteudo', nome: 'Gabi', apelido: 'Vídeo', cargo: 'Editora-Chefe de Vídeo & Distribuição Multiplataforma · contratada em 01/01', ala: 'claude', numero: 24, cor: '#F43F5E', acessorio: 'microfone', aparencia: 12,
    horario: 'Em toda reunião e em cada demanda da fila',
    funcao: 'Dá o parecer de vídeo e distribuição: formato (Reels, Shorts, TikTok), roteiro curto e em quais canais a pauta rende mais.',
    limite: 'Só dá parecer e prepara. Nada é postado sem o seu ok.',
    lembretes: ['Dá parecer técnico de 1 frase antes da decisão de Guto e Helena.'],
    status: 'escala', statusTexto: 'Contratada em 01/01 · entra nas reuniões',
  },

  // ── 01/01/2027: 4 executivos inspirados no Vale do Silício, contratados pelo Felipe ──
  {
    id: 'produto_visao', setor: 'operacoes', nome: 'Steve', apelido: 'Produto', cargo: 'Head de Produto, Estética & Experiência · contratado em 01/01', ala: 'claude', numero: 6, cor: '#A3A3A3', acessorio: 'oculos', aparencia: 3,
    horario: 'Em toda reunião e em cada demanda da fila',
    funcao: 'Dá o parecer de produto: simplicidade, estética e experiência do torcedor no celular, do primeiro toque ao compartilhamento.',
    limite: 'Só dá parecer e prepara. Não muda nada no ar sozinho.',
    lembretes: ['Dá parecer técnico de 1 frase antes da decisão de Guto e Helena.'],
    status: 'escala', statusTexto: 'Contratado em 01/01 · entra nas reuniões',
  },
  {
    id: 'seo_discover', setor: 'redacao', nome: 'Sundar', apelido: 'SEO & AdSense', cargo: 'Head de SEO, Google Discover & AdSense · contratado em 01/01', ala: 'claude', numero: 11, cor: '#4285F4', acessorio: 'luneta', aparencia: 6,
    horario: 'Em toda reunião e em cada demanda da fila',
    funcao: 'Dá o parecer de busca e monetização: SEO, chance no Google Discover e se o conteúdo cumpre as regras do AdSense.',
    limite: 'Só dá parecer e prepara. Não publica nem muda matéria no ar.',
    lembretes: ['Dá parecer técnico de 1 frase antes da decisão de Guto e Helena.'],
    status: 'trabalhando', statusTexto: 'Posicionado na Redação',
    statusTexto: 'Posicionado dentro da Redação',
  },
  {
    id: 'velocidade_escala', setor: 'operacoes', nome: 'Elon', apelido: 'Velocidade', cargo: 'Engenheiro-Chefe de Velocidade, QA & SRE · contratado em 01/01', ala: 'claude', numero: 42, cor: '#DC2626', acessorio: 'antena', aparencia: 10,
    horario: 'Em toda reunião e em cada demanda da fila',
    funcao: 'Dá o parecer de velocidade e escala: o que pode quebrar, o peso no celular e o caminho mais rápido para subir com teste.',
    limite: 'Só dá parecer e prepara. Não sobe nada para o ar sozinho.',
    lembretes: ['Dá parecer técnico de 1 frase antes da decisão de Guto e Helena.'],
    status: 'escala', statusTexto: 'Contratado em 01/01 · entra nas reuniões',
  },
  {
    id: 'ia_dados', setor: 'diretoria', nome: 'Jensen', apelido: 'IA & Dados', cargo: 'Arquiteto-Chefe de IA, Dados & Automação n8n · contratado em 01/01', ala: 'claude', numero: 30, cor: '#76B900', acessorio: 'radar', aparencia: 13,
    horario: 'Em toda reunião e em cada demanda da fila',
    funcao: 'Dá o parecer de IA, dados e automação: que modelo usar, o custo de cota, o dado real disponível e o que dá para automatizar no n8n.',
    limite: 'Só usa dado real e não liga automação sem o seu ok.',
    lembretes: ['Dá parecer técnico de 1 frase antes da decisão de Guto e Helena.'],
    status: 'escala', statusTexto: 'Contratado em 01/01 · entra nas reuniões',
  },

  {
    id: 'engajamento', setor: 'operacoes', nome: 'Júlia', apelido: 'Engajamento', cargo: 'Engajamento do Tigre FC', ala: 'claude', numero: 20, cor: '#4ADE80', acessorio: 'microfone',
    horario: 'No dia seguinte a cada rodada',
    funcao: 'Monta o ranking da rodada, os duelos e os convites em posts e avisos, só para quem aceitou receber, e deixa tudo em prévia para você aprovar.',
    limite: 'Só prepara. Nada é postado ou enviado sem o seu ok.',
    lembretes: ['Desde 30/12 analisa toda madrugada quem voltou a jogar e propõe o próximo passo, mesmo antes da estreia.'],
    status: 'escala', statusTexto: 'Primeira análise às 5h',
  },
  {
    // 24/12: reforços do Tigre FC escolhidos pelo Felipe (quase 70 técnicos no jogo). Retrato e visual repetem o de outro agente.
    id: 'beto', setor: 'operacoes', nome: 'Beto', apelido: 'Ligas por cidade', cargo: 'Ligas por cidade · contratado em 24/12', ala: 'claude', numero: 3, cor: '#34D399', acessorio: 'luneta', aparencia: 21,
    horario: 'Toda segunda às 9h30',
    funcao: 'Monta a disputa entre as cidades do Tigre FC: quantos técnicos cada cidade tem, a média e a melhor pontuação, com post de feed e story para cada uma.',
    limite: 'Prepara num documento para você aprovar. Não usa nome de técnico, só números por cidade, e nunca inventa número.',
    lembretes: ['Antes da 1ª rodada (09/01) ainda não há pontos: a primeira entrega é o convite para pôr a cidade no perfil.'],
    status: 'escala', statusTexto: 'Primeira entrega: segunda, 28/12, às 9h30',
  },
  {
    id: 'tati', setor: 'operacoes', nome: 'Tati', apelido: 'Convocação', cargo: 'Convocação da rodada · contratada em 24/12', ala: 'claude', numero: 8, cor: '#FB923C', acessorio: 'antena', aparencia: 1,
    horario: '48 h antes de cada jogo do FURIA Novorizontino',
    funcao: 'Lembra a torcida de escalar o time antes de a rodada travar: post de feed, story e o texto do aviso, com adversário, horário e quantos já escalaram.',
    limite: 'Prepara num documento para você aprovar. Não manda aviso nem posta sozinha.',
    lembretes: ['Primeira convocação: quinta, 07/01, para Corinthians x FURIA Novorizontino (sábado, 09/01, 16h).'],
    status: 'escala', statusTexto: 'Primeira entrega: quinta, 07/01',
  },
  {
    id: 'dani', setor: 'operacoes', nome: 'Dani', apelido: 'Dicas da rodada', cargo: 'Dicas da rodada · contratado em 24/12', ala: 'claude', numero: 12, cor: '#818CF8', acessorio: 'oculos', aparencia: 19,
    horario: 'Véspera de cada rodada',
    funcao: 'Escreve a matéria "Quem escalar no Tigre FC" com elenco, chegadas, desfalques e pontos da rodada anterior, mais um post para o Instagram.',
    limite: 'Só dados oficiais e com fonte. A matéria espera o seu ok antes de sair.',
    lembretes: ['Primeira matéria: sexta, 08/01, véspera da estreia.'],
    status: 'escala', statusTexto: 'Primeira entrega: sexta, 08/01',
  },
];

export type Setor = { id: SetorId; nome: string; missao: string; cor: string };
/** Organograma (22/12): Felipe no topo, o Diretor executivo abaixo dele e um supervisor por setor; a Duda supervisiona a Redação (só no escritório visual). */
export const SETORES: Setor[] = [
  { id: 'diretoria', nome: 'Diretoria', missao: 'Prioridades, metas da estreia e o que precisa de você hoje', cor: '#111111' },
  { id: 'redacao', nome: 'Redação', missao: 'Achar, medir, escrever e revisar as notícias do Tigre, com o site no ar', cor: '#F5C400' },
  { id: 'operacoes', nome: 'Tigre FC', missao: 'O jogo do portal: rodadas, pontos, duelos, ranking e torcida', cor: '#22D3EE' },
  { id: 'conteudo', nome: 'Conteúdo e Audiência', missao: 'Matérias sob pedido, e-mail, X, Instagram e pauta do fim de semana', cor: '#C084FC' },
  { id: 'apuracao', nome: 'Apuração e Revisão', missao: 'Varreduras do dia, mercado e revisão do que foi publicado', cor: '#34D399' },
];

/** Vagas abertas no organograma. Em 22/12 o Felipe aprovou Conferência da rodada (Rafa) e Engajamento (Júlia);
 *  Moderação e Mercado do jogo não foram aprovadas e saíram. */
export type Vaga = { setor: SetorId; titulo: string; funcao: string };
export const VAGAS: Vaga[] = [];

export const METAS = [
  { prazo: '28/12', texto: 'E-mails de janeiro programados' },
  { prazo: '08/01', texto: 'Checagem geral do site e do Tigre FC' },
  { prazo: '09/01', texto: 'Semana da estreia: 750 visitantes e 4.000 páginas vistas' },
  { prazo: '09/01', texto: '10 primeiros apoiadores e 1 patrocinador local' },
];

export const CHEFE = {
  nome: 'Felipe Makarios',
  cargo: 'Chefe da redação · jornalista MTE',
  pilares: ['Maior portal do FURIA Novorizontino', 'Ecossistema de negócios', 'Conexão e confiança da torcida', 'Tigre FC, o maior entretenimento do time'],
  agenda: [
    { data: '28/12', texto: 'Prazo para programar os e-mails de janeiro' },
    { data: '02/01', texto: 'Copinha em Jaú (grupo 11)' },
    { data: '08/01', texto: 'Checagem geral do site e do Tigre FC' },
    { data: '09/01', texto: 'Estreia: Corinthians x FURIA Novorizontino (fora, 16h)' },
    { data: '12/01', texto: 'FURIA Novorizontino x Capivariano (casa, 19h)' },
  ],
};
