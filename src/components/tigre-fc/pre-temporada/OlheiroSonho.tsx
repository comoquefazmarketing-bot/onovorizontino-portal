'use client';
// "Olheiro" — contratação dos sonhos no ritmo de game:
// 1) radar de busca com fotos reais  2) revelação estilo walkout (bandeira → posição → clube → card)
// 3) "Levar para o campo" coloca o card direto na posição tocada.
import { useEffect, useRef, useState } from 'react';
import CardFifa from './CardFifa';
import { som } from '@/lib/tigre-fc/som';
import { CLUBES_ORIGEM, POSICAO_LABEL, type Posicao } from '@/data/tigre-fc-2027';

export interface Contratado { nome: string; clube: string; posicao: Posicao; foto?: string; nacionalidade?: string }

interface Resultado { id: string; nome: string; clube: string; posicao: Posicao; nacionalidade?: string; foto?: string; fonte: 'elenco' | 'thesportsdb' }

interface Props {
  /** Posição do slot do campo. Sem posição (Mercado), usa a do jogador encontrado. */
  posicao?: Posicao;
  inicial?: { nome: string; clube: string } | null;
  onConfirmar: (c: Contratado) => void;
  textoConfirmar?: string;
  rotulo?: string;
  /** Foca o campo ao abrir. Só na gaveta; no Mercado (inline) isso rolaria a página ao carregar. */
  autoFocar?: boolean;
}

const POSICOES = Object.keys(POSICAO_LABEL) as Posicao[];

export default function OlheiroSonho({ posicao, inicial, onConfirmar, textoConfirmar = '⚡ Levar para o campo', rotulo, autoFocar = true }: Props) {
  const [posManual, setPosManual] = useState<Posicao>(posicao ?? 'ATA');
  const [q, setQ] = useState(inicial?.nome ?? '');
  const [buscando, setBuscando] = useState(false);
  const [resultados, setResultados] = useState<Resultado[] | null>(null);
  const [manual, setManual] = useState(false);
  const [clubeManual, setClubeManual] = useState(inicial?.clube ?? CLUBES_ORIGEM[0]);
  const [revelando, setRevelando] = useState<Contratado | null>(null);
  const deb = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (deb.current) clearTimeout(deb.current);
    const termo = q.trim();
    if (termo.length < 3) { setResultados(null); setBuscando(false); return; }
    setBuscando(true);
    deb.current = setTimeout(async () => {
      try {
        const r = await fetch(`/api/tigre-fc/buscar-jogador?q=${encodeURIComponent(termo)}`);
        const d = await r.json();
        setResultados(d.resultados ?? []);
      } catch { setResultados([]); }
      setBuscando(false);
    }, 450);
  }, [q]);

  if (revelando) {
    return <Revelacao contratado={revelando} textoConfirmar={textoConfirmar} onLevar={() => onConfirmar(revelando)} onVoltar={() => setRevelando(null)} />;
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4" data-olheiro>
      {/* Radar */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-400/30 bg-[radial-gradient(circle_at_50%_120%,rgba(99,102,241,.25),transparent_60%)] p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-[0.35em] text-indigo-300">{rotulo ?? `Olheiro · ${posicao ? POSICAO_LABEL[posicao] : 'Mercado'}`}</span>
          <span className="text-[10px] font-bold text-zinc-500">{buscando ? 'Rastreando…' : resultados ? `${resultados.length} encontrados` : 'Digite 3 letras'}</span>
        </div>
        <div className="relative">
          <input autoFocus={autoFocar} value={q} onChange={(e) => { setQ(e.target.value); setManual(false); }} maxLength={40}
            placeholder="Quem você quer no Tigre?"
            className="w-full rounded-xl border border-white/10 bg-black/60 py-4 pl-12 pr-4 text-lg font-bold text-white outline-none focus:border-indigo-400" />
          <span className={`olheiro-radar absolute left-3 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full border border-indigo-300/60 ${buscando ? 'ativo' : ''}`} />
        </div>
      </div>

      {/* Resultados com foto */}
      {resultados && resultados.length > 0 && (
        <div className="mt-4 grid grid-cols-3 justify-items-center gap-3 sm:grid-cols-4">
          {resultados.map((r, i) => (
            <div key={r.id} className="olheiro-resultado flex flex-col items-center" style={{ animationDelay: `${i * 0.05}s` }}>
              <CardFifa tamanho="menu" sonho={{ nome: r.nome, clube: r.clube, posicao: r.posicao, foto: r.foto }}
                onClick={() => setRevelando({ nome: r.nome, clube: r.clube, posicao: posicao ?? r.posicao, foto: r.foto, nacionalidade: r.nacionalidade })} />
              <span className="mt-1 text-[9px] font-bold uppercase text-zinc-500">{r.fonte === 'elenco' ? 'Elenco atual' : POSICAO_LABEL[r.posicao]}</span>
            </div>
          ))}
        </div>
      )}

      {/* Não achou? Card manual */}
      {q.trim().length >= 2 && !buscando && (
        <div className="mt-5 rounded-2xl border border-white/10 bg-white/[.03] p-4">
          {!manual ? (
            <button type="button" onClick={() => setManual(true)} className="w-full text-left text-sm text-zinc-400">
              Não achou? <b className="text-indigo-300">Criar o card de “{q.trim()}”</b> →
            </button>
          ) : (
            <div className="space-y-3">
              {!posicao && (
                <select value={posManual} onChange={(e) => setPosManual(e.target.value as Posicao)}
                  className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-white outline-none focus:border-indigo-400">
                  {POSICOES.map((p) => <option key={p} value={p}>{POSICAO_LABEL[p]}</option>)}
                </select>
              )}
              <select value={clubeManual} onChange={(e) => setClubeManual(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-white outline-none focus:border-indigo-400">
                {CLUBES_ORIGEM.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <button type="button" onClick={() => setRevelando({ nome: q.trim(), clube: clubeManual, posicao: posicao ?? posManual })}
                className="w-full rounded-xl bg-indigo-500 py-3 text-xs font-black uppercase tracking-widest text-white">
                Revelar card
              </button>
            </div>
          )}
        </div>
      )}

      <p className="mt-4 text-center text-[10px] text-zinc-600">Escolha da torcida, sem ligação com negociações do clube. Fotos: elenco do portal e TheSportsDB.</p>
    </div>
  );
}

/* ── Revelação estilo walkout ─────────────────────────────────────────── */
function Revelacao({ contratado, textoConfirmar, onLevar, onVoltar }: { contratado: Contratado; textoConfirmar: string; onLevar: () => void; onVoltar: () => void }) {
  const [etapa, setEtapa] = useState(0); // 0 bandeira · 1 posição · 2 clube · 3 card
  const etapas = [
    contratado.nacionalidade ?? 'Reforço',
    POSICAO_LABEL[contratado.posicao],
    contratado.clube,
  ];

  useEffect(() => {
    if (etapa >= 3) {
      som.capitao(); // card revelado: encaixe pesado e brilho
      import('canvas-confetti').then((m) => m.default({ particleCount: 90, spread: 70, origin: { y: 0.55 }, colors: ['#a5b4fc', '#F5C400', '#ffffff'] })).catch(() => {});
      if ('vibrate' in navigator) navigator.vibrate?.([20, 40, 20]);
      return;
    }
    som.tambor(.45 + etapa * .15); // rufar a cada pista (bandeira, posição, clube)
    const t = setTimeout(() => setEtapa((e) => e + 1), 750);
    return () => clearTimeout(t);
  }, [etapa]);

  return (
    <div className="revelacao relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-8" onClick={() => etapa < 3 && setEtapa(3)}>
      <div className="revelacao-feixes pointer-events-none absolute inset-0" />
      {etapa < 3 ? (
        <div key={etapa} className="revelacao-dica relative text-center">
          <div className="text-[10px] font-black uppercase tracking-[0.5em] text-indigo-300">{['Nacionalidade', 'Posição', 'Clube'][etapa]}</div>
          <div className="mt-2 text-4xl font-black uppercase italic text-white">{etapas[etapa]}</div>
          <div className="mt-6 text-[10px] uppercase tracking-widest text-zinc-600">toque para pular</div>
        </div>
      ) : (
        <>
          <div className="revelacao-card relative">
            <CardFifa tamanho="vitrine" sonho={{ nome: contratado.nome, clube: contratado.clube, posicao: contratado.posicao, foto: contratado.foto }} selecionado />
          </div>
          <div className="relative mt-5 text-center">
            <div className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-300">Contratação dos sonhos</div>
            <div className="text-2xl font-black uppercase italic text-white">{contratado.nome}</div>
          </div>
          <div className="relative mt-5 flex w-full max-w-xs flex-col gap-2">
            <button type="button" onClick={onLevar}
              className="rounded-xl bg-gradient-to-b from-indigo-400 to-indigo-600 py-4 text-sm font-black uppercase tracking-widest text-white shadow-[0_0_28px_rgba(129,140,248,.6)] active:scale-[.98]">
              {textoConfirmar}
            </button>
            <button type="button" onClick={onVoltar} className="py-2 text-[10px] font-black uppercase tracking-widest text-zinc-500">Escolher outro</button>
          </div>
        </>
      )}
    </div>
  );
}
