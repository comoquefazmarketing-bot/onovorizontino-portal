// Leitura contínua: devolve a próxima matéria para carregar no fim da atual (a mais recente ainda não vista).
import { NextRequest, NextResponse } from 'next/server';
import { materiasPublicadas } from '@/data/materias-estaticas';
import { htmlSeguro } from '@/lib/html-seguro';
import { desligarLinksAgendados } from '@/lib/links-agendados';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const vistos = new Set((req.nextUrl.searchParams.get('vistos') ?? '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 20));
  const m = [...materiasPublicadas()].sort((a, b) => b.criado_em.localeCompare(a.criado_em)).find((x) => !vistos.has(x.slug));
  if (!m) return NextResponse.json({ materia: null });
  return NextResponse.json({
    materia: {
      slug: m.slug, titulo: m.titulo, categoria: m.categoria, resumo: m.resumo_ia ?? '', capa: m.imagem_capa ?? null,
      credito: m.credito_capa ?? null, criado_em: m.criado_em, conteudo: desligarLinksAgendados(htmlSeguro(m.conteudo)),
      fonte_nome: m.fonte_nome ?? null, fonte_url: m.fonte_url ?? null,
    },
  }, { headers: { 'Cache-Control': 'public, s-maxage=60' } });
}
