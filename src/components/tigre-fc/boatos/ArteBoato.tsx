'use client';
// Story 1080×1920 "EU CRAVO: VEM!" — palpite do torcedor num boato do mercado, com o termômetro da torcida.
import { forwardRef } from 'react';

const OURO = '#F5C400';
type Props = { jogador: string; clube: string; posicao: string; foto: string | null; vem: boolean; pctVem: number; total: number };

const ArteBoato = forwardRef<HTMLDivElement, Props>(function ArteBoato({ jogador, clube, posicao, foto, vem, pctVem, total }, ref) {
  const cor = vem ? '#22c55e' : '#ef4444';
  return (
    <div ref={ref} style={{ width: 1080, height: 1920, position: 'relative', overflow: 'hidden', color: '#fff',
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      background: `radial-gradient(circle at 50% 35%, ${vem ? 'rgba(34,197,94,.28)' : 'rgba(239,68,68,.28)'}, transparent 55%), #050505` }}>
      <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 18, background: `repeating-linear-gradient(135deg, ${OURO} 0 28px, #000 28px 56px)` }} />
      <div style={{ position: 'absolute', inset: 'auto 0 0 0', height: 18, background: `repeating-linear-gradient(135deg, ${OURO} 0 28px, #000 28px 56px)` }} />

      <div style={{ position: 'absolute', top: 100, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 14, color: OURO }}>MERCADO DO TIGRE 2027</div>
        <div style={{ marginTop: 16, fontSize: 100, fontWeight: 900, fontStyle: 'italic', lineHeight: .92, letterSpacing: -3 }}>VEM OU<br /><span style={{ color: OURO }}>NÃO VEM?</span></div>
      </div>

      <div style={{ position: 'absolute', top: 470, left: 290, width: 500, height: 500, borderRadius: 999, overflow: 'hidden',
        border: `10px solid ${cor}`, boxShadow: `0 0 120px ${cor}88`, background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {foto ? <img src={foto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
          : <span style={{ fontSize: 260, fontWeight: 900, color: OURO }}>?</span>}
      </div>

      <div style={{ position: 'absolute', top: 1010, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 84, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1 }}>{jogador}</div>
        <div style={{ marginTop: 10, fontSize: 34, fontWeight: 800, color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: 4 }}>{posicao} · {clube}</div>
      </div>

      <div style={{ position: 'absolute', top: 1220, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: 6, color: '#d4d4d8' }}>EU CRAVO:</div>
        <div style={{ display: 'inline-block', marginTop: 12, padding: '22px 70px', borderRadius: 30, background: cor, color: '#000',
          fontSize: 120, fontWeight: 900, fontStyle: 'italic' }}>{vem ? 'VEM! 🐯' : 'NÃO VEM ✋'}</div>
      </div>

      <div style={{ position: 'absolute', top: 1530, left: 120, right: 120 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 900 }}>
          <span style={{ color: '#22c55e' }}>VEM {pctVem}%</span><span style={{ color: '#ef4444' }}>{100 - pctVem}% NÃO VEM</span>
        </div>
        <div style={{ marginTop: 12, height: 34, borderRadius: 999, background: '#ef4444', overflow: 'hidden' }}>
          <div style={{ width: `${pctVem}%`, height: '100%', background: '#22c55e' }} />
        </div>
        <div style={{ marginTop: 10, textAlign: 'center', fontSize: 26, color: '#a1a1aa' }}>{total} {total === 1 ? 'torcedor já cravou' : 'torcedores já cravaram'}</div>
      </div>

      <div style={{ position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 32, fontWeight: 900, letterSpacing: 2 }}>E VOCÊ, ACHA QUE VEM?</div>
        <div style={{ marginTop: 12, display: 'inline-block', padding: '16px 34px', borderRadius: 999, background: OURO, color: '#000', fontSize: 30, fontWeight: 900 }}>
          onovorizontino.com.br/tigre-fc/vem-ou-nao-vem
        </div>
      </div>
    </div>
  );
});

export default ArteBoato;
