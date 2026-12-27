// Card de compartilhar o Ranking da Torcida (story 1080×1920), no visual do ranking do app:
// pódio em painéis (2º · 1º · 3º) com a foto de perfil em hexágono, classificação do 4º ao 8º com patente
// e nível, e a barra "Você" de quem compartilhou. Público: só usa o que o ranking já mostra (primeiro nome + inicial).
import { NextRequest } from 'next/server';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { minhaPosicaoXp, rankingXp } from '@/lib/tigre-fc/jogador';
import { rotuloDoJogador } from '@/lib/tigre-fc/progresso';
import { assinaturaRanking } from '@/lib/tigre-fc/assinatura-ranking';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;
const GOLD = '#F5C400', PRATA = '#E4E4E7', BRONZE = '#D0803F';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const CORTE = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;

type Linha = { posicao: number; id: string; nome: string; xp: number; nivel: number; patente: string; avatar: string | null };
const n = (x: number) => x.toLocaleString('pt-BR');

/** Foto de perfil (o gerador de imagem não lê WebP: tudo passa pelo sharp). Sem foto ou com erro: null. */
async function foto(avatar: string | null, origem: string): Promise<Buffer | null> {
  if (!avatar) return null;
  try {
    const url = /^https:\/\//.test(avatar) ? avatar.replace(/=s\d+-c$/, '=s240-c') : avatar.startsWith('/') ? `${origem}${avatar}` : null;
    if (!url) return null;
    const r = await fetch(url, { signal: AbortSignal.timeout(3500), cache: 'force-cache' });
    if (!r.ok) return null;
    return Buffer.from(await r.arrayBuffer());
  } catch { return null; }
}

const pontosHex = (t: number, m = 0) => [[0.25, 0.03], [0.75, 0.03], [1, 0.5], [0.75, 0.97], [0.25, 0.97], [0, 0.5]]
  .map(([x, y]) => `${m + x * (t - 2 * m)},${m + y * (t - 2 * m)}`).join(' ');

/** Hexágono pronto (PNG): moldura na cor da posição e a foto recortada dentro; sem foto, fundo para a inicial. */
async function hexagono(img: Buffer | null, cor: string, t: number): Promise<string> {
  const borda = Math.round(t * 0.05);
  const moldura = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}"><polygon points="${pontosHex(t)}" fill="${cor}"/><polygon points="${pontosHex(t, borda)}" fill="#7c2d12"/></svg>`);
  const camadas: sharp.OverlayOptions[] = [];
  if (img) {
    try {
      const mascara = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}"><polygon points="${pontosHex(t, borda)}" fill="#fff"/></svg>`);
      const rosto = await sharp(img).resize(t, t, { fit: 'cover' }).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
      camadas.push({ input: rosto });
    } catch { /* fica a inicial */ }
  }
  const png = await sharp(moldura).composite(camadas).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

function Escudo({ cor = '#71717a', tam = 64 }: { cor?: string; tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24">
      <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Z" fill="#18181b" stroke={cor} strokeWidth="1.6" />
      <path d="m8 13 4-3 4 3" fill="none" stroke={cor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Hexagono({ l, png, comFoto, tam }: { l?: { nome: string }; png: string; comFoto: boolean; tam: number }) {
  return (
    <div style={{ width: tam, height: tam, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={png} width={tam} height={tam} style={{ position: 'absolute', left: 0, top: 0 }} alt="" />
      {!comFoto && <span style={{ fontFamily: 'Inter', fontSize: tam * 0.42, color: '#fff' }}>{(l?.nome ?? '?')[0]?.toUpperCase()}</span>}
    </div>
  );
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const origem = req.nextUrl.origin;
  const [eu, top, anton, inter] = await Promise.all([
    UUID.test(id) ? minhaPosicaoXp(id).catch(() => null) : Promise.resolve(null),
    rankingXp(8).catch(() => [] as Linha[]),
    fetch(`${origem}/fonts/Anton-Regular.ttf`).then((r) => r.arrayBuffer()),
    fetch(`${origem}/fonts/Inter-Bold.otf`).then((r) => r.arrayBuffer()),
  ]);
  const lista = (top as Linha[]).slice(0, 8);
  const meu = eu && 'nome' in eu && eu.posicao ? (eu as unknown as Linha & { total: number }) : null;
  const [fotos, minhaFoto] = await Promise.all([
    Promise.all(lista.slice(0, 3).map((l) => foto(l.avatar, origem))),
    meu ? foto(meu.avatar, origem) : Promise.resolve(null),
  ]);
  const CORES = [GOLD, PRATA, BRONZE];
  const total = eu?.total ?? 0;
  // A tela manda no endereço (?v=) a assinatura do ranking que ela mostra. Card igual à tela: pode ficar no cache,
  // porque dado novo muda o endereço. Diferente (tela com ranking de um minuto atrás): não guarda, e a assinatura
  // do card volta no cabeçalho para a tela se atualizar e pedir o card de novo.
  const assinatura = assinaturaRanking(lista, meu, total);
  const v = req.nextUrl.searchParams.get('v');
  const cabecalhos = {
    'Cache-Control': v === assinatura ? 'public, s-maxage=300' : v ? 'private, no-store' : 'public, s-maxage=30',
    'X-Ranking-Assinatura': assinatura,
  };
  if (req.nextUrl.searchParams.get('formato') === 'og') return await cardPrevia({ lista, meu, total, fotos, minhaFoto, anton, inter, cabecalhos });
  const hexPodio = await Promise.all([0, 1, 2].map((i) => hexagono(fotos[i] ?? null, CORES[i], i === 0 ? 210 : 180)));
  const hexMeu = meu ? await hexagono(minhaFoto, GOLD, 110) : '';

  const painel = (i: 0 | 1 | 2) => {
    const l = lista[i]; const lugar = i + 1;
    const cor = [GOLD, PRATA, BRONZE][i];
    const primeiro = lugar === 1;
    const sou = Boolean(l && meu && l.id === meu.id);
    return (
      <div key={lugar} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', width: 310, height: primeiro ? 560 : 490,
        background: primeiro ? 'linear-gradient(180deg, rgba(245,196,0,.55) 0%, rgba(245,196,0,.12) 45%, #0b0b0b 100%)' : '#141416',
        borderTop: `10px solid ${cor}`, clipPath: CORTE(26), paddingTop: 64 }}>
        <span style={{ position: 'absolute', left: 22, top: 0, fontFamily: 'Anton', fontSize: 74, color: cor }}>{String(lugar)}</span>
        <Hexagono l={l} png={hexPodio[i]} comFoto={Boolean(fotos[i])} tam={primeiro ? 210 : 180} />
        <span style={{ marginTop: 20, fontFamily: 'Anton', fontSize: (l?.nome.length ?? 0) > 11 ? 34 : 46, color: sou ? GOLD : '#fff', textTransform: 'uppercase', textAlign: 'center', maxWidth: 290 }}>{l?.nome ?? '—'}</span>
        <span style={{ marginTop: 4, fontSize: 28, letterSpacing: 4, color: '#a1a1aa' }}>{l ? `NV ${l.nivel}` : ' '}</span>
        <div style={{ marginTop: 18, display: 'flex', alignItems: 'flex-end' }}>
          <span style={{ fontFamily: 'Anton', fontSize: 64, color: lugar === 3 ? BRONZE : lugar === 1 ? GOLD : '#fff' }}>{l ? n(l.xp) : ''}</span>
          <span style={{ fontFamily: 'Anton', fontSize: 32, marginLeft: 8, marginBottom: 10, color: '#a1a1aa' }}>{l ? 'XP' : ''}</span>
        </div>
        {sou && <span style={{ position: 'absolute', top: 14, right: 18, fontSize: 26, letterSpacing: 4, background: GOLD, color: '#000', padding: '6px 16px' }}>VOCÊ</span>}
      </div>
    );
  };

  const linha = (l: Linha) => {
    const sou = Boolean(meu && l.id === meu.id);
    return (
      <div key={l.id} style={{ display: 'flex', alignItems: 'center', height: 104, padding: '0 40px', borderBottom: '2px solid rgba(255,255,255,.06)',
        background: sou ? 'rgba(245,196,0,.16)' : l.posicao % 2 ? '#0e0e10' : '#121214' }}>
        <span style={{ width: 90, fontFamily: 'Anton', fontSize: 60, color: '#71717a' }}>{String(l.posicao)}</span>
        <Escudo cor={sou ? GOLD : '#a1a1aa'} />
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, marginLeft: 28 }}>
          <span style={{ fontFamily: 'Anton', fontSize: 46, textTransform: 'uppercase', color: sou ? GOLD : '#fff' }}>{sou ? `${l.nome} · você` : l.nome}</span>
          <span style={{ fontSize: 24, letterSpacing: 4, color: '#a1a1aa', textTransform: 'uppercase' }}>{`${rotuloDoJogador(l.nivel, l.patente)} · NV ${l.nivel}`}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <span style={{ fontFamily: 'Anton', fontSize: 56, color: GOLD }}>{n(l.xp)}</span>
          <span style={{ fontFamily: 'Anton', fontSize: 28, marginLeft: 8, marginBottom: 8, color: '#a1a1aa' }}>XP</span>
        </div>
      </div>
    );
  };

  return new ImageResponse(
    (
      <div style={{ width: 1080, height: 1920, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden', background: '#050608', color: '#fff', fontFamily: 'Inter' }}>
        <div style={{ position: 'absolute', left: -300, top: -40, width: 1700, height: 60, background: GOLD, transform: 'rotate(-10deg)', display: 'flex' }} />
        <div style={{ position: 'absolute', left: -300, top: 50, width: 1700, height: 14, background: GOLD, opacity: 0.45, transform: 'rotate(-10deg)', display: 'flex' }} />

        {/* cabeçalho */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 120 }}>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: 26, letterSpacing: 5, color: '#fca5a5', border: '2px solid rgba(239,68,68,.5)', background: 'rgba(239,68,68,.1)', padding: '8px 18px' }}>
            <div style={{ width: 14, height: 14, borderRadius: 99, background: '#ef4444', display: 'flex', marginRight: 12 }} />
            <span>AO VIVO · TEMPORADA 2027</span>
          </div>
          <div style={{ display: 'flex', fontFamily: 'Anton', fontSize: 120, lineHeight: 1, marginTop: 24 }}>
            <span>RANKING</span><span style={{ color: GOLD, marginLeft: 26 }}>DA TORCIDA</span>
          </div>
          {total > 0 && <span style={{ fontSize: 30, letterSpacing: 4, color: '#71717a', marginTop: 10 }}>{`${n(total)} TORCEDORES NA DISPUTA`}</span>}
        </div>

        {/* pódio */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', marginTop: 50 }}>
          <div style={{ display: 'flex', marginRight: 22 }}>{painel(1)}</div>
          {painel(0)}
          <div style={{ display: 'flex', marginLeft: 22 }}>{painel(2)}</div>
        </div>

        {/* 4º ao 8º */}
        <div style={{ display: 'flex', flexDirection: 'column', margin: '26px 40px 0', border: '2px solid rgba(255,255,255,.1)' }}>
          {lista.slice(3, 8).map(linha)}
        </div>

        {/* barra "Você" */}
        {meu && (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 130, height: 150, display: 'flex', alignItems: 'center', padding: '0 50px', background: '#000', borderTop: `4px solid ${GOLD}`, borderBottom: `4px solid ${GOLD}` }}>
            <span style={{ width: 170, fontFamily: 'Anton', fontSize: 84, color: GOLD }}>{`#${meu.posicao}`}</span>
            <Hexagono l={meu} png={hexMeu} comFoto={Boolean(minhaFoto)} tam={110} />
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, marginLeft: 26 }}>
              <span style={{ fontFamily: 'Anton', fontSize: 50, textTransform: 'uppercase' }}>{`VOCÊ · ${meu.nome}`}</span>
              <span style={{ fontSize: 26, letterSpacing: 4, color: '#a1a1aa', textTransform: 'uppercase' }}>{`${rotuloDoJogador(meu.nivel, meu.patente)} · NV ${meu.nivel}`}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <span style={{ fontFamily: 'Anton', fontSize: 60, color: GOLD }}>{n(meu.xp)}</span>
              <span style={{ fontFamily: 'Anton', fontSize: 30, marginLeft: 8, marginBottom: 8, color: '#a1a1aa' }}>XP</span>
            </div>
          </div>
        )}

        {/* rodapé */}
        <div style={{ position: 'absolute', left: 50, right: 50, bottom: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 34, color: GOLD }}>{meu ? (meu.posicao <= 3 ? 'Duvido me tirar do pódio!' : 'Duvido me passar!') : 'Vem pro Tigre FC!'}</span>
          <span style={{ fontSize: 26, color: '#a1a1aa' }}>onovorizontino.com.br/tigre-fc</span>
        </div>
      </div>
    ),
    {
      width: 1080, height: 1920,
      fonts: [{ name: 'Anton', data: anton, weight: 400 }, { name: 'Inter', data: inter, weight: 700 }],
      headers: cabecalhos,
    },
  );
}

/**
 * Prévia do link (1200×630, JPEG leve): é a imagem que o WhatsApp mostra em cima da mensagem do convite.
 * Mesmo visual do card: à esquerda o título e a posição de quem convidou; à direita o pódio.
 */
async function cardPrevia({ lista, meu, total, fotos, minhaFoto, anton, inter, cabecalhos }: {
  lista: Linha[]; meu: (Linha & { total: number }) | null; total: number;
  fotos: (Buffer | null)[]; minhaFoto: Buffer | null; anton: ArrayBuffer; inter: ArrayBuffer; cabecalhos: Record<string, string>;
}) {
  const CORES = [GOLD, PRATA, BRONZE];
  const [hexes, hexMeu] = await Promise.all([
    Promise.all([0, 1, 2].map((i) => hexagono(fotos[i] ?? null, CORES[i], 96))),
    meu ? hexagono(minhaFoto, GOLD, 150) : Promise.resolve(''),
  ]);
  const podio = lista.slice(0, 3);
  const img = new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: 'flex', position: 'relative', overflow: 'hidden', background: '#050608', color: '#fff', fontFamily: 'Inter' }}>
        <div style={{ position: 'absolute', left: -200, top: -70, width: 1700, height: 54, background: GOLD, transform: 'rotate(-6deg)', display: 'flex' }} />
        <div style={{ position: 'absolute', left: -200, top: 6, width: 1700, height: 12, background: GOLD, opacity: 0.45, transform: 'rotate(-6deg)', display: 'flex' }} />
        <div style={{ position: 'absolute', right: -160, top: 120, width: 640, height: 640, borderRadius: 999, background: 'radial-gradient(circle, rgba(245,196,0,.22) 0%, rgba(245,196,0,0) 70%)', display: 'flex' }} />

        {/* esquerda: título e a posição de quem convidou */}
        <div style={{ display: 'flex', flexDirection: 'column', width: 630, padding: '92px 0 0 60px' }}>
          <div style={{ display: 'flex', alignItems: 'center', alignSelf: 'flex-start', fontSize: 20, letterSpacing: 4, color: '#fca5a5', border: '2px solid rgba(239,68,68,.5)', background: 'rgba(239,68,68,.1)', padding: '6px 14px' }}>
            <div style={{ width: 12, height: 12, borderRadius: 99, background: '#ef4444', display: 'flex', marginRight: 10 }} />
            <span>AO VIVO · TEMPORADA 2027</span>
          </div>
          <span style={{ fontFamily: 'Anton', fontSize: 92, lineHeight: 1, marginTop: 18 }}>RANKING</span>
          <span style={{ fontFamily: 'Anton', fontSize: 92, lineHeight: 1, color: GOLD }}>DA TORCIDA</span>
          {meu ? (
            <div style={{ display: 'flex', alignItems: 'center', marginTop: 30 }}>
              <Hexagono l={meu} png={hexMeu} comFoto={Boolean(minhaFoto)} tam={150} />
              <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 26 }}>
                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <span style={{ fontFamily: 'Anton', fontSize: 96, lineHeight: 1, color: GOLD }}>{`#${meu.posicao}`}</span>
                  {total > 0 && <span style={{ fontFamily: 'Anton', fontSize: 36, color: '#a1a1aa', marginLeft: 14, marginBottom: 8 }}>{`DE ${n(total)}`}</span>}
                </div>
                <span style={{ fontFamily: 'Anton', fontSize: 40, textTransform: 'uppercase', maxWidth: 420 }}>{meu.nome}</span>
                <span style={{ fontSize: 22, letterSpacing: 3, color: '#a1a1aa', textTransform: 'uppercase' }}>{`${n(meu.xp)} XP · ${rotuloDoJogador(meu.nivel, meu.patente)}`}</span>
              </div>
            </div>
          ) : (
            <span style={{ fontSize: 30, letterSpacing: 3, color: '#a1a1aa', marginTop: 34 }}>{total > 0 ? `${n(total)} TORCEDORES NA DISPUTA` : 'O FANTASY DO TIGRE'}</span>
          )}
        </div>

        {/* direita: pódio */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 570, paddingRight: 50, marginTop: 10 }}>
          {podio.map((l, i) => {
            const sou = Boolean(meu && l.id === meu.id);
            return (
              <div key={l.id} style={{ display: 'flex', alignItems: 'center', height: 124, marginBottom: 14, padding: '0 22px 0 18px', clipPath: CORTE(18),
                background: i === 0 ? 'linear-gradient(90deg, rgba(245,196,0,.35) 0%, #121214 70%)' : '#121214', borderLeft: `8px solid ${CORES[i]}` }}>
                <span style={{ width: 46, fontFamily: 'Anton', fontSize: 56, color: CORES[i] }}>{String(i + 1)}</span>
                <Hexagono l={l} png={hexes[i]} comFoto={Boolean(fotos[i])} tam={96} />
                <div style={{ display: 'flex', flexDirection: 'column', flex: 1, marginLeft: 16 }}>
                  <span style={{ fontFamily: 'Anton', fontSize: l.nome.length > 14 ? 28 : 34, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: 230, color: sou ? GOLD : '#fff' }}>{l.nome}</span>
                  <span style={{ fontSize: 20, letterSpacing: 3, color: sou ? GOLD : '#a1a1aa' }}>{sou ? `NV ${l.nivel} · VOCÊ` : `NV ${l.nivel}`}</span>
                </div>
                <span style={{ fontFamily: 'Anton', fontSize: 36, marginLeft: 12, whiteSpace: 'nowrap', color: i === 0 ? GOLD : '#fff' }}>{`${n(l.xp)} XP`}</span>
              </div>
            );
          })}
        </div>

        {/* rodapé */}
        <div style={{ position: 'absolute', left: 60, right: 50, bottom: 34, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: 28, color: GOLD }}>{meu ? (meu.posicao <= 3 ? 'Duvido me tirar do pódio!' : 'Duvido me passar!') : 'Vem pro Tigre FC!'}</span>
          <span style={{ fontSize: 22, color: '#a1a1aa' }}>onovorizontino.com.br/tigre-fc</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: 'Anton', data: anton, weight: 400 }, { name: 'Inter', data: inter, weight: 700 }] },
  );
  // JPEG leve: o WhatsApp ignora imagem de prévia pesada
  const jpg = await sharp(Buffer.from(await img.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg', ...cabecalhos } });
}
