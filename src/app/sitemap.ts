import { MetadataRoute } from 'next';
import { todasMaterias } from '@/lib/materias-auto';
import { ELENCO_2027, TABELA_PAULISTAO_2027 } from '@/data/tigre-fc-2027';
import { ASSUNTOS } from '@/data/assuntos';

const BASE = 'https://www.onovorizontino.com.br';
const SUPA_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPA_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const revalidate = 3600; // regenera a cada hora

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Busca postagens via REST (sem cookie/auth — compatível com edge/ISR)
  let postagensUrls: MetadataRoute.Sitemap = [];
  try {
    const res = await fetch(
      `${SUPA_URL}/rest/v1/postagens?select=slug,criado_em&status=eq.published&order=criado_em.desc&limit=500`,
      {
        headers: {
          apikey: SUPA_KEY,
          Authorization: `Bearer ${SUPA_KEY}`,
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(2500),
      },
    );
    const data: { slug: string; criado_em: string }[] = await res.json();
    postagensUrls = (data ?? []).map(p => ({
      url: `${BASE}/noticias/${p.slug}`,
      lastModified: new Date(p.criado_em),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }));
  } catch { /* retorna só as estáticas */ }

  const estaticas: MetadataRoute.Sitemap = [
    { url: BASE,                                   lastModified: new Date(), changeFrequency: 'hourly',  priority: 1.0 },
    { url: `${BASE}/noticias`,                     lastModified: new Date(), changeFrequency: 'hourly',  priority: 0.9 },
    { url: `${BASE}/tigre-fc`,                     lastModified: new Date(), changeFrequency: 'daily',   priority: 0.85 },
    { url: `${BASE}/assunto`,                      lastModified: new Date(), changeFrequency: 'daily',   priority: 0.6 },
    ...ASSUNTOS.map((a) => ({ url: `${BASE}/assunto/${a.slug}`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.6 })),
    { url: `${BASE}/autor/felipe-makarios`,        lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.5 },
    { url: `${BASE}/politica-editorial`,           lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE}/correcoes`,                    lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.3 },
    { url: `${BASE}/bom-dia`,                      lastModified: new Date(), changeFrequency: 'daily',   priority: 0.7 },
    { url: `${BASE}/apoie`,                        lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/anuncie`,                      lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE}/tigre-fc/ranking`,             lastModified: new Date(), changeFrequency: 'daily',   priority: 0.6 },
    { url: `${BASE}/tigre-fc/vem-ou-nao-vem`,      lastModified: new Date(), changeFrequency: 'daily',   priority: 0.6 },
    { url: `${BASE}/tigre-fc/quem-e`,              lastModified: new Date(), changeFrequency: 'daily',   priority: 0.5 },
    ...TABELA_PAULISTAO_2027.map((j) => ({ url: `${BASE}/jogo/paulistao-2027-r${j.rodada}-${j.adversario.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.7 })),
    { url: `${BASE}/elenco`,                       lastModified: new Date(), changeFrequency: 'weekly',  priority: 0.8 },
    ...ELENCO_2027.map((a) => ({ url: `${BASE}/elenco/${a.id}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.6 })),
    { url: `${BASE}/tabela`,                       lastModified: new Date(), changeFrequency: 'daily',   priority: 0.7 },
    { url: `${BASE}/sobre`,                        lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/politica-de-privacidade`,      lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE}/termos-de-uso`,                lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE}/creditos-e-direitos-de-imagem`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE}/mercado`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE}/expediente-portal-o-novorizontino`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
  ];

  // Matérias do portal (o banco antigo está fora do ar; elas vivem em materias-estaticas.ts).
  const materias: MetadataRoute.Sitemap = (await todasMaterias()).map((m) => ({
    url: `${BASE}/noticias/${m.slug}`,
    lastModified: new Date(m.atualizado_em ?? m.criado_em),
    changeFrequency: 'daily' as const,
    priority: 0.8,
    ...(m.imagem_capa ? { images: [`${BASE}${m.imagem_capa}`] } : {}),
  }));
  const vistos = new Set(materias.map((m: { url: string }) => m.url));

  return [...estaticas, ...materias, ...postagensUrls.filter((p: { url: string }) => !vistos.has(p.url))];
}
