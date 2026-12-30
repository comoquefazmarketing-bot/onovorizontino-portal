// Pesos do Termômetro que aprendem com a audiência (Fase 3 da rede). Toda segunda, compara as visitas das matérias
// que saíram do Radar por categoria e o que o Felipe aprovou ou recusou, e PROPÕE um ajuste. Nada muda sozinho:
// o ajuste só entra quando o Felipe aprova no painel. Travas (base, boato, furo, sem segunda fonte) nunca mudam.
// O número vem do banco (páginas vistas medidas pelo próprio portal); a IA não participa.
import { sql, sqlTransacao, garantirSchema } from '@/lib/db';
import { memoriaLigada } from '@/lib/rede/memoria-fatos';

export type Pesos = { fonte: { oficial: number; seria: number; secundaria: number }; natureza: Record<string, number> };
/** Os pesos de 23/12/2026, que valem até o primeiro ajuste aprovado. */
export const PESOS_PADRAO: Pesos = {
  fonte: { oficial: 45, seria: 30, secundaria: 12 },
  natureza: { oficial: 25, jogo: 18, mercado: 15, bastidores: 12, outro: 5, base: 5, boato: 0 },
};
/** Categorias que o aprendizado pode mexer. Base e boato ficam fixos. */
const AJUSTAVEIS = ['oficial', 'jogo', 'mercado', 'bastidores', 'outro'] as const;
const MIN_MATERIAS = 3, PASSO_MAX = 5, TETO = 30;

let pronto: Promise<void> | null = null;
function garantir(): Promise<void> {
  return (pronto ??= garantirSchema().then(() => sqlTransacao([
    { query: `CREATE TABLE IF NOT EXISTS rede_pesos (id bigserial PRIMARY KEY, semana text UNIQUE NOT NULL, pesos jsonb NOT NULL, base jsonb NOT NULL,
        status text NOT NULL DEFAULT 'proposta' CHECK (status IN ('proposta','aprovada','recusada')), criado_em timestamptz NOT NULL DEFAULT now(), decidido_em timestamptz)` },
  ])).then(() => undefined).catch((e) => { pronto = null; throw e; }));
}

// Pesos ativos guardados por 10 min em cada servidor (o Radar mede a cada ~10 min)
let ativos: { em: number; pesos: Pesos } | null = null;
export async function pesosAtivos(): Promise<Pesos> {
  if (!memoriaLigada()) return PESOS_PADRAO;
  if (ativos && Date.now() - ativos.em < 600_000) return ativos.pesos;
  try {
    await garantir();
    const [l] = await sql(`SELECT pesos::text AS p FROM rede_pesos WHERE status = 'aprovada' ORDER BY decidido_em DESC LIMIT 1`);
    ativos = { em: Date.now(), pesos: l?.p ? sanear(JSON.parse(l.p)) : PESOS_PADRAO };
  } catch { ativos = { em: Date.now(), pesos: PESOS_PADRAO }; }
  return ativos.pesos;
}
/** Nunca confia no que está gravado: fora da faixa volta ao padrão; base e boato sempre padrão. */
function sanear(p: Partial<Pesos>): Pesos {
  const nat = { ...PESOS_PADRAO.natureza };
  for (const c of AJUSTAVEIS) { const v = Number(p.natureza?.[c]); if (Number.isFinite(v) && v >= 0 && v <= TETO) nat[c] = Math.round(v); }
  return { fonte: PESOS_PADRAO.fonte, natureza: nat };
}

export type Evidencia = { categoria: string; materias: number; mediaVisitas: number; aprovadas: number; recusadas: number; passo: number; motivo: string };

/** Conta pura (dá para testar): visitas médias por categoria contra a média geral e a taxa de aprovação do Felipe. */
export function calcularAjuste(atual: Pesos, porCategoria: { categoria: string; visitas: number[]; aprovadas: number; recusadas: number }[]): { pesos: Pesos; evidencias: Evidencia[] } {
  const todas = porCategoria.flatMap((c) => c.visitas);
  const geral = todas.length ? todas.reduce((s, v) => s + v, 0) / todas.length : 0;
  const nat = { ...atual.natureza };
  const evidencias: Evidencia[] = [];
  for (const c of porCategoria) {
    if (!(AJUSTAVEIS as readonly string[]).includes(c.categoria)) continue;
    const n = c.visitas.length, media = n ? c.visitas.reduce((s, v) => s + v, 0) / n : 0;
    let passo = 0; const motivos: string[] = [];
    if (n >= MIN_MATERIAS && geral > 0) {
      const p = Math.round((media / geral - 1) * 6);
      if (p) { passo += p; motivos.push(`visitas ${Math.round((media / geral) * 100)}% da média`); }
    } else motivos.push(`só ${n} matéria(s): pouco para ajustar pela audiência`);
    const decididas = c.aprovadas + c.recusadas;
    if (decididas >= MIN_MATERIAS) {
      const taxa = c.aprovadas / decididas;
      if (taxa >= 0.7) { passo += 2; motivos.push(`Felipe aprovou ${c.aprovadas} de ${decididas}`); }
      else if (taxa <= 0.3) { passo -= 2; motivos.push(`Felipe recusou ${c.recusadas} de ${decididas}`); }
    }
    passo = Math.max(-PASSO_MAX, Math.min(PASSO_MAX, passo));
    nat[c.categoria] = Math.max(0, Math.min(TETO, (nat[c.categoria] ?? 0) + passo));
    evidencias.push({ categoria: c.categoria, materias: n, mediaVisitas: Math.round(media), aprovadas: c.aprovadas, recusadas: c.recusadas, passo, motivo: motivos.join('; ') || 'sem sinal' });
  }
  return { pesos: { fonte: atual.fonte, natureza: nat }, evidencias };
}

const semanaSP = () => {
  const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const seg = new Date(d); seg.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return seg.toISOString().slice(0, 10);
};

/** Monta a proposta da semana (uma por semana). Devolve null se já existe ou se a memória está desligada. */
export async function proporAjuste(): Promise<{ id: string; evidencias: Evidencia[]; mudou: boolean } | null> {
  if (!memoriaLigada()) return null;
  await garantir();
  const semana = semanaSP();
  const [ja] = await sql(`SELECT id FROM rede_pesos WHERE semana = $1`, [semana]);
  if (ja) return null;
  // Matérias que saíram do Radar nos últimos 28 dias e as visitas de cada uma nos 7 dias seguintes
  const linhas = await sql(`SELECT r.categoria, r.faixa, r.status, r.publicado_slug,
      (SELECT COALESCE(sum(v.pageviews), 0) FROM tfc_visitas_paginas v WHERE v.caminho = '/noticias/' || r.publicado_slug
        AND v.dia BETWEEN (r.encontrado_em AT TIME ZONE 'America/Sao_Paulo')::date AND (r.encontrado_em AT TIME ZONE 'America/Sao_Paulo')::date + 7) AS visitas
    FROM tfc_radar r WHERE r.relevante AND r.categoria NOT IN ('base','boato') AND r.encontrado_em > now() - interval '28 days'
      AND (r.publicado_slug IS NOT NULL OR (r.faixa = 'amarelo' AND r.status = 'descartado'))`);
  const mapa = new Map<string, { categoria: string; visitas: number[]; aprovadas: number; recusadas: number }>();
  for (const l of linhas) {
    const c = l.categoria ?? 'outro', g = mapa.get(c) ?? { categoria: c, visitas: [], aprovadas: 0, recusadas: 0 };
    if (l.publicado_slug) { g.visitas.push(Number(l.visitas ?? 0)); if (l.faixa === 'amarelo') g.aprovadas++; }
    else g.recusadas++;
    mapa.set(c, g);
  }
  const atual = await pesosAtivos();
  const { pesos, evidencias } = calcularAjuste(atual, [...mapa.values()]);
  const mudou = AJUSTAVEIS.some((c) => pesos.natureza[c] !== atual.natureza[c]);
  const [r] = await sql(`INSERT INTO rede_pesos (semana, pesos, base, status) VALUES ($1, $2::jsonb, $3::jsonb, $4) ON CONFLICT (semana) DO NOTHING RETURNING id`,
    [semana, JSON.stringify(pesos), JSON.stringify({ antes: atual, evidencias }), mudou ? 'proposta' : 'recusada']);
  return r ? { id: r.id!, evidencias, mudou } : null;
}

export type PainelPesos = { ativos: Pesos; padrao: boolean; proposta: { id: string; semana: string; pesos: Pesos; evidencias: Evidencia[] } | null; ligado: boolean };
export async function painelPesos(): Promise<PainelPesos> {
  const ativosAgora = await pesosAtivos();
  if (!memoriaLigada()) return { ativos: ativosAgora, padrao: true, proposta: null, ligado: false };
  await garantir();
  const [p] = await sql(`SELECT id, semana, pesos::text AS pesos, base::text AS base FROM rede_pesos WHERE status = 'proposta' ORDER BY criado_em DESC LIMIT 1`);
  return {
    ativos: ativosAgora, padrao: JSON.stringify(ativosAgora) === JSON.stringify(PESOS_PADRAO), ligado: true,
    proposta: p ? { id: p.id!, semana: p.semana!, pesos: sanear(JSON.parse(p.pesos!)), evidencias: (JSON.parse(p.base!).evidencias ?? []) as Evidencia[] } : null,
  };
}

/** Decisão do Felipe. A condição no banco impede decidir duas vezes. */
export async function decidirPesos(id: string, aprovar: boolean): Promise<boolean> {
  if (!memoriaLigada()) return false;
  await garantir();
  const [r] = await sql(`UPDATE rede_pesos SET status = $2, decidido_em = now() WHERE id = $1::bigint AND status = 'proposta' RETURNING id`, [id, aprovar ? 'aprovada' : 'recusada']);
  if (r) ativos = null;
  return Boolean(r);
}
