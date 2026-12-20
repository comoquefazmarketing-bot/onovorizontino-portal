import type { Metadata } from 'next';
import TigreFCSobre from '@/components/tigre-fc/TigreFCSobre';

export const metadata: Metadata = {
  title: 'Tigre FC — O Fantasy do FURIA Novorizontino',
  description: 'Monta sua escalação, crava o placar e prova pra galera quem manja mais do Tigre do Vale. Grátis, fácil e pra todo torcedor.',
  // O resto do Tigre FC fica fora do Google; o "Como jogar" entra, porque está no sitemap e apresenta o jogo a quem busca.
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://www.onovorizontino.com.br/tigre-fc/sobre' },
};

export default function Page() {
  return <TigreFCSobre />;
}
