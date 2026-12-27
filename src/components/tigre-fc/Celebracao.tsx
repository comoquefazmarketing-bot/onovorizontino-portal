'use client';
// Tela de celebração (escalação confirmada / vitória): refletores, cards em destaque, confete dourado e a arte do story
// já gerada em segundo plano, para o toque abrir o compartilhar na hora. Só visual: não salva nem pontua nada.
import { useCallback, useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { createPortal } from 'react-dom';
import { Share2, X } from 'lucide-react';
import CardFifa from './pre-temporada/CardFifa';
import type { Atleta2027 } from '@/data/tigre-fc-2027';
import { capturarPng } from '@/lib/tigre-fc/captura';
import { compartilharArte, ehAndroid, prepararArte, type ArteCompartilhavel } from '@/lib/tigre-fc/compartilhar-arte';

type Destaque = { atleta: Atleta2027; capitao?: boolean; heroi?: boolean };
interface Props {
  selo: string; titulo: string; linha: string; cards: Destaque[];
  /** Arte 1080×1920 do story. */
  arte: (ref: Ref<HTMLDivElement>) => ReactNode;
  arquivo: string; tituloEnvio: string; texto: string;
  acao?: { rotulo: string; onClick: () => void };
  onFechar: () => void;
}

export default function Celebracao({ selo, titulo, linha, cards, arte, arquivo, tituloEnvio, texto, acao, onFechar }: Props) {
  const arteRef = useRef<HTMLDivElement>(null);
  const pronta = useRef<ArteCompartilhavel | null>(null);
  const fila = useRef<Promise<ArteCompartilhavel | null> | null>(null);
  const fechar = useRef(onFechar);
  useEffect(() => { fechar.current = onFechar; }, [onFechar]);
  const [gerando, setGerando] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const gerar = useCallback(() => {
    fila.current ??= (async () => {
      if (!arteRef.current) return null;
      const png = await capturarPng(arteRef.current, { width: 1080, height: 1920, backgroundColor: '#000' });
      pronta.current = await prepararArte(png, arquivo);
      return pronta.current;
    })().catch(() => null);
    return fila.current;
  }, [arquivo]);

  useEffect(() => {
    let vivo = true;
    const antes = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') fechar.current(); };
    window.addEventListener('keydown', esc);
    const tempos: ReturnType<typeof setTimeout>[] = [];
    import('canvas-confetti').then(({ default: confete }) => {
      if (!vivo) return;
      const base = { colors: ['#F5C400', '#FFE27A', '#B8860B', '#ffffff'], zIndex: 3360, disableForReducedMotion: true };
      tempos.push(setTimeout(() => confete({ ...base, particleCount: 110, spread: 95, startVelocity: 48, origin: { y: .5 } }), 380));
      [0, 1].forEach((x) => tempos.push(setTimeout(() => confete({ ...base, particleCount: 50, angle: x ? 120 : 60, spread: 60, origin: { x, y: .75 } }), 700 + x * 160)));
    }).catch(() => undefined);
    // Depois da animação de entrada, para não engasgar em celular simples
    tempos.push(setTimeout(gerar, 1700));
    return () => { vivo = false; tempos.forEach(clearTimeout); document.documentElement.style.overflow = antes; window.removeEventListener('keydown', esc); };
  }, [gerar]);

  async function story() {
    setMsg(null);
    let a = pronta.current;
    if (!a) {
      setGerando(true); a = await gerar(); setGerando(false);
      if (!a) { fila.current = null; setMsg('Não consegui gerar a imagem agora. Tente de novo.'); return; }
    }
    const r = await compartilharArte(a, { titulo: tituloEnvio, texto });
    if (r === 'baixado') setMsg('Card salvo! Poste no story e marque @o_novorizontino.');
    else if (r === 'enviado' && ehAndroid()) setMsg('Texto do desafio copiado: é só colar.');
  }

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={titulo} className="tfc-celebra fixed inset-0 z-[3350] overflow-y-auto text-white">
      <i aria-hidden className="tfc-celebra-raios" />
      <button type="button" onClick={onFechar} aria-label="Fechar" className="tfc-vidro absolute right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full" style={{ top: 'calc(16px + env(safe-area-inset-top))' }}><X size={20} /></button>
      <div className="relative mx-auto flex min-h-full max-w-md flex-col items-center justify-center px-5 py-16 text-center">
        <p className="tfc-celebra-item text-sm font-black text-yellow-400">{selo}</p>
        <h2 className="tfc-celebra-titulo mt-2 text-[clamp(2.4rem,12vw,3.8rem)] font-black uppercase italic leading-[.88]">{titulo}</h2>
        {cards.length > 0 && (
          <div className="tfc-celebra-cards mt-8 flex items-center justify-center gap-4">
            {cards.map((c) => <CardFifa key={c.atleta.id} tamanho="menu" {...c} />)}
          </div>
        )}
        <p className="tfc-celebra-item mt-7 text-base text-zinc-200">{linha}</p>
        <div className="tfc-celebra-item mt-6 grid w-full gap-3">
          <button type="button" onClick={story} disabled={gerando} className="btn-arcade w-full rounded-xl py-4 text-sm font-black uppercase tracking-wide">
            <span className="inline-flex items-center gap-2"><Share2 size={18} />{gerando ? 'Gerando story…' : 'Compartilhar nos Stories'}</span>
          </button>
          <button type="button" onClick={acao?.onClick ?? onFechar} className="tfc-vidro w-full rounded-xl py-4 text-sm font-black uppercase tracking-wide">{acao?.rotulo ?? 'Continuar'}</button>
        </div>
        {msg && <p role="status" className="mt-3 text-sm text-zinc-200">{msg}</p>}
      </div>
      <div aria-hidden style={{ position: 'fixed', left: -99999, top: 0, pointerEvents: 'none' }}>{arte(arteRef)}</div>
    </div>, document.body);
}
