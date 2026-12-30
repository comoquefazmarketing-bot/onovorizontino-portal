// Dispara a automação (horários, escalação oficial, scouts, pontos, boatos).
// GET público e seguro: idempotente, com trava no Redis e intervalos mínimos por tarefa.
// Chamado pelo agendador do GitHub (a cada 10 min), pelo cron diário da Vercel e pelo tráfego do site.
// ?status=1 (só admin) devolve o painel: chamadas da API, registro e jogadores não reconhecidos.
import { NextRequest, NextResponse } from 'next/server';
import { rodarAutomacao, statusAutomacao, mapearAtleta } from '@/lib/tigre-fc/automacao';
import { testarEspn } from '@/lib/tigre-fc/fontes';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { dbDisponivel } from '@/lib/db';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { cicloDirecoes } from '@/lib/escritorio-fila';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

export async function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.get('testar') === 'espn') {
    const s = lerSessao(req);
    if (!s || !ehAdmin(s.email)) return NextResponse.json({ ok: false }, { status: 403 });
    try {
      const r = await testarEspn();
      const jogadores = 'jogadores' in r ? (r.jogadores ?? []).map((j) => ({ ...j, elenco: mapearAtleta({ nome: j.nome, numero: j.numero }) })) : [];
      return NextResponse.json({ ...r, jogadores });
    } catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }); }
  }
  if (req.nextUrl.searchParams.get('status') === '1') {
    const s = lerSessao(req);
    if (!s || !ehAdmin(s.email)) return NextResponse.json({ ok: false }, { status: 403 });
    return NextResponse.json(await statusAutomacao());
  }
  if (!dbDisponivel) return NextResponse.json({ ok: false, motivo: 'sem-banco' });
  if (!(await dentroDoLimite(`auto:${idCliente(req)}`, 12, 600))) return NextResponse.json({ ok: false, motivo: 'limite' }, { status: 429 });
  try { const r = await rodarAutomacao('http'); console.info(`[auto] chamada · ${req.headers.get('user-agent')?.slice(0, 40) ?? '?'} · ${JSON.stringify((r as { feito?: string[] }).feito ?? [])}`);
    // Quadro de direções do Felipe: só nos agendadores (GitHub e Vercel), para não pesar na visita do torcedor
    if (/^(tigre-fc-agendador|vercel-cron)/.test(req.headers.get('user-agent') ?? '')) await cicloDirecoes().catch((e) => console.warn('[direcoes]', String((e as Error).message).slice(0, 160)));
    return NextResponse.json(r); }
  catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 120) }, { status: 500 }); }
}

// Admin: "rodar agora" no painel.
export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return NextResponse.json({ ok: false }, { status: 403 });
  try { return NextResponse.json(await rodarAutomacao('admin')); }
  catch (e) { return NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 120) }, { status: 500 }); }
}
