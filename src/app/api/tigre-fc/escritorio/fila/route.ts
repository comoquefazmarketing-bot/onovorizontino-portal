// Fila de direções do escritório para quem trabalha fora do site (as tarefas agendadas do Claude).
// GET: direções abertas · POST { id, estado, resposta, por }: devolve o andamento para o quadro do Felipe.
// Protegida por ESCRITORIO_FILA_CHAVE (Authorization: Bearer). Sem a chave na Vercel, a fila fica desligada.
// Só lê e escreve o andamento das direções: não publica, não envia e não mexe em nenhum robô.
import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { kv, kvDisponivel } from '@/lib/kv';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { AGENTES } from '@/data/escritorio';

export const dynamic = 'force-dynamic';
const K = 'escritorio:direcoes';
const ESTADOS = ['recebida', 'fazendo', 'feita', 'precisa_voce'] as const;
type Estado = typeof ESTADOS[number];
type Direcao = { id: string; agente: string; texto: string; em: string; feita: boolean; estado?: Estado; resposta?: string; por?: string; atualizadaEm?: string };
const sem = { headers: { 'Cache-Control': 'private, no-store' } };

function autorizado(req: NextRequest) {
  const chave = process.env.ESCRITORIO_FILA_CHAVE ?? '';
  const veio = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (chave.length < 24 || veio.length !== chave.length) return false;
  return timingSafeEqual(Buffer.from(veio), Buffer.from(chave));
}

export async function GET(req: NextRequest) {
  if (!process.env.ESCRITORIO_FILA_CHAVE) return NextResponse.json({ ok: false, motivo: 'fila desligada' }, { status: 503, ...sem });
  if (!(await dentroDoLimite(`fila:${idCliente(req)}`, 30, 600))) return NextResponse.json({ ok: false }, { status: 429, ...sem });
  if (!autorizado(req)) return NextResponse.json({ ok: false }, { status: 403, ...sem });
  if (!kvDisponivel) return NextResponse.json({ ok: false, motivo: 'sem Redis' }, { status: 503, ...sem });
  const bruto = ((await kv(['HVALS', K]).catch(() => [])) as string[]) ?? [];
  const abertas = bruto.map((x) => { try { return JSON.parse(x) as Direcao; } catch { return null; } })
    .filter((d): d is Direcao => !!d && !d.feita).sort((a, b) => a.em.localeCompare(b.em)).slice(0, 50)
    .map((d) => { const a = AGENTES.find((x) => x.id === d.agente);
      return { ...d, estado: d.estado ?? 'recebida', para: a ? `${a.nome} (${a.cargo})` : 'Equipe toda', setor: a?.setor ?? null, ala: a?.ala ?? null }; });
  return NextResponse.json({ ok: true, abertas }, sem);
}

export async function POST(req: NextRequest) {
  if (!process.env.ESCRITORIO_FILA_CHAVE) return NextResponse.json({ ok: false, motivo: 'fila desligada' }, { status: 503, ...sem });
  if (!(await dentroDoLimite(`fila:${idCliente(req)}`, 60, 600))) return NextResponse.json({ ok: false }, { status: 429, ...sem });
  if (!autorizado(req)) return NextResponse.json({ ok: false }, { status: 403, ...sem });
  const c = (await req.json().catch(() => ({}))) as { id?: string; estado?: string; resposta?: string; por?: string };
  if (!/^[0-9a-f]{12}$/.test(String(c.id ?? '')) || !ESTADOS.includes(c.estado as Estado)) return NextResponse.json({ ok: false, motivo: 'id ou estado inválido' }, { status: 400, ...sem });
  const atual = (await kv(['HGET', K, c.id!])) as string | null;
  if (!atual) return NextResponse.json({ ok: false, motivo: 'direção não encontrada' }, { status: 404, ...sem });
  const d = JSON.parse(atual) as Direcao;
  const estado = c.estado as Estado;
  const novo: Direcao = { ...d, estado, feita: estado === 'feita', atualizadaEm: new Date().toISOString(),
    resposta: String(c.resposta ?? '').replace(/\s+/g, ' ').trim().slice(0, 600) || d.resposta,
    por: String(c.por ?? '').replace(/\s+/g, ' ').trim().slice(0, 60) || d.por };
  await kv(['HSET', K, d.id, JSON.stringify(novo)]);
  return NextResponse.json({ ok: true }, sem);
}
