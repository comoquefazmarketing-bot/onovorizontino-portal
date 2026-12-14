export type Painel = {
  logado: true; admin?: boolean; erro?: string;
  usuario: { id: string; nome: string; apelido: string | null; cidade: string | null; nomeGoogle: string; avatar: string | null; avatarGoogle: string | null; desde: string };
  xp: number; nivel: number; xpNoNivel: number; xpParaProximo: number; pct: number;
  patente: { nome: string; raridade: 'prata' | 'ouro' | 'neon' | 'lenda'; cor: string };
  semana: { id: string; fim: string; bauResgatado: boolean; bauXp: number;
    missoes: { id: string; titulo: string; meta: number; feito: number; completa: boolean; link: string; cta: string }[] };
  primeirosPassos?: { passos: { id: string; titulo: string; feito: boolean; link: string; cta: string }[]; completos: boolean; bonusXp: number };
  ranking: { posicao: number | null; jogadores: number | null };
  historico: { rotulo: string; xp: number; quando: string | null }[];
  conquistas?: Record<string, string>;
  divisoes?: { competicao: string; divisao: string; posicao: number }[];
  cidades?: string[];
  avisosNaoLidos?: number;
};
export type Deslogado = { logado: false; loginDisponivel: boolean };
export type RespostaEu = Painel | Deslogado;

export const MOLDURA: Record<Painel['patente']['raridade'], string> = {
  prata: 'from-zinc-300 via-zinc-500 to-zinc-700',
  ouro: 'from-yellow-200 via-yellow-500 to-amber-700',
  neon: 'from-cyan-300 via-yellow-400 to-fuchsia-500',
  lenda: 'from-yellow-100 via-yellow-400 to-yellow-700',
};
