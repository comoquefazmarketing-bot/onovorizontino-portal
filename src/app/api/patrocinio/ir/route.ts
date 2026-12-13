// Clique em patrocínio: conta e redireciona para o site do patrocinador (com UTM).
// GET ?p=patrocinador&e=espaco. O destino vem do cadastro, nunca da URL.
import { NextRequest, NextResponse } from 'next/server';
import { dentroDoLimite, idCliente } from '@/lib/seguranca';
import { chaveValida, comUtm, destino, ehEspaco, ehRobo, registrar } from '@/lib/patrocinio';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams.get('p') ?? '', e = req.nextUrl.searchParams.get('e') ?? '';
  const casa = new URL('/', req.nextUrl.origin);
  if (!chaveValida(p) || !ehEspaco(e)) return NextResponse.redirect(casa, 302);
  let alvo: string | null = null;
  try {
    const link = await destino(p);
    alvo = link ? comUtm(link, e) : null;
    if (alvo && !ehRobo(req) && (await dentroDoLimite(`patro-clique:${idCliente(req)}`, 60, 600))) await registrar(req, p, e, 'clique');
  } catch { /* segue para o destino mesmo sem registrar */ }
  const r = NextResponse.redirect(alvo ?? casa, 302);
  r.headers.set('Cache-Control', 'no-store');
  r.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return r;
}
