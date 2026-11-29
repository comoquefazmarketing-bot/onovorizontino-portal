'use client';
// Arte 1080×1920 (story) da escalação ANTES do jogo, com cara de game: o mesmo campo da tela de escalar
// (Arena Tigre FC, câmera atrás do gol, cards estilo EA FC), HUD com capitão/herói/palpite e o desafio.
// Renderizada fora da tela só para virar imagem. Só imagens do próprio site (o iPhone não captura as de fora).
import { forwardRef } from 'react';
import CardFifa from '../pre-temporada/CardFifa';
import { SombrasHolofote, BrilhoHolofote, TorresHolofote } from '../pre-temporada/Holofotes';
import { projetar } from '@/lib/tigre-fc/perspectiva';
import type { SlotCampo } from '../pre-temporada/Campo3D';
import type { Atleta2027 } from '@/data/tigre-fc-2027';
import { CLUBE } from '@/data/clube';

export type DadosArteEscalacao = {
  competicao: string; rodada: number; adversario: string; casa: boolean; formacao: string;
  slots: SlotCampo[]; capitao: string | null; heroi: string | null; banco: Atleta2027[];
  palpite: { nov: number; adv: number }; nome: string; avatar: string | null;
};

const W = 1080, H = 1920;
const OURO = '#c89b3c', CLARO = '#f0e6d2';
const escudo = (nome: string) => `/api/tigre-fc/escudo?c=${encodeURIComponent(nome)}`;
const corte = (c: number) => `polygon(${c}px 0,calc(100% - ${c}px) 0,100% ${c}px,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,${c}px 100%,0 calc(100% - ${c}px),0 ${c}px)`;

/** Uma linha por setor (ataque no fundo, goleiro perto da câmera): no story ninguém fica escondido atrás de ninguém. */
const SETOR: Record<string, number> = { ATA: 0, MEI: 1, VOL: 2, LAT: 3, ZAG: 3, GOL: 4 };
function profundidadePorSetor(slots: SlotCampo[]) {
  const setores = [...new Set(slots.map((s) => SETOR[s.posicao] ?? 2))].sort((a, b) => a - b);
  return (s: SlotCampo) => {
    const k = SETOR[s.posicao] ?? 2;
    const doSetor = slots.filter((o) => (SETOR[o.posicao] ?? 2) === k).map((o) => o.y);
    const meio = (Math.min(...doSetor) + Math.max(...doSetor)) / 2;
    const t = setores.length > 1 ? setores.indexOf(k) / (setores.length - 1) : 0.5;
    return Math.min(97, Math.max(3, 8 + t * 88 + (s.y - meio) * 0.3)); // lateral um pouco à frente do zagueiro
  };
}

function Chip({ rotulo, valor, cor = CLARO }: { rotulo: string; valor: string; cor?: string }) {
  return (
    <span style={{ border: `1px solid ${OURO}`, background: 'rgba(10,20,28,.85)', padding: '10px 16px', clipPath: corte(9), display: 'inline-flex', gap: 10, alignItems: 'baseline', maxWidth: 470 }}>
      <span style={{ color: OURO, fontSize: 17, fontWeight: 900, letterSpacing: 3 }}>{rotulo}</span>
      <span style={{ color: cor, fontSize: 24, fontWeight: 900, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{valor}</span>
    </span>
  );
}

const ArteEscalacao = forwardRef<HTMLDivElement, { d: DadosArteEscalacao }>(function ArteEscalacao({ d }, ref) {
  const mandante = d.casa ? CLUBE : d.adversario;
  const visitante = d.casa ? d.adversario : CLUBE;
  const pm = d.casa ? d.palpite.nov : d.palpite.adv, pv = d.casa ? d.palpite.adv : d.palpite.nov;
  const nomeDe = (id: string | null) => d.slots.find((s) => s.id === id)?.atleta?.nome ?? '—';
  const avatarLocal = d.avatar && d.avatar.startsWith('/') ? d.avatar : null;

  // Campo: mesmo enquadramento do pôster do Time dos Sonhos, mais alto (story)
  const CX = 40, CY = 300, CW = 1000, CH = 1130;
  const yDe = profundidadePorSetor(d.slots);

  return (
    <div ref={ref} style={{ width: W, height: H, position: 'relative', overflow: 'hidden', background: '#05090d', fontFamily: 'var(--font-barlow), Inter, sans-serif' }}>
      {/* Fundo: arena desfocada + scanlines + brilho dourado */}
      <img src="/tigre-fc/arena-tigre-fc.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(.35) saturate(1.2)', transform: 'scale(1.1)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 4px)' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 0%, rgba(200,155,60,.30), transparent 50%)' }} />

      {/* Moldura dourada com cantos cortados */}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="ae-ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={CLARO} /><stop offset=".5" stopColor={OURO} /><stop offset="1" stopColor="#785a28" /></linearGradient>
        </defs>
        <polygon points={`48,16 ${W - 48},16 ${W - 16},48 ${W - 16},${H - 48} ${W - 48},${H - 16} 48,${H - 16} 16,${H - 48} 16,48`} fill="none" stroke="url(#ae-ouro)" strokeWidth="3" />
        <polygon points={`64,30 ${W - 64},30 ${W - 30},64 ${W - 30},${H - 64} ${W - 64},${H - 30} 64,${H - 30} 30,${H - 64} 30,64`} fill="none" stroke={OURO} strokeOpacity=".35" strokeWidth="1" />
      </svg>

      {/* HUD: torcedor + confronto */}
      <div style={{ position: 'absolute', left: 70, right: 70, top: 62, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, minWidth: 0 }}>
          <div style={{ width: 100, height: 100, flexShrink: 0, clipPath: corte(16), background: `linear-gradient(140deg, ${CLARO}, ${OURO} 50%, #785a28)`, padding: 4 }}>
            <div style={{ width: '100%', height: '100%', clipPath: corte(14), background: '#0a141c', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', color: OURO, fontSize: 48, fontWeight: 900 }}>
              {avatarLocal ? <img src={avatarLocal} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (d.nome.trim()[0] ?? 'T').toUpperCase()}
            </div>
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ color: OURO, fontSize: 20, fontWeight: 900, letterSpacing: 6 }}>TIGRE FC · {d.competicao.toUpperCase()} · RODADA {d.rodada}</div>
            <div style={{ color: CLARO, fontSize: 64, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1, marginTop: 6, maxWidth: 600, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', textShadow: '0 4px 30px rgba(200,155,60,.45)' }}>{d.nome}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <img src={escudo(mandante)} alt="" style={{ width: 88, height: 88, objectFit: 'contain', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.6))' }} />
          <span style={{ color: OURO, fontSize: 32, fontWeight: 900, fontStyle: 'italic' }}>VS</span>
          <img src={escudo(visitante)} alt="" style={{ width: 88, height: 88, objectFit: 'contain', filter: 'drop-shadow(0 6px 14px rgba(0,0,0,.6))' }} />
        </div>
      </div>

      {/* Chips do HUD */}
      <div style={{ position: 'absolute', left: 70, right: 70, top: 200, display: 'flex', flexWrap: 'nowrap', gap: 10 }}>
        <Chip rotulo="FORMAÇÃO" valor={d.formacao} />
        <Chip rotulo="CAPITÃO ×2" valor={nomeDe(d.capitao)} cor="#FFE27A" />
        <Chip rotulo="HERÓI" valor={nomeDe(d.heroi)} cor="#7dd3fc" />
      </div>

      {/* Campo da Arena (igual à tela de escalar) */}
      <div style={{ position: 'absolute', left: CX, top: CY, width: CW, height: CH, overflow: 'hidden', clipPath: corte(28), border: `2px solid ${OURO}` }}>
        <img src="/tigre-fc/arena-tigre-fc.webp" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 62%' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(5,9,13,.35), rgba(5,9,13,0) 22%, rgba(5,9,13,0) 78%, rgba(5,9,13,.6))' }} />
        <TorresHolofote />
        {d.slots.slice().sort((a, b) => yDe(a) - yDe(b)).map((s) => {
          const q = projetar(s.x, yDe(s));
          const top = 19 + ((q.top - 32) / 60) * 72;
          const esc = 0.72 + (q.escala - 0.7) * 1.0;
          const heroi = d.heroi === s.id;
          return (
            <div key={s.id} style={{ position: 'absolute', left: `${q.left}%`, top: `${top}%`, transform: `translate(-50%,-55%) scale(${esc})`, transformOrigin: '50% 55%', zIndex: q.z }}>
              <SombrasHolofote w={150} x={s.x} />
              {(d.capitao === s.id || heroi) && (
                <div style={{ position: 'absolute', left: -46, right: -46, top: -46, bottom: -46, borderRadius: '50%',
                  background: `radial-gradient(closest-side, ${d.capitao === s.id ? 'rgba(245,196,0,.55)' : 'rgba(56,189,248,.5)'}, rgba(0,0,0,0))` }} />
              )}
              <div style={{ position: 'relative' }}>
                <CardFifa paraImagem tamanho="vitrine" atleta={s.atleta} capitao={d.capitao === s.id} selecionado={d.capitao === s.id || heroi} />
                <BrilhoHolofote raio={16} />
              </div>
              {heroi && (
                <div style={{ position: 'absolute', top: -22, left: '50%', marginLeft: -22, width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(140deg,#e0f2fe,#38bdf8)', color: '#04121c', border: '3px solid #04121c', boxShadow: '0 0 18px rgba(56,189,248,.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 900 }}>★</div>
              )}
            </div>
          );
        })}
      </div>

      {/* Banco + palpite */}
      <div style={{ position: 'absolute', left: 40, right: 40, top: 1452, display: 'flex', gap: 16 }}>
        <div style={{ flex: 1, border: `1px solid ${OURO}`, background: 'rgba(10,20,28,.85)', clipPath: corte(18), padding: '14px 16px 12px' }}>
          <div style={{ color: OURO, fontSize: 17, fontWeight: 900, letterSpacing: 4 }}>BANCO · PONTUA SE ENTRAR</div>
          <div style={{ marginTop: 10, display: 'flex', gap: 8, height: 165 }}>
            {d.banco.length ? d.banco.map((a) => (
              <div key={a.id} style={{ width: 120, height: 165, position: 'relative' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.8)', transformOrigin: '0 0' }}>
                  <CardFifa paraImagem tamanho="vitrine" atleta={a} />
                </div>
              </div>
            )) : <div style={{ color: '#a09b8c', fontSize: 24, alignSelf: 'center' }}>Sem reservas</div>}
          </div>
        </div>
        <div style={{ width: 236, border: `2px solid ${OURO}`, background: 'linear-gradient(165deg, rgba(60,44,0,.85), rgba(8,8,8,.92) 75%)', clipPath: corte(18), padding: '14px 10px', textAlign: 'center', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ color: OURO, fontSize: 17, fontWeight: 900, letterSpacing: 4 }}>MEU PALPITE</div>
          <div style={{ color: CLARO, fontSize: 96, fontWeight: 900, fontStyle: 'italic', lineHeight: 1, marginTop: 8, textShadow: '0 0 30px rgba(200,155,60,.5)' }}>
            {pm}<span style={{ color: OURO, margin: '0 8px' }}>×</span>{pv}
          </div>
        </div>
      </div>

      {/* Desafio */}
      <div style={{ position: 'absolute', left: 70, right: 70, bottom: 64, textAlign: 'center' }}>
        <div style={{ color: CLARO, fontSize: 58, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1, textShadow: '0 4px 30px rgba(200,155,60,.45)' }}>
          Monta o seu e <span style={{ color: '#5bd66f' }}>me desafia</span>
        </div>
        <div style={{ marginTop: 20, display: 'inline-block', background: 'linear-gradient(#5bd66f,#2e9e45)', color: '#04140a', fontWeight: 900, fontSize: 30, letterSpacing: 2, padding: '18px 34px', clipPath: 'polygon(16px 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,16px 100%,0 50%)' }}>
          ONOVORIZONTINO.COM.BR/TIGRE-FC
        </div>
      </div>
    </div>
  );
});

export default ArteEscalacao;
