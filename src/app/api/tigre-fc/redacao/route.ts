// Vigia da Redação: elenco x site do clube, revisão das matérias automáticas e boletins das 6h40, 14h20 e 21h10.
// GET público e seguro como /api/tigre-fc/auto: idempotente, com travas no Redis, e só trabalha em produção.
// Chamado pelo agendador do GitHub a cada 10 min. Nunca publica nem altera matéria ou elenco.
// ?simular=1: ensaio sem gravar e sem avisar (na prévia, aberto, pois a Vercel já exige login; em produção, só admin).
import { NextRequest, NextResponse } from 'next/server';
import { rodarVigiaRedacao, simularVigia } from '@/lib/tigre-fc/vigia-redacao';
import { avisarResponsavel } from '@/lib/tigre-fc/duda';
import { registrar, naFaixa } from '@/lib/tigre-fc/automacao';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { dbDisponivel } from '@/lib/db';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  if (!dbDisponivel) return NextResponse.json({ ok: false, motivo: 'sem-banco' });
  if (req.nextUrl.searchParams.get('simular') === '1') {
    const previa = process.env.VERCEL_ENV === 'preview';
    const s = lerSessao(req);
    if (!previa && (!s || !ehAdmin(s.email))) return NextResponse.json({ ok: false }, { status: 403 });
    try {
      return NextResponse.json({ ok: true, ...(await simularVigia({ boletim: req.nextUrl.searchParams.get('boletim') === '1', horas: Number(req.nextUrl.searchParams.get('horas')) || undefined })) },
        { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }, { status: 500 }); }
  }
  if (!(await naFaixa('redacao'))) return NextResponse.json({ ok: true, motivo: 'faixa' });
  if (!(await dentroDoLimite(`redacao:${idCliente(req)}`, 12, 600))) return NextResponse.json({ ok: false, motivo: 'limite' }, { status: 429 });
  try { return NextResponse.json({ ok: true, ...(await rodarVigiaRedacao(avisarResponsavel)) }); }
  catch (e) {
    await registrar(`Vigia da redação: ${(e as Error).message}`).catch(() => null);
    return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 120) }, { status: 500 });
  }
}
