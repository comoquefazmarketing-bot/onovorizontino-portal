import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CentralDoJogo from '@/components/portal/CentralDoJogo';
import { buscarPartida } from '@/lib/tigre-fc/rodada';
import { nomeCompeticao } from '@/lib/tigre-fc/pontuacao';
import { CLUBE } from '@/data/clube';
import { aoVivo } from '@/lib/central-jogo';
import { jsonLdSeguro } from '@/lib/html-seguro';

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
  // Transmissão ao vivo para o Google (LiveBlogPosting): cada lance narrado vira uma atualização com horário
  const v = await aoVivo(p.id).catch(() => null);
  const url = `https://www.onovorizontino.com.br/jogo/${p.id}`;
  const confronto = p.mando === 'casa' ? `${CLUBE} x ${p.adversario}` : `${p.adversario} x ${CLUBE}`;
  const inicio = new Date(p.inicio);
  const ld = {
    '@context': 'https://schema.org', '@type': 'LiveBlogPosting', '@id': `${url}#ao-vivo`, url,
    headline: `${confronto} ao vivo: lance a lance`, description: `Lance a lance de ${confronto} pelo ${nomeCompeticao(p.competicao)}.`,
    datePublished: new Date(inicio.getTime() - 3600e3).toISOString(), coverageStartTime: new Date(inicio.getTime() - 3600e3).toISOString(),
    coverageEndTime: new Date(inicio.getTime() + 3 * 3600e3).toISOString(),
    publisher: { '@type': 'NewsMediaOrganization', name: 'Portal O Novorizontino', url: 'https://www.onovorizontino.com.br' },
    about: { '@type': 'SportsEvent', name: confronto, startDate: p.inicio, ...(p.local ? { location: { '@type': 'Place', name: p.local } } : {}),
      homeTeam: { '@type': 'SportsTeam', name: p.mando === 'casa' ? CLUBE : p.adversario }, awayTeam: { '@type': 'SportsTeam', name: p.mando === 'casa' ? p.adversario : CLUBE } },
    liveBlogUpdate: (v?.lances ?? []).slice(0, 40).map((l) => ({ '@type': 'BlogPosting', headline: `${l.minuto ? `${l.minuto} ` : ''}${l.frase}`, articleBody: l.frase })),
  };
  return (
    <>
      {v && v.estado !== 'pre' && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(ld) }} />}
      <CentralDoJogo id={p.id} />
    </>
  );
}
