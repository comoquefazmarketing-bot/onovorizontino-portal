'use client';
// Time dos Sonhos — campo 3D com jogadores arrastáveis, menu de escolha estilo EA FC,
// auto-escalar, capitão, progresso animado e exportação da imagem para compartilhar.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Campo3D, { type SlotCampo } from './Campo3D';
import SeletorFifa, { type Escolha } from './SeletorFifa';
import PosterTime from './PosterTime';
import { ELENCO_2027, FORMACOES, TECNICO_2027, type Posicao } from '@/data/tigre-fc-2027';
import { ganharXp } from '@/lib/tigre-fc/xp-cliente';
import { capturarPng } from '@/lib/tigre-fc/captura';
import SalvoNaConta from '../SalvoNaConta';
import dynamic from 'next/dynamic';
import NumeroRolante from '../NumeroRolante';
import { vibrar } from '@/lib/tigre-fc/vibrar';
import { som } from '@/lib/tigre-fc/som';

interface Estado {
  formacao: string;
  escolhas: Record<string, Escolha>;
  capitao: string | null;
  nomeTime: string;
  ajustes: Record<string, { x: number; y: number }>; // posições arrastadas pelo torcedor
}

const STORAGE = 'tfc27:time-dos-sonhos';
const VAZIO: Estado = { formacao: '4-3-3', escolhas: {}, capitao: null, nomeTime: '', ajustes: {} };

// Posições próximas aceitas pelo auto-escalar quando falta gente na posição exata
const VIZINHAS: Record<Posicao, Posicao[]> = {
  GOL: [], ZAG: ['VOL'], LAT: ['ZAG'], VOL: ['MEI', 'ZAG'], MEI: ['VOL', 'ATA'], ATA: ['MEI'],
};

function carregar(): Estado {
  try {
    const raw = localStorage.getItem(STORAGE);
    return raw ? { ...VAZIO, ...JSON.parse(raw) } : VAZIO;
  } catch { return VAZIO; }
}

const EntradaEmCampo = dynamic(() => import('../arena/EntradaEmCampo'), { ssr: false });

/** `lateral`: atalhos do hub na coluna direita (no celular, depois das ações do time). */
export default function TimeDosSonhos({ lateral }: { lateral?: ReactNode }) {
  const [entrada, setEntrada] = useState(false);
  const [estado, setEstado] = useState<Estado>(VAZIO);
  const [pronto, setPronto] = useState(false);
  const [slotAberto, setSlotAberto] = useState<string | null>(null);
  const [gerando, setGerando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const capturaRef = useRef<HTMLDivElement>(null); // campo na tela
  const posterRef = useRef<HTMLDivElement>(null);  // arte 1080×1350 usada no compartilhar
  const completoAntes = useRef<boolean | null>(null); // null: time salvo ainda não carregado

  useEffect(() => { setEstado(carregar()); setPronto(true); }, []);
  // Sem arquibancada de fundo na Home (dez/2026: cansava); a torcida só aparece na comemoração
  // Save na nuvem trouxe o time salvo na conta (outro aparelho)
  useEffect(() => {
    const h = (e: Event) => { if ((e as CustomEvent<string[]>).detail?.includes(STORAGE)) setEstado(carregar()); };
    window.addEventListener('tfc27:nuvem', h);
    return () => window.removeEventListener('tfc27:nuvem', h);
  }, []);
  useEffect(() => {
    if (!pronto) return;
    try { localStorage.setItem(STORAGE, JSON.stringify(estado)); } catch { /* sem storage */ }
  }, [estado, pronto]);

  const base = FORMACOES[estado.formacao];
  const idsUsados = useMemo(
    () => new Set((Object.values(estado.escolhas) as Escolha[]).flatMap((e) => (e.tipo === 'elenco' ? [e.id] : []))),
    [estado.escolhas],
  );

  const slots: SlotCampo[] = base.map((s) => {
    const e = estado.escolhas[s.id];
    const aj = estado.ajustes[s.id];
    return {
      id: s.id, posicao: s.posicao, x: aj?.x ?? s.x, y: aj?.y ?? s.y,
      atleta: e?.tipo === 'elenco' ? ELENCO_2027.find((a) => a.id === e.id) ?? null : null,
      sonho: e?.tipo === 'sonho' ? e : null,
    };
  });

  const preenchidos = slots.filter((s) => s.atleta || s.sonho).length;
  const sonhos = (Object.values(estado.escolhas) as Escolha[]).filter((e): e is Extract<Escolha, { tipo: 'sonho' }> => e.tipo === 'sonho');

  // Comemoração ao fechar os 11
  useEffect(() => {
    if (!pronto) return;
    const completo = preenchidos === 11;
    if (completo && completoAntes.current === false) { // time que já abriu completo não comemora de novo
      setTimeout(() => som.festa(), 900);
      import('canvas-confetti').then((m) => m.default({ particleCount: 140, spread: 75, origin: { y: 0.7 }, colors: ['#F5C400', '#ffffff', '#000000'] })).catch(() => {});
      setAviso('Time completo! Toque num jogador para escolher o capitão (ele ganha o card LENDA dourado) e compartilhe.');
    }
    completoAntes.current = completo;
  }, [preenchidos, pronto]);

  function trocarFormacao(f: string) {
    setEstado((e) => {
      const validos = new Set(FORMACOES[f].map((s) => s.id));
      const escolhas = Object.fromEntries(Object.entries(e.escolhas).filter(([k]) => validos.has(k)));
      return { ...e, formacao: f, escolhas, ajustes: {}, capitao: e.capitao && validos.has(e.capitao) ? e.capitao : null };
    });
  }

  function escolher(slotId: string, escolha: Escolha | null) {
    setEstado((e) => {
      const escolhas = { ...e.escolhas };
      if (escolha) escolhas[slotId] = escolha; else delete escolhas[slotId];
      return { ...e, escolhas, capitao: !escolha && e.capitao === slotId ? null : e.capitao };
    });
    setSlotAberto(null);
  }

  function trocar(a: string, b: string) {
    setEstado((e) => {
      const escolhas = { ...e.escolhas };
      const ea = escolhas[a], eb = escolhas[b];
      if (eb) escolhas[a] = eb; else delete escolhas[a];
      if (ea) escolhas[b] = ea; else delete escolhas[b];
      const capitao = e.capitao === a ? b : e.capitao === b ? a : e.capitao;
      return { ...e, escolhas, capitao };
    });
  }

  function autoEscalar() {
    const escolhas = { ...estado.escolhas };
    const usados = new Set((Object.values(escolhas) as Escolha[]).flatMap((x) => (x.tipo === 'elenco' ? [x.id] : [])));
    const livre = (p: Posicao) => ELENCO_2027.find((a) => a.posicao === p && !usados.has(a.id));
    for (const s of FORMACOES[estado.formacao]) {
      if (escolhas[s.id]) continue;
      const a = livre(s.posicao) ?? VIZINHAS[s.posicao].map(livre).find(Boolean);
      if (a) { escolhas[s.id] = { tipo: 'elenco', id: a.id }; usados.add(a.id); }
    }
    const faltam = FORMACOES[estado.formacao].filter((s) => !escolhas[s.id]).length;
    setEstado({ ...estado, escolhas });
    setAviso(faltam
      ? `Escalamos quem está garantido. Faltam ${faltam} posição(ões): crie os reforços dos sonhos.`
      : 'Time completo com o elenco 2027!');
  }

  async function gerarImagem(): Promise<string> {
    const no = posterRef.current ?? capturaRef.current!;
    return capturarPng(no, { width: 1080, height: 1350, backgroundColor: '#05090d' });
  }

  function baixar(dataUrl: string, nome: string) {
    const a = document.createElement('a'); a.href = dataUrl; a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
  }

  async function compartilhar() {
    if (!capturaRef.current) return;
    setGerando(true); setAviso(null);
    const nome = 'meu-time-dos-sonhos-tigre-fc-2027.png';
    let dataUrl: string;
    try {
      dataUrl = await gerarImagem();
    } catch {
      setGerando(false);
      setAviso('Não foi possível gerar a imagem agora. Tente de novo.');
      return;
    }
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], nome, { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
      if (nav.canShare?.({ files: [file] })) {
        await nav.share({ files: [file], title: 'Meu Time dos Sonhos — Tigre FC 2027', text: 'Monte o seu em onovorizontino.com.br/tigre-fc' });
        setAviso('Time compartilhado! 🐯'); ganharXp('time_sonhos');
      } else {
        baixar(dataUrl, nome);
        setAviso('Imagem salva. Agora é só postar!'); ganharXp('time_sonhos');
      }
    } catch (e) {
      // Cancelou o compartilhamento ou o navegador bloqueou: entrega o arquivo mesmo assim
      if ((e as Error)?.name !== 'AbortError') { baixar(dataUrl, nome); setAviso('Imagem salva. Agora é só postar!'); }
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
          body: JSON.stringify({ nome: s.nome, posicao: s.posicao, clube: s.clube, foto: s.foto }),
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

  const slotAtual = base.find((s) => s.id === slotAberto) ?? null;
  const pct = (preenchidos / 11) * 100;

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">

      <div className="min-w-0">
        {/* Status do mercado + formações */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-green-400/40 bg-green-400/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-green-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" /> Mercado aberto · pré-temporada
          </span>
          <SalvoNaConta />
          <div className="no-scrollbar ml-auto flex gap-1.5 overflow-x-auto">
            {Object.keys(FORMACOES).map((f) => (
              <button key={f} type="button" onClick={() => trocarFormacao(f)}
                className={`tfc-btn tfc-btn-c shrink-0 rounded-full border px-3 py-2 text-[11px] font-black transition-all ${estado.formacao === f ? 'border-yellow-500 bg-yellow-500 text-black shadow-[0_0_14px_rgba(245,196,0,.45)]' : 'border-white/15 text-zinc-300'}`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Área capturada na imagem */}
        <div ref={capturaRef} className="rounded-2xl bg-[#050505] p-3">
          <div className="mb-2 flex items-center justify-between px-1">
            <div className="min-w-0">
              <div className="text-[10px] font-black tracking-[0.3em] text-yellow-500">TIGRE FC · TEMPORADA 2027</div>
              <div className="truncate text-xl font-black uppercase italic leading-none text-white sm:text-2xl">{estado.nomeTime || 'Meu Time dos Sonhos'}</div>
            </div>
            <img src="/img/tigre-fc-logo-128.webp" alt="Tigre FC" className="h-12 w-12 object-contain" />
          </div>

          <Campo3D formacao={estado.formacao} slots={slots} capitao={estado.capitao} selecionado={slotAberto}
            onTocar={(id) => setSlotAberto(id)}
            onMover={(id, p) => setEstado((e) => ({ ...e, ajustes: { ...e.ajustes, [id]: p } }))}
            onTrocar={trocar} />

          <div className="mt-2 flex items-center justify-between px-1 text-[10px] font-bold text-zinc-500">
            <span>Técnico: {TECNICO_2027.nome}</span>
            <span className="text-yellow-500">onovorizontino.com.br/tigre-fc</span>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-4">
      {lateral && <div className="order-last grid gap-4 lg:order-first">{lateral}</div>}
      {/* Painel de ações */}
      <div className="space-y-4">
        <div className="tfc-vidro rounded-2xl p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-black uppercase text-white">Escalados</span>
            <span className="text-2xl font-black italic text-yellow-500"><NumeroRolante valor={preenchidos} /><span className="text-base text-zinc-500">/11</span></span>
          </div>
          <div className="tfc-xp mt-2 h-3">
            <div className="tfc-xp-fill" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500">
            Toque numa posição para escalar. Arraste um card para ajustar a posição ou solte sobre outro para trocar.
          </p>
        </div>

        <button type="button" onClick={autoEscalar} disabled={preenchidos === 11}
          className="tfc-btn w-full rounded-xl border border-yellow-500/50 bg-yellow-500/10 py-4 text-xs font-black uppercase tracking-widest text-yellow-400 transition-transform active:scale-[.98] disabled:opacity-30">
          ⚡ Auto-escalar com o elenco 2027
        </button>

        <label className="block">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Nome do seu time</span>
          <input value={estado.nomeTime} maxLength={28} placeholder="Ex.: Tigre Demolidor"
            onChange={(ev) => setEstado((e) => ({ ...e, nomeTime: ev.target.value }))}
            className="mt-2 w-full rounded-xl border border-white/15 bg-zinc-950 px-4 py-3 font-bold text-white outline-none focus:border-yellow-500" />
        </label>

        {preenchidos === 11 && (
          <button type="button" onClick={() => setEntrada(true)} className="tfc-gaveta btn-arcade w-full rounded-xl py-4 text-sm font-black uppercase tracking-widest">
            ▶ Ver meu time entrar em campo
          </button>
        )}

        <button type="button" onClick={compartilhar} disabled={gerando || preenchidos === 0}
          className="btn-arcade w-full rounded-xl py-4 text-xs font-black uppercase tracking-widest">
          {gerando ? 'Gerando imagem…' : '📲 Salvar e compartilhar'}
        </button>

        <button type="button" onClick={enviarSonhos} disabled={!sonhos.length}
          className="w-full rounded-xl border border-indigo-400/60 py-4 text-xs font-black uppercase tracking-widest text-indigo-300 transition-transform active:scale-[.98] disabled:opacity-30">
          🗳️ Enviar {sonhos.length || ''} reforço(s) para a votação
        </button>

        <button type="button" onClick={() => setEstado({ ...VAZIO, formacao: estado.formacao })}
          className="w-full py-2 text-[10px] font-black uppercase tracking-widest text-zinc-600 hover:text-zinc-300">
          Limpar escalação
        </button>

        {aviso && <p className="rounded-xl border border-yellow-500/30 bg-yellow-500/5 p-3 text-sm text-yellow-400" role="status">{aviso}</p>}
        <p className="text-[11px] text-zinc-600">Seu time fica salvo neste aparelho automaticamente.</p>
      </div>
      </div>

      {entrada && <EntradaEmCampo slots={slots} capitao={estado.capitao} nomeTime={estado.nomeTime} onFechar={() => setEntrada(false)} onCompartilhar={compartilhar} />}

      {/* Arte de compartilhamento (fora da tela) */}
      <div aria-hidden style={{ position: 'fixed', left: -20000, top: 0, pointerEvents: 'none' }}>
        <PosterTime ref={posterRef} slots={slots} capitao={estado.capitao} nomeTime={estado.nomeTime}
          formacao={estado.formacao} tecnico={TECNICO_2027.nome} />
      </div>

      {slotAtual && (
        <GavetaComTrava
          posicao={slotAtual.posicao}
          atual={estado.escolhas[slotAtual.id] ?? null}
          capitao={estado.capitao === slotAtual.id}
          idsUsados={idsUsados}
          onFechar={() => setSlotAberto(null)}
          onEscolher={(esc) => escolher(slotAtual.id, esc)}
          onCapitao={() => { vibrar([25, 40, 25]); som.capitao(); setEstado((e) => ({ ...e, capitao: slotAtual.id })); setSlotAberto(null); }}
        />
      )}
    </div>
  );
}

// Trava o scroll da página enquanto a gaveta está aberta
function GavetaComTrava(props: React.ComponentProps<typeof SeletorFifa>) {
  useEffect(() => {
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = antes; };
  }, []);
  return <SeletorFifa {...props} />;
}
