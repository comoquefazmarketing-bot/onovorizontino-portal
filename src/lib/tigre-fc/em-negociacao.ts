// Quem está no elenco mas aparece "Em negociação" no Placar do Mercado (src/data/mercado-2027.ts).
// O selo do card sai daqui: quando o Placar muda, o card muda junto.
import { MERCADO_2027 } from '@/data/mercado-2027';
import { ELENCO_2027 } from '@/data/tigre-fc-2027';

const EM_NEGOCIACAO = new Set(
  ELENCO_2027.filter((a) => MERCADO_2027.some((m) => m.tipo === 'negociacao' && m.nome === a.nome && (!m.atletaId || m.atletaId === a.id)))
    .map((a) => a.id),
);
export const emNegociacao = (id?: string | null) => Boolean(id && EM_NEGOCIACAO.has(id));
/** Todos os nomes "em negociação" no Placar do Mercado (do elenco ou de fora). A Vera usa para cobrar o tempo futuro no texto. */
export const EM_NEGOCIACAO_NOMES: string[] = [...new Set(MERCADO_2027.filter((m) => m.tipo === 'negociacao' || m.status === 'negociacao').map((m) => m.nome))];
