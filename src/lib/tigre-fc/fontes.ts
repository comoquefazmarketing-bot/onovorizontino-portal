// Fontes de dados de futebol para a automação, com o mesmo formato de saída.
// 1ª: SofaScore (API pública não oficial, já usada pelo portal em 2026; sem chave, pode bloquear servidores).
// 2ª: API-Football (oficial; exige API_FOOTBALL_KEY ou RAPIDAPI_KEY). A automação tenta na ordem.
import { apiGet, apiFutebolAtiva } from './api-futebol';
import { kv, kvDisponivel } from '@/lib/kv';
import { diaSP } from './progresso';

export type JogoFonte = { ref: number; inicio: string; rival: string; casa: boolean; horarioDefinido: boolean; local: string | null };
export type JogadorFonte = { nome: string; numero: number | null; minutos: number; titular: boolean; gols: number; assist: number; amarelo: number; vermelho: number };
export type EscalacaoFonte = { formacao: string | null; titulares: { nome: string; numero: number | null }[] };
export type ResultadoFonte = { encerrado: boolean; placarNov: number | null; placarAdv: number | null; jogadores: JogadorFonte[] };

export interface Fonte {
  nome: 'sofascore' | 'apifutebol';
  calendario(): Promise<JogoFonte[]>;
  escalacao(ref: number, casa: boolean): Promise<EscalacaoFonte | null>;
  resultado(ref: number, casa: boolean): Promise<ResultadoFonte | null>;
  transferenciasChegando?(): Promise<{ nome: string; data: string }[]>;
}

// ── SofaScore ───────────────────────────────────────────────────────────────
const SOFA_BASE = process.env.SOFASCORE_BASE_URL ?? 'https://api.sofascore.com/api/v1';
const SOFA_TIME = Number(process.env.SOFASCORE_TEAM_ID ?? 36745); // Novorizontino
const SOFA_HEADERS = {
  'User-Agent': process.env.SOFASCORE_USER_AGENT ?? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  Accept: 'application/json', 'Accept-Language': 'pt-BR,pt;q=0.9', Referer: 'https://www.sofascore.com/', Origin: 'https://www.sofascore.com',
};

async function sofa<T>(caminho: string): Promise<T> {
  const r = await fetch(`${SOFA_BASE}${caminho}`, { headers: SOFA_HEADERS, cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (r.status === 404) return {} as T;
  if (!r.ok) throw new Error(`SofaScore ${r.status}${r.status === 403 ? ' (bloqueou o servidor)' : ''}`);
  return (await r.json()) as T;
}

type SofaEvento = {
  id: number; startTimestamp: number; status?: { type?: string };
  homeTeam: { id: number; name: string }; awayTeam: { id: number; name: string };
  homeScore?: { current?: number }; awayScore?: { current?: number };
  venue?: { stadium?: { name?: string }; name?: string; city?: { name?: string } };
};
type SofaJogador = {
  player: { name: string; shortName?: string; jerseyNumber?: string | number }; jerseyNumber?: string | number; shirtNumber?: number;
  substitute?: boolean;
  statistics?: { minutesPlayed?: number; goals?: number; goalAssist?: number; yellowCard?: number; redCard?: number; yellowRedCard?: number };
};
type SofaLado = { players?: SofaJogador[]; formation?: string };

const numSofa = (j: SofaJogador) => {
  const n = Number(j.shirtNumber ?? j.jerseyNumber ?? j.player.jerseyNumber);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export const fonteSofaScore: Fonte = {
  nome: 'sofascore',
  async calendario() {
    const [prox, ult] = await Promise.all([
      sofa<{ events?: SofaEvento[] }>(`/team/${SOFA_TIME}/events/next/0`),
      sofa<{ events?: SofaEvento[] }>(`/team/${SOFA_TIME}/events/last/0`),
    ]);
    return [...(prox.events ?? []), ...(ult.events ?? [])].map((e) => {
      const inicio = new Date(e.startTimestamp * 1000);
      const hora = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(inicio);
      const casa = e.homeTeam.id === SOFA_TIME;
      const local = [e.venue?.stadium?.name ?? e.venue?.name, e.venue?.city?.name].filter(Boolean).join(' · ') || null;
      return {
        ref: e.id, inicio: inicio.toISOString(), rival: casa ? e.awayTeam.name : e.homeTeam.name, casa,
        horarioDefinido: hora !== '00:00' && e.status?.type !== 'postponed', local,
      };
    });
  },
  async escalacao(ref, casa) {
    const d = await sofa<{ confirmed?: boolean; home?: SofaLado; away?: SofaLado }>(`/event/${ref}/lineups`);
    const lado = casa ? d.home : d.away;
    if (!d.confirmed || !lado?.players?.length) return null;
    const titulares = lado.players.filter((p) => p.substitute === false).map((p) => ({ nome: p.player.name, numero: numSofa(p) }));
    return titulares.length ? { formacao: lado.formation ?? null, titulares } : null;
  },
  async resultado(ref, casa) {
    const { event: e } = await sofa<{ event?: SofaEvento }>(`/event/${ref}`);
    if (!e) return null;
    const encerrado = e.status?.type === 'finished';
    const gc = e.homeScore?.current ?? null, gf = e.awayScore?.current ?? null;
    const placarNov = casa ? gc : gf, placarAdv = casa ? gf : gc;
    if (!encerrado) return { encerrado, placarNov, placarAdv, jogadores: [] };
    const d = await sofa<{ home?: SofaLado; away?: SofaLado }>(`/event/${ref}/lineups`);
    const lado = casa ? d.home : d.away;
    const jogadores = (lado?.players ?? []).map((p) => {
      const s = p.statistics ?? {};
      return {
        nome: p.player.name, numero: numSofa(p), minutos: s.minutesPlayed ?? 0, titular: p.substitute === false,
        gols: s.goals ?? 0, assist: s.goalAssist ?? 0,
        amarelo: (s.yellowCard ?? 0) > 0 || (s.yellowRedCard ?? 0) > 0 ? 1 : 0,
        vermelho: (s.redCard ?? 0) > 0 || (s.yellowRedCard ?? 0) > 0 ? 1 : 0,
      };
    });
    return { encerrado, placarNov, placarAdv, jogadores };
  },
};

// ── API-Football ────────────────────────────────────────────────────────────
const norm = (s: string | null | undefined) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

async function idApiFutebol(): Promise<number | null> {
  const fixo = Number(process.env.API_FOOTBALL_TEAM_ID);
  if (fixo) return fixo;
  if (kvDisponivel) { try { const c = await kv(['GET', 'tfc:auto:teamid']); if (c) return Number(c); } catch { /* ok */ } }
  const r = await apiGet<{ team: { id: number; country: string } }>('teams', { search: 'Novorizontino' });
  const t = r.find((x) => norm(x.team.country) === 'brazil') ?? r[0];
  if (!t) return null;
  if (kvDisponivel) { try { await kv(['SET', 'tfc:auto:teamid', String(t.team.id), 'EX', 30 * 86400]); } catch { /* ok */ } }
  return t.team.id;
}

type ApiFixture = {
  fixture: { id: number; date: string; status: { short: string }; venue?: { name?: string | null; city?: string | null } };
  teams: { home: { id: number; name: string }; away: { id: number; name: string } };
  goals: { home: number | null; away: number | null };
};

export const fonteApiFutebol: Fonte = {
  nome: 'apifutebol',
  async calendario() {
    const time = await idApiFutebol(); if (!time) return [];
    const ano = Number(diaSP().slice(0, 4));
    const anos = new Date().getMonth() >= 10 ? [ano, ano + 1] : [ano];
    const out: JogoFonte[] = [];
    for (const season of anos) {
      for (const f of await apiGet<ApiFixture>('fixtures', { team: time, season })) {
        const casa = f.teams.home.id === time;
        out.push({
          ref: f.fixture.id, inicio: f.fixture.date, rival: casa ? f.teams.away.name : f.teams.home.name, casa,
          horarioDefinido: !['TBD', 'PST', 'CANC'].includes(f.fixture.status.short),
          local: [f.fixture.venue?.name, f.fixture.venue?.city].filter(Boolean).join(' · ') || null,
        });
      }
    }
    return out;
  },
  async escalacao(ref) {
    const time = await idApiFutebol(); if (!time) return null;
    const r = await apiGet<{ team: { id: number }; formation: string | null; startXI: { player: { name: string; number: number | null } }[] }>('fixtures/lineups', { fixture: ref });
    const nosso = r.find((x) => x.team.id === time);
    if (!nosso?.startXI?.length) return null;
    return { formacao: nosso.formation, titulares: nosso.startXI.map((s) => ({ nome: s.player.name, numero: s.player.number })) };
  },
  async resultado(ref) {
    const time = await idApiFutebol(); if (!time) return null;
    const [f] = await apiGet<ApiFixture>('fixtures', { id: ref });
    if (!f) return null;
    const casa = f.teams.home.id === time;
    const encerrado = ['FT', 'AET', 'PEN'].includes(f.fixture.status.short);
    const placarNov = casa ? f.goals.home : f.goals.away, placarAdv = casa ? f.goals.away : f.goals.home;
    if (!encerrado) return { encerrado, placarNov, placarAdv, jogadores: [] };
    type Est = { player: { name: string }; statistics: { games: { minutes: number | null; substitute: boolean | null; number: number | null }; goals: { total: number | null; assists: number | null }; cards: { yellow: number | null; red: number | null } }[] };
    const stats = await apiGet<{ team: { id: number }; players: Est[] }>('fixtures/players', { fixture: ref, team: time });
    const jogadores = (stats.find((x) => x.team.id === time)?.players ?? []).flatMap((j) => {
      const s = j.statistics?.[0]; if (!s) return [];
      return [{ nome: j.player.name, numero: s.games.number, minutos: s.games.minutes ?? 0, titular: s.games.substitute === false,
        gols: s.goals.total ?? 0, assist: s.goals.assists ?? 0, amarelo: s.cards.yellow ?? 0, vermelho: s.cards.red ?? 0 }];
    });
    return { encerrado, placarNov, placarAdv, jogadores };
  },
  async transferenciasChegando() {
    const time = await idApiFutebol(); if (!time) return [];
    const r = await apiGet<{ player: { name: string }; transfers: { date: string; teams: { in: { id: number } } }[] }>('transfers', { team: time });
    return r.flatMap((x) => x.transfers.filter((t) => t.teams.in.id === time).map((t) => ({ nome: x.player.name, data: t.date })));
  },
};

/** Fontes ativas, na ordem de preferência. SOFASCORE_DESLIGADO=1 tira o SofaScore. */
export function fontesAtivas(): Fonte[] {
  const f: Fonte[] = [];
  if (process.env.SOFASCORE_DESLIGADO !== '1') f.push(fonteSofaScore);
  if (apiFutebolAtiva) f.push(fonteApiFutebol);
  return f;
}
