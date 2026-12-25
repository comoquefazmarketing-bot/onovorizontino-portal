// Pedido de ação: o Guardião decide e tudo fica na trilha de auditoria. Nesta fase o portal só executa "avisar.felipe".
// N3 e N4 ficam em "aguarda_aprovacao": ainda não existe caminho que as execute.
import { NextRequest } from 'next/server';
import { barrar, responder, erro } from '@/lib/rede/acesso';
import { lerPedido, pedirAcao, concluirAcao } from '@/lib/rede/barramento';
import { avisarResponsavel } from '@/lib/tigre-fc/duda';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const nao = await barrar(req);
  if (nao) return nao;
  const p = lerPedido((await req.json().catch(() => ({}))) as Record<string, unknown>);
  if (typeof p === 'string') return responder({ ok: false, motivo: p }, 400);
  try {
    const d = await pedirAcao(p);
    if (d.nova && d.decisao === 'permitida' && p.tipo === 'avisar.felipe') {
      try {
        await avisarResponsavel(`rede:${p.chave}`, p.resumo.slice(0, 300), p.resumo, '🧠');
        await concluirAcao(d.id, true, 'aviso entregue ao painel');
      } catch (e) { await concluirAcao(d.id, false, String((e as Error).message)); throw e; }
    }
    return responder({ ok: true, ...d });
  } catch (e) { return erro(e); }
}
