// Prévia do link de convite da liga (1200×630, JPEG leve): escudo, nome da liga e os 3 primeiros.
// Público: só o que a liga já mostra (apelido ou primeiro nome + inicial).
import { NextRequest } from 'next/server';
import sharp from 'sharp';
import { ligaPorCodigo, rankingLiga } from '@/lib/tigre-fc/rodada';
import { GOLD, CORES_PODIO, CORTE, n, foto, hexagono, Hexagono, Faixas, fontes, previa, Rodape } from '@/lib/og/arte';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(req: NextRequest, { params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const origem = req.nextUrl.origin;
  const [liga, f] = await Promise.all([ligaPorCodigo(codigo).catch(() => null), fontes(origem)]);
  if (!liga) return Response.redirect(`${origem}/tigre-fc/novorizontino-furia.png`, 302);
  const ranking = (await rankingLiga(liga.id).catch(() => [])).slice(0, 3);
  const comPontos = ranking.some((r) => r.rodadas > 0);
  const [escudoBuf, fotos] = await Promise.all([
    foto(liga.patrocinador?.logo ?? `/tigre-fc/avatares/${liga.escudo}.webp`, origem),
    Promise.all(ranking.map((r) => foto(r.avatar, origem))),
  ]);
  const escudo = escudoBuf ? await sharp(escudoBuf).resize(230, 230, { fit: 'cover' }).png().toBuffer().then((b) => `data:image/png;base64,${b.toString('base64')}`).catch(() => null) : null;
  const hexes = await Promise.all(ranking.map((_, i) => hexagono(fotos[i], CORES_PODIO[i], 92)));

  return previa(
    <div style={{ width: 1200, height: 630, display: 'flex', position: 'relative', overflow: 'hidden', background: '#050608', color: '#fff', fontFamily: 'Inter' }}>
      <Faixas largura={1200} topo={-70} inclinacao={-6} />
      <div style={{ display: 'flex', flexDirection: 'column', width: ranking.length ? 600 : 1100, padding: '96px 0 0 60px' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {escudo
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={escudo} width={150} height={150} style={{ borderRadius: 28, border: `4px solid ${GOLD}` }} alt="" />
            : <div style={{ width: 150, height: 150, borderRadius: 28, border: `4px solid ${GOLD}`, display: 'flex' }} />}
          <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 26 }}>
            <span style={{ fontSize: 22, letterSpacing: 5, color: GOLD }}>{liga.tipo === 'patrocinada' ? 'LIGA OFICIAL · TIGRE FC' : 'LIGA PRIVADA · TIGRE FC'}</span>
            <span style={{ fontSize: 26, letterSpacing: 3, color: '#a1a1aa', marginTop: 8 }}>{`${n(liga.membros)} ${liga.membros === 1 ? 'TORCEDOR' : 'TORCEDORES'}`}</span>
          </div>
        </div>
        <span style={{ fontFamily: 'Anton', fontSize: liga.nome.length > 18 ? 66 : 84, lineHeight: 1.05, textTransform: 'uppercase', marginTop: 30, maxWidth: ranking.length ? 520 : 1000 }}>{liga.nome}</span>
        <span style={{ fontSize: 28, color: '#d4d4d8', marginTop: 14 }}>Entra na liga e prova que você entende de Tigre.</span>
      </div>

      {ranking.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 560, paddingRight: 50, marginTop: 10 }}>
          {ranking.map((l, i) => (
            <div key={l.id} style={{ display: 'flex', alignItems: 'center', height: 118, marginBottom: 14, padding: '0 22px 0 18px', clipPath: CORTE(18),
              background: i === 0 ? 'linear-gradient(90deg, rgba(245,196,0,.35) 0%, #121214 70%)' : '#121214', borderLeft: `8px solid ${CORES_PODIO[i]}` }}>
              <span style={{ width: 46, fontFamily: 'Anton', fontSize: 54, color: CORES_PODIO[i] }}>{String(l.posicao)}</span>
              <Hexagono nome={l.nome} png={hexes[i]} comFoto={Boolean(fotos[i])} tam={92} />
              <span style={{ flex: 1, marginLeft: 16, fontFamily: 'Anton', fontSize: l.nome.length > 14 ? 28 : 34, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: 230 }}>{l.nome}</span>
              <span style={{ fontFamily: 'Anton', fontSize: 36, marginLeft: 12, whiteSpace: 'nowrap', color: i === 0 ? GOLD : '#fff' }}>{comPontos ? `${n(l.pontos)} PTS` : `${n(l.xp ?? 0)} XP`}</span>
            </div>
          ))}
        </div>
      )}
      <Rodape chamada="Bora pra liga!" endereco="onovorizontino.com.br/tigre-fc" />
    </div>,
    f,
  );
}
