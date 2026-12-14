// Capa automática das notas publicadas pelo Termômetro (1200×675): selo da editoria, título grande,
// faixas diagonais em dourado, garra do portal ao fundo e a fonte da informação no rodapé.
import { NextRequest } from 'next/server';
import { ImageResponse } from 'next/og';
import { materiaAuto } from '@/lib/materias-auto';

export const dynamic = 'force-dynamic';
const GOLD = '#F5C400';

const SELO: Record<string, { texto: string; fundo: string; cor: string }> = {
  Clube: { texto: 'OFICIAL', fundo: GOLD, cor: '#000' },
  Mercado: { texto: 'MERCADO DA BOLA', fundo: '#DC2626', cor: '#fff' },
  Jogo: { texto: 'BOLA ROLANDO', fundo: '#fff', cor: '#000' },
};

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = await materiaAuto(slug).catch(() => null);
  const origem = req.nextUrl.origin;
  const [anton, inter] = await Promise.all([
    fetch(`${origem}/fonts/Anton-Regular.ttf`).then((r) => r.arrayBuffer()),
    fetch(`${origem}/fonts/Inter-Bold.otf`).then((r) => r.arrayBuffer()),
  ]);
  const titulo = (m?.titulo ?? 'Portal O Novorizontino').toUpperCase();
  const tam = titulo.length > 80 ? 62 : titulo.length > 55 ? 74 : 88;
  const selo = SELO[m?.categoria ?? 'Clube'] ?? SELO.Clube;
  const fonte = m?.fonte_nome ? `Fonte: ${m.fonte_nome}` : '';
  const dia = m ? new Date(m.criado_em).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: 'long' }) : '';

  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 675, display: 'flex', position: 'relative', overflow: 'hidden', background: 'linear-gradient(120deg, #050505 0%, #0d0d0d 55%, #1f1800 100%)', color: '#fff', fontFamily: 'Inter' }}>
        {/* faixas diagonais */}
        <div style={{ position: 'absolute', right: -160, top: -120, width: 140, height: 980, background: GOLD, transform: 'rotate(28deg)', opacity: 0.95, display: 'flex' }} />
        <div style={{ position: 'absolute', right: 30, top: -120, width: 34, height: 980, background: GOLD, transform: 'rotate(28deg)', opacity: 0.55, display: 'flex' }} />
        <div style={{ position: 'absolute', right: 110, top: -120, width: 10, height: 980, background: '#fff', transform: 'rotate(28deg)', opacity: 0.25, display: 'flex' }} />
        {/* garra ao fundo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${origem}/img/garra-logo.png`} width={520} height={520} style={{ position: 'absolute', right: 120, bottom: -90, opacity: 0.08 }} alt="" />
        {/* marca d'água */}
        <div style={{ position: 'absolute', left: 40, bottom: 70, fontFamily: 'Anton', fontSize: 300, color: '#fff', opacity: 0.035, letterSpacing: -6, display: 'flex' }}>TIGRE</div>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 12, background: GOLD, display: 'flex' }} />

        <div style={{ display: 'flex', flexDirection: 'column', padding: '64px 72px 52px', width: 1000, height: 675 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div style={{ display: 'flex', background: selo.fundo, color: selo.cor, fontSize: 28, padding: '8px 20px', letterSpacing: 2 }}>{selo.texto}</div>
            <div style={{ display: 'flex', fontSize: 24, color: '#a1a1aa', letterSpacing: 3 }}>FURIA NOVORIZONTINO</div>
          </div>
          <div style={{ display: 'flex', flex: 1, alignItems: 'center' }}>
            <div style={{ display: 'flex', borderLeft: `10px solid ${GOLD}`, paddingLeft: 30, fontFamily: 'Anton', fontSize: tam, lineHeight: 1.05, maxWidth: 940 }}>{titulo}</div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: 22, color: '#a1a1aa' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span>{fonte}</span>
              <span style={{ color: '#71717a' }}>{dia}</span>
            </div>
            <span style={{ color: GOLD, fontSize: 26 }}>onovorizontino.com.br</span>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 675, fonts: [{ name: 'Anton', data: anton, weight: 400 }, { name: 'Inter', data: inter, weight: 700 }], headers: { 'Cache-Control': 'public, max-age=300, s-maxage=86400' } },
  );
}
