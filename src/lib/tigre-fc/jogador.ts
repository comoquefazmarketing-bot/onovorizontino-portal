// Serviço do jogador do Tigre FC: cadastro, XP (ledger idempotente), missões e ranking de XP.
// Postgres (Neon) é a fonte da verdade; o Redis guarda o ranking e pode ser reconstruído a qualquer momento.
import { sql, garantirSchema, type Linha } from '@/lib/db';
import { kvPipeline, kvDisponivel } from '@/lib/kv';
import {
  ACOES, type Acao, diaSP, inicioDoDiaSP, semanaSP, missoesDaSemana, nivelDe, patenteDe, patenteDoJogador, XP_DO_DIA,
  calcularSequencia, proximoMarco, MARCOS_SEQUENCIA,
} from './progresso';
import { ehFundador } from './sessao';

export const K_RANK_XP = 'tfc27:xp:rank';
export const K_PERFIS = 'tfc27:xp:perfis';

export type Usuario = { id: string; nome: string; apelido: string | null; avatar: string | null; avatarGoogle?: string | null; cidade?: string | null; email: string | null; xp: number; criadoEm: string; fundador?: boolean };

const paraUsuario = (l: Linha): Usuario => ({
  id: l.id!, nome: l.nome ?? 'Torcedor', apelido: l.apelido, avatar: l.avatar_url, avatarGoogle: l.avatar_google, cidade: l.cidade, email: l.email,
  xp: Number(l.xp_total ?? 0), criadoEm: l.criado_em ?? '', fundador: l.fundador === 't' || (l.fundador as unknown) === true,
});

async function espelharRanking(u: Pick<Usuario, 'id' | 'nome' | 'apelido' | 'avatar' | 'xp' | 'fundador'>) {
  if (!kvDisponivel) return;
  try {
    await kvPipeline([
      ['ZADD', K_RANK_XP, u.xp, u.id], // valor absoluto: reaplicar é inofensivo
      ['HSET', K_PERFIS, u.id, JSON.stringify({ n: u.apelido || u.nome, a: u.avatar, ap: Boolean(u.apelido), ...(u.fundador ? { f: 1 } : {}) })],
    ]);
  } catch { /* ranking é cache; o Postgres continua certo */ }
}

/** Cria ou atualiza o torcedor a partir do perfil do Google. */
export async function entrarComGoogle(g: { sub: string; email?: string; name?: string; picture?: string }) {
  await garantirSchema();
  const [l] = await sql(
    `INSERT INTO tfc_usuarios (google_sub, email, nome, avatar_url, avatar_google)
     VALUES ($1, $2, $3, $4, $4)
     ON CONFLICT (google_sub) DO UPDATE
       SET email = EXCLUDED.email, nome = EXCLUDED.nome, avatar_google = EXCLUDED.avatar_google,
           avatar_url = CASE WHEN tfc_usuarios.avatar_personalizado THEN tfc_usuarios.avatar_url ELSE EXCLUDED.avatar_url END,
           ultimo_acesso = now()
     RETURNING *, (xmax = 0) AS novo`,
    [g.sub, g.email ?? null, (g.name ?? 'Torcedor').slice(0, 60), g.picture ?? null],
  );
  const u = paraUsuario(l);
  if (l.banido === 't') throw new Error('banido');
  const deveSerFundador = ehFundador(g.email);
  if (deveSerFundador !== Boolean(u.fundador)) {
    await sql(`UPDATE tfc_usuarios SET fundador = $2 WHERE id = $1`, [u.id, deveSerFundador]);
    u.fundador = deveSerFundador;
  }
  const novo = l.novo === 't';
  if (novo) await darXp(u.id, 'primeiro_login', '1');
  else await espelharRanking(u);
  return { ...u, novo };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Teto de convites pagos por mês (o limite diário de 10 fica em ACOES). */
const CONVITES_MES = 30;

/**
 * Convite 2.0. Novo torcedor que chegou por convite: +25 XP para quem convidou e +25 para quem chegou.
 * Os outros +75 (e +25 para o amigo) saem quando o amigo começa a jogar: ver ativarConvite().
 */
export async function creditarConvite(novo: Usuario, convidadorId: string | undefined | null) {
  if (!convidadorId || !UUID.test(convidadorId) || convidadorId === novo.id) return false;
  const [c] = await sql(`SELECT id FROM tfc_usuarios WHERE id = $1 AND NOT banido AND NOT bot`, [convidadorId]);
  if (!c) return false;
  const [m] = await sql(`SELECT count(*) AS n FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'convite_amigo' AND criado_em > now() - interval '30 days'`, [convidadorId]);
  const r = Number(m?.n ?? 0) < CONVITES_MES ? await darXp(convidadorId, 'convite_amigo', novo.id) : { ganho: 0 };
  await darXp(novo.id, 'convite_aceito', convidadorId);
  if (r.ganho) {
    const nome = (novo.apelido || novo.nome || 'Um amigo').split(' ')[0];
    const { salvarAvisos } = await import('./social');
    await salvarAvisos([{ usuario: convidadorId, chave: `convite:${novo.id}`, icone: '🤝', link: '/tigre-fc/perfil',
      texto: `${nome} entrou no Tigre FC pelo seu convite: +${r.ganho} XP pra você! Quando ${nome} começar a jogar, vem mais +${ACOES.convite_ativo.xp}.` }]).catch(() => 0);
  }
  return true;
}

/**
 * Convite 2.0, segunda parte: o amigo começou a jogar (escalou uma rodada ou fez 3 check-ins em 7 dias).
 * Só vale para convites da regra nova (o XP de entrada guardado é de 25), então convites antigos não mudam.
 */
export async function ativarConvite(usuarioId: string) {
  const [a] = await sql(`SELECT ref FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'convite_aceito' LIMIT 1`, [usuarioId]);
  const convidador = a?.ref;
  if (!convidador || !UUID.test(convidador)) return;
  const [ja] = await sql(`SELECT 1 AS ok FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'convite_estreia'`, [usuarioId]);
  if (ja) return;
  const [entrada] = await sql(`SELECT xp FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'convite_amigo' AND ref = $2`, [convidador, usuarioId]);
  const [ativo] = await sql(
    `SELECT (SELECT count(*) FROM tfc_escalacoes WHERE usuario_id = $1) AS esc,
            (SELECT count(*) FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'login_diario' AND criado_em > now() - interval '7 days') AS dias`, [usuarioId]);
  if (Number(ativo?.esc ?? 0) < 1 && Number(ativo?.dias ?? 0) < 3) return;
  await darXp(usuarioId, 'convite_estreia', convidador);
  if (Number(entrada?.xp ?? 0) !== ACOES.convite_amigo.xp) return; // convite antigo (50 XP na entrada) ou sem XP de entrada: não paga a 2ª parte
  const [dono] = await sql(`SELECT id FROM tfc_usuarios WHERE id = $1 AND NOT banido AND NOT bot`, [convidador]);
  if (!dono) return;
  const r = await darXp(convidador, 'convite_ativo', usuarioId);
  if (r.ganho) {
    const [u] = await sql(`SELECT apelido, nome FROM tfc_usuarios WHERE id = $1`, [usuarioId]);
    const nome = String(u?.apelido || u?.nome || 'Seu convidado').split(' ')[0];
    const { salvarAvisos } = await import('./social');
    await salvarAvisos([{ usuario: convidador, chave: `convite-ativo:${usuarioId}`, icone: '🤝', link: '/tigre-fc/perfil',
      texto: `${nome} começou a jogar o Tigre FC: +${r.ganho} XP pelo seu convite!` }]).catch(() => 0);
  }
}

/** Números do convite para o card do perfil: amigos que entraram, quantos já jogam e o selo. */
export async function meusConvites(usuarioId: string) {
  const [l] = await sql(
    `SELECT count(*) AS entraram,
            count(*) FILTER (WHERE EXISTS (SELECT 1 FROM tfc_xp_eventos e2 WHERE e2.usuario_id::text = e.ref AND e2.acao = 'convite_estreia')) AS ativos
       FROM tfc_xp_eventos e WHERE e.usuario_id = $1 AND e.acao = 'convite_amigo'`, [usuarioId]);
  const entraram = Number(l?.entraram ?? 0), ativos = Number(l?.ativos ?? 0);
  const selo = ativos >= 10 ? 'Capitão da torcida' : ativos >= 3 ? 'Recrutador' : null;
  return { entraram, ativos, esperando: Math.max(0, entraram - ativos), selo, xpEntrada: ACOES.convite_amigo.xp, xpAtivo: ACOES.convite_ativo.xp, xpAmigo: ACOES.convite_aceito.xp + ACOES.convite_estreia.xp };
}

/** Sequência de dias (com uma folga por semana) e o próximo marco. */
export async function sequenciaDe(usuarioId: string) {
  const dias = await sql(`SELECT ref FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'login_diario' ORDER BY ref DESC LIMIT 120`, [usuarioId]);
  const s = calcularSequencia(new Set(dias.map((l) => String(l.ref))), diaSP());
  return { ...s, proximo: proximoMarco(s.dias) };
}

/** Paga os marcos da sequência que já foram batidos (uma vez por sequência). Devolve o XP ganho agora. */
export async function premiarSequencia(usuarioId: string) {
  const s = await sequenciaDe(usuarioId);
  let ganho = 0;
  if (!s.inicio) return { ...s, ganho };
  for (const m of MARCOS_SEQUENCIA) if (s.dias >= m.dias) ganho += (await darXp(usuarioId, m.acao, s.inicio)).ganho;
  return { ...s, ganho };
}

/** Liga ou desliga a patente de Fundador conforme o e-mail da conta (sem precisar sair e entrar de novo). */
export async function sincronizarFundador(u: Usuario): Promise<Usuario> {
  const deve = ehFundador(u.email);
  if (deve === Boolean(u.fundador)) return u;
  await sql(`UPDATE tfc_usuarios SET fundador = $2 WHERE id = $1`, [u.id, deve]);
  const novo = { ...u, fundador: deve };
  await espelharRanking(novo);
  return novo;
}

export async function buscarUsuario(id: string): Promise<Usuario | null> {
  await garantirSchema();
  const [l] = await sql(`SELECT * FROM tfc_usuarios WHERE id = $1 AND NOT banido`, [id]);
  return l ? paraUsuario(l) : null;
}

/**
 * Concede XP uma única vez por (usuário, ação, ref). Respeita o limite diário da ação.
 * Retorna o XP ganho (0 se repetido ou no limite).
 */
export async function darXp(usuarioId: string, acao: Acao, ref: string): Promise<{ ganho: number; total: number | null }> {
  const def = ACOES[acao];
  await garantirSchema();
  if (def.limiteDia) {
    const [c] = await sql(
      `SELECT count(*) AS n FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = $2 AND criado_em >= $3::timestamptz`,
      [usuarioId, acao, inicioDoDiaSP(diaSP())],
    );
    if (Number(c?.n ?? 0) >= def.limiteDia) return { ganho: 0, total: null };
  }
  const [r] = await sql(
    `WITH ins AS (
       INSERT INTO tfc_xp_eventos (usuario_id, acao, ref, xp) VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING RETURNING xp)
     UPDATE tfc_usuarios SET xp_total = xp_total + COALESCE((SELECT xp FROM ins), 0)
     WHERE id = $1
     RETURNING id, nome, apelido, avatar_url, xp_total, fundador, (SELECT xp FROM ins) AS ganho`,
    [usuarioId, acao, ref.slice(0, 160), def.xp],
  );
  if (!r) return { ganho: 0, total: null };
  const ganho = Number(r.ganho ?? 0);
  const total = Number(r.xp_total); // RETURNING do UPDATE já traz o total somado
  if (ganho) await espelharRanking({ id: r.id!, nome: r.nome ?? '', apelido: r.apelido, avatar: r.avatar_url, xp: total, fundador: r.fundador === 't' || (r.fundador as unknown) === true });
  return { ganho, total };
}

/** Painel do jogador: nível, patente, missões da semana (concede o baú quando completas). */
export async function painel(u: Usuario) {
  await darXp(u.id, 'login_diario', diaSP());
  await premiarSequencia(u.id).catch(() => null);
  await ativarConvite(u.id).catch(() => undefined);
  const semana = semanaSP();
  const missoes = missoesDaSemana(semana.num);
  const contagens = await sql(
    `SELECT acao, count(*) AS n FROM tfc_xp_eventos WHERE usuario_id = $1 AND criado_em >= $2::timestamptz GROUP BY acao`,
    [u.id, semana.inicio],
  );
  const por = Object.fromEntries(contagens.map((c) => [c.acao, Number(c.n)]));
  const progresso = missoes.map((m) => ({ ...m, feito: Math.min(m.meta, por[m.acao] ?? 0), completa: (por[m.acao] ?? 0) >= m.meta }));
  let bau = (por.bau_semanal ?? 0) > 0;
  if (!bau && progresso.every((m) => m.completa)) bau = (await darXp(u.id, 'bau_semanal', semana.id)).ganho > 0;

  // Primeiros passos: ao completar os 5, ganha o bônus uma vez
  const { primeirosPassos } = await import('./engajamento');
  const passos = await primeirosPassos(u.id).catch(() => []);
  const passosCompletos = passos.length > 0 && passos.every((p) => p.feito);
  if (passosCompletos) await darXp(u.id, 'primeiros_passos', 'v1');

  const atual = (await buscarUsuario(u.id)) ?? u;
  const nv = nivelDe(atual.xp);
  const historico = await sql(
    `SELECT acao, xp, criado_em FROM tfc_xp_eventos WHERE usuario_id = $1 ORDER BY criado_em DESC LIMIT 12`, [u.id],
  );
  let posicao: number | null = null, jogadores: number | null = null;
  if (kvDisponivel) {
    try {
      const [rk, tot] = (await kvPipeline([['ZREVRANK', K_RANK_XP, u.id], ['ZCARD', K_RANK_XP]])) as [number | null, number];
      posicao = rk === null ? null : Number(rk) + 1; jogadores = Number(tot);
    } catch { /* sem ranking agora */ }
  }
  return {
    usuario: { id: atual.id, nome: atual.apelido || atual.nome, apelido: atual.apelido, cidade: atual.cidade ?? null, nomeGoogle: atual.nome, avatar: atual.avatar, avatarGoogle: atual.avatarGoogle ?? null, desde: atual.criadoEm },
    xp: atual.xp, ...nv, patente: patenteDoJogador(nv.nivel, atual.fundador),
    semana: { id: semana.id, fim: semana.fim, missoes: progresso, bauResgatado: bau, bauXp: ACOES.bau_semanal.xp },
    primeirosPassos: { passos, completos: passosCompletos, bonusXp: ACOES.primeiros_passos.xp },
    ranking: { posicao, jogadores },
    historico: historico.map((h) => ({ rotulo: ACOES[h.acao as Acao]?.rotulo ?? h.acao, xp: Number(h.xp), quando: h.criado_em })),
  };
}

/** Quanto XP o torcedor já pegou hoje em cada ação diária e quanto ainda falta. */
export async function xpDoDia(usuarioId: string) {
  await garantirSchema();
  const linhas = await sql(
    `SELECT acao, count(*) AS n FROM tfc_xp_eventos WHERE usuario_id = $1 AND criado_em >= $2::timestamptz GROUP BY acao`,
    [usuarioId, inicioDoDiaSP(diaSP())],
  );
  const feitos: Record<string, number> = {};
  for (const l of linhas) feitos[l.acao as string] = Number(l.n ?? 0);
  const itens = XP_DO_DIA.map((d) => {
    const def = ACOES[d.acao]; const limite = def.limiteDia ?? 1;
    const bonus = d.bonus ? ACOES[d.bonus].xp : 0;
    const max = def.xp * limite + bonus;
    const pego = Math.min(limite, feitos[d.acao] ?? 0) * def.xp + (d.bonus && feitos[d.bonus] ? bonus : 0);
    return { ...d, xpCada: def.xp, bonusXp: bonus, limite, feitos: Math.min(limite, feitos[d.acao] ?? 0), max, pego, falta: Math.max(0, max - pego) };
  });
  // Sequência de dias seguidos com check-in, com uma folga por semana (ver calcularSequencia).
  const seq = await sequenciaDe(usuarioId);
  const sequencia = seq.dias;
  return { itens, falta: itens.reduce((t, i) => t + i.falta, 0), pego: itens.reduce((t, i) => t + i.pego, 0), sequencia,
    proximoMarco: seq.proximo, folgaUsada: seq.folgaUsadaNaSemana };
}

export async function rankingXp(limite = 50) {
  if (!kvDisponivel) return [];
  const flat = (await kvPipeline([['ZREVRANGE', K_RANK_XP, 0, limite - 1, 'WITHSCORES']]))[0] as string[];
  const ids: string[] = []; const xps: number[] = [];
  for (let i = 0; i < flat.length; i += 2) { ids.push(flat[i]); xps.push(Number(flat[i + 1])); }
  const metas = ids.length ? ((await kvPipeline([['HMGET', K_PERFIS, ...ids]]))[0] as (string | null)[]) : [];
  return ids.map((id, i) => {
    const m = metas[i] ? (JSON.parse(metas[i] as string) as { n?: string; a?: string | null; ap?: boolean; f?: number }) : {};
    const nv = nivelDe(xps[i]);
    return { posicao: i + 1, id, nome: m.ap ? (m.n ?? 'Torcedor') : primeiroNome(m.n ?? 'Torcedor'), avatar: m.a ?? null, xp: xps[i], nivel: nv.nivel, patente: patenteDoJogador(nv.nivel, Boolean(m.f)).nome };
  });
}

/** Posição do próprio torcedor no ranking de XP (para destacar "você" fora do top). */
export async function minhaPosicaoXp(id: string) {
  if (!kvDisponivel) return null;
  const [rank, score, meta, total] = (await kvPipeline([['ZREVRANK', K_RANK_XP, id], ['ZSCORE', K_RANK_XP, id], ['HGET', K_PERFIS, id], ['ZCARD', K_RANK_XP]])) as [number | null, string | null, string | null, number];
  if (rank === null || rank === undefined || score === null) return { posicao: null, total: Number(total ?? 0) };
  const m = meta ? (JSON.parse(meta) as { n?: string; a?: string | null; ap?: boolean; f?: number }) : {};
  const xp = Number(score); const nv = nivelDe(xp);
  return { posicao: Number(rank) + 1, total: Number(total ?? 0), id, nome: m.ap ? (m.n ?? 'Torcedor') : primeiroNome(m.n ?? 'Torcedor'), avatar: m.a ?? null, xp, nivel: nv.nivel, patente: patenteDoJogador(nv.nivel, Boolean(m.f)).nome };
}

/** No ranking público mostra só primeiro nome + inicial (LGPD). */
export function primeiroNome(n: string) {
  const p = n.trim().split(/\s+/);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0];
}

/** Reconstrói o ranking de XP do zero a partir do Postgres. */
export async function reconstruirRanking() {
  await garantirSchema();
  const linhas = await sql(`SELECT id, nome, apelido, avatar_url, xp_total, fundador FROM tfc_usuarios WHERE NOT banido AND NOT bot`);
  if (!kvDisponivel) return 0;
  await kvPipeline([['DEL', K_RANK_XP]]);
  for (let i = 0; i < linhas.length; i += 200) {
    const lote = linhas.slice(i, i + 200);
    await kvPipeline(lote.flatMap((l) => [
      ['ZADD', K_RANK_XP, Number(l.xp_total), l.id!],
      ['HSET', K_PERFIS, l.id!, JSON.stringify({ n: l.apelido || l.nome, a: l.avatar_url, ap: Boolean(l.apelido), ...(l.fundador === 't' || (l.fundador as unknown) === true ? { f: 1 } : {}) })],
    ]));
  }
  return linhas.length;
}

// ── Edição de perfil ───────────────────────────────────────────────────────
export const AVATARES_PRONTOS = ['garra-ouro', 'garra-amarela', 'garra-listrada', 'garra-neon', 'garra-branca', 'garra-fogo'];

const PALAVRAS_PROIBIDAS = ['porra', 'caralho', 'buceta', 'puta', 'viado', 'arrombad', 'cuzao', 'merda', 'fdp', 'pqp', 'nazi', 'hitler', 'admin', 'moderador'];
// Nomes reservados: só os que parecem oficiais ficam guardados para o clube e a FURIA, se aderirem ao projeto.
// "Fúria" solto em nome de torcedor ("Fúria dos Cornetas") pode. Só admin usa os reservados.
// Pega variações: acento, espaço, ponto, leetspeak ("fur1a"), troca de letra ("fvria", "furya") e letra repetida.
const RESERVADOS_CONTEM = ['furianovorizontino', 'novorizontinofuria', 'furiaoficial', 'furiaesports', 'furiagg', 'oficial', 'akkari', 'onovorizontino'];
const RESERVADOS_EXATOS = ['furia', 'furiafc', 'timefuria', 'ligafuria', 'tigrefc'];

function normalizarNome(t: string) {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
    .replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't')
    .replace(/(.)\1+/g, '$1') // "fuuuria" → "furia"
    .replace(/fvria|furya/g, 'furia');
}

const contem = (t: string, lista: string[]) => { const n = normalizarNome(t); return lista.some((p) => n.includes(p.replace(/(.)\1+/g, '$1'))); };

/** O texto usa um nome reservado (FURIA, Novorizontino, "oficial"...)? */
export function usaNomeReservado(t: string) {
  const n = normalizarNome(t);
  return contem(t, RESERVADOS_CONTEM) || RESERVADOS_EXATOS.some((r) => n === normalizarNome(r));
}

export function validarApelido(bruto: string): { ok: true; apelido: string } | { ok: false; motivo: string } {
  const apelido = bruto.replace(/\s+/g, ' ').trim();
  if (apelido.length < 3 || apelido.length > 20) return { ok: false, motivo: 'O apelido precisa ter de 3 a 20 caracteres.' };
  if (!/^[\p{L}\d][\p{L}\d _.-]*$/u.test(apelido)) return { ok: false, motivo: 'Use só letras, números, espaço, ponto, traço ou _.' };
  if (contem(apelido, PALAVRAS_PROIBIDAS)) return { ok: false, motivo: 'Esse apelido não é permitido. Escolha outro.' };
  if (usaNomeReservado(apelido)) return { ok: false, motivo: 'Esse apelido usa um nome reservado. Escolha outro.' };
  return { ok: true, apelido };
}

/** Nome de liga: confere o nome inteiro. Nomes reservados só para admin. */
export function validarNomeLiga(bruto: string, admin = false): { ok: true; nome: string } | { ok: false; motivo: string } {
  const nome = bruto.replace(/\s+/g, ' ').trim();
  if (nome.length < 3 || nome.length > 30) return { ok: false, motivo: 'O nome da liga precisa ter de 3 a 30 caracteres.' };
  if (!/^[\p{L}\d][\p{L}\d _.'!-]*$/u.test(nome)) return { ok: false, motivo: 'Use só letras, números, espaço e pontuação simples.' };
  if (contem(nome, PALAVRAS_PROIBIDAS)) return { ok: false, motivo: 'Esse nome não é permitido. Escolha outro.' };
  if (!admin && usaNomeReservado(nome)) return { ok: false, motivo: 'Esse nome é reservado. Escolha outro.' };
  return { ok: true, nome };
}

type MudancaAvatar = { tipo: 'google' } | { tipo: 'pronto'; id: string } | { tipo: 'foto'; mime: string; dados: string };

export const CIDADES = [
  'Novo Horizonte', 'São José do Rio Preto', 'Catanduva', 'Itápolis', 'Borborema', 'Urupês', 'Sales', 'Irapuã',
  'Marapoama', 'Itajobi', 'Ibirá', 'Novais', 'Tabapuã', 'Pindorama', 'Santa Adélia', 'Uchoa', 'Cedral', 'Mirassol',
  'Araraquara', 'São Carlos', 'Bauru', 'Ribeirão Preto', 'Campinas', 'São Paulo', 'Outra cidade',
];

export async function atualizarPerfil(usuarioId: string, mud: { apelido?: string; avatar?: MudancaAvatar; cidade?: string }) {
  await garantirSchema();
  if (mud.cidade !== undefined) await sql(`UPDATE tfc_usuarios SET cidade = $2 WHERE id = $1`, [usuarioId, mud.cidade || null]);
  if (mud.apelido !== undefined) {
    try {
      await sql(`UPDATE tfc_usuarios SET apelido = $2 WHERE id = $1`, [usuarioId, mud.apelido]);
    } catch (e) {
      if (/unique|duplicate/i.test((e as Error).message)) return { ok: false as const, motivo: 'Esse apelido já está em uso. Tente outro.' };
      throw e;
    }
  }
  if (mud.avatar) {
    const a = mud.avatar;
    if (a.tipo === 'google') {
      await sql(`UPDATE tfc_usuarios SET avatar_url = COALESCE(avatar_google, avatar_url), avatar_personalizado = false WHERE id = $1`, [usuarioId]);
    } else if (a.tipo === 'pronto') {
      await sql(`UPDATE tfc_usuarios SET avatar_url = $2, avatar_personalizado = true WHERE id = $1`, [usuarioId, `/tigre-fc/avatares/${a.id}.webp`]);
    } else {
      await sql(`INSERT INTO tfc_avatares (usuario_id, mime, dados) VALUES ($1, $2, $3)
                 ON CONFLICT (usuario_id) DO UPDATE SET mime = EXCLUDED.mime, dados = EXCLUDED.dados, atualizado_em = now()`,
        [usuarioId, a.mime, a.dados]);
      await sql(`UPDATE tfc_usuarios SET avatar_url = $2, avatar_personalizado = true WHERE id = $1`,
        [usuarioId, `/api/tigre-fc/avatar/${usuarioId}?v=${Date.now().toString(36)}`]);
    }
  }
  const u = await buscarUsuario(usuarioId);
  if (u) await espelharRanking(u);
  return { ok: true as const, usuario: u };
}

export async function lerAvatar(usuarioId: string) {
  await garantirSchema();
  const [l] = await sql(`SELECT mime, dados FROM tfc_avatares WHERE usuario_id = $1`, [usuarioId]);
  return l ? { mime: l.mime!, dados: Buffer.from(l.dados!, 'base64') } : null;
}

/** LGPD: apaga o torcedor e tudo ligado a ele (escalações, XP, ligas, palpites, foto) e o tira do ranking. */
export async function excluirConta(usuarioId: string) {
  await garantirSchema();
  // Ligas que ele criou passam para o membro mais antigo (ou somem se ficarem vazias).
  await sql(`UPDATE tfc_ligas l SET dono_id = (
               SELECT m.usuario_id FROM tfc_liga_membros m WHERE m.liga_id = l.id AND m.usuario_id <> $1 ORDER BY m.entrou_em LIMIT 1)
             WHERE l.dono_id = $1`, [usuarioId]).catch(() => undefined);
  await sql(`DELETE FROM tfc_usuarios WHERE id = $1`, [usuarioId]);
  await sql(`DELETE FROM tfc_ligas l WHERE l.tipo = 'privada' AND NOT EXISTS (SELECT 1 FROM tfc_liga_membros m WHERE m.liga_id = l.id)`).catch(() => undefined);
  if (kvDisponivel) { try { await kvPipeline([['ZREM', K_RANK_XP, usuarioId], ['HDEL', K_PERFIS, usuarioId]]); } catch { /* ranking se reconstrói */ } }
}

/** Denúncia de perfil (foto/apelido). Só conta de quem tem nível 2+ (100 XP), 1 por denunciante. */
export async function denunciarPerfil(denuncianteId: string, denunciadoId: string) {
  await garantirSchema();
  const [eu] = await sql(`SELECT xp_total FROM tfc_usuarios WHERE id = $1`, [denuncianteId]);
  if (Number(eu?.xp_total ?? 0) < 100) return { ok: false as const, motivo: 'Denúncias valem a partir do nível 2.' };
  await sql(`INSERT INTO tfc_denuncias (denunciado, denunciante) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [denunciadoId, denuncianteId]);
  const [c] = await sql(`SELECT count(*) AS n FROM tfc_denuncias WHERE denunciado = $1`, [denunciadoId]);
  if (Number(c?.n ?? 0) < 3) return { ok: true as const, moderado: false };
  // Ação automática: foto padrão + sem apelido; zera as denúncias (precisa de novas para agir de novo).
  await sql(`UPDATE tfc_usuarios SET avatar_url = '/tigre-fc/avatares/garra-ouro.webp', avatar_personalizado = true, apelido = NULL WHERE id = $1`, [denunciadoId]);
  await sql(`DELETE FROM tfc_avatares WHERE usuario_id = $1`, [denunciadoId]);
  await sql(`DELETE FROM tfc_denuncias WHERE denunciado = $1`, [denunciadoId]);
  const u = await buscarUsuario(denunciadoId);
  if (u) await espelharRanking(u);
  return { ok: true as const, moderado: true };
}
