// Matérias geradas automaticamente pelo portal (por enquanto: o resultado de cada jogo do Tigre, no apito final).
// Ficam no banco (Neon) e entram junto das matérias do código na página da matéria, na lista, nos sitemaps e no e-mail.
import { sql, sqlTransacao, garantirSchema } from '@/lib/db';
import { lerGuardado, esquecerGuardado, emEconomia } from '@/lib/economia';
import { kv, kvDisponivel } from '@/lib/kv';
import { materiasPublicadas, type MateriaEstatica } from '@/data/materias-estaticas';

let pronto: Promise<void> | null = null;
function garantir() {
  if (!pronto) {
    pronto = garantirSchema().then(() => sqlTransacao([
      { query: `CREATE TABLE IF NOT EXISTS tfc_materias_auto (
          slug text PRIMARY KEY, titulo text NOT NULL, categoria text NOT NULL, resumo text NOT NULL, conteudo text NOT NULL,
          imagem_capa text, palavras text NOT NULL DEFAULT '', partida_id text UNIQUE, criado_em timestamptz NOT NULL DEFAULT now())` },
      { query: `ALTER TABLE tfc_materias_auto ADD COLUMN IF NOT EXISTS fonte_nome text, ADD COLUMN IF NOT EXISTS fonte_url text, ADD COLUMN IF NOT EXISTS retirada_em timestamptz, ADD COLUMN IF NOT EXISTS segurar_ate timestamptz` },
    ]).then(() => undefined)).catch((e) => { pronto = null; throw e; });
  }
  return pronto;
}

// Tiradas do ar: ficam também no Redis, porque cada servidor guarda a lista de matérias na memória por até 30 min
const K_RETIRADAS = 'materias:retiradas';
let retiradas: { em: number; slugs: Set<string> } = { em: 0, slugs: new Set() };
async function lerRetiradas(): Promise<Set<string>> {
  if (kvDisponivel && Date.now() - retiradas.em > 20_000) {
    try { retiradas = { em: Date.now(), slugs: new Set(((await kv(['SMEMBERS', K_RETIRADAS])) as string[] | null) ?? []) }; } catch { /* fica a última lista boa */ }
  }
  return retiradas.slugs;
}
/** Tira uma matéria automática do ar. O texto continua guardado no banco. */
export async function retirarMateriaAuto(slug: string) {
  await garantir();
  await sql(`UPDATE tfc_materias_auto SET retirada_em = now() WHERE slug = $1`, [slug]);
  if (kvDisponivel) await kv(['SADD', K_RETIRADAS, slug]);
  retiradas = { em: 0, slugs: new Set([...retiradas.slugs, slug]) };
  esquecerGuardado('mat-auto:');
}
/** X e newsletter esperam o fim do prazo para tirar do ar. */
export const liberadaParaEnvio = (m: MateriaEstatica) => { const s = (m as { segurar_ate?: string | null }).segurar_ate; return !s || Date.parse(s) <= Date.now(); };

type Linha = { segurar_ate?: string | null; slug: string | null; titulo: string | null; categoria: string | null; resumo: string | null; conteudo: string | null; imagem_capa: string | null; palavras: string | null; criado_em: string | null; fonte_nome?: string | null; fonte_url?: string | null };
const paraMateria = (l: Linha): MateriaEstatica => ({
  id: `auto-${l.slug}`, slug: l.slug!, titulo: l.titulo!, categoria: l.categoria!, resumo_ia: l.resumo!, conteudo: l.conteudo!,
  autor_ia: 'Redação O Novorizontino', imagem_capa: l.imagem_capa, criado_em: new Date(l.criado_em!).toISOString(),
  palavras_chave: (l.palavras ?? '').split('|').filter(Boolean), fonte_nome: l.fonte_nome || 'ESPN', fonte_url: l.fonte_url || 'https://www.espn.com.br/futebol/', segurar_ate: l.segurar_ate ? new Date(l.segurar_ate).toISOString() : null,
} as MateriaEstatica);

export async function materiasAuto(limite = 60): Promise<MateriaEstatica[]> {
  try {
    const fora = await lerRetiradas();
    return (await lerGuardado(`mat-auto:${limite}`, async () => { await garantir(); return (await sql(`SELECT slug, titulo, categoria, resumo, conteudo, imagem_capa, palavras, criado_em, fonte_nome, fonte_url, segurar_ate FROM tfc_materias_auto WHERE retirada_em IS NULL ORDER BY criado_em DESC LIMIT ${Math.min(500, limite)}`)).map((l) => paraMateria(l as Linha)); })).filter((m) => !fora.has(m.slug));
  } catch { return []; }
}

export async function materiaAuto(slug: string): Promise<MateriaEstatica | null> {
  try {
    if ((await lerRetiradas()).has(slug)) return null;
    // Na economia, procura primeiro na lista guardada (não acorda o banco); senão, lê a matéria.
    if (emEconomia()) {
      const guardada = (await materiasAuto(200)).find((m) => m.slug === slug);
      if (guardada) return guardada;
    }
    await garantir();
    const [l] = await sql(`SELECT slug, titulo, categoria, resumo, conteudo, imagem_capa, palavras, criado_em, fonte_nome, fonte_url, segurar_ate FROM tfc_materias_auto WHERE slug = $1 AND retirada_em IS NULL`, [slug]);
    return l ? paraMateria(l as Linha) : null;
  } catch { return null; }
}

/** Grava a matéria de um jogo (uma por partida). Devolve true se for nova. */
export async function salvarMateriaAuto(m: { slug: string; titulo: string; categoria: string; resumo: string; conteudo: string; imagem: string; palavras: string[]; partidaId: string; fonteNome?: string; fonteUrl?: string; segurarMin?: number }) {
  await garantir();
  const r = await sql(`INSERT INTO tfc_materias_auto (slug, titulo, categoria, resumo, conteudo, imagem_capa, palavras, partida_id, fonte_nome, fonte_url, segurar_ate)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CASE WHEN $11::int > 0 THEN now() + make_interval(mins => $11::int) END) ON CONFLICT DO NOTHING RETURNING slug`,
    [m.slug, m.titulo, m.categoria, m.resumo, m.conteudo, m.imagem, m.palavras.join('|'), m.partidaId, m.fonteNome ?? null, m.fonteUrl ?? null, m.segurarMin ?? 0]);
  if (r.length) esquecerGuardado('mat-auto:');
  return r.length > 0;
}

/** Matérias do código + automáticas, mais novas primeiro. */
export async function todasMaterias(): Promise<MateriaEstatica[]> {
  const auto = await materiasAuto(200);
  const slugs = new Set(auto.map((m) => m.slug));
  return [...materiasPublicadas().filter((m) => !slugs.has(m.slug)), ...auto].sort((a, b) => b.criado_em.localeCompare(a.criado_em));
}
