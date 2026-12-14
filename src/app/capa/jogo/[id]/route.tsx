// Capa automática da matéria do jogo (1200×675): placar, adversário, competição e rodada, no visual do portal.
import { NextRequest } from 'next/server';
import { ImageResponse } from 'next/og';
import { buscarPartida } from '@/lib/tigre-fc/rodada';
import { aoVivo } from '@/lib/central-jogo';
import { nomeCompeticao } from '@/lib/tigre-fc/pontuacao';

export const dynamic = 'force-dynamic';
const GOLD = '#F5C400';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await buscarPartida(id).catch(() => null);
  const v = p ? await aoVivo(p.id).catch(() => null) : null;
  const origem = req.nextUrl.origin;
  const [anton, inter] = await Promise.all([
    fetch(`${origem}/fonts/Anton-Regular.ttf`).then((r) => r.arrayBuffer()),
    fetch(`${origem}/fonts/Inter-Bold.otf`).then((r) => r.arrayBuffer()),
  ]);
  const nov = v?.placarNov ?? p?.placarNov ?? null, adv = v?.placarAdv ?? p?.placarAdv ?? null;
  const casa = p?.mando !== 'fora';
  const esq = casa ? { nome: 'TIGRE', gols: nov } : { nome: (p?.adversario ?? '').toUpperCase(), gols: adv };
  const dir = casa ? { nome: (p?.adversario ?? '').toUpperCase(), gols: adv } : { nome: 'TIGRE', gols: nov };
  const resultado = nov === null || adv === null ? 'AO VIVO' : nov > adv ? 'VITÓRIA DO TIGRE' : nov < adv ? 'FIM DE JOGO' : 'EMPATE';
  const lado = (t: { nome: string; gols: number | null }, tigre: boolean) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 420 }}>
      <div style={{ fontFamily: 'Anton', fontSize: 260, lineHeight: 1, color: tigre ? GOLD : '#fff' }}>{t.gols ?? '-'}</div>
      <div style={{ fontFamily: 'Anton', fontSize: 54, color: tigre ? GOLD : '#fff', textAlign: 'center' }}>{t.nome}</div>
    </div>
  );
  return new ImageResponse(
    (
      <div style={{ width: 1200, height: 675, display: 'flex', flexDirection: 'column', background: 'linear-gradient(135deg, #050505 0%, #141414 60%, #2a2100 100%)', color: '#fff', fontFamily: 'Inter', padding: 56, position: 'relative' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1200, height: 14, background: GOLD }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ background: resultado === 'VITÓRIA DO TIGRE' ? GOLD : '#DC2626', color: resultado === 'VITÓRIA DO TIGRE' ? '#000' : '#fff', fontSize: 30, padding: '8px 20px' }}>{resultado}</div>
          <div style={{ fontSize: 28, color: '#a1a1aa' }}>{p ? `${nomeCompeticao(p.competicao)} · ${p.rodada}ª rodada` : ''}</div>
        </div>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20 }}>
          {lado(esq, casa)}
          <div style={{ fontFamily: 'Anton', fontSize: 120, color: '#52525b' }}>x</div>
          {lado(dir, !casa)}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 24, color: '#a1a1aa' }}>
          <span>{p?.local ?? ''}</span><span style={{ color: GOLD }}>onovorizontino.com.br</span>
        </div>
      </div>
    ),
    { width: 1200, height: 675, fonts: [{ name: 'Anton', data: anton, weight: 400 }, { name: 'Inter', data: inter, weight: 700 }], headers: { 'Cache-Control': 'public, max-age=300, s-maxage=86400' } },
  );
}
