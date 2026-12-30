// Redação Quente (só admin). GET: modo, textos e o que as regras diriam da semana.
// POST { acao: 'modo', modo } | { acao: 'publicar' | 'tirar', id }
import { NextRequest, NextResponse } from 'next/server';
import { ehAdmin, lerSessao } from '@/lib/tigre-fc/sessao';
import { mudarModoQuente, painelQuente, publicarQuente, tirarDoAr } from '@/lib/redacao-quente';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;
const admin = (req: NextRequest) => { const s = lerSessao(req); return Boolean(s && ehAdmin(s.email)); };
const erro = (e: unknown) => { console.error('[quente] painel', String((e as Error)?.message).slice(0, 200)); return NextResponse.json({ ok: false, motivo: 'Não deu certo agora. Tente de novo em instantes.' }, { status: 500 }); };

export async function GET(req: NextRequest) {
  if (!admin(req)) return NextResponse.json({ ok: false }, { status: 403 });
  try { return NextResponse.json({ ok: true, ...(await painelQuente()) }, { headers: { 'Cache-Control': 'private, no-store' } }); } catch (e) { return erro(e); }
}

export async function POST(req: NextRequest) {
  if (!admin(req)) return NextResponse.json({ ok: false }, { status: 403 });
  const c = (await req.json().catch(() => ({}))) as { acao?: string; id?: string; modo?: string };
  try {
    if (c.acao === 'modo') {
      if (c.modo !== 'rascunhos' && c.modo !== 'sozinha' && c.modo !== 'desligada') return NextResponse.json({ ok: false }, { status: 400 });
      await mudarModoQuente(c.modo);
      return NextResponse.json({ ok: true });
    }
    if (!/^[0-9a-f]{20}$/.test(String(c.id ?? ''))) return NextResponse.json({ ok: false }, { status: 400 });
    if (c.acao === 'publicar') return NextResponse.json(await publicarQuente(c.id!));
    if (c.acao === 'tirar') return NextResponse.json(await tirarDoAr(c.id!));
    return NextResponse.json({ ok: false }, { status: 400 });
  } catch (e) { return erro(e); }
}
