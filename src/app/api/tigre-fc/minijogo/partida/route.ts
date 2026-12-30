// Fim de uma partida de minijogo (só logado): grava no ranking da semana e paga o desafio do dia. Os pontos são calculados aqui.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite } from '@/lib/seguranca';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { darXp } from '@/lib/tigre-fc/jogador';
import { diaSP } from '@/lib/tigre-fc/progresso';
import { desafioDoDia, lerLances } from '@/lib/tigre-fc/desafio';
import { gravarPartida, minhaSemana } from '@/lib/tigre-fc/mini-ranking';
import { MODOS_MINI, UUID, type ModoMini } from '@/lib/tigre-fc/minijogo';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'login' }, { status: 401 });
  let b: Record<string, unknown>;
  try { b = JSON.parse((await req.text()).slice(0, 1200)) ?? {}; } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const modo = b.modo as ModoMini, lances = lerLances(b.lances), id = String(b.id ?? '');
  if (!UUID.test(id) || !MODOS_MINI.includes(modo) || !lances) return NextResponse.json({ ok: false }, { status: 400 });
  if (!(await dentroDoLimite(`minipartida:${s.uid}`, 120, 3600))) return NextResponse.json({ ok: false, motivo: 'limite' }, { status: 429 });
  try {
    const gravada = await gravarPartida(id, s.uid, modo, lances);
    const dia = diaSP(), d = desafioDoDia(dia);
    const ganho = gravada && d.modo === modo && d.cumpriu(lances) ? (await darXp(s.uid, 'desafio_dia', dia)).ganho : 0;
    return NextResponse.json({ ok: true, ganho, eu: await minhaSemana(modo, s.uid) });
  } catch (e) {
    console.error('[minijogo/partida]', String((e as Error)?.message ?? e).slice(0, 200));
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
