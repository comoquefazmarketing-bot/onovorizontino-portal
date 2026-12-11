'use client';
// Arte de compartilhamento 1080×1350 (feed do Instagram) — estética de game:
// moldura Hextech dourada com cantos cortados, HUD com formação/capitão, campo da Arena com cards grandes
// e rodapé com chamada para jogar. Renderizada fora da tela só para virar imagem.
import { forwardRef } from 'react';
import CardFifa from './CardFifa';
import { projetar } from '@/lib/tigre-fc/perspectiva';
import type { SlotCampo } from './Campo3D';

interface Props {
  slots: SlotCampo[];
  capitao: string | null;
  nomeTime: string;
  formacao: string;
  tecnico: string;
}

const W = 1080, H = 1350;
const OURO = '#c89b3c';

const PosterTime = forwardRef<HTMLDivElement, Props>(function PosterTime({ slots, capitao, nomeTime, formacao, tecnico }, ref) {
  const cap = slots.find((s) => s.id === capitao);
  const nomeCap = cap?.atleta?.nome ?? cap?.sonho?.nome ?? null;
  const sonhos = slots.filter((s) => s.sonho).length;
  const escalados = slots.filter((s) => s.atleta || s.sonho).length;

  // Campo do pôster
  const CX = 40, CY = 250, CW = 1000, CH = 900;

  return (
    <div ref={ref} style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: '#05090d', fontFamily: 'var(--font-barlow), Inter, sans-serif' }}>
      {/* Fundo: arena desfocada + malha + scanlines */}
      <img src="/tigre-fc/arena-tigre-fc.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(.35) saturate(1.2)', transform: 'scale(1.1)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 4px)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 0%, rgba(200,155,60,.28), transparent 55%)' }} />

      {/* Moldura dourada com cantos cortados */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="pt-ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f0e6d2" /><stop offset=".5" stopColor={OURO} /><stop offset="1" stopColor="#785a28" /></linearGradient>
        </defs>
        <polygon points={`48,16 ${W - 48},16 ${W - 16},48 ${W - 16},${H - 48} ${W - 48},${H - 16} 48,${H - 16} 16,${H - 48} 16,48`} fill="none" stroke="url(#pt-ouro)" strokeWidth="3" />
        <polygon points={`64,30 ${W - 64},30 ${W - 30},64 ${W - 30},${H - 64} ${W - 64},${H - 30} 64,${H - 30} 30,${H - 64} 30,64`} fill="none" stroke={OURO} strokeOpacity=".35" strokeWidth="1" />
      </svg>

      {/* Cabeçalho HUD */}
      <div style={{ position: 'absolute', left: 70, right: 70, top: 62, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: OURO, fontSize: 22, fontWeight: 900, letterSpacing: 8 }}>TIGRE FC · TEMPORADA 2027</div>
          <div style={{ color: '#f0e6d2', fontSize: 84, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: .95, marginTop: 6, maxWidth: 760, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', textShadow: '0 4px 30px rgba(200,155,60,.45)' }}>
            {nomeTime || 'Meu Time dos Sonhos'}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
            {[`FORMAÇÃO ${formacao}`, nomeCap ? `CAPITÃO ${nomeCap}` : 'SEM CAPITÃO', sonhos ? `${sonhos} REFORÇO${sonhos > 1 ? 'S' : ''} DOS SONHOS` : `${escalados}/11 ESCALADOS`].map((t) => (
              <span key={t} style={{ border: `1px solid ${OURO}`, background: 'rgba(10,20,28,.85)', color: '#f0e6d2', fontSize: 18, fontWeight: 900, letterSpacing: 2, padding: '8px 14px', clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)', textTransform: 'uppercase' }}>{t}</span>
            ))}
          </div>
        </div>
        <img src="/img/tigre-fc-logo-480.webp" alt="" style={{ width: 130, height: 130, objectFit: 'contain', filter: 'drop-shadow(0 0 24px rgba(200,155,60,.55))' }} />
      </div>

      {/* Campo */}
      <div style={{ position: 'absolute', left: CX, top: CY, width: CW, height: CH, overflow: 'hidden', clipPath: 'polygon(28px 0,calc(100% - 28px) 0,100% 28px,100% calc(100% - 28px),calc(100% - 28px) 100%,28px 100%,0 calc(100% - 28px),0 28px)', border: `2px solid ${OURO}` }}>
        <img src="/tigre-fc/arena-tigre-fc.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 70%' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(5,9,13,.55), rgba(5,9,13,0) 25%, rgba(5,9,13,0) 75%, rgba(5,9,13,.6))' }} />
        {slots.slice().sort((a, b) => a.y - b.y).map((s) => {
          // Mais espaço vertical que no site: o pôster mostra só o gramado
          const q = projetar(s.x, s.y);
          const top = 6 + ((q.top - 32) / 60) * 82;
          const esc = 0.72 + (q.escala - 0.7) * 0.9;
          return (
            <div key={s.id} style={{ position: 'absolute', left: `${q.left}%`, top: `${top}%`, transform: `translate(-50%,-55%) scale(${esc})`, transformOrigin: '50% 55%', zIndex: q.z }}>
              {capitao === s.id && (
                <div style={{ position: 'absolute', left: -46, right: -46, top: -46, bottom: -46, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(245,196,0,.55), rgba(0,0,0,0))' }} />
              )}
              <CardFifa paraImagem tamanho="vitrine" atleta={s.atleta} sonho={s.sonho} capitao={capitao === s.id} selecionado={capitao === s.id} />
            </div>
          );
        })}
      </div>

      {/* Rodapé */}
      <div style={{ position: 'absolute', left: 70, right: 70, bottom: 58, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ color: '#a09b8c', fontSize: 20, fontWeight: 700 }}>Técnico: {tecnico} · FURIA Novorizontino · Série A 2027</div>
          <div style={{ color: '#f0e6d2', fontSize: 30, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', marginTop: 4 }}>Monte o seu e prove que entende do Tigre</div>
        </div>
        <div style={{ background: 'linear-gradient(#5bd66f,#2e9e45)', color: '#04140a', fontWeight: 900, fontSize: 24, letterSpacing: 2, padding: '16px 26px', clipPath: 'polygon(14px 0,calc(100% - 14px) 0,100% 50%,calc(100% - 14px) 100%,14px 100%,0 50%)', whiteSpace: 'nowrap' }}>
          ONOVORIZONTINO.COM.BR/TIGRE-FC
        </div>
      </div>
    </div>
  );
});

export default PosterTime;
