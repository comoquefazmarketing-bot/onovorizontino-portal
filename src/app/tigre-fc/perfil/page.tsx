import type { Metadata } from 'next';
import { compartilhamento, SITE_OG } from '@/lib/seo/og';
import PainelJogador from '@/components/tigre-fc/jogador/PainelJogador';

export const metadata: Metadata = {
  title: 'Meu perfil | Tigre FC', robots: { index: false },
  ...compartilhamento({ titulo: 'Tigre FC: o fantasy do FURIA Novorizontino', descricao: 'Escala, crava o placar e sobe de patente. Grátis, não é aposta.', url: `${SITE_OG}/tigre-fc`, imagem: `${SITE_OG}/tigre-fc/card-og` }),
};

export default function Page() {
  return <PainelJogador />;
}
