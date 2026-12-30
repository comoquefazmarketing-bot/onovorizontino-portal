// Fila de pautas do Igor (decisão do Felipe, 23/12): as notícias VERDES do Termômetro (fato oficial ou confirmado,
// sem trava) dos últimos 2 dias que o portal ainda não publicou. Só leitura, só manchetes públicas com o link da fonte.
// Categoria "base" fica sempre de fora (nunca expor atleta menor de idade). Quem escreve e publica é o Igor.
// Fase 3: cada pauta vem com o dossiê da Memória de Fatos (o que já se sabe dos citados, com fonte e grau) e as regras editoriais.
import { NextRequest, NextResponse } from 'next/server';
import { sql, garantirSchema } from '@/lib/db';
import { dentroDoLimite } from '@/lib/seguranca';
import { dossie, REGRAS_EDITORIAIS } from '@/lib/rede/memoria-fatos';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') ?? 'anon').split(',')[0].trim();
  if (!(await dentroDoLimite(`pautas:${ip}`, 30, 600))) return NextResponse.json({ ok: false, motivo: 'Muitas leituras seguidas.' }, { status: 429 });
  try {
    await garantirSchema();
    const l = await sql(
      `SELECT id, titulo, link, fonte, oficial, categoria, termometro, descricao, resumo,
              COALESCE(publicado_em, encontrado_em)::text AS quando
         FROM tfc_radar
        WHERE relevante AND faixa = 'verde' AND publicado_slug IS NULL AND status <> 'descartado'
          AND categoria <> 'base' AND COALESCE(publicado_em, encontrado_em) > now() - interval '48 hours'
        ORDER BY termometro DESC NULLS LAST, COALESCE(publicado_em, encontrado_em) DESC LIMIT 12`);
    const lidas = l.map((x) => ({
      id: String(x.id), titulo: String(x.titulo), fonte: String(x.fonte), link: String(x.link),
      oficial: String(x.oficial) === 't' || String(x.oficial) === 'true',
      categoria: String(x.categoria), nota: x.termometro == null ? null : Number(x.termometro),
      descricao: String(x.descricao ?? x.resumo ?? '').slice(0, 400), quando: String(x.quando),
    }));
    // Dossiê é extra: se a memória falhar, a pauta sai sem ele
    const pautas = await Promise.all(lidas.map(async (p) => ({ ...p, dossie: await dossie(p.titulo, p.descricao).then((d) => ({ citados: d.citados, fatos: d.fatos })).catch(() => null) })));
    return NextResponse.json({ ok: true, lidoEm: new Date().toISOString(), total: pautas.length, regras: REGRAS_EDITORIAIS, pautas },
      { headers: { 'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=300' } });
  } catch (e) {
    return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }, { status: 500 });
  }
}
