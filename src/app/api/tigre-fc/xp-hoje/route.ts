// XP do dia: o que o torcedor logado ainda pode pegar hoje (para o card do perfil e o aviso diário).
// `unicas`: as missões que valem uma vez só por conta ("Torcedor conectado"), fora da conta do XP diário.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { xpDoDia } from '@/lib/tigre-fc/jogador';
import { ACOES, MISSOES_UNICAS } from '@/lib/tigre-fc/progresso';
import { estadoDoTorcedor } from '@/lib/contatos';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ logado: false });
  try {
    const [dia, est] = await Promise.all([xpDoDia(s.uid), estadoDoTorcedor(s.uid, s.email).catch(() => null)]);
    const unicas = est ? MISSOES_UNICAS.map((m) => ({
      ...m, xp: ACOES[m.acao].xp,
      feito: m.acao === 'celular_cadastrado' ? est.xpCelular : est.xpEmail,
    })) : [];
    return NextResponse.json({ logado: true, ...dia, unicas }, { headers: { 'Cache-Control': 'private, no-store' } });
  }
  catch { return NextResponse.json({ logado: true, erro: 'indisponivel' }, { status: 503 }); }
}
