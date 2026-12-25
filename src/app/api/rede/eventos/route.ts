// Barramento: GET ?desde=<seq> atualiza e devolve os eventos novos, em ordem. O n8n guarda o último seq que processou;
// se o PC ficar desligado, ele continua de onde parou.
import { NextRequest } from 'next/server';
import { barrar, responder, erro } from '@/lib/rede/acesso';
import { coletar, eventosDesde } from '@/lib/rede/barramento';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(req: NextRequest) {
  const nao = await barrar(req);
  if (nao) return nao;
  try {
    const desde = Number(req.nextUrl.searchParams.get('desde') ?? 0);
    if (!Number.isSafeInteger(desde) || desde < 0) return responder({ ok: false, motivo: 'desde inválido' }, 400);
    const novos = await coletar();
    const eventos = await eventosDesde(desde);
    return responder({ ok: true, novos, eventos, cursor: eventos.at(-1)?.seq ?? desde, temMais: eventos.length === 100 });
  } catch (e) { return erro(e); }
}
