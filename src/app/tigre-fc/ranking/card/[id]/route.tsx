// Card de compartilhar o Ranking da Torcida (story 1080×1920): pódio com o top 3, a classificação do 4º ao 8º
// e, em destaque, a linha de quem compartilhou (dentro ou fora do top 8). Público: só usa o que o ranking já
// mostra (primeiro nome + inicial).
import { NextRequest } from 'next/server';
import { ImageResponse } from 'next/og';
import { minhaPosicaoXp, rankingXp } from '@/lib/tigre-fc/jogador';

export const dynamic = 'force-dynamic';
const GOLD = '#F5C400';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PRATA = '#D4D4D8', BRONZE = '#D08A4B';

type Linha = { posicao: number; id: string; nome: string; xp: number };
const xpTxt = (n: number) => `${n.toLocaleString('pt-BR')} XP`;
const iniciais = (n: string) => n.split(/\s+/).map((p) => p[0] ?? '').join('').slice(0, 2).toUpperCase();

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const valido = UUID.test(id);
  const [eu, top] = await Promise.all([
    valido ? minhaPosicaoXp(id).catch(() => null) : Promise.resolve(null),
    rankingXp(8).catch(() => [] as Linha[]),
  ]);
  const origem = req.nextUrl.origin;
  const [anton, inter] = await Promise.all([
    fetch(`${origem}/fonts/Anton-Regular.ttf`).then((r) => r.arrayBuffer()),
    fetch(`${origem}/fonts/Inter-Bold.otf`).then((r) => r.arrayBuffer()),
  ]);

  const lista = (top as Linha[]).slice(0, 8);
  const podio = [lista[1], lista[0], lista[2]]; // 2º · 1º · 3º
  const resto = lista.slice(3, 8);
  const meu = eu && 'nome' in eu && eu.posicao ? { posicao: eu.posicao, id: eu.id as string, nome: eu.nome as string, xp: eu.xp as number } : null;
  const meuForaDoTop = Boolean(meu && !lista.some((l) => l.id === meu.id));
  const total = eu?.total ?? 0;
  const COR = [GOLD, PRATA, BRONZE];

  const degrau = (l: Linha | undefined, lugar: 1 | 2 | 3) => {
    const alt = lugar === 1 ? 250 : lugar === 2 ? 190 : 145;
    const cor = COR[lugar - 1];
    const sou = Boolean(l && meu && l.id === meu.id);
    return (
      <div key={lugar} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 300 }}>
        <div style={{ width: lugar === 1 ? 150 : 124, height: lugar === 1 ? 150 : 124, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: '#111', border: `8px solid ${cor}`, fontSize: lugar === 1 ? 58 : 48, color: cor, fontFamily: 'Anton' }}>
          {l ? iniciais(l.nome) : '?'}
        </div>
        <span style={{ marginTop: 16, fontSize: lugar === 1 ? 40 : 34, color: sou ? GOLD : '#fff' }}>{sou ? `${l!.nome} · VOCÊ` : l?.nome ?? '—'}</span>
        <span style={{ fontSize: 28, color: '#a1a1aa' }}>{l ? xpTxt(l.xp) : ' '}</span>
        <div style={{ marginTop: 16, width: 280, height: alt, display: 'flex', justifyContent: 'center', paddingTop: 18,
          background: `linear-gradient(180deg, ${cor} 0%, rgba(0,0,0,0.15) 100%)` }}>
          <span style={{ fontFamily: 'Anton', fontSize: lugar === 1 ? 130 : 100, lineHeight: 1, color: '#000' }}>{`${lugar}º`}</span>
        </div>
      </div>
    );
  };

  const linha = (l: Linha, destaque: boolean) => (
    <div key={`${l.id}-${destaque}`} style={{ display: 'flex', alignItems: 'center', height: 86, padding: '0 34px', marginTop: 10,
      background: destaque ? GOLD : 'rgba(255,255,255,0.06)', color: destaque ? '#000' : '#fff' }}>
      <span style={{ width: 130, fontFamily: 'Anton', fontSize: 52 }}>{`#${l.posicao}`}</span>
      <span style={{ flex: 1, fontSize: 38 }}>{destaque ? `${l.nome} · VOCÊ` : l.nome}</span>
      <span style={{ fontSize: 34 }}>{xpTxt(l.xp)}</span>
    </div>
  );

  return new ImageResponse(
    (
      <div style={{ width: 1080, height: 1920, display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(170deg, #050505 0%, #0b0b0b 55%, #221a00 100%)', color: '#fff', fontFamily: 'Inter' }}>
        {/* faixas do manto */}
        <div style={{ position: 'absolute', left: -300, top: 40, width: 1700, height: 70, background: GOLD, opacity: 0.9, transform: 'rotate(-12deg)', display: 'flex' }} />
        <div style={{ position: 'absolute', left: -300, top: 145, width: 1700, height: 20, background: GOLD, opacity: 0.45, transform: 'rotate(-12deg)', display: 'flex' }} />

        {/* cabeçalho */}
        <div style={{ display: 'flex', flexDirection: 'column', padding: '270px 70px 0' }}>
          <span style={{ fontSize: 32, color: GOLD, letterSpacing: 6 }}>TIGRE FC · TEMPORADA 2027</span>
          <span style={{ fontFamily: 'Anton', fontSize: 118, lineHeight: 1, marginTop: 6 }}>RANKING DA TORCIDA</span>
          {total > 0 && <span style={{ fontSize: 34, color: '#a1a1aa', marginTop: 8 }}>{`${total.toLocaleString('pt-BR')} torcedores na disputa`}</span>}
        </div>

        {/* pódio */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 10, marginTop: 44 }}>
          {degrau(podio[0], 2)}{degrau(podio[1], 1)}{degrau(podio[2], 3)}
        </div>

        {/* 4º ao 8º + você */}
        <div style={{ display: 'flex', flexDirection: 'column', padding: '16px 70px 0' }}>
          {resto.map((l) => linha(l, Boolean(meu && l.id === meu.id)))}
          {meuForaDoTop && <span style={{ alignSelf: 'center', fontSize: 34, color: '#71717a', marginTop: 4 }}>• • •</span>}
          {meuForaDoTop && meu && linha(meu, true)}
        </div>

        {/* rodapé */}
        <div style={{ position: 'absolute', left: 70, right: 70, bottom: 70, display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 44, color: GOLD }}>{meu ? (meu.posicao <= 3 ? 'No pódio. Duvido me tirar daqui!' : 'Duvido me passar!') : 'Vem pro Tigre FC!'}</span>
          <span style={{ marginTop: 10, fontSize: 30, color: '#a1a1aa' }}>onovorizontino.com.br/tigre-fc · grátis, não é aposta</span>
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
