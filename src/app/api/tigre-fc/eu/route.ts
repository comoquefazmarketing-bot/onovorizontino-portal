// Painel do torcedor logado: nível, patente, XP, missões da semana, posição no ranking.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, authConfigurado, ehAdmin } from '@/lib/tigre-fc/sessao';
import { buscarUsuario, painel, CIDADES, sincronizarFundador } from '@/lib/tigre-fc/jogador';
import { conquistasDoUsuario, divisoesDoUsuario } from '@/lib/tigre-fc/rodada';
import { dbDisponivel } from '@/lib/db';
import { contarNaoLidos } from '@/lib/tigre-fc/social';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) {
    const faltando = [
      !process.env.AUTH_GOOGLE_ID && 'AUTH_GOOGLE_ID',
      !process.env.AUTH_GOOGLE_SECRET && 'AUTH_GOOGLE_SECRET',
      !process.env.AUTH_SECRET && 'AUTH_SECRET',
      !dbDisponivel && 'DATABASE_URL',
    ].filter(Boolean);
    // Só nomes das variáveis ausentes, nunca valores.
    return NextResponse.json({ logado: false, loginDisponivel: authConfigurado && dbDisponivel, ...(faltando.length ? { faltando } : {}) });
  }
  try {
    const achado = await buscarUsuario(s.uid);
    if (!achado) return NextResponse.json({ logado: false, loginDisponivel: true });
    const u = await sincronizarFundador(achado).catch(() => achado);
    const [p, conquistas, divisoes, avisosNaoLidos] = await Promise.all([
      painel(u), conquistasDoUsuario(u.id).catch(() => ({})), divisoesDoUsuario(u.id).catch(() => []), contarNaoLidos(u.id).catch(() => 0),
    ]);
    return NextResponse.json({ logado: true, admin: ehAdmin(u.email), ...p, conquistas, divisoes, avisosNaoLidos, cidades: CIDADES });
  } catch {
    return NextResponse.json({ logado: true, erro: 'indisponivel', usuario: { nome: s.nome, avatar: s.avatar } }, { status: 503 });
  }
}
