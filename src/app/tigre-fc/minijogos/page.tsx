import type { Metadata } from 'next';
import RankingMinijogos from '@/components/tigre-fc/penaltis/RankingMinijogos';

export const metadata: Metadata = {
  title: 'Desafio do dia e ranking dos minijogos — Tigre FC | O Novorizontino',
  description: 'O desafio de hoje no Jorjão e o ranking da semana de Pênaltis, Faltas e Goleiro.',
};

export default function MinijogosPage() {
  return <RankingMinijogos />;
}
