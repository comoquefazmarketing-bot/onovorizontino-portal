// Ranking de pontos: ?escopo=geral|rodada|cidade &competicao= &partida= &cidade=
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { rankingPontos, partidaDaVez } from '@/lib/tigre-fc/rodada';
import { COMPETICAO_ATUAL } from '@/lib/tigre-fc/pontuacao';
import { buscarUsuario } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const s = lerSessao(req);
  const escopo = q.get('escopo') ?? 'geral';
  try {
    const competicao = q.get('competicao') ?? COMPETICAO_ATUAL;
    // A simulação com bots só aparece para o admin
    if (competicao === 'simulacao' && !(s && ehAdmin(s.email))) return NextResponse.json({ ranking: [], eu: null }, { status: 403 });
    if (escopo === 'rodada') {
      const partida = q.get('partida') ? { id: q.get('partida')! } : await partidaDaVez();
      if (!partida) return NextResponse.json({ ranking: [], eu: null });
      return NextResponse.json({ partida: partida.id, ...(await rankingPontos({ partidaId: partida.id, me: s?.uid })) });
    }
    if (escopo === 'cidade') {
      const cidade = q.get('cidade') ?? (s ? (await buscarUsuarioCidade(s.uid)) : null);
      if (!cidade) return NextResponse.json({ ranking: [], eu: null, semCidade: true });
      return NextResponse.json({ cidade, ...(await rankingPontos({ competicao, cidade, me: s?.uid })) });
    }
    return NextResponse.json({ competicao, ...(await rankingPontos({ competicao, me: s?.uid })) });
  } catch {
    return NextResponse.json({ ranking: [], eu: null, erro: 'indisponivel' }, { status: 503 });
  }
}

async function buscarUsuarioCidade(id: string) {
  const u = await buscarUsuario(id);
  return u?.cidade ?? null;
}
