// Save na nuvem. GET: o que está salvo na conta. POST { itens: [{ chave, valor, em }] }: grava o que mudou no aparelho.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite } from '@/lib/seguranca';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { lerNuvem, gravarNuvem, type ItemNuvem } from '@/lib/tigre-fc/nuvem';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ logado: false, itens: [] });
  try { return NextResponse.json({ logado: true, itens: await lerNuvem(s.uid) }); }
  catch { return NextResponse.json({ logado: true, itens: [], erro: 'indisponivel' }, { status: 503 }); }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return NextResponse.json({ ok: false }, { status: 401 });
  if (!(await dentroDoLimite(`nuvem:${s.uid}`, 120, 3600))) return NextResponse.json({ ok: false }, { status: 429 });
  let b: { itens?: ItemNuvem[] };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  if (!Array.isArray(b.itens)) return NextResponse.json({ ok: false }, { status: 400 });
  try { return NextResponse.json(await gravarNuvem(s.uid, b.itens)); }
  catch { return NextResponse.json({ ok: false }, { status: 503 }); }
}
