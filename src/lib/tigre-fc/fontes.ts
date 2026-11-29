// Fonte de dados de futebol da automação: ESPN (JSON público, grátis; cobre Paulistão, Série A e Copa do Brasil).
// A interface Fonte permite plugar outra fonte no futuro sem mexer no motor.
import { kv, kvDisponivel } from '@/lib/kv';
import { diaSP } from './progresso';

export type JogoFonte = { ref: number; inicio: string; rival: string; casa: boolean; horarioDefinido: boolean; local: string | null };
export type JogadorFonte = { nome: string; numero: number | null; minutos: number; titular: boolean; gols: number; assist: number; amarelo: number; vermelho: number };
export type EscalacaoFonte = { formacao: string | null; titulares: { nome: string; numero: number | null }[] };
export type ResultadoFonte = { encerrado: boolean; placarNov: number | null; placarAdv: number | null; jogadores: JogadorFonte[] };

export interface Fonte {
  nome: 'espn';
  calendario(): Promise<JogoFonte[]>;
  escalacao(ref: number, casa: boolean): Promise<EscalacaoFonte | null>;
  resultado(ref: number, casa: boolean): Promise<ResultadoFonte | null>;
  transferenciasChegando?(): Promise<{ nome: string; data: string }[]>;
}

// ── ESPN (JSON público do site; grátis, cobre Paulistão, Brasileirão e Copa do Brasil) ──
const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
export const LIGAS_ESPN = ['bra.camp.paulista', 'bra.1', 'bra.copa_do_brazil'];

async function espnGet<T>(caminho: string): Promise<T> {
  const r = await fetch(`${ESPN}/${caminho}`, { headers: { Accept: 'application/json', 'User-Agent': 'onovorizontino.com.br (Tigre FC)' }, cache: 'no-store', signal: AbortSignal.timeout(9000) });
  if (r.status === 404) return {} as T;
  if (!r.ok) throw new Error(`ESPN ${r.status}`);
  return (await r.json()) as T;
}

export async function idTimeEspn(): Promise<number | null> {
  const fixo = Number(process.env.ESPN_TEAM_ID);
  if (fixo) return fixo;
  if (kvDisponivel) { try { const c = await kv(['GET', 'tfc:espn:teamid']); if (c) return Number(c); } catch { /* ok */ } }
  for (const liga of LIGAS_ESPN) {
    try {
      const d = await espnGet<{ sports?: { leagues?: { teams?: { team: { id: string; displayName: string; name?: string } }[] }[] }[] }>(`${liga}/teams`);
      const t = d.sports?.[0]?.leagues?.[0]?.teams?.find((x) => norm(`${x.team.displayName} ${x.team.name ?? ''}`).includes('novorizontino'));
      if (t) {
        if (kvDisponivel) { try { await kv(['SET', 'tfc:espn:teamid', t.team.id, 'EX', 30 * 86400]); } catch { /* ok */ } }
        return Number(t.team.id);
      }
    } catch { /* próxima liga */ }
  }
  return null;
}

type EspnCompetidor = { homeAway: 'home' | 'away'; team: { id: string; displayName: string }; score?: string | { value?: number; displayValue?: string } };
type EspnEvento = {
  id: string; date: string; timeValid?: boolean;
  competitions?: { competitors?: EspnCompetidor[]; venue?: { fullName?: string; address?: { city?: string } }; status?: { type?: { completed?: boolean; state?: string } } }[];
};
const placarEspn = (c?: EspnCompetidor) => {
  const v = typeof c?.score === 'object' ? (c.score.value ?? Number(c.score.displayValue)) : Number(c?.score);
  return Number.isFinite(v) ? Number(v) : null;
};

/** Liga de cada evento fica guardada para o summary (o endpoint exige a liga). */
async function guardarLiga(evento: string, liga: string) {
  if (!kvDisponivel) return;
  try { await kv(['SET', `tfc:espn:liga:${evento}`, liga, 'EX', 400 * 86400]); } catch { /* ok */ }
}
async function ligaDoEvento(evento: number) {
  if (kvDisponivel) { try { const l = await kv(['GET', `tfc:espn:liga:${evento}`]); if (l) return String(l); } catch { /* ok */ } }
  return LIGAS_ESPN[0];
}

type EspnRosterItem = {
  starter?: boolean; jersey?: string; subbedIn?: boolean | object; subbedOut?: boolean | object;
  athlete?: { displayName?: string; fullName?: string };
  stats?: { name: string; value?: number; displayValue?: string }[];
  plays?: { substitution?: boolean; clock?: { displayValue?: string; value?: number } }[];
};
type EspnSummary = {
  header?: { competitions?: { competitors?: EspnCompetidor[]; status?: { type?: { completed?: boolean; state?: string } } }[] };
  rosters?: { homeAway?: string; team?: { id: string }; formation?: string; roster?: EspnRosterItem[] }[];
};

const minutoDe = (p?: { clock?: { displayValue?: string; value?: number } }) => {
  if (!p?.clock) return null;
  const m = parseInt(String(p.clock.displayValue ?? ''), 10);
  if (Number.isFinite(m)) return Math.min(m, 90);
  return p.clock.value ? Math.min(90, Math.round(p.clock.value / 60)) : null;
};
const stat = (it: EspnRosterItem, ...nomes: string[]) => {
  const s = it.stats?.find((x) => nomes.includes(x.name));
  const v = s ? (s.value ?? Number(s.displayValue)) : 0;
  return Number.isFinite(v) ? Number(v) : 0;
};

/** Minutos de um jogador a partir das substituições (aproximado se a ESPN não trouxer o minuto). */
function minutosEspn(it: EspnRosterItem): { minutos: number; aproximado: boolean } {
  const subs = (it.plays ?? []).filter((p) => p.substitution);
  const entrou = Boolean(it.subbedIn), saiu = Boolean(it.subbedOut);
  if (it.starter) {
    if (!saiu) return { minutos: 90, aproximado: false };
    const m = minutoDe(subs[subs.length - 1]);
    return m ? { minutos: m, aproximado: false } : { minutos: 60, aproximado: true };
  }
  if (!entrou) return { minutos: 0, aproximado: false };
  const mIn = minutoDe(subs[0]);
  const mOut = saiu ? minutoDe(subs[1]) : 90;
  if (mIn === null) return { minutos: 15, aproximado: true };
  return { minutos: Math.max(1, (mOut ?? 90) - mIn), aproximado: mOut === null };
}

export function lerSummaryEspn(d: EspnSummary, time: number) {
  const comp = d.header?.competitions?.[0];
  const nosso = comp?.competitors?.find((c) => Number(c.team.id) === time);
  const rival = comp?.competitors?.find((c) => Number(c.team.id) !== time);
  const roster = d.rosters?.find((r) => Number(r.team?.id) === time);
  let aproximados = 0;
  const jogadores: JogadorFonte[] = (roster?.roster ?? []).map((it) => {
    const m = minutosEspn(it); if (m.aproximado) aproximados++;
    const numero = Number(it.jersey);
    return {
      nome: it.athlete?.displayName ?? it.athlete?.fullName ?? '', numero: Number.isFinite(numero) && numero > 0 ? numero : null,
      minutos: m.minutos, titular: Boolean(it.starter),
      gols: stat(it, 'totalGoals', 'goals'), assist: stat(it, 'goalAssists', 'assists'),
      amarelo: stat(it, 'yellowCards') > 0 ? 1 : 0, vermelho: stat(it, 'redCards') > 0 ? 1 : 0,
    };
  });
  return {
    encerrado: Boolean(comp?.status?.type?.completed) || comp?.status?.type?.state === 'post',
    placarNov: placarEspn(nosso), placarAdv: placarEspn(rival),
    formacao: roster?.formation ?? null, jogadores, aproximados,
    titulares: jogadores.filter((j) => j.titular).map((j) => ({ nome: j.nome, numero: j.numero })),
  };
}

export const fonteEspn: Fonte = {
  nome: 'espn',
  async calendario() {
    const time = await idTimeEspn(); if (!time) throw new Error('ESPN: Novorizontino não encontrado');
    const ano = Number(diaSP().slice(0, 4));
    const out = new Map<number, JogoFonte>();
    for (const liga of LIGAS_ESPN) {
      for (const q of ['fixture=true', `season=${ano}`, `season=${ano + 1}`]) {
        try {
          const d = await espnGet<{ events?: EspnEvento[] }>(`${liga}/teams/${time}/schedule?${q}`);
          for (const e of d.events ?? []) {
            const c = e.competitions?.[0];
            const nosso = c?.competitors?.find((x) => Number(x.team.id) === time);
            const rival = c?.competitors?.find((x) => Number(x.team.id) !== time);
            if (!nosso || !rival) continue;
            await guardarLiga(e.id, liga);
            out.set(Number(e.id), {
              ref: Number(e.id), inicio: new Date(e.date).toISOString(), rival: rival.team.displayName, casa: nosso.homeAway === 'home',
              horarioDefinido: e.timeValid !== false,
              local: [c?.venue?.fullName, c?.venue?.address?.city].filter(Boolean).join(' · ') || null,
            });
          }
        } catch { /* liga/temporada sem dados */ }
      }
    }
    return [...out.values()];
  },
  async escalacao(ref) {
    const time = await idTimeEspn(); if (!time) return null;
    const d = await espnGet<EspnSummary>(`${await ligaDoEvento(ref)}/summary?event=${ref}`);
    const r = lerSummaryEspn(d, time);
    return r.titulares.length === 11 ? { formacao: r.formacao, titulares: r.titulares } : null;
  },
  async resultado(ref) {
    const time = await idTimeEspn(); if (!time) return null;
    const d = await espnGet<EspnSummary>(`${await ligaDoEvento(ref)}/summary?event=${ref}`);
    const r = lerSummaryEspn(d, time);
    return { encerrado: r.encerrado, placarNov: r.placarNov, placarAdv: r.placarAdv, jogadores: r.encerrado ? r.jogadores : [] };
  },
};

/** Teste com dados reais: último jogo encerrado do Novorizontino na ESPN, já lido no formato do Tigre FC. */
export async function testarEspn() {
  const time = await idTimeEspn();
  if (!time) return { ok: false, motivo: 'Não encontrei o Novorizontino na ESPN.' };
  const ano = Number(diaSP().slice(0, 4));
  for (const liga of LIGAS_ESPN) {
    for (const season of [ano, ano - 1]) {
      const d = await espnGet<{ events?: EspnEvento[] }>(`${liga}/teams/${time}/schedule?season=${season}`).catch(() => ({ events: [] as EspnEvento[] }));
      const fim = (d.events ?? []).filter((e) => e.competitions?.[0]?.status?.type?.completed).sort((a, b) => b.date.localeCompare(a.date))[0];
      if (!fim) continue;
      const s = lerSummaryEspn(await espnGet<EspnSummary>(`${liga}/summary?event=${fim.id}`), time);
      const rival = fim.competitions?.[0]?.competitors?.find((x) => Number(x.team.id) !== time)?.team.displayName;
      return { ok: true, time, liga, evento: fim.id, data: fim.date, rival, ...s };
    }
  }
  return { ok: false, time, motivo: 'Achei o time, mas nenhum jogo encerrado com dados.' };
}

const norm = (s: string | null | undefined) => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Fontes ativas: só a ESPN (ESPN_DESLIGADO=1 desliga a automação). */
export function fontesAtivas(): Fonte[] {
  return process.env.ESPN_DESLIGADO === '1' ? [] : [fonteEspn];
}
