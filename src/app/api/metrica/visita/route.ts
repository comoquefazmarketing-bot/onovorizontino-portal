// Conta uma página vista (sendBeacon do navegador). POST { p: caminho, r?: referrer (só na entrada) }.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { ehRobo, registrarVisita } from '@/lib/metricas';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let b: { p?: unknown; r?: unknown };
  try { b = JSON.parse(await req.text()); } catch { return new NextResponse(null, { status: 400 }); }
  const p = String(b.p ?? '').split('?')[0].slice(0, 200);
  if (!p.startsWith('/') || p.startsWith('/api') || p.startsWith('/admin')) return new NextResponse(null, { status: 204 });
  if (ehRobo(req)) return new NextResponse(null, { status: 204 });
  if (!(await dentroDoLimite(`visita:${idCliente(req)}`, 300, 600))) return new NextResponse(null, { status: 204 });
  try { await registrarVisita(req, p, typeof b.r === 'string' ? b.r.slice(0, 300) : null); } catch { /* métrica nunca derruba a página */ }
  return new NextResponse(null, { status: 204 });
}
