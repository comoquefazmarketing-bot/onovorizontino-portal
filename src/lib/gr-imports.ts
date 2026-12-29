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
};
export async function metricasGr(dias: number): Promise<MetricasGr> {
  await garantirGr();
  // Dias de calendário em Brasília, contando hoje
  const filtro = `criado_em >= ((now() AT TIME ZONE 'America/Sao_Paulo')::date - ($1::int - 1))::timestamp AT TIME ZONE 'America/Sao_Paulo'`;
  const [grupos, inicio, paginas] = await Promise.all([
    sql(`SELECT local, evento, extract(hour FROM criado_em AT TIME ZONE 'America/Sao_Paulo')::int AS hora, count(*)::int AS total, sum(segundos)::bigint AS seg
      FROM gr_imports_eventos WHERE ${filtro} GROUP BY 1, 2, 3`, [dias]),
    sql(`SELECT to_char(min(criado_em) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') AS desde FROM gr_imports_eventos`),
    sql(`SELECT pagina, count(*) FILTER (WHERE evento = 'impressao')::int AS imp, count(*) FILTER (WHERE evento <> 'impressao')::int AS cli
      FROM gr_imports_eventos WHERE ${filtro} AND pagina IS NOT NULL GROUP BY 1 ORDER BY 2 DESC LIMIT 10`, [dias]),
  ]);
  const zero = (): Soma => ({ impressoes: 0, segundos: 0, cliques: 0 });
  const m: MetricasGr = { dias, desde: inicio[0]?.desde ?? null, impressoes: 0, segundos: 0, cliques: 0,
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
