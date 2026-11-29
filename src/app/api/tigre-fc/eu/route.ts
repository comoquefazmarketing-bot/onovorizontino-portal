// Painel do torcedor logado: nível, patente, XP, missões da semana, posição no ranking.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, authConfigurado, ehAdmin } from '@/lib/tigre-fc/sessao';
import { buscarUsuario, painel } from '@/lib/tigre-fc/jogador';
import { dbDisponivel } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ logado: false, loginDisponivel: authConfigurado && dbDisponivel });
  try {
    const u = await buscarUsuario(s.uid);
    if (!u) return NextResponse.json({ logado: false, loginDisponivel: true });
    return NextResponse.json({ logado: true, admin: ehAdmin(u.email), ...(await painel(u)) });
  } catch {
    return NextResponse.json({ logado: true, erro: 'indisponivel', usuario: { nome: s.nome, avatar: s.avatar } }, { status: 503 });
  }
}
