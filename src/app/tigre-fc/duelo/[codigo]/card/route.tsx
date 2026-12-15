// Prévia do link do duelo (1200×630, JPEG leve): cartaz "A x B" com as fotos em hexágono, patentes e a rodada.
// Público: só o que a tela do duelo já mostra (apelido ou primeiro nome + inicial).
import { NextRequest } from 'next/server';
import { buscarDuelo, type Lado } from '@/lib/tigre-fc/duelos';
import { GOLD, PRATA, foto, hexagono, Hexagono, Faixas, fontes, previa, Rodape } from '@/lib/og/arte';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(req: NextRequest, { params }: { params: Promise<{ codigo: string }> }) {
  const { codigo } = await params;
  const origem = req.nextUrl.origin;
  const [d, f] = await Promise.all([buscarDuelo(codigo).catch(() => null), fontes(origem)]);
  if (!d || d.status === 'cancelado') return Response.redirect(`${origem}/tigre-fc/quem-e-og.png`, 302);
  const encerrado = d.status === 'encerrado';
  const [fa, fb] = await Promise.all([foto(d.desafiante.avatar, origem), foto(d.desafiado?.avatar, origem)]);
  const corA = encerrado && d.vencedorId && d.vencedorId !== d.desafiante.id ? PRATA : GOLD;
  const corB = encerrado && d.vencedorId && d.vencedorId !== d.desafiado?.id ? PRATA : GOLD;
  const [ha, hb] = await Promise.all([hexagono(fa, corA, 230), hexagono(fb, corB, 230)]);
  const jogo = d.partida.mando === 'fora' ? `${d.partida.adversario} x Novorizontino` : `Novorizontino x ${d.partida.adversario}`;
  const chamada = encerrado
    ? d.vencedorId ? `${d.vencedorId === d.desafiante.id ? d.desafiante.nome : d.desafiado?.nome ?? ''} venceu. Revanche?` : 'Deu empate. Revanche?'
    : d.status === 'aberto' ? 'Aceita o desafio?' : 'Valendo! Quem fizer mais pontos vence.';

  const lado = (l: Lado | null, png: string, comFoto: boolean, venceu: boolean) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 400 }}>
      <Hexagono nome={l?.nome ?? '?'} png={png} comFoto={comFoto} tam={230} />
      <span style={{ fontFamily: 'Anton', fontSize: (l?.nome.length ?? 0) > 13 ? 42 : 54, lineHeight: 1.05, textTransform: 'uppercase', marginTop: 16, color: venceu ? GOLD : '#fff', textAlign: 'center' }}>{l ? l.nome : 'VOCÊ?'}</span>
      <span style={{ fontSize: 22, letterSpacing: 3, color: '#a1a1aa', textTransform: 'uppercase', marginTop: 4 }}>{l ? `${l.patente} · NV ${l.nivel}` : 'Aceita e escala'}</span>
      {encerrado && l && l.pontos !== null && <span style={{ fontFamily: 'Anton', fontSize: 46, color: venceu ? GOLD : '#d4d4d8', marginTop: 6 }}>{`${l.pontos} PTS`}</span>}
    </div>
  );

  return previa(
    <div style={{ width: 1200, height: 630, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', overflow: 'hidden', background: '#050608', color: '#fff', fontFamily: 'Inter' }}>
      <Faixas largura={1200} topo={-70} inclinacao={-6} />
      <div style={{ position: 'absolute', left: 300, top: 100, width: 600, height: 600, borderRadius: 999, background: 'radial-gradient(circle, rgba(239,68,68,.22) 0%, rgba(239,68,68,0) 70%)', display: 'flex' }} />
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 62, fontSize: 22, letterSpacing: 5, color: '#fca5a5', border: '2px solid rgba(239,68,68,.5)', background: 'rgba(239,68,68,.1)', padding: '6px 16px' }}>
        <span>{`DUELO · RODADA ${d.partida.rodada} · ${jogo.toUpperCase()}`}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 22 }}>
        {lado(d.desafiante, ha, Boolean(fa), encerrado && d.vencedorId === d.desafiante.id)}
        <span style={{ fontFamily: 'Anton', fontSize: 130, color: GOLD, margin: '0 10px', marginTop: -60 }}>X</span>
        {lado(d.desafiado, hb, Boolean(fb), Boolean(encerrado && d.desafiado && d.vencedorId === d.desafiado.id))}
      </div>
      <Rodape chamada={chamada} endereco="onovorizontino.com.br/tigre-fc" />
    </div>,
    f,
  );
}
