// Patrocinador ativo de um espaço da página. GET ?espaco=mercado-torcida
import { NextRequest, NextResponse } from 'next/server';
import { ehEspaco, patrocinadorDoEspaco } from '@/lib/patrocinio';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const espaco = req.nextUrl.searchParams.get('espaco') ?? '';
  if (!ehEspaco(espaco)) return NextResponse.json({ patrocinador: null }, { status: 400 });
  try {
    const p = await patrocinadorDoEspaco(espaco);
    return NextResponse.json(
      { patrocinador: p ? { id: p.id, nome: p.nome, logo: p.logo, temLink: Boolean(p.link) } : null },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } });
  } catch {
    return NextResponse.json({ patrocinador: null });
  }
}
