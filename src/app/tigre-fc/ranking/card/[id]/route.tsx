// Card de compartilhar a posição no Ranking da Torcida (story 1080×1920): posição gigante, patente, XP e
// quantos torcedores estão na disputa. Público: só usa o que o ranking já mostra (primeiro nome + inicial).
import { NextRequest } from 'next/server';
import { ImageResponse } from 'next/og';
import { minhaPosicaoXp } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';
const GOLD = '#F5C400';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = UUID.test(id) ? await minhaPosicaoXp(id).catch(() => null) : null;
  const origem = req.nextUrl.origin;
  const [anton, inter] = await Promise.all([
    fetch(`${origem}/fonts/Anton-Regular.ttf`).then((r) => r.arrayBuffer()),
    fetch(`${origem}/fonts/Inter-Bold.otf`).then((r) => r.arrayBuffer()),
  ]);
  const temPos = Boolean(p && 'nome' in p && p.posicao);
  const pos = temPos ? `#${p!.posicao}` : '#?';
  const nome = (temPos && 'nome' in p! ? p!.nome : 'Torcedor do Tigre') as string;
  const patente = (temPos && 'patente' in p! ? p!.patente : '') as string;
  const nivel = (temPos && 'nivel' in p! ? p!.nivel : 0) as number;
  const xp = (temPos && 'xp' in p! ? p!.xp : 0) as number;
  const total = p?.total ?? 0;
  const tamPos = pos.length >= 5 ? 300 : pos.length === 4 ? 360 : 420;
  const top = temPos && p!.posicao! <= 3;

  return new ImageResponse(
    (
      <div style={{ width: 1080, height: 1920, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(170deg, #050505 0%, #0b0b0b 50%, #221a00 100%)', color: '#fff', fontFamily: 'Inter' }}>
        {/* faixas do manto */}
        <div style={{ position: 'absolute', left: -200, top: 1100, width: 1600, height: 90, background: GOLD, transform: 'rotate(-14deg)', display: 'flex' }} />
        <div style={{ position: 'absolute', left: -200, top: 1240, width: 1600, height: 26, background: GOLD, opacity: 0.5, transform: 'rotate(-14deg)', display: 'flex' }} />
        <div style={{ position: 'absolute', left: -200, top: 1300, width: 1600, height: 8, background: '#fff', opacity: 0.25, transform: 'rotate(-14deg)', display: 'flex' }} />
        {/* garra ao fundo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${origem}/img/garra-logo.png`} width={900} height={900} style={{ position: 'absolute', right: -260, top: 180, opacity: 0.06 }} alt="" />

        <div style={{ display: 'flex', flexDirection: 'column', padding: '150px 90px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ width: 16, height: 70, background: GOLD, display: 'flex' }} />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 34, color: GOLD, letterSpacing: 6 }}>TIGRE FC · TEMPORADA 2027</span>
              <span style={{ fontSize: 30, color: '#9ca3af', letterSpacing: 4 }}>RANKING DA TORCIDA</span>
            </div>
          </div>

          <span style={{ marginTop: 90, fontSize: 40, color: '#d4d4d8', letterSpacing: 3 }}>{top ? 'NO PÓDIO DA TORCIDA' : 'MINHA POSIÇÃO'}</span>
          <span style={{ fontFamily: 'Anton', fontSize: tamPos, lineHeight: 1, color: GOLD, marginTop: 10, textShadow: '0 0 60px rgba(245,196,0,.35)' }}>{pos}</span>
          {total > 0 && <span style={{ fontSize: 44, color: '#fff', marginTop: 10 }}>{`de ${total.toLocaleString('pt-BR')} torcedores`}</span>}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', position: 'absolute', left: 90, right: 90, top: 1400 }}>
          <span style={{ fontFamily: 'Anton', fontSize: 110, lineHeight: 1, textTransform: 'uppercase' }}>{nome}</span>
          <div style={{ display: 'flex', gap: 24, marginTop: 30 }}>
            {patente && (
              <div style={{ display: 'flex', background: GOLD, color: '#000', padding: '12px 26px', fontSize: 36 }}>{`${patente.toUpperCase()} · NV ${nivel}`}</div>
            )}
            <div style={{ display: 'flex', border: '3px solid rgba(255,255,255,.35)', padding: '10px 26px', fontSize: 36 }}>{`${xp.toLocaleString('pt-BR')} XP`}</div>
          </div>
          <span style={{ marginTop: 70, fontSize: 40, color: GOLD }}>Duvido me passar!</span>
          <span style={{ marginTop: 14, fontSize: 32, color: '#a1a1aa' }}>onovorizontino.com.br/tigre-fc · grátis, não é aposta</span>
        </div>
      </div>
    ),
    {
      width: 1080, height: 1920,
      fonts: [{ name: 'Anton', data: anton, weight: 400 }, { name: 'Inter', data: inter, weight: 700 }],
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    },
  );
}
