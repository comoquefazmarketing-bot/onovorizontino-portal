import type { Metadata } from 'next';
import TelaDuelo from '@/components/tigre-fc/duelo/TelaDuelo';
import { buscarDuelo } from '@/lib/tigre-fc/duelos';

type Props = { params: Promise<{ codigo: string }> };

// O link vai pelo WhatsApp: a prévia já mostra quem desafiou e para qual rodada.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { codigo } = await params;
  const d = await buscarDuelo(codigo).catch(() => null);
  const titulo = d ? `${d.desafiante.nome} te desafiou no Tigre FC ⚔️` : 'Duelo no Tigre FC ⚔️';
  const descricao = d ? `Rodada ${d.partida.rodada} contra o ${d.partida.adversario}. Quem fizer mais pontos vence. Aceita?` : 'Desafie um amigo: quem fizer mais pontos na rodada vence.';
  return {
    title: titulo, description: descricao, robots: { index: false },
    openGraph: { title: titulo, description: descricao, images: ['/tigre-fc/quem-e-og.png'] },
  };
}

export default async function Page({ params }: Props) {
  const { codigo } = await params;
  return <TelaDuelo codigo={codigo.toUpperCase().slice(0, 12)} />;
}
