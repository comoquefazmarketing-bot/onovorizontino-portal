// Métricas da GR Imports: tabela própria (gr_imports_eventos, no Neon), separada da Bonani (sponsor_events).
// Impressão = pelo menos metade da peça visível por 1 s, uma vez por carregamento ("carga", código sorteado no navegador).
// Clique = uma linha por toque, com o tipo (orçamento, assistência, WhatsApp, catálogo, rota). Sem dado pessoal.
import { sql, sqlTransacao, type Linha } from '@/lib/db';

export const GR_EVENTOS = ['impressao', 'clique_orcamento', 'clique_assistencia', 'clique_whatsapp', 'clique_catalogo', 'clique_rota'] as const;
export const GR_LOCAIS = ['materia_card', 'materia_travessia', 'home'] as const;
export type GrEvento = (typeof GR_EVENTOS)[number];
export type GrLocal = (typeof GR_LOCAIS)[number];
export const GR_MAX_SEGUNDOS = 600;

let pronto: Promise<void> | null = null;
export function garantirGr() {
  return (pronto ??= sqlTransacao([
    { query: `CREATE TABLE IF NOT EXISTS gr_imports_eventos (
        id serial PRIMARY KEY,
        evento text NOT NULL CHECK (evento IN ('impressao','clique_orcamento','clique_assistencia','clique_whatsapp','clique_catalogo','clique_rota')),
        local text NOT NULL CHECK (local IN ('materia_card','materia_travessia')),
        pagina text, segundos integer NOT NULL DEFAULT 0, carga uuid, criado_em timestamptz NOT NULL DEFAULT now())` },
    // 29/12/2026: a scooter também entrou na home; a regra antiga só aceitava as matérias
    { query: `DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'gr_imports_eventos_local_v2' AND conrelid = 'gr_imports_eventos'::regclass) THEN
          ALTER TABLE gr_imports_eventos DROP CONSTRAINT IF EXISTS gr_imports_eventos_local_check;
          ALTER TABLE gr_imports_eventos ADD CONSTRAINT gr_imports_eventos_local_v2 CHECK (local IN ('materia_card','materia_travessia','home'));
        END IF; END $$` },
    { query: `CREATE UNIQUE INDEX IF NOT EXISTS gr_imports_eventos_carga ON gr_imports_eventos (carga) WHERE carga IS NOT NULL` },
    { query: `CREATE INDEX IF NOT EXISTS gr_imports_eventos_periodo ON gr_imports_eventos (criado_em)` },
  ]).then(() => undefined).catch((e) => { pronto = null; throw e; }));
}

/** Impressão: a mesma carga só atualiza o tempo (o maior vale). Clique: uma linha por toque. `pagina` = slug da matéria. */
export async function registrarGr(evento: GrEvento, local: GrLocal, pagina: string | null, segundos: number, carga: string | null) {
  await garantirGr();
  if (evento !== 'impressao') { await sql(`INSERT INTO gr_imports_eventos (evento, local, pagina) VALUES ($1, $2, $3)`, [evento, local, pagina]); return; }
  await sql(`INSERT INTO gr_imports_eventos (evento, local, pagina, segundos, carga) VALUES ('impressao', $1, $2, $3::int, $4::uuid)
    ON CONFLICT (carga) WHERE carga IS NOT NULL DO UPDATE SET segundos = GREATEST(gr_imports_eventos.segundos, EXCLUDED.segundos)`,
  [local, pagina, segundos, carga]);
}

type Soma = { impressoes: number; segundos: number; cliques: number };
export type MetricasGr = {
  dias: number; desde: string | null;
  impressoes: number; segundos: number; cliques: number;
  porTipo: Record<Exclude<GrEvento, 'impressao'>, number>;
  locais: Record<GrLocal, Soma>;
  horas: { impressoes: number; cliques: number }[];
  materias: { pagina: string; impressoes: number; cliques: number }[];
  /** Um item por dia do período, desde a primeira medição. */
  serie: { dia: string; impressoes: number; cliques: number }[];
  /** Mesmo número de dias logo antes. Nulo quando a medição ainda não cobria esse período inteiro. */
  anterior: Soma | null;
};
export async function metricasGr(dias: number): Promise<MetricasGr> {
  await garantirGr();
  // Dias de calendário em Brasília, contando hoje
  const filtro = `criado_em >= ((now() AT TIME ZONE 'America/Sao_Paulo')::date - ($1::int - 1))::timestamp AT TIME ZONE 'America/Sao_Paulo'`;
  const [grupos, inicio, paginas, porDia, antes] = await Promise.all([
    sql(`SELECT local, evento, extract(hour FROM criado_em AT TIME ZONE 'America/Sao_Paulo')::int AS hora, count(*)::int AS total, sum(segundos)::bigint AS seg
      FROM gr_imports_eventos WHERE ${filtro} GROUP BY 1, 2, 3`, [dias]),
    sql(`SELECT to_char(min(criado_em) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') AS desde FROM gr_imports_eventos`),
    sql(`SELECT pagina, count(*) FILTER (WHERE evento = 'impressao')::int AS imp, count(*) FILTER (WHERE evento <> 'impressao')::int AS cli
      FROM gr_imports_eventos WHERE ${filtro} AND pagina IS NOT NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 10`, [dias]),
    sql(`SELECT to_char(criado_em AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') AS dia, count(*) FILTER (WHERE evento = 'impressao')::int AS imp, count(*) FILTER (WHERE evento <> 'impressao')::int AS cli
      FROM gr_imports_eventos WHERE ${filtro} GROUP BY 1`, [dias]),
    sql(`SELECT count(*) FILTER (WHERE evento = 'impressao')::int AS imp, count(*) FILTER (WHERE evento <> 'impressao')::int AS cli, COALESCE(sum(segundos), 0)::bigint AS seg
      FROM gr_imports_eventos WHERE criado_em >= ((now() AT TIME ZONE 'America/Sao_Paulo')::date - (2 * $1::int - 1))::timestamp AT TIME ZONE 'America/Sao_Paulo'
        AND criado_em < ((now() AT TIME ZONE 'America/Sao_Paulo')::date - ($1::int - 1))::timestamp AT TIME ZONE 'America/Sao_Paulo'`, [dias]),
  ]);
  const zero = (): Soma => ({ impressoes: 0, segundos: 0, cliques: 0 });
  const desde = inicio[0]?.desde ?? null, dia = (atras: number) => new Date(Date.now() - atras * 864e5).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
  const dosDias = new Map(porDia.map((l: Linha) => [l.dia, l]));
  const serie = Array.from({ length: dias }, (_, i) => dia(dias - 1 - i)).filter((d) => desde && d >= desde)
    .map((d) => ({ dia: d, impressoes: Number(dosDias.get(d)?.imp ?? 0), cliques: Number(dosDias.get(d)?.cli ?? 0) }));
  const anterior = desde && desde <= dia(2 * dias - 1) ? { impressoes: Number(antes[0]?.imp ?? 0), cliques: Number(antes[0]?.cli ?? 0), segundos: Number(antes[0]?.seg ?? 0) } : null;
  const m: MetricasGr = { dias, desde, serie, anterior, impressoes: 0, segundos: 0, cliques: 0,
    porTipo: { clique_orcamento: 0, clique_assistencia: 0, clique_whatsapp: 0, clique_catalogo: 0, clique_rota: 0 },
    locais: { materia_card: zero(), materia_travessia: zero(), home: zero() },
    horas: Array.from({ length: 24 }, () => ({ impressoes: 0, cliques: 0 })),
    materias: paginas.map((l: Linha) => ({ pagina: l.pagina!, impressoes: Number(l.imp), cliques: Number(l.cli) })) };
  grupos.forEach((l: Linha) => {
    const n = Number(l.total), local = m.locais[l.local as GrLocal], h = m.horas[Number(l.hora)];
    if (!local || !h) return;
    if (l.evento === 'impressao') { local.impressoes += n; local.segundos += Number(l.seg); m.impressoes += n; m.segundos += Number(l.seg); h.impressoes += n; return; }
    local.cliques += n; m.cliques += n; h.cliques += n; m.porTipo[l.evento as keyof MetricasGr['porTipo']] += n;
  });
  return m;
}

const br = (n: number, casas = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
/** Resumo em texto para a equipe de Marketing (chat e reunião). Só números do banco. */
export function resumirGr(m: MetricasGr): string {
  const topo = m.horas.map((h, i) => ({ i, ...h })).filter((h) => h.impressoes > 0).sort((a, b) => b.impressoes - a.impressoes).slice(0, 3);
  const midia = (m.impressoes / 1000) * 20 + m.cliques; // mesma referência do painel: CPM de R$ 20 e CPC de R$ 1
  return `GR Imports, últimos ${m.dias} dias${m.desde ? ` (medição desde ${m.desde.split('-').reverse().join('/')})` : ' (ainda sem exibições)'}: ${br(m.impressoes)} impressões, ${br(m.segundos / 60)} min na tela, ${br(m.cliques)} cliques (WhatsApp ${br(m.porTipo.clique_whatsapp)}, site ${br(m.porTipo.clique_catalogo)}, orçamento no site ${br(m.porTipo.clique_orcamento)}, assistência ${br(m.porTipo.clique_assistencia)}, rota ${br(m.porTipo.clique_rota)}), CTR ${m.impressoes ? br((m.cliques / m.impressoes) * 100, 2) : '0,00'}%.
Por local: scooter nas matérias ${br(m.locais.materia_travessia.impressoes)} impressões e ${br(m.locais.materia_travessia.cliques)} cliques; scooter na home ${br(m.locais.home.impressoes)} e ${br(m.locais.home.cliques)}; card antigo das matérias, já fora do ar, ${br(m.locais.materia_card.impressoes)} e ${br(m.locais.materia_card.cliques)}.
EMV estimado: R$ ${br(midia, 2)} (custo equivalente em anúncio, não é venda). ${m.anterior ? `Período anterior igual: ${br(m.anterior.impressoes)} impressões e ${br(m.anterior.cliques)} cliques.` : 'Ainda não há período anterior completo para comparar.'}
Horários com mais impressões: ${topo.map((h) => `${h.i}h (${br(h.impressoes)} impressões, ${br(h.cliques)} cliques)`).join(', ') || 'nenhum ainda'}. Matérias que mais entregaram: ${m.materias.slice(0, 3).map((x) => `${x.pagina} (${br(x.impressoes)})`).join(', ') || 'nenhuma ainda'}.`;
}
