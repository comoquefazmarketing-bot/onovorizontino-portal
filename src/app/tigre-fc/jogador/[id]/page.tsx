import type { Metadata } from 'next';
import PerfilPublico from '@/components/tigre-fc/jogador/PerfilPublico';
import { cartaoPublico } from '@/lib/tigre-fc/perfis';
import { compartilhamento, SITE_OG } from '@/lib/seo/og';

type Props = { params: Promise<{ id: string }> };

// O link do perfil vai pelo WhatsApp: a prévia mostra a carta do torcedor (foto, patente, XP e posição).
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const c = await cartaoPublico(id).catch(() => null);
  const titulo = c ? `${c.nome} no Tigre FC: ${c.xp.toLocaleString('pt-BR')} XP${c.posicao ? `, #${c.posicao} no ranking` : ''}` : 'Perfil do torcedor | Tigre FC';
  const descricao = 'O fantasy do FURIA Novorizontino: escala, crava o placar e sobe de patente. Grátis, não é aposta. Duvido me passar!';
  return {
    title: titulo, description: descricao, robots: { index: false },
    ...compartilhamento({ titulo, descricao, url: `${SITE_OG}/tigre-fc/jogador/${id}`, imagem: `${SITE_OG}/tigre-fc/jogador/${c ? c.id : id}/card?formato=og` }),
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <PerfilPublico id={id} />;
}
