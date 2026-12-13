// Impressão de patrocínio: o navegador avisa quando o espaço ficou ao menos 50% visível por 1 s.
// POST { p: patrocinador, e: espaco } (via sendBeacon). Cliques são contados em /api/patrocinio/ir.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { chaveValida, ehEspaco, ehRobo, existe, registrar } from '@/lib/patrocinio';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let b: { p?: unknown; e?: unknown };
  try { b = JSON.parse(await req.text()); } catch { return new NextResponse(null, { status: 400 }); }
  const p = String(b.p ?? ''), e = String(b.e ?? '');
  if (!chaveValida(p) || !ehEspaco(e)) return new NextResponse(null, { status: 400 });
  if (ehRobo(req)) return new NextResponse(null, { status: 204 });
  if (!(await dentroDoLimite(`patro:${idCliente(req)}`, 200, 600))) return new NextResponse(null, { status: 429 });
  try {
    if (!(await existe(p))) return new NextResponse(null, { status: 404 });
    await registrar(req, p, e, 'impressao');
  } catch { /* métrica nunca derruba a página */ }
  return new NextResponse(null, { status: 204 });
}
