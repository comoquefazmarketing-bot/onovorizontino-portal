// Central do Jogo e Notas da torcida.
// Ao vivo: placar, relógio, lances e estatísticas da ESPN (cache de 25 s no Redis), escalação oficial ligada ao elenco,
// e o que a torcida escalou no Tigre FC. Depois do apito: notas de 0 a 10 por jogador, por 72 h, com XP para quem joga.
import { createHmac } from 'node:crypto';
import { sql, sqlTransacao, garantirSchema } from '@/lib/db';
import { kv, kvDisponivel } from '@/lib/kv';
import { ELENCO_2027 } from '@/data/tigre-fc-2027';
import { buscarPartida, listarPartidas, type Partida } from './tigre-fc/rodada';
import { idTimeEspn, LIGAS_ESPN } from './tigre-fc/fontes';
import { carregarAliases, mapearAtleta } from './tigre-fc/automacao';
import { darXp } from './tigre-fc/jogador';
import { classificar, narrar, placarDoTexto, type TipoLance } from './narracao';

export const JANELA_NOTAS_H = 72;
const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
const ATLETA = new Map(ELENCO_2027.map((a) => [a.id, a]));

let pronto: Promise<void> | null = null;
function garantir() {
  if (!pronto) {
    pronto = garantirSchema().then(() => sqlTransacao([
      { query: `CREATE TABLE IF NOT EXISTS tfc_notas (
          partida_id text NOT NULL, atleta_id text NOT NULL, visitante text NOT NULL, nota integer NOT NULL,
          criado_em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (partida_id, atleta_id, visitante))` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_notas_atleta ON tfc_notas (atleta_id)` },
    ]).then(() => undefined)).catch((e) => { pronto = null; throw e; });
  }
  return pronto;
}

export const visitanteNota = (uid: string | null, ip: string, ua: string) =>
  uid ? `u:${uid}` : `a:${createHmac('sha256', process.env.AUTH_SECRET ?? 'tfc').update(`${ip}|${ua}`).digest('base64url').slice(0, 22)}`;

/** A partida que a Central mostra por padrão: a que está rolando, a que acabou há menos de 72 h ou a próxima. */
export async function partidaEmFoco(): Promise<Partida | null> {
  const ps = (await listarPartidas()).filter((p) => !p.simulacao).sort((a, b) => a.inicio.localeCompare(b.inicio));
  const agora = Date.now();
  const recente = [...ps].reverse().find((p) => new Date(p.inicio).getTime() <= agora && agora - new Date(p.inicio).getTime() < JANELA_NOTAS_H * 3600e3);
  return recente ?? ps.find((p) => new Date(p.inicio).getTime() > agora) ?? ps[ps.length - 1] ?? null;
}

// ── ESPN ao vivo ───────────────────────────────────────────────────────────
export type Lance = { id: string; minuto: string; tipo: string; texto: string; nosso: boolean | null; chave: TipoLance; frase: string };
type Estatistica = { nome: string; nov: string; adv: string };
type Escalado = { nome: string; numero: number | null; atletaId: string | null; titular: boolean; entrou: boolean; saiu: boolean };
export type AoVivo = {
  estado: 'pre' | 'in' | 'post'; relogio: string | null; detalhe: string | null;
  placarNov: number | null; placarAdv: number | null;
  lances: Lance[]; estatisticas: Estatistica[]; escalacao: { formacao: string | null; jogadores: Escalado[] } | null;
};

type J = Record<string, unknown>;
const g = (o: unknown, ...k: (string | number)[]): unknown => k.reduce<unknown>((x, c) => (x && typeof x === 'object' ? (x as J)[c as string] : undefined), o);
const txt = (v: unknown) => (typeof v === 'string' ? v : v === undefined || v === null ? '' : String(v));

async function refEspn(partidaId: string): Promise<number | null> {
  const [l] = await sql(`SELECT fonte_evento FROM tfc_partidas WHERE id = $1`, [partidaId]);
  try { const r = JSON.parse(l?.fonte_evento ?? '{}') as { espn?: number }; return r.espn ?? null; } catch { return null; }
}

async function ligaDoEvento(ref: number) {
  if (kvDisponivel) { try { const l = await kv(['GET', `tfc:espn:liga:${ref}`]); if (l) return String(l); } catch { /* ok */ } }
  return LIGAS_ESPN[0];
}

export async function aoVivo(partidaId: string): Promise<AoVivo | null> {
  const ref = await refEspn(partidaId);
  if (!ref) return null;
  const chave = `tfc:central:${ref}`;
  if (kvDisponivel) { try { const c = await kv(['GET', chave]); if (c) return JSON.parse(String(c)) as AoVivo; } catch { /* ok */ } }
  const time = await idTimeEspn();
  if (!time) return null;
  const r = await fetch(`${ESPN}/${await ligaDoEvento(ref)}/summary?event=${ref}`, {
    headers: { Accept: 'application/json', 'User-Agent': 'onovorizontino.com.br (Central do Jogo)' }, cache: 'no-store', signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) return null;
  const p = await buscarPartida(partidaId).catch(() => null);
  const res = await lerResumo((await r.json()) as J, time, p?.adversario ?? 'Adversário', (p?.mando ?? 'casa') === 'casa');
  if (kvDisponivel) { try { await kv(['SET', chave, JSON.stringify(res), 'EX', res.estado === 'in' ? 25 : res.estado === 'post' ? 600 : 120]); } catch { /* ok */ } }
  // Lance a lance automático: avisos de gol, expulsão, início, intervalo e fim; matéria do resultado no apito final
  if (p) { const { depoisDaLeitura } = await import('./lance-a-lance'); await depoisDaLeitura(p, ref, res).catch(() => null); }
  return res;
}

/** Lê o resumo da ESPN (usado ao vivo e no replay de jogos antigos). */
export async function lerResumo(d: J, time: number, adversario: string, mandoCasa: boolean): Promise<AoVivo> {
  const comp = g(d, 'header', 'competitions', 0);
  const comps = (g(comp, 'competitors') as J[] | undefined) ?? [];
  const nosso = comps.find((c) => Number(g(c, 'team', 'id')) === time);
  const rival = comps.find((c) => Number(g(c, 'team', 'id')) !== time);
  const placar = (c?: J) => { const v = Number(txt(g(c, 'score')) || NaN); return Number.isFinite(v) ? v : null; };
  const st = g(comp, 'status');
  const estado = (txt(g(st, 'type', 'state')) || 'pre') as AoVivo['estado'];

  // Lances em ordem do jogo, com o placar corrente para narrar intervalo e fim
  let corrente: { nov: number; adv: number } | null = { nov: 0, adv: 0 };
  const lances: Lance[] = ((g(d, 'keyEvents') as J[] | undefined) ?? []).map((e, i) => {
    const tid = Number(g(e, 'team', 'id'));
    const bruto = {
      id: txt(g(e, 'id')) || `${i}`, tipoTexto: txt(g(e, 'type', 'text')), texto: txt(g(e, 'text')) || txt(g(e, 'shortText')),
      minuto: txt(g(e, 'clock', 'displayValue')), timeId: tid || null,
      atletas: ((g(e, 'participants') as J[] | undefined) ?? []).map((x) => txt(g(x, 'athlete', 'displayName'))).filter(Boolean),
    };
    const chaveL = classificar(bruto);
    const nossoL = tid ? tid === time : null;
    const pt = placarDoTexto(bruto.texto, adversario);
    if (pt) corrente = pt;
    else if ((chaveL === 'gol') && corrente && nossoL !== null) corrente = nossoL ? { ...corrente, nov: corrente.nov + 1 } : { ...corrente, adv: corrente.adv + 1 };
    return { id: bruto.id, minuto: bruto.minuto, tipo: bruto.tipoTexto, texto: bruto.texto, nosso: nossoL, chave: chaveL,
      frase: narrar(bruto, chaveL, nossoL, adversario, ['gol', 'gol-contra', 'intervalo', 'fim'].includes(chaveL) ? corrente : null, mandoCasa) };
  }).filter((l) => l.tipo || l.texto).reverse().slice(0, 80);

  const times = (g(d, 'boxscore', 'teams') as J[] | undefined) ?? [];
  const tn = times.find((t) => Number(g(t, 'team', 'id')) === time), ta = times.find((t) => Number(g(t, 'team', 'id')) !== time);
  const QUAIS = ['possessionPct', 'totalShots', 'shotsOnTarget', 'wonCorners', 'foulsCommitted', 'offsides', 'saves'];
  const ROT: Record<string, string> = { possessionPct: 'Posse de bola (%)', totalShots: 'Finalizações', shotsOnTarget: 'No alvo', wonCorners: 'Escanteios', foulsCommitted: 'Faltas', offsides: 'Impedimentos', saves: 'Defesas' };
  const valor = (t: J | undefined, n: string) => txt(((g(t, 'statistics') as J[] | undefined) ?? []).find((s) => g(s, 'name') === n)?.displayValue);
  const estatisticas = QUAIS.map((n) => ({ nome: ROT[n], nov: valor(tn, n), adv: valor(ta, n) })).filter((x) => x.nov || x.adv);

  await carregarAliases();
  const roster = ((g(d, 'rosters') as J[] | undefined) ?? []).find((x) => Number(g(x, 'team', 'id')) === time);
  const jogadores: Escalado[] = ((g(roster, 'roster') as J[] | undefined) ?? []).map((it) => {
    const nome = txt(g(it, 'athlete', 'displayName')) || txt(g(it, 'athlete', 'fullName'));
    const numero = Number(txt(g(it, 'jersey'))) || null;
    return { nome, numero, atletaId: mapearAtleta({ nome, numero }), titular: Boolean(g(it, 'starter')), entrou: Boolean(g(it, 'subbedIn')), saiu: Boolean(g(it, 'subbedOut')) };
  });

  const res: AoVivo = {
    estado, relogio: txt(g(st, 'displayClock')) || null, detalhe: txt(g(st, 'type', 'shortDetail')) || null,
    placarNov: placar(nosso), placarAdv: placar(rival), lances, estatisticas,
    escalacao: jogadores.length ? { formacao: txt(g(roster, 'formation')) || null, jogadores } : null,
  };
  return res;
}

// ── O que a torcida escalou no Tigre FC ────────────────────────────────────
export async function escolhasDaTorcida(partidaId: string) {
  await garantirSchema();
  const [t] = await sql(`SELECT count(*) AS n FROM tfc_escalacoes WHERE partida_id = $1`, [partidaId]);
  const total = Number(t?.n ?? 0);
  if (!total) return { total: 0, maisEscalados: [], capitaes: [], placares: [] };
  const mais = await sql(`SELECT a AS id, count(*) AS n FROM tfc_escalacoes, unnest(string_to_array(atletas, ',')) AS a WHERE partida_id = $1 GROUP BY a ORDER BY n DESC LIMIT 11`, [partidaId]);
  const cap = await sql(`SELECT capitao_id AS id, count(*) AS n FROM tfc_escalacoes WHERE partida_id = $1 GROUP BY capitao_id ORDER BY n DESC LIMIT 3`, [partidaId]);
  const plac = await sql(`SELECT palpite_nov AS a, palpite_adv AS b, count(*) AS n FROM tfc_escalacoes WHERE partida_id = $1 GROUP BY 1, 2 ORDER BY n DESC LIMIT 3`, [partidaId]);
  const comNome = (l: { id: string | null; n: string | null }) => ({ id: l.id!, nome: ATLETA.get(l.id!)?.nome ?? l.id!, pct: Math.round((Number(l.n) / total) * 100) });
  return {
    total,
    maisEscalados: mais.map((l) => comNome({ id: l.id, n: l.n })),
    capitaes: cap.map((l) => comNome({ id: l.id, n: l.n })),
    placares: plac.map((l) => ({ nov: Number(l.a), adv: Number(l.b), pct: Math.round((Number(l.n) / total) * 100) })),
  };
}

// ── Notas da torcida ───────────────────────────────────────────────────────
export function notasAbertas(p: Partida) {
  const ini = new Date(p.inicio).getTime();
  const fim = ini + 105 * 60e3; // ~ apito final (90 min + intervalo); confirmada por estado "post" quando houver
  return (p.status === 'encerrada' || p.status === 'processada' || Date.now() >= fim) && Date.now() - ini < JANELA_NOTAS_H * 3600e3;
}

/** Quem pode receber nota: quem entrou em campo (scouts) ou, antes disso, a escalação da ESPN/titulares oficiais. */
export async function atletasDaPartida(p: Partida, vivo: AoVivo | null): Promise<string[]> {
  const sc = await sql(`SELECT atleta_id FROM tfc_scouts WHERE partida_id = $1 AND minutos > 0`, [p.id]).catch(() => []);
  if (sc.length) return sc.map((l) => l.atleta_id!).filter((id) => ATLETA.has(id));
  const daEspn = (vivo?.escalacao?.jogadores ?? []).filter((j) => j.atletaId && (j.titular || j.entrou)).map((j) => j.atletaId!);
  if (daEspn.length) return [...new Set(daEspn)];
  return p.titularesOficiais.filter((id) => ATLETA.has(id));
}

export async function resultadoNotas(partidaId: string, visitante: string | null) {
  await garantir();
  const linhas = await sql(`SELECT atleta_id, avg(nota)::numeric(4,2) AS media, count(*) AS n FROM tfc_notas WHERE partida_id = $1 GROUP BY atleta_id ORDER BY media DESC, n DESC`, [partidaId]);
  const minhas = visitante ? await sql(`SELECT atleta_id, nota FROM tfc_notas WHERE partida_id = $1 AND visitante = $2`, [partidaId, visitante]) : [];
  const [v] = await sql(`SELECT count(DISTINCT visitante) AS n FROM tfc_notas WHERE partida_id = $1`, [partidaId]);
  return {
    votantes: Number(v?.n ?? 0),
    medias: linhas.map((l) => ({ id: l.atleta_id!, nome: ATLETA.get(l.atleta_id!)?.nome ?? l.atleta_id!, media: Number(l.media), votos: Number(l.n) })),
    minhas: Object.fromEntries(minhas.map((m) => [m.atleta_id!, Number(m.nota)])) as Record<string, number>,
  };
}

export async function darNotas(partidaId: string, notas: Record<string, number>, visitante: string, uid: string | null) {
  await garantir();
  const p = await buscarPartida(partidaId);
  if (!p || p.simulacao) return { ok: false as const, motivo: 'Jogo não encontrado.' };
  if (!notasAbertas(p)) return { ok: false as const, motivo: 'As notas abrem no apito final e ficam abertas por 72 horas.' };
  const validos = new Set(await atletasDaPartida(p, await aoVivo(partidaId).catch(() => null)));
  const itens = Object.entries(notas).filter(([id, n]) => validos.has(id) && Number.isInteger(n) && n >= 0 && n <= 10);
  if (!itens.length) return { ok: false as const, motivo: 'Dê nota para pelo menos um jogador.' };
  for (const [id, n] of itens) {
    await sql(`INSERT INTO tfc_notas (partida_id, atleta_id, visitante, nota) VALUES ($1, $2, $3, $4)
               ON CONFLICT (partida_id, atleta_id, visitante) DO UPDATE SET nota = EXCLUDED.nota`, [partidaId, id, visitante, n]);
  }
  const xp = uid ? (await darXp(uid, 'nota_jogo', partidaId).catch(() => ({ ganho: 0 }))).ganho : 0;
  return { ok: true as const, xp };
}

/** Média geral do atleta nas notas da torcida (todas as partidas reais). */
export async function notaMediaAtleta(atletaId: string) {
  await garantir();
  const [l] = await sql(`SELECT avg(n.nota)::numeric(4,2) AS media, count(*) AS votos, count(DISTINCT n.partida_id) AS jogos
    FROM tfc_notas n JOIN tfc_partidas p ON p.id = n.partida_id WHERE n.atleta_id = $1 AND NOT COALESCE(p.simulacao, false)`, [atletaId]);
  return { media: l?.media ? Number(l.media) : null, votos: Number(l?.votos ?? 0), jogos: Number(l?.jogos ?? 0) };
}
