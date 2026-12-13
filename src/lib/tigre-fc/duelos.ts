// Duelo 1×1: um torcedor desafia outro para uma rodada; quem fizer mais pontos vence.
// Fluxo: criar (gera código e link) → o amigo aceita antes da trava → a rodada é processada → o duelo fecha sozinho.
// Vitória dá XP e troféus (Duelista, Carrasco); os dois recebem aviso no sino; o perdedor ganha botão de revanche.
import { sql, garantirSchema, type Linha } from '@/lib/db';
import { darXp } from './jogador';
import { buscarPartida, partidaDaVez } from './rodada';
import { salvarAvisos, type NovoAviso } from './social';
import { nivelDe, patenteDe } from './progresso';

export const MAX_DUELOS_POR_RODADA = 10;
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function gerarCodigo() {
  let c = '';
  for (const b of crypto.getRandomValues(new Uint8Array(7))) c += ALFABETO[b % ALFABETO.length];
  return c;
}

function nomeCurto(nome: string) {
  const p = (nome || 'Torcedor').trim().split(/\s+/);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0];
}
const nomePublico = (apelido: string | null | undefined, nome: string | null | undefined) => apelido || nomeCurto(nome ?? 'Torcedor');

/** Quem venceu: maior pontuação; empate quando iguais. Puro (testado à parte). */
export function decidir(ptsA: number, ptsB: number): 'A' | 'B' | 'empate' {
  return ptsA === ptsB ? 'empate' : ptsA > ptsB ? 'A' : 'B';
}

export type Lado = { id: string; nome: string; avatar: string | null; patente: string; nivel: number; escalou: boolean; pontos: number | null };
export type Duelo = {
  id: string; codigo: string; status: 'aberto' | 'aceito' | 'encerrado' | 'expirado' | 'cancelado';
  partida: { id: string; rodada: number; adversario: string; mando: 'casa' | 'fora'; inicio: string; travada: boolean; competicao: string };
  desafiante: Lado; desafiado: Lado | null; vencedorId: string | null; revancheDe: string | null;
};

const SELECT = `
  SELECT d.*, p.rodada, p.adversario, p.mando, p.inicio, p.status AS p_status, p.competicao,
         a.nome AS a_nome, a.apelido AS a_apelido, a.avatar_url AS a_avatar, a.xp_total AS a_xp,
         b.nome AS b_nome, b.apelido AS b_apelido, b.avatar_url AS b_avatar, b.xp_total AS b_xp,
         EXISTS (SELECT 1 FROM tfc_escalacoes e WHERE e.partida_id = d.partida_id AND e.usuario_id = d.desafiante_id) AS a_escalou,
         EXISTS (SELECT 1 FROM tfc_escalacoes e WHERE e.partida_id = d.partida_id AND e.usuario_id = d.desafiado_id) AS b_escalou
  FROM tfc_duelos d
  JOIN tfc_partidas p ON p.id = d.partida_id
  JOIN tfc_usuarios a ON a.id = d.desafiante_id
  LEFT JOIN tfc_usuarios b ON b.id = d.desafiado_id`;

function lado(l: Linha, k: 'a' | 'b', id: string | null, pts: string | null): Lado | null {
  if (!id) return null;
  const nv = nivelDe(Number(l[`${k}_xp`] ?? 0)).nivel;
  return {
    id, nome: nomePublico(l[`${k}_apelido`], l[`${k}_nome`]), avatar: l[`${k}_avatar`] ?? null,
    nivel: nv, patente: patenteDe(nv).nome, escalou: l[`${k}_escalou`] === 't', pontos: pts === null || pts === undefined ? null : Number(pts),
  };
}

function paraDuelo(l: Linha): Duelo {
  const inicio = l.inicio!;
  return {
    id: l.id!, codigo: l.codigo!, status: l.status as Duelo['status'],
    partida: {
      id: l.partida_id!, rodada: Number(l.rodada), adversario: l.adversario!, mando: (l.mando as 'casa' | 'fora') ?? 'casa', inicio, competicao: l.competicao!,
      travada: l.p_status !== 'agendada' || new Date(inicio).getTime() <= Date.now(),
    },
    desafiante: lado(l, 'a', l.desafiante_id!, l.pts_desafiante)!, desafiado: lado(l, 'b', l.desafiado_id, l.pts_desafiado),
    vencedorId: l.vencedor_id ?? null, revancheDe: l.revanche_de ?? null,
  };
}

export async function buscarDuelo(codigo: string) {
  await garantirSchema();
  const [l] = await sql(`${SELECT} WHERE d.codigo = $1`, [codigo.toUpperCase().slice(0, 12)]);
  return l ? paraDuelo(l) : null;
}

export async function meusDuelos(usuarioId: string, partidaId?: string) {
  await garantirSchema();
  const linhas = await sql(
    `${SELECT} WHERE (d.desafiante_id = $1 OR d.desafiado_id = $1) AND d.status <> 'cancelado' ${partidaId ? 'AND d.partida_id = $2' : ''}
     ORDER BY d.criado_em DESC LIMIT 30`, partidaId ? [usuarioId, partidaId] : [usuarioId]);
  return linhas.map(paraDuelo);
}

type Erro = { ok: false; motivo: string };

/** Cria um duelo aberto para a partida (padrão: a rodada da vez). Revanche aponta para o duelo anterior. */
export async function criarDuelo(usuarioId: string, o: { partidaId?: string; revancheDe?: string; admin?: boolean; desafiado?: string } = {}): Promise<{ ok: true; codigo: string } | Erro> {
  await garantirSchema();
  const p = o.partidaId ? await buscarPartida(o.partidaId) : await partidaDaVez();
  if (!p) return { ok: false, motivo: 'Nenhuma rodada aberta para duelar agora.' };
  if (p.simulacao && !o.admin) return { ok: false, motivo: 'Partida não encontrada.' };
  if (p.travada) return { ok: false, motivo: 'A escalação desta rodada já travou. Desafie na próxima!' };
  const [c] = await sql(`SELECT count(*) AS n FROM tfc_duelos WHERE partida_id = $1 AND desafiante_id = $2 AND status IN ('aberto','aceito')`, [p.id, usuarioId]);
  if (Number(c?.n ?? 0) >= MAX_DUELOS_POR_RODADA) return { ok: false, motivo: `Você já tem ${MAX_DUELOS_POR_RODADA} duelos nesta rodada.` };

  let desafiado: string | null = null;
  if (o.desafiado && !o.revancheDe) {
    // Desafio direto pelo perfil: só o desafiado escolhido pode aceitar. Reaproveita um desafio aberto da mesma dupla.
    if (o.desafiado === usuarioId) return { ok: false, motivo: 'Você não pode duelar contra você mesmo.' };
    const [alvo] = await sql(`SELECT id FROM tfc_usuarios WHERE id = $1 AND NOT banido AND NOT bot`, [o.desafiado]);
    if (!alvo) return { ok: false, motivo: 'Torcedor não encontrado.' };
    const [ja] = await sql(`SELECT codigo FROM tfc_duelos WHERE partida_id = $1 AND status IN ('aberto','aceito')
      AND ((desafiante_id = $2 AND desafiado_id = $3) OR (desafiante_id = $3 AND desafiado_id = $2))`, [p.id, usuarioId, o.desafiado]);
    if (ja) return { ok: true, codigo: ja.codigo! };
    desafiado = o.desafiado;
  }
  if (o.revancheDe) {
    const [ant] = await sql(`SELECT desafiante_id, desafiado_id FROM tfc_duelos WHERE id = $1 AND status = 'encerrado'`, [o.revancheDe]);
    if (!ant || (ant.desafiante_id !== usuarioId && ant.desafiado_id !== usuarioId)) return { ok: false, motivo: 'Revanche indisponível.' };
    desafiado = ant.desafiante_id === usuarioId ? ant.desafiado_id : ant.desafiante_id;
    const [ja] = await sql(`SELECT codigo FROM tfc_duelos WHERE revanche_de = $1 AND partida_id = $2 AND status IN ('aberto','aceito')`, [o.revancheDe, p.id]);
    if (ja) return { ok: true, codigo: ja.codigo! };
  }
  for (let t = 0; t < 4; t++) {
    const codigo = gerarCodigo();
    const r = await sql(
      `INSERT INTO tfc_duelos (codigo, partida_id, desafiante_id, desafiado_id, revanche_de) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (codigo) DO NOTHING RETURNING codigo`, [codigo, p.id, usuarioId, desafiado, o.revancheDe ?? null]);
    if (r.length) {
      if (desafiado) {
        const [eu] = await sql(`SELECT nome, apelido FROM tfc_usuarios WHERE id = $1`, [usuarioId]);
        await salvarAvisos([{ usuario: desafiado, chave: `duelo:${codigo}:convite`, icone: '⚔️', link: `/tigre-fc/duelo/${codigo}`,
          texto: o.revancheDe
            ? `${nomePublico(eu?.apelido, eu?.nome)} pediu revanche na rodada ${p.rodada} contra o ${p.adversario}. Aceita?`
            : `${nomePublico(eu?.apelido, eu?.nome)} te desafiou para um duelo 1×1 na rodada ${p.rodada} contra o ${p.adversario}. Aceita?` }]).catch(() => 0);
      }
      return { ok: true, codigo };
    }
  }
  return { ok: false, motivo: 'Não consegui criar o duelo agora. Tente de novo.' };
}

/** Aceita um duelo aberto (antes da trava). Na revanche, só o desafiado escolhido pode aceitar. */
export async function aceitarDuelo(usuarioId: string, codigo: string): Promise<{ ok: true; partidaId: string; xp: number } | Erro> {
  const d = await buscarDuelo(codigo);
  if (!d || d.status === 'cancelado') return { ok: false, motivo: 'Duelo não encontrado.' };
  if (d.desafiante.id === usuarioId) return { ok: false, motivo: 'Mande o link para um amigo: você não pode duelar contra você mesmo.' };
  if (d.status === 'aceito' && d.desafiado?.id === usuarioId) return { ok: true, partidaId: d.partida.id, xp: 0 };
  if (d.status !== 'aberto') return { ok: false, motivo: 'Este duelo já foi aceito por outro torcedor.' };
  if (d.desafiado && d.desafiado.id !== usuarioId) return { ok: false, motivo: 'Este duelo foi feito para outro torcedor.' };
  if (d.partida.travada) return { ok: false, motivo: 'A rodada já começou. Peça um duelo novo para a próxima!' };
  const r = await sql(
    `UPDATE tfc_duelos SET desafiado_id = $2, status = 'aceito', aceito_em = now()
     WHERE id = $1 AND status = 'aberto' AND (desafiado_id IS NULL OR desafiado_id = $2) RETURNING id`, [d.id, usuarioId]);
  if (!r.length) return { ok: false, motivo: 'Este duelo acabou de ser aceito por outro torcedor.' };
  const [eu] = await sql(`SELECT nome, apelido FROM tfc_usuarios WHERE id = $1`, [usuarioId]);
  await salvarAvisos([{ usuario: d.desafiante.id, chave: `duelo:${d.codigo}:aceito`, icone: '⚔️', link: `/tigre-fc/duelo/${d.codigo}`,
    texto: `${nomePublico(eu?.apelido, eu?.nome)} aceitou seu duelo na rodada ${d.partida.rodada}. Que vença o melhor!` }]).catch(() => 0);
  let xp = 0;
  if (!d.partida.competicao.startsWith('simulacao')) {
    xp += (await darXp(usuarioId, 'duelo_aceito', d.id)).ganho;
    await darXp(d.desafiante.id, 'duelo_aceito', d.id).catch(() => undefined);
  }
  return { ok: true, partidaId: d.partida.id, xp };
}

export async function cancelarDuelo(usuarioId: string, codigo: string) {
  const r = await sql(`UPDATE tfc_duelos SET status = 'cancelado' WHERE codigo = $1 AND desafiante_id = $2 AND status = 'aberto' RETURNING id`, [codigo.toUpperCase(), usuarioId]);
  return r.length > 0;
}

/** Chamado ao processar a partida: fecha os duelos aceitos (quem não escalou fica com 0) e expira os não aceitos. */
export async function resolverDuelos(partidaId: string) {
  await garantirSchema();
  const [p] = await sql(`SELECT rodada, adversario, simulacao FROM tfc_partidas WHERE id = $1`, [partidaId]);
  if (!p) return 0;
  await sql(`UPDATE tfc_duelos SET status = 'expirado', encerrado_em = now() WHERE partida_id = $1 AND status = 'aberto'`, [partidaId]);
  const duelos = await sql(
    `SELECT d.id, d.codigo, d.desafiante_id, d.desafiado_id,
            COALESCE((SELECT sum(pontos) FROM tfc_pontos_eventos e WHERE e.partida_id = d.partida_id AND e.usuario_id = d.desafiante_id), 0)::int AS pa,
            COALESCE((SELECT sum(pontos) FROM tfc_pontos_eventos e WHERE e.partida_id = d.partida_id AND e.usuario_id = d.desafiado_id), 0)::int AS pb,
            a.nome AS a_nome, a.apelido AS a_apelido, b.nome AS b_nome, b.apelido AS b_apelido
     FROM tfc_duelos d JOIN tfc_usuarios a ON a.id = d.desafiante_id JOIN tfc_usuarios b ON b.id = d.desafiado_id
     WHERE d.partida_id = $1 AND d.status IN ('aceito', 'encerrado')`, [partidaId]);
  const avisos: NovoAviso[] = [];
  for (const d of duelos) {
    const pa = Number(d.pa), pb = Number(d.pb);
    const res = decidir(pa, pb);
    const vencedor = res === 'A' ? d.desafiante_id! : res === 'B' ? d.desafiado_id! : null;
    await sql(`UPDATE tfc_duelos SET status = 'encerrado', pts_desafiante = $2, pts_desafiado = $3, vencedor_id = $4, encerrado_em = COALESCE(encerrado_em, now()) WHERE id = $1`,
      [d.id!, pa, pb, vencedor]);
    const nA = nomePublico(d.a_apelido, d.a_nome), nB = nomePublico(d.b_apelido, d.b_nome);
    const link = `/tigre-fc/duelo/${d.codigo}`;
    const placar = (eu: number, ele: number) => `${eu}×${ele}`;
    for (const [uid, eu, ele, rival] of [[d.desafiante_id!, pa, pb, nB], [d.desafiado_id!, pb, pa, nA]] as [string, number, number, string][]) {
      const venceu = vencedor === uid, empatou = vencedor === null;
      avisos.push({ usuario: uid, chave: `duelo:${d.codigo}:fim`, link, icone: venceu ? '🏆' : empatou ? '🤝' : '⚔️',
        texto: venceu ? `Você venceu o duelo contra ${rival}: ${placar(eu, ele)} na rodada ${p.rodada}. +40 XP!`
          : empatou ? `Empate no duelo contra ${rival}: ${placar(eu, ele)}. Bora desempatar na próxima?`
            : `${rival} venceu o duelo: ${placar(ele, eu)} na rodada ${p.rodada}. Pede a revanche!` });
    }
    if (vencedor && p.simulacao !== 't') {
      await darXp(vencedor, 'duelo_vitoria', d.id!).catch(() => undefined);
      await sql(`INSERT INTO tfc_conquistas_usuario (usuario_id, conquista_id) VALUES ($1, 'duelista') ON CONFLICT DO NOTHING`, [vencedor]);
      await sql(`INSERT INTO tfc_conquistas_usuario (usuario_id, conquista_id)
                 SELECT $1, 'carrasco' WHERE (SELECT count(*) FROM tfc_duelos WHERE vencedor_id = $1) >= 5 ON CONFLICT DO NOTHING`, [vencedor]);
    }
  }
  await salvarAvisos(avisos);
  return duelos.length;
}
