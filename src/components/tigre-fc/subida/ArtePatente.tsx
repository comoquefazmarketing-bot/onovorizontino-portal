'use client';
// Arte 1080×1920 (story) de "subi de patente": emblema gigante com raios de luz, nome da patente e o desafio.
import { forwardRef } from 'react';
import EmblemaPatente from '../jogador/EmblemaPatente';

export type DadosArtePatente = { patente: string; cor: string; nivel: number; nome: string };

const ArtePatente = forwardRef<HTMLDivElement, { d: DadosArtePatente }>(function ArtePatente({ d }, ref) {
  const OURO = '#F5C400';
  return (
    <div ref={ref} style={{ width: 1080, height: 1920, position: 'relative', overflow: 'hidden', background: '#05060a', color: '#fff', fontFamily: 'var(--font-barlow), Inter, sans-serif' }}>
      <img src="/tigre-fc/arena-tigre-fc.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(16px) brightness(.3)', transform: 'scale(1.1)' }} />
      {/* raios de luz */}
      <div style={{ position: 'absolute', left: -460, top: 160, width: 2000, height: 2000,
        background: `repeating-conic-gradient(from 0deg, ${d.cor}55 0deg 6deg, transparent 6deg 18deg)`,
        WebkitMaskImage: 'radial-gradient(circle, #000 0%, transparent 62%)', maskImage: 'radial-gradient(circle, #000 0%, transparent 62%)' }} />
      <div style={{ position: 'absolute', left: 140, top: 560, width: 800, height: 800, borderRadius: '50%', background: `radial-gradient(circle, ${d.cor}66, transparent 65%)` }} />
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 4px)' }} />
      <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 18, background: `repeating-linear-gradient(135deg, ${OURO} 0 28px, #000 28px 56px)` }} />

      <div style={{ position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', padding: '12px 28px', border: `2px solid ${OURO}`, color: OURO, fontSize: 30, fontWeight: 900, letterSpacing: 12, background: 'rgba(0,0,0,.6)' }}>TIGRE FC</div>
        <div style={{ marginTop: 40, fontSize: 120, fontWeight: 900, fontStyle: 'italic', lineHeight: .9, textTransform: 'uppercase', textShadow: `0 0 50px ${d.cor}` }}>Nova<br />patente!</div>
      </div>

      <div style={{ position: 'absolute', top: 600, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <EmblemaPatente patente={d.patente} nivel={d.nivel} tamanho={540} titulo={false} />
      </div>

      <div style={{ position: 'absolute', top: 1240, left: 40, right: 40, textAlign: 'center' }}>
        <div style={{ fontSize: d.patente.length > 18 ? 86 : 110, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: .95, color: d.cor, textShadow: '0 6px 30px rgba(0,0,0,.8)' }}>{d.patente}</div>
        <div style={{ marginTop: 26, fontSize: 40, fontWeight: 900, letterSpacing: 10, color: '#d4d4d8' }}>NÍVEL {d.nivel} · {d.nome.toUpperCase()}</div>
      </div>

      <div style={{ position: 'absolute', bottom: 90, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 56, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase' }}>Bora me <span style={{ color: OURO }}>alcançar?</span></div>
        <div style={{ marginTop: 24, display: 'inline-block', padding: '18px 38px', background: OURO, color: '#000', fontSize: 34, fontWeight: 900, letterSpacing: 2,
          clipPath: 'polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%)' }}>ONOVORIZONTINO.COM.BR/TIGRE-FC</div>
      </div>
      <div style={{ position: 'absolute', inset: 'auto 0 0 0', height: 18, background: `repeating-linear-gradient(135deg, ${OURO} 0 28px, #000 28px 56px)` }} />
    </div>
  );
});

export default ArtePatente;
