// Painel do setor Instagram (só admin): fila para aprovar, registro, modos e pausa.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { painelInstagram, decidirItem, salvarModo, lerModo } from '@/lib/social/instagram';
import { pausar, retomar, pausasAtivas } from '@/lib/rede/pausa';
import { auditar } from '@/lib/rede/barramento';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const negado = () => NextResponse.json({ ok: false }, { status: 403 });
const falhou = (e: unknown) => NextResponse.json({ ok: false, motivo: String((e as Error).message).slice(0, 160) }, { status: 500 });

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negado();
  try {
    const [p, pausas] = await Promise.all([painelInstagram(), pausasAtivas()]);
    return NextResponse.json({ ok: true, ...p, pausa: pausas.find((x) => x.alvo === 'tudo' || x.alvo === 'instagram')?.alvo ?? null }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (e) { return falhou(e); }
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return negado();
  const c = (await req.json().catch(() => ({}))) as { acao?: string; id?: string; parte?: string; texto?: string; valor?: string };
  const parte = c.parte === 'resposta' || c.parte === 'direct' ? c.parte : null;
  try {
    switch (c.acao) {
      case 'pausar': case 'retomar':
        if (c.acao === 'pausar') await pausar('instagram', 'painel'); else await retomar('instagram');
        await auditar(`rede.${c.acao}`, 'admin', `${c.acao === 'pausar' ? 'Pausou' : 'Religou'}: instagram`).catch(() => null);
        return NextResponse.json({ ok: true });
      case 'modo': {
        if (!parte || (c.valor !== 'auto' && c.valor !== 'aprovar')) break;
        await salvarModo({ ...(await lerModo()), [parte]: c.valor });
        await auditar('instagram.modo', 'admin', `Modo de ${parte}: ${c.valor}`).catch(() => null);
        return NextResponse.json({ ok: true });
      }
      case 'enviar': case 'ignorar': {
        if (!parte || !/^\d{5,30}$/.test(c.id ?? '')) break;
        return NextResponse.json(await decidirItem(c.id!, parte, c.acao, c.texto));
      }
    }
    return NextResponse.json({ ok: false, motivo: 'Ação inválida.' }, { status: 400 });
  } catch (e) { return falhou(e); }
}
