// Evento de patrocinador: POST { sponsor, event_type, placement, visible_seconds, carga }, via sendBeacon ou fetch keepalive.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { ehRobo } from '@/lib/patrocinio';
import { EVENTOS, LOCAIS, MAX_SEGUNDOS, PATROCINADORES, registrarEvento, type Evento, type Local } from '@/lib/sponsor';

export const dynamic = 'force-dynamic';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: NextRequest) {
  let b: Record<string, unknown>;
  try { b = JSON.parse((await req.text()).slice(0, 1000)) ?? {}; } catch { return new NextResponse(null, { status: 400 }); }
  const sponsor = String(b.sponsor ?? 'bonani'), tipo = b.event_type as Evento, local = b.placement as Local;
  const carga = UUID.test(String(b.carga ?? '')) ? String(b.carga) : null;
  if (!PATROCINADORES.includes(sponsor) || !EVENTOS.includes(tipo) || !LOCAIS.includes(local) || (tipo === 'impression' && !carga)) return new NextResponse(null, { status: 400 });
  if (ehRobo(req)) return new NextResponse(null, { status: 204 });
  const seg = Math.min(MAX_SEGUNDOS, Math.max(0, Math.round(Number(b.visible_seconds) || 0)));
  try {
    if (!(await dentroDoLimite(`sponsor:${idCliente(req)}`, 200, 600))) return new NextResponse(null, { status: 429 });
    await registrarEvento(sponsor, tipo, local, seg, carga);
  } catch (e) { console.error('[sponsor-track]', String((e as Error)?.message ?? e).slice(0, 200)); /* métrica nunca atrapalha o torcedor */ }
  return new NextResponse(null, { status: 204 });
}
