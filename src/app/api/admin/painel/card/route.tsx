// Card "em números" para Instagram e patrocinadores (PNG pronto para baixar).
// GET ?formato=feed|story&ig_views=&ig_seg= (números do Instagram digitados no painel, opcionais). Só admin.
import { NextRequest, NextResponse } from 'next/server';
import { ImageResponse } from 'next/og';
import { lerSessao, ehAdmin } from '@/lib/tigre-fc/sessao';
import { painel } from '@/lib/metricas';

export const dynamic = 'force-dynamic';
const fmt = (v: number) => v >= 10000 ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : v.toLocaleString('pt-BR');
const GOLD = '#F5C400';

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s || !ehAdmin(s.email)) return NextResponse.json({ ok: false }, { status: 403 });
  const q = req.nextUrl.searchParams;
  const story = q.get('formato') === 'story';
  const W = 1080, H = story ? 1920 : 1350;
  const origem = req.nextUrl.origin;
  const [d, anton, inter, logo] = await Promise.all([
    painel(),
    fetch(`${origem}/fonts/Anton-Regular.ttf`).then((r) => r.arrayBuffer()),
    fetch(`${origem}/fonts/Inter-Bold.otf`).then((r) => r.arrayBuffer()),
    fetch(`${origem}/img/tigre-fc-icone.png`).then((r) => r.arrayBuffer()).then((b) => `data:image/png;base64,${Buffer.from(b).toString('base64')}`).catch(() => null),
  ]);
  const igViews = Number(q.get('ig_views') || 0), igSeg = Number(q.get('ig_seg') || 0);
  const dataBR = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric' });
  const blocos: [string, string][] = [
    [fmt(d.jogadores.total), 'torcedores no Tigre FC'],
    [`+${fmt(d.jogadores.semana)}`, 'novos jogadores em 7 dias'],
    [fmt(d.visitas.semana.unicos), 'visitantes no portal em 7 dias'],
    [fmt(d.visitas.semana.pv), 'páginas vistas em 7 dias'],
    [fmt(d.total.xp), 'XP conquistado pela torcida'],
    [fmt(d.total.leituras), 'matérias lidas até o fim'],
  ];
  if (igViews) blocos.push([fmt(igViews), 'visualizações no Instagram (30 dias)']);
  if (igSeg) blocos.push([fmt(igSeg), 'seguidores no @o_novorizontino']);
  if (d.proxima) blocos.push([fmt(d.proxima.escalados), `já escalados para ${d.proxima.mando === 'casa' ? 'FURIA Novorizontino x ' : ''}${d.proxima.adversario}${d.proxima.mando === 'casa' ? '' : ' x FURIA Novorizontino'}`]);

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: 'flex', flexDirection: 'column', padding: story ? '110px 70px' : '70px 64px', color: '#F6F1E4',
        backgroundColor: '#0D0B07', backgroundImage: 'radial-gradient(circle at 80% 15%, rgba(245,196,0,0.28), rgba(13,11,7,0) 55%), radial-gradient(circle at 10% 95%, rgba(245,196,0,0.16), rgba(13,11,7,0) 50%)', fontFamily: 'Inter' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          {logo && <img src={logo} width={96} height={96} style={{ borderRadius: 48 }} />}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 26, color: GOLD, letterSpacing: 4 }}>PORTAL O NOVORIZONTINO · TIGRE FC</div>
            <div style={{ fontSize: 22, color: '#BFB8A3' }}>{`Atualizado em ${dataBR}`}</div>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: story ? 60 : 36 }}>
          <div style={{ fontFamily: 'Anton', fontSize: story ? 130 : 112, lineHeight: 1 }}>A TORCIDA</div>
          <div style={{ fontFamily: 'Anton', fontSize: story ? 130 : 112, lineHeight: 1, color: GOLD }}>EM NÚMEROS</div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: story ? 60 : 34 }}>
          {blocos.map(([v, r], i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', width: (W - (story ? 140 : 128) - 20) / 2, padding: '22px 26px',
              backgroundColor: i === 0 ? GOLD : 'rgba(255,255,255,0.06)', borderTop: `6px solid ${GOLD}`, borderRadius: 18 }}>
              <div style={{ fontFamily: 'Anton', fontSize: story ? 92 : 78, lineHeight: 1.05, color: i === 0 ? '#0D0B07' : GOLD }}>{v}</div>
              <div style={{ fontSize: 24, marginTop: 6, color: i === 0 ? '#2B2618' : '#E8E2D0' }}>{r}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', marginTop: 'auto', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 28, color: GOLD }}>onovorizontino.com.br/tigre-fc</div>
            <div style={{ fontSize: 20, color: '#9A937E' }}>{`Dados do próprio portal e do jogo${igViews || igSeg ? ' · Instagram: Metricool' : ''}`}</div>
          </div>
          <div style={{ fontSize: 22, color: '#9A937E' }}>@o_novorizontino</div>
        </div>
      </div>
    ),
    { width: W, height: H, fonts: [{ name: 'Anton', data: anton, weight: 400 }, { name: 'Inter', data: inter, weight: 700 }],
      headers: { 'Content-Disposition': `attachment; filename="tigre-fc-em-numeros-${story ? 'story' : 'feed'}.png"`, 'Cache-Control': 'no-store' } },
  );
}
