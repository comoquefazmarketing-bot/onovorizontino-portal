// Caixa de entrada da mesa do Felipe no escritório: as tarefas agendadas do Claude deixam aqui o relatório de cada rodada.
// POST { agente, titulo, resumo, link?, precisaVoce? } com Authorization: Bearer ESCRITORIO_FILA_CHAVE.
// Sem a chave na Vercel, fica desligada (503). Não existe leitura por aqui: só o Felipe lê, logado, pela rota do escritório.
// Guarda só os 100 mais recentes. Não publica, não envia e não mexe em nenhum robô.
import { NextRequest, NextResponse } from 'next/server';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { kvPipeline, kvDisponivel } from '@/lib/kv';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { AGENTES } from '@/data/escritorio';
import { K_RELATORIOS, linkPermitido, type Relatorio } from '@/lib/escritorio-relatorios';

export const dynamic = 'force-dynamic';
const sem = { headers: { 'Cache-Control': 'private, no-store' } };
const limpo = (t: unknown, max: number) => String(t ?? '').replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

function autorizado(req: NextRequest) {
  const chave = process.env.ESCRITORIO_FILA_CHAVE ?? '';
  const veio = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (chave.length < 24 || veio.length !== chave.length) return false;
  return timingSafeEqual(Buffer.from(veio), Buffer.from(chave));
}

export async function POST(req: NextRequest) {
  if (!process.env.ESCRITORIO_FILA_CHAVE) return NextResponse.json({ ok: false, motivo: 'caixa desligada' }, { status: 503, ...sem });
  if (!(await dentroDoLimite(`mesa:${idCliente(req)}`, 30, 600))) return NextResponse.json({ ok: false }, { status: 429, ...sem });
  if (!autorizado(req)) return NextResponse.json({ ok: false }, { status: 403, ...sem });
  if (!kvDisponivel) return NextResponse.json({ ok: false, motivo: 'sem Redis' }, { status: 503, ...sem });
  const c = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const agente = limpo(c.agente, 40);
  if (!AGENTES.some((a) => a.id === agente)) return NextResponse.json({ ok: false, motivo: 'agente desconhecido' }, { status: 400, ...sem });
  const titulo = limpo(c.titulo, 120);
  const resumo = limpo(c.resumo, 800);
  if (titulo.length < 3 || resumo.length < 3) return NextResponse.json({ ok: false, motivo: 'faltou título ou resumo' }, { status: 400, ...sem });
  const link = limpo(c.link, 400);
  const r: Relatorio = { id: randomBytes(6).toString('hex'), agente, titulo, resumo, em: new Date().toISOString(),
    link: link && linkPermitido(link) ? link : undefined, precisaVoce: c.precisaVoce === true };
  await kvPipeline([['LPUSH', K_RELATORIOS, JSON.stringify(r)], ['LTRIM', K_RELATORIOS, '0', '99']]);
  return NextResponse.json({ ok: true, id: r.id, linkAceito: !!r.link }, sem);
}

// Leitura só pela rota do escritório (login do Felipe). GET aqui não existe de propósito.
export async function GET() { return NextResponse.json({ ok: false }, { status: 405, ...sem }); }
