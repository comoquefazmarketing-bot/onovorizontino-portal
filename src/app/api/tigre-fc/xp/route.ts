// XP de ações que só o navegador vê (compartilhar arte, ler matéria até o fim). Limites aplicados no servidor.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite } from '@/lib/seguranca';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { darXp } from '@/lib/tigre-fc/jogador';
import { sql, garantirSchema } from '@/lib/db';
import { ACOES, inicioDoDiaSP } from '@/lib/tigre-fc/progresso';
import { ACOES_CLIENTE, diaSP, type Acao } from '@/lib/tigre-fc/progresso';

const slugOk = (v: string | null | undefined) => /^[a-z0-9-]{3,140}$/.test(v ?? '');

/** Situação da leitura de uma matéria: já contou? quantas hoje? */
async function situacaoLeitura(uid: string, slug: string) {
  await garantirSchema();
  const [r] = await sql(
    `SELECT count(*) FILTER (WHERE ref = $2) AS ja, count(*) FILTER (WHERE criado_em >= $3::timestamptz) AS hoje
       FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'leitura'`, [uid, slug, inicioDoDiaSP(diaSP())]);
  return { ja: Number(r?.ja ?? 0) > 0, hoje: Number(r?.hoje ?? 0), limite: ACOES.leitura.limiteDia ?? 5, xp: ACOES.leitura.xp };
}

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('leitura');
  if (!slugOk(slug)) return NextResponse.json({ ok: false }, { status: 400 });
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: true, logado: false, xp: ACOES.leitura.xp });
  try { return NextResponse.json({ ok: true, logado: true, ...(await situacaoLeitura(s.uid, slug!)) }, { headers: { 'Cache-Control': 'private, no-store' } }); }
  catch { return NextResponse.json({ ok: false, logado: true }, { status: 503 }); }
}

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false, motivo: 'login' }, { status: 401 });
  if (!(await dentroDoLimite(`xp:${s.uid}`, 60, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitas tentativas. Espere um pouco e tente de novo.' }, { status: 429 });
  let body: { acao?: string; ref?: string };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const acao = body.acao as Acao;
  if (!ACOES_CLIENTE.includes(acao)) return NextResponse.json({ ok: false }, { status: 400 });

  let ref = diaSP();
  if (acao === 'app_instalado') ref = 'unico'; // uma vez por conta
  if (acao === 'penalti_gol' || acao === 'falta_gol' || acao === 'defesa_jorjao') { // uma vez por cobrança (1 a 5) por dia
    if (!/^[1-5]$/.test(body.ref ?? '')) return NextResponse.json({ ok: false }, { status: 400 });
    ref = `${ref}-${body.ref}`;
  }
  if (acao === 'leitura') {
    if (!slugOk(body.ref)) return NextResponse.json({ ok: false }, { status: 400 });
    ref = body.ref!;
  }
  try {
    if (acao === 'penalti_bonus') { // só com 4 gols gravados hoje
      await garantirSchema();
      const [g] = await sql(`SELECT count(*) AS n FROM tfc_xp_eventos WHERE usuario_id = $1 AND acao = 'penalti_gol' AND criado_em >= $2::timestamptz`, [s.uid, inicioDoDiaSP(diaSP())]);
      if (Number(g?.n ?? 0) < 4) return NextResponse.json({ ok: true, ganho: 0 });
    }
    const r = await darXp(s.uid, acao, ref);
    if (!r.ganho && acao === 'leitura') {
      const st = await situacaoLeitura(s.uid, ref).catch(() => null);
      return NextResponse.json({ ok: true, ...r, motivo: st?.ja ? 'ja' : 'limite' });
    }
    return NextResponse.json({ ok: true, ...r });
  } catch {
    return NextResponse.json({ ok: false, motivo: 'indisponivel' }, { status: 503 });
  }
}
