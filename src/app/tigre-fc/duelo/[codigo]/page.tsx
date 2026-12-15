import type { Metadata } from 'next';
import TelaDuelo from '@/components/tigre-fc/duelo/TelaDuelo';
import { buscarDuelo } from '@/lib/tigre-fc/duelos';
import { compartilhamento, SITE_OG } from '@/lib/seo/og';

type Props = { params: Promise<{ codigo: string }> };

// O link vai pelo WhatsApp: a prévia é o cartaz do duelo (fotos, patentes e a rodada).
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { codigo } = await params;
  const d = await buscarDuelo(codigo).catch(() => null);
  const titulo = d ? `${d.desafiante.nome} te desafiou no Tigre FC ⚔️` : 'Duelo no Tigre FC ⚔️';
  const descricao = d ? `Rodada ${d.partida.rodada} contra o ${d.partida.adversario}. Quem fizer mais pontos vence. Aceita?` : 'Desafie um amigo: quem fizer mais pontos na rodada vence.';
  return {
    title: titulo, description: descricao, robots: { index: false },
    ...compartilhamento({ titulo, descricao, url: `${SITE_OG}/tigre-fc/duelo/${codigo.toUpperCase().slice(0, 12)}`,
      imagem: d ? `${SITE_OG}/tigre-fc/duelo/${d.codigo}/card` : `${SITE_OG}/tigre-fc/quem-e-og.png` }),
  };
}

export default async function Page({ params }: Props) {
  const { codigo } = await params;
  return <TelaDuelo codigo={codigo.toUpperCase().slice(0, 12)} />;
}
