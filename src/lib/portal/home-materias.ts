// Lista única de matérias para a home e para os atalhos do Tigre FC:
// matérias do código + automáticas (Neon) + as publicadas no banco antigo (Supabase), sem repetir slug, mais novas primeiro.
import { cache } from 'react';
import { todasMaterias } from '@/lib/materias-auto';
import { MANCHETE_FIXA } from '@/data/manchete';

export interface MateriaHome {
  id: string;
  titulo: string;
  slug: string;
  categoria: string | null;
  imagem_capa: string | null;
  capa_mobile?: string;
  foco?: string;
  credito_capa?: string;
  resumo_ia: string | null;
  criado_em: string;
}

const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPA_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function doBanco(limite: number): Promise<MateriaHome[]> {
  if (!SUPA_URL || !SUPA_KEY) return [];
  try {
    const res = await fetch(
      `${SUPA_URL}/rest/v1/postagens?select=id,titulo,slug,categoria,imagem_capa,resumo_ia,criado_em`
        + `&status=eq.published&order=criado_em.desc.nullslast&limit=${limite}`,
      { headers: { apikey: SUPA_KEY, Authorization: `Bearer ${SUPA_KEY}` }, next: { revalidate: 60 }, signal: AbortSignal.timeout(2500) },
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/** Uma busca por requisição: a manchete e a lista da home leem a mesma resposta. */
export const materiasDaHome = cache(async (limite = 12): Promise<MateriaHome[]> => {
  const [codigo, banco] = await Promise.all([todasMaterias(), doBanco(limite)]);
  const vistos = new Set<string>();
  const lista: MateriaHome[] = [];
  for (const m of [...codigo, ...banco]) {
    if (!m?.slug || vistos.has(m.slug)) continue;
    vistos.add(m.slug);
    lista.push({
      id: String(m.id ?? m.slug), titulo: m.titulo, slug: m.slug, categoria: m.categoria ?? null,
      imagem_capa: m.imagem_capa ?? null, resumo_ia: m.resumo_ia ?? null, criado_em: m.criado_em,
      ...('capa_mobile' in m && m.capa_mobile ? { capa_mobile: m.capa_mobile } : {}),
      ...('foco' in m && m.foco ? { foco: m.foco } : {}),
      ...('credito_capa' in m && m.credito_capa ? { credito_capa: m.credito_capa } : {}),
    });
  }
  return lista
    .sort((a, b) => new Date(b.criado_em).getTime() - new Date(a.criado_em).getTime())
    .slice(0, limite);
});

/** A capa é uma arte com texto próprio (título, ficha): o título do portal não pode ir por cima dela. */
export function capaComTexto(m: Pick<MateriaHome, 'credito_capa'>): boolean {
  return /\bArte\b/i.test(m.credito_capa ?? '');
}

/** A manchete da home: a fixada (enquanto valer e já publicada) ou a matéria mais recente. */
export const mancheteDaHome = cache(async (): Promise<{ post: MateriaHome | null; selo: string | null }> => {
  const lista = await materiasDaHome(12);
  const f = MANCHETE_FIXA;
  if (f && Date.now() < Date.parse(f.ate)) {
    const fixa = lista.find((m) => m.slug === f.slug);
    if (fixa && Date.parse(fixa.criado_em) <= Date.now()) return { post: fixa, selo: f.selo };
  }
  return { post: lista[0] ?? null, selo: null };
});
