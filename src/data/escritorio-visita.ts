// Modo visita (/escritorio): tudo o que o visitante recebe sobre a equipe. Texto institucional, escrito à parte de
// src/data/escritorio.ts (que é interno e não pode ser importado aqui). Os ids e a "aparencia" repetem os da equipe,
// para bonecos e retratos serem os mesmos.
import type { AgenteEscritorio, SetorId } from './escritorio';

export type Visitado = Pick<AgenteEscritorio, 'id' | 'setor' | 'supervisor' | 'nome' | 'cargo' | 'numero' | 'cor' | 'acessorio' | 'aparencia'> & { baloes: string[] };

export const SETORES_VISITA: { id: SetorId; nome: string; cor: string; faz: string }[] = [
  { id: 'diretoria', nome: 'Diretoria', cor: '#111111', faz: 'Define prioridades, cuida do planejamento e conecta redação, jogo e mídia.' },
  { id: 'redacao', nome: 'Redação', cor: '#F5C400', faz: 'Acha, confere, escreve e revisa as notícias do FURIA Novorizontino.' },
  { id: 'operacoes', nome: 'Tigre FC', cor: '#22D3EE', faz: 'Mantém o fantasy game da torcida: rodadas, pontos, duelos e rankings.' },
  { id: 'conteudo', nome: 'Conteúdo e Audiência', cor: '#C084FC', faz: 'Leva o portal para o e-mail, o X e o Instagram e escuta a torcida.' },
  { id: 'apuracao', nome: 'Apuração e Revisão', cor: '#34D399', faz: 'Acompanha o mercado da bola e revisa o que foi publicado.' },
];

export const EQUIPE_VISITA: Visitado[] = [
  { id: 'assessor', setor: 'diretoria', supervisor: true, nome: 'Guto', cargo: 'Direção executiva', numero: 99, cor: '#FBBF24', acessorio: 'oculos', aparencia: 0, baloes: ['Alinhando as prioridades do dia...'] },
  { id: 'brief', setor: 'diretoria', nome: 'Nina', cargo: 'Briefing da manhã', numero: 8, cor: '#FB923C', acessorio: 'antena', aparencia: 1, baloes: ['Preparando o briefing da equipe...'] },
  { id: 'checkins', setor: 'diretoria', nome: 'Pedro', cargo: 'Plantão', numero: 15, cor: '#2DD4BF', acessorio: 'apito', aparencia: 2, baloes: ['Conferindo a agenda da equipe...'] },
  { id: 'duda', setor: 'redacao', supervisor: true, nome: 'Duda', cargo: 'Editora-Chefe', numero: 10, cor: '#F5C400', acessorio: 'fone', aparencia: 3, baloes: ['Revisando a pauta da Redação...', 'Monitorando notícias do FURIA Novorizontino...'] },
  { id: 'radar', setor: 'redacao', nome: 'Rita', cargo: 'Radar de notícias', numero: 9, cor: '#22D3EE', acessorio: 'radar', aparencia: 4, baloes: ['Monitorando notícias do FURIA Novorizontino...'] },
  { id: 'termometro', setor: 'redacao', nome: 'Teo', cargo: 'Pertinência das pautas', numero: 5, cor: '#F97316', acessorio: 'termometro', aparencia: 5, baloes: ['Medindo a relevância das pautas...'] },
  { id: 'vigia', setor: 'redacao', nome: 'Vera', cargo: 'Revisão e elenco', numero: 4, cor: '#38BDF8', acessorio: 'luneta', aparencia: 7, baloes: ['Conferindo o elenco do Tigre...'] },
  { id: 'sentinela', setor: 'redacao', nome: 'Sofia', cargo: 'Produto & Tecnologia', numero: 1, cor: '#94A3B8', acessorio: 'apito', aparencia: 8, baloes: ['Testando o portal no celular...'] },
  { id: 'narrador', setor: 'redacao', nome: 'Nando', cargo: 'Lance a lance', numero: 11, cor: '#F43F5E', acessorio: 'microfone', aparencia: 9, baloes: ['Aquecendo a voz para o próximo jogo...'] },
  { id: 'igor', setor: 'redacao', nome: 'Igor', cargo: 'Redator', numero: 17, cor: '#FB923C', acessorio: 'oculos', aparencia: 10, baloes: ['Escrevendo a próxima matéria...'] },
  { id: 'claude', setor: 'redacao', nome: 'Claude', cargo: 'Identidade visual', numero: 22, cor: '#F5C400', acessorio: 'oculos', aparencia: 8, baloes: ['Ajustando a arte do dia...'] },
  { id: 'automacao', setor: 'operacoes', supervisor: true, nome: 'Caio', cargo: 'Diretor de Games · Tigre FC', numero: 7, cor: '#FACC15', acessorio: 'bone', aparencia: 11, baloes: ['Preparando a próxima rodada do Tigre FC...'] },
  { id: 'conferencia', setor: 'operacoes', nome: 'Rafa', cargo: 'Conferência da rodada', numero: 13, cor: '#E879F9', acessorio: 'apito', aparencia: 12, baloes: ['Conferindo as regras de pontuação...'] },
  { id: 'engajamento', setor: 'operacoes', nome: 'Júlia', cargo: 'Engajamento', numero: 20, cor: '#4ADE80', acessorio: 'microfone', aparencia: 13, baloes: ['Criando ideias para os duelos da torcida...'] },
  { id: 'beto', setor: 'operacoes', nome: 'Beto', cargo: 'Ligas por cidade', numero: 3, cor: '#34D399', acessorio: 'luneta', aparencia: 21, baloes: ['Organizando as ligas por cidade...'] },
  { id: 'tati', setor: 'operacoes', nome: 'Tati', cargo: 'Convocação da rodada', numero: 8, cor: '#FB923C', acessorio: 'antena', aparencia: 1, baloes: ['Montando a convocação da torcida...'] },
  { id: 'dani', setor: 'operacoes', nome: 'Dani', cargo: 'Dicas da rodada', numero: 12, cor: '#818CF8', acessorio: 'oculos', aparencia: 19, baloes: ['Estudando quem escalar na rodada...'] },
  { id: 'canal', setor: 'conteudo', supervisor: true, nome: 'Lara', cargo: 'Coordenação de conteúdo', numero: 21, cor: '#C084FC', acessorio: 'fone', aparencia: 14, baloes: ['Planejando os conteúdos da semana...'] },
  { id: 'bomdia', setor: 'conteudo', nome: 'Bia', cargo: 'Bom dia, Tigre', numero: 6, cor: '#FDE047', acessorio: 'antena', aparencia: 15, baloes: ['Escolhendo os destaques do Bom dia, Tigre...'] },
  { id: 'x', setor: 'conteudo', nome: 'Xande', cargo: 'Portal no X', numero: 17, cor: '#E5E7EB', acessorio: 'antena', aparencia: 16, baloes: ['Escrevendo a chamada da matéria...'] },
  { id: 'nati', setor: 'conteudo', nome: 'Nati', cargo: 'Comunidade no Instagram', numero: 23, cor: '#F472B6', acessorio: 'fone', aparencia: 4, baloes: ['Pensando em novas conversas com a torcida...'] },
  { id: 'zeca', setor: 'conteudo', nome: 'Zeca', cargo: 'Convites do Tigre FC', numero: 24, cor: '#F472B6', acessorio: 'antena', aparencia: 7, baloes: ['Desenhando um convite para o Tigre FC...'] },
  { id: 'fimdesemana', setor: 'conteudo', nome: 'Fábio', cargo: 'Pauta do fim de semana', numero: 16, cor: '#60A5FA', acessorio: 'bone', aparencia: 17, baloes: ['Montando a pauta do fim de semana...'] },
  { id: 'elenco', setor: 'conteudo', nome: 'Cris', cargo: 'Audiência', numero: 14, cor: '#9CA3AF', acessorio: 'oculos', aparencia: 18, baloes: ['Analisando os temas preferidos da torcida...'] },
  { id: 'noite', setor: 'apuracao', supervisor: true, nome: 'Heitor', cargo: 'Fechamento', numero: 12, cor: '#818CF8', acessorio: 'oculos', aparencia: 19, baloes: ['Revisando o que foi publicado...'] },
  { id: 'manha', setor: 'apuracao', nome: 'Manu', cargo: 'Apuração da manhã', numero: 2, cor: '#FCD34D', acessorio: 'oculos', aparencia: 20, baloes: ['Checando as fontes do dia...'] },
  { id: 'tarde', setor: 'apuracao', nome: 'Tiago', cargo: 'Mercado da bola', numero: 3, cor: '#34D399', acessorio: 'luneta', aparencia: 21, baloes: ['Cruzando fontes do mercado da bola...'] },
  { id: 'guinegao', setor: 'apuracao', nome: 'Gil', cargo: 'Olheiro', numero: 19, cor: '#F87171', acessorio: 'luneta', aparencia: 22, baloes: ['De olho nos anúncios oficiais...'] },
];

/** Os especialistas dos dois mezaninos e o CFO. */
export const ESPECIALISTAS: { id: string; nome: string; cor: string; titulo: string; baloes: string[] }[] = [
  { id: 'gs-design', nome: 'Kenji', cor: '#EF4444', titulo: 'Game Design & Física WebGL', baloes: ['Simulando física de faltas no Tigre FC...', 'Calibrando o goleiro do Pênalti no Jorjão...'] },
  { id: 'gs-arte', nome: 'Chloe', cor: '#EC4899', titulo: 'Arte, Branding & 3D', baloes: ['Iluminando o Jorjão em 3D...', 'Refinando as cartas do Tigre FC...'] },
  { id: 'gs-liveops', nome: 'Marcus', cor: '#22D3EE', titulo: 'Sistemas & Live-Ops', baloes: ['Balanceando as missões da temporada...', 'Otimizando o jogo para o celular...'] },
  { id: 'mkt-exposicao', nome: 'Maya', cor: '#B829FF', titulo: 'Exposição & Valor de Mídia', baloes: ['Calculando alcance de mídia...'] },
  { id: 'mkt-conversao', nome: 'Léo', cor: '#22C55E', titulo: 'Conversão & Horários de Pico', baloes: ['Estudando os horários de pico da torcida...'] },
  { id: 'mkt-contas', nome: 'Breno', cor: '#F5C400', titulo: 'Inteligência de Mídia & Métricas', baloes: ['Desenhando uma nova ativação para parceiros...'] },
  { id: 'cfo', nome: 'Victor', cor: '#10B981', titulo: 'Diretoria Financeira', baloes: ['Planejando os próximos passos do projeto...'] },
  { id: 'clara', nome: 'Clara', cor: '#F5B800', titulo: 'Secretária Executiva', baloes: ['Organizando a agenda da diretoria...', 'Arquivando os documentos do dia...'] },
];

const apresenta = (prefixo: string) => ESPECIALISTAS.filter((e) => e.id.startsWith(prefixo)).map((e) => `${e.nome}: ${e.titulo}`).join(' · ');

/** Passeio da câmera: ela para em cada lugar e a legenda explica. "id" é a vista da cena 3D. */
export const PASSEIO: { id: string; nome: string; faz: string }[] = [
  { id: 'geral', nome: 'O escritório inteiro', faz: 'Redação, estúdio de games e inteligência de mídia no mesmo andar.' },
  { id: 'studio', nome: 'Game Studio', faz: `O laboratório dos jogos do Tigre FC. ${apresenta('gs-')}` },
  ...SETORES_VISITA.filter((s) => s.id === 'redacao' || s.id === 'operacoes'),
  { id: 'marketing', nome: 'Marketing & Hype', faz: `Onde marcas, dados e torcida se encontram. ${apresenta('mkt-')}` },
  ...SETORES_VISITA.filter((s) => s.id === 'conteudo' || s.id === 'apuracao'),
  { id: 'cfo', nome: 'Diretoria Financeira', faz: 'A sala onde cada plano é pesado antes de sair do papel. Victor dirige as finanças e Clara cuida da agenda e dos documentos.' },
];
