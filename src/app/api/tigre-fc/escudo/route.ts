// Escudo de um clube: ?c=<nome>. Arquivo local se houver; senão busca na TheSportsDB (cache de 30 dias no Redis)
// e serve a imagem pela mesma origem (as artes de compartilhar conseguem desenhar). &info=1 mostra qual time foi escolhido.
import { NextRequest, NextResponse } from 'next/server';
import { kv, kvDisponivel } from '@/lib/kv';
import { slugClube, LOCAIS, BUSCA, escolherTime } from '@/lib/tigre-fc/escudos';

export const dynamic = 'force-dynamic';
const CHAVES = [process.env.THESPORTSDB_KEY, '123', '3'].filter(Boolean) as string[];
const DIA = 86400;

async function resolver(slug: string): Promise<{ url: string; time: string } | null> {
  const ck = `tfc:escudo:v1:${slug}`;
  if (kvDisponivel) {
    try { const c = (await kv(['GET', ck])) as string | null; if (c) return c === '-' ? null : JSON.parse(c); } catch { /* sem cache */ }
  }
  const termo = BUSCA[slug]?.termo ?? slug.replace(/-/g, ' ');
  let achado: { url: string; time: string } | null = null;
  for (const chave of CHAVES) {
    try {
      const r = await fetch(`https://www.thesportsdb.com/api/v1/json/${chave}/searchteams.php?t=${encodeURIComponent(termo)}`, {
        headers: { 'User-Agent': 'onovorizontino.com.br (Tigre FC)' }, signal: AbortSignal.timeout(5000), cache: 'no-store',
      });
      if (!r.ok) continue;
      const d = (await r.json()) as { teams?: Record<string, string | null>[] | null };
      const t = escolherTime(d.teams ?? [], slug);
      const badge = t?.strBadge || t?.strTeamBadge;
      if (t && badge) { achado = { url: badge, time: t.strTeam ?? termo }; break; }
    } catch { /* tenta a próxima chave */ }
  }
  if (kvDisponivel) { try { await kv(['SET', ck, achado ? JSON.stringify(achado) : '-', 'EX', achado ? 30 * DIA : DIA]); } catch { /* ok */ } }
  return achado;
}

export async function GET(req: NextRequest) {
  const nome = (req.nextUrl.searchParams.get('c') ?? '').slice(0, 60);
  const slug = slugClube(nome);
  if (!slug) return new NextResponse(null, { status: 400 });
  const info = req.nextUrl.searchParams.get('info') === '1';

  if (LOCAIS[slug]) {
    if (info) return NextResponse.json({ clube: nome, fonte: 'arquivo local', arquivo: LOCAIS[slug] });
    return NextResponse.redirect(new URL(LOCAIS[slug], req.url), { headers: { 'Cache-Control': 'public, max-age=86400' } });
  }
  const r = await resolver(slug);
  if (info) return NextResponse.json({ clube: nome, fonte: r ? 'TheSportsDB' : 'não encontrado', time: r?.time ?? null, imagem: r?.url ?? null });
  if (!r) return new NextResponse(null, { status: 404, headers: { 'Cache-Control': 'public, max-age=3600' } });
  try {
    const img = await fetch(`${r.url}/small`, { signal: AbortSignal.timeout(6000) }).then((x) => (x.ok ? x : fetch(r.url, { signal: AbortSignal.timeout(6000) })));
    const tipo = img.headers.get('content-type') ?? '';
    if (!img.ok || !tipo.startsWith('image/')) return new NextResponse(null, { status: 404 });
    return new NextResponse(await img.arrayBuffer(), {
      headers: { 'Content-Type': tipo, 'Cache-Control': 'public, max-age=604800, s-maxage=2592000, stale-while-revalidate=86400' },
    });
  } catch {
    return new NextResponse(null, { status: 504 });
  }
}
