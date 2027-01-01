// Esvazia a mesa do Felipe (só admin): POST passa os itens pendentes de hoje pela deliberação de Guto + Helena.
// Aprovado por consenso volta para a fila e é executado; gasto financeiro ou contrato externo fica com o Felipe.
import { NextRequest, NextResponse } from 'next/server';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { dentroDoLimite } from '@/lib/seguranca';
import { iaDisponivel } from '@/lib/tigre-fc/ia';
import { submeterFilaAosDiretores } from '@/lib/board-meeting';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;

const sem = { headers: { 'Cache-Control': 'private, no-store' } };
const falha = (motivo: string, status: number) => NextResponse.json({ ok: false, motivo, itens: [] }, { status, ...sem });

export async function POST(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return falha('Só o admin.', 403);
  if (!iaDisponivel) return falha('A IA não está configurada: sem ela não há deliberação.', 503);
  if (!(await dentroDoLimite(`fila-diretores:${s.uid}`, 6, 3600))) return falha('Limite de 6 envios por hora. Tente mais tarde.', 429);
  try {
    const r = await submeterFilaAosDiretores();
    return NextResponse.json(r, { status: r.ok ? 200 : 503, ...sem });
  } catch (e) {
    console.error('[fila-diretores]', String((e as Error)?.message ?? e).slice(0, 200));
    return falha('Não consegui ler a fila agora.', 500);
  }
}
