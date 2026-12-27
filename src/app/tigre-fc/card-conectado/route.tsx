// Card do story da missão "Torcedor conectado" (1080×1920) do torcedor logado. Só o que o perfil público já mostra:
// apelido (ou primeiro nome + inicial), foto e patente. O celular nunca entra na arte.
import { NextRequest } from 'next/server';
import { lerSessao } from '@/lib/tigre-fc/sessao';
import { cartaoPublico } from '@/lib/tigre-fc/perfis';
import { GOLD, CORTE, foto, hexagono, Hexagono, Faixas, fontes, story, Rodape } from '@/lib/og/arte';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function GET(req: NextRequest) {
  const s = lerSessao(req);
  if (!s) return new Response('Entre no Tigre FC', { status: 401 });
  const origem = req.nextUrl.origin;
  const [c, f] = await Promise.all([cartaoPublico(s.uid).catch(() => null), fontes(origem)]);
  if (!c) return new Response('Não encontrado', { status: 404 });
  const hex = await hexagono(await foto(c.avatar, origem), GOLD, 420);
  const resp = story(
    <div style={{ width: 1080, height: 1920, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', overflow: 'hidden', background: '#050608', color: '#fff', fontFamily: 'Inter' }}>
      <Faixas largura={1080} />
      <div style={{ position: 'absolute', left: 140, top: 560, width: 800, height: 800, borderRadius: 999, background: 'radial-gradient(circle, rgba(245,196,0,.28) 0%, rgba(245,196,0,0) 70%)', display: 'flex' }} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 170 }}>
        <span style={{ fontSize: 30, letterSpacing: 8, color: GOLD }}>MISSÃO CUMPRIDA · TIGRE FC</span>
        <span style={{ fontFamily: 'Anton', fontSize: 150, lineHeight: 1, marginTop: 20 }}>TORCEDOR</span>
        <span style={{ fontFamily: 'Anton', fontSize: 150, lineHeight: 1, color: GOLD }}>CONECTADO</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 820, marginTop: 70, padding: '60px 40px 56px', clipPath: CORTE(44),
        background: 'linear-gradient(180deg, rgba(245,196,0,.5) 0%, rgba(245,196,0,.1) 45%, #0b0b0b 100%)', borderTop: `12px solid ${GOLD}` }}>
        <Hexagono nome={c.nome} png={hex} comFoto={Boolean(c.avatar)} tam={420} />
        <span style={{ fontFamily: 'Anton', fontSize: c.nome.length > 14 ? 80 : 100, lineHeight: 1.05, textTransform: 'uppercase', marginTop: 30, textAlign: 'center' }}>{c.nome}</span>
        <span style={{ fontSize: 30, letterSpacing: 6, color: GOLD, textTransform: 'uppercase', marginTop: 8 }}>{`${c.rotulo} · NV ${c.nivel}`}</span>
        <span style={{ fontFamily: 'Anton', fontSize: 120, color: GOLD, marginTop: 30 }}>+100 XP</span>
      </div>
      <span style={{ fontSize: 38, color: '#d4d4d8', marginTop: 60, textAlign: 'center', width: 900 }}>Recebo as notícias do Tigre antes de todo mundo.</span>
      <Rodape chamada="E você, já se conectou?" endereco="onovorizontino.com.br/tigre-fc" grande />
    </div>,
    f,
  );
  resp.headers.set('Cache-Control', 'private, no-store');
  return resp;
}
