// Pesos do Termômetro (só admin). GET: pesos em uso e a proposta da semana com a evidência. POST { id, decisao: 'aprovar' | 'recusar' }.
// O ajuste só passa a valer com a aprovação do Felipe; as travas (base, boato, furo, segunda fonte) nunca mudam.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { decidirPesos, painelPesos } from '@/lib/termometro-pesos';

export const dynamic = 'force-dynamic';
const sem = { headers: { 'Cache-Control': 'private, no-store' } };
const falha = (motivo: string, status: number) => NextResponse.json({ ok: false, motivo }, { status, ...sem });

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return falha('Só o admin.', 403);
  try { return NextResponse.json({ ok: true, ...(await painelPesos()) }, sem); }
  catch { return falha('Não consegui ler os pesos agora.', 500); }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return falha('Só o admin.', 403);
  const c = (await req.json().catch(() => ({}))) as { id?: unknown; decisao?: unknown };
  const id = String(c.id ?? '');
  if (!/^\d{1,15}$/.test(id) || (c.decisao !== 'aprovar' && c.decisao !== 'recusar')) return falha('Pedido inválido.', 400);
  try {
    const ok = await decidirPesos(id, c.decisao === 'aprovar');
    return ok ? NextResponse.json({ ok: true, texto: c.decisao === 'aprovar' ? 'Pesos novos valendo a partir da próxima volta do Radar.' : 'Proposta recusada; os pesos continuam como estão.' }, sem)
      : falha('Essa proposta já foi decidida. Atualize a tela.', 409);
  } catch { return falha('Não consegui gravar agora. Tente de novo.', 500); }
}
