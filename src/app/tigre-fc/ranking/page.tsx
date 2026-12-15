import type { Metadata } from 'next';
import RankingPreTemporada from '@/components/tigre-fc/jogador/RankingPreTemporada';
import { SITE_OG, compartilhamento } from '@/lib/seo/og';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TITULO = 'Ranking da Torcida | Tigre FC';
const DESCRICAO = 'O fantasy do FURIA Novorizontino: escala, crava o placar e sobe no ranking. Grátis, não é aposta.';

// A prévia do link mostra o card do ranking: com convite, o de quem convidou (posição e XP); sem, o geral.
// É essa imagem que aparece em cima da mensagem quando o torcedor manda o desafio no WhatsApp.
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { convite } = await searchParams;
  const id = typeof convite === 'string' && UUID.test(convite) ? convite : 'geral';
  return {
    title: TITULO,
    description: DESCRICAO,
    ...compartilhamento({ titulo: TITULO, descricao: DESCRICAO, url: `${SITE_OG}/tigre-fc/ranking`, imagem: `${SITE_OG}/tigre-fc/ranking/card/${id}?formato=og` }),
  };
}

export default function Page() {
  return <RankingPreTemporada />;
}
