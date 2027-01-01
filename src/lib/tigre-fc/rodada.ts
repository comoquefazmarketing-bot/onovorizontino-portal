// Serviço das rodadas do Tigre FC: partidas, escalações com trava, scouts, processamento idempotente,
// rankings de pontos, ligas, conquistas e divisões. Fonte da verdade: Postgres (Neon).
import { sql, sqlTransacao, garantirSchema, type Linha } from '@/lib/db';
import { ELENCO_2027, FORMACOES, TABELA_PAULISTAO_2027, PAULISTAO_2027, HORA_TRAVA_PROVISORIA, type Posicao } from '@/data/tigre-fc-2027';
import {
  calcularEscalacao, craquesDaRodada, DIVISOES, MAX_RESERVAS, type EscalacaoUsuario, type EventoPontos, type Scout,
} from './pontuacao';
import { darXp, reconstruirRanking } from './jogador';
import { gerarAvisosDaPartida } from './social';

const POSICOES: Record<string, Posicao> = Object.fromEntries(ELENCO_2027.map((a) => [a.id, a.posicao]));
const IDS_ELENCO = new Set(ELENCO_2027.map((a) => a.id));

/** Array literal do Postgres com todos os itens entre aspas (seguro para unnest). */
const pgArr = (xs: (string | number)[]) =>
  `{${xs.map((x) => `"${String(x).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`).join(',')}}`;

const n = (v: string | null | undefined) => (v === null || v === undefined ? null : Number(v));
const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ── Partidas ───────────────────────────────────────────────────────────────
export type Partida = {
  id: string; competicao: string; rodada: number; adversario: string; mando: 'casa' | 'fora'; inicio: string;
  status: 'agendada' | 'travada' | 'encerrada' | 'processada';
  placarNov: number | null; placarAdv: number | null; formacaoOficial: string | null; titularesOficiais: string[];
  travada: boolean; local: string | null; horarioConfirmado: boolean;
  /** Jogo-teste com bots: fora da contagem, dos rankings reais, de XP e de conquistas. */
  simulacao: boolean;
};

const paraPartida = (l: Linha): Partida => {
  const inicio = l.inicio!;
  const status = (l.status ?? 'agendada') as Partida['status'];
  return {
    id: l.id!, competicao: l.competicao!, rodada: Number(l.rodada), adversario: l.adversario!, mando: (l.mando as 'casa' | 'fora') ?? 'casa',
    inicio, status, placarNov: n(l.placar_nov), placarAdv: n(l.placar_adv), formacaoOficial: l.formacao_oficial,
    titularesOficiais: l.titulares_oficiais ? l.titulares_oficiais.split(',').filter(Boolean) : [],
    travada: status !== 'agendada' || new Date(inicio).getTime() <= Date.now(),
    local: l.local ?? null, horarioConfirmado: l.horario_confirmado !== 'f', simulacao: l.simulacao === 't',
  };
};

// ── Tabela oficial semeada automaticamente (não sobrescreve horário já confirmado pelo admin ou pela automação; só troca o provisório pelo oficial) ──
let semeado: Promise<void> | null = null;
function semearTabela() {
  if (!semeado) {
    const cidade = (nome: string) => PAULISTAO_2027.find((c) => c.nome === nome)?.cidade ?? null;
    const jogos = TABELA_PAULISTAO_2027.map((j) => ({
      id: `paulistao-2027-r${j.rodada}-${slug(j.adversario)}`, rodada: j.rodada, adversario: j.adversario, mando: j.mando,
      inicio: `${j.data}T${j.hora ?? HORA_TRAVA_PROVISORIA}:00-03:00`, confirmado: Boolean(j.hora), local: j.local ?? (j.mando === 'casa' ? 'Jorjão · Novo Horizonte' : cidade(j.adversario)),
    }));
    semeado = sql(
      `INSERT INTO tfc_partidas (id, competicao, rodada, adversario, mando, inicio, local, horario_confirmado)
       SELECT id, 'paulistao-2027', rodada, adversario, mando, inicio, local, confirmado
       FROM unnest($1::text[], $2::int[], $3::text[], $4::text[], $5::timestamptz[], $6::text[], $7::boolean[]) AS x(id, rodada, adversario, mando, inicio, local, confirmado)
       ON CONFLICT (id) DO UPDATE SET inicio = EXCLUDED.inicio, local = EXCLUDED.local, horario_confirmado = true
         WHERE EXCLUDED.horario_confirmado AND tfc_partidas.status = 'agendada'
           AND (NOT tfc_partidas.horario_confirmado OR tfc_partidas.inicio <> EXCLUDED.inicio)`,
      [pgArr(jogos.map((j) => j.id)), pgArr(jogos.map((j) => j.rodada)), pgArr(jogos.map((j) => j.adversario)),
        pgArr(jogos.map((j) => j.mando)), pgArr(jogos.map((j) => j.inicio)), pgArr(jogos.map((j) => j.local ?? '')), pgArr(jogos.map((j) => String(j.confirmado)))],
    ).then(() => undefined).catch((e) => { semeado = null; throw e; });
  }
  return semeado;
}

export async function listarPartidas(incluirSimulacao = false) {
  await garantirSchema();
  await semearTabela();
  return (await sql(`SELECT * FROM tfc_partidas ${incluirSimulacao ? '' : 'WHERE NOT simulacao'} ORDER BY inicio`)).map(paraPartida);
}

export async function buscarPartida(id: string) {
  await garantirSchema();
  const [l] = await sql(`SELECT * FROM tfc_partidas WHERE id = $1`, [id]);
  return l ? paraPartida(l) : null;
}

/** Próxima partida ainda não processada (até 6 h depois do início); senão a última processada. */
export async function partidaDaVez() {
  await garantirSchema();
  await semearTabela();
  const [prox] = await sql(
    `SELECT * FROM tfc_partidas WHERE NOT simulacao AND status <> 'processada' AND inicio > now() - interval '6 hours' ORDER BY inicio LIMIT 1`);
  if (prox) return paraPartida(prox);
  const [ult] = await sql(`SELECT * FROM tfc_partidas WHERE NOT simulacao AND status = 'processada' ORDER BY inicio DESC LIMIT 1`);
  return ult ? paraPartida(ult) : null;
}

export async function criarPartida(d: { competicao: string; rodada: number; adversario: string; mando: string; inicio: string }) {
  await garantirSchema();
  const id = `${d.competicao}-r${d.rodada}-${slug(d.adversario)}`.slice(0, 80);
  await sql(
    `INSERT INTO tfc_partidas (id, competicao, rodada, adversario, mando, inicio, horario_confirmado) VALUES ($1, $2, $3, $4, $5, $6::timestamptz, true)
     ON CONFLICT (id) DO UPDATE SET adversario = EXCLUDED.adversario, mando = EXCLUDED.mando, inicio = EXCLUDED.inicio, horario_confirmado = true`,
    [id, d.competicao, d.rodada, d.adversario, d.mando === 'fora' ? 'fora' : 'casa', d.inicio]);
  return id;
}

export async function removerPartida(id: string) {
  await sql(`DELETE FROM tfc_partidas WHERE id = $1`, [id]);
}

/** Cron: marca como travadas as partidas que já começaram (a trava real é a checagem de horário). */
export async function travarPartidasIniciadas() {
  await garantirSchema();
  const r = await sql(`UPDATE tfc_partidas SET status = 'travada' WHERE status = 'agendada' AND inicio <= now() RETURNING id`);
  return r.length;
}

// ── Escalação do torcedor ──────────────────────────────────────────────────
export type EntradaEscalacao = EscalacaoUsuario;

export function validarEscalacao(e: Partial<EntradaEscalacao>): { ok: true; esc: EntradaEscalacao } | { ok: false; motivo: string } {
  if (!e.formacao || !FORMACOES[e.formacao]) return { ok: false, motivo: 'Formação inválida.' };
  const atletas = Array.isArray(e.atletas) ? e.atletas.map(String) : [];
  if (atletas.length !== 11 || new Set(atletas).size !== 11) return { ok: false, motivo: 'Escale 11 jogadores diferentes.' };
  if (!atletas.every((id) => IDS_ELENCO.has(id))) return { ok: false, motivo: 'Só vale jogador do elenco atual.' };
  if (!e.capitaoId || !atletas.includes(e.capitaoId)) return { ok: false, motivo: 'Escolha o capitão entre os 11.' };
  if (!e.heroiId || !atletas.includes(e.heroiId)) return { ok: false, motivo: 'Escolha o herói entre os 11.' };
  const reservas = (Array.isArray(e.reservas) ? e.reservas.map(String) : []).filter(Boolean);
  if (reservas.length > MAX_RESERVAS) return { ok: false, motivo: `O banco tem no máximo ${MAX_RESERVAS} reservas.` };
  if (new Set(reservas).size !== reservas.length || reservas.some((id) => atletas.includes(id))) return { ok: false, motivo: 'Um reserva não pode repetir nem estar entre os 11.' };
  if (!reservas.every((id) => IDS_ELENCO.has(id))) return { ok: false, motivo: 'Só vale reserva do elenco atual.' };
  const pn = Number(e.palpiteNov), pa = Number(e.palpiteAdv);
  if (!Number.isInteger(pn) || !Number.isInteger(pa) || pn < 0 || pa < 0 || pn > 15 || pa > 15) return { ok: false, motivo: 'Palpite de placar inválido.' };
  return { ok: true, esc: { formacao: e.formacao, atletas, reservas, capitaoId: e.capitaoId, heroiId: e.heroiId, palpiteNov: pn, palpiteAdv: pa } };
}

export async function buscarEscalacao(usuarioId: string, partidaId: string): Promise<(EntradaEscalacao & { salvaEm: string }) | null> {
  await garantirSchema();
  const [l] = await sql(`SELECT * FROM tfc_escalacoes WHERE usuario_id = $1 AND partida_id = $2`, [usuarioId, partidaId]);
  if (!l) return null;
  return {
    formacao: l.formacao!, atletas: l.atletas!.split(','), reservas: (l.reservas ?? '').split(',').filter(Boolean),
    capitaoId: l.capitao_id!, heroiId: l.heroi_id!,
    palpiteNov: Number(l.palpite_nov), palpiteAdv: Number(l.palpite_adv), salvaEm: l.salva_em!,
  };
}

/** A última escalação salva do torcedor em outra partida (para o botão "Repetir meu último time"). */
export async function ultimaEscalacao(usuarioId: string, excetoPartida: string): Promise<(EntradaEscalacao & { salvaEm: string }) | null> {
  await garantirSchema();
  const [l] = await sql(
    `SELECT e.* FROM tfc_escalacoes e JOIN tfc_partidas p ON p.id = e.partida_id
      WHERE e.usuario_id = $1 AND e.partida_id <> $2 AND NOT p.simulacao ORDER BY e.salva_em DESC LIMIT 1`, [usuarioId, excetoPartida]);
  if (!l) return null;
  return {
    formacao: l.formacao!, atletas: l.atletas!.split(','), reservas: (l.reservas ?? '').split(',').filter(Boolean),
    capitaoId: l.capitao_id!, heroiId: l.heroi_id!,
    palpiteNov: Number(l.palpite_nov), palpiteAdv: Number(l.palpite_adv), salvaEm: l.salva_em!,
  };
}

export async function salvarEscalacao(usuarioId: string, partidaId: string, esc: EntradaEscalacao, o: { admin?: boolean } = {}) {
  const p = await buscarPartida(partidaId);
  if (!p || (p.simulacao && !o.admin)) return { ok: false as const, motivo: 'Partida não encontrada.' };
  // Trava pelo relógio do servidor, dentro da própria query (nada depende do relógio do aparelho).
  const r = await sql(
    `INSERT INTO tfc_escalacoes (usuario_id, partida_id, formacao, atletas, capitao_id, heroi_id, palpite_nov, palpite_adv, reservas)
     SELECT $1, $2, $3, $4, $5, $6, $7, $8, $9 FROM tfc_partidas WHERE id = $2 AND status = 'agendada' AND inicio > now()
     ON CONFLICT (usuario_id, partida_id) DO UPDATE SET formacao = EXCLUDED.formacao, atletas = EXCLUDED.atletas, reservas = EXCLUDED.reservas,
       capitao_id = EXCLUDED.capitao_id, heroi_id = EXCLUDED.heroi_id, palpite_nov = EXCLUDED.palpite_nov,
       palpite_adv = EXCLUDED.palpite_adv, salva_em = now()
     RETURNING (xmax = 0) AS nova`,
    [usuarioId, partidaId, esc.formacao, esc.atletas.join(','), esc.capitaoId, esc.heroiId, esc.palpiteNov, esc.palpiteAdv, (esc.reservas ?? []).join(',')]);
  if (!r.length) return { ok: false as const, motivo: 'A escalação desta partida já está travada.' };

  let xp = 0;
  if (r[0].nova === 't' && !p.simulacao) {
    xp += (await darXp(usuarioId, 'escalou_rodada', partidaId)).ganho;
    await sql(`INSERT INTO tfc_conquistas_usuario (usuario_id, conquista_id) VALUES ($1, 'primeiro_passo') ON CONFLICT DO NOTHING`, [usuarioId]);
    const [c] = await sql(`SELECT count(*) AS n FROM tfc_escalacoes WHERE usuario_id = $1`, [usuarioId]);
    const total = Number(c?.n ?? 0);
    if (total > 0 && total % 5 === 0) xp += (await darXp(usuarioId, 'sequencia_5', String(total))).ganho;
    if (total === 1) { const { ativarConvite } = await import('./jogador'); await ativarConvite(usuarioId).catch(() => undefined); }
  }
  return { ok: true as const, xp };
}

export async function contarEscalacoes(partidaId: string) {
  const [c] = await sql(`SELECT count(*) AS n FROM tfc_escalacoes WHERE partida_id = $1`, [partidaId]);
  return Number(c?.n ?? 0);
}

// ── Admin: resultado, escalação oficial e scouts ───────────────────────────
export async function buscarScouts(partidaId: string): Promise<Scout[]> {
  await garantirSchema();
  return (await sql(`SELECT * FROM tfc_scouts WHERE partida_id = $1`, [partidaId])).map((l) => ({
    atletaId: l.atleta_id!, titular: l.titular === 't', minutos: Number(l.minutos), gols: Number(l.gols),
    assist: Number(l.assist), amarelo: Number(l.amarelo), vermelho: Number(l.vermelho),
  }));
}

export async function salvarResultado(partidaId: string, d: {
  placarNov: number | null; placarAdv: number | null; formacaoOficial: string | null; titularesOficiais: string[]; scouts: Scout[];
}) {
  await garantirSchema();
  const sc = d.scouts.filter((s) => IDS_ELENCO.has(s.atletaId));
  const titulares = d.titularesOficiais.filter((id) => IDS_ELENCO.has(id));
  await sqlTransacao([
    { query: `UPDATE tfc_partidas SET placar_nov = $2, placar_adv = $3, formacao_oficial = $4, titulares_oficiais = $5,
                status = CASE WHEN status = 'processada' THEN status WHEN $2::int IS NOT NULL THEN 'encerrada' ELSE status END
              WHERE id = $1`,
      params: [partidaId, d.placarNov, d.placarAdv, d.formacaoOficial && FORMACOES[d.formacaoOficial] ? d.formacaoOficial : null, titulares.join(',')] },
    { query: `DELETE FROM tfc_scouts WHERE partida_id = $1`, params: [partidaId] },
    { query: `INSERT INTO tfc_scouts (partida_id, atleta_id, titular, minutos, gols, assist, amarelo, vermelho)
              SELECT $1, * FROM unnest($2::text[], $3::boolean[], $4::int[], $5::int[], $6::int[], $7::int[], $8::int[])`,
      params: [partidaId, pgArr(sc.map((s) => s.atletaId)), pgArr(sc.map((s) => String(s.titular))), pgArr(sc.map((s) => s.minutos)),
        pgArr(sc.map((s) => s.gols)), pgArr(sc.map((s) => s.assist)), pgArr(sc.map((s) => s.amarelo)), pgArr(sc.map((s) => s.vermelho))] },
  ]);
}

/** Calcula os pontos de todos que escalaram. Idempotente: apaga e regrava os eventos da partida. */
export async function processarPartida(partidaId: string) {
  const p = await buscarPartida(partidaId);
  if (!p) throw new Error('Partida não encontrada');
  if (p.placarNov === null || p.placarAdv === null) throw new Error('Informe o placar antes de processar');
  const scouts = await buscarScouts(partidaId);
  const mapa = new Map(scouts.map((s) => [s.atletaId, s]));
  const craques = craquesDaRodada(scouts, POSICOES, p.placarAdv);
  const resultado = { placarNov: p.placarNov, placarAdv: p.placarAdv, formacaoOficial: p.formacaoOficial, titularesOficiais: p.titularesOficiais };

  const escs = await sql(`SELECT * FROM tfc_escalacoes WHERE partida_id = $1`, [partidaId]);
  const linhas: { u: string; e: EventoPontos }[] = [];
  const totais: number[] = [];
  for (const l of escs) {
    const evs = calcularEscalacao({
      formacao: l.formacao!, atletas: l.atletas!.split(','), reservas: (l.reservas ?? '').split(',').filter(Boolean),
      capitaoId: l.capitao_id!, heroiId: l.heroi_id!,
      palpiteNov: Number(l.palpite_nov), palpiteAdv: Number(l.palpite_adv),
    }, resultado, mapa, POSICOES, craques);
    totais.push(evs.reduce((s, e) => s + e.pontos, 0));
    for (const e of evs) linhas.push({ u: l.usuario_id!, e });
  }

  const lote = 2000;
  const qs: { query: string; params?: (string | number | null)[] }[] = [{ query: `DELETE FROM tfc_pontos_eventos WHERE partida_id = $1`, params: [partidaId] }];
  for (let i = 0; i < linhas.length; i += lote) {
    const fatia = linhas.slice(i, i + lote);
    qs.push({
      query: `INSERT INTO tfc_pontos_eventos (usuario_id, partida_id, tipo, atleta_id, pontos)
              SELECT u, $1, t, a, pt FROM unnest($2::uuid[], $3::text[], $4::text[], $5::int[]) AS x(u, t, a, pt)`,
      params: [partidaId, pgArr(fatia.map((x) => x.u)), pgArr(fatia.map((x) => x.e.tipo)), pgArr(fatia.map((x) => x.e.atletaId)), pgArr(fatia.map((x) => x.e.pontos))],
    });
  }
  qs.push({ query: `UPDATE tfc_partidas SET status = 'processada', processado_em = now() WHERE id = $1`, params: [partidaId] });
  await sqlTransacao(qs);

  if (!p.simulacao) await aplicarRecompensas(partidaId);
  // Avisos (rodada fechada e ultrapassagens): falhar aqui não pode desfazer os pontos.
  const avisos = await gerarAvisosDaPartida(partidaId).catch(() => 0);
  // Duelos 1×1 desta rodada fecham junto (import dinâmico: duelos.ts importa este arquivo)
  await import('./duelos').then((m) => m.resolverDuelos(partidaId)).catch(() => 0);
  return {
    avisos,
    escalacoes: escs.length, craques,
    media: totais.length ? Math.round((totais.reduce((a, b) => a + b, 0) / totais.length) * 10) / 10 : 0,
    maior: totais.length ? Math.max(...totais) : 0,
  };
}

/** XP e conquistas derivados dos eventos (tudo idempotente por chave única). */
async function aplicarRecompensas(partidaId: string) {
  const [primeira] = await sql(`SELECT id FROM tfc_partidas WHERE NOT simulacao ORDER BY inicio LIMIT 1`);
  await sqlTransacao([
    // XP: placar cravado e leitura perfeita
    { query: `INSERT INTO tfc_xp_eventos (usuario_id, acao, ref, xp)
              SELECT usuario_id, CASE tipo WHEN 'PLACAR_EXATO' THEN 'cravou_placar' ELSE 'leitura_perfeita' END, partida_id,
                     CASE tipo WHEN 'PLACAR_EXATO' THEN 40 ELSE 80 END
              FROM tfc_pontos_eventos WHERE partida_id = $1 AND tipo IN ('PLACAR_EXATO', 'LEITURA_PERFEITA')
              ON CONFLICT DO NOTHING`, params: [partidaId] },
    { query: `UPDATE tfc_usuarios u SET xp_total = s.total
              FROM (SELECT usuario_id, sum(xp)::int AS total FROM tfc_xp_eventos
                    WHERE usuario_id IN (SELECT usuario_id FROM tfc_escalacoes WHERE partida_id = $1) GROUP BY usuario_id) s
              WHERE u.id = s.usuario_id`, params: [partidaId] },
    // Conquistas
    { query: `INSERT INTO tfc_conquistas_usuario (usuario_id, conquista_id)
              SELECT DISTINCT usuario_id, CASE tipo WHEN 'PLACAR_EXATO' THEN 'vidente' WHEN 'LEITURA_PERFEITA' THEN 'olho_de_olheiro'
                WHEN 'MARCA_CAPITAO_GOL' THEN 'capitao_certeiro' ELSE 'faixa_no_braco' END
              FROM tfc_pontos_eventos WHERE partida_id = $1
                AND tipo IN ('PLACAR_EXATO', 'LEITURA_PERFEITA', 'MARCA_CAPITAO_GOL', 'MARCA_CAPITAO_CRAQUE')
              ON CONFLICT DO NOTHING`, params: [partidaId] },
    { query: `INSERT INTO tfc_conquistas_usuario (usuario_id, conquista_id)
              SELECT usuario_id, 'nostradamus' FROM tfc_pontos_eventos WHERE tipo = 'PLACAR_EXATO'
              GROUP BY usuario_id HAVING count(*) >= 3 ON CONFLICT DO NOTHING` },
    { query: `INSERT INTO tfc_conquistas_usuario (usuario_id, conquista_id)
              SELECT usuario_id, 'presenca' FROM tfc_pontos_eventos WHERE tipo = 'PARTICIPOU'
              GROUP BY usuario_id HAVING count(*) >= 10 ON CONFLICT DO NOTHING` },
    { query: `INSERT INTO tfc_conquistas_usuario (usuario_id, conquista_id)
              SELECT usuario_id, 'fundador' FROM tfc_escalacoes WHERE partida_id = $1 AND $1::text = $2::text ON CONFLICT DO NOTHING`,
      params: [partidaId, primeira?.id ?? ''] },
  ]);
  await reconstruirRanking().catch(() => 0);
}

export async function resultadoDoUsuario(usuarioId: string, partidaId: string) {
  const evs = await sql(`SELECT tipo, atleta_id, pontos FROM tfc_pontos_eventos WHERE usuario_id = $1 AND partida_id = $2 AND tipo NOT LIKE 'MARCA_%' AND tipo <> 'PARTICIPOU'`, [usuarioId, partidaId]);
  const total = evs.reduce((s, e) => s + Number(e.pontos), 0);
  const [pos] = await sql(
    `SELECT pos, total FROM (SELECT usuario_id, rank() OVER (ORDER BY sum(pontos) DESC) AS pos, count(*) OVER () AS total
       FROM tfc_pontos_eventos WHERE partida_id = $2 GROUP BY usuario_id) r WHERE usuario_id = $1`, [usuarioId, partidaId]);
  // Para o card de compartilhar: capitão, palpite e posição no geral antes × depois desta partida
  const [esc] = await sql(`SELECT capitao_id, heroi_id, palpite_nov, palpite_adv FROM tfc_escalacoes WHERE usuario_id = $1 AND partida_id = $2`, [usuarioId, partidaId]);
  const [geral] = await sql(
    `WITH p AS (SELECT competicao, inicio FROM tfc_partidas WHERE id = $2),
     b AS (SELECT pe.usuario_id,
                  COALESCE(sum(pe.pontos) FILTER (WHERE pa.inicio < p.inicio), 0) AS antes,
                  COALESCE(sum(pe.pontos) FILTER (WHERE pa.inicio <= p.inicio), 0) AS depois
           FROM tfc_pontos_eventos pe JOIN tfc_partidas pa ON pa.id = pe.partida_id JOIN p ON pa.competicao = p.competicao
           JOIN tfc_usuarios u ON u.id = pe.usuario_id AND NOT u.banido
           GROUP BY pe.usuario_id)
     SELECT (SELECT count(*) FROM b WHERE b.depois > me.depois) + 1 AS pos,
            (SELECT count(*) FROM b WHERE b.antes > me.antes) + 1 AS pos_antes,
            (SELECT count(*) FROM b WHERE b.antes <> 0 OR b.depois <> 0) AS total,
            me.antes = 0 AND NOT EXISTS (SELECT 1 FROM tfc_pontos_eventos x JOIN tfc_partidas y ON y.id = x.partida_id JOIN p ON y.competicao = p.competicao
                                          WHERE x.usuario_id = $1 AND y.inicio < p.inicio) AS estreia
     FROM b me WHERE me.usuario_id = $1`, [usuarioId, partidaId]);
  const [u] = await sql(`SELECT nome, apelido, avatar_url FROM tfc_usuarios WHERE id = $1`, [usuarioId]);
  const capId = esc?.capitao_id ?? null;
  const ptsCapitao = capId ? evs.filter((e) => e.atleta_id === capId && (e.tipo === 'ATLETA' || e.tipo === 'CAPITAO')).reduce((s, e) => s + Number(e.pontos), 0) : 0;
  return {
    total, posicao: n(pos?.pos), participantes: n(pos?.total),
    eventos: evs.map((e) => ({ tipo: e.tipo!, atletaId: e.atleta_id || null, pontos: Number(e.pontos) })),
    capitao: capId ? { id: capId, pontos: ptsCapitao } : null,
    palpite: esc ? { nov: Number(esc.palpite_nov), adv: Number(esc.palpite_adv) } : null,
    geral: geral ? { posicao: Number(geral.pos), antes: geral.estreia === 't' ? null : Number(geral.pos_antes), total: Number(geral.total) } : null,
    eu: u ? { nome: nomePublico(u), avatar: u.avatar_url ?? null } : null,
  };
}

// ── Rankings de pontos ─────────────────────────────────────────────────────
export type LinhaRanking = {
  posicao: number; id: string; nome: string; avatar: string | null; cidade: string | null;
  pontos: number; rodadas: number; exatos: number; perfeitas: number; xp?: number;
};

const nomePublico = (l: Linha) => {
  if (l.apelido) return l.apelido;
  const p = (l.nome ?? 'Torcedor').trim().split(/\s+/);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0];
};

const paraLinhaRanking = (l: Linha): LinhaRanking => ({
  posicao: Number(l.pos), id: l.usuario_id!, nome: nomePublico(l), avatar: l.avatar_url, cidade: l.cidade,
  pontos: Number(l.pts ?? 0), rodadas: Number(l.rodadas ?? 0), exatos: Number(l.exatos ?? 0), perfeitas: Number(l.perfeitas ?? 0),
  xp: l.xp_total !== undefined ? Number(l.xp_total) : undefined,
});

/** Nome público e foto do torcedor (para os cards de compartilhar). */
export async function perfilCurto(usuarioId: string) {
  const [u] = await sql(`SELECT nome, apelido, avatar_url FROM tfc_usuarios WHERE id = $1`, [usuarioId]);
  return u ? { nome: nomePublico(u), avatar: u.avatar_url ?? null } : null;
}

export async function rankingPontos(f: { competicao?: string; partidaId?: string; cidade?: string; me?: string | null; limite?: number }) {
  await garantirSchema();
  const params: (string | number | null)[] = [];
  const p = (v: string | number | null) => { params.push(v); return `$${params.length}`; };
  const conds: string[] = [];
  if (f.partidaId) conds.push(`pe.partida_id = ${p(f.partidaId)}`);
  else if (f.competicao) conds.push(`pa.competicao = ${p(f.competicao)}`);
  else conds.push('NOT pa.simulacao');
  const condU = f.cidade ? `AND u.cidade = ${p(f.cidade)}` : '';
  const lim = Math.min(200, f.limite ?? 100);
  const linhas = await sql(
    `WITH base AS (
       SELECT pe.usuario_id, sum(pe.pontos)::int AS pts,
              count(*) FILTER (WHERE pe.tipo = 'PARTICIPOU') AS rodadas,
              count(*) FILTER (WHERE pe.tipo = 'PLACAR_EXATO') AS exatos,
              count(*) FILTER (WHERE pe.tipo = 'LEITURA_PERFEITA') AS perfeitas
       FROM tfc_pontos_eventos pe JOIN tfc_partidas pa ON pa.id = pe.partida_id
       ${conds.length ? `WHERE ${conds.join(' AND ')}` : ''}
       GROUP BY pe.usuario_id),
     r AS (
       SELECT b.*, u.nome, u.apelido, u.avatar_url, u.cidade, u.xp_total,
              rank() OVER (ORDER BY b.pts DESC, b.exatos DESC, b.perfeitas DESC, b.rodadas DESC) AS pos
       FROM base b JOIN tfc_usuarios u ON u.id = b.usuario_id WHERE NOT u.banido ${condU})
     SELECT * FROM r WHERE pos <= ${p(lim)} OR usuario_id = ${p(f.me ?? null)}::uuid ORDER BY pos LIMIT ${p(lim + 1)}`,
    params);
  const todas = linhas.map(paraLinhaRanking);
  return { ranking: todas.filter((l) => l.posicao <= lim).slice(0, lim), eu: f.me ? todas.find((l) => l.id === f.me) ?? null : null };
}

// ── Ligas ──────────────────────────────────────────────────────────────────
export const ESCUDOS_LIGA = ['garra-ouro', 'garra-amarela', 'garra-listrada', 'garra-neon', 'garra-branca', 'garra-fogo'];
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_CRIADAS = 5, MAX_PARTICIPACOES = 20, MAX_MEMBROS = 500;

function gerarCodigo() {
  let c = '';
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  for (const b of bytes) c += ALFABETO[b % ALFABETO.length];
  return c;
}

export type Liga = {
  id: string; nome: string; codigo: string; tipo: 'privada' | 'patrocinada'; escudo: string; donoId: string | null;
  membros: number; criadaEm: string; patrocinador: { nome: string; logo: string | null; link: string | null; chave: string } | null;
};

const paraLiga = (l: Linha): Liga => ({
  id: l.id!, nome: l.nome!, codigo: l.codigo!, tipo: (l.tipo as Liga['tipo']) ?? 'privada', escudo: l.escudo ?? 'garra-ouro',
  donoId: l.dono_id, membros: Number(l.membros ?? 0), criadaEm: l.criada_em!,
  patrocinador: l.patrocinador_nome ? { nome: l.patrocinador_nome, logo: l.patrocinador_logo, link: l.patrocinador_link, chave: l.patrocinador_id || `liga:${l.id}` } : null,
});

const SELECT_LIGA = `SELECT l.*, (SELECT count(*) FROM tfc_liga_membros m WHERE m.liga_id = l.id) AS membros FROM tfc_ligas l`;

export async function minhasLigas(usuarioId: string) {
  await garantirSchema();
  return (await sql(`${SELECT_LIGA} WHERE l.id IN (SELECT liga_id FROM tfc_liga_membros WHERE usuario_id = $1) AND NOT l.oculta ORDER BY l.criada_em`, [usuarioId])).map(paraLiga);
}

export async function ligasPatrocinadas() {
  await garantirSchema();
  return (await sql(`${SELECT_LIGA} WHERE l.tipo = 'patrocinada' AND NOT l.oculta ORDER BY l.criada_em`)).map(paraLiga);
}

export async function buscarLiga(id: string) {
  await garantirSchema();
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const [l] = await sql(`${SELECT_LIGA} WHERE l.id = $1 AND NOT l.oculta`, [id]);
  return l ? paraLiga(l) : null;
}

/** Liga pelo código do convite (para a prévia do link). */
export async function ligaPorCodigo(codigo: string) {
  await garantirSchema();
  const cod = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (!cod) return null;
  const [l] = await sql(`${SELECT_LIGA} WHERE l.codigo = $1 AND NOT l.oculta AND NOT l.simulacao`, [cod]);
  return l ? paraLiga(l) : null;
}

export async function criarLiga(usuarioId: string | null, d: { nome: string; escudo: string; tipo?: 'privada' | 'patrocinada'; patrocinador?: { nome: string; logo?: string; link?: string } }) {
  await garantirSchema();
  if (usuarioId && d.tipo !== 'patrocinada') {
    const [c] = await sql(`SELECT count(*) AS n FROM tfc_ligas WHERE dono_id = $1 AND tipo = 'privada'`, [usuarioId]);
    if (Number(c?.n) >= MAX_CRIADAS) return { ok: false as const, motivo: `Você já criou ${MAX_CRIADAS} ligas.` };
    const [m] = await sql(`SELECT count(*) AS n FROM tfc_liga_membros WHERE usuario_id = $1`, [usuarioId]);
    if (Number(m?.n) >= MAX_PARTICIPACOES) return { ok: false as const, motivo: `Limite de ${MAX_PARTICIPACOES} ligas por torcedor.` };
  }
  const escudo = ESCUDOS_LIGA.includes(d.escudo) ? d.escudo : 'garra-ouro';
  for (let tentativa = 0; tentativa < 5; tentativa++) {
    try {
      const [l] = await sql(
        `INSERT INTO tfc_ligas (nome, codigo, tipo, dono_id, escudo, patrocinador_nome, patrocinador_logo, patrocinador_link)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, codigo`,
        [d.nome, gerarCodigo(), d.tipo ?? 'privada', usuarioId, escudo, d.patrocinador?.nome ?? null, d.patrocinador?.logo ?? null, d.patrocinador?.link ?? null]);
      if (usuarioId) await sql(`INSERT INTO tfc_liga_membros (liga_id, usuario_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [l.id, usuarioId]);
      return { ok: true as const, id: l.id!, codigo: l.codigo! };
    } catch (e) {
      if (!/unique|duplicate/i.test((e as Error).message)) throw e;
    }
  }
  throw new Error('Não foi possível gerar o código');
}

export async function entrarNaLiga(usuarioId: string, codigo: string) {
  await garantirSchema();
  const cod = codigo.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const [l] = await sql(`${SELECT_LIGA} WHERE l.codigo = $1 AND NOT l.oculta AND NOT l.simulacao`, [cod]);
  if (!l) return { ok: false as const, motivo: 'Código não encontrado. Confira com quem te convidou.' };
  const liga = paraLiga(l);
  const [ja] = await sql(`SELECT 1 AS s FROM tfc_liga_membros WHERE liga_id = $1 AND usuario_id = $2`, [liga.id, usuarioId]);
  if (ja) return { ok: true as const, id: liga.id, jaEra: true };
  if (liga.membros >= MAX_MEMBROS) return { ok: false as const, motivo: 'Esta liga está lotada.' };
  const [m] = await sql(`SELECT count(*) AS n FROM tfc_liga_membros WHERE usuario_id = $1`, [usuarioId]);
  if (Number(m?.n) >= MAX_PARTICIPACOES) return { ok: false as const, motivo: `Limite de ${MAX_PARTICIPACOES} ligas por torcedor.` };
  await sql(`INSERT INTO tfc_liga_membros (liga_id, usuario_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [liga.id, usuarioId]);
  if (liga.donoId && liga.membros + 1 >= 10) {
    await sql(`INSERT INTO tfc_conquistas_usuario (usuario_id, conquista_id) VALUES ($1, 'cartola') ON CONFLICT DO NOTHING`, [liga.donoId]);
  }
  return { ok: true as const, id: liga.id, jaEra: false };
}

export async function sairDaLiga(usuarioId: string, ligaId: string) {
  const liga = await buscarLiga(ligaId);
  if (!liga) return { ok: false as const };
  await sql(`DELETE FROM tfc_liga_membros WHERE liga_id = $1 AND usuario_id = $2`, [ligaId, usuarioId]);
  if (liga.tipo === 'privada' && liga.donoId === usuarioId) {
    const [prox] = await sql(`SELECT usuario_id FROM tfc_liga_membros WHERE liga_id = $1 ORDER BY entrou_em LIMIT 1`, [ligaId]);
    if (prox) await sql(`UPDATE tfc_ligas SET dono_id = $2 WHERE id = $1`, [ligaId, prox.usuario_id]);
    else await sql(`DELETE FROM tfc_ligas WHERE id = $1`, [ligaId]);
  }
  return { ok: true as const };
}

export async function atualizarLiga(usuarioId: string, ligaId: string, d: { nome?: string; escudo?: string; removerMembro?: string }) {
  const liga = await buscarLiga(ligaId);
  if (!liga || liga.donoId !== usuarioId) return { ok: false as const, motivo: 'Só o dono pode mudar a liga.' };
  if (d.nome) await sql(`UPDATE tfc_ligas SET nome = $2 WHERE id = $1`, [ligaId, d.nome]);
  if (d.escudo && ESCUDOS_LIGA.includes(d.escudo)) await sql(`UPDATE tfc_ligas SET escudo = $2 WHERE id = $1`, [ligaId, d.escudo]);
  if (d.removerMembro && d.removerMembro !== usuarioId) await sql(`DELETE FROM tfc_liga_membros WHERE liga_id = $1 AND usuario_id = $2`, [ligaId, d.removerMembro]);
  return { ok: true as const };
}

/** Ranking da liga: pontos das partidas desde a criação da liga; XP desempata (e é o que vale na pré-temporada). */
export async function rankingLiga(ligaId: string) {
  const linhas = await sql(
    `WITH base AS (
       SELECT m.usuario_id, COALESCE(sum(pe.pontos), 0)::int AS pts,
              count(pe.id) FILTER (WHERE pe.tipo = 'PARTICIPOU') AS rodadas,
              count(pe.id) FILTER (WHERE pe.tipo = 'PLACAR_EXATO') AS exatos,
              count(pe.id) FILTER (WHERE pe.tipo = 'LEITURA_PERFEITA') AS perfeitas
       FROM tfc_liga_membros m
       JOIN tfc_ligas l ON l.id = m.liga_id
       LEFT JOIN tfc_partidas pa ON pa.inicio >= l.criada_em AND pa.simulacao = l.simulacao
       LEFT JOIN tfc_pontos_eventos pe ON pe.usuario_id = m.usuario_id AND pe.partida_id = pa.id
       WHERE m.liga_id = $1 GROUP BY m.usuario_id)
     SELECT b.*, u.nome, u.apelido, u.avatar_url, u.cidade, u.xp_total,
            rank() OVER (ORDER BY b.pts DESC, b.exatos DESC, u.xp_total DESC) AS pos
     FROM base b JOIN tfc_usuarios u ON u.id = b.usuario_id WHERE NOT u.banido ORDER BY pos LIMIT 500`, [ligaId]);
  return linhas.map(paraLinhaRanking);
}

// ── Conquistas e divisões do torcedor ──────────────────────────────────────
export async function conquistasDoUsuario(usuarioId: string) {
  await garantirSchema();
  // "Mercado aberto" é derivada do XP de votos; confere aqui para não depender do processamento de rodada.
  await sql(`INSERT INTO tfc_conquistas_usuario (usuario_id, conquista_id)
             SELECT $1, 'mercado_aberto' WHERE (SELECT count(*) FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'voto_mercado') >= 10
             ON CONFLICT DO NOTHING`, [usuarioId]);
  const linhas = await sql(`SELECT conquista_id, obtida_em FROM tfc_conquistas_usuario WHERE usuario_id = $1`, [usuarioId]);
  return Object.fromEntries(linhas.map((l) => [l.conquista_id!, l.obtida_em!]));
}

export async function divisoesDoUsuario(usuarioId: string) {
  await garantirSchema();
  return (await sql(`SELECT competicao, divisao, posicao FROM tfc_divisoes_usuario WHERE usuario_id = $1`, [usuarioId]))
    .map((l) => ({ competicao: l.competicao!, divisao: l.divisao!, posicao: Number(l.posicao) }));
}

/** Fim de competição: distribui as divisões por percentil (mínimo de 3 rodadas jogadas). Pode rodar de novo. */
export async function fecharCompeticao(competicao: string) {
  await garantirSchema();
  const casos = DIVISOES.map((d) => `WHEN pr <= ${d.ate} THEN '${d.id}'`).join(' ');
  const r = await sql(
    `WITH base AS (
       SELECT pe.usuario_id, sum(pe.pontos) AS pts, count(*) FILTER (WHERE pe.tipo = 'PARTICIPOU') AS rodadas
       FROM tfc_pontos_eventos pe JOIN tfc_partidas pa ON pa.id = pe.partida_id
       WHERE pa.competicao = $1 GROUP BY pe.usuario_id HAVING count(*) FILTER (WHERE pe.tipo = 'PARTICIPOU') >= 3),
     r AS (SELECT usuario_id, rank() OVER (ORDER BY pts DESC) AS pos, cume_dist() OVER (ORDER BY pts DESC) AS pr FROM base)
     INSERT INTO tfc_divisoes_usuario (usuario_id, competicao, divisao, posicao, percentil)
     SELECT usuario_id, $1, CASE WHEN pos <= 10 THEN 'elite' ${casos} END, pos, pr FROM r
     ON CONFLICT (usuario_id, competicao) DO UPDATE SET divisao = EXCLUDED.divisao, posicao = EXCLUDED.posicao, percentil = EXCLUDED.percentil
     RETURNING usuario_id`, [competicao]);
  return r.length;
}
