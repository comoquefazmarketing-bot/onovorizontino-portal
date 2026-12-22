// Ensaio da publicação automática (só na prévia): escreve a matéria de um item do Radar e passa pelas travas,
// sem gravar nada e sem avisar ninguém. Sem ?id: lista os itens de nota alta dos últimos N dias (padrão 7).
import { NextRequest, NextResponse } from 'next/server';
import { sql, garantirSchema } from '@/lib/db';
import { escreverMateria } from '@/lib/publicacao-auto';
import type { NovoRadar } from '@/lib/tigre-fc/radar';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  if (process.env.VERCEL_ENV !== 'preview') return NextResponse.json({ ok: false }, { status: 404 });
  await garantirSchema();
  const id = req.nextUrl.searchParams.get('id');
  const dias = Math.min(14, Number(req.nextUrl.searchParams.get('dias')) || 7);
  if (!id) {
    const l = await sql(`SELECT id, titulo, fonte, oficial, categoria, termometro, faixa, motivos, publicado_slug, encontrado_em FROM tfc_radar
      WHERE relevante AND termometro >= 70 AND encontrado_em > now() - ($1 || ' days')::interval ORDER BY encontrado_em DESC LIMIT 60`, [String(dias)]);
    return NextResponse.json({ ok: true, itens: l }, { headers: { 'Cache-Control': 'private, no-store' } });
  }
  const [x] = await sql(`SELECT id, titulo, fonte, link, oficial, categoria, prioridade, furo, resumo, descricao, termometro, faixa, motivos FROM tfc_radar WHERE id = $1`, [id]);
  if (!x) return NextResponse.json({ ok: false, motivo: 'item não encontrado' }, { status: 404 });
  const item: NovoRadar = {
    id: x.id!, titulo: x.titulo!, fonte: x.fonte!, link: x.link!, categoria: x.categoria as NovoRadar['categoria'], prioridade: Number(x.prioridade ?? 3),
    furo: x.furo === true || x.furo === 't', resumo: x.resumo ?? '', oficial: x.oficial === true || x.oficial === 't', descricao: x.descricao ?? '',
    nota: Number(x.termometro ?? 0), faixa: (x.faixa ?? 'cinza') as NovoRadar['faixa'], travas: [],
  };
  const t0 = Date.now();
  const r = await escreverMateria(item);
  return NextResponse.json({ ok: true, item: { titulo: item.titulo, fonte: item.fonte, faixa: item.faixa, nota: item.nota, motivos: x.motivos },
    ms: Date.now() - t0, resultado: r.ok ? { ok: true, titulo: r.titulo, resumo: r.resumo, total: r.total, conteudo: req.nextUrl.searchParams.get('completo') === '1' ? r.conteudo : r.conteudo.slice(0, 600) } : r },
    { headers: { 'Cache-Control': 'private, no-store' } });
}
