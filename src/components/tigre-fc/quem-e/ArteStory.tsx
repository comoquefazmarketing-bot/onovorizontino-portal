'use client';
// Arte 1080×1920 (story do Instagram) do resultado do "Quem é o Tigre?".
// Renderizada fora da tela só para virar imagem; quadrados desenhados (não emoji) para sair igual em qualquer aparelho.
import { forwardRef } from 'react';
import type { Chute } from './QuemEoTigre';

const OURO = '#F5C400';
const COR = { certo: '#22c55e', perto: '#facc15', errado: '#27272a' } as const;

type Props = { numero: number; chutes: Chute[]; ganhou: boolean; nome: string; foto: string; sequencia: number };

const ArteStory = forwardRef<HTMLDivElement, Props>(function ArteStory({ numero, chutes, ganhou, nome, foto, sequencia }, ref) {
  const fonte = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  return (
    <div ref={ref} style={{
      width: 1080, height: 1920, position: 'relative', overflow: 'hidden', fontFamily: fonte, color: '#fff',
      background: `radial-gradient(circle at 50% 28%, rgba(245,196,0,.32), transparent 55%), linear-gradient(180deg, #0b0b0b 0%, #000 60%, #0b0900 100%)`,
    }}>
      {/* listras aurinegras nas bordas */}
      <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 18, background: `repeating-linear-gradient(135deg, ${OURO} 0 28px, #000 28px 56px)` }} />
      <div style={{ position: 'absolute', inset: 'auto 0 0 0', height: 18, background: `repeating-linear-gradient(135deg, ${OURO} 0 28px, #000 28px 56px)` }} />

      {/* topo */}
      <div style={{ position: 'absolute', top: 90, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: 14, color: OURO, textTransform: 'uppercase' }}>Desafio diário · #{numero}</div>
        <div style={{ marginTop: 18, fontSize: 112, fontWeight: 900, fontStyle: 'italic', lineHeight: 0.92, textTransform: 'uppercase', letterSpacing: -3 }}>
          Quem é o<br /><span style={{ color: OURO }}>Tigre?</span>
        </div>
      </div>

      {/* foto revelada */}
      <div style={{ position: 'absolute', top: 470, left: 240, width: 600, height: 600, borderRadius: 48, overflow: 'hidden',
        border: `8px solid ${OURO}`, boxShadow: '0 0 120px rgba(245,196,0,.45)', background: '#111' }}>
        <img src={foto} alt="" crossOrigin="anonymous" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '90px 20px 26px', textAlign: 'center',
          background: 'linear-gradient(transparent, rgba(0,0,0,.92))' }}>
          <div style={{ fontSize: 58, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1 }}>{nome}</div>
        </div>
      </div>

      {/* resultado */}
      <div style={{ position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 76, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase' }}>
          {ganhou ? <>Acertei em <span style={{ color: OURO }}>{chutes.length}/6</span></> : <>Ficou no <span style={{ color: OURO }}>X/6</span></>}
        </div>
        {sequencia > 1 && <div style={{ marginTop: 6, fontSize: 38, fontWeight: 900, color: '#fb923c' }}>{sequencia} dias seguidos acertando</div>}
      </div>

      {/* grade */}
      <div style={{ position: 'absolute', top: 1250, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        {chutes.map((x, i) => (
          <div key={i} style={{ display: 'flex', gap: 14 }}>
            {[x.c.posicao, x.c.numero, x.c.contrato, x.c.situacao].map((v, k) => (
              <div key={k} style={{ width: 70, height: 40, borderRadius: 10, background: COR[v.estado],
                boxShadow: v.estado === 'certo' ? '0 0 24px rgba(34,197,94,.55)' : 'none' }} />
            ))}
          </div>
        ))}
      </div>

      {/* rodapé */}
      <div style={{ position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center' }}>
        <img src="/tigre-fc/novorizontino-furia.webp" alt="" style={{ height: 84, borderRadius: 14, margin: '0 auto 18px', display: 'block' }} />
        <div style={{ fontSize: 34, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 2 }}>Será que você acerta?</div>
        <div style={{ marginTop: 10, display: 'inline-block', padding: '16px 34px', borderRadius: 999, background: OURO, color: '#000',
          fontSize: 34, fontWeight: 900, letterSpacing: 1 }}>onovorizontino.com.br/tigre-fc/quem-e</div>
      </div>
    </div>
  );
});

export default ArteStory;
