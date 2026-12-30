// Cérebro dos agentes (só admin). GET ?id=radar: painel; GET sem id: iniciativas abertas de toda a equipe.
// POST { acao: 'conversar', id, texto } | { acao: 'decidir', iniciativa, decisao, texto? } | { acao: 'meta', id, valor|null } | { acao: 'esquecer', id, memoria }.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite } from '@/lib/seguranca';
import { ajustarMeta, conversarComAgente, decidirIniciativa, esquecer, iniciativasAbertas, painelCerebro, temCerebro } from '@/lib/agents/cerebro';

export const dynamic = 'force-dynamic';
export const maxDuration = 90;
const sem = { headers: { 'Cache-Control': 'private, no-store' } };
const falha = (motivo: string, status: number) => NextResponse.json({ ok: false, motivo }, { status, ...sem });
const responder = async (fazer: () => Promise<object>) => {
  try { const r = await fazer(); return NextResponse.json({ ok: true, ...r }, sem); }
  catch (e) { console.error('[agente]', String((e as Error)?.message ?? e).slice(0, 200)); return falha('Não consegui falar com o banco agora. Tente de novo.', 500); }
};
const numero = (x: unknown) => /^\d{1,15}$/.test(String(x ?? ''));

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return falha('Só o admin.', 403);
  const id = req.nextUrl.searchParams.get('id');
  if (id === null) return responder(async () => ({ iniciativas: await iniciativasAbertas() }));
  return temCerebro(id) ? responder(async () => ({ painel: await painelCerebro(id) })) : falha('Agente desconhecido.', 400);
}

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return falha('Só o admin.', 403);
  const c = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const texto = String(c.texto ?? '').trim().slice(0, 2000), id = c.id;
  if (c.acao === 'decidir') {
    const decisao = c.decisao;
    if (!numero(c.iniciativa) || (decisao !== 'aprovar' && decisao !== 'recusar' && decisao !== 'responder')) return falha('Decisão inválida.', 400);
    if (decisao === 'responder' && texto.length < 2) return falha('Escreva a resposta.', 400);
    return responder(() => decidirIniciativa(String(c.iniciativa), decisao, texto.slice(0, 400)));
  }
  if (!temCerebro(id)) return falha('Agente desconhecido.', 400);
  if (c.acao === 'conversar') {
    if (texto.length < 2) return falha('Escreva a mensagem.', 400);
    if (!(await dentroDoLimite(`agente:${s.uid}`, 60, 3600))) return falha('Muitas mensagens nesta hora. Tente mais tarde.', 429);
    return responder(() => conversarComAgente(id, texto));
  }
  if (c.acao === 'meta') {
    const v = c.valor === null ? null : Number(c.valor);
    if (v !== null && (!Number.isFinite(v) || v < 0 || v > 10_000_000)) return falha('Informe um número válido.', 400);
    return responder(async () => { await ajustarMeta(id, v); return { painel: await painelCerebro(id) }; });
  }
  if (c.acao === 'esquecer') {
    if (!numero(c.memoria)) return falha('Lembrança inválida.', 400);
    return responder(async () => { await esquecer(id, String(c.memoria)); return { painel: await painelCerebro(id) }; });
  }
  return falha('Ação desconhecida.', 400);
}
