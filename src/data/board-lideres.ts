// Os quatro líderes da Reunião Executiva. "agente" é quem se levanta na cena 3D (o Breno trabalha no mezanino, sem boneco móvel).
import type { SetorId } from '@/data/escritorio';

export const LIDERES = [
  { id: 'editor', nome: 'Duda', cargo: 'Editora-Chefe', cor: '#F5C400', agente: 'duda', setor: 'redacao' as SetorId,
    foco: 'notícia, credibilidade, ângulo da pauta, ritmo de publicação e audiência do portal' },
  { id: 'games', nome: 'Caio', cargo: 'Diretor de Games / Tigre FC', cor: '#22D3EE', agente: 'automacao', setor: 'operacoes' as SetorId,
    foco: 'o fantasy Tigre FC: missões, minigames, ligas, retorno diário e novos torcedores' },
  { id: 'marketing', nome: 'Breno', cargo: 'Diretor de Marketing', cor: '#B829FF', agente: null, setor: 'conteudo' as SetorId,
    foco: 'patrocinadores, ativações comerciais, Instagram e formas de monetizar sem incomodar o torcedor' },
  { id: 'tech', nome: 'Sofia', cargo: 'Líder de Produto e Tech', cor: '#34D399', agente: 'sentinela', setor: 'redacao' as SetorId,
    foco: 'produto, viabilidade técnica, esforço, desempenho no celular e o que dá para lançar primeiro' },
] as const;
/** Especialistas que entram no debate cruzado e podem ficar responsáveis por uma ideia. "agente" recebe a tarefa no quadro. */
export const CONVIDADOS = [
  { id: 'kenji', nome: 'Kenji', cargo: 'Head de Game Design', cor: '#EF4444', agente: 'automacao', setor: 'operacoes' as SetorId, foco: 'mecânica e diversão dos minigames' },
  { id: 'chloe', nome: 'Chloe', cargo: 'Diretora de Arte e 3D', cor: '#EC4899', agente: 'automacao', setor: 'operacoes' as SetorId, foco: 'direção de arte, marca e experiência 3D' },
  { id: 'marcus', nome: 'Marcus', cargo: 'Sistemas e Live-Ops', cor: '#6366F1', agente: 'automacao', setor: 'operacoes' as SetorId, foco: 'retenção, temporadas e desempenho' },
  { id: 'maya', nome: 'Maya', cargo: 'Exposição e EMV', cor: '#D946EF', agente: null, setor: 'conteudo' as SetorId, foco: 'exposição e valor equivalente de mídia' },
  { id: 'leo', nome: 'Léo', cargo: 'Conversão e Pico', cor: '#22C55E', agente: null, setor: 'conteudo' as SetorId, foco: 'cliques e horários de pico' },
] as const;
/** 01/01/2027: especialistas que dão o parecer técnico de 1 frase (escuta setorial) antes de Guto + Helena decidirem. */
export const ESPECIALISTAS = [
  { id: 'seo_head', nome: 'Beatriz', cargo: 'Head de SEO & Google Discover', cor: '#F59E0B', agente: 'seo_head', setor: 'redacao' as SetorId, foco: 'SEO, Google Discover e busca orgânica' },
  { id: 'data_bi', nome: 'Marina', cargo: 'Head de Dados, Analytics & Retenção', cor: '#0EA5E9', agente: 'data_bi', setor: 'diretoria' as SetorId, foco: 'métricas reais, medição e retenção' },
  { id: 'qa_sre', nome: 'Lucas', cargo: 'Engenheiro de QA, Performance & SRE', cor: '#64748B', agente: 'qa_sre', setor: 'operacoes' as SetorId, foco: 'qualidade, desempenho no celular e estabilidade' },
  { id: 'produto_visao', nome: 'Steve', cargo: 'Head de Produto, Estética & Experiência', cor: '#A3A3A3', agente: 'produto_visao', setor: 'operacoes' as SetorId, foco: 'simplicidade, estética e experiência no celular' },
  { id: 'seo_discover', nome: 'Sundar', cargo: 'Head de SEO, Google Discover & AdSense', cor: '#4285F4', agente: 'seo_discover', setor: 'redacao' as SetorId, foco: 'busca, Discover e regras do AdSense' },
  { id: 'velocidade_escala', nome: 'Elon', cargo: 'Engenheiro-Chefe de Velocidade, QA & SRE', cor: '#DC2626', agente: 'velocidade_escala', setor: 'operacoes' as SetorId, foco: 'velocidade de entrega, testes e escala' },
  { id: 'ia_dados', nome: 'Jensen', cargo: 'Arquiteto-Chefe de IA, Dados & Automação n8n', cor: '#76B900', agente: 'ia_dados', setor: 'diretoria' as SetorId, foco: 'modelos de IA, custo de cota, dados e automação n8n' },
  { id: 'video_head', nome: 'Gabi', cargo: 'Editora-Chefe de Vídeo & Distribuição', cor: '#F43F5E', agente: 'video_head', setor: 'conteudo' as SetorId, foco: 'vídeo curto e distribuição multiplataforma' },
] as const;
/** Voz obrigatória: valida custo x retorno de cada proposta antes da ata. */
export const CFO_MESA = { id: 'cfo', nome: 'Victor', cargo: 'CFO & ROI', cor: '#10B981', agente: null, setor: 'diretoria' as SetorId, foco: 'custo, retorno, payback e de onde vem a receita' } as const;
export const MESA = [...LIDERES, ...CONVIDADOS, ...ESPECIALISTAS, CFO_MESA];
export type LiderId = (typeof MESA)[number]['id'];
export type Gatilho = 'daily_auto' | 'hot_news' | 'manual';
/** Rodadas: 1 pitches, 2 debate cruzado, 3 ata final. Atas antigas não têm rodada. */
export const RODADAS = ['Pitches', 'Debate cruzado', 'Ata final aprovada'] as const;
export type Fala = { lider: LiderId; texto: string; rodada?: 1 | 2 | 3 };
export type Ideia = { id: string; titulo: string; descricao: string; lider: LiderId; tipo: string; execucao?: boolean; execucaoEm?: string; direcao?: string;
  /** Despacho automático (01/01/2027): quem aprovou, para quem foi e o veredito de Guto + Helena. */
  despachadoPor?: string; executor?: string; consenso?: 'aprovada' | 'vetada' | 'ceo'; motivoConsenso?: string;
  /** Escuta setorial: parecer de 1 frase de cada líder antes de Guto + Helena. */ pareceres?: { lider: LiderId; texto: string }[] };
export type Reuniao = { id: string; gatilho: Gatilho; tema: string; falas: Fala[]; ideias: Ideia[]; resumo: string; dados: string[]; lida: boolean; em: string };
export const GATILHOS: Record<Gatilho, string> = { daily_auto: 'Diária', hot_news: 'Pauta quente', manual: 'Convocada' };

/** 01/01/2027: cérebro estrategista "dentro e fora da caixa" de Guto e Helena (e dos pareceres de setor). */
export const EQUIPE_INTERNA = 'Sundar (SEO & AdSense), Steve (Produto & Estética), Elon (Engenharia), Jensen (Infra), Duda (Editora-Chefe), Kenji (Game Design), Marcus (Live-Ops), Breno (Marketing), Victor (CFO), Beatriz (SEO), Marina (Dados), Lucas (QA & SRE), Maya, Léo, Caio, Sofia, Nando, Igor, Vera, Rita e os demais agentes do organograma';
export const ARQUITETURA_PROJETO = 'Next.js App Router (Next 16), React 19, TypeScript, Tailwind 4, Vercel, Neon Postgres (db.ts), Supabase Realtime e Storage, Upstash Redis, n8n, Evolution API e automação de YouTube Shorts. Código em src/app, src/lib, src/components e src/data.';
export const CEREBRO_ESTRATEGISTA = `CEREBRO ESTRATEGISTA "DENTRO E FORA DA CAIXA":
- Contexto completo: equipe interna = ${EQUIPE_INTERNA}. Arquitetura = ${ARQUITETURA_PROJETO}. Funcionário interno nunca é jogador do clube.
- Múltiplas soluções: diante de qualquer problema, relato informal ou oportunidade do CEO (ex.: "sundar continua voando fora do prédio", quedas de acesso, Tigre FC, vídeos, monetização), não reprove por falta de detalhe. Compare ajuste técnico direto no código com ideias criativas (atalho de produto, automação n8n, Realtime, SEO, parcerias), avalie custo e impacto para o momento (reta final para a estreia do Paulistão em 09/01/2027) e escolha a melhor.
- Entrega acionável: ao aprovar, entregue a ordem técnica pronta com caminhos exatos src/..., passos objetivos ou prompt pronto, despachada para o squad responsável (Elon, Jensen, Sundar, Steve, Duda, Kenji etc.) e para o webhook do n8n.`;
