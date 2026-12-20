import { eventoJogo } from '@/lib/evento-ld';
import type { Metadata } from 'next';
import { compartilhamento } from '@/lib/seo/og';
import { notFound } from 'next/navigation';
import CentralDoJogo from '@/components/portal/CentralDoJogo';
import { buscarPartida } from '@/lib/tigre-fc/rodada';
import { nomeCompeticao } from '@/lib/tigre-fc/pontuacao';
import { CLUBE } from '@/data/clube';
import { aoVivo } from '@/lib/central-jogo';
import { jsonLdSeguro } from '@/lib/html-seguro';
import GuiaDoJogo from '@/components/portal/GuiaDoJogo';
import { TABELA_PAULISTAO_2027 } from '@/data/tigre-fc-2027';

/** Transmissão anunciada para a partida (só a do Paulistão vem da tabela; vazio = ainda não anunciada). */
const transmissaoDe = (id: string) =>
  TABELA_PAULISTAO_2027.find((j) => id.startsWith(`paulistao-2027-r${j.rodada}-`))?.transmissao ?? null;

type Props = { params: Promise<{ id: string }> };
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = await buscarPartida(id).catch(() => null);
  if (!p) return { title: 'Central do Jogo | Portal O Novorizontino' };
  const confronto = p.mando === 'casa' ? `${CLUBE} x ${p.adversario}` : `${p.adversario} x ${CLUBE}`;
  // Antes do apito a torcida busca "horário" e "onde assistir"; depois, "ao vivo" e resultado.
  const antes = p.status === 'agendada' && new Date(p.inicio).getTime() > Date.now();
  const dia = new Date(p.inicio).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: 'numeric', month: 'long' });
  const titulo = antes
    ? `${confronto}: horário e onde assistir`
    : `${confronto} ao vivo: lances, escalação e notas da torcida`;
  const descricao = antes
    ? `${confronto} pelo ${nomeCompeticao(p.competicao)} (${p.rodada}ª rodada), em ${dia}: horário, local e onde assistir, atualizados até o apito, e o lance a lance ao vivo no dia.`
    : `Acompanhe ${confronto} pelo ${nomeCompeticao(p.competicao)} (rodada ${p.rodada}): placar ao vivo, lances, estatísticas, escalação e as notas da torcida no fim do jogo.`;
  // Jogo a mais de 7 dias é só uma ficha com "a confirmar": fica fora do Google até a semana do jogo,
  // quando ganha horário, transmissão e depois o lance a lance (o AdSense trata ficha vazia como pouco conteúdo).
  const longe = new Date(p.inicio).getTime() - Date.now() > 7 * 24 * 60 * 60 * 1000;
  return {
    ...(longe ? { robots: { index: false, follow: true } } : {}),
    title: `${titulo} | Portal O Novorizontino`,
    description: descricao,
    alternates: { canonical: `https://www.onovorizontino.com.br/jogo/${p.id}` },
    ...compartilhamento({ titulo, descricao, url: `https://www.onovorizontino.com.br/jogo/${p.id}` }),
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
    about: { ...eventoJogo({ id: p.id, adversario: p.adversario, mando: p.mando, inicio: p.inicio,
      horaConfirmada: true, local: p.local, competicao: p.competicao, nomeCompeticao: nomeCompeticao(p.competicao) }), '@context': undefined },
    liveBlogUpdate: (v?.lances ?? []).slice(0, 40).map((l) => ({ '@type': 'BlogPosting', headline: `${l.minuto ? `${l.minuto} ` : ''}${l.frase}`, articleBody: l.frase })),
  };
  return (
    <>
      {v && v.estado !== 'pre' && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(ld) }} />}
      {p.status === 'agendada' && inicio.getTime() > Date.now() && (
        <GuiaDoJogo confronto={confronto} competicao={nomeCompeticao(p.competicao)} rodada={p.rodada} inicio={p.inicio}
          horarioConfirmado={p.horarioConfirmado} local={p.local} mando={p.mando} transmissao={transmissaoDe(p.id)} />
      )}
      <CentralDoJogo id={p.id} />
    </>
  );
}
