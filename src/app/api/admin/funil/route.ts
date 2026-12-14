// Funil do Tigre FC (admin): quantos torcedores chegaram a cada passo, páginas mais vistas por logados
// e quantos lembretes saíram. Só leitura.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { funilGeral } from '@/lib/tigre-fc/engajamento';
import { paginasMaisVistas } from '@/lib/tigre-fc/trilha';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s?.email || !ehAdmin(s.email)) return NextResponse.json({ ok: false, motivo: 'Só para admin logado no Tigre FC.' }, { status: 403 });
  try {
    const [funil, paginas] = await Promise.all([funilGeral(), paginasMaisVistas(7, 12)]);
    return NextResponse.json({ ok: true, funil, paginas }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (e) {
    return NextResponse.json({ ok: false, motivo: (e as Error).message }, { status: 503 });
  }
}
