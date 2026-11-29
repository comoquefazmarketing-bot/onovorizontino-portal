'use client';
// Arte 1080×1920 (story) do resultado da rodada no Tigre FC: pontos, posição, capitão, palpite e provocação.
// Renderizada fora da tela só para virar imagem. Só usa imagens do próprio site (o iPhone não captura as de fora).
import { forwardRef } from 'react';
import { CLUBE } from '@/data/clube';

const OURO = '#F5C400';

export type DadosArteRodada = {
  competicao: string; rodada: number; adversario: string; casa: boolean; placarNov: number; placarAdv: number;
  total: number; posicao: number | null; participantes: number | null;
  geral: { posicao: number; antes: number | null; total: number } | null;
  capitao: { nome: string; pontos: number } | null;
  palpite: { nov: number; adv: number } | null;
  destaques: string[];
  nome: string; avatar: string | null;
};

const escudo = (nome: string) => `/api/tigre-fc/escudo?c=${encodeURIComponent(nome)}`;

function Variacao({ g }: { g: NonNullable<DadosArteRodada['geral']> }) {
  if (g.antes === null) return <span style={{ color: OURO }}>estreia</span>;
  const d = g.antes - g.posicao;
  if (d > 0) return <span style={{ color: '#22c55e' }}>▲ {d}</span>;
  if (d < 0) return <span style={{ color: '#f87171' }}>▼ {-d}</span>;
  return <span style={{ color: '#a1a1aa' }}>=</span>;
}

const ArteRodada = forwardRef<HTMLDivElement, { d: DadosArteRodada }>(function ArteRodada({ d }, ref) {
  const fonte = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const mandante = d.casa ? CLUBE : d.adversario;
  const visitante = d.casa ? d.adversario : CLUBE;
  const gm = d.casa ? d.placarNov : d.placarAdv, gv = d.casa ? d.placarAdv : d.placarNov;
  const cravou = d.palpite && d.palpite.nov === d.placarNov && d.palpite.adv === d.placarAdv;
  const sinal = (a: number, b: number) => Math.sign(a - b);
  const resultadoCerto = d.palpite && !cravou && sinal(d.palpite.nov, d.palpite.adv) === sinal(d.placarNov, d.placarAdv);
  const avatarLocal = d.avatar && d.avatar.startsWith('/') ? d.avatar : null;
  const inicial = (d.nome.trim()[0] ?? 'T').toUpperCase();
  const caixa: React.CSSProperties = { borderRadius: 36, border: '2px solid rgba(255,255,255,.12)', background: 'rgba(255,255,255,.05)', padding: '30px 34px' };
  const rotulo: React.CSSProperties = { fontSize: 24, fontWeight: 900, letterSpacing: 6, textTransform: 'uppercase', color: '#a1a1aa' };

  return (
    <div ref={ref} style={{
      width: 1080, height: 1920, position: 'relative', overflow: 'hidden', fontFamily: fonte, color: '#fff',
      background: `radial-gradient(circle at 50% 38%, rgba(245,196,0,.30), transparent 52%), linear-gradient(180deg, #0b0b0b 0%, #000 55%, #0b0900 100%)`,
    }}>
      <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 18, background: `repeating-linear-gradient(135deg, ${OURO} 0 28px, #000 28px 56px)` }} />
      <div style={{ position: 'absolute', inset: 'auto 0 0 0', height: 18, background: `repeating-linear-gradient(135deg, ${OURO} 0 28px, #000 28px 56px)` }} />

      {/* topo: torcedor */}
      <div style={{ position: 'absolute', top: 80, left: 80, right: 80, display: 'flex', alignItems: 'center', gap: 26 }}>
        <div style={{ width: 120, height: 120, borderRadius: 999, border: `6px solid ${OURO}`, overflow: 'hidden', background: '#18181b',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: OURO, flexShrink: 0 }}>
          {avatarLocal ? <img src={avatarLocal} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : inicial}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 26, fontWeight: 900, letterSpacing: 10, color: OURO, textTransform: 'uppercase' }}>Tigre FC · {d.competicao}</div>
          <div style={{ marginTop: 6, fontSize: 60, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.nome}</div>
        </div>
      </div>

      {/* jogo */}
      <div style={{ position: 'absolute', top: 290, left: 80, right: 80, ...caixa, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ ...rotulo, position: 'absolute', top: 20, left: 0, right: 0, textAlign: 'center', fontSize: 20 }}>Rodada {d.rodada}</div>
        <img src={escudo(mandante)} alt="" style={{ width: 150, height: 150, objectFit: 'contain', marginTop: 24 }} />
        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <div style={{ fontSize: 120, fontWeight: 900, fontStyle: 'italic', lineHeight: 1, letterSpacing: -2 }}>{gm}<span style={{ color: OURO, margin: '0 22px' }}>×</span>{gv}</div>
          <div style={{ marginTop: 8, fontSize: 26, fontWeight: 700, color: '#d4d4d8' }}>{mandante} × {visitante}</div>
        </div>
        <img src={escudo(visitante)} alt="" style={{ width: 150, height: 150, objectFit: 'contain', marginTop: 24 }} />
      </div>

      {/* pontos */}
      <div style={{ position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ ...rotulo, color: OURO }}>Fiz na rodada</div>
        <div style={{ fontSize: 330, fontWeight: 900, fontStyle: 'italic', lineHeight: 0.95, letterSpacing: -10, textShadow: '0 0 80px rgba(245,196,0,.45)' }}>
          {d.total}<span style={{ fontSize: 110, color: OURO, letterSpacing: 0, marginLeft: 12 }}>pts</span>
        </div>
      </div>

      {/* posições */}
      <div style={{ position: 'absolute', top: 1060, left: 80, right: 80, display: 'flex', gap: 24 }}>
        <div style={{ ...caixa, flex: 1, textAlign: 'center' }}>
          <div style={rotulo}>Na rodada</div>
          <div style={{ marginTop: 6, fontSize: 92, fontWeight: 900, fontStyle: 'italic', lineHeight: 1 }}>{d.posicao ? `${d.posicao}º` : '—'}</div>
          {d.participantes ? <div style={{ marginTop: 6, fontSize: 26, color: '#a1a1aa', fontWeight: 700 }}>de {d.participantes}</div> : null}
        </div>
        <div style={{ ...caixa, flex: 1, textAlign: 'center' }}>
          <div style={rotulo}>No geral</div>
          <div style={{ marginTop: 6, fontSize: 92, fontWeight: 900, fontStyle: 'italic', lineHeight: 1 }}>{d.geral ? `${d.geral.posicao}º` : '—'}</div>
          {d.geral ? <div style={{ marginTop: 6, fontSize: 30, fontWeight: 900 }}><Variacao g={d.geral} /></div> : null}
        </div>
      </div>

      {/* capitão e palpite */}
      <div style={{ position: 'absolute', top: 1360, left: 80, right: 80, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {d.capitao && (
          <div style={{ ...caixa, padding: '22px 34px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 34, fontWeight: 900, textTransform: 'uppercase', fontStyle: 'italic' }}>
              <span style={{ display: 'inline-block', width: 52, height: 52, lineHeight: '52px', borderRadius: 999, background: OURO, color: '#000', textAlign: 'center', marginRight: 18, fontStyle: 'normal' }}>C</span>
              {d.capitao.nome}
            </span>
            <span style={{ fontSize: 40, fontWeight: 900, color: d.capitao.pontos >= 0 ? OURO : '#f87171' }}>{d.capitao.pontos > 0 ? '+' : ''}{d.capitao.pontos}</span>
          </div>
        )}
        {d.palpite && (
          <div style={{ ...caixa, padding: '22px 34px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 34, fontWeight: 900, textTransform: 'uppercase', fontStyle: 'italic' }}>Palpite {d.palpite.nov}×{d.palpite.adv}</span>
            <span style={{ fontSize: 32, fontWeight: 900, color: cravou ? '#22c55e' : resultadoCerto ? OURO : '#a1a1aa' }}>
              {cravou ? 'CRAVEI! +15' : resultadoCerto ? 'Resultado certo +5' : 'Não foi dessa vez'}
            </span>
          </div>
        )}
        {d.destaques.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
            {d.destaques.map((t) => (
              <span key={t} style={{ padding: '12px 26px', borderRadius: 999, border: `3px solid ${OURO}`, color: OURO, fontSize: 28, fontWeight: 900, textTransform: 'uppercase' }}>{t}</span>
            ))}
          </div>
        )}
      </div>

      {/* provocação */}
      <div style={{ position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 50, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase' }}>Duvido você <span style={{ color: OURO }}>me passar</span></div>
        <div style={{ marginTop: 18, display: 'inline-block', padding: '16px 34px', borderRadius: 999, background: OURO, color: '#000',
          fontSize: 34, fontWeight: 900, letterSpacing: 1 }}>onovorizontino.com.br/tigre-fc</div>
      </div>
    </div>
  );
});

export default ArteRodada;
