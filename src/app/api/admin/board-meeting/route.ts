// Atas da Reunião Executiva (só admin). GET: histórico. POST { tema? }: convoca agora, ao vivo por SSE.
// POST { modo: 'background' }: convoca sem transmissão. PATCH { id, acao: 'lida' } ou { id, acao: 'aprovar', ideia }.
import { NextRequest, NextResponse, after } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite } from '@/lib/seguranca';
import { iaDisponivel } from '@/lib/tigre-fc/ia';
import { listarReunioes, marcarLida, aprovarIdeia, fazerReuniao } from '@/lib/board-meeting';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const sem = { headers: { 'Cache-Control': 'private, no-store' } };
const falha = (motivo: string, status: number) => NextResponse.json({ ok: false, motivo }, { status, ...sem });
const admin = (req: NextRequest) => { const s = lerSessao(req); return s && ehAdmin(s.email) ? s : null; };
const erro = (e: unknown) => { console.error('[board]', String((e as Error)?.message ?? e).slice(0, 200)); return 'Não consegui falar com o banco agora.'; };

export async function GET(req: NextRequest) {
  if (!admin(req)) return falha('Só o admin.', 403);
  try { return NextResponse.json({ ok: true, ...(await listarReunioes()) }, sem); } catch (e) { return falha(erro(e), 500); }
}

export async function POST(req: NextRequest) {
  const s = admin(req);
  if (!s) return falha('Só o admin.', 403);
  if (!iaDisponivel) return falha('A IA não está configurada: sem ela não há reunião.', 503);
  if (!(await dentroDoLimite(`board:${s.uid}`, 6, 3600))) return falha('Limite de 6 reuniões por hora. Tente mais tarde.', 429);
  const c = (await req.json().catch(() => ({}))) as { tema?: string; modo?: string };
  const tema = String(c.tema ?? '').replace(/\s+/g, ' ').trim().slice(0, 200) || 'Reunião convocada pelo Felipe';
  if (c.modo === 'background') {
    after(() => fazerReuniao({ gatilho: 'manual', tema }).then((r) => { if (!r.ok) console.warn('[board]', r.motivo); }).catch(erro));
    return NextResponse.json({ ok: true, texto: 'Reunião em andamento.' }, { status: 202, ...sem });
  }
  const cod = new TextEncoder();
  let aberto = true;
  const corpo = new ReadableStream<Uint8Array>({
    async start(ct) {
      // Se o Felipe fechar o painel, a reunião termina e a ata é gravada do mesmo jeito
      const mandar = (d: unknown) => { if (!aberto) return; try { ct.enqueue(cod.encode(`data: ${JSON.stringify(d)}\n\n`)); } catch { aberto = false; } };
      try {
        const r = await fazerReuniao({ gatilho: 'manual', tema, ao: mandar });
        mandar(r.ok ? { tipo: 'fim', reuniao: r.reuniao } : { tipo: 'erro', motivo: r.motivo });
      } catch (e) { mandar({ tipo: 'erro', motivo: erro(e) }); }
      if (aberto) { aberto = false; ct.close(); }
    },
    cancel() { aberto = false; },
  });
  return new Response(corpo, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'private, no-store, no-transform', 'X-Accel-Buffering': 'no' } });
}

export async function PATCH(req: NextRequest) {
  if (!admin(req)) return falha('Só o admin.', 403);
  const c = (await req.json().catch(() => ({}))) as { id?: string; acao?: string; ideia?: string };
  if (!/^[0-9a-f-]{36}$/.test(String(c.id ?? ''))) return falha('Ata inválida.', 400);
  try {
    if (c.acao === 'lida') { await marcarLida(c.id!); return NextResponse.json({ ok: true }, sem); }
    if (c.acao === 'aprovar' && /^i\d$/.test(String(c.ideia ?? ''))) { const r = await aprovarIdeia(c.id!, c.ideia!); return NextResponse.json(r, { status: r.ok ? 200 : 409, ...sem }); }
    return falha('Ação desconhecida.', 400);
  } catch (e) { return falha(erro(e), 500); }
}
