import type { Metadata } from 'next';
import RankingPreTemporada from '@/components/tigre-fc/jogador/RankingPreTemporada';

export const metadata: Metadata = { title: 'Ranking da Torcida | Tigre FC' };

export default function Page() {
  return <RankingPreTemporada />;
}
