'use client';
// Arte 1080×1920 (story) da escalação ANTES do jogo: o campinho com os 11, capitão, herói, banco e palpite.
// É o convite: "esse é meu time, monta o seu e me desafia". Só imagens do próprio site (o iPhone não captura as de fora).
import { forwardRef } from 'react';

const OURO = '#F5C400';

export type JogadorArte = { nome: string; foto: string | null; posicao: string; x: number; y: number; capitao: boolean; heroi: boolean };
export type DadosArteEscalacao = {
  competicao: string; rodada: number; adversario: string; casa: boolean; formacao: string;
  titulares: JogadorArte[]; banco: { nome: string; foto: string | null }[];
  palpite: { nov: number; adv: number }; nome: string; avatar: string | null;
};

const escudo = (nome: string) => `/api/tigre-fc/escudo?c=${encodeURIComponent(nome)}`;
/** Nome que cabe: inteiro até `max` letras; senão o sobrenome (campo) ou o primeiro nome (banco). */
const curto = (n: string, max = 12, primeiro = false) => {
  const p = n.trim().split(/\s+/);
  return n.length <= max || p.length < 2 ? n : primeiro ? p[0] : p[p.length - 1];
};

/** Uma linha por setor (ataque em cima, goleiro embaixo), com espaço igual entre elas. */
const SETOR: Record<string, number> = { ATA: 0, MEI: 1, VOL: 2, LAT: 3, ZAG: 3, GOL: 4 };
function linhasDoCampo(ts: { posicao: string; y: number }[]) {
  const setores = [...new Set(ts.map((t) => SETOR[t.posicao] ?? 2))].sort((a, b) => a - b);
  const n = setores.length;
  return (t: { posicao: string; y: number }) => {
    const si = setores.indexOf(SETOR[t.posicao] ?? 2);
    const doSetor = ts.filter((o) => (SETOR[o.posicao] ?? 2) === (SETOR[t.posicao] ?? 2)).map((o) => o.y);
    const meio = (Math.min(...doSetor) + Math.max(...doSetor)) / 2;
    const base = n > 1 ? si / (n - 1) : 0.5;
    return Math.min(1, Math.max(0, base + ((t.y - meio) / 100) * 0.25)); // leve degrau dentro do setor (lateral mais à frente)
  };
}

const ArteEscalacao = forwardRef<HTMLDivElement, { d: DadosArteEscalacao }>(function ArteEscalacao({ d }, ref) {
  const fonte = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const mandante = d.casa ? 'Novorizontino' : d.adversario;
  const visitante = d.casa ? d.adversario : 'Novorizontino';
  const pm = d.casa ? d.palpite.nov : d.palpite.adv, pv = d.casa ? d.palpite.adv : d.palpite.nov;
  const avatarLocal = d.avatar && d.avatar.startsWith('/') ? d.avatar : null;
  // Campo: 960×1020, posições em % (y=96 é o goleiro, embaixo)
  const CW = 960, CH = 1020, FOTO = 132;
  const linha = linhasDoCampo(d.titulares);

  return (
    <div ref={ref} style={{
      width: 1080, height: 1920, position: 'relative', overflow: 'hidden', fontFamily: fonte, color: '#fff',
      background: 'radial-gradient(circle at 50% 30%, rgba(245,196,0,.22), transparent 55%), linear-gradient(180deg, #0b0b0b 0%, #000 60%, #0b0900 100%)',
    }}>
      <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 18, background: `repeating-linear-gradient(135deg, ${OURO} 0 28px, #000 28px 56px)` }} />

      {/* topo */}
      <div style={{ position: 'absolute', top: 64, left: 60, right: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, minWidth: 0 }}>
          <div style={{ width: 96, height: 96, borderRadius: 999, border: `5px solid ${OURO}`, overflow: 'hidden', background: '#18181b', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: OURO }}>
            {avatarLocal ? <img src={avatarLocal} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (d.nome.trim()[0] ?? 'T').toUpperCase()}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 8, color: OURO, textTransform: 'uppercase' }}>Minha escalação</div>
            <div style={{ fontSize: 48, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1.05, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 560 }}>{d.nome}</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <img src={escudo(mandante)} alt="" style={{ width: 84, height: 84, objectFit: 'contain' }} />
          <span style={{ fontSize: 30, fontWeight: 900, color: OURO }}>×</span>
          <img src={escudo(visitante)} alt="" style={{ width: 84, height: 84, objectFit: 'contain' }} />
        </div>
      </div>
      <div style={{ position: 'absolute', top: 186, left: 60, right: 60, fontSize: 24, fontWeight: 800, letterSpacing: 4, color: '#a1a1aa', textTransform: 'uppercase' }}>
        {d.competicao} · Rodada {d.rodada} · {mandante} × {visitante} · <span style={{ color: '#fff' }}>{d.formacao}</span>
      </div>

      {/* campo */}
      <div style={{ position: 'absolute', top: 240, left: 60, width: CW, height: CH, borderRadius: 40, overflow: 'hidden',
        background: 'repeating-linear-gradient(180deg, #14532d 0 102px, #166534 102px 204px)', border: '3px solid rgba(255,255,255,.18)' }}>
        <div style={{ position: 'absolute', inset: 26, border: '3px solid rgba(255,255,255,.28)', borderRadius: 8 }} />
        <div style={{ position: 'absolute', left: 26, right: 26, top: CH / 2, height: 3, background: 'rgba(255,255,255,.28)' }} />
        <div style={{ position: 'absolute', left: CW / 2 - 110, top: CH / 2 - 110, width: 220, height: 220, borderRadius: 999, border: '3px solid rgba(255,255,255,.28)' }} />
        <div style={{ position: 'absolute', left: CW / 2 - 210, bottom: 26, width: 420, height: 160, border: '3px solid rgba(255,255,255,.28)', borderBottom: 'none' }} />
        <div style={{ position: 'absolute', left: CW / 2 - 210, top: 26, width: 420, height: 160, border: '3px solid rgba(255,255,255,.28)', borderTop: 'none' }} />
        {d.titulares.map((j, i) => {
          const cx = 70 + (j.x / 100) * (CW - 140), cy = 110 + linha(j) * (CH - 260);
          return (
            <div key={i} style={{ position: 'absolute', left: cx - 90, top: cy - FOTO / 2, width: 180, textAlign: 'center' }}>
              <div style={{ position: 'relative', width: FOTO, height: FOTO, margin: '0 auto' }}>
                <div style={{ width: FOTO, height: FOTO, borderRadius: 999, overflow: 'hidden', background: '#0a0a0a',
                  border: `5px solid ${j.capitao ? OURO : j.heroi ? '#22d3ee' : 'rgba(255,255,255,.85)'}`, boxShadow: '0 10px 30px rgba(0,0,0,.6)' }}>
                  {j.foto && <img src={j.foto} alt="" style={{ width: '100%', height: '150%', objectFit: 'cover', objectPosition: 'top' }} />}
                </div>
                {j.capitao && <span style={{ position: 'absolute', right: -6, top: -6, width: 46, height: 46, lineHeight: '46px', borderRadius: 999, background: OURO, color: '#000', fontSize: 26, fontWeight: 900 }}>C</span>}
                {j.heroi && <span style={{ position: 'absolute', left: -6, top: -6, width: 46, height: 46, lineHeight: '46px', borderRadius: 999, background: '#22d3ee', color: '#000', fontSize: 26, fontWeight: 900 }}>★</span>}
              </div>
              <div style={{ marginTop: 8, display: 'inline-block', maxWidth: 180, padding: '4px 12px', borderRadius: 10, background: 'rgba(0,0,0,.78)',
                fontSize: 24, fontWeight: 900, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{curto(j.nome)}</div>
            </div>
          );
        })}
      </div>

      {/* banco + palpite */}
      <div style={{ position: 'absolute', top: 1290, left: 60, right: 60, display: 'flex', gap: 24, alignItems: 'stretch' }}>
        <div style={{ flex: 1, borderRadius: 30, border: '2px solid rgba(255,255,255,.12)', background: 'rgba(255,255,255,.05)', padding: '20px 22px' }}>
          <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 6, color: OURO, textTransform: 'uppercase' }}>Banco</div>
          <div style={{ marginTop: 12, display: 'flex', gap: 12 }}>
            {d.banco.length ? d.banco.map((b, i) => (
              <div key={i} style={{ width: 104, textAlign: 'center' }}>
                <div style={{ width: 84, height: 84, margin: '0 auto', borderRadius: 999, overflow: 'hidden', border: '3px solid rgba(255,255,255,.4)', background: '#0a0a0a' }}>
                  {b.foto && <img src={b.foto} alt="" style={{ width: '100%', height: '150%', objectFit: 'cover', objectPosition: 'top' }} />}
                </div>
                <div style={{ marginTop: 6, fontSize: 17, fontWeight: 800, textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{curto(b.nome, 10, true)}</div>
              </div>
            )) : <div style={{ fontSize: 24, color: '#71717a' }}>Sem reservas</div>}
          </div>
        </div>
        <div style={{ width: 280, borderRadius: 30, border: `3px solid ${OURO}`, background: 'rgba(245,196,0,.1)', padding: '20px 18px', textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 900, letterSpacing: 6, color: OURO, textTransform: 'uppercase' }}>Meu palpite</div>
          <div style={{ marginTop: 10, fontSize: 96, fontWeight: 900, fontStyle: 'italic', lineHeight: 1 }}>{pm}<span style={{ color: OURO, margin: '0 12px' }}>×</span>{pv}</div>
        </div>
      </div>

      {/* legenda */}
      <div style={{ position: 'absolute', top: 1520, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 34, fontSize: 24, fontWeight: 800, color: '#d4d4d8' }}>
        <span><b style={{ color: OURO }}>C</b> capitão vale o dobro</span>
        <span><b style={{ color: '#22d3ee' }}>★</b> meu herói da rodada</span>
      </div>

      {/* desafio */}
      <div style={{ position: 'absolute', bottom: 80, left: 0, right: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 58, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1.05 }}>
          Monta o seu<br /><span style={{ color: OURO }}>e me desafia</span>
        </div>
        <div style={{ marginTop: 22, display: 'inline-block', padding: '16px 34px', borderRadius: 999, background: OURO, color: '#000', fontSize: 34, fontWeight: 900 }}>
          onovorizontino.com.br/tigre-fc
        </div>
      </div>
      <div style={{ position: 'absolute', inset: 'auto 0 0 0', height: 18, background: `repeating-linear-gradient(135deg, ${OURO} 0 28px, #000 28px 56px)` }} />
    </div>
  );
});

export default ArteEscalacao;
