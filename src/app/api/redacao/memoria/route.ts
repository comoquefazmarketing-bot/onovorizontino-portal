// Memória de Fatos, só leitura (Fase 3 da rede). Serve às varreduras (Manu, Tiago, Heitor), ao Igor e à Cris:
//  GET ?desde=2026-12-30T09:00:00Z → o que mudou desde então (padrão: últimas 24 h)
//  GET ?tema=Rômulo Botafogo       → dossiê do assunto (citados, fatos com fonte e grau, regras editoriais)
// Só sai o que já é público: manchetes de veículos e do clube, com o link da fonte. Categoria de base nunca entra na memória.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite } from '@/lib/seguranca';
import { dossie, mudancasDesde, memoriaLigada } from '@/lib/rede/memoria-fatos';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') ?? 'anon').split(',')[0].trim();
  if (!(await dentroDoLimite(`memoria:${ip}`, 30, 600))) return NextResponse.json({ ok: false, motivo: 'Muitas leituras seguidas.' }, { status: 429 });
  const q = req.nextUrl.searchParams;
  const cache = { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } };
  try {
    const tema = (q.get('tema') ?? '').trim().slice(0, 200);
    if (tema) return NextResponse.json({ ok: true, ligada: memoriaLigada(), tema, ...(await dossie(tema)) }, cache);
    const d = Date.parse(q.get('desde') ?? '');
    const desde = new Date(Number.isFinite(d) ? Math.max(d, Date.now() - 14 * 864e5) : Date.now() - 864e5);
    const fatos = await mudancasDesde(desde, Number(q.get('limite')) || 40);
    return NextResponse.json({ ok: true, ligada: memoriaLigada(), desde: desde.toISOString(), total: fatos.length,
      fatos: fatos.map((f) => ({ texto: f.texto, status: f.status, citados: f.entidades, fontes: f.fontes, confirmacoes: f.confirmacoes, atualizado: f.atualizado })) }, cache);
  } catch (e) {
    return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }, { status: 500 });
  }
}
