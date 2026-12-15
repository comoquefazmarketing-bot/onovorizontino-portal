// Perfis públicos do Tigre FC: ver a ficha de outro torcedor, seguir, mandar moral e desafiar para duelo.
// Tudo pensado para trazer o torcedor de volta: cada interação vira aviso no sino (e push) para quem recebeu,
// com link para o perfil de quem interagiu, o que puxa a resposta.
// Sem texto livre (só reações prontas), então não há o que moderar. E-mail e nome completo nunca saem daqui.
import { createHmac } from 'node:crypto';
import { sql, sqlTransacao, garantirSchema, type Linha } from '@/lib/db';
import { kvPipeline, kvDisponivel } from '@/lib/kv';
import { darXp, K_RANK_XP } from './jogador';
import { ACOES, diaSP, nivelDe, patenteDoJogador, rotuloDoJogador, xpDoNivel, type Acao } from './progresso';
import { CONQUISTAS, DIVISOES, nomeCompeticao } from './pontuacao';
import { salvarAvisos } from './social';

export const MORAIS = {
  fogo: { icone: '🔥', rotulo: 'Tá on fire' },
  respeito: { icone: '👏', rotulo: 'Respeito' },
  garra: { icone: '🐯', rotulo: 'Garra de Tigre' },
  resenha: { icone: '😂', rotulo: 'Resenha' },
  olho: { icone: '👀', rotulo: 'Tô de olho' },
} as const;
export type TipoMoral = keyof typeof MORAIS;
export const ehMoral = (t: unknown): t is TipoMoral => typeof t === 'string' && Object.prototype.hasOwnProperty.call(MORAIS, t);

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let pronto: Promise<void> | null = null;
export function garantirPerfis(): Promise<void> {
  if (!pronto) {
    pronto = garantirSchema().then(() => sqlTransacao([
      { query: `CREATE TABLE IF NOT EXISTS tfc_seguindo (
          seguidor_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          seguido_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          criado_em timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (seguidor_id, seguido_id))` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_seguindo_seguido ON tfc_seguindo (seguido_id)` },
      // Uma moral por dupla por dia (o "dia" é o de Brasília).
      { query: `CREATE TABLE IF NOT EXISTS tfc_morais (
          de_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          para_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          dia date NOT NULL, tipo text NOT NULL, criado_em timestamptz NOT NULL DEFAULT now(),
          PRIMARY KEY (de_id, para_id, dia))` },
      { query: `CREATE INDEX IF NOT EXISTS tfc_morais_para ON tfc_morais (para_id)` },
      // Visitas únicas por dia: o visitante é o id do torcedor ou um hash diário (sem IP guardado).
      { query: `CREATE TABLE IF NOT EXISTS tfc_perfil_visitas (
          usuario_id uuid NOT NULL REFERENCES tfc_usuarios(id) ON DELETE CASCADE,
          dia date NOT NULL, visitante text NOT NULL, PRIMARY KEY (usuario_id, dia, visitante))` },
    ]).then(() => undefined)).catch((e) => { pronto = null; throw e; });
  }
  return pronto;
}

function nomeCurto(nome: string) {
  const p = (nome || 'Torcedor').trim().split(/\s+/);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0];
}
export const nomePublico = (l: { apelido?: string | null; nome?: string | null }) => l.apelido || nomeCurto(l.nome ?? 'Torcedor');
const bool = (v: unknown) => v === true || v === 't' || v === 'true';

function cartao(l: Linha) {
  const xp = Number(l.xp_total ?? 0); const nv = nivelDe(xp);
  const pat = patenteDoJogador(nv.nivel, bool(l.fundador));
  return { id: l.id!, nome: nomePublico(l), avatar: l.avatar_url ?? null, xp, nivel: nv.nivel, patente: pat.nome, raridade: pat.raridade, rotulo: rotuloDoJogador(nv.nivel, pat.nome) };
}
export type Cartao = ReturnType<typeof cartao>;

async function posicoes(ids: string[]) {
  if (!kvDisponivel || !ids.length) return { pos: new Map<string, number>(), total: 0 };
  try {
    const r = (await kvPipeline([...ids.map((id) => ['ZREVRANK', K_RANK_XP, id]), ['ZCARD', K_RANK_XP]])) as (number | null)[];
    const pos = new Map<string, number>();
    ids.forEach((id, i) => { if (r[i] !== null && r[i] !== undefined) pos.set(id, Number(r[i]) + 1); });
    return { pos, total: Number(r[ids.length] ?? 0) };
  } catch { return { pos: new Map<string, number>(), total: 0 }; }
}

async function buscarPublico(id: string) {
  const [l] = await sql(`SELECT id, nome, apelido, avatar_url, cidade, xp_total, fundador, criado_em FROM tfc_usuarios WHERE id = $1 AND NOT banido AND NOT bot`, [id]);
  return l ?? null;
}

/** Só o cartão (nome público, foto, XP, patente e posição no ranking), para os cards de compartilhar. Não conta visita. */
export async function cartaoPublico(id: string) {
  if (!UUID.test(id)) return null;
  const l = await buscarPublico(id);
  if (!l) return null;
  const c = cartao(l);
  const { pos, total } = await posicoes([id]);
  return { ...c, posicao: pos.get(id) ?? null, total };
}

/** Ficha pública do torcedor. `eu` (opcional) traz o que muda para quem está vendo: sigo? já mandei moral hoje? */
export async function perfilPublico(id: string, eu: string | null) {
  if (!UUID.test(id)) return null;
  await garantirPerfis();
  const l = await buscarPublico(id);
  if (!l) return null;
  const c = cartao(l);
  const dia = diaSP();
  const souEu = eu === id;

  const [cont, conq, divs, duelos, morais, recente, minha] = await Promise.all([
    sql(`SELECT
           (SELECT count(*) FROM tfc_seguindo WHERE seguido_id = $1) AS seguidores,
           (SELECT count(*) FROM tfc_seguindo WHERE seguidor_id = $1) AS seguindo,
           (SELECT count(*) FROM tfc_perfil_visitas WHERE usuario_id = $1) AS visitas,
           (SELECT count(*) FROM tfc_escalacoes e JOIN tfc_partidas p ON p.id = e.partida_id WHERE e.usuario_id = $1 AND p.competicao NOT LIKE 'simulacao%') AS rodadas,
           ${eu && !souEu ? `EXISTS (SELECT 1 FROM tfc_seguindo WHERE seguidor_id = $2 AND seguido_id = $1)` : 'false'} AS sigo,
           ${eu && !souEu ? `EXISTS (SELECT 1 FROM tfc_seguindo WHERE seguidor_id = $1 AND seguido_id = $2)` : 'false'} AS me_segue`,
      eu && !souEu ? [id, eu] : [id]),
    sql(`SELECT conquista_id, obtida_em FROM tfc_conquistas_usuario WHERE usuario_id = $1 ORDER BY obtida_em DESC`, [id]),
    sql(`SELECT competicao, divisao, posicao FROM tfc_divisoes_usuario WHERE usuario_id = $1`, [id]),
    sql(`SELECT
           count(*) FILTER (WHERE vencedor_id = $1) AS v,
           count(*) FILTER (WHERE vencedor_id IS NOT NULL AND vencedor_id <> $1) AS d,
           count(*) FILTER (WHERE vencedor_id IS NULL) AS e
         FROM tfc_duelos d JOIN tfc_partidas p ON p.id = d.partida_id
         WHERE d.status = 'encerrado' AND (d.desafiante_id = $1 OR d.desafiado_id = $1) AND p.competicao NOT LIKE 'simulacao%'`, [id]),
    sql(`SELECT tipo, count(*) AS n FROM tfc_morais WHERE para_id = $1 GROUP BY tipo`, [id]),
    sql(`SELECT acao, xp, criado_em FROM tfc_xp_eventos WHERE usuario_id = $1 ORDER BY criado_em DESC LIMIT 6`, [id]),
    eu && !souEu ? sql(`SELECT tipo FROM tfc_morais WHERE de_id = $1 AND para_id = $2 AND dia = $3::date`, [eu, id, dia]) : Promise.resolve([]),
  ]);
  const k = cont[0] ?? {};
  const { pos, total } = await posicoes(eu && !souEu ? [id, eu] : [id]);
  const nv = nivelDe(c.xp);

  const porTipo = Object.fromEntries(morais.map((m) => [m.tipo!, Number(m.n)]));
  const catalogo = new Map(CONQUISTAS.map((x) => [x.id, x]));

  // Comparação "você x ele": o que falta para passar e o retrospecto nos duelos entre os dois.
  let comparacao: null | { meuXp: number; minhaPosicao: number | null; diferenca: number; h2h: { v: number; d: number; e: number } } = null;
  if (eu && !souEu) {
    const [me] = await sql(`SELECT xp_total FROM tfc_usuarios WHERE id = $1`, [eu]);
    const [h] = await sql(`SELECT
        count(*) FILTER (WHERE vencedor_id = $1) AS v, count(*) FILTER (WHERE vencedor_id = $2) AS d, count(*) FILTER (WHERE vencedor_id IS NULL) AS e
      FROM tfc_duelos WHERE status = 'encerrado'
        AND ((desafiante_id = $1 AND desafiado_id = $2) OR (desafiante_id = $2 AND desafiado_id = $1))`, [eu, id]);
    const meuXp = Number(me?.xp_total ?? 0);
    comparacao = { meuXp, minhaPosicao: pos.get(eu) ?? null, diferenca: c.xp - meuXp, h2h: { v: Number(h?.v ?? 0), d: Number(h?.d ?? 0), e: Number(h?.e ?? 0) } };
  }

  return {
    perfil: {
      ...c, cidade: l.cidade ?? null, desde: l.criado_em ?? null, fundador: bool(l.fundador),
      xpNivel: xpDoNivel(nv.nivel), xpProximo: xpDoNivel(nv.nivel + 1),
      posicao: pos.get(id) ?? null, jogadores: total,
    },
    numeros: {
      seguidores: Number(k.seguidores ?? 0), seguindo: Number(k.seguindo ?? 0), visitas: Number(k.visitas ?? 0), rodadas: Number(k.rodadas ?? 0),
      duelos: { v: Number(duelos[0]?.v ?? 0), d: Number(duelos[0]?.d ?? 0), e: Number(duelos[0]?.e ?? 0) },
    },
    conquistas: conq.map((x) => ({ ...(catalogo.get(x.conquista_id!) ?? { id: x.conquista_id!, icone: '🏅', nome: x.conquista_id!, texto: '' }), obtida: x.obtida_em })),
    divisoes: divs.map((d) => ({ competicao: nomeCompeticao(d.competicao!), divisao: DIVISOES.find((x) => x.id === d.divisao)?.nome ?? d.divisao, posicao: Number(d.posicao) })),
    morais: (Object.keys(MORAIS) as TipoMoral[]).map((t) => ({ tipo: t, ...MORAIS[t], total: porTipo[t] ?? 0 })),
    recente: recente.map((r) => ({ rotulo: ACOES[r.acao as Acao]?.rotulo ?? 'Jogou no Tigre FC', xp: Number(r.xp), quando: r.criado_em })),
    eu: { logado: Boolean(eu), souEu, sigo: bool(k.sigo), meSegue: bool(k.me_segue), moralHoje: (minha[0]?.tipo as TipoMoral | undefined) ?? null },
    comparacao,
  };
}

/** Registra uma visita única do dia (não conta a própria). */
export async function registrarVisitaPerfil(id: string, visitante: { uid?: string | null; ip?: string; ua?: string }) {
  if (!UUID.test(id) || visitante.uid === id) return;
  await garantirPerfis();
  const dia = diaSP();
  const quem = visitante.uid ?? createHmac('sha256', process.env.AUTH_SECRET ?? 'tfc').update(`${dia}|${visitante.ip}|${visitante.ua}`).digest('base64url').slice(0, 22);
  await sql(`INSERT INTO tfc_perfil_visitas (usuario_id, dia, visitante) VALUES ($1, $2::date, $3) ON CONFLICT DO NOTHING`, [id, dia, quem]);
}

type Res = { ok: true; [k: string]: unknown } | { ok: false; motivo: string };

async function quem(eu: string) {
  const [l] = await sql(`SELECT nome, apelido FROM tfc_usuarios WHERE id = $1`, [eu]);
  return l ? nomePublico(l) : 'Um torcedor';
}

export async function seguir(eu: string, alvo: string, quer: boolean): Promise<Res> {
  if (!UUID.test(alvo) || alvo === eu) return { ok: false, motivo: 'Torcedor inválido.' };
  await garantirPerfis();
  if (!quer) {
    await sql(`DELETE FROM tfc_seguindo WHERE seguidor_id = $1 AND seguido_id = $2`, [eu, alvo]);
    return { ok: true, sigo: false };
  }
  if (!(await buscarPublico(alvo))) return { ok: false, motivo: 'Torcedor não encontrado.' };
  const [n] = await sql(`SELECT count(*) AS n FROM tfc_seguindo WHERE seguidor_id = $1`, [eu]);
  if (Number(n?.n ?? 0) >= 500) return { ok: false, motivo: 'Você já segue 500 torcedores.' };
  const r = await sql(`INSERT INTO tfc_seguindo (seguidor_id, seguido_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING seguido_id`, [eu, alvo]);
  if (r.length) {
    const [volta] = await sql(`SELECT 1 FROM tfc_seguindo WHERE seguidor_id = $1 AND seguido_id = $2`, [alvo, eu]);
    // A chave fixa por dupla impede spam de seguir/deixar de seguir.
    await salvarAvisos([{ usuario: alvo, chave: `seguir:${eu}`, icone: '👥', link: `/tigre-fc/jogador/${eu}`,
      texto: volta ? `${await quem(eu)} seguiu você de volta. Agora é rivalidade!` : `${await quem(eu)} começou a seguir você. Vai seguir de volta?` }]).catch(() => 0);
  }
  return { ok: true, sigo: true };
}

export async function mandarMoral(eu: string, alvo: string, tipo: TipoMoral): Promise<Res> {
  if (!UUID.test(alvo) || alvo === eu) return { ok: false, motivo: 'Torcedor inválido.' };
  await garantirPerfis();
  if (!(await buscarPublico(alvo))) return { ok: false, motivo: 'Torcedor não encontrado.' };
  const dia = diaSP();
  const r = await sql(`INSERT INTO tfc_morais (de_id, para_id, dia, tipo) VALUES ($1, $2, $3::date, $4) ON CONFLICT DO NOTHING RETURNING tipo`, [eu, alvo, dia, tipo]);
  if (!r.length) return { ok: false, motivo: 'Você já mandou moral pra esse torcedor hoje. Volta amanhã!' };
  const m = MORAIS[tipo];
  await salvarAvisos([{ usuario: alvo, chave: `moral:${eu}:${dia}`, icone: m.icone, link: `/tigre-fc/jogador/${eu}`,
    texto: `${await quem(eu)} mandou "${m.rotulo}" ${m.icone} no seu perfil. Retribui?` }]).catch(() => 0);
  const xp = (await darXp(eu, 'mandar_moral', `${alvo}:${dia}`).catch(() => ({ ganho: 0 }))).ganho;
  return { ok: true, xp };
}

/** Lista de quem o torcedor segue (o "círculo"), com posição no ranking: vira um mini-ranking de rivais. */
export async function circulo(id: string, tipo: 'seguindo' | 'seguidores' = 'seguindo') {
  if (!UUID.test(id)) return [];
  await garantirPerfis();
  const linhas = await sql(
    tipo === 'seguindo'
      ? `SELECT u.id, u.nome, u.apelido, u.avatar_url, u.xp_total, u.fundador FROM tfc_seguindo s JOIN tfc_usuarios u ON u.id = s.seguido_id
         WHERE s.seguidor_id = $1 AND NOT u.banido ORDER BY u.xp_total DESC LIMIT 100`
      : `SELECT u.id, u.nome, u.apelido, u.avatar_url, u.xp_total, u.fundador FROM tfc_seguindo s JOIN tfc_usuarios u ON u.id = s.seguidor_id
         WHERE s.seguido_id = $1 AND NOT u.banido ORDER BY s.criado_em DESC LIMIT 100`, [id]);
  const cards = linhas.map(cartao);
  const { pos } = await posicoes(cards.map((x) => x.id));
  return cards.map((x) => ({ ...x, posicao: pos.get(x.id) ?? null }));
}

/** Busca por apelido ou primeiro nome (só devolve o nome público). */
export async function buscarTorcedores(q: string) {
  const t = q.replace(/[%_\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (t.length < 2) return [];
  await garantirSchema();
  const linhas = await sql(
    `SELECT id, nome, apelido, avatar_url, xp_total, fundador FROM tfc_usuarios
     WHERE NOT banido AND NOT bot AND (apelido ILIKE $1 OR split_part(nome, ' ', 1) ILIKE $2)
     ORDER BY xp_total DESC LIMIT 12`, [`%${t}%`, `${t}%`]);
  return linhas.map(cartao);
}
