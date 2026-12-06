// Votação da torcida na aba "Especulações" do Placar do Mercado.
// GET → contagem de cada nome · POST { id, voto: 'sim' | 'nao' } → um voto por torcedor e nome (pode trocar).
import { NextRequest, NextResponse } from 'next/server';
import { kvDisponivel, kvPipeline } from '@/lib/kv';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { ESPECULACOES_2027 } from '@/data/mercado-2027';

export const dynamic = 'force-dynamic';
const IDS = new Set(ESPECULACOES_2027.map((e) => e.id));
const chave = (id: string) => `mercado27:votos:${id}`;

async function contagem() {
  const ids = [...IDS];
  const r = (await kvPipeline(ids.map((id) => ['HMGET', chave(id), 'sim', 'nao']))) as (string | null)[][];
  return Object.fromEntries(ids.map((id, i) => [id, { sim: Math.max(0, Number(r[i]?.[0] ?? 0)), nao: Math.max(0, Number(r[i]?.[1] ?? 0)) }]));
}

export async function GET() {
  if (!kvDisponivel) return NextResponse.json({ ok: false, votos: {} }, { status: 503 });
  try { return NextResponse.json({ ok: true, votos: await contagem() }); }
  catch { return NextResponse.json({ ok: false, votos: {} }, { status: 503 }); }
}

export async function POST(req: NextRequest) {
  if (!kvDisponivel) return NextResponse.json({ ok: false, motivo: 'Votação indisponível agora.' }, { status: 503 });
  let b: { id?: unknown; voto?: unknown };
  try { b = await req.json(); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }
  const id = String(b.id ?? ''); const voto = String(b.voto ?? '');
  if (!IDS.has(id) || (voto !== 'sim' && voto !== 'nao')) return NextResponse.json({ ok: false }, { status: 400 });
  const cliente = idCliente(req);
  if (!(await dentroDoLimite(`mercado-voto:${cliente}`, 30, 3600))) return NextResponse.json({ ok: false, motivo: 'Muitos votos seguidos. Tente mais tarde.' }, { status: 429 });
  try {
    const kVoto = `mercado27:voto:${id}:${cliente}`;
    const [antigo] = (await kvPipeline([['GET', kVoto]])) as (string | null)[];
    if (antigo !== voto) {
      const cmds: (string | number)[][] = [['SET', kVoto, voto, 'EX', 60 * 60 * 24 * 120], ['HINCRBY', chave(id), voto, 1]];
      if (antigo === 'sim' || antigo === 'nao') cmds.push(['HINCRBY', chave(id), antigo, -1]);
      await kvPipeline(cmds);
    }
    return NextResponse.json({ ok: true, votos: await contagem() });
  } catch {
    return NextResponse.json({ ok: false, motivo: 'Não foi possível votar agora.' }, { status: 503 });
  }
}
