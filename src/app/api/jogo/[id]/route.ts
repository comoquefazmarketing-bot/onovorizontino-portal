// Central do Jogo: tudo da partida num só pedido (ao vivo, torcida no Tigre FC e notas). "foco" = partida da vez.
import { NextRequest, NextResponse } from 'next/server';
import { buscarPartida } from '@/lib/tigre-fc/rodada';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { ELENCO_2027 } from '@/data/tigre-fc-2027';
import { aoVivo, atletasDaPartida, escolhasDaTorcida, notasAbertas, partidaEmFoco, resultadoNotas, visitanteNota } from '@/lib/central-jogo';

export const dynamic = 'force-dynamic';
const ATLETA = new Map(ELENCO_2027.map((a) => [a.id, a]));

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const p = id === 'foco' ? await partidaEmFoco() : await buscarPartida(id);
    if (!p || p.simulacao) return NextResponse.json({ erro: 'nao-encontrado' }, { status: 404 });
    const s = lerSessao(req);
    const quem = visitanteNota(s?.uid ?? null, (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim(), req.headers.get('user-agent') ?? '');
    const vivo = await aoVivo(p.id).catch(() => null);
    const abertas = notasAbertas(p) || vivo?.estado === 'post';
    const [torcida, notas, elegiveis] = await Promise.all([
      escolhasDaTorcida(p.id).catch(() => null),
      resultadoNotas(p.id, quem).catch(() => null),
      abertas ? atletasDaPartida(p, vivo).catch(() => []) : Promise.resolve([] as string[]),
    ]);
    return NextResponse.json({
      partida: { id: p.id, competicao: p.competicao, rodada: p.rodada, adversario: p.adversario, mando: p.mando, inicio: p.inicio, local: p.local, status: p.status, placarNov: p.placarNov, placarAdv: p.placarAdv, horarioConfirmado: p.horarioConfirmado },
      vivo, torcida, notas, notasAbertas: abertas, logado: Boolean(s),
      elegiveis: elegiveis.map((a) => ({ id: a, nome: ATLETA.get(a)?.nome ?? a, posicao: ATLETA.get(a)?.posicao ?? '', foto: ATLETA.get(a)?.foto ?? null })),
    }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return NextResponse.json({ erro: 'indisponivel' }, { status: 503 });
  }
}
