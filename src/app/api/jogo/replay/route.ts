// Replay do lance a lance: roda a narração e a matéria do resultado num jogo antigo do Tigre na ESPN, sem gravar nada.
// GET ?evento=ID&liga=bra.2 (sem evento: o último jogo encerrado que achar) · &formato=html mostra a matéria como ficaria.
import { NextRequest, NextResponse } from 'next/server';
import { idTimeEspn } from '@/lib/tigre-fc/fontes';
import { lerResumo } from '@/lib/central-jogo';
import { montarMateria } from '@/lib/lance-a-lance';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import type { Partida } from '@/lib/tigre-fc/rodada';

export const dynamic = 'force-dynamic';
const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
type J = Record<string, unknown>;
const get = async (c: string) => {
  const r = await fetch(`${ESPN}/${c}`, { headers: { Accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error(`ESPN ${r.status}`);
  return (await r.json()) as J;
};

export async function GET(req: NextRequest) {
  if (!(await dentroDoLimite(`replay:${idCliente(req)}`, 30, 3600))) return NextResponse.json({ ok: false }, { status: 429 });
  const q = req.nextUrl.searchParams;
  const time = await idTimeEspn();
  if (!time) return NextResponse.json({ ok: false, motivo: 'time não encontrado na ESPN' });
  let evento = q.get('evento'), liga = q.get('liga') ?? 'bra.2';
  if (!evento) {
    for (const l of [liga, 'bra.2', 'bra.camp.paulista']) {
      try {
        const s = await get(`${l}/teams/${time}/schedule?season=2026`);
        const fim = ((s.events as J[] | undefined) ?? []).filter((e) => ((e.competitions as J[])?.[0]?.status as J)?.type && (((e.competitions as J[])[0].status as J).type as J).state === 'post');
        if (fim.length) { evento = String(fim[fim.length - 1].id); liga = l; break; }
      } catch { /* próxima */ }
    }
  }
  if (!evento) return NextResponse.json({ ok: false, motivo: 'nenhum jogo encerrado encontrado' });
  const d = await get(`${liga}/summary?event=${evento}`);
  const comps = (((d.header as J)?.competitions as J[])?.[0]?.competitors as J[]) ?? [];
  const rival = comps.find((c) => Number((c.team as J)?.id) !== time);
  const nosso = comps.find((c) => Number((c.team as J)?.id) === time);
  const adversario = String((rival?.team as J)?.shortDisplayName ?? (rival?.team as J)?.displayName ?? 'Adversário');
  const casa = nosso?.homeAway === 'home';
  const v = await lerResumo(d, time, adversario, casa);
  const data = String(((d.header as J)?.competitions as J[])?.[0]?.date ?? new Date().toISOString());
  const p: Partida = { id: `replay-${evento}`, competicao: liga === 'bra.2' ? 'serie-b-2026' : 'paulistao-2026', rodada: 0, adversario, mando: casa ? 'casa' : 'fora', inicio: data,
    status: 'encerrada', placarNov: v.placarNov, placarAdv: v.placarAdv, formacaoOficial: null, titularesOficiais: [], travada: true, local: null, horarioConfirmado: true, simulacao: false };
  const m = montarMateria(p, v, liga === 'bra.2' ? 'Brasileirão Série B 2026' : 'Paulistão 2026');
  if (q.get('formato') === 'html') {
    return new NextResponse(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Replay</title>
<body style="background:#050505;color:#eee;font-family:Arial;max-width:720px;margin:auto;padding:24px;line-height:1.5"><p style="color:#F5C400">REPLAY · nada foi publicado</p><h1>${m.titulo}</h1><p><i>${m.resumo}</i></p>${m.conteudo}</body>`,
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
  return NextResponse.json({ ok: true, evento, liga, estado: v.estado, placar: `${v.placarNov} x ${v.placarAdv}`, adversario, mando: p.mando,
    lances: [...v.lances].reverse().map((l) => `${l.minuto} ${l.frase}`), materia: { titulo: m.titulo, resumo: m.resumo, slug: m.slug } });
}
