// Interruptor geral para o n8n. Aqui só dá para PAUSAR: religar exige o painel do admin (e, na fase 2, código no WhatsApp).
import { NextRequest } from 'next/server';
import { barrar, responder, erro } from '@/lib/rede/acesso';
import { alvoValido, pausar, pausasAtivas } from '@/lib/rede/pausa';
import { auditar } from '@/lib/rede/barramento';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const nao = await barrar(req);
  if (nao) return nao;
  try { return responder({ ok: true, pausas: await pausasAtivas() }); } catch (e) { return erro(e); }
}

export async function POST(req: NextRequest) {
  const nao = await barrar(req);
  if (nao) return nao;
  const c = (await req.json().catch(() => ({}))) as { alvo?: unknown };
  if (!alvoValido(c.alvo)) return responder({ ok: false, motivo: 'alvo inválido' }, 400);
  try {
    const p = await pausar(c.alvo, 'n8n');
    await auditar('rede.pausar', 'n8n', `Pausou: ${c.alvo}`).catch(() => null); // a pausa vale mesmo se o registro falhar
    return responder({ ok: true, pausa: p });
  } catch (e) { return erro(e); }
}
