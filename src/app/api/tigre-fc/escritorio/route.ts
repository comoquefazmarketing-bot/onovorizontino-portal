// Escritório dos agentes (só admin). GET: status ao vivo dos robôs do site + direções salvas.
// POST { acao: 'direcao', agente, texto } | { acao: 'concluir' | 'apagar', id } | { acao: 'radar-varrer' | 'duda-resumo' }.
// Lido só quando a página abre ou o chefe toca em "Atualizar" (sem polling). Nada aqui publica ou envia para fora.
import { NextRequest, NextResponse, after } from 'next/server';
import { randomBytes } from 'node:crypto';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { painelDuda, montarResumo, avisarResponsavel } from '@/lib/tigre-fc/duda';
import { resumoRadar, varrerRadar, limparRadar, listarRadar, type CategoriaRadar } from '@/lib/tigre-fc/radar';
import { publicarVerdes } from '@/lib/publicacao-auto';
import { mesmaNoticia } from '@/lib/termometro';
import { statusAutomacao, rodarAutomacao } from '@/lib/tigre-fc/automacao';
import { saudeDoSite, alertasDosRelatos } from '@/lib/tigre-fc/sentinela';
import { xConfigurado } from '@/lib/social/x';
import { painelInstagram } from '@/lib/social/instagram';
import { emailConfigurado } from '@/lib/email';
import { diaSP } from '@/lib/tigre-fc/progresso';
import { kv, kvPipeline, kvDisponivel } from '@/lib/kv';
import { dentroDoLimite } from '@/lib/seguranca';
import { AGENTES } from '@/data/escritorio';
import { sql } from '@/lib/db';
import { cuidarDoQuadro } from '@/lib/quadro';
import { garantirMetricas, META_ESTREIA } from '@/lib/metricas';
import { todasMaterias } from '@/lib/materias-auto';
import { lerItensMesa, lerRelatoriosMesa, lerRondasMesa } from '@/lib/escritorio-relatorios';
import { ultimasAnalises } from '@/lib/agents/cerebro';
import { K_DIRECOES, lerDirecoes, aplicarRetornos, triar, acionar, avisoExecucao, anunciar, type Direcao } from '@/lib/escritorio-fila';

// Telão da entrada: visitas de hoje e dos últimos 7 dias (métricas próprias do portal) e as matérias de hoje.
async function lerTelao() {
  const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const [vis, mats] = await Promise.allSettled([
    garantirMetricas().then(() => sql(`SELECT COALESCE((SELECT sum(pageviews) FROM tfc_visitas WHERE dia = $1::date), 0) AS pv,
      (SELECT count(*) FROM tfc_visitas_unicos WHERE dia = $1::date) AS unicos,
      COALESCE((SELECT sum(pageviews) FROM tfc_visitas WHERE dia > $1::date - 7), 0) AS pv7,
      (SELECT count(*) FROM tfc_visitas_unicos WHERE dia > $1::date - 7) AS unicos7`, [hoje])),
    todasMaterias(),
  ]);
  // Dia de jogo: partida do FURIA Novorizontino em andamento (começou há menos de 3 h e ainda não foi processada)
  const jogoQ = await sql(`SELECT adversario, mando, placar_nov, placar_adv, inicio::text AS inicio FROM tfc_partidas
     WHERE NOT simulacao AND inicio <= now() AND inicio > now() - interval '3 hours' AND status IN ('agendada', 'travada')
     ORDER BY inicio DESC LIMIT 1`).catch(() => []);
  const jg = jogoQ[0];
  const jogo = jg ? { adversario: String(jg.adversario), mando: String(jg.mando), nov: Number(jg.placar_nov ?? 0), adv: Number(jg.placar_adv ?? 0) } : null;
  const v = vis.status === 'fulfilled' ? vis.value[0] : null;
  const agora = new Date().toISOString();
  const materias = mats.status === 'fulfilled'
    ? mats.value.filter((m) => m.criado_em <= agora && new Date(m.criado_em).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }) === hoje).map((m) => m.titulo)
    : [];
  const n = (x: unknown) => (x === null || x === undefined ? null : Number(x));
  const dias = Math.max(0, Math.ceil((Date.parse(`${META_ESTREIA.inicio}T00:00:00-03:00`) - Date.now()) / 86_400_000));
  return { hojeVisitantes: n(v?.unicos), hojePaginas: n(v?.pv), semanaVisitantes: n(v?.unicos7), semanaPaginas: n(v?.pv7),
    metaVisitantes: META_ESTREIA.visitantes, metaPaginas: META_ESTREIA.paginas, diasParaEstreia: dias, materias, jogo };
}

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const negado = () => NextResponse.json({ ok: false }, { status: 403 });
const MIN = 60_000;

type Status = { status: 'trabalhando' | 'escala' | 'parado' | 'erro' | 'aguardando'; texto: string; numero?: string; link?: string; em?: string };

const haQuanto = (iso?: string | null) => {
  if (!iso) return null;
  const m = Math.round((Date.now() - Date.parse(iso)) / MIN);
  if (!Number.isFinite(m)) return null;
  return m < 1 ? 'agora há pouco' : m < 60 ? `há ${m} min` : m < 48 * 60 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} dias`;
};
const idadeMin = (iso?: string | null) => (iso ? (Date.now() - Date.parse(iso)) / MIN : Infinity);
/** Rotinas semanais: a ronda vale até a próxima execução. As outras rodam pelo menos uma vez por dia. */
const JANELA_RONDA_H: Record<string, number> = { beto: 8 * 24, fimdesemana: 8 * 24 };

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negado();
  const st: Record<string, Status> = {};
  const [duda, radar, auto, xDia, direcoes, telao, pautas, relatorios] = await Promise.allSettled([
    painelDuda(), resumoRadar(), statusAutomacao(),
    kvDisponivel ? kv(['GET', `x:dia:${diaSP()}`]) : Promise.resolve(null),
    lerDirecoes().then(aplicarRetornos), lerTelao(),
    // pautas abertas do Radar (base fica de fora: nunca expor atleta menor de idade)
    listarRadar('novos').then((l) => l.filter((x) => x.categoria !== 'base').slice(0, 8)
      .map((x) => ({ titulo: x.titulo, fonte: x.fonte, categoria: x.categoria, furo: x.furo, termometro: x.termometro }))),
    // relatórios e rondas na mesa do Felipe (Edge Config gravado pelo Claude; só leitura aqui)
    lerItensMesa().then(async (itens) => ({ rels: await lerRelatoriosMesa(AGENTES, itens), rondas: await lerRondasMesa(AGENTES, itens) })),
  ]);

  if (duda.status === 'fulfilled') {
    const p = duda.value as { alertas: { chave: string; nivel: string; texto: string }[]; ultimo: { t?: string } | null; boletim: { t?: string; titulo?: string } | null };
    const criticos = p.alertas.filter((a) => a.nivel === 'critico');
    const ultimo = p.ultimo?.t ?? null;
    st.duda = criticos.length
      ? { status: 'erro', texto: `${criticos.length} alerta(s) crítico(s): ${criticos[0].texto}`.slice(0, 180), numero: String(p.alertas.length) }
      : idadeMin(ultimo) > 30
        ? { status: 'parado', texto: ultimo ? `Último ciclo ${haQuanto(ultimo)}: o agendador pode estar parado` : 'Sem registro do último ciclo', numero: String(p.alertas.length) }
        : { status: 'trabalhando', texto: `Último ciclo ${haQuanto(ultimo)} · ${p.alertas.length} alerta(s) aberto(s)`, numero: String(p.alertas.length) };
    const doSite = p.alertas.filter((a) => /^(layout|erro-js|imagem|pagina|login-google)/.test(a.chave));
    st.sentinela = doSite.some((a) => a.nivel === 'critico')
      ? { status: 'erro', texto: doSite.find((a) => a.nivel === 'critico')!.texto.slice(0, 180), numero: String(doSite.length) }
      : { status: 'trabalhando', texto: doSite.length ? `${doSite.length} aviso(s) do site em aberto` : 'Site sem aviso aberto', numero: String(doSite.length) };
    const bol = p.boletim?.t ?? null;
    st.vigia = { status: idadeMin(bol) > 16 * 60 ? 'parado' : 'trabalhando', texto: bol ? `Último boletim ${haQuanto(bol)}${p.boletim?.titulo ? `: ${p.boletim.titulo}` : ''}`.slice(0, 160) : 'Ainda sem boletim registrado' };
  } else {
    st.duda = { status: 'erro', texto: 'Não consegui ler o painel da Duda agora' };
  }

  if (radar.status === 'fulfilled') {
    const r = radar.value;
    st.radar = { status: 'trabalhando', texto: `${r.novos} novidade(s) para ver · ${r.furos} possível(is) furo(s) nos últimos 7 dias`, numero: String(r.novos) };
    // Termômetro (23/12): só dá nota; as verdes viram pauta do Igor (/api/redacao/pautas)
    const fila = await sql(`SELECT count(*)::int AS n FROM tfc_radar WHERE relevante AND faixa = 'verde' AND publicado_slug IS NULL
        AND status <> 'descartado' AND categoria <> 'base' AND COALESCE(publicado_em, encontrado_em) > now() - interval '48 hours'`).catch(() => []);
    const nFila = Number(fila[0]?.n ?? 0);
    st.termometro = { status: 'trabalhando', texto: nFila ? `${nFila} notícia(s) verde(s) na fila de pautas do Igor` : 'Dando nota às notícias · nenhuma verde nova na fila do Igor', numero: String(nFila) };
  }

  if (auto.status === 'fulfilled') {
    const ult = auto.value.log[0];
    st.automacao = !ult
      ? { status: 'parado', texto: 'Sem registro recente da automação' }
      : idadeMin(ult.t) > 40
        ? { status: 'parado', texto: `Último registro ${haQuanto(ult.t)}: o agendador pode estar parado` }
        : { status: 'trabalhando', texto: `Último registro ${haQuanto(ult.t)}: ${ult.msg}`.slice(0, 180) };
  }

  st.bomdia = emailConfigurado()
    ? { status: 'trabalhando', texto: 'Envio configurado · manda das 7h às 22h para quem pediu' }
    : { status: 'parado', texto: 'Envio de e-mail não configurado na Vercel' };
  st.x = xConfigurado()
    ? { status: 'trabalhando', texto: `Ligado · ${xDia.status === 'fulfilled' && xDia.value ? Number(xDia.value) : 0} post(s) de matéria hoje` }
    : { status: 'parado', texto: 'Desligado: faltam as chaves do X na Vercel' };

  // Setor Instagram: Nati (comentários) e Zeca (convites)
  const insta = await painelInstagram().catch(() => null);
  const desligado: Status = { status: 'parado', texto: insta ? 'Desligado: falta a chave do Instagram na Vercel' : 'Não consegui ler o setor Instagram agora' };
  st.nati = !insta?.configurado ? desligado : insta.ronda?.erro ? { status: 'erro', texto: `Última ronda falhou: ${insta.ronda.erro}`.slice(0, 180) }
    : { status: insta.fila.length ? 'aguardando' : 'trabalhando', texto: `${insta.numeros?.respostas ?? 0} resposta(s) em 7 dias · ${insta.fila.length} item(ns) esperando você`, numero: String(insta.fila.length) };
  st.zeca = !insta?.configurado ? desligado : insta.ronda?.erro ? st.nati
    : { status: 'trabalhando', texto: `${insta.numeros?.directs ?? 0} convite(s) para o Tigre FC em 7 dias` };

  // Entrega real de cada agente: o último relatório gravado na mesa (rotinas e tarefas do Claude), com hora e link.
  // Sem relatório, o agente do Claude aparece na escala (esperando a vez), sem atividade inventada.
  // Amarelo (aguardando) só quando a entrega espera o ok do Felipe.
  const rels = relatorios.status === 'fulfilled' ? relatorios.value.rels : [];
  const rondas = relatorios.status === 'fulfilled' ? relatorios.value.rondas : new Map<string, { em: string; resumo: string }>();
  const ultimoDe = new Map<string, (typeof rels)[number]>();
  for (const r of rels) if (!ultimoDe.has(r.agente)) ultimoDe.set(r.agente, r);
  for (const a of AGENTES) {
    if (a.ala !== 'claude' && st[a.id]) continue; // robô do site com leitura ao vivo
    const r = ultimoDe.get(a.id);
    const ronda = rondas.get(a.id);
    // Ronda ou entrega contam como trabalhando enquanto estiverem dentro do ciclo da rotina (semanal: 8 dias; o resto: 26 h).
    // Fora do ciclo, o agente fica na escala. Entrega que espera o ok fica amarela até a próxima entrega.
    const janela = (JANELA_RONDA_H[a.id] ?? 26) * 60;
    const rondaViva = ronda && idadeMin(ronda.em) <= janela;
    if (r?.precisaVoce) {
      st[a.id] = { status: 'aguardando', texto: `Entregou ${haQuanto(r.em) ?? ''}: ${r.titulo} · espera o seu ok`.slice(0, 200), link: r.link, em: r.em };
    } else if (rondaViva && (!r || ronda!.em >= r.em)) {
      st[a.id] = { status: 'trabalhando', texto: `Rodou ${haQuanto(ronda!.em) ?? ''}${ronda!.resumo ? `: ${ronda!.resumo}` : ''}`.slice(0, 200), link: r?.link, em: ronda!.em };
    } else if (r && idadeMin(r.em) <= janela) {
      st[a.id] = { status: 'trabalhando', texto: `Entregou ${haQuanto(r.em) ?? ''}: ${r.titulo}`.slice(0, 200), link: r.link, em: r.em };
    } else if (r) {
      st[a.id] = { status: 'escala', texto: `Na escala · ${a.horario} · última entrega ${haQuanto(r.em)}: ${r.titulo}`.slice(0, 200), link: r.link, em: r.em };
    } else if (a.ala === 'claude') {
      st[a.id] = a.id === 'assessor'
        ? { status: 'trabalhando', texto: 'Coordena a equipe e leva cada entrega para a sua mesa' }
        : { status: 'escala', texto: `Na escala · ${a.horario}${ronda ? ` · última ronda ${haQuanto(ronda.em)}` : ''}`.slice(0, 200) };
    }
  }

  // Análise da madrugada (cérebro dos agentes): conta como trabalho de quem não tem rotina ao vivo nem entrega recente
  const analises = await ultimasAnalises().catch(() => new Map<string, { em: string; achado: string }>());
  for (const [id, a] of analises) {
    if (!st[id] || st[id].status === 'escala') st[id] = { ...st[id], status: 'trabalhando', texto: `Analisou os dados ${haQuanto(a.em) ?? ''}: ${a.achado}`.slice(0, 200), em: a.em };
    // Instagram desligado: o envio espera o Felipe, mas a análise do agente continua
    else if ((id === 'nati' || id === 'zeca') && st[id].status === 'parado') st[id] = { ...st[id], status: 'trabalhando', texto: `Envio no Instagram desligado até você liberar · analisou os dados ${haQuanto(a.em) ?? ''}: ${a.achado}`.slice(0, 220), em: a.em };
  }

  return NextResponse.json({
    ok: true, lidoEm: new Date().toISOString(), status: st, versao: (process.env.VERCEL_GIT_COMMIT_SHA ?? 'local').slice(0, 7),
    direcoes: direcoes.status === 'fulfilled' ? direcoes.value : [],
    redis: kvDisponivel,
    telao: telao.status === 'fulfilled' ? telao.value : null,
    pautas: pautas.status === 'fulfilled' ? pautas.value : [],
    relatorios: rels,
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negado();
  if (!(await dentroDoLimite(`escritorio:${s.uid}`, 30, 600))) return NextResponse.json({ ok: false, motivo: 'Muitas ações seguidas. Tente em alguns minutos.' }, { status: 429 });
  const c = (await req.json().catch(() => ({}))) as { acao?: string; agente?: string; texto?: string; id?: string };
  try {
    if (c.acao === 'direcao') {
      if (!kvDisponivel) return NextResponse.json({ ok: false, motivo: 'Redis não configurado: não há onde guardar a direção.' }, { status: 503 });
      if (!AGENTES.some((a) => a.id === c.agente) && c.agente !== 'equipe') return NextResponse.json({ ok: false, motivo: 'Agente desconhecido.' }, { status: 400 });
      const texto = String(c.texto ?? '').replace(/\s+/g, ' ').trim().slice(0, 500);
      if (texto.length < 3) return NextResponse.json({ ok: false, motivo: 'Escreva a direção.' }, { status: 400 });
      const total = Number(await kv(['HLEN', K_DIRECOES]).catch(() => 0));
      if (total >= 300) return NextResponse.json({ ok: false, motivo: 'Quadro cheio: conclua ou apague direções antigas.' }, { status: 400 });
      const d: Direcao = { id: randomBytes(6).toString('hex'), agente: c.agente!, texto, em: new Date().toISOString(), feita: false, estado: 'recebida' };
      await kv(['HSET', K_DIRECOES, d.id, JSON.stringify(d)]);
      // Triagem na hora: pergunta sai respondida; tarefa ganha o plano e segue para o Claude.
      const triada = await acionar(await triar(d));
      anunciar([triada]);
      if (!triada.feita && !triada.acionadaEm) after(() => cuidarDoQuadro([triada.id]).catch((e) => console.warn('[quadro]', String((e as Error).message).slice(0, 160))));
      return NextResponse.json({ ok: true, direcao: triada, texto: triada.resposta ? `${triada.por}: ${triada.resposta}${avisoExecucao(triada)}` : `Anotada no quadro.${avisoExecucao(triada)}` });
    }
    if (c.acao === 'concluir' || c.acao === 'apagar') {
      if (!/^[0-9a-f]{12}$/.test(String(c.id ?? ''))) return NextResponse.json({ ok: false }, { status: 400 });
      if (c.acao === 'apagar') { await kv(['HDEL', K_DIRECOES, c.id!]); return NextResponse.json({ ok: true }); }
      const atual = (await kv(['HGET', K_DIRECOES, c.id!])) as string | null;
      if (!atual) return NextResponse.json({ ok: false, motivo: 'Direção não encontrada.' }, { status: 404 });
      const d = JSON.parse(atual) as Direcao;
      await kvPipeline([['HSET', K_DIRECOES, d.id, JSON.stringify({ ...d, feita: !d.feita, estado: d.feita ? 'recebida' : 'feita', ...(d.feita ? {} : { por: 'Felipe', atualizadaEm: new Date().toISOString() }) })]]);
      return NextResponse.json({ ok: true });
    }
    if (c.acao === 'radar-varrer') {
      // Mesma ação do painel do Radar: só lê e lista; não chama o Termômetro nem publica.
      await limparRadar(); const r = await varrerRadar();
      return NextResponse.json({ ok: true, texto: `Radar leu ${r.lidos} notícia(s) e achou ${r.novos.length} nova(s).` });
    }
    if (c.acao === 'redacao-rodar') {
      // 1 clique do chefe: publica a verde de maior nota da fila (com as travas de texto); fila vazia, varre o Radar.
      const publicadas = (await todasMaterias().catch(() => [])).map((m) => m.titulo);
      const fila = async () => (await sql(`SELECT id, titulo, link, fonte, oficial, categoria, prioridade, furo, resumo, descricao, termometro
          FROM tfc_radar WHERE relevante AND faixa = 'verde' AND publicado_slug IS NULL AND status <> 'descartado' AND categoria <> 'base'
           AND COALESCE(publicado_em, encontrado_em) > now() - interval '48 hours' ORDER BY termometro DESC LIMIT 20`))
        .filter((x) => !publicadas.some((t) => mesmaNoticia(t, x.titulo!)));
      let itens = await fila();
      if (!itens.length) {
        const r = await varrerRadar();
        return NextResponse.json({ ok: true, texto: `Redação rodou: nenhuma pauta verde pendente. O Radar leu ${r.lidos} notícia(s) e achou ${r.novos.length} nova(s).` });
      }
      const p = await publicarVerdes(itens.map((x) => ({
        id: x.id!, titulo: x.titulo!, link: x.link!, fonte: x.fonte!, oficial: x.oficial === 't' || x.oficial === 'true',
        categoria: x.categoria as CategoriaRadar, prioridade: Number(x.prioridade), furo: x.furo === 't' || x.furo === 'true',
        resumo: x.resumo ?? '', descricao: x.descricao ?? '', nota: Number(x.termometro), faixa: 'verde' as const, travas: [],
      })), true);
      return NextResponse.json({ ok: true, texto: p.publicado ? `Publicada: ${p.titulo} (/noticias/${p.slug})` : `Não publiquei: ${(p as { motivo: string }).motivo}${(p as { item?: string }).item ? ` · ${(p as { item?: string }).item}` : ''}. ${itens.length} pauta(s) na fila.` });
    }
    if (c.acao === 'duda-resumo') {
      const r = await montarResumo();
      await avisarResponsavel(`resumo-manual:${Date.now()}`, r.curto, r.texto, '📊');
      return NextResponse.json({ ok: true, texto: 'Resumo enviado para o seu sino e celular.' });
    }
    if (c.acao === 'auto-rodar') {
      // A mesma passada do agendador (idempotente, com trava no Redis): só faz o que já estiver na hora.
      const r = (await rodarAutomacao('admin')) as { feito?: string[]; motivo?: string };
      const feito = r.feito ?? [];
      return NextResponse.json({ ok: true, texto: feito.length ? `Caio rodou: ${feito.join(', ')}.` : `Caio passou por tudo e não tinha nada na hora${r.motivo ? ` (${r.motivo})` : ''}.` });
    }
    if (c.acao === 'saude-site') {
      const [saude, relatos] = await Promise.all([saudeDoSite().catch(() => []), alertasDosRelatos().catch(() => [])]);
      const todos = [...saude, ...relatos];
      return NextResponse.json({ ok: true, texto: todos.length ? `Sofia achou ${todos.length} problema(s): ${todos.slice(0, 3).map((a) => a.texto).join(' · ')}` : 'Sofia conferiu: páginas principais e login no ar, sem relato de torcedor.' });
    }
    return NextResponse.json({ ok: false }, { status: 400 });
  } catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }, { status: 500 }); }
}
