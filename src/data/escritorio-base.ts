// Peças do escritório que a cena 3D usa. Vai para o navegador do visitante em /escritorio: nada interno aqui.
/** Uniforme do FURIA Novorizontino (ideia do Felipe, 23/12): camisa listrada preta e amarela para os homens
 *  e branca para as mulheres. Lista proposta, para o Felipe conferir. */
export const UNIFORME_BRANCO = new Set(['duda', 'radar', 'vigia', 'sentinela', 'bomdia', 'canal', 'manha', 'brief', 'elenco', 'engajamento', 'tati', 'nati']);
export type Uniforme = 'listrado' | 'branco';
export const uniformeDe = (id: string): Uniforme => (UNIFORME_BRANCO.has(id) ? 'branco' : 'listrado');

/** Game Studio (28/12): três especialistas que conversam no chat e entram no debate da Reunião Geral. Bonecos em escritorio3d-studio.ts. */
export const GAME_STUDIO = [
  { id: 'gs-design', nome: 'Kenji', cargo: 'Head de Game Design', cor: '#EF4444' },
  { id: 'gs-arte', nome: 'Chloe', cargo: 'Arte, Branding & 3D', cor: '#EC4899' },
  { id: 'gs-liveops', nome: 'Marcus', cargo: 'Sistemas & Live-Ops', cor: '#22D3EE' },
];

/** Mezanino de Marketing & Patrocínios (27/12): três especialistas que leem os números reais do patrocinador.
 *  Não entram na contagem da equipe; o toque em qualquer um abre o painel do setor. */
export const MARKETING = [
  { id: 'mkt-exposicao', nome: 'Maya', cargo: 'Exposição & EMV', cor: '#B829FF' },
  { id: 'mkt-conversao', nome: 'Léo', cargo: 'Conversão & Pico', cor: '#22C55E' },
  { id: 'mkt-contas', nome: 'Breno', cargo: 'Diretor de Contas', cor: '#F5C400' },
];

/** Diretoria Financeira (29/12): sala própria no canto superior direito (escritorio3d-cfo.ts). */
export const CFO = { id: 'cfo', nome: 'Victor', cargo: 'CFO & ROI', cor: '#10B981' };
/** Secretária Executiva (30/12): trabalha na antessala do CFO e cuida de notas, prazos, compras e lançamentos. */
export const CLARA = { id: 'clara', nome: 'Clara', cargo: 'Secretária Executiva & Notas', cor: '#F5B800' };
