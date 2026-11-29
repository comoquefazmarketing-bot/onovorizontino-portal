// "Quem é o Tigre?" — GET: desafio do dia (sem a resposta). POST { palpite, tentativa }: compara e,
// no acerto, dá XP para quem está logado (1× por dia).
import { NextRequest, NextResponse } from 'next/server';
import { ELENCO_2027 } from '@/data/tigre-fc-2027';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { darXp } from '@/lib/tigre-fc/jogador';
import { diaSP } from '@/lib/tigre-fc/progresso';
import { numeroDoDia, jogadorDoDesafio, comparar, MAX_TENTATIVAS, proximoDesafio } from '@/lib/tigre-fc/quem-e';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const n = numeroDoDia();
  return NextResponse.json({ numero: n, dia: diaSP(), maxTentativas: MAX_TENTATIVAS, proximo: proximoDesafio(), logado: Boolean(lerSessao(req)) });
}

export async function POST(req: NextRequest) {
  let b: { palpite?: string; tentativa?: number; numero?: number };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const n = numeroDoDia();
  if (b.numero !== undefined && Number(b.numero) !== n) return NextResponse.json({ ok: false, motivo: 'novo-dia', numero: n }, { status: 409 });
  const palpite = ELENCO_2027.find((a) => a.id === b.palpite);
  const tentativa = Math.max(1, Math.min(MAX_TENTATIVAS, Math.trunc(Number(b.tentativa) || 1)));
  if (!palpite) return NextResponse.json({ ok: false, motivo: 'jogador-invalido' }, { status: 400 });

  const alvo = jogadorDoDesafio(n);
  const acertou = palpite.id === alvo.id;
  const fim = acertou || tentativa >= MAX_TENTATIVAS;
  let xp = 0;
  if (acertou) {
    const s = lerSessao(req);
    if (s) {
      try {
        xp += (await darXp(s.uid, 'tigre_do_dia', String(n))).ganho;
        if (tentativa <= 3) xp += (await darXp(s.uid, 'tigre_do_dia_rapido', String(n))).ganho;
      } catch { /* XP é bônus; o jogo segue */ }
    }
  }
  return NextResponse.json({
    ok: true, acertou, comparacao: comparar(palpite, alvo), xp,
    revelado: fim ? { id: alvo.id, nome: alvo.nome, posicao: alvo.posicao, numero: alvo.numero ?? null, detalhe: alvo.detalhe ?? null } : null,
  });
}
