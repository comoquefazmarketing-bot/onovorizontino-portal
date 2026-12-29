// Evento da GR Imports: POST { evento, local, pagina, segundos, carga }, via sendBeacon ou fetch keepalive. Grava em gr_imports_eventos.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { ehRobo } from '@/lib/patrocinio';
import { GR_EVENTOS, GR_LOCAIS, GR_MAX_SEGUNDOS, registrarGr, type GrEvento, type GrLocal } from '@/lib/gr-imports';

export const dynamic = 'force-dynamic';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9-]{1,160}$/;

export async function POST(req: NextRequest) {
  let b: Record<string, unknown>;
  try { b = JSON.parse((await req.text()).slice(0, 1000)) ?? {}; } catch { return new NextResponse(null, { status: 400 }); }
  const evento = b.evento as GrEvento, local = b.local as GrLocal;
  const carga = UUID.test(String(b.carga ?? '')) ? String(b.carga) : null;
  const pagina = SLUG.test(String(b.pagina ?? '')) ? String(b.pagina) : null;
  if (!GR_EVENTOS.includes(evento) || !GR_LOCAIS.includes(local) || (evento === 'impressao' && !carga)) return new NextResponse(null, { status: 400 });
  // Só produção grava: visita em prévia não pode sujar os números da GR
  if (ehRobo(req) || (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production')) return new NextResponse(null, { status: 204 });
  const seg = Math.min(GR_MAX_SEGUNDOS, Math.max(0, Math.round(Number(b.segundos) || 0)));
  try {
    if (!(await dentroDoLimite(`gr:${idCliente(req)}`, 200, 600))) return new NextResponse(null, { status: 429 });
    await registrarGr(evento, local, pagina, seg, carga);
  } catch (e) { console.error('[gr-evento]', String((e as Error)?.message ?? e).slice(0, 200)); /* métrica nunca atrapalha o leitor */ }
  return new NextResponse(null, { status: 204 });
}
