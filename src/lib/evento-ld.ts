// Dados estruturados de jogo (schema.org SportsEvent) com os campos que o Google recomenda para eventos:
// description, image, endDate, eventStatus, eventAttendanceMode, location com endereço, organizer e performer.
// "superEvent" saiu: o Google lia o campeonato como um segundo evento sem data e sem local e acusava erro.
// A competição já aparece no nome e na descrição. "offers" fica de fora de propósito: o portal não vende ingresso, e inventar oferta seria informação falsa.
import { CLUBE } from '@/data/clube';
import { PAULISTAO_2027 } from '@/data/tigre-fc-2027';

const SITE = 'https://www.onovorizontino.com.br';
const ORGANIZADOR: Record<string, { name: string; url: string }> = {
  paulistao: { name: 'Federação Paulista de Futebol', url: 'https://futebolpaulista.com.br' },
  'serie-a': { name: 'Confederação Brasileira de Futebol', url: 'https://www.cbf.com.br' },
};

export function eventoJogo(j: {
  id: string; adversario: string; mando: 'casa' | 'fora' | string; inicio: string; horaConfirmada: boolean;
  local?: string | null; competicao?: string; nomeCompeticao: string;
}) {
  const casa = j.mando === 'casa';
  const nome = casa ? `${CLUBE} x ${j.adversario}` : `${j.adversario} x ${CLUBE}`;
  const cidade = casa ? 'Novo Horizonte' : PAULISTAO_2027.find((c) => c.nome === j.adversario)?.cidade;
  const dia = j.inicio.slice(0, 10);
  const fim = j.horaConfirmada ? new Date(Date.parse(j.inicio) + 2 * 3600e3).toISOString() : dia;
  const time = (n: string) => ({ '@type': 'SportsTeam', name: n });
  const org = ORGANIZADOR[(j.competicao ?? '').startsWith('serie-a') ? 'serie-a' : 'paulistao'];
  return {
    '@context': 'https://schema.org', '@type': 'SportsEvent',
    name: nome,
    description: `${nome} pelo ${j.nomeCompeticao}. Acompanhe a prévia, o lance a lance ao vivo e o resultado no Portal O Novorizontino.`,
    image: [`${SITE}/capa/jogo/${encodeURIComponent(j.id)}`],
    startDate: j.horaConfirmada ? j.inicio : dia,
    endDate: fim,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    sport: 'Futebol',
    url: `${SITE}/jogo/${j.id}`,
    homeTeam: time(casa ? CLUBE : j.adversario),
    awayTeam: time(casa ? j.adversario : CLUBE),
    performer: [time(casa ? CLUBE : j.adversario), time(casa ? j.adversario : CLUBE)],
    organizer: { '@type': 'Organization', ...org },
    location: {
      '@type': 'Place', name: j.local || (casa ? 'Estádio Jorge Ismael de Biasi (Jorjão)' : `Estádio do ${j.adversario}`),
      address: { '@type': 'PostalAddress', ...(cidade ? { addressLocality: cidade } : {}), addressRegion: 'SP', addressCountry: 'BR' },
    },
  };
}
