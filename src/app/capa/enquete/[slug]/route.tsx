// Card da enquete da matéria: Story 1080×1920 (padrão) ou prévia 1200×630 (?formato=og), com a pergunta,
// as barras de porcentagem e o total de votos, sobre a capa da matéria. ?voto=N marca a opção de quem compartilha.
// Só dados públicos: o resultado agregado da enquete, sem nenhum dado de quem votou.
import { NextRequest } from 'next/server';
import sharp from 'sharp';
import { getMateriaEstatica } from '@/data/materias-estaticas';
import { resultado } from '@/lib/enquetes';
import { GOLD, n, Faixas, fontes, story, previa, Rodape } from '@/lib/og/arte';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/** Capa da matéria escurecida (o gerador de imagem não lê WebP: passa pelo sharp). */
async function fundo(caminho: string | undefined | null, origem: string, w: number, h: number) {
  if (!caminho) return null;
  try {
    const url = caminho.startsWith('/') ? `${origem}${caminho}` : /^https:\/\//.test(caminho) ? caminho : null;
    if (!url) return null;
    const r = await fetch(url, { signal: AbortSignal.timeout(4000), cache: 'force-cache' });
    if (!r.ok) return null;
    const b = await sharp(Buffer.from(await r.arrayBuffer())).resize(w, h, { fit: 'cover', position: 'top' }).modulate({ brightness: 0.45 }).jpeg({ quality: 78 }).toBuffer();
    return `data:image/jpeg;base64,${b.toString('base64')}`;
  } catch { return null; }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const origem = req.nextUrl.origin;
  const og = req.nextUrl.searchParams.get('formato') === 'og';
  const m = getMateriaEstatica(slug);
  if (!m?.enquete) return new Response('Não encontrado', { status: 404 });
  const { pergunta, opcoes } = m.enquete;
  const votoBruto = Number(req.nextUrl.searchParams.get('voto'));
  const meu = Number.isInteger(votoBruto) && votoBruto >= 0 && votoBruto < opcoes.length ? votoBruto : null;
  const [r, f, capa] = await Promise.all([
    resultado(slug, opcoes.length, null).catch(() => ({ votos: opcoes.map(() => 0), total: 0 })),
    fontes(origem),
    og ? fundo(m.imagem_capa, origem, 1200, 630) : fundo(m.capa_mobile ?? m.imagem_capa, origem, 1080, 1920),
  ]);
  const pct = (i: number) => (r.total ? Math.round((r.votos[i] / r.total) * 100) : 0);
  const lider = r.total ? r.votos.indexOf(Math.max(...r.votos)) : -1;
  const votos = `${n(r.total)} ${r.total === 1 ? 'VOTO' : 'VOTOS'}`;

  const barras = (alt: number, fonte: number, gap: number) => opcoes.map((o, i) => {
    const destaque = i === lider;
    return (
      <div key={o} style={{ display: 'flex', position: 'relative', alignItems: 'center', height: alt, marginBottom: gap, background: 'rgba(0,0,0,.6)',
        border: `3px solid ${i === meu ? GOLD : 'rgba(255,255,255,.18)'}`, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct(i)}%`, background: destaque ? 'rgba(245,196,0,.55)' : 'rgba(255,255,255,.14)', display: 'flex' }} />
        {i === meu && (
          <svg width={fonte} height={fonte} viewBox="0 0 24 24" style={{ marginLeft: 22 }}>
            <path d="M4 12.5 9.5 18 20 6" fill="none" stroke={GOLD} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <span style={{ flex: 1, paddingLeft: i === meu ? 12 : 24, fontFamily: 'Anton', fontSize: fonte, textTransform: 'uppercase', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden' }}>{o}</span>
        <span style={{ paddingRight: 24, fontFamily: 'Anton', fontSize: fonte * 1.15, color: destaque ? GOLD : '#fff' }}>{`${pct(i)}%`}</span>
      </div>
    );
  });

  if (og) {
    const alt = opcoes.length > 4 ? 52 : 66;
    return previa(
      <div style={{ width: 1200, height: 630, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', background: '#050608', color: '#fff', fontFamily: 'Inter', padding: '70px 60px 0' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {capa && <img src={capa} width={1200} height={630} style={{ position: 'absolute', left: 0, top: 0 }} alt="" />}
        <Faixas largura={1200} topo={-90} inclinacao={-6} />
        <span style={{ fontSize: 22, letterSpacing: 5, color: GOLD }}>{`ENQUETE DA TORCIDA · ${votos}`}</span>
        <span style={{ fontFamily: 'Anton', fontSize: pergunta.length > 60 ? 46 : 58, lineHeight: 1.1, textTransform: 'uppercase', marginTop: 8, marginBottom: 18 }}>{pergunta}</span>
        {barras(alt, opcoes.length > 4 ? 26 : 32, 10)}
        <Rodape chamada="E você? Vote na matéria." endereco="onovorizontino.com.br" />
      </div>,
      f,
    );
  }

  return story(
    <div style={{ width: 1080, height: 1920, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', position: 'relative', overflow: 'hidden', background: '#050608', color: '#fff', fontFamily: 'Inter', padding: '0 60px 200px' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {capa && <img src={capa} width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }} alt="" />}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 1300, background: 'linear-gradient(180deg, rgba(5,6,8,0) 0%, rgba(5,6,8,.85) 35%, #050608 100%)', display: 'flex' }} />
      <Faixas largura={1080} />
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignSelf: 'flex-start', fontSize: 30, letterSpacing: 6, color: '#000', background: GOLD, padding: '10px 22px' }}>ENQUETE DA TORCIDA</div>
        <span style={{ fontFamily: 'Anton', fontSize: pergunta.length > 60 ? 84 : 104, lineHeight: 1.05, textTransform: 'uppercase', marginTop: 26, marginBottom: 40 }}>{pergunta}</span>
        {barras(opcoes.length > 4 ? 104 : 124, opcoes.length > 4 ? 42 : 50, 18)}
        <span style={{ fontSize: 30, letterSpacing: 5, color: '#a1a1aa', marginTop: 10 }}>{`${votos} ATÉ AGORA${meu !== null ? ' · MEU VOTO MARCADO' : ''}`}</span>
      </div>
      <Rodape chamada="E você? Vote na matéria." endereco="onovorizontino.com.br" grande />
    </div>,
    f,
  );
}
