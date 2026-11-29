'use client';
// Menu de escolha estilo EA FC: gaveta inferior (thumb zone), filtros rápidos por posição,
// busca, cards de vidro e barra de ações fixa (Escalar / Substituir / Capitão / Remover).
import { useMemo, useState } from 'react';
import CardFifa from './CardFifa';
import { ELENCO_2027, POSICAO_LABEL, CLUBES_ORIGEM, type Atleta2027, type Posicao } from '@/data/tigre-fc-2027';

export type Escolha =
  | { tipo: 'elenco'; id: string }
  | { tipo: 'sonho'; nome: string; clube: string; posicao: Posicao };

interface Props {
  posicao: Posicao;
  atual: Escolha | null;
  capitao: boolean;
  idsUsados: Set<string>;
  onFechar: () => void;
  onEscolher: (e: Escolha | null) => void;
  onCapitao: () => void;
}

const FILTROS: (Posicao | 'TODOS')[] = ['TODOS', 'GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'ATA'];

function anoContrato(a: Atleta2027) { return a.contratoAte.slice(0, 4); }

export default function SeletorFifa({ posicao, atual, capitao, idsUsados, onFechar, onEscolher, onCapitao }: Props) {
  const [aba, setAba] = useState<'elenco' | 'sonho'>(atual?.tipo === 'sonho' ? 'sonho' : 'elenco');
  const [filtro, setFiltro] = useState<Posicao | 'TODOS'>(posicao);
  const [busca, setBusca] = useState('');
  const [marcado, setMarcado] = useState<string | null>(atual?.tipo === 'elenco' ? atual.id : null);
  const [nome, setNome] = useState(atual?.tipo === 'sonho' ? atual.nome : '');
  const [clube, setClube] = useState(atual?.tipo === 'sonho' ? atual.clube : CLUBES_ORIGEM[0]);

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return ELENCO_2027
      .filter((a) => filtro === 'TODOS' || a.posicao === filtro)
      .filter((a) => !q || a.nome.toLowerCase().includes(q))
      .sort((a, b) => Number(b.posicao === posicao) - Number(a.posicao === posicao));
  }, [filtro, busca, posicao]);

  const atletaMarcado = ELENCO_2027.find((a) => a.id === marcado) ?? null;
  const emUso = (id: string) => idsUsados.has(id) && !(atual?.tipo === 'elenco' && atual.id === id);
  const temAtual = Boolean(atual);
  const nomeOk = nome.trim().length >= 2;

  return (
    <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6" onClick={onFechar}>
      <div onClick={(e) => e.stopPropagation()}
        className="tfc-gaveta flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-zinc-950/90 backdrop-blur-2xl sm:max-w-3xl sm:rounded-3xl"
        style={{ boxShadow: '0 -10px 60px rgba(245,196,0,.15)' }}>

        {/* Cabeçalho */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <button type="button" onClick={onFechar} aria-label="Voltar"
            className="flex h-11 w-11 items-center justify-center rounded-full text-yellow-500 hover:bg-white/5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">{temAtual ? 'Substituir' : 'Escalar'}</div>
            <div className="text-xl font-black uppercase italic text-white">{POSICAO_LABEL[posicao]}</div>
          </div>
          <div className="flex rounded-full border border-white/10 p-1 text-[10px] font-black uppercase">
            <button type="button" onClick={() => setAba('elenco')} className={`rounded-full px-3 py-2 ${aba === 'elenco' ? 'bg-yellow-500 text-black' : 'text-white/60'}`}>Elenco</button>
            <button type="button" onClick={() => setAba('sonho')} className={`rounded-full px-3 py-2 ${aba === 'sonho' ? 'bg-indigo-400 text-black' : 'text-white/60'}`}>Sonho</button>
          </div>
        </div>

        {aba === 'elenco' ? (
          <>
            {/* Filtros */}
            <div className="space-y-3 border-b border-white/5 px-4 py-3">
              <div className="no-scrollbar flex gap-2 overflow-x-auto">
                {FILTROS.map((f) => (
                  <button key={f} type="button" onClick={() => setFiltro(f)}
                    className={`shrink-0 rounded-full border px-4 py-2 text-[11px] font-black uppercase tracking-widest transition-all ${filtro === f ? 'border-yellow-500 bg-yellow-500 text-black shadow-[0_0_14px_rgba(245,196,0,.5)]' : 'border-white/15 text-white/70'}`}>
                    {f === 'TODOS' ? 'Todos' : f}
                  </button>
                ))}
              </div>
              <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar jogador"
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-yellow-500" />
            </div>

            {/* Grade de cards */}
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {lista.length === 0 && (
                <p className="py-8 text-center text-sm text-zinc-400">Nenhum atleta do elenco 2027 nessa posição. Use a aba <b>Sonho</b>.</p>
              )}
              <div className="grid grid-cols-3 justify-items-center gap-3 sm:grid-cols-5">
                {lista.map((a) => (
                  <div key={a.id} className={`relative ${emUso(a.id) ? 'opacity-40' : ''}`}>
                    <CardFifa tamanho="menu" atleta={a} selecionado={marcado === a.id}
                      onClick={() => !emUso(a.id) && setMarcado(a.id)} />
                    {emUso(a.id) && <span className="absolute inset-x-0 top-1/2 text-center text-[10px] font-black uppercase text-white">Já escalado</span>}
                  </div>
                ))}
              </div>
            </div>

            {/* Comparativo rápido */}
            {atletaMarcado && (
              <div className="flex items-center gap-4 border-t border-white/10 bg-white/[.03] px-4 py-3 text-xs">
                <span className="font-black uppercase text-white">{atletaMarcado.nome}</span>
                <span className="text-zinc-400">{atletaMarcado.detalhe ?? POSICAO_LABEL[atletaMarcado.posicao]}</span>
                {atletaMarcado.numero != null && <span className="text-zinc-400">#{atletaMarcado.numero}</span>}
                <span className="ml-auto font-bold text-yellow-500">Contrato até {anoContrato(atletaMarcado)}</span>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
            <p className="text-sm text-zinc-400">Crie o card do reforço que você quer ver no Jorjão. Ele entra no seu time e pode ir para o Mercado da Torcida.</p>
            <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={40} placeholder="Nome do jogador"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-4 text-lg font-bold text-white outline-none focus:border-indigo-400" />
            <select value={clube} onChange={(e) => setClube(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black px-4 py-4 text-white outline-none focus:border-indigo-400">
              {CLUBES_ORIGEM.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="flex justify-center pt-2">
              <CardFifa tamanho="menu" sonho={{ nome: nome.trim() || 'Seu reforço', clube, posicao }} selecionado />
            </div>
            <p className="text-center text-[11px] text-zinc-600">Escolha da torcida. Não representa negociação real do clube.</p>
          </div>
        )}

        {/* Barra de ações (sempre visível, zona do polegar) */}
        <div className="grid grid-cols-3 gap-2 border-t border-white/10 bg-black/60 px-4 pt-3" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
          <button type="button"
            disabled={aba === 'elenco' ? !marcado : !nomeOk}
            onClick={() => aba === 'elenco'
              ? marcado && onEscolher({ tipo: 'elenco', id: marcado })
              : onEscolher({ tipo: 'sonho', nome: nome.trim(), clube, posicao })}
            className="col-span-3 rounded-xl bg-yellow-500 py-4 text-sm font-black uppercase tracking-widest text-black shadow-[0_0_24px_rgba(245,196,0,.35)] transition-transform active:scale-[.98] disabled:opacity-30 sm:col-span-1">
            {temAtual ? 'Substituir' : 'Escalar'}
          </button>
          <button type="button" onClick={onCapitao} disabled={!temAtual || capitao}
            className="rounded-xl border border-yellow-500/50 py-4 text-xs font-black uppercase text-yellow-500 disabled:opacity-30 col-span-1 sm:col-span-1">
            {capitao ? 'Capitão ✓' : 'Capitão'}
          </button>
          <button type="button" onClick={() => onEscolher(null)} disabled={!temAtual}
            className="rounded-xl border border-white/15 py-4 text-xs font-black uppercase text-white/70 disabled:opacity-30">
            Remover
          </button>
          <button type="button" onClick={onFechar}
            className="rounded-xl border border-white/10 py-4 text-xs font-black uppercase text-white/50 sm:hidden">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
