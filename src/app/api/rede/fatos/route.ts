// Memória de Fatos pela rede (n8n e rotinas com REDE_SECRET). Fase 3.
//  GET ?desde=ISO → o que mudou desde então.
//  POST { texto, status, fonte, link?, origem } → grava ou junta a um fato igual. status: oficial | confirmado | noticiado | especulacao | desmentido.
// O texto passa pelos mesmos filtros: base nunca entra, telefone e e-mail somem. Nada aqui publica.
import { NextRequest } from 'next/server';
import { barrar, responder, erro } from '@/lib/rede/acesso';
import { gravarFato, mudancasDesde, STATUS_FATO, type StatusFato } from '@/lib/rede/memoria-fatos';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const b = await barrar(req); if (b) return b;
  try {
    const d = Date.parse(req.nextUrl.searchParams.get('desde') ?? '');
    const fatos = await mudancasDesde(new Date(Number.isFinite(d) ? d : Date.now() - 864e5), 100);
    return responder({ ok: true, total: fatos.length, fatos });
  } catch (e) { return erro(e); }
}

export async function POST(req: NextRequest) {
  const b = await barrar(req); if (b) return b;
  try {
    const c = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const status = String(c.status ?? '') as StatusFato;
    if (!STATUS_FATO.includes(status) || !String(c.texto ?? '').trim() || !String(c.fonte ?? '').trim()) return responder({ ok: false, motivo: 'texto, fonte e status são obrigatórios' }, 400);
    const id = await gravarFato({ texto: String(c.texto), status, fonte: String(c.fonte), link: String(c.link ?? ''), origem: String(c.origem ?? 'rede').slice(0, 40) });
    return responder({ ok: true, id });
  } catch (e) { return erro(e); }
}
