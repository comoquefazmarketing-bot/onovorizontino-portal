// XP de ações que só o navegador vê (compartilhar arte, ler matéria até o fim). Limites aplicados no servidor.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite } from '@/lib/seguranca';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { darXp } from '@/lib/tigre-fc/jogador';
import { ACOES_CLIENTE, diaSP, type Acao } from '@/lib/tigre-fc/progresso';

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
  if (acao === 'leitura') {
    if (!/^[a-z0-9-]{3,140}$/.test(body.ref ?? '')) return NextResponse.json({ ok: false }, { status: 400 });
    ref = body.ref!;
  }
  try {
    const r = await darXp(s.uid, acao, ref);
    return NextResponse.json({ ok: true, ...r });
  } catch {
    return NextResponse.json({ ok: false, motivo: 'indisponivel' }, { status: 503 });
  }
}
