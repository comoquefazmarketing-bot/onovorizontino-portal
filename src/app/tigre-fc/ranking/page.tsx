import type { Metadata } from 'next';
import RankingPreTemporada from '@/components/tigre-fc/jogador/RankingPreTemporada';
import { SITE_OG, compartilhamento } from '@/lib/seo/og';
import { minhaPosicaoXp, rankingXp } from '@/lib/tigre-fc/jogador';
import { assinaturaRanking, QTD_CARD } from '@/lib/tigre-fc/assinatura-ranking';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TITULO = 'Ranking da Torcida | Tigre FC';
const DESCRICAO = 'O fantasy do FURIA Novorizontino: escala, crava o placar e sobe no ranking. Grátis, não é aposta.';

// A prévia do link mostra o card do ranking: com convite, o de quem convidou (posição e XP); sem, o geral.
// É essa imagem que aparece em cima da mensagem quando o torcedor manda o desafio no WhatsApp.
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const { convite } = await searchParams;
  const id = typeof convite === 'string' && UUID.test(convite) ? convite : 'geral';
  // A imagem leva a assinatura do ranking de agora: o WhatsApp guarda a prévia pelo endereço, e assim um ranking
  // novo vira endereço novo (nada de posição velha na prévia).
  let v = '';
  try {
    const [top, eu] = await Promise.all([rankingXp(QTD_CARD), id === 'geral' ? Promise.resolve(null) : minhaPosicaoXp(id)]);
    const meu = eu && 'xp' in eu && eu.posicao ? { posicao: eu.posicao, xp: eu.xp } : null;
    v = `&v=${assinaturaRanking(top, meu, eu?.total ?? 0)}`;
  } catch { /* sem a assinatura, a imagem fica num cache curto */ }
  return {
    title: TITULO,
    description: DESCRICAO,
    ...compartilhamento({ titulo: TITULO, descricao: DESCRICAO, url: `${SITE_OG}/tigre-fc/ranking`, imagem: `${SITE_OG}/tigre-fc/ranking/card/${id}?formato=og${v}` }),
  };
}

export default function Page() {
  return <RankingPreTemporada />;
}
