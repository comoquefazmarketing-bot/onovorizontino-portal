import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CentralDoJogo from '@/components/portal/CentralDoJogo';
import { buscarPartida } from '@/lib/tigre-fc/rodada';
import { nomeCompeticao } from '@/lib/tigre-fc/pontuacao';
import { CLUBE } from '@/data/clube';

type Props = { params: Promise<{ id: string }> };
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await buscarPartida(id).catch(() => null);
  if (!p) return { title: 'Central do Jogo | Portal O Novorizontino' };
  const confronto = p.mando === 'casa' ? `${CLUBE} x ${p.adversario}` : `${p.adversario} x ${CLUBE}`;
  const titulo = `${confronto} ao vivo: lances, escalação e notas da torcida`;
  return {
    title: `${titulo} | Portal O Novorizontino`,
    description: `Acompanhe ${confronto} pelo ${nomeCompeticao(p.competicao)} (rodada ${p.rodada}): placar ao vivo, lances, estatísticas, escalação e as notas da torcida no fim do jogo.`,
    alternates: { canonical: `https://www.onovorizontino.com.br/jogo/${p.id}` },
    openGraph: { title: titulo, url: `https://www.onovorizontino.com.br/jogo/${p.id}`, type: 'website', locale: 'pt_BR' },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const p = await buscarPartida(id).catch(() => null);
  if (!p || p.simulacao) notFound();
  return <CentralDoJogo id={p.id} />;
}
