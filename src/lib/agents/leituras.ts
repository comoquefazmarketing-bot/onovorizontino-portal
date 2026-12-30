// O que cada agente enxerga da própria área (só leitura). "valor" é a medida do dia de ontem; null = sem medição, nunca zero inventado.
// Nada aqui leva nome, e-mail ou texto de torcedor para a IA: só contagens. Manchete do Radar é dado público de fora.
import { sql, type Linha } from '@/lib/db';
import { todasMaterias } from '@/lib/materias-auto';

export type Leitura = { valor: number | null; fatos: string[] };

const ONTEM = `((now() AT TIME ZONE 'America/Sao_Paulo')::date - 1)`;
const diaDe = (c: string) => `(${c} AT TIME ZONE 'America/Sao_Paulo')::date`;
const GENTE = `NOT u.bot AND NOT u.banido`;
const um = async (q: string, p: (string | number)[] = []): Promise<Linha> => (await sql(q, p))[0] ?? {};
const n = (x: string | null | undefined) => (x === null || x === undefined ? null : Number(x));
const pct = (parte: string | null | undefined, total: string | null | undefined) => (Number(total) > 0 ? Math.round((Number(parte) / Number(total)) * 1000) / 10 : null);
const lista = (l: Linha[], f: (x: Linha) => string) => (l.length ? l.map(f).join('; ') : 'nada');

/** Matérias no ar que saíram nos últimos dias. */
async function recentes(dias: number) {
  const agora = Date.now();
  return (await todasMaterias()).filter((m) => { const t = Date.parse(m.criado_em); return t <= agora && t > agora - dias * 864e5; });
}

const PROXIMO = `(SELECT id FROM tfc_partidas WHERE NOT simulacao AND status = 'agendada' AND inicio > now() ORDER BY inicio LIMIT 1)`;
const proximoJogo = async () => {
  const j = await um(`SELECT adversario, mando, competicao, to_char(inicio AT TIME ZONE 'America/Sao_Paulo', 'DD/MM HH24:MI') AS quando FROM tfc_partidas WHERE id = ${PROXIMO}`);
  return j.adversario ? `Próximo jogo: ${j.adversario} (${j.mando}), ${j.quando}, ${j.competicao}.` : 'Nenhum jogo marcado no banco.';
};
/** Quem somou XP ontem. */
const ativosOntem = (extra = '') => `SELECT count(DISTINCT u.id) AS v FROM tfc_xp_eventos x JOIN tfc_usuarios u ON u.id = x.usuario_id WHERE ${GENTE} AND ${diaDe('x.criado_em')} = ${ONTEM} ${extra}`;
const pautas = (faixas: string) => sql(`SELECT titulo, fonte, termometro, faixa FROM tfc_radar WHERE relevante AND categoria <> 'base' AND status <> 'descartado' AND publicado_slug IS NULL
  AND faixa IN (${faixas}) AND COALESCE(publicado_em, encontrado_em) > now() - interval '4 days' ORDER BY termometro DESC NULLS LAST LIMIT 10`);

export const LEITURAS: Record<string, () => Promise<Leitura>> = {
  async duda() {
    const [a, l, s] = await Promise.all([
      um(`SELECT count(*) AS abertos, count(*) FILTER (WHERE criado_em < now() - interval '24 hours') AS velhos FROM tfc_alertas WHERE resolvido_em IS NULL`),
      sql(`SELECT nivel, texto, ocorrencias, to_char(criado_em AT TIME ZONE 'America/Sao_Paulo', 'DD/MM') AS desde FROM tfc_alertas WHERE resolvido_em IS NULL AND chave NOT LIKE 'convites:%' ORDER BY criado_em LIMIT 8`),
      um(`SELECT count(*) FILTER (WHERE status = 'pendente') AS pendentes, count(*) FILTER (WHERE criado_em > now() - interval '7 days') AS semana FROM tfc_suporte`),
    ]);
    return { valor: n(a.velhos), fatos: [`Alertas abertos: ${a.abertos}, dos quais ${a.velhos} há mais de 24 h.`, `Lista: ${lista(l, (x) => `[${x.nivel}, desde ${x.desde}, ${x.ocorrencias}x] ${x.texto}`)}.`,
      `Fale com a gente: ${s.pendentes} mensagem(ns) pendente(s) e ${s.semana} em 7 dias.`] };
  },
  async radar() {
    const [r, f, l] = await Promise.all([
      um(`SELECT count(*) FILTER (WHERE relevante AND categoria <> 'base') AS bons, count(*) AS todas, count(*) FILTER (WHERE furo AND relevante) AS furos FROM tfc_radar WHERE ${diaDe('encontrado_em')} = ${ONTEM}`),
      sql(`SELECT fonte, count(*) AS n FROM tfc_radar WHERE relevante AND encontrado_em > now() - interval '7 days' GROUP BY fonte ORDER BY 2 DESC LIMIT 6`),
      sql(`SELECT titulo, fonte, categoria FROM tfc_radar WHERE relevante AND categoria <> 'base' AND status <> 'descartado' ORDER BY encontrado_em DESC LIMIT 8`),
    ]);
    return { valor: n(r.bons), fatos: [`Ontem: ${r.todas} notícias lidas, ${r.bons} relevantes e ${r.furos} possível(is) furo(s).`, `Fontes que mais renderam em 7 dias: ${lista(f, (x) => `${x.fonte} (${x.n})`)}.`,
      `Últimas manchetes: ${lista(l, (x) => `"${x.titulo}" (${x.fonte}, ${x.categoria})`)}.`] };
  },
  async termometro() {
    const [r, l] = await Promise.all([
      um(`SELECT count(*) AS total, count(termometro) AS com_nota, count(*) FILTER (WHERE faixa = 'verde') AS verdes, count(*) FILTER (WHERE faixa = 'amarelo') AS amarelas,
        round(avg(termometro)) AS media FROM tfc_radar WHERE relevante AND categoria <> 'base' AND encontrado_em > now() - interval '48 hours'`),
      sql(`SELECT titulo, termometro, faixa FROM tfc_radar WHERE relevante AND categoria <> 'base' AND termometro IS NOT NULL ORDER BY encontrado_em DESC LIMIT 8`),
    ]);
    return { valor: pct(r.com_nota, r.total), fatos: [`Em 48 h: ${r.total} notícias relevantes, ${r.com_nota} com nota (média ${r.media ?? 'sem dado'}), ${r.verdes} verdes e ${r.amarelas} amarelas.`,
      `Últimas notas: ${lista(l, (x) => `${x.termometro} (${x.faixa ?? 'sem faixa'}) "${x.titulo}"`)}.`] };
  },
  async redator() {
    const [d, l] = await Promise.all([
      um(`SELECT count(*) FILTER (WHERE status = 'aprovada') AS sim, count(*) AS total FROM agente_iniciativas WHERE agente = 'redator' AND status IN ('aprovada', 'recusada') AND decidido_em > now() - interval '30 days'`),
      pautas(`'verde', 'amarelo'`),
    ]);
    return { valor: pct(d.sim, d.total), fatos: [`Suas propostas decididas pelo Felipe em 30 dias: ${d.total}, com ${d.sim} aprovada(s).`,
      `Notícias de 4 dias que ninguém aproveitou: ${lista(l, (x) => `"${x.titulo}" (${x.fonte}, nota ${x.termometro ?? 'sem nota'})`)}.`] };
  },
  async vigia() {
    const m = await recentes(7), certos = m.filter((x) => x.titulo.length >= 55 && x.titulo.length <= 75);
    return { valor: pct(String(certos.length), String(m.length)), fatos: [`Matérias em 7 dias: ${m.length}; ${certos.length} com título entre 55 e 75 letras.`,
      `Fora da faixa: ${m.filter((x) => !certos.includes(x)).slice(0, 8).map((x) => `"${x.titulo}" (${x.titulo.length})`).join('; ') || 'nenhum'}.`,
      `Sem resumo: ${m.filter((x) => !x.resumo_ia).length}. Sem capa: ${m.filter((x) => !x.imagem_capa).length}.`] };
  },
  async sentinela() {
    const [r, l] = await Promise.all([
      um(`SELECT count(*) AS n FROM tfc_sentinela WHERE ultimo_em > now() - interval '24 hours'`),
      sql(`SELECT tipo, pagina, detalhe, largura, contagem FROM tfc_sentinela WHERE ultimo_em > now() - interval '3 days' ORDER BY contagem DESC LIMIT 8`),
    ]);
    return { valor: n(r.n), fatos: [`Defeitos vistos nas últimas 24 h: ${r.n}.`,
      `Os que mais se repetem em 3 dias: ${lista(l, (x) => `${x.tipo} em ${x.pagina}${x.largura ? ` (tela de ${x.largura}px)` : ''}, ${x.contagem}x: ${(x.detalhe ?? '').slice(0, 110)}`)}.`] };
  },
  async narrador() {
    const [r, p] = await Promise.all([
      um(`SELECT count(*) AS total, count(m.slug) AS com FROM tfc_partidas p LEFT JOIN tfc_materias_auto m ON m.partida_id = p.id
        WHERE NOT p.simulacao AND p.status IN ('encerrada', 'processada') AND p.inicio > now() - interval '30 days'`), proximoJogo()]);
    return { valor: pct(r.com, r.total), fatos: [Number(r.total) ? `Jogos em 30 dias: ${r.total}, ${r.com} com matéria de resultado.` : 'Nenhum jogo encerrado nos últimos 30 dias.', p] };
  },
  async igor() {
    const [v, l, m] = await Promise.all([
      um(`SELECT sum(pageviews) AS v FROM tfc_visitas_paginas WHERE dia = ${ONTEM} AND caminho LIKE '/noticias/%'`),
      sql(`SELECT caminho, sum(pageviews) AS n FROM tfc_visitas_paginas WHERE dia > ${ONTEM} - 7 AND caminho LIKE '/noticias/%' GROUP BY caminho ORDER BY 2 DESC LIMIT 8`), recentes(3)]);
    const fila = await pautas(`'verde'`);
    return { valor: n(v.v), fatos: [`Leituras de notícias ontem: ${v.v ?? 'sem registro'} (portal todo).`, `Mais lidas em 7 dias: ${lista(l, (x) => `${x.caminho} (${x.n})`)}.`,
      `Saíram em 3 dias: ${m.slice(0, 8).map((x) => `"${x.titulo}"`).join('; ') || 'nada'}.`, `Verdes na sua fila: ${lista(fila, (x) => `"${x.titulo}"`)}.`] };
  },
  async claude() {
    const m = await recentes(7), com = m.filter((x) => x.imagem_capa), usos = new Map<string, number>();
    for (const x of com) usos.set(x.imagem_capa!, (usos.get(x.imagem_capa!) ?? 0) + 1);
    return { valor: pct(String(com.length), String(m.length)), fatos: [`Matérias em 7 dias: ${m.length}, ${com.length} com capa e ${[...usos.values()].filter((v) => v > 1).length} capa(s) repetida(s).`,
      `Últimas: ${m.slice(0, 6).map((x) => `"${x.titulo}"`).join('; ') || 'nenhuma'}.`] };
  },
  async automacao() {
    const [a, u, p, acoes] = await Promise.all([um(ativosOntem()),
      um(`SELECT count(*) AS total, count(*) FILTER (WHERE u.criado_em > now() - interval '7 days') AS novos, count(*) FILTER (WHERE u.ultimo_acesso > now() - interval '7 days') AS semana FROM tfc_usuarios u WHERE ${GENTE}`), proximoJogo(),
      sql(`SELECT x.acao, count(*) AS n FROM tfc_xp_eventos x JOIN tfc_usuarios u ON u.id = x.usuario_id WHERE ${GENTE} AND x.criado_em > now() - interval '7 days' GROUP BY x.acao ORDER BY 2 DESC LIMIT 10`)]);
    return { valor: n(a.v), fatos: [`Jogaram ontem: ${a.v}. Técnicos: ${u.total}, ${u.novos} novos e ${u.semana} que acessaram em 7 dias.`, `O que fizeram em 7 dias: ${lista(acoes, (x) => `${x.acao} (${x.n})`)}.`, p] };
  },
  async conferencia() {
    const [r, p] = await Promise.all([
      um(`SELECT count(*) AS total, count(*) FILTER (WHERE t = 11) AS ok FROM (SELECT p.id, (SELECT count(*) FROM tfc_scouts s WHERE s.partida_id = p.id AND s.titular) AS t
        FROM tfc_partidas p WHERE NOT p.simulacao AND p.status = 'processada' AND p.inicio > now() - interval '30 days') x`), proximoJogo()]);
    return { valor: pct(r.ok, r.total), fatos: [Number(r.total) ? `Rodadas processadas em 30 dias: ${r.total}, ${r.ok} com os 11 titulares registrados.` : 'Nenhuma rodada processada nos últimos 30 dias.', p] };
  },
  async engajamento() {
    const [v, u, d] = await Promise.all([um(ativosOntem(`AND u.criado_em < now() - interval '8 days'`)),
      um(`SELECT count(*) AS total, count(*) FILTER (WHERE u.ultimo_acesso < now() - interval '7 days') AS sumidos FROM tfc_usuarios u WHERE ${GENTE} AND u.criado_em < now() - interval '8 days'`),
      um(`SELECT count(*) AS criados, count(aceito_em) AS aceitos FROM tfc_duelos WHERE criado_em > now() - interval '7 days'`)]);
    return { valor: n(v.v), fatos: [`Veteranos que jogaram ontem: ${v.v} de ${u.total}; ${u.sumidos} não acessam há mais de 7 dias.`, `Duelos em 7 dias: ${d.criados} criados e ${d.aceitos} aceitos.`] };
  },
  async beto() {
    const [r, l] = await Promise.all([um(`SELECT count(*) AS total, count(*) FILTER (WHERE trim(COALESCE(u.cidade, '')) <> '') AS com FROM tfc_usuarios u WHERE ${GENTE}`),
      sql(`SELECT initcap(trim(u.cidade)) AS cidade, count(*) AS n FROM tfc_usuarios u WHERE ${GENTE} AND trim(COALESCE(u.cidade, '')) <> '' GROUP BY 1 ORDER BY 2 DESC LIMIT 12`)]);
    return { valor: pct(r.com, r.total), fatos: [`Técnicos: ${r.total}, ${r.com} com cidade no perfil.`, `Cidades: ${lista(l, (x) => `${(x.cidade ?? '').slice(0, 40)} (${x.n})`)}.`] };
  },
  async tati() {
    const [r, p] = await Promise.all([um(`SELECT ${PROXIMO} AS jogo, (SELECT count(*) FROM tfc_usuarios u WHERE ${GENTE}) AS total,
        (SELECT count(*) FROM tfc_escalacoes e JOIN tfc_usuarios u ON u.id = e.usuario_id WHERE ${GENTE} AND e.partida_id = ${PROXIMO}) AS com,
        (SELECT count(DISTINCT q.usuario_id) FROM tfc_push q JOIN tfc_usuarios u ON u.id = q.usuario_id WHERE ${GENTE}) AS push`), proximoJogo()]);
    return { valor: r.jogo ? pct(r.com, r.total) : null, fatos: [p, r.jogo ? `Já escalaram: ${r.com} de ${r.total} técnicos.` : 'Sem jogo aberto para escalar.', `Aceitaram notificação: ${r.push}.`] };
  },
  async dani() {
    const [v, l, p] = await Promise.all([um(`SELECT sum(pageviews) AS v FROM tfc_visitas_paginas WHERE dia = ${ONTEM} AND caminho LIKE '/noticias/%quem-escalar%'`),
      sql(`SELECT s.atleta_id, count(*) FILTER (WHERE s.titular) AS jogos, sum(s.gols) AS gols, sum(s.assist) AS assist FROM tfc_scouts s JOIN tfc_partidas p ON p.id = s.partida_id
        WHERE NOT p.simulacao AND p.inicio > now() - interval '60 days' GROUP BY s.atleta_id ORDER BY 3 DESC, 4 DESC LIMIT 8`), proximoJogo()]);
    return { valor: n(v.v), fatos: [p, v.v === null || v.v === undefined ? 'Ainda não houve leitura de matéria "Quem escalar" ontem.' : `Leituras das dicas ontem: ${v.v}.`,
      `Números recentes dos atletas: ${lista(l, (x) => `${x.atleta_id}: ${x.jogos} jogo(s), ${x.gols} gol(s), ${x.assist} assistência(s)`)}.`] };
  },
};

/** Lê a área do agente. Banco fora do ar ou tabela ausente vira "sem medição", nunca um número. */
export async function lerArea(id: string): Promise<Leitura> {
  const f = LEITURAS[id];
  if (!f) return { valor: null, fatos: ['Área ainda sem leitura.'] };
  try { return await f(); }
  catch (e) { console.warn(`[cerebro] leitura ${id}: ${String((e as Error)?.message ?? e).slice(0, 160)}`); return { valor: null, fatos: ['Não consegui ler os dados da sua área agora: não cite números.'] }; }
}
