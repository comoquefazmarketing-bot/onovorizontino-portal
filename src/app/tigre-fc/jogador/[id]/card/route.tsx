// Card do torcedor: Story 1080×1920 (carta de jogo com foto, patente, XP e posição no ranking) e, com ?formato=og,
// a prévia do link do perfil (1200×630). Público: só o que o perfil já mostra (apelido ou primeiro nome + inicial).
import { NextRequest } from 'next/server';
import { cartaoPublico } from '@/lib/tigre-fc/perfis';
import { GOLD, CORTE, n, foto, hexagono, Hexagono, Faixas, fontes, story, previa, Rodape } from '@/lib/og/arte';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const origem = req.nextUrl.origin;
  const og = req.nextUrl.searchParams.get('formato') === 'og';
  const [c, f] = await Promise.all([cartaoPublico(id).catch(() => null), fontes(origem)]);
  if (!c) return og ? Response.redirect(`${origem}/tigre-fc/novorizontino-furia.png`, 302) : new Response('Não encontrado', { status: 404 });
  const img = await foto(c.avatar, origem);
  const chamada = c.posicao && c.posicao <= 3 ? 'Duvido me tirar do pódio!' : 'Duvido me passar!';

  if (og) {
    const hex = await hexagono(img, GOLD, 330);
    return previa(
      <div style={{ width: 1200, height: 630, display: 'flex', position: 'relative', overflow: 'hidden', background: '#050608', color: '#fff', fontFamily: 'Inter' }}>
        <Faixas largura={1200} topo={-70} inclinacao={-6} />
        <div style={{ position: 'absolute', left: -120, top: 120, width: 640, height: 640, borderRadius: 999, background: 'radial-gradient(circle, rgba(245,196,0,.25) 0%, rgba(245,196,0,0) 70%)', display: 'flex' }} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 460, paddingTop: 30 }}>
          <Hexagono nome={c.nome} png={hex} comFoto={Boolean(img)} tam={330} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1, paddingRight: 60, paddingTop: 20 }}>
          <span style={{ fontSize: 22, letterSpacing: 5, color: GOLD }}>CARTA DO TORCEDOR · TIGRE FC</span>
          <span style={{ fontFamily: 'Anton', fontSize: c.nome.length > 14 ? 74 : 92, lineHeight: 1.05, textTransform: 'uppercase', marginTop: 10 }}>{c.nome}</span>
          <span style={{ fontSize: 26, letterSpacing: 4, color: '#a1a1aa', textTransform: 'uppercase', marginTop: 6 }}>{`${c.rotulo} · NV ${c.nivel}`}</span>
          <div style={{ display: 'flex', marginTop: 28 }}>
            <Numero valor={n(c.xp)} rotulo="XP" />
            {c.posicao && <div style={{ display: 'flex', marginLeft: 40 }}><Numero valor={`#${c.posicao}`} rotulo={c.total ? `DE ${n(c.total)}` : 'NO RANKING'} /></div>}
          </div>
        </div>
        <Rodape chamada={chamada} endereco="onovorizontino.com.br/tigre-fc" />
      </div>,
      f,
    );
  }

  const hex = await hexagono(img, GOLD, 440);
  return story(
    <div style={{ width: 1080, height: 1920, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', overflow: 'hidden', background: '#050608', color: '#fff', fontFamily: 'Inter' }}>
      <Faixas largura={1080} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 150 }}>
        <span style={{ fontSize: 28, letterSpacing: 8, color: '#a1a1aa' }}>TEMPORADA 2027</span>
        <div style={{ display: 'flex', fontFamily: 'Anton', fontSize: 120, lineHeight: 1, marginTop: 14 }}>
          <span>CARTA DO</span><span style={{ color: GOLD, marginLeft: 26 }}>TORCEDOR</span>
        </div>
      </div>

      {/* a carta */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 860, marginTop: 60, padding: '70px 40px 60px', clipPath: CORTE(48),
        background: 'linear-gradient(180deg, rgba(245,196,0,.55) 0%, rgba(245,196,0,.12) 40%, #0b0b0b 100%)', borderTop: `12px solid ${GOLD}` }}>
        <Hexagono nome={c.nome} png={hex} comFoto={Boolean(img)} tam={440} />
        <span style={{ fontFamily: 'Anton', fontSize: c.nome.length > 14 ? 84 : 104, lineHeight: 1.05, textTransform: 'uppercase', marginTop: 34, textAlign: 'center' }}>{c.nome}</span>
        <span style={{ fontSize: 32, letterSpacing: 6, color: GOLD, textTransform: 'uppercase', marginTop: 8 }}>{`${c.rotulo} · NV ${c.nivel}`}</span>
        <div style={{ display: 'flex', width: '100%', marginTop: 50, borderTop: '2px solid rgba(255,255,255,.12)', paddingTop: 40 }}>
          <div style={{ display: 'flex', flex: 1, justifyContent: 'center' }}><Numero valor={n(c.xp)} rotulo="XP" grande /></div>
          {c.posicao && <div style={{ display: 'flex', flex: 1, justifyContent: 'center', borderLeft: '2px solid rgba(255,255,255,.12)' }}><Numero valor={`#${c.posicao}`} rotulo={c.total ? `DE ${n(c.total)}` : 'NO RANKING'} grande /></div>}
        </div>
      </div>

      <span style={{ fontFamily: 'Anton', fontSize: 92, color: GOLD, marginTop: 70, textTransform: 'uppercase' }}>{chamada}</span>
      <span style={{ fontSize: 34, color: '#d4d4d8', marginTop: 10 }}>Escala, crava o placar e sobe de patente. Grátis.</span>
      <Rodape chamada="Vem pro Tigre FC!" endereco="onovorizontino.com.br/tigre-fc" grande />
    </div>,
    f,
  );
}

function Numero({ valor, rotulo, grande }: { valor: string; rotulo: string; grande?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: grande ? 'center' : 'flex-start' }}>
      <span style={{ fontFamily: 'Anton', fontSize: grande ? 110 : 84, lineHeight: 1, color: GOLD }}>{valor}</span>
      <span style={{ fontSize: grande ? 28 : 22, letterSpacing: 4, color: '#a1a1aa', marginTop: 6 }}>{rotulo}</span>
    </div>
  );
}
