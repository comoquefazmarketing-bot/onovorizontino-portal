// Painel de SEO e audiência + ferramentas de IA da redação. Só TIGRE_FC_ADMINS. Nada aqui publica ou altera matéria.
// GET → números (busca orgânica, páginas de entrada, matérias dos últimos 14 dias, meta da estreia).
// POST { acao: 'raio', titulo, texto } → Raio-SEO de um rascunho. POST { acao: 'analise' } → prioridades da semana pela IA.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { painelSeo } from '@/lib/metricas';
import { raioSeo, analisarPainel } from '@/lib/seo/raio-seo';
import { dentroDoLimite } from '@/lib/seguranca';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const negar = () => NextResponse.json({ ok: false, motivo: 'Só o admin.' }, { status: 403 });
const falha = (e: unknown) => NextResponse.json({ ok: false, motivo: String((e as Error)?.message ?? e).slice(0, 160) }, { status: 500 });

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negar();
  try {
    return NextResponse.json({ ok: true, ...(await painelSeo()) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) { return falha(e); }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negar();
  // Teto próprio, além do teto diário geral da IA (IA_LIMITE_DIA): 40 pedidos por hora.
  if (!(await dentroDoLimite(`seo-ia:${s.uid}`, 40, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitos pedidos seguidos. Tente daqui a pouco.' }, { status: 429 });
  let b: { acao?: string; titulo?: unknown; texto?: unknown };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false, motivo: 'Pedido inválido.' }, { status: 400 }); }
  try {
    if (b.acao === 'raio') {
      const titulo = String(b.titulo ?? '').trim().slice(0, 200);
      const texto = String(b.texto ?? '').slice(0, 60000);
      if (!titulo || texto.trim().length < 50) return NextResponse.json({ ok: false, motivo: 'Cole o título e o texto da matéria.' }, { status: 400 });
      return NextResponse.json({ ok: true, ...(await raioSeo(titulo, texto)) });
    }
    if (b.acao === 'analise') {
      const a = await analisarPainel(await painelSeo());
      return a ? NextResponse.json({ ok: true, ...a }) : NextResponse.json({ ok: false, motivo: 'A IA não respondeu agora (limite do dia ou fora do ar).' }, { status: 503 });
    }
    return NextResponse.json({ ok: false, motivo: 'Ação desconhecida.' }, { status: 400 });
  } catch (e) { return falha(e); }
}
