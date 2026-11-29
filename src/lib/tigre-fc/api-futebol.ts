// Cliente da API-Football (api-sports.io). Chave direta (API_FOOTBALL_KEY) ou via RapidAPI (RAPIDAPI_KEY).
// Plano grátis: 100 chamadas/dia — o contador diário fica no Redis e a automação respeita um teto.
import { kvPipeline, kvDisponivel } from '@/lib/kv';
import { diaSP } from './progresso';

const CHAVE = process.env.API_FOOTBALL_KEY ?? '';
const RAPID = process.env.RAPIDAPI_KEY ?? '';
export const apiFutebolAtiva = Boolean(CHAVE || RAPID);
export const TETO_DIARIO = Number(process.env.API_FOOTBALL_TETO ?? 90);

export async function chamadasHoje(): Promise<number> {
  if (!kvDisponivel) return 0;
  try { const [n] = (await kvPipeline([['GET', `tfc:apifut:${diaSP()}`]])) as [string | null]; return Number(n ?? 0); } catch { return 0; }
}

/** GET na API. Devolve `response` (lista). Lança erro se a API reclamar ou se o teto do dia estourou. */
export async function apiGet<T = Record<string, unknown>>(caminho: string, params: Record<string, string | number>): Promise<T[]> {
  if (!apiFutebolAtiva) throw new Error('API-Football sem chave');
  if ((await chamadasHoje()) >= TETO_DIARIO) throw new Error('teto diário da API atingido');
  const base = CHAVE ? 'https://v3.football.api-sports.io' : 'https://api-football-v1.p.rapidapi.com/v3';
  const headers: Record<string, string> = CHAVE
    ? { 'x-apisports-key': CHAVE }
    : { 'x-rapidapi-key': RAPID, 'x-rapidapi-host': 'api-football-v1.p.rapidapi.com' };
  const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])));
  if (kvDisponivel) { try { await kvPipeline([['INCR', `tfc:apifut:${diaSP()}`], ['EXPIRE', `tfc:apifut:${diaSP()}`, 172800]]); } catch { /* contador é best-effort */ } }
  const r = await fetch(`${base}/${caminho}?${qs}`, { headers, cache: 'no-store', signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error(`API-Football ${r.status}`);
  const d = (await r.json()) as { response?: T[]; errors?: unknown };
  const erros = d.errors && (Array.isArray(d.errors) ? d.errors.length : Object.keys(d.errors as object).length);
  if (erros) throw new Error(`API-Football: ${JSON.stringify(d.errors).slice(0, 160)}`);
  return d.response ?? [];
}
