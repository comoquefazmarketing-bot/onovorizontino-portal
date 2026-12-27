// Métricas de campanha de patrocinador (tabela sponsor_events, no Neon): impressões sem clique, tempo de tela e cliques.
// Sem dado pessoal: "carga" é um código sorteado a cada carregamento de página, só para somar o tempo na mesma impressão.
import { sql, sqlTransacao, type Linha } from '@/lib/db';

export const PATROCINADORES = ['bonani'];
export const EVENTOS = ['impression', 'click_whatsapp', 'click_menu', 'click_phone'] as const;
export const LOCAIS = ['home', 'escalar', 'arena_3d'] as const;
export type Evento = (typeof EVENTOS)[number];
export type Local = (typeof LOCAIS)[number];
/** Teto por exibição: aba esquecida aberta não infla o relatório. */
export const MAX_SEGUNDOS = 600;

let pronto: Promise<void> | null = null;
export function garantirSponsor() {
  return (pronto ??= sqlTransacao([
    { query: `CREATE TABLE IF NOT EXISTS sponsor_events (
        id serial PRIMARY KEY, sponsor text NOT NULL DEFAULT 'bonani',
        event_type text NOT NULL CHECK (event_type IN ('impression','click_whatsapp','click_menu','click_phone')),
        placement text NOT NULL CHECK (placement IN ('home','escalar','arena_3d')),
        visible_seconds integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now(), carga uuid)` },
    { query: `CREATE UNIQUE INDEX IF NOT EXISTS sponsor_events_carga ON sponsor_events (carga) WHERE carga IS NOT NULL` },
    { query: `CREATE INDEX IF NOT EXISTS sponsor_events_periodo ON sponsor_events (sponsor, created_at)` },
  ]).then(() => undefined).catch((e) => { pronto = null; throw e; }));
}

/** Impressão: a mesma carga só atualiza o tempo (o maior vale). Clique: uma linha por toque. */
export async function registrarEvento(sponsor: string, tipo: Evento, local: Local, segundos: number, carga: string | null) {
  await garantirSponsor();
  if (tipo !== 'impression') { await sql(`INSERT INTO sponsor_events (sponsor, event_type, placement) VALUES ($1, $2, $3)`, [sponsor, tipo, local]); return; }
  await sql(`INSERT INTO sponsor_events (sponsor, event_type, placement, visible_seconds, carga) VALUES ($1, 'impression', $2, $3::int, $4::uuid)
    ON CONFLICT (carga) WHERE carga IS NOT NULL DO UPDATE SET visible_seconds = GREATEST(sponsor_events.visible_seconds, EXCLUDED.visible_seconds)`,
  [sponsor, local, segundos, carga]);
}

export type Metricas = {
  sponsor: string; dias: number; desde: string | null;
  locais: Record<Local, { impressoes: number; segundos: number; cliques: number }>;
  impressoes: number; segundos: number; whatsapp: number; cardapio: number; telefone: number; cliques: number;
  horas: { impressoes: number; cliques: number }[];
};
export async function metricas(sponsor: string, dias: number): Promise<Metricas> {
  await garantirSponsor();
  // Dias de calendário em Brasília, contando hoje
  const filtro = `sponsor = $1 AND created_at >= ((now() AT TIME ZONE 'America/Sao_Paulo')::date - ($2::int - 1))::timestamp AT TIME ZONE 'America/Sao_Paulo'`;
  const [grupos, inicio] = await Promise.all([
    sql(`SELECT placement, event_type, extract(hour FROM created_at AT TIME ZONE 'America/Sao_Paulo')::int AS hora, count(*)::int AS total, sum(visible_seconds)::bigint AS seg
      FROM sponsor_events WHERE ${filtro} GROUP BY 1, 2, 3`, [sponsor, dias]),
    sql(`SELECT to_char(min(created_at) AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') AS desde FROM sponsor_events WHERE sponsor = $1`, [sponsor]),
  ]);
  const zero = () => ({ impressoes: 0, segundos: 0, cliques: 0 });
  const m: Metricas = { sponsor, dias, desde: inicio[0]?.desde ?? null, locais: { home: zero(), escalar: zero(), arena_3d: zero() },
    impressoes: 0, segundos: 0, whatsapp: 0, cardapio: 0, telefone: 0, cliques: 0, horas: Array.from({ length: 24 }, () => ({ impressoes: 0, cliques: 0 })) };
  grupos.forEach((l: Linha) => {
    const n = Number(l.total), local = m.locais[l.placement as Local], h = m.horas[Number(l.hora)];
    if (l.event_type === 'impression') { local.impressoes += n; local.segundos += Number(l.seg); m.impressoes += n; m.segundos += Number(l.seg); h.impressoes += n; return; }
    local.cliques += n; m.cliques += n; h.cliques += n;
    if (l.event_type === 'click_whatsapp') m.whatsapp += n; else if (l.event_type === 'click_menu') m.cardapio += n; else m.telefone += n;
  });
  return m;
}
