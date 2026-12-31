// PrÃ©via do link das pÃ¡ginas do Tigre FC sem arte prÃ³pria (1200Ã—630, JPEG leve): chamada do jogo, escudos e
// quantos torcedores jÃ¡ estÃ£o na disputa. ?tema=escalar muda a chamada para a escalaÃ§Ã£o da rodada.
import { NextRequest } from 'next/server';
import sharp from 'sharp';
import { minhaPosicaoXp } from '@/lib/tigre-fc/jogador';
import { GOLD, n, Faixas, fontes, previa, Rodape } from '@/lib/og/arte';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(req: NextRequest) {
  const origem = req.nextUrl.origin;
  const escalar = req.nextUrl.searchParams.get('tema') === 'escalar';
  const [f, total, escudos] = await Promise.all([
    fontes(origem),
    minhaPosicaoXp('00000000-0000-0000-0000-000000000000').then((r) => r?.total ?? 0).catch(() => 0),
    fetch(`${origem}/tigre-fc/novorizontino-furia.png`).then((r) => r.arrayBuffer())
      .then((b) => sharp(Buffer.from(b)).extract({ left: 260, top: 190, width: 760, height: 340 }).resize(456, 204).png().toBuffer())
      .then((b) => `data:image/png;base64,${b.toString('base64')}`).catch(() => null),
  ]);

  return previa(
    <div style={{ width: 1200, height: 630, display: 'flex', position: 'relative', overflow: 'hidden', background: '#050608', color: '#fff', fontFamily: 'Inter' }}>
      <Faixas largura={1200} topo={-70} inclinacao={-6} />
      <div style={{ position: 'absolute', right: -120, top: 80, width: 700, height: 700, borderRadius: 999, background: 'radial-gradient(circle, rgba(245,196,0,.22) 0%, rgba(245,196,0,0) 70%)', display: 'flex' }} />
      <div style={{ display: 'flex', flexDirection: 'column', width: 680, padding: '100px 0 0 60px' }}>
        <span style={{ fontSize: 22, letterSpacing: 5, color: GOLD }}>{escalar ? 'TIGRE FC Â· RODADA' : 'TIGRE FC Â· TEMPORADA 2027'}</span>
        <span style={{ fontFamily: 'Anton', fontSize: 104, lineHeight: 1, marginTop: 14 }}>{escalar ? 'ESCALA' : 'O FANTASY'}</span>
        <span style={{ fontFamily: 'Anton', fontSize: 104, lineHeight: 1, color: GOLD }}>{escalar ? 'SEU TIGRE' : 'DO TIGRE'}</span>
        <span style={{ fontSize: 30, color: '#d4d4d8', marginTop: 20, lineHeight: 1.3 }}>Escala, crava o placar e sobe de patente. GrÃ¡tis, nÃ£o Ã© aposta.</span>
        {total > 0 && <span style={{ fontSize: 24, letterSpacing: 3, color: '#a1a1aa', marginTop: 18 }}>{`${n(total)} TORCEDORES NA DISPUTA`}</span>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, paddingRight: 30 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {escudos && <img src={escudos} width={456} height={204} alt="" />}
      </div>
      <Rodape chamada={escalar ? 'Duvido vocÃª cravar o placar!' : 'Vem pro Tigre FC!'} endereco="onovorizontino.com.br/tigre-fc" />
    </div>,
    f,
  );
}
