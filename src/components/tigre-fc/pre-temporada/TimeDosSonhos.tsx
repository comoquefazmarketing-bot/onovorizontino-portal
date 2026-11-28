'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import CardAtleta from './CardAtleta';
import {
  ELENCO_2027, FORMACOES, POSICAO_LABEL, CLUBES_ORIGEM, TECNICO_2027,
  type Atleta2027, type Posicao,
} from '@/data/tigre-fc-2027';

type Escolha =
  | { tipo: 'elenco'; id: string }
  | { tipo: 'sonho'; nome: string; clube: string; posicao: Posicao };

interface Estado {
  formacao: string;
  escolhas: Record<string, Escolha>;
  capitao: string | null;
  nomeTime: string;
}

const STORAGE = 'tfc27:time-dos-sonhos';
const VAZIO: Estado = { formacao: '4-3-3', escolhas: {}, capitao: null, nomeTime: '' };

function carregar(): Estado {
  try {
    const raw = localStorage.getItem(STORAGE);
    return raw ? { ...VAZIO, ...JSON.parse(raw) } : VAZIO;
  } catch { return VAZIO; }
}

export default function TimeDosSonhos() {
  const [estado, setEstado] = useState<Estado>(VAZIO);
  const [pronto, setPronto] = useState(false);
  const [slotAberto, setSlotAberto] = useState<string | null>(null);
  const [gerando, setGerando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const campoRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setEstado(carregar()); setPronto(true); }, []);
  useEffect(() => {
    if (!pronto) return;
    try { localStorage.setItem(STORAGE, JSON.stringify(estado)); } catch { /* sem storage */ }
  }, [estado, pronto]);

  const slots = FORMACOES[estado.formacao];
  const idsUsados = useMemo(
    () => new Set((Object.values(estado.escolhas) as Escolha[]).flatMap((e) => (e.tipo === 'elenco' ? [e.id] : []))),
    [estado.escolhas],
  );
  const preenchidos = slots.filter((s) => estado.escolhas[s.id]).length;
  const sonhos = slots.map((s) => estado.escolhas[s.id]).filter((e): e is Extract<Escolha, { tipo: 'sonho' }> => e?.tipo === 'sonho');

  function trocarFormacao(f: string) {
    // mantém escolhas de slots com o mesmo id
    setEstado((e) => {
      const validos = new Set(FORMACOES[f].map((s) => s.id));
      const escolhas = Object.fromEntries(Object.entries(e.escolhas).filter(([k]) => validos.has(k)));
      return { ...e, formacao: f, escolhas, capitao: e.capitao && validos.has(e.capitao) ? e.capitao : null };
    });
  }

  function escolher(slotId: string, escolha: Escolha | null) {
    setEstado((e) => {
      const escolhas = { ...e.escolhas };
      if (escolha) escolhas[slotId] = escolha; else delete escolhas[slotId];
      return { ...e, escolhas, capitao: escolha ? e.capitao : e.capitao === slotId ? null : e.capitao };
    });
    setSlotAberto(null);
  }

  async function compartilhar() {
    if (!campoRef.current) return;
    setGerando(true); setAviso(null);
    try {
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(campoRef.current, { pixelRatio: 2, cacheBust: true, backgroundColor: '#050505' });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], 'meu-time-dos-sonhos-tigre-fc-2027.png', { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
      if (nav.canShare?.({ files: [file] })) {
        await nav.share({ files: [file], title: 'Meu Time dos Sonhos — Tigre FC 2027', text: 'Monte o seu em onovorizontino.com.br/tigre-fc' });
      } else {
        const a = document.createElement('a'); a.href = dataUrl; a.download = file.name; a.click();
      }
    } catch {
      setAviso('Não foi possível gerar a imagem agora. Tente de novo.');
    } finally { setGerando(false); }
  }

  async function enviarSonhos() {
    if (!sonhos.length) return;
    setAviso(null);
    let ok = 0; let offline = false;
    for (const s of sonhos) {
      try {
        const r = await fetch('/api/tigre-fc/mercado', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nome: s.nome, posicao: s.posicao, clube: s.clube }),
        });
        if (r.status === 503) { offline = true; break; }
        if (r.ok) ok++;
      } catch { /* ignora */ }
    }
    setAviso(offline
      ? 'A votação abre em breve. Seus reforços ficaram salvos neste aparelho.'
      : `${ok} pedido(s) de reforço enviados para o Mercado da Torcida.`);
    window.dispatchEvent(new Event('tfc27:mercado-atualizado'));
  }

  const slotAtual = slots.find((s) => s.id === slotAberto) ?? null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8 items-start">

      {/* CAMPO (é isso que vira imagem) */}
      <div>
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.keys(FORMACOES).map((f) => (
            <button key={f} type="button" onClick={() => trocarFormacao(f)}
              className={`px-4 py-2 text-xs font-black uppercase tracking-widest border transition-colors ${estado.formacao === f ? 'bg-yellow-500 text-black border-yellow-500' : 'border-white/15 text-zinc-300 hover:border-yellow-500'}`}>
              {f}
            </button>
          ))}
        </div>

        <div ref={campoRef} style={{ background: '#050505', padding: 16, borderRadius: 18 }}>
          <div className="flex items-center justify-between mb-3 px-1">
            <div>
              <div style={{ color: '#F5C400', fontSize: 10, fontWeight: 900, letterSpacing: 3 }}>TIGRE FC · TEMPORADA 2027</div>
              <div style={{ color: '#fff', fontSize: 22, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', lineHeight: 1 }}>
                {estado.nomeTime || 'Meu Time dos Sonhos'}
              </div>
            </div>
            <img src="/img/tigre-fc-logo.png" alt="Tigre FC" style={{ width: 52, height: 52, objectFit: 'contain' }} />
          </div>

          <div style={{
            position: 'relative', width: '100%', aspectRatio: '3 / 4', borderRadius: 14, overflow: 'hidden',
            background: 'repeating-linear-gradient(0deg,#0f3d1f 0 8%,#124a26 8% 16%)', border: '2px solid rgba(255,255,255,.25)',
          }}>
            {/* Linhas do campo */}
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: '28%', aspectRatio: '1', border: '2px solid rgba(255,255,255,.25)', borderRadius: '50%', transform: 'translate(-50%,-50%)' }} />
            <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', borderTop: '2px solid rgba(255,255,255,.25)' }} />
            <div style={{ position: 'absolute', left: '22%', right: '22%', bottom: 0, height: '15%', border: '2px solid rgba(255,255,255,.25)', borderBottom: 'none' }} />
            <div style={{ position: 'absolute', left: '22%', right: '22%', top: 0, height: '15%', border: '2px solid rgba(255,255,255,.25)', borderTop: 'none' }} />

            {slots.map((s) => {
              const e = estado.escolhas[s.id];
              const atleta = e?.tipo === 'elenco' ? ELENCO_2027.find((a) => a.id === e.id) ?? null : null;
              const sonho = e?.tipo === 'sonho' ? e : null;
              return (
                <div key={s.id} style={{ position: 'absolute', left: `${s.x}%`, top: `${s.y}%`, transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
                  <CardAtleta tamanho="mini" atleta={atleta} sonho={sonho} capitao={estado.capitao === s.id} onClick={() => setSlotAberto(s.id)} />
                  {!e && <div style={{ color: 'rgba(255,255,255,.7)', fontSize: 8, fontWeight: 900, marginTop: 2 }}>{s.posicao}</div>}
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between mt-3 px-1" style={{ fontSize: 10, color: '#888', fontWeight: 700 }}>
            <span>Técnico: {TECNICO_2027.nome}</span>
            <span style={{ color: '#F5C400' }}>onovorizontino.com.br/tigre-fc</span>
          </div>
        </div>
      </div>

      {/* PAINEL */}
      <div className="space-y-5">
        <label className="block">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Nome do seu time</span>
          <input value={estado.nomeTime} maxLength={28} placeholder="Ex.: Tigre Demolidor"
            onChange={(ev) => setEstado((e) => ({ ...e, nomeTime: ev.target.value }))}
            className="mt-2 w-full bg-zinc-950 border border-white/15 px-4 py-3 text-white font-bold focus:border-yellow-500 outline-none" />
        </label>

        <div className="border border-white/10 bg-zinc-950 p-4">
          <div className="flex justify-between text-sm font-black uppercase text-white">
            <span>Escalados</span><span className="text-yellow-500">{preenchidos}/11</span>
          </div>
          <div className="h-1.5 bg-white/10 mt-2"><div className="h-full bg-yellow-500 transition-all" style={{ width: `${(preenchidos / 11) * 100}%` }} /></div>
          <p className="text-zinc-500 text-xs mt-3 leading-relaxed">
            Toque em uma posição no campo. Use quem já está garantido para 2027 ou crie um card com o reforço dos seus sonhos.
            Toque de novo num jogador escalado para torná-lo capitão.
          </p>
        </div>

        <button type="button" onClick={compartilhar} disabled={gerando || preenchidos === 0}
          className="w-full bg-yellow-500 hover:bg-white disabled:opacity-40 text-black font-black uppercase tracking-widest text-xs py-4 transition-colors">
          {gerando ? 'Gerando imagem…' : '📲 Compartilhar meu time'}
        </button>

        <button type="button" onClick={enviarSonhos} disabled={!sonhos.length}
          className="w-full border border-blue-400/60 text-blue-300 hover:bg-blue-500/10 disabled:opacity-30 font-black uppercase tracking-widest text-xs py-4 transition-colors">
          🗳️ Enviar meus {sonhos.length || ''} reforços para a votação
        </button>

        <button type="button" onClick={() => setEstado({ ...VAZIO, formacao: estado.formacao })}
          className="w-full text-zinc-600 hover:text-zinc-300 text-[10px] font-black uppercase tracking-widest py-2">
          Limpar escalação
        </button>

        {aviso && <p className="text-sm text-yellow-400 border border-yellow-500/30 bg-yellow-500/5 p-3">{aviso}</p>}
      </div>

      {slotAtual && (
        <SeletorSlot
          posicao={slotAtual.posicao}
          atual={estado.escolhas[slotAtual.id] ?? null}
          capitao={estado.capitao === slotAtual.id}
          idsUsados={idsUsados}
          onFechar={() => setSlotAberto(null)}
          onEscolher={(esc) => escolher(slotAtual.id, esc)}
          onCapitao={() => { setEstado((e) => ({ ...e, capitao: slotAtual.id })); setSlotAberto(null); }}
        />
      )}
    </div>
  );
}

/* ── Modal de escolha ───────────────────────────────────────────────────── */
function SeletorSlot({ posicao, atual, capitao, idsUsados, onFechar, onEscolher, onCapitao }: {
  posicao: Posicao; atual: Escolha | null; capitao: boolean; idsUsados: Set<string>;
  onFechar: () => void; onEscolher: (e: Escolha | null) => void; onCapitao: () => void;
}) {
  const [nome, setNome] = useState(atual?.tipo === 'sonho' ? atual.nome : '');
  const [clube, setClube] = useState(atual?.tipo === 'sonho' ? atual.clube : CLUBES_ORIGEM[0]);
  const disponiveis = ELENCO_2027.filter((a) => !idsUsados.has(a.id) || (atual?.tipo === 'elenco' && atual.id === a.id));
  const daPosicao = disponiveis.filter((a) => a.posicao === posicao);
  const outros = disponiveis.filter((a) => a.posicao !== posicao);
  const nomeOk = nome.trim().length >= 2;

  return (
    <div className="fixed inset-0 z-[2000] bg-black/80 flex items-end sm:items-center justify-center p-0 sm:p-6" onClick={onFechar}>
      <div className="w-full sm:max-w-2xl max-h-[88vh] overflow-y-auto bg-zinc-950 border border-white/10" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-zinc-950 border-b border-white/10 px-5 py-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Escolher</div>
            <div className="text-white font-black uppercase italic text-xl">{POSICAO_LABEL[posicao]}</div>
          </div>
          <button type="button" onClick={onFechar} className="text-zinc-400 hover:text-white text-2xl leading-none" aria-label="Fechar">×</button>
        </div>

        <div className="p-5 space-y-6">
          {atual && (
            <div className="flex gap-2">
              <button type="button" onClick={onCapitao} disabled={capitao}
                className="flex-1 bg-yellow-500 disabled:opacity-40 text-black font-black uppercase text-xs py-3">
                {capitao ? 'Já é o capitão' : 'Tornar capitão'}
              </button>
              <button type="button" onClick={() => onEscolher(null)}
                className="flex-1 border border-white/15 text-zinc-300 font-black uppercase text-xs py-3">Remover</button>
            </div>
          )}

          {/* Contratação dos sonhos */}
          <div className="border border-blue-400/40 bg-blue-500/5 p-4">
            <div className="text-blue-300 text-[10px] font-black uppercase tracking-[0.3em] mb-3">Contratação dos sonhos</div>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_200px] gap-2">
              <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={40} placeholder="Nome do jogador"
                className="bg-black border border-white/15 px-3 py-3 text-white font-bold outline-none focus:border-blue-400" />
              <select value={clube} onChange={(e) => setClube(e.target.value)}
                className="bg-black border border-white/15 px-3 py-3 text-white outline-none focus:border-blue-400">
                {CLUBES_ORIGEM.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <button type="button" disabled={!nomeOk}
              onClick={() => onEscolher({ tipo: 'sonho', nome: nome.trim(), clube, posicao })}
              className="mt-3 w-full bg-blue-500 disabled:opacity-30 text-white font-black uppercase text-xs py-3">
              Colocar no time
            </button>
            <p className="text-zinc-500 text-[11px] mt-2">Escolha da torcida. Não representa negociação real do clube.</p>
          </div>

          <Lista titulo={`Elenco 2027 · ${POSICAO_LABEL[posicao]}`} atletas={daPosicao} onEscolher={(a) => onEscolher({ tipo: 'elenco', id: a.id })} />
          <Lista titulo="Outras posições" atletas={outros} onEscolher={(a) => onEscolher({ tipo: 'elenco', id: a.id })} />
        </div>
      </div>
    </div>
  );
}

function Lista({ titulo, atletas, onEscolher }: { titulo: string; atletas: Atleta2027[]; onEscolher: (a: Atleta2027) => void }) {
  if (!atletas.length) return null;
  return (
    <div>
      <div className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.3em] mb-3">{titulo}</div>
      <div className="flex flex-wrap gap-3">
        {atletas.map((a) => <CardAtleta key={a.id} atleta={a} onClick={() => onEscolher(a)} />)}
      </div>
    </div>
  );
}
