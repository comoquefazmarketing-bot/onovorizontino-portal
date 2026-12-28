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
export type LiderId = (typeof LIDERES)[number]['id'];
export type Gatilho = 'daily_auto' | 'hot_news' | 'manual';
/** Rodadas: 1 pitches, 2 debate cruzado, 3 ata final. Atas antigas não têm rodada. */
export const RODADAS = ['Pitches', 'Debate cruzado', 'Ata final aprovada'] as const;
export type Fala = { lider: LiderId; texto: string; rodada?: 1 | 2 | 3 };
export type Ideia = { id: string; titulo: string; descricao: string; lider: LiderId; tipo: string; execucao?: boolean; execucaoEm?: string; direcao?: string };
export type Reuniao = { id: string; gatilho: Gatilho; tema: string; falas: Fala[]; ideias: Ideia[]; resumo: string; dados: string[]; lida: boolean; em: string };
export const GATILHOS: Record<Gatilho, string> = { daily_auto: 'Diária', hot_news: 'Pauta quente', manual: 'Convocada' };
