// Automação da operação do Tigre FC: horários, escalação oficial, placar, scouts, cálculo de pontos e
// encerramento de boatos — sem ninguém precisar abrir o admin. Disparada por tráfego (after()),
// pelo agendador do GitHub e pelo cron diário da Vercel. Tudo idempotente e protegido por trava no Redis.
import { sql, garantirSchema } from '@/lib/db';
import { kv, kvPipeline, kvDisponivel } from '@/lib/kv';
import { ELENCO_2027, FORMACOES } from '@/data/tigre-fc-2027';
import { apiGet, apiFutebolAtiva, chamadasHoje, TETO_DIARIO } from './api-futebol';
import { listarPartidas, salvarResultado, processarPartida, travarPartidasIniciadas, type Partida } from './rodada';
import { resolverBoato } from './boatos';
import { diaSP } from './progresso';
import type { Scout } from './pontuacao';

const MIN = 60_000;
const norm = (s: string | null | undefined) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

// ── Registro (últimos 50 eventos, para o painel do admin) ───────────────────
export async function registrar(msg: string) {
  if (!kvDisponivel) return;
  try { await kvPipeline([['LPUSH', 'tfc:auto:log', JSON.stringify({ t: new Date().toISOString(), msg })], ['LTRIM', 'tfc:auto:log', 0, 49]]); } catch { /* ok */ }
}

/** Executa no máximo 1× por `seg` segundos (trava no Redis). Sem Redis, não executa tarefas com custo de API. */
async function aCada(chave: string, seg: number): Promise<boolean> {
  if (!kvDisponivel) return false;
  try { return (await kv(['SET', `tfc:auto:t:${chave}`, '1', 'NX', 'EX', seg])) === 'OK'; } catch { return false; }
}

// ── Elenco ↔ nomes da API ──────────────────────────────────────────────────
type Ref = { nome: string; numero?: number | null };
const INDICE = ELENCO_2027.map((a) => ({ id: a.id, numero: a.numero ?? null, nomes: [norm(a.nome), norm(a.id.replace(/-/g, ' '))] }));

export function mapearAtleta(r: Ref): string | null {
  const n = norm(r.nome);
  if (!n) return null;
  const exato = INDICE.find((a) => a.nomes.includes(n));
  if (exato) return exato.id;
  const partes = n.split(' ');
  const ultimo = partes[partes.length - 1];
  // "J. Lora" / "L. Oyama": inicial + sobrenome
  const abreviado = partes.length >= 2 && partes[0].length === 1
    ? INDICE.filter((a) => a.nomes.some((x) => x.endsWith(` ${ultimo}`) && x.startsWith(partes[0])))
    : [];
  if (abreviado.length === 1) return abreviado[0].id;
  const porUltimo = INDICE.filter((a) => a.nomes.some((x) => x.split(' ').includes(ultimo)));
  if (porUltimo.length === 1) return porUltimo[0].id;
  const contem = INDICE.filter((a) => a.nomes.some((x) => x.length > 3 && (n.includes(x) || x.includes(n))));
  if (contem.length === 1) return contem[0].id;
  if (r.numero) { const porNumero = INDICE.filter((a) => a.numero === r.numero); if (porNumero.length === 1) return porNumero[0].id; }
  return null;
}

// ── Time do Novorizontino na API ───────────────────────────────────────────
async function idNovorizontino(): Promise<number | null> {
  const fixo = Number(process.env.API_FOOTBALL_TEAM_ID);
  if (fixo) return fixo;
  if (kvDisponivel) { try { const c = await kv(['GET', 'tfc:auto:teamid']); if (c) return Number(c); } catch { /* ok */ } }
  const r = await apiGet<{ team: { id: number; name: string; country: string } }>('teams', { search: 'Novorizontino' });
  const t = r.find((x) => norm(x.team.country) === 'brazil') ?? r[0];
  if (!t) return null;
  if (kvDisponivel) { try { await kv(['SET', 'tfc:auto:teamid', String(t.team.id), 'EX', 30 * 86400]); } catch { /* ok */ } }
  return t.team.id;
}

type Fixture = {
  fixture: { id: number; date: string; status: { short: string }; venue?: { name?: string | null; city?: string | null } };
  league: { name: string };
  teams: { home: { id: number; name: string }; away: { id: number; name: string } };
  goals: { home: number | null; away: number | null };
};

const IGNORAR = new Set(['red', 'bull', 'sp', 'fc', 'ec', 'ac', 'ca', 'clube', 'esporte', 'sport', 'club']);
function mesmoAdversario(nosso: string, api: string) {
  const a = norm(api);
  return norm(nosso).split(' ').filter((t) => t.length > 2 && !IGNORAR.has(t)).some((t) => a.includes(t));
}

// ── 1. Calendário: horário, estádio e id do jogo na API (a cada 6 h) ────────
async function sincronizarCalendario(time: number, partidas: Partida[]) {
  if (!(await aCada('calendario', 6 * 3600))) return;
  const anos = [...new Set(partidas.map((p) => new Date(p.inicio).getUTCFullYear()))];
  for (const ano of anos) {
    const jogos = await apiGet<Fixture>('fixtures', { team: time, season: ano });
    for (const f of jogos) {
      const dia = diaSP(new Date(f.fixture.date));
      const rival = f.teams.home.id === time ? f.teams.away.name : f.teams.home.name;
      const p = partidas.find((x) => diaSP(new Date(x.inicio)) === dia && mesmoAdversario(x.adversario, rival));
      if (!p) continue;
      const horarioDefinido = !['TBD', 'PST', 'CANC'].includes(f.fixture.status.short);
      const local = [f.fixture.venue?.name, f.fixture.venue?.city].filter(Boolean).join(' · ') || null;
      const mudouHorario = horarioDefinido && (!p.horarioConfirmado || Math.abs(new Date(p.inicio).getTime() - new Date(f.fixture.date).getTime()) > MIN);
      await sql(
        `UPDATE tfc_partidas SET api_fixture_id = $2, local = COALESCE($3, local)
           ${mudouHorario ? ', inicio = $4::timestamptz, horario_confirmado = true' : ''}
         WHERE id = $1 AND status = 'agendada'`,
        mudouHorario ? [p.id, f.fixture.id, local, f.fixture.date] : [p.id, f.fixture.id, local]);
      if (mudouHorario) await registrar(`Horário confirmado: ${p.adversario} em ${new Date(f.fixture.date).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}`);
    }
  }
}

// ── 2. Escalação oficial (de 75 min antes até o apito) ─────────────────────
async function sincronizarEscalacao(time: number, p: Partida & { fixture: number | null }) {
  if (!p.fixture || p.titularesOficiais.length === 11) return;
  const t = new Date(p.inicio).getTime(), agora = Date.now();
  if (agora < t - 75 * MIN || agora > t + 30 * MIN) return;
  if (!(await aCada(`lineup:${p.id}`, 8 * 60))) return;
  const r = await apiGet<{ team: { id: number }; formation: string | null; startXI: { player: { name: string; number: number | null } }[] }>('fixtures/lineups', { fixture: p.fixture });
  const nosso = r.find((x) => x.team.id === time);
  if (!nosso || !nosso.startXI?.length) return;
  const ids = nosso.startXI.map((s) => mapearAtleta({ nome: s.player.name, numero: s.player.number }));
  const faltam = nosso.startXI.filter((_, i) => !ids[i]).map((s) => s.player.name);
  const titulares = ids.filter((x): x is string => Boolean(x));
  const formacao = nosso.formation && FORMACOES[nosso.formation] ? nosso.formation : null;
  if (titulares.length !== 11) {
    await guardarNaoMapeados(p.id, faltam);
    await registrar(`Escalação de ${p.adversario}: ${titulares.length}/11 reconhecidos (${faltam.join(', ')}).`);
    return; // a Leitura de jogo só vale com os 11; o admin vê o alerta
  }
  await sql(`UPDATE tfc_partidas SET titulares_oficiais = $2, formacao_oficial = COALESCE($3, formacao_oficial) WHERE id = $1 AND status <> 'processada'`,
    [p.id, titulares.join(','), formacao]);
  await registrar(`Escalação oficial de ${p.adversario} carregada${formacao ? ` (${formacao})` : ''}.`);
}

async function guardarNaoMapeados(partidaId: string, nomes: string[]) {
  if (!kvDisponivel || !nomes.length) return;
  try { await kvPipeline([['SADD', `tfc:auto:naomap:${partidaId}`, ...nomes], ['EXPIRE', `tfc:auto:naomap:${partidaId}`, 30 * 86400]]); } catch { /* ok */ }
}

// ── 3. Resultado, scouts e pontos (do fim do jogo até 2 passadas) ──────────
type Estatistica = {
  player: { name: string };
  statistics: { games: { minutes: number | null; substitute: boolean | null; number: number | null };
    goals: { total: number | null; assists: number | null }; cards: { yellow: number | null; red: number | null } }[];
};

async function sincronizarResultado(time: number, p: Partida & { fixture: number | null; autoStatus: string | null; autoEm: string | null; passadas: number }) {
  if (!p.fixture) return;
  const t = new Date(p.inicio).getTime(), agora = Date.now();
  if (agora < t + 110 * MIN) return; // jogo ainda rolando
  if (p.status === 'processada' && !p.autoStatus) return; // admin processou manualmente: não mexe
  if (p.passadas >= 2) return;
  if (p.passadas === 1 && p.autoEm && agora < new Date(p.autoEm).getTime() + 3 * 3600_000) return; // 2ª passada 3 h depois
  if (agora > t + 72 * 3600_000) return; // janela encerrada
  if (!(await aCada(`resultado:${p.id}`, 10 * 60))) return;

  const [f] = await apiGet<Fixture>('fixtures', { id: p.fixture });
  if (!f || !['FT', 'AET', 'PEN'].includes(f.fixture.status.short)) return;
  const casa = f.teams.home.id === time;
  const placarNov = casa ? f.goals.home : f.goals.away, placarAdv = casa ? f.goals.away : f.goals.home;
  if (placarNov === null || placarAdv === null) return;

  const stats = await apiGet<{ team: { id: number }; players: Estatistica[] }>('fixtures/players', { fixture: p.fixture, team: time });
  const jogadores = stats.find((x) => x.team.id === time)?.players ?? [];
  const semScouts = jogadores.length === 0;
  // Sem estatística por jogador: espera até 6 h depois do jogo antes de processar só com placar.
  if (semScouts && agora < t + 6 * 3600_000) { await registrar(`${p.adversario}: placar ${placarNov}×${placarAdv}, aguardando estatísticas.`); return; }

  const scouts: Scout[] = []; const faltam: string[] = [];
  for (const j of jogadores) {
    const s = j.statistics?.[0]; if (!s) continue;
    const minutos = s.games.minutes ?? 0; if (minutos <= 0) continue;
    const id = mapearAtleta({ nome: j.player.name, numero: s.games.number });
    if (!id) { faltam.push(j.player.name); continue; }
    scouts.push({ atletaId: id, titular: s.games.substitute === false, minutos,
      gols: s.goals.total ?? 0, assist: s.goals.assists ?? 0, amarelo: s.cards.yellow ?? 0, vermelho: s.cards.red ?? 0 });
  }
  await guardarNaoMapeados(p.id, faltam);
  await salvarResultado(p.id, {
    placarNov, placarAdv, formacaoOficial: p.formacaoOficial,
    titularesOficiais: p.titularesOficiais.length === 11 ? p.titularesOficiais : scouts.filter((s) => s.titular).map((s) => s.atletaId),
    scouts,
  });
  const r = await processarPartida(p.id);
  await sql(`UPDATE tfc_partidas SET auto_status = $2, auto_em = now(), auto_passadas = auto_passadas + 1 WHERE id = $1`,
    [p.id, semScouts ? 'sem-scouts' : faltam.length ? 'parcial' : 'ok']);
  await registrar(`Pontos de ${p.adversario} ${p.passadas ? 'recalculados' : 'calculados'}: ${placarNov}×${placarAdv}, ${r.escalacoes} escalações, ${scouts.length} jogadores${faltam.length ? `, sem reconhecer: ${faltam.join(', ')}` : ''}${semScouts ? ' (sem estatísticas da API)' : ''}.`);
}

// ── 4. Boatos: prazo vencido e contratação confirmada ───────────────────────
async function sincronizarBoatos(time: number | null) {
  // Prazo vencido sem anúncio → "não veio" (não gasta API)
  const vencidos = await sql(`SELECT id, jogador FROM tfc_boatos WHERE status = 'aberto' AND prazo IS NOT NULL AND prazo < now() - interval '1 hour'`);
  for (const b of vencidos) { await resolverBoato(b.id!, 'nao_fechou'); await registrar(`Boato encerrado pelo prazo: ${b.jogador} não veio.`); }

  if (!time || !(await aCada('transferencias', 12 * 3600))) return;
  const abertos = await sql(`SELECT id, jogador, criado_em FROM tfc_boatos WHERE status = 'aberto'`);
  if (!abertos.length) return;
  const r = await apiGet<{ player: { name: string }; transfers: { date: string; teams: { in: { id: number } } }[] }>('transfers', { team: time });
  for (const b of abertos) {
    const alvo = norm(b.jogador);
    const veio = r.some((x) => {
      const n = norm(x.player.name);
      const casa = n === alvo || (alvo.split(' ').length > 1 && n.includes(alvo.split(' ').pop()!) && n[0] === alvo[0]) || alvo.includes(n);
      return casa && x.transfers.some((t) => t.teams.in.id === time && new Date(t.date).getTime() >= new Date(b.criado_em!).getTime() - 30 * 86400_000);
    });
    if (veio) { await resolverBoato(b.id!, 'fechou'); await registrar(`Boato confirmado: ${b.jogador} veio! Acertadores ganharam XP.`); }
  }
}

// ── Orquestração ────────────────────────────────────────────────────────────
let rodandoAqui = false;

export async function rodarAutomacao(origem: string) {
  if (rodandoAqui) return { ok: true, motivo: 'em-andamento' };
  // Disparo por visita: no máximo 1× por minuto no site inteiro (o resto das visitas não custa nada).
  if (origem === 'trafego' && !(await aCada('trafego', 60))) return { ok: true, motivo: 'recente' };
  if (kvDisponivel) {
    try { if ((await kv(['SET', 'tfc:auto:lock', origem, 'NX', 'EX', 90])) !== 'OK') return { ok: true, motivo: 'em-andamento' }; } catch { /* segue */ }
  }
  rodandoAqui = true;
  const feito: string[] = [];
  try {
    await garantirSchema();
    await travarPartidasIniciadas().catch(() => 0);
    await sincronizarBoatos(null).then(() => feito.push('boatos-prazo')).catch((e) => registrar(`Boatos: ${(e as Error).message}`));
    if (!apiFutebolAtiva) return { ok: true, motivo: 'sem-chave-api', feito };

    const time = await idNovorizontino();
    if (!time) { await registrar('Não encontrei o Novorizontino na API-Football.'); return { ok: false, motivo: 'time-nao-encontrado', feito }; }

    const base = await listarPartidas();
    await sincronizarCalendario(time, base).then(() => feito.push('calendario')).catch((e) => registrar(`Calendário: ${(e as Error).message}`));

    const linhas = await sql(`SELECT id, api_fixture_id, auto_status, auto_em, auto_passadas FROM tfc_partidas`);
    const extra = new Map(linhas.map((l) => [l.id!, l]));
    const partidas = (await listarPartidas()).map((p) => {
      const e = extra.get(p.id);
      return { ...p, fixture: e?.api_fixture_id ? Number(e.api_fixture_id) : null, autoStatus: e?.auto_status ?? null, autoEm: e?.auto_em ?? null, passadas: Number(e?.auto_passadas ?? 0) };
    });
    for (const p of partidas) {
      await sincronizarEscalacao(time, p).catch((e) => registrar(`Escalação ${p.adversario}: ${(e as Error).message}`));
      await sincronizarResultado(time, p).catch((e) => registrar(`Resultado ${p.adversario}: ${(e as Error).message}`));
    }
    feito.push('partidas');
    await sincronizarBoatos(time).then(() => feito.push('boatos')).catch((e) => registrar(`Transferências: ${(e as Error).message}`));
    return { ok: true, feito };
  } finally {
    rodandoAqui = false;
    if (kvDisponivel) { try { await kv(['DEL', 'tfc:auto:lock']); } catch { /* expira sozinho */ } }
  }
}

export async function statusAutomacao() {
  let log: { t: string; msg: string }[] = [];
  let naoMapeados: Record<string, string[]> = {};
  let teamId: string | null = null;
  if (kvDisponivel) {
    try {
      const [l, tid] = (await kvPipeline([['LRANGE', 'tfc:auto:log', 0, 49], ['GET', 'tfc:auto:teamid']])) as [string[], string | null];
      log = (l ?? []).map((x) => JSON.parse(x)); teamId = tid;
      const partidas = await sql(`SELECT id FROM tfc_partidas`);
      const sets = partidas.length ? ((await kvPipeline(partidas.map((p) => ['SMEMBERS', `tfc:auto:naomap:${p.id}`]))) as string[][]) : [];
      naoMapeados = Object.fromEntries(partidas.map((p, i) => [p.id!, sets[i] ?? []]).filter(([, v]) => (v as string[]).length));
    } catch { /* sem Redis */ }
  }
  return { apiConfigurada: apiFutebolAtiva, chamadasHoje: await chamadasHoje(), teto: TETO_DIARIO, teamId: process.env.API_FOOTBALL_TEAM_ID ?? teamId, log, naoMapeados };
}
