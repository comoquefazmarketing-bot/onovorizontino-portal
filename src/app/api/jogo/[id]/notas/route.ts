// Notas da torcida: POST { notas: { atletaId: 0..10 } }. Pode mudar a nota enquanto a votação estiver aberta.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { darNotas, resultadoNotas, visitanteNota } from '@/lib/central-jogo';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await dentroDoLimite(`notas:${idCliente(req)}`, 20, 600))) return NextResponse.json({ ok: false, motivo: 'Calma! Tente de novo em instantes.' }, { status: 429 });
  let b: { notas?: Record<string, number> };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const s = lerSessao(req);
  const quem = visitanteNota(s?.uid ?? null, (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim(), req.headers.get('user-agent') ?? '');
  try {
    const r = await darNotas(id, Object.fromEntries(Object.entries(b.notas ?? {}).slice(0, 30).map(([k, v]) => [String(k).slice(0, 40), Number(v)])), quem, s?.uid ?? null);
    if (!r.ok) return NextResponse.json(r, { status: 400 });
    return NextResponse.json({ ...r, notas: await resultadoNotas(id, quem) });
  } catch { return NextResponse.json({ ok: false, motivo: 'Não deu agora. Tente de novo.' }, { status: 503 }); }
}
