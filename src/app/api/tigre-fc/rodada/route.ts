// Rodada da vez: partida, minha escalação (GET) e salvar escalação (PUT, travada no início do jogo).
import { NextRequest, NextResponse, after } from 'next/server';
import { rodarAutomacao } from '@/lib/tigre-fc/automacao';
import { dentroDoLimite } from '@/lib/seguranca';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import {
  partidaDaVez, buscarPartida, buscarEscalacao, ultimaEscalacao, salvarEscalacao, validarEscalacao, contarEscalacoes, resultadoDoUsuario, perfilCurto,
} from '@/lib/tigre-fc/rodada';
import { dbDisponivel } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!dbDisponivel) return NextResponse.json({ partida: null });
  after(() => rodarAutomacao('trafego').catch(() => undefined));
  const s = lerSessao(req);
  try {
    const id = req.nextUrl.searchParams.get('partida');
    const partida = id ? await buscarPartida(id) : await partidaDaVez();
    if (!partida) return NextResponse.json({ partida: null, logado: Boolean(s) });
    const [minha, participantes, resultado, eu, ultima] = await Promise.all([
      s ? buscarEscalacao(s.uid, partida.id) : null,
      contarEscalacoes(partida.id),
      s && partida.status === 'processada' ? resultadoDoUsuario(s.uid, partida.id) : null,
      s ? perfilCurto(s.uid).catch(() => null) : null,
      s && !partida.travada ? ultimaEscalacao(s.uid, partida.id).catch(() => null) : null,
    ]);
    // Escalação oficial só aparece depois da trava (não entrega a resposta antes do jogo).
    const pub = partida.travada ? partida : { ...partida, formacaoOficial: null, titularesOficiais: [] };
    return NextResponse.json({ partida: pub, logado: Boolean(s), eu, minha, ultima: minha ? null : ultima, participantes, resultado, agora: new Date().toISOString() });
  } catch {
    return NextResponse.json({ partida: null, erro: 'indisponivel' }, { status: 503 });
  }
}

export async function PUT(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'Entre com o Google para salvar a escalação.' }, { status: 401 });
  if (!(await dentroDoLimite(`rodada:${s.uid}`, 60, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas tentativas. Espere um pouco e tente de novo.' }, { status: 429 });
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const v = validarEscalacao(body as never);
  if (!v.ok) return NextResponse.json({ ok: false, motivo: (v as { motivo: string }).motivo }, { status: 400 });
  try {
    const r = await salvarEscalacao(s.uid, String(body.partidaId ?? ''), v.esc, { admin: ehAdmin(s.email) });
    return NextResponse.json(r, { status: r.ok ? 200 : 409 });
  } catch {
    return NextResponse.json({ ok: false, motivo: 'Servidor indisponível. Tente de novo.' }, { status: 503 });
  }
}
