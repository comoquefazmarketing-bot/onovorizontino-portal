'use client';
import type { Atleta2027 } from '@/data/tigre-fc-2027';
import { POSICAO_LABEL } from '@/data/tigre-fc-2027';

interface Props {
  atleta?: Atleta2027 | null;
  /** Nome livre para card de "contratação dos sonhos" */
  sonho?: { nome: string; clube: string; posicao: string } | null;
  vazioLabel?: string;
  tamanho?: 'mini' | 'normal';
  capitao?: boolean;
  onClick?: () => void;
}

const SELO: Record<string, { txt: string; cor: string }> = {
  renovado: { txt: 'RENOVOU', cor: '#4ade80' },
  contrato: { txt: 'ATÉ 2027+', cor: '#F5C400' },
  reforco:  { txt: 'REFORÇO', cor: '#60a5fa' },
};

function iniciais(nome: string) {
  return nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export default function CardAtleta({ atleta, sonho, vazioLabel = 'Reforço a anunciar', tamanho = 'normal', capitao, onClick }: Props) {
  const mini = tamanho === 'mini';
  const w = mini ? 64 : 150;
  const h = mini ? 86 : 210;
  const base: React.CSSProperties = {
    width: w, height: h, borderRadius: mini ? 10 : 16, overflow: 'hidden', position: 'relative',
    cursor: onClick ? 'pointer' : 'default', flexShrink: 0,
    boxShadow: '0 8px 24px rgba(0,0,0,.45)',
  };

  /* Card vazio — logos Novorizontino + FURIA */
  if (!atleta && !sonho) {
    return (
      <button type="button" onClick={onClick} style={{ ...base, border: '1px dashed rgba(245,196,0,.55)', background: '#F5C400', padding: 0 }}
        aria-label={vazioLabel}>
        <img src="/tigre-fc/card-vazio.png" alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,.82)', padding: mini ? '3px 2px' : '8px 6px' }}>
          <div style={{ color: '#F5C400', fontSize: mini ? 7 : 10, fontWeight: 900, textTransform: 'uppercase', letterSpacing: 1, lineHeight: 1.1 }}>
            {mini ? '+' : vazioLabel}
          </div>
        </div>
      </button>
    );
  }

  /* Card de contratação dos sonhos */
  if (sonho) {
    return (
      <button type="button" onClick={onClick} style={{ ...base, border: '2px solid #60a5fa', background: 'linear-gradient(160deg,#1e3a8a,#0b1020 70%)', padding: 0 }}>
        {capitao && <Bracadeira mini={mini} />}
        <div style={{ position: 'absolute', top: mini ? 6 : 14, left: 0, right: 0, textAlign: 'center', color: '#93c5fd', fontSize: mini ? 7 : 10, fontWeight: 900, letterSpacing: 2 }}>
          {mini ? sonho.posicao : `SONHO · ${sonho.posicao}`}
        </div>
        <div style={{ position: 'absolute', top: '30%', left: 0, right: 0, textAlign: 'center', color: '#fff', fontSize: mini ? 18 : 44, fontWeight: 900, fontStyle: 'italic' }}>
          {iniciais(sonho.nome)}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,.75)', padding: mini ? '3px 2px' : '8px 6px', textAlign: 'center' }}>
          <div style={{ color: '#fff', fontSize: mini ? 8 : 13, fontWeight: 900, textTransform: 'uppercase', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sonho.nome}</div>
          {!mini && <div style={{ color: '#93c5fd', fontSize: 9, fontWeight: 700, marginTop: 2 }}>{sonho.clube}</div>}
        </div>
      </button>
    );
  }

  const a = atleta!;
  const selo = SELO[a.status];
  return (
    <button type="button" onClick={onClick} style={{ ...base, border: '2px solid rgba(245,196,0,.6)', background: 'linear-gradient(160deg,#2a2100,#0a0a0a 70%)', padding: 0 }}>
      {a.foto ? (
        <img src={a.foto} alt={a.nome} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }} />
      ) : (
        <div style={{ position: 'absolute', top: '28%', left: 0, right: 0, textAlign: 'center', color: '#F5C400', fontSize: mini ? 18 : 44, fontWeight: 900, fontStyle: 'italic' }}>{iniciais(a.nome)}</div>
      )}
      {capitao && <Bracadeira mini={mini} />}
      {!mini && (
        <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(0,0,0,.75)', color: selo.cor, fontSize: 8, fontWeight: 900, letterSpacing: 1, padding: '3px 6px', borderRadius: 4 }}>
          {selo.txt}
        </div>
      )}
      {!mini && a.numero != null && (
        <div style={{ position: 'absolute', top: 6, right: 8, color: '#F5C400', fontSize: 22, fontWeight: 900, fontStyle: 'italic', textShadow: '0 2px 6px #000' }}>{a.numero}</div>
      )}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, background: 'linear-gradient(to top, rgba(0,0,0,.95), rgba(0,0,0,.6))', padding: mini ? '3px 2px' : '10px 6px 8px', textAlign: 'center' }}>
        <div style={{ color: '#fff', fontSize: mini ? 8 : 14, fontWeight: 900, textTransform: 'uppercase', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.nome}</div>
        {!mini && <div style={{ color: '#F5C400', fontSize: 9, fontWeight: 700, marginTop: 2, textTransform: 'uppercase', letterSpacing: 1 }}>{a.detalhe ?? POSICAO_LABEL[a.posicao]}</div>}
      </div>
    </button>
  );
}

function Bracadeira({ mini }: { mini: boolean }) {
  return (
    <div style={{ position: 'absolute', top: mini ? 2 : 34, right: mini ? 2 : 8, zIndex: 2, background: '#F5C400', color: '#000', fontWeight: 900, fontSize: mini ? 8 : 11, width: mini ? 14 : 22, height: mini ? 14 : 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #000' }}>
      C
    </div>
  );
}
