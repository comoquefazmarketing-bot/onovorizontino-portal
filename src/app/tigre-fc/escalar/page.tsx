import type { Metadata } from 'next';
import { compartilhamento, SITE_OG } from '@/lib/seo/og';
import EscalacaoRodada from '@/components/tigre-fc/rodada/EscalacaoRodada';

export const metadata: Metadata = {
  title: 'Escalação da rodada | Tigre FC', robots: { index: false },
  ...compartilhamento({ titulo: 'Escala seu Tigre pra rodada | Tigre FC', descricao: 'Escala, crava o placar e sobe de patente. Grátis, não é aposta.', url: `${SITE_OG}/tigre-fc/escalar`, imagem: `${SITE_OG}/tigre-fc/card-og?tema=escalar` }),
};

export default async function Page({ searchParams }: { searchParams: Promise<{ partida?: string; jogador?: string }> }) {
  const { partida, jogador } = await searchParams;
  // ?jogador=<id>: vem do botão "Escale ele no Tigre FC" das matérias; o jogador já entra na escalação.
  return <EscalacaoRodada partidaId={partida} destaque={jogador} />;
}
