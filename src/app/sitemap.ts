import { MetadataRoute } from 'next';
import { todasMaterias } from '@/lib/materias-auto';
import { ELENCO_2027, TABELA_PAULISTAO_2027 } from '@/data/tigre-fc-2027';
import { ASSUNTOS } from '@/data/assuntos';
import { materiasDoAtleta, mercadoDoAtleta } from '@/lib/elenco-publico';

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

  // Matérias do portal (o banco antigo está fora do ar; elas vivem em materias-estaticas.ts).
  const materias: MetadataRoute.Sitemap = (await todasMaterias()).map((m) => ({
    url: `${BASE}/noticias/${m.slug}`,
    lastModified: new Date(m.atualizado_em ?? m.criado_em),
    changeFrequency: 'daily' as const,
    priority: 0.8,
    ...(m.imagem_capa || m.fotos_originais?.length
      ? { images: [...(m.imagem_capa ? [m.imagem_capa] : []), ...(m.fotos_originais ?? []).map((f) => f.src)].map((src) => `${BASE}${src}`) }
      : {}),
  }));
  // Home e lista de notícias mudam quando sai matéria; as outras páginas não ganham data falsa de "hoje",
  // que faz o Google desconfiar do sitemap inteiro.
  const datas = [...materias, ...postagensUrls].map((u) => (u.lastModified ? new Date(u.lastModified).getTime() : 0)).filter((t) => t > 0);
  const ultima = datas.length ? new Date(Math.max(...datas)) : undefined;

  const estaticas: MetadataRoute.Sitemap = [
    { url: BASE,                                   lastModified: ultima, changeFrequency: 'hourly',  priority: 1.0 },
    { url: `${BASE}/noticias`,                     lastModified: ultima, changeFrequency: 'hourly',  priority: 0.9 },
    { url: `${BASE}/novorizontino`,                lastModified: ultima, changeFrequency: 'hourly',  priority: 0.95 },
    { url: `${BASE}/novo-horizonte`,               lastModified: new Date('2026-12-20T12:15:00-03:00'), changeFrequency: 'weekly', priority: 0.9 },
    ...['rio-preto', 'catanduva'].map((c) => ({ url: `${BASE}/novo-horizonte/saindo-de-${c}`, lastModified: new Date('2026-12-20T12:30:00-03:00'), changeFrequency: 'weekly' as const, priority: 0.8 })),
    { url: `${BASE}/tigre-fc`,                     changeFrequency: 'daily',   priority: 0.85 },
    { url: `${BASE}/assunto`,                      changeFrequency: 'daily',   priority: 0.6 },
    ...ASSUNTOS.map((a) => ({ url: `${BASE}/assunto/${a.slug}`, changeFrequency: 'daily' as const, priority: 0.6 })),
    { url: `${BASE}/autor/felipe-makarios`,        changeFrequency: 'weekly',  priority: 0.5 },
    { url: `${BASE}/politica-editorial`,           changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE}/correcoes`,                    changeFrequency: 'weekly',  priority: 0.3 },
    { url: `${BASE}/bom-dia`,                      changeFrequency: 'daily',   priority: 0.7 },
    { url: `${BASE}/desafio`,                      changeFrequency: 'weekly',  priority: 0.6 },
    { url: `${BASE}/apoie`,                        changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/anuncie`,                      changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE}/escritorio`,                   changeFrequency: 'monthly', priority: 0.4 },
    { url: `${BASE}/tigre-fc/minijogos`,           changeFrequency: 'daily',   priority: 0.5 },
    { url: `${BASE}/tigre-fc/quem-e`,              changeFrequency: 'daily',   priority: 0.5 },
    { url: `${BASE}/tigre-fc/sobre`,               changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/base`,                         changeFrequency: 'weekly',  priority: 0.6 },
    // Só os jogos da semana em diante (os mais distantes estão com noindex, ver src/app/jogo/[id]/page.tsx).
    ...TABELA_PAULISTAO_2027.filter((j) => new Date(`${j.data}T23:59:00-03:00`).getTime() - Date.now() <= 7 * 24 * 60 * 60 * 1000).map((j) => ({ url: `${BASE}/jogo/paulistao-2027-r${j.rodada}-${j.adversario.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`, changeFrequency: 'daily' as const, priority: 0.7 })),
    { url: `${BASE}/elenco`,                       changeFrequency: 'weekly',  priority: 0.8 },
    // Fichas dos jogadores entram quando a temporada começa (antes disso estão zeradas e com noindex).
    // Antes disso, só quem já tem matérias ou entrada no Placar do Mercado (mesma regra de src/app/elenco/[id]/page.tsx).
    ...(Date.now() >= new Date(`${TABELA_PAULISTAO_2027[0].data}T23:59:00-03:00`).getTime() ? ELENCO_2027
      : ELENCO_2027.filter((a) => materiasDoAtleta(a.nome).length >= 2 || Boolean(mercadoDoAtleta(a.nome, a.id)))).map((a) => ({ url: `${BASE}/elenco/${a.id}`, changeFrequency: 'weekly' as const, priority: 0.6 })),
    { url: `${BASE}/tabela`,                       changeFrequency: 'daily',   priority: 0.7 },
    { url: `${BASE}/sobre`,                        changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/politica-de-privacidade`,      changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE}/termos-de-uso`,                changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE}/creditos-e-direitos-de-imagem`, changeFrequency: 'monthly', priority: 0.3 },
    { url: `${BASE}/mercado`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE}/expediente-portal-o-novorizontino`, changeFrequency: 'monthly', priority: 0.4 },
  ];

  const vistos = new Set(materias.map((m: { url: string }) => m.url));

  return [...estaticas, ...materias, ...postagensUrls.filter((p: { url: string }) => !vistos.has(p.url))];
}
