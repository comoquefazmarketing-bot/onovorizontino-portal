// Social do Tigre FC: quem passou quem (ranking geral, ligas e XP da pré-temporada) e os avisos dentro do app.
// Tudo idempotente: cada aviso tem uma chave única por torcedor; reprocessar uma partida só reescreve o texto.
import { sql, garantirSchema, type Linha } from '@/lib/db';
import { kvPipeline, kvDisponivel } from '@/lib/kv';
import { K_RANK_XP, K_PERFIS } from './jogador';
import { nomeCompeticao } from './pontuacao';
import { diaSP } from './progresso';
import { notificar } from './push';

/** passou/passaram: até 2 nomes (os mais próximos de você); nPassou/nPassaram: total. */
export type Mudanca = { passou: string[]; passaram: string[]; nPassou: number; nPassaram: number; posicao: number; posicaoAntes: number };

/** Guarda os 2 itens de menor "chave" (os mais próximos). */
function top2(lista: [number, number][], idx: number, chave: number) {
  if (lista.length < 2) { lista.push([idx, chave]); lista.sort((x, y) => x[1] - y[1]); return; }
  if (chave < lista[1][1]) { lista[1] = [idx, chave]; if (lista[1][1] < lista[0][1]) lista.reverse(); }
}

/**
 * Compara dois placares (id → pontos) e diz, para cada um, quem ele passou e quem passou ele.
 * Só conta ultrapassagem de verdade: estava atrás (estritamente) e terminou na frente (estritamente).
 * Quem não estava no "antes" entra com 0. Os nomes guardados são os mais próximos de você no placar novo.
 */
export function ultrapassagens(antes: Map<string, number>, depois: Map<string, number>): Map<string, Mudanca> {
  const ids = [...depois.keys()];
  const A = ids.map((id) => antes.get(id) ?? 0);
  const D = ids.map((id) => depois.get(id) ?? 0);
  const res = new Map<string, Mudanca>();
  for (let u = 0; u < ids.length; u++) {
    const au = A[u], du = D[u];
    const acimaDe: [number, number][] = [], abaixoDe: [number, number][] = [];
    let nPassaram = 0, nPassou = 0, acima = 0, acimaAntes = 0;
    for (let v = 0; v < ids.length; v++) {
      if (v === u) continue;
      const av = A[v], dv = D[v];
      if (dv > du) acima++;
      if (av > au) acimaAntes++;
      if (av < au && dv > du) { nPassaram++; top2(acimaDe, v, dv - du); }
      else if (av > au && dv < du) { nPassou++; top2(abaixoDe, v, du - dv); }
    }
    if (!nPassaram && !nPassou) continue;
    res.set(ids[u], {
      passaram: acimaDe.map(([v]) => ids[v]), passou: abaixoDe.map(([v]) => ids[v]), nPassaram, nPassou,
      posicao: acima + 1, posicaoAntes: acimaAntes + 1,
    });
  }
  return res;
}

/** "Ana", "Ana e Beto", "Ana, Beto e mais 3". */
export function listarNomes(ids: string[], nomes: Map<string, string>, total = ids.length): string {
  const vis = ids.slice(0, 2).map((id) => nomes.get(id) ?? 'Um torcedor');
  const resto = total - vis.length;
  if (resto > 0) return `${vis.join(', ')} e mais ${resto}`;
  return vis.length > 1 ? `${vis.slice(0, -1).join(', ')} e ${vis[vis.length - 1]}` : vis[0] ?? '';
}

export type NovoAviso = { usuario: string; chave: string; icone: string; texto: string; link: string | null };

/** Monta os avisos de ultrapassagem de um escopo (geral, uma liga ou o XP). */
export function avisosDeUltrapassagem(
  mud: Map<string, Mudanca>, nomes: Map<string, string>, o: { chave: string; escopo: string; link: string },
): NovoAviso[] {
  const out: NovoAviso[] = [];
  for (const [u, m] of mud) {
    if (m.nPassaram) {
      const verbo = m.nPassaram > 1 ? 'passaram' : 'passou';
      out.push({ usuario: u, chave: `${o.chave}:passaram`, icone: '😤', link: o.link,
        texto: `${listarNomes(m.passaram, nomes, m.nPassaram)} ${verbo} você ${o.escopo}. Agora você é ${m.posicao}º. Bora reagir?` });
    }
    if (m.nPassou) {
      out.push({ usuario: u, chave: `${o.chave}:passou`, icone: '🔥', link: o.link,
        texto: `Você passou ${listarNomes(m.passou, nomes, m.nPassou)} ${o.escopo} e subiu para ${m.posicao}º.` });
    }
  }
  return out;
}

// ── Persistência ────────────────────────────────────────────────────────────
const pgArr = (xs: (string | number)[]) =>
  `{${xs.map((x) => `"${String(x).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`).join(',')}}`;

export async function salvarAvisos(lista: NovoAviso[]) {
  if (!lista.length) return 0;
  await garantirSchema();
  const novos = new Set<string>();
  for (let i = 0; i < lista.length; i += 1000) {
    const f = lista.slice(i, i + 1000);
    const r = await sql(
      `INSERT INTO tfc_avisos (usuario_id, chave, icone, texto, link)
       SELECT * FROM unnest($1::uuid[], $2::text[], $3::text[], $4::text[], $5::text[])
       ON CONFLICT (usuario_id, chave) DO UPDATE SET texto = EXCLUDED.texto, icone = EXCLUDED.icone, link = EXCLUDED.link
       RETURNING usuario_id, (xmax = 0) AS novo`,
      [pgArr(f.map((x) => x.usuario)), pgArr(f.map((x) => x.chave)), pgArr(f.map((x) => x.icone)),
        pgArr(f.map((x) => x.texto)), pgArr(f.map((x) => x.link ?? ''))]);
    for (const l of r) if (l.novo === 't') novos.add(l.usuario_id!);
  }
  // Notificação no celular só para aviso novo (reprocessar uma rodada não notifica de novo)
  // Push só para quem não desligou o tema do aviso (o aviso continua no sino de todo mundo).
  if (novos.size) {
    const { filtrarPorTema, temaDaChave } = await import('@/lib/bom-dia');
    const porTema = new Map<string, Set<string>>();
    for (const a of lista) if (novos.has(a.usuario)) { const t = temaDaChave(a.chave); if (!porTema.has(t)) porTema.set(t, new Set()); porTema.get(t)!.add(a.usuario); }
    const alvo = new Set<string>();
    for (const [t, us] of porTema) for (const u of await filtrarPorTema([...us], t as Parameters<typeof filtrarPorTema>[1]).catch(() => [...us])) alvo.add(u);
    if (alvo.size) await notificar([...alvo]).catch(() => 0);
  }
  return lista.length;
}

/** O aviso que a notificação mostra: o último não lido (ou o último). */
export async function ultimoAviso(usuarioId: string) {
  await garantirSchema();
  const [l] = await sql(`SELECT icone, texto, link FROM tfc_avisos WHERE usuario_id = $1 ORDER BY lido, criado_em DESC, id DESC LIMIT 1`, [usuarioId]);
  return l ? { icone: l.icone ?? '🐯', texto: l.texto!, link: l.link || null } : null;
}

export async function listarAvisos(usuarioId: string) {
  await garantirSchema();
  const linhas = await sql(
    `SELECT id, icone, texto, link, criado_em, lido FROM tfc_avisos WHERE usuario_id = $1 ORDER BY criado_em DESC, id DESC LIMIT 30`, [usuarioId]);
  return linhas.map((l) => ({ id: l.id!, icone: l.icone ?? '🐯', texto: l.texto!, link: l.link || null, quando: l.criado_em!, lido: l.lido === 't' }));
}

export async function contarNaoLidos(usuarioId: string) {
  await garantirSchema();
  const [c] = await sql(`SELECT count(*) AS n FROM tfc_avisos WHERE usuario_id = $1 AND NOT lido`, [usuarioId]);
  return Number(c?.n ?? 0);
}

export async function marcarLidos(usuarioId: string) {
  await sql(`UPDATE tfc_avisos SET lido = true WHERE usuario_id = $1 AND NOT lido`, [usuarioId]);
}

// ── Nomes públicos (apelido ou "Primeiro S.") ───────────────────────────────
function nomeCurto(nome: string) {
  const p = (nome || 'Torcedor').trim().split(/\s+/);
  return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0];
}
const nomePublico = (l: Linha) => l.apelido || nomeCurto(l.nome ?? 'Torcedor');

async function nomesDe(ids: string[]) {
  const m = new Map<string, string>();
  if (!ids.length) return m;
  for (const l of await sql(`SELECT id, nome, apelido FROM tfc_usuarios WHERE id = ANY($1::uuid[])`, [pgArr(ids)])) m.set(l.id!, nomePublico(l));
  return m;
}

const juntarIds = (...mapas: Map<string, Mudanca>[]) => {
  const s = new Set<string>();
  for (const mp of mapas) for (const m of mp.values()) { m.passaram.forEach((x) => s.add(x)); m.passou.forEach((x) => s.add(x)); }
  return [...s];
};

// ── Depois de cada partida processada ───────────────────────────────────────
/** Gera: "sua rodada saiu", ultrapassagens no ranking geral da competição e em cada liga. */
export async function gerarAvisosDaPartida(partidaId: string) {
  await garantirSchema();
  const [p] = await sql(`SELECT id, competicao, rodada, adversario, inicio, simulacao FROM tfc_partidas WHERE id = $1`, [partidaId]);
  if (!p) return 0;
  const linkRodada = `/tigre-fc/escalar?partida=${encodeURIComponent(partidaId)}#minha-rodada`;
  const avisos: NovoAviso[] = [];

  // 1) Sua rodada saiu
  const rodada = await sql(
    `SELECT usuario_id, pts, pos, total FROM (
       SELECT usuario_id, sum(pontos)::int AS pts, rank() OVER (ORDER BY sum(pontos) DESC) AS pos, count(*) OVER () AS total
       FROM tfc_pontos_eventos WHERE partida_id = $1 GROUP BY usuario_id) r`, [partidaId]);
  for (const r of rodada) {
    avisos.push({ usuario: r.usuario_id!, chave: `rodada:${partidaId}`, icone: '⚽', link: linkRodada,
      texto: `Rodada ${p.rodada} contra o ${p.adversario} fechada: você fez ${r.pts} pts e ficou em ${r.pos}º de ${r.total}. Gere seu card e provoque a galera!` });
  }

  // 2) Ranking geral da competição: antes × depois desta partida
  const geral = await sql(
    `SELECT pe.usuario_id,
            COALESCE(sum(pe.pontos) FILTER (WHERE pa.inicio < $2::timestamptz), 0)::int AS antes,
            COALESCE(sum(pe.pontos) FILTER (WHERE pa.inicio <= $2::timestamptz), 0)::int AS depois
     FROM tfc_pontos_eventos pe JOIN tfc_partidas pa ON pa.id = pe.partida_id
     JOIN tfc_usuarios u ON u.id = pe.usuario_id AND NOT u.banido
     WHERE pa.competicao = $1 GROUP BY pe.usuario_id`, [p.competicao!, p.inicio!]);
  const mudGeral = ultrapassagens(
    new Map(geral.map((l) => [l.usuario_id!, Number(l.antes)])), new Map(geral.map((l) => [l.usuario_id!, Number(l.depois)])));

  // 3) Ligas dos torcedores que escalaram (pontos desde a criação de cada liga)
  const membros = await sql(
    `SELECT m.liga_id, l.nome, m.usuario_id,
            COALESCE(sum(pe.pontos) FILTER (WHERE pa.inicio < $2::timestamptz), 0)::int AS antes,
            COALESCE(sum(pe.pontos) FILTER (WHERE pa.inicio <= $2::timestamptz), 0)::int AS depois
     FROM tfc_liga_membros m
     JOIN tfc_ligas l ON l.id = m.liga_id AND NOT l.oculta
     JOIN tfc_usuarios u ON u.id = m.usuario_id AND NOT u.banido
     LEFT JOIN tfc_partidas pa ON pa.inicio >= l.criada_em AND pa.simulacao = l.simulacao
     LEFT JOIN tfc_pontos_eventos pe ON pe.usuario_id = m.usuario_id AND pe.partida_id = pa.id
     WHERE m.liga_id IN (SELECT lm.liga_id FROM tfc_liga_membros lm JOIN tfc_escalacoes e ON e.usuario_id = lm.usuario_id WHERE e.partida_id = $1)
     GROUP BY m.liga_id, l.nome, m.usuario_id`, [partidaId, p.inicio!]);
  const porLiga = new Map<string, { nome: string; antes: Map<string, number>; depois: Map<string, number> }>();
  for (const l of membros) {
    const g = porLiga.get(l.liga_id!) ?? { nome: l.nome!, antes: new Map(), depois: new Map() };
    g.antes.set(l.usuario_id!, Number(l.antes)); g.depois.set(l.usuario_id!, Number(l.depois));
    porLiga.set(l.liga_id!, g);
  }
  const mudLigas = [...porLiga.entries()].map(([id, g]) => ({ id, nome: g.nome, mud: ultrapassagens(g.antes, g.depois) }));

  const nomes = await nomesDe(juntarIds(mudGeral, ...mudLigas.map((x) => x.mud)));
  // Na simulação o "geral" é a própria liga dos bots: não manda para o ranking do Paulistão.
  if (p.simulacao !== 't') avisos.push(...avisosDeUltrapassagem(mudGeral, nomes, {
    chave: `geral:${partidaId}`, escopo: `no ranking geral do ${nomeCompeticao(p.competicao!)}`, link: '/tigre-fc/ranking',
  }));
  for (const lg of mudLigas) {
    avisos.push(...avisosDeUltrapassagem(lg.mud, nomes, { chave: `liga:${lg.id}:${partidaId}`, escopo: `na liga ${lg.nome}`, link: `/tigre-fc/ligas/${lg.id}` }));
  }
  return salvarAvisos(avisos);
}

// ── Pré-temporada: ranking de XP, uma vez por dia ───────────────────────────
const K_SNAP_XP = 'tfc:social:xp:snap';

/** Compara o ranking de XP com a foto do dia anterior e avisa quem passou quem. */
export async function avisosDoRankingXp() {
  if (!kvDisponivel) return 0;
  const [flat, snapFlat] = (await kvPipeline([['ZREVRANGE', K_RANK_XP, 0, 19999, 'WITHSCORES'], ['HGETALL', K_SNAP_XP]])) as [string[], string[]];
  const depois = new Map<string, number>();
  for (let i = 0; i < (flat ?? []).length; i += 2) depois.set(flat[i], Number(flat[i + 1]));
  const antes = new Map<string, number>();
  for (let i = 0; i < (snapFlat ?? []).length; i += 2) antes.set(snapFlat[i], Number(snapFlat[i + 1]));

  let gerados = 0;
  if (antes.size) {
    const mud = ultrapassagens(antes, depois);
    const ids = juntarIds(mud);
    const nomes = new Map<string, string>();
    if (ids.length) {
      const metas = (await kvPipeline([['HMGET', K_PERFIS, ...ids]]))[0] as (string | null)[];
      ids.forEach((id, i) => {
        try { const m = JSON.parse(metas[i] ?? '{}') as { n?: string; ap?: boolean }; nomes.set(id, m.ap ? (m.n ?? 'Torcedor') : nomeCurto(m.n ?? 'Torcedor')); }
        catch { /* fica "Um torcedor" */ }
      });
    }
    gerados = await salvarAvisos(avisosDeUltrapassagem(mud, nomes, {
      chave: `xp:${diaSP()}`, escopo: 'no ranking da pré-temporada', link: '/tigre-fc/ranking',
    }));
  }
  // Nova foto do ranking (substitui a anterior)
  const cmds: (string | number)[][] = [['DEL', K_SNAP_XP]];
  const pares = [...depois.entries()];
  for (let i = 0; i < pares.length; i += 500) cmds.push(['HSET', K_SNAP_XP, ...pares.slice(i, i + 500).flat()]);
  await kvPipeline(cmds);
  await sql(`DELETE FROM tfc_avisos WHERE criado_em < now() - interval '45 days'`).catch(() => undefined);
  return gerados;
}
