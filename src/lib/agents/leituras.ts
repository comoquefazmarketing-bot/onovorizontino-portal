// O que cada agente enxerga da própria área (só leitura). "valor" é a medida do dia de ontem; null = sem medição, nunca zero inventado.
// Nada aqui leva nome, e-mail ou texto de torcedor para a IA: só contagens. Manchete do Radar é dado público de fora.
import { sql, type Linha } from '@/lib/db';
import { todasMaterias } from '@/lib/materias-auto';
import { kv } from '@/lib/kv';
import { AGENTES } from '@/data/escritorio';
import { META_ESTREIA } from '@/lib/metricas';
import { K_DIRECOES, lerDirecoes } from '@/lib/escritorio-fila';
import { garantirIg } from '@/lib/social/instagram';
import { garantirSponsor } from '@/lib/sponsor';
import { garantirGr } from '@/lib/gr-imports';
import { garantirAprendizado, lerCaderno, resumoAgenda, resumoLivroCaixa } from '@/lib/agents/aprendizado';
import { FINANCEIRO, quemE } from '@/data/agentes-fichas';
import { lerItensMesa, lerRelatoriosMesa, lerRondasMesa } from '@/lib/escritorio-relatorios';
import { resumoMemoria } from '@/lib/rede/memoria-fatos';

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

const semana = () => um(`SELECT (SELECT sum(pageviews) FROM tfc_visitas WHERE dia > ${ONTEM} - 7 AND dia <= ${ONTEM}) AS pv, (SELECT count(DISTINCT visitante) FROM tfc_visitas_unicos WHERE dia > ${ONTEM} - 7 AND dia <= ${ONTEM}) AS un`);
/** Instagram: só contagens; o texto dos comentários não vai para a IA daqui. Ofensa fica fora da conta. */
const comentarios = () => garantirIg().then(() => um(`SELECT count(*) AS total, count(*) FILTER (WHERE resposta_status = 'enviada') AS respondidos, count(*) FILTER (WHERE resposta_status = 'aguarda') AS esperam,
  count(*) FILTER (WHERE direct_status = 'enviado') AS convites FROM ig_comentarios WHERE comentado_em > now() - interval '7 days' AND COALESCE(tipo, '') <> 'ofensa'`));
/** Redis fora do ar estoura aqui e vira "sem medição", em vez de "nenhuma direção". */
const direcoes = async () => (await kv(['HLEN', K_DIRECOES]), await lerDirecoes()).filter((d) => !d.feita);
const hora = (iso: string) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

/** Mesa do Felipe (Edge Config), lida uma vez por minuto: na madrugada, vários agentes olham a mesma. */
let guardada: { em: number; itens: Promise<Record<string, unknown>> } | null = null;
const mesa = () => { if (!guardada || Date.now() - guardada.em > 60_000) guardada = { em: Date.now(), itens: lerItensMesa() }; return guardada.itens; };
/** O resumo da manhã e os check-ins podem citar agenda e e-mails do Felipe: para a IA vão só título e hora. */
const PRIVADOS = new Set(['brief', 'checkins']);
/** Última ronda e última entrega de quem trabalha pelas rotinas do Claude. */
async function entregas(id: string): Promise<string[]> {
  if (AGENTES.find((a) => a.id === id)?.ala !== 'claude') return [];
  const itens = await mesa(), ronda = (await lerRondasMesa(AGENTES, itens)).get(id), rel = (await lerRelatoriosMesa(AGENTES, itens)).find((r) => r.agente === id);
  const so = PRIVADOS.has(id);
  return [ronda ? `Sua última ronda: ${hora(ronda.em)}${ronda.resumo && !so ? `, ${ronda.resumo}` : ''}.` : '', rel ? `Sua última entrega: ${hora(rel.em)}, ${so ? 'resumo entregue' : `"${rel.titulo}". ${rel.resumo.slice(0, 400)}`}` : ''].filter(Boolean);
}

/** Exposição e toques dos dois patrocinadores, um ao lado do outro. */
const PARCEIROS = `(SELECT 'Bonani' AS marca, created_at AS em, event_type = 'impression' AS imp, visible_seconds AS seg, placement AS local FROM sponsor_events WHERE sponsor = 'bonani'
  UNION ALL SELECT 'GR Imports', criado_em, evento = 'impressao', segundos, local FROM gr_imports_eventos) p`;
const parceiros = async (campos: string, resto = '') => { await Promise.all([garantirSponsor(), garantirGr()]); return sql(`SELECT ${campos} FROM ${PARCEIROS} ${resto}`); };
const SEMANA_P = `WHERE ${diaDe('em')} > ${ONTEM} - 7 AND ${diaDe('em')} <= ${ONTEM}`;
const MINIJOGO = `x.acao IN ('penalti_gol','penalti_bonus','falta_gol','defesa_jorjao')`;
const NOTA_JOGO: Record<string, string> = { penalti_gol: 'gol de pênalti', penalti_bonus: 'bônus do pênalti', falta_gol: 'gol de falta', defesa_jorjao: 'defesa no gol' };
const FORA_FINANCEIRO = FINANCEIRO.map((id) => `'${id}'`).join(',');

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
  // ── Conteúdo e Audiência ──
  async canal() {
    const m = await recentes(3), dia = (d: string) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }), ontem = dia(new Date(Date.now() - 864e5).toISOString());
    const temas = new Map<string, number>(); for (const x of await recentes(7)) temas.set(x.categoria, (temas.get(x.categoria) ?? 0) + 1);
    return { valor: m.filter((x) => dia(x.criado_em) === ontem).length, fatos: [`Matérias em 3 dias: ${m.slice(0, 10).map((x) => `"${x.titulo}" (${x.categoria})`).join('; ') || 'nenhuma'}.`,
      `Assuntos em 7 dias: ${[...temas].sort((a, b) => b[1] - a[1]).map(([t, q]) => `${t} (${q})`).join('; ') || 'nenhum'}.`] };
  },
  async bomdia() {
    const [r, l] = await Promise.all([
      um(`SELECT (SELECT count(*) FROM tfc_newsletter WHERE ativo) AS ativos, (SELECT count(*) FROM tfc_newsletter WHERE ativo AND criado_em > now() - interval '7 days') AS novos,
        (SELECT count(*) FROM tfc_news_campanhas WHERE dia = ${ONTEM}) AS campanhas, (SELECT count(DISTINCT e.email) FROM tfc_news_envios e JOIN tfc_newsletter n ON n.email = e.email AND n.ativo WHERE ${diaDe('e.enviado_em')} = ${ONTEM}) AS receberam`),
      sql(`SELECT c.tipo, c.assunto, to_char(c.dia, 'DD/MM') AS d, (SELECT count(*) FROM tfc_news_envios e WHERE e.campanha = c.id) AS n FROM tfc_news_campanhas c ORDER BY c.criado_em DESC LIMIT 6`)]);
    return { valor: Number(r.campanhas) ? pct(r.receberam, r.ativos) : null, fatos: [`Inscritos ativos: ${r.ativos}, ${r.novos} novos em 7 dias. Ontem: ${r.campanhas} campanha(s) e ${r.receberam} pessoa(s) alcançada(s).`,
      `Últimos envios: ${lista(l, (x) => `${x.d} ${x.tipo}: "${x.assunto ?? 'sem assunto'}" (${x.n} envios)`)}.`, 'Abertura e clique do e-mail não são medidos.'] };
  },
  async x() {
    const [v, l] = await Promise.all([um(`SELECT COALESCE(sum(entradas) FILTER (WHERE origem = 'x'), 0) AS x, count(*) AS n, sum(entradas) AS total FROM tfc_visitas_origem WHERE dia = ${ONTEM}`),
      sql(`SELECT caminho, sum(entradas) AS n FROM tfc_visitas_entradas WHERE origem = 'x' AND dia > ${ONTEM} - 7 GROUP BY caminho ORDER BY 2 DESC LIMIT 6`)]);
    return { valor: Number(v.n) ? n(v.x) : null, fatos: [Number(v.n) ? `Ontem o X trouxe ${v.x} de ${v.total} entradas no portal.` : 'Ontem não há registro de origem das visitas.', `Páginas em que o X mais trouxe gente em 7 dias: ${lista(l, (x) => `${x.caminho} (${x.n})`)}.`] };
  },
  async nati() {
    const r = await comentarios(), l = await sql(`SELECT COALESCE(tipo, 'sem tipo') AS tipo, count(*) AS n FROM ig_comentarios WHERE comentado_em > now() - interval '7 days' GROUP BY 1 ORDER BY 2 DESC`);
    return { valor: pct(r.respondidos, r.total), fatos: [`Comentários em 7 dias: ${r.total}, ${r.respondidos} respondidos e ${r.esperam} esperando o ok do Felipe.`, `Por tipo: ${lista(l, (x) => `${x.tipo} (${x.n})`)}.`] };
  },
  async zeca() {
    const r = await comentarios(), c = await um(`SELECT count(*) AS n FROM ig_convidados`);
    return { valor: pct(r.convites, r.total), fatos: [`Comentários em 7 dias: ${r.total}; ${r.convites} viraram convite. Pessoas convidadas até hoje: ${c.n}.`, 'Quantos convidados entraram no jogo ainda não é medido.'] };
  },
  async fimdesemana() {
    // Domingo mais recente já encerrado
    const DOM = `(${ONTEM} - EXTRACT(dow FROM ${ONTEM})::int)`;
    const [r, l] = await Promise.all([um(`SELECT sum(pageviews) FILTER (WHERE dia >= ${DOM} - 1) AS este, sum(pageviews) FILTER (WHERE dia BETWEEN ${DOM} - 8 AND ${DOM} - 7) AS antes FROM tfc_visitas WHERE dia BETWEEN ${DOM} - 8 AND ${DOM}`),
      sql(`SELECT caminho, sum(pageviews) AS n FROM tfc_visitas_paginas WHERE dia BETWEEN ${DOM} - 1 AND ${DOM} AND caminho LIKE '/noticias/%' GROUP BY caminho ORDER BY 2 DESC LIMIT 6`)]);
    return { valor: r.este ? pct(r.este, r.antes) : null, fatos: [`Páginas vistas no último sábado e domingo: ${r.este ?? 'sem registro'}; no fim de semana anterior: ${r.antes ?? 'sem registro'}.`, `Mais lidas no fim de semana: ${lista(l, (x) => `${x.caminho} (${x.n})`)}.`] };
  },
  async elenco() {
    const [r, o, e] = await Promise.all([semana(), sql(`SELECT origem, sum(entradas) AS n FROM tfc_visitas_origem WHERE dia > ${ONTEM} - 7 GROUP BY origem ORDER BY 2 DESC LIMIT 8`),
      sql(`SELECT caminho, sum(entradas) AS n FROM tfc_visitas_entradas WHERE dia > ${ONTEM} - 7 GROUP BY caminho ORDER BY 2 DESC LIMIT 8`)]);
    return { valor: Number(r.un) ? pct(r.un, String(META_ESTREIA.visitantes)) : null, fatos: [`Em 7 dias: ${r.un} visitantes. Meta da semana da estreia: ${META_ESTREIA.visitantes}.`, `De onde vieram: ${lista(o, (x) => `${x.origem} (${x.n})`)}.`, `Por onde entraram: ${lista(e, (x) => `${x.caminho} (${x.n})`)}.`] };
  },

  // ── Apuração e Revisão ──
  async noite() {
    const [r, l, m] = await Promise.all([um(`SELECT count(*) AS total, count(resolvido_em) AS ok FROM tfc_alertas WHERE criado_em > now() - interval '7 days' AND chave NOT LIKE 'convites:%'`),
      sql(`SELECT nivel, texto FROM tfc_alertas WHERE resolvido_em IS NULL AND chave NOT LIKE 'convites:%' ORDER BY criado_em LIMIT 6`), recentes(1)]);
    return { valor: pct(r.ok, r.total), fatos: [`Alertas em 7 dias: ${r.total}, ${r.ok} resolvidos.`, `Ainda abertos: ${lista(l, (x) => `[${x.nivel}] ${x.texto}`)}.`, `Matérias das últimas 24 h: ${m.map((x) => `"${x.titulo}"`).join('; ') || 'nenhuma'}.`] };
  },
  async manha() {
    const filtro = `relevante AND categoria <> 'base' AND status = 'novo' AND publicado_slug IS NULL AND encontrado_em > now() - interval '7 days'`;
    const [r, l] = await Promise.all([um(`SELECT count(*) AS total, count(*) FILTER (WHERE encontrado_em < now() - interval '24 hours') AS velhas FROM tfc_radar WHERE ${filtro}`),
      sql(`SELECT titulo, fonte, termometro FROM tfc_radar WHERE ${filtro} ORDER BY termometro DESC NULLS LAST LIMIT 8`)]);
    return { valor: n(r.velhas), fatos: [`Notícias relevantes sem decisão em 7 dias: ${r.total}, ${r.velhas} há mais de 24 h.`, `As de maior nota: ${lista(l, (x) => `"${x.titulo}" (${x.fonte}, nota ${x.termometro ?? 'sem nota'})`)}.`] };
  },
  async tarde() {
    const [r, l, m] = await Promise.all([um(`SELECT count(*) AS total, count(resolvido_em) AS ok FROM tfc_boatos WHERE prazo < now()`),
      sql(`SELECT jogador, clube, fonte_nome, to_char(prazo AT TIME ZONE 'America/Sao_Paulo', 'DD/MM') AS ate FROM tfc_boatos WHERE status = 'aberto' ORDER BY prazo NULLS LAST LIMIT 8`),
      sql(`SELECT titulo, fonte FROM tfc_radar WHERE relevante AND categoria = 'mercado' AND status <> 'descartado' ORDER BY encontrado_em DESC LIMIT 8`)]);
    return { valor: pct(r.ok, r.total), fatos: [`Boatos com prazo vencido: ${r.total}, ${r.ok} resolvidos.`, `Abertos: ${lista(l, (x) => `${x.jogador} (${x.clube}, fonte ${x.fonte_nome}, prazo ${x.ate ?? 'sem data'})`)}.`, `Mercado no Radar: ${lista(m, (x) => `"${x.titulo}" (${x.fonte})`)}.`] };
  },
  async guinegao() {
    const [itens, l] = await Promise.all([mesa(), sql(`SELECT titulo, fonte, oficial FROM tfc_radar WHERE titulo ILIKE '%gui neg%' AND status <> 'descartado' ORDER BY encontrado_em DESC LIMIT 8`)]);
    const r = (await lerRondasMesa(AGENTES, itens)).get('guinegao');
    return { valor: r ? Math.max(0, Math.round((Date.now() - Date.parse(r.em)) / 36e5)) : null, fatos: [r ? `Última ronda: ${hora(r.em)}.` : 'Sem registro de ronda.', `O que o Radar achou do caso: ${lista(l, (x) => `"${x.titulo}" (${x.fonte}${x.oficial === 't' || x.oficial === 'true' ? ', oficial' : ''})`)}.`] };
  },

  // ── Diretoria ──
  async assessor() {
    const [r, l, d] = await Promise.all([semana(), sql(`SELECT DISTINCT ON (agente) agente, achado, bateu FROM agente_dia WHERE achado IS NOT NULL AND agente NOT IN (${FORA_FINANCEIRO}) AND dia > now() - interval '3 days' ORDER BY agente, dia DESC`), direcoes()]);
    const dias = Math.max(0, Math.ceil((Date.parse(`${META_ESTREIA.inicio}T00:00:00-03:00`) - Date.now()) / 864e5));
    return { valor: Number(r.pv) ? pct(r.pv, String(META_ESTREIA.paginas)) : null, fatos: [`Em 7 dias: ${r.pv ?? 0} páginas vistas e ${r.un} visitantes. Meta da semana da estreia: ${META_ESTREIA.paginas} e ${META_ESTREIA.visitantes}. Faltam ${dias} dias para ela começar.`,
      `Direções abertas: ${d.length}.`, `Quem não bateu a própria meta: ${l.filter((x) => x.bateu === 'f' || x.bateu === 'false').map((x) => `${quemE(x.agente!)?.nome}: ${(x.achado ?? '').slice(0, 140)}`).join('; ') || 'ninguém, ou ainda sem análise'}.`] };
  },
  async brief() {
    const velho = (em: string) => Date.now() - Date.parse(em) > 48 * 36e5;
    const [itens, ini, dir] = await Promise.all([mesa(), sql(`SELECT CASE WHEN agente IN (${FORA_FINANCEIRO}) THEN 'assunto do Financeiro' ELSE titulo END AS titulo, criado_em < now() - interval '48 hours' AS velha FROM agente_iniciativas WHERE status = 'aberta' ORDER BY criado_em LIMIT 60`), direcoes()]);
    const rel = (await lerRelatoriosMesa(AGENTES, itens)).filter((r) => r.precisaVoce), pede = dir.filter((d) => d.estado === 'precisa_voce');
    const velhas = rel.filter((r) => velho(r.em)).length + pede.filter((d) => velho(d.atualizadaEm ?? d.em)).length + ini.filter((i) => i.velha === 't' || i.velha === 'true').length;
    return { valor: Object.keys(itens).length ? velhas : null, fatos: [`Esperam o Felipe: ${rel.length} entrega(s), ${pede.length} direção(ões) e ${ini.length} iniciativa(s); ${velhas} há mais de 48 h.`,
      `Entregas: ${rel.slice(0, 6).filter((r) => !PRIVADOS.has(r.agente)).map((r) => r.titulo).join('; ') || 'nenhuma'}.`, `Iniciativas mais antigas: ${lista(ini.slice(0, 6), (x) => x.titulo ?? '')}.`] };
  },
  async checkins() {
    const d = await direcoes(), velhas = d.filter((x) => Date.now() - Date.parse(x.em) > 24 * 36e5);
    return { valor: velhas.length, fatos: [`Direções abertas: ${d.length}, ${velhas.length} há mais de 24 h.`, `Mais antigas: ${[...velhas].reverse().slice(0, 6).map((x) => `"${x.texto.slice(0, 120)}" (${x.estado ?? 'recebida'}, desde ${hora(x.em)})`).join('; ') || 'nenhuma'}.`] };
  },

  // ── Marketing & Patrocínios ──
  async 'mkt-exposicao'() {
    const [d, l] = await Promise.all([parceiros(`marca, count(*) FILTER (WHERE imp) AS n, COALESCE(sum(seg) FILTER (WHERE imp), 0) AS seg`, `WHERE ${diaDe('em')} = ${ONTEM} GROUP BY marca ORDER BY marca`),
      parceiros(`marca, local, count(*) FILTER (WHERE imp) AS n, round(COALESCE(avg(seg) FILTER (WHERE imp), 0), 1) AS media`, `${SEMANA_P} GROUP BY marca, local ORDER BY 3 DESC LIMIT 8`)]);
    return { valor: d.reduce((s, x) => s + Number(x.n), 0), fatos: [`Ontem: ${lista(d, (x) => `${x.marca}, ${x.n} exibições e ${Math.round(Number(x.seg) / 60)} min na tela`)}.`,
      `Por lugar em 7 dias: ${lista(l, (x) => `${x.marca} em ${x.local}: ${x.n} exibições, média de ${x.media} s`)}.`] };
  },
  async 'mkt-conversao'() {
    const [d, h] = await Promise.all([parceiros(`marca, count(*) FILTER (WHERE imp) AS n, count(*) FILTER (WHERE NOT imp) AS cli`, `${SEMANA_P} GROUP BY marca ORDER BY marca`),
      parceiros(`extract(hour FROM em AT TIME ZONE 'America/Sao_Paulo')::int AS h, count(*) FILTER (WHERE imp) AS n, count(*) FILTER (WHERE NOT imp) AS cli`, `${SEMANA_P} GROUP BY 1 ORDER BY 3 DESC, 2 DESC LIMIT 5`)]);
    return { valor: d.reduce((s, x) => s + Number(x.cli), 0), fatos: [`Em 7 dias: ${lista(d, (x) => `${x.marca}, ${x.cli} cliques em ${x.n} exibições`)}.`, `Horários mais fortes: ${lista(h, (x) => `${x.h}h (${x.cli} cliques, ${x.n} exibições)`)}.`, 'Venda fechada pelo parceiro não é medida.'] };
  },
  async 'mkt-contas'() {
    const l = await parceiros(`marca, count(*) FILTER (WHERE imp AND ${diaDe('em')} > ${ONTEM} - 7 AND ${diaDe('em')} <= ${ONTEM}) AS agora,
      count(*) FILTER (WHERE imp AND ${diaDe('em')} > ${ONTEM} - 14 AND ${diaDe('em')} <= ${ONTEM} - 7) AS antes, min(${diaDe('em')}) <= ${ONTEM} - 13 AS completo`, 'GROUP BY marca ORDER BY marca');
    // Só compara quem já tem as duas semanas inteiras medidas
    const da = l.filter((x) => x.completo === 't' || x.completo === 'true');
    return { valor: da.length ? pct(String(da.filter((x) => Number(x.agora) > 0 && Number(x.agora) >= Number(x.antes)).length), String(da.length)) : null,
      fatos: [`Exibições, 7 dias e 7 dias antes: ${lista(l, (x) => `${x.marca}, ${x.agora} e ${da.includes(x) ? x.antes : 'ainda sem semana anterior completa'}`)}.`, await proximoJogo()] };
  },

  // ── Game Studio ──
  async 'gs-design'() {
    const [v, l] = await Promise.all([um(ativosOntem(`AND ${MINIJOGO}`)), sql(`SELECT x.acao, count(DISTINCT u.id) AS gente, count(*) AS vezes FROM tfc_xp_eventos x JOIN tfc_usuarios u ON u.id = x.usuario_id
      WHERE ${GENTE} AND ${MINIJOGO} AND ${diaDe('x.criado_em')} > ${ONTEM} - 7 GROUP BY x.acao ORDER BY 2 DESC`)]);
    return { valor: n(v.v), fatos: [`Pontuaram nos minijogos ontem: ${v.v} torcedor(es).`, `Em 7 dias: ${lista(l, (x) => `${NOTA_JOGO[x.acao ?? ''] ?? x.acao}, ${x.vezes} vezes por ${x.gente} torcedor(es)`)}.`, 'Quem jogou e não pontuou, ou jogou sem entrar na conta, não aparece aqui.'] };
  },
  async 'gs-arte'() {
    const [v, l] = await Promise.all([um(`SELECT sum(pageviews) AS v FROM tfc_visitas_paginas WHERE dia = ${ONTEM} AND caminho LIKE '/tigre-fc%'`),
      sql(`SELECT caminho, sum(pageviews) AS n FROM tfc_visitas_paginas WHERE dia > ${ONTEM} - 7 AND dia <= ${ONTEM} AND caminho LIKE '/tigre-fc%' GROUP BY caminho ORDER BY 2 DESC LIMIT 10`)]);
    return { valor: n(v.v), fatos: [`Páginas do Tigre FC vistas ontem: ${v.v ?? 'sem registro'}.`, `Telas mais vistas em 7 dias: ${lista(l, (x) => `${x.caminho} (${x.n})`)}.`] };
  },
  async 'gs-liveops'() {
    const dia = (d: string) => `SELECT DISTINCT u.id FROM tfc_xp_eventos x JOIN tfc_usuarios u ON u.id = x.usuario_id WHERE ${GENTE} AND ${diaDe('x.criado_em')} = ${d}`;
    const [r, l, p] = await Promise.all([um(`WITH a AS (${dia(`${ONTEM} - 1`)}), b AS (${dia(ONTEM)}) SELECT (SELECT count(*) FROM a) AS antes, (SELECT count(*) FROM b) AS ontem, (SELECT count(*) FROM a JOIN b USING (id)) AS voltaram`),
      sql(`SELECT to_char(${diaDe('x.criado_em')}, 'DD/MM') AS d, count(DISTINCT u.id) AS n FROM tfc_xp_eventos x JOIN tfc_usuarios u ON u.id = x.usuario_id WHERE ${GENTE} AND ${diaDe('x.criado_em')} > ${ONTEM} - 7 AND ${diaDe('x.criado_em')} <= ${ONTEM}
        GROUP BY ${diaDe('x.criado_em')} ORDER BY ${diaDe('x.criado_em')}`), proximoJogo()]);
    return { valor: pct(r.voltaram, r.antes), fatos: [`Jogaram anteontem: ${r.antes}; desses, ${r.voltaram} voltaram ontem. Total de ontem: ${r.ontem}.`, `Ativos por dia: ${lista(l, (x) => `${x.d}: ${x.n}`)}.`, p] };
  },

  // ── Diretoria Financeira (não sai daqui para os outros agentes) ──
  async cfo() {
    await garantirAprendizado();
    const [r, caixa, agenda] = await Promise.all([um(`SELECT COALESCE(sum(valor) FILTER (WHERE tipo = 'receita'), 0) AS receita, COALESCE(sum(valor) FILTER (WHERE tipo = 'gasto'), 0) AS gasto FROM cfo_ledger WHERE criado_em > now() - interval '30 days'`), resumoLivroCaixa(), resumoAgenda()]);
    return { valor: pct(r.receita, r.gasto), fatos: [caixa, agenda] };
  },
  async clara() {
    const [c, agenda] = await Promise.all([lerCaderno(), resumoAgenda()]);
    const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }), abertos = c.agenda.filter((a) => !a.feito);
    const semData = abertos.filter((a) => !a.data).length, vencidos = abertos.filter((a) => a.data && a.data < hoje).length;
    return { valor: semData + vencidos, fatos: [`Agenda aberta: ${abertos.length} item(ns), ${vencidos} vencido(s) e ${semData} sem data.`, agenda, `Lançamentos recentes: ${c.lancamentos.slice(0, 6).map((l) => `${l.dia} ${l.tipo}, ${l.descricao}`).join('; ') || 'nenhum'}.`] };
  },

};

/** Lê a área do agente. Banco fora do ar ou tabela ausente vira "sem medição", nunca um número. */
/** Fase 3: quem apura, checa ou escreve enxerga a Memória de Fatos comum (só contagens). */
const LEEM_MEMORIA = new Set(['radar', 'termometro', 'vigia', 'redator', 'igor', 'manha', 'tarde', 'noite', 'elenco', 'guinegao', 'duda']);
async function memoriaDaRede(id: string): Promise<string[]> {
  if (!LEEM_MEMORIA.has(id)) return [];
  const m = await resumoMemoria().catch(() => null);
  return m ? [`Memória de Fatos da rede (30 dias): ${m.total} fatos, ${m.ontem} novos ontem, ${m.confirmados} oficiais ou confirmados, ${m.especulacoes} especulações, ${m.desmentidos} desmentidos.`] : [];
}

export async function lerArea(id: string): Promise<Leitura> {
  const f = LEITURAS[id];
  if (!f) return { valor: null, fatos: ['Área ainda sem leitura.'] };
  try { const [r, e, m] = await Promise.all([f(), entregas(id).catch(() => []), memoriaDaRede(id)]); return { ...r, fatos: [...r.fatos, ...e, ...m] }; }
  catch (e) { console.warn(`[cerebro] leitura ${id}: ${String((e as Error)?.message ?? e).slice(0, 160)}`); return { valor: null, fatos: ['Não consegui ler os dados da sua área agora: não cite números.'] }; }
}
