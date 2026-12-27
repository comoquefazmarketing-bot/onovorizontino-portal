'use client';
// Card de atleta estilo EA FC: vidro (backdrop-blur), gradiente por raridade, brilho neon e reflexo.
import type { Atleta2027 } from '@/data/tigre-fc-2027';
import { POSICAO_LABEL } from '@/data/tigre-fc-2027';
import { emNegociacao } from '@/lib/tigre-fc/em-negociacao';

/** Inclinação 3D: escreve só variáveis CSS no próprio card (sem re-render). O CSS cuida de "reduzir movimento". */
function inclinar(e: React.PointerEvent<HTMLButtonElement>) {
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  el.style.setProperty('--ry', `${((x - .5) * 28).toFixed(1)}deg`);
  el.style.setProperty('--rx', `${((.5 - y) * 28).toFixed(1)}deg`);
  el.style.setProperty('--gx', `${(x * 100).toFixed(0)}%`);
  el.style.setProperty('--gy', `${(y * 100).toFixed(0)}%`);
  el.style.setProperty('--holo', '1');
}
function soltar(e: React.PointerEvent<HTMLButtonElement>) {
  for (const v of ['--rx', '--ry', '--holo']) e.currentTarget.style.removeProperty(v);
}

export type Raridade = 'lenda' | 'ouro' | 'neon' | 'prata' | 'sonho' | 'heroi' | 'vazio';

export const RARIDADE: Record<Raridade, { borda: string; brilho: string; fundo: string; texto: string; selo: string }> = {
  lenda: { borda: 'linear-gradient(140deg,#fffbe0,#F5C400 18%,#8a6500 34%,#ffe98f 50%,#b88a00 66%,#5c4300 82%,#fff1a8)', brilho: 'rgba(245,196,0,.65)', fundo: 'linear-gradient(165deg,rgba(60,44,0,.85),rgba(8,8,8,.92) 70%)', texto: '#FFE27A', selo: 'LENDA' },
  ouro:  { borda: 'linear-gradient(140deg,#fff0b0,#c99a12 24%,#6e5208 42%,#ffe58a 56%,#a87f0e 76%,#ffe58a)',              brilho: 'rgba(245,196,0,.45)', fundo: 'linear-gradient(165deg,rgba(45,34,0,.8),rgba(8,8,8,.9) 70%)',  texto: '#F5C400', selo: 'ATÉ 2028' },
  neon:  { borda: 'linear-gradient(140deg,#7CFFB2,#18c964 50%,#7CFFB2)',              brilho: 'rgba(74,222,128,.55)', fundo: 'linear-gradient(165deg,rgba(6,48,26,.8),rgba(6,8,8,.92) 70%)', texto: '#7CFFB2', selo: 'RENOVOU' },
  prata: { borda: 'linear-gradient(140deg,#f4f4f5,#9ca3af 50%,#f4f4f5)',              brilho: 'rgba(212,212,216,.45)', fundo: 'linear-gradient(165deg,rgba(39,39,42,.85),rgba(8,8,8,.92) 70%)', texto: '#E4E4E7', selo: 'ATÉ 2026' },
  sonho: { borda: 'linear-gradient(140deg,#a5b4fc,#60a5fa 35%,#c084fc 70%,#a5b4fc)',   brilho: 'rgba(129,140,248,.6)', fundo: 'linear-gradient(165deg,rgba(30,27,75,.85),rgba(8,6,20,.92) 70%)', texto: '#C7D2FE', selo: 'SONHO' },
  heroi: { borda: 'linear-gradient(140deg,#e6feff,#00F0FF 22%,#04606b 42%,#a5faff 56%,#00a9b8 78%,#e6feff)', brilho: 'rgba(0,240,255,.65)', fundo: 'linear-gradient(165deg,rgba(3,50,78,.88),rgba(6,8,12,.94) 70%)', texto: '#7DF7FF', selo: 'HERÓI' },
  vazio: { borda: 'linear-gradient(140deg,var(--pos,#e8c55a),#14141c 50%,var(--pos,#e8c55a))', brilho: 'var(--pos,rgba(212,175,55,.35))', fundo: '#05050A', texto: '#D4AF37', selo: '' },
};

// Fundo claro atrás da foto: com mix-blend-mode multiply, o branco do estúdio vira a cor do card
export const FUNDO_FOTO: Record<Raridade, string> = {
  lenda: 'radial-gradient(circle at 50% 30%, #fff6c8 0%, #f5c400 55%, #b8860b 100%)',
  ouro:  'radial-gradient(circle at 50% 30%, #fff1b8 0%, #e8b923 60%, #9a7414 100%)',
  neon:  'radial-gradient(circle at 50% 30%, #d9ffe9 0%, #4ade80 60%, #15803d 100%)',
  prata: 'radial-gradient(circle at 50% 30%, #ffffff 0%, #d4d4d8 55%, #71717a 100%)',
  sonho: 'radial-gradient(circle at 50% 30%, #eef0ff 0%, #a5b4fc 55%, #7c3aed 100%)',
  heroi: 'radial-gradient(circle at 50% 30%, #f0feff 0%, #5ff5ff 55%, #007c8a 100%)',
  vazio: '#000',
};

/** Trama de fibra de carbono (só gradiente: sai igual na imagem de compartilhar). */
const CARBONO = 'repeating-linear-gradient(45deg, rgba(255,255,255,.09) 0 2px, transparent 2px 5px), repeating-linear-gradient(-45deg, rgba(0,0,0,.4) 0 2px, transparent 2px 5px)';

/** Identidade de cor por setor do campo, em tons sóbrios (goleiro âmbar, defesa azul-aço, meio sálvia, ataque violeta). */
export const COR_POSICAO: Record<string, string> = { GOL: '#D9A441', ZAG: '#5B9BB5', LAT: '#5B9BB5', VOL: '#62A583', MEI: '#62A583', ATA: '#9A80C6' };
/** Padrão único dos cards: grafite fosco, borda fina na cor do setor; o capitão é o único dourado. */
export const GRAFITE = '#0D1117', OURO_CAPITAO = '#E0B84C', COR_HEROI = '#CF6679';
type Tom = Omit<(typeof RARIDADE)['ouro'], 'selo'> & { foto: string };
const tom = (c: string): Tom => ({
  borda: `linear-gradient(160deg, color-mix(in srgb, ${c} 78%, #fff), ${c} 40%, color-mix(in srgb, ${c} 62%, ${GRAFITE}))`, brilho: `${c}4d`,
  fundo: GRAFITE, texto: `color-mix(in srgb, ${c} 72%, #fff)`, foto: `radial-gradient(circle at 50% 30%, #fff 0%, #d8dde3 45%, ${c} 100%)`,
});

export function raridadeDe(a: Atleta2027): Raridade {
  if (a.status === 'renovado') return 'neon';
  if (a.status === 'definir') return 'prata';
  return 'ouro';
}

interface Props {
  atleta?: Atleta2027 | null;
  sonho?: { nome: string; clube: string; posicao: string; foto?: string } | null;
  tamanho?: 'campo' | 'menu' | 'vitrine';
  capitao?: boolean;
  heroi?: boolean;
  selecionado?: boolean;
  arrastando?: boolean;
  /** Para artes de compartilhar: sem desfoque de vidro (vira um quadrado escuro na captura da imagem). */
  paraImagem?: boolean;
  vazioLabel?: string;
  onClick?: () => void;
}

const DIM = { campo: { w: 56, h: 76, r: 9 }, menu: { w: 128, h: 176, r: 14 }, vitrine: { w: 150, h: 206, r: 16 } };

function iniciais(nome: string) {
  return nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export default function CardFifa({ atleta, sonho, tamanho = 'vitrine', capitao, heroi, selecionado, arrastando, paraImagem, vazioLabel = 'A anunciar', onClick }: Props) {
  const d = DIM[tamanho];
  const mini = tamanho === 'campo';
  // Sem desfoque nos 11 mini-cards do campo: o fundo deles é opaco e o celular agradece
  const vidro = (v: string) => (paraImagem || mini ? undefined : v);
  const rar: Raridade = atleta ? (capitao ? 'lenda' : heroi ? 'heroi' : raridadeDe(atleta)) : sonho ? 'sonho' : 'vazio';
  const corPos = COR_POSICAO[atleta?.posicao ?? sonho?.posicao ?? ''];
  // A cor vem da posição; a raridade fica no selo (contrato, lenda, herói)
  const corCard = capitao ? OURO_CAPITAO : heroi ? COR_HEROI : corPos;
  const R = rar !== 'vazio' && corCard ? { ...tom(corCard), selo: RARIDADE[rar].selo } : { ...RARIDADE[rar], foto: FUNDO_FOTO[rar] };
  const inclina = !mini && !paraImagem && rar !== 'vazio';
  const negociando = emNegociacao(atleta?.id);
  const ativo = selecionado || capitao || heroi || arrastando;
  const nome = atleta?.nome ?? sonho?.nome ?? '';
  const fotoOrig = atleta?.foto || sonho?.foto;
  const temFoto = !!fotoOrig;
  // Recorte com fundo transparente (public/tigre-fc/atletas-recorte): a foto fica por cima do grid, sem tingir
  const recortada = !!fotoOrig?.startsWith('/tigre-fc/atletas/');
  const fotoCard = recortada ? fotoOrig!.replace('/tigre-fc/atletas/', '/tigre-fc/atletas-recorte/') : fotoOrig;
  const pos = atleta?.posicao ?? sonho?.posicao ?? '';
  const MESES = ['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];
  // Sem a duração do contrato divulgada, o selo não pode mostrar um ano (antes caía no "ATÉ 2028" padrão do ouro).
  const selo = (rar === 'ouro' || rar === 'prata') && atleta
    ? atleta.contratoAte
      ? `ATÉ ${MESES[Number(atleta.contratoAte.slice(5, 7)) - 1] ?? ''}/${atleta.contratoAte.slice(2, 4)}`
      : atleta.status === 'reforco' ? 'REFORÇO' : atleta.status === 'integrado' ? 'INTEGRADO' : 'NO ELENCO'
    : R.selo;

  return (
    <button type="button" onClick={onClick} aria-label={nome || vazioLabel}
      className={`card-fifa group${inclina ? ' card-fifa-3d' : ''}`}
      onPointerMove={inclina ? inclinar : undefined} onPointerLeave={inclina ? soltar : undefined}
      onPointerUp={inclina ? soltar : undefined} onPointerCancel={inclina ? soltar : undefined}
      data-especial={inclina && (capitao || atleta?.status === 'reforco') ? 'true' : undefined}
      data-neon={paraImagem || rar === 'vazio' ? undefined : mini || ativo ? 'true' : undefined}
      data-destaque={paraImagem ? undefined : capitao ? 'capitao' : heroi ? 'heroi' : undefined}
      data-ativo={ativo && !paraImagem ? 'true' : 'false'}
      style={{
        ['--tom' as string]: corCard,
        width: d.w, height: d.h, borderRadius: d.r, padding: 1.5, flexShrink: 0, position: 'relative',
        background: R.borda, cursor: onClick ? 'pointer' : 'default',
        // Só o mini-card do campo bloqueia o gesto (é arrastado); nos outros o dedo rola a fileira normalmente
        touchAction: mini ? 'none' : 'manipulation',
        // Na imagem de compartilhar o iPhone desenha box-shadow como retângulo: quem usa paraImagem põe o brilho por fora.
        boxShadow: paraImagem ? undefined : ativo
          ? `0 0 ${mini ? 10 : 18}px ${R.brilho}, 0 ${mini ? 4 : 12}px ${mini ? 10 : 26}px rgba(0,0,0,.55)`
          : `0 ${mini ? 4 : 10}px ${mini ? 10 : 24}px rgba(0,0,0,.55)`,
        transform: arrastando ? 'scale(1.12) rotate(-2deg)' : undefined,
        transition: 'box-shadow .25s, transform .2s',
      }}>
      <div style={{
        position: 'relative', width: '100%', height: '100%', borderRadius: d.r - 1.5, overflow: 'hidden',
        background: rar === 'vazio' ? GRAFITE : `${CARBONO}, ${R.fundo}`, backdropFilter: vidro('blur(14px) saturate(160%)'), WebkitBackdropFilter: vidro('blur(14px) saturate(160%)'),
      }}>
        {/* Arte do card vazio: Novorizontino + FURIA */}
        {rar === 'vazio' && (
          <img src="/tigre-fc/card-vazio.webp" alt="" draggable={false} loading={paraImagem ? undefined : 'lazy'} decoding="async" style={{ position: 'absolute', left: '12%', right: '12%', top: '6%', bottom: mini ? '18%' : '24%', width: '76%', height: mini ? '76%' : '70%', objectFit: 'contain' }} />
        )}

        {/* Foto ou iniciais */}
        {(atleta?.foto || sonho?.foto) ? (
          <div style={{ position: 'absolute', inset: 0, zIndex: 0, background: recortada ? GRAFITE : R.foto }}>
            {/* z-0: brilho neon e cyber-grid da posição atrás do jogador (só eles acendem no hover/toque) */}
            <div className="tfc-card-fundo" style={{ position: 'absolute', inset: 0, zIndex: 0, background: `radial-gradient(circle at 50% 36%, ${corCard ? `${corCard}33` : R.brilho} 0%, ${corCard ? `${corCard}12` : 'transparent'} 48%, transparent 78%)` }} />
            <div className="tfc-card-grid" style={{ position: 'absolute', inset: 0, zIndex: 0, background: `linear-gradient(${corCard ? `${corCard}14` : 'rgba(255,255,255,.08)'} 1px, transparent 1px) 0 0 / 100% ${mini ? 7 : 14}px, linear-gradient(90deg, ${corCard ? `${corCard}14` : 'rgba(255,255,255,.08)'} 1px, transparent 1px) 0 0 / ${mini ? 7 : 14}px 100%` }} />
            <div className="card-fifa-reflexo" style={{ zIndex: 1 }} />
            {inclina && <div className="card-fifa-holo" style={{ zIndex: 1 }} />}
            {inclina && <div className="card-fifa-foil" style={{ zIndex: 1 }} />}
            {/* z-10: foto recortada em cores naturais, sem filtro nem mistura de cor */}
            <img src={fotoCard} alt="" draggable={false} loading={paraImagem ? undefined : 'lazy'} decoding="async"
              style={{ position: 'absolute', left: 0, top: mini ? 9 : 0, zIndex: 10, width: '100%', height: mini ? 'calc(100% - 9px)' : '100%', objectFit: 'cover', objectPosition: 'center top', mixBlendMode: recortada ? undefined : 'multiply', maskImage: 'linear-gradient(to bottom,#000 62%,transparent 96%)', WebkitMaskImage: 'linear-gradient(to bottom,#000 62%,transparent 96%)' }} />
            {/* escurece só a base para o nome ler bem */}
            <div style={{ position: 'absolute', inset: 0, zIndex: 11, background: 'linear-gradient(to bottom, transparent 62%, rgba(0,0,0,.55) 100%)' }} />
          </div>
        ) : rar !== 'vazio' ? (
          <div style={{ position: 'absolute', top: '24%', left: 0, right: 0, textAlign: 'center', color: R.texto, fontSize: mini ? 20 : 46, fontWeight: 900, fontStyle: 'italic', textShadow: '0 1px 3px rgba(0,0,0,.8)' }}>
            {iniciais(nome)}
          </div>
        ) : null}

        {/* Reflexo de vidro + brilho dourado que segue o dedo */}
        {!temFoto && <div className="card-fifa-reflexo" />}
        {!temFoto && inclina && <div className="card-fifa-holo" />}
        {!temFoto && inclina && <div className="card-fifa-foil" />}

        {/* Topo: posição + número */}
        {rar !== 'vazio' && (
          <div style={{ position: 'absolute', top: mini ? 3 : 8, left: mini ? 4 : 9, lineHeight: 1, textAlign: 'left' }}>
            {!mini && atleta?.numero != null && (
              <div style={{ color: recortada ? '#fff' : '#0a0a0a', fontSize: 26, fontWeight: 900, fontStyle: 'italic', textShadow: recortada ? `0 0 8px ${R.brilho}, 0 1px 2px #000` : '0 1px 0 rgba(255,255,255,.5)' }}>{atleta.numero}</div>
            )}
            <div style={{ color: temFoto && !recortada ? '#0a0a0a' : R.texto, fontSize: mini ? 7.5 : 10, fontWeight: 900, letterSpacing: mini ? .4 : 1, textShadow: recortada ? '0 1px 2px #000' : undefined }}>{pos}</div>
          </div>
        )}

        {/* Selo de raridade */}
        {negociando ? (
          <div style={{ position: 'absolute', background: '#FFD21F', color: '#0a0a0a', fontWeight: 900, whiteSpace: 'nowrap', textAlign: 'center',
            ...(mini ? { left: 0, right: 0, bottom: 15, fontSize: 6.5, letterSpacing: .2, padding: '1.5px 0' } : { top: 8, right: 8, fontSize: 8, letterSpacing: .6, padding: '4px 6px', borderRadius: 999, boxShadow: '0 0 10px rgba(255,210,31,.6)' }) }}>
            NEGOCIANDO
          </div>
        ) : !mini && selo && (
          <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,.55)', border: `1px solid ${R.brilho}`, color: R.texto, fontSize: 8, fontWeight: 900, letterSpacing: 1, padding: '3px 6px', borderRadius: 999, backdropFilter: vidro('blur(6px)') }}>
            {selo}
          </div>
        )}

        {/* Braçadeira */}
        {capitao && (
          <div style={{ position: 'absolute', top: mini ? 2 : 54, ...(mini ? { right: 2 } : { left: 8 }), height: mini ? 14 : 24, padding: mini ? '0 3px' : '0 8px', borderRadius: 3, transform: 'skewX(-10deg)', background: OURO_CAPITAO, color: GRAFITE, fontWeight: 900, fontSize: mini ? 8 : 12, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `${mini ? 1 : 2}px solid #F3DB94`, boxShadow: paraImagem ? undefined : '0 1px 4px rgba(0,0,0,.6)' }}>{mini ? '2×' : 'C 2×'}</div>
        )}
        {/* Estrela do herói (desce um degrau se ele também for o capitão) */}
        {heroi && (
          <div style={{ position: 'absolute', top: (mini ? 2 : 54) + (capitao ? (mini ? 16 : 28) : 0), ...(mini ? { right: 2 } : { left: 8 }), width: mini ? 15 : 24, height: mini ? 15 : 24, borderRadius: 3, transform: 'skewX(-10deg)', background: GRAFITE, color: COR_HEROI, fontWeight: 900, fontSize: mini ? 9 : 13, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `${mini ? 1 : 2}px solid ${COR_HEROI}`, boxShadow: paraImagem ? undefined : '0 1px 4px rgba(0,0,0,.6)' }}>★</div>
        )}

        {/* Rodapé de vidro com o nome */}
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, minHeight: mini ? 16 : undefined, display: mini ? 'grid' : undefined, alignContent: 'center', padding: mini ? '2px 1px' : '9px 6px 8px', textAlign: 'center',
          background: GRAFITE,
          borderTop: `1px solid ${R.brilho}`, backdropFilter: vidro('blur(8px)'),
        }}>
          <div style={{ color: rar === 'vazio' ? '#D4AF37' : '#fff', fontSize: mini ? Math.max(6.3, Math.min(9, 72 / Math.max(1, nome.length))) : (rar === 'vazio' ? 10 : 13), fontWeight: 900, textTransform: 'uppercase', lineHeight: 1.1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', letterSpacing: rar === 'vazio' ? 1 : 0 }}>
            {rar === 'vazio' ? (mini ? (vazioLabel === 'A anunciar' ? '+' : `+ ${vazioLabel}`) : vazioLabel) : nome}
          </div>
          {!mini && rar !== 'vazio' && (
            <div style={{ color: R.texto, fontSize: 9, fontWeight: 700, marginTop: 2, textTransform: 'uppercase', letterSpacing: 1, opacity: .9 }}>
              {sonho ? sonho.clube : atleta?.detalhe ?? POSICAO_LABEL[atleta!.posicao]}
            </div>
          )}
        </div>
        {/* Filete interno: a luz bate no canto de cima, como metal chanfrado */}
        {rar !== 'vazio' && <div style={{ position: 'absolute', inset: 0, borderRadius: d.r - 1.5, pointerEvents: 'none', border: '1px solid', borderColor: 'rgba(255,255,255,.16) rgba(255,255,255,.05) rgba(0,0,0,.4) rgba(255,255,255,.08)' }} />}
      </div>
    </button>
  );
}
