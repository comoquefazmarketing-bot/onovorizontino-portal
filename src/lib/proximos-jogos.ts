// Agenda do clube a partir de hoje (Paulistão + Série A), usada nas páginas fixas do time e da cidade.
import { TABELA_PAULISTAO_2027 } from '@/data/tigre-fc-2027';
import { JOGOS_SERIE_A_2027, type ProximoJogo } from '@/data/serie-a-2027';

export function proximosJogos(limite = 6, soCasa = false): ProximoJogo[] {
  const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const dm = (d: string) => `${d.slice(8)}/${d.slice(5, 7)}`;
  return [
    ...TABELA_PAULISTAO_2027.map((j) => ({ data: j.data, quando: `${dm(j.data)} (${j.diaSemana})`, competicao: `Paulistão · ${j.rodada}ª rodada`, adversario: j.adversario, mando: (j.mando === 'casa' ? 'casa' : 'fora') as 'casa' | 'fora' })),
    ...JOGOS_SERIE_A_2027.map((j) => ({ data: j.data, quando: j.previsao, competicao: `Série A · ${j.rodada}ª rodada`, adversario: j.adversario, mando: j.mando })),
  ].filter((j) => j.data >= hoje && (!soCasa || j.mando === 'casa')).sort((a, b) => a.data.localeCompare(b.data)).slice(0, limite);
}
