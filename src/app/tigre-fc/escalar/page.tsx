import type { Metadata } from 'next';
import EscalacaoRodada from '@/components/tigre-fc/rodada/EscalacaoRodada';

export const metadata: Metadata = { title: 'Escalação da rodada | Tigre FC', robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ partida?: string }> }) {
  const { partida } = await searchParams;
  return <EscalacaoRodada partidaId={partida} />;
}
