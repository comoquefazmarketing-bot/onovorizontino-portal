// Caderno da Diretoria Financeira (só admin). GET: saldo, lançamentos e agenda.
// POST { tipo: 'gasto'|'receita'|'aporte', titulo, valor, chave } ou { tipo: 'vencimento'|'compra', titulo, data?, chave }. PATCH { id, feito } ou { id, data }.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite } from '@/lib/seguranca';
import { anotarNaAgenda, atualizarAgenda, lancarNoCaixa, lerCaderno } from '@/lib/agents/aprendizado';

export const dynamic = 'force-dynamic';
const sem = { headers: { 'Cache-Control': 'private, no-store' } };
const falha = (motivo: string, status: number) => NextResponse.json({ ok: false, motivo }, { status, ...sem });
const admin = (req: NextRequest) => { const s = lerSessao(req); return s && ehAdmin(s.email) ? s : null; };
const dataValida = (d: unknown): d is string => typeof d === 'string' && /^20\d\d-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const responder = async (fazer?: () => Promise<unknown>) => {
  try { await fazer?.(); return NextResponse.json({ ok: true, caderno: await lerCaderno() }, sem); }
  catch (e) { console.error('[caderno]', String((e as Error)?.message ?? e).slice(0, 200)); return falha('Não consegui falar com o banco agora.', 500); }
};

export async function GET(req: NextRequest) { return admin(req) ? responder() : falha('Só o admin.', 403); }

export async function POST(req: NextRequest) {
  const s = admin(req);
  if (!s) return falha('Só o admin.', 403);
  if (!(await dentroDoLimite(`caderno:${s.uid}`, 60, 3600))) return falha('Muitos registros nesta hora. Tente mais tarde.', 429);
  const c = (await req.json().catch(() => ({}))) as { tipo?: string; titulo?: unknown; valor?: unknown; data?: unknown; chave?: unknown };
  const titulo = String(c.titulo ?? '').replace(/\s+/g, ' ').trim(), chave = String(c.chave ?? '');
  if (titulo.length < 3 || titulo.length > 200) return falha('Escreva a descrição (3 a 200 letras).', 400);
  if (!/^[\w-]{8,64}$/.test(chave)) return falha('Registro inválido. Recarregue a página.', 400);
  if (c.tipo === 'gasto' || c.tipo === 'receita' || c.tipo === 'aporte') {
    const valor = Math.round(Number(c.valor) * 100) / 100, tipo = c.tipo;
    if (!(valor > 0) || valor > 1_000_000) return falha('Informe um valor maior que zero.', 400);
    return responder(() => lancarNoCaixa(tipo, titulo, valor, chave));
  }
  if (c.tipo === 'vencimento' || c.tipo === 'compra') {
    if (c.data && !dataValida(c.data)) return falha('Data inválida.', 400);
    const tipo = c.tipo, data = dataValida(c.data) ? c.data : null;
    return responder(() => anotarNaAgenda(tipo, titulo, data, chave));
  }
  return falha('Tipo desconhecido.', 400);
}

export async function PATCH(req: NextRequest) {
  if (!admin(req)) return falha('Só o admin.', 403);
  const c = (await req.json().catch(() => ({}))) as { id?: unknown; feito?: unknown; data?: unknown };
  const id = String(c.id ?? '');
  if (!/^\d{1,15}$/.test(id)) return falha('Item inválido.', 400);
  if (dataValida(c.data)) { const data = c.data; return responder(() => atualizarAgenda(id, { data })); }
  if (typeof c.feito === 'boolean') { const feito = c.feito; return responder(() => atualizarAgenda(id, { feito })); }
  return falha('Nada para mudar.', 400);
}
