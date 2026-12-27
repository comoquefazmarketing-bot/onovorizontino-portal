'use client';
// Menu de escolha estilo EA FC: gaveta inferior (thumb zone), filtros rápidos por posição,
// busca, cards de vidro e barra de ações fixa (Escalar / Substituir / Capitão / Remover).
import { useMemo, useState } from 'react';
import CardFifa, { COR_POSICAO } from './CardFifa';
import OlheiroSonho from './OlheiroSonho';
import { ELENCO_2027, POSICAO_LABEL, type Atleta2027, type Posicao } from '@/data/tigre-fc-2027';

export type Escolha =
  | { tipo: 'elenco'; id: string }
  | { tipo: 'sonho'; nome: string; clube: string; posicao: Posicao; foto?: string };

interface Props {
  posicao: Posicao;
  atual: Escolha | null;
  capitao: boolean;
  idsUsados: Set<string>;
  onFechar: () => void;
  onEscolher: (e: Escolha | null) => void;
  /** Sem onCapitao (ex.: banco de reservas) o botão de capitão some. */
  onCapitao?: () => void;
  /** Filtro de posição ao abrir (padrão: a posição do slot). */
  filtroInicial?: Posicao | 'TODOS';
  /** Texto do cabeçalho no lugar do nome da posição (ex.: "Reserva 2"). */
  rotuloSlot?: string;
  /** Escalação da rodada: só elenco atual (sem Olheiro) e botão de herói. */
  somenteElenco?: boolean;
  heroi?: boolean;
  onHeroi?: () => void;
}

const FILTROS: (Posicao | 'TODOS')[] = ['TODOS', 'GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'ATA'];

function anoContrato(a: Atleta2027) { return a.contratoAte.slice(0, 4); }

export default function SeletorFifa({ posicao, atual, capitao, idsUsados, onFechar, onEscolher, onCapitao, somenteElenco, heroi, onHeroi, filtroInicial, rotuloSlot }: Props) {
  const [aba, setAba] = useState<'elenco' | 'sonho'>(atual?.tipo === 'sonho' ? 'sonho' : 'elenco');
  const [filtro, setFiltro] = useState<Posicao | 'TODOS'>(filtroInicial ?? posicao);
  const [busca, setBusca] = useState('');
  const [marcado, setMarcado] = useState<string | null>(atual?.tipo === 'elenco' ? atual.id : null);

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

  return (
    <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6" onClick={onFechar}>
      <div onClick={(e) => e.stopPropagation()}
        className="tfc-gaveta flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/10 tfc-carbono sm:max-w-3xl sm:rounded-3xl"
        style={{ boxShadow: '0 -10px 60px rgba(245,196,0,.15)' }}>

        {/* Cabeçalho */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <button type="button" onClick={onFechar} aria-label="Voltar"
            className="flex h-11 w-11 items-center justify-center rounded-full text-yellow-500 hover:bg-white/5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">{temAtual ? 'Substituir' : 'Escalar'}</div>
            <div className="text-xl font-black uppercase italic text-white">{rotuloSlot ?? POSICAO_LABEL[posicao]}</div>
          </div>
          {!somenteElenco && <div className="flex rounded-full border border-white/10 p-1 text-[10px] font-black uppercase">
            <button type="button" onClick={() => setAba('elenco')} className={`rounded-full px-3 py-2 ${aba === 'elenco' ? 'bg-yellow-500 text-black' : 'text-white/60'}`}>Elenco</button>
            <button type="button" onClick={() => setAba('sonho')} className={`rounded-full px-3 py-2 ${aba === 'sonho' ? 'bg-indigo-400 text-black' : 'text-white/60'}`}>✦ Olheiro</button>
          </div>}
        </div>

        {aba === 'elenco' ? (
          <>
            {/* Filtros */}
            <div className="space-y-3 border-b border-white/5 px-4 py-3">
              <div className="no-scrollbar flex gap-2 overflow-x-auto">
                {FILTROS.map((f) => (
                  <button key={f} type="button" onClick={() => setFiltro(f)} style={COR_POSICAO[f] ? { ['--n' as string]: COR_POSICAO[f], ...(filtro === f ? { background: COR_POSICAO[f] } : { color: COR_POSICAO[f] }) } : undefined}
                    className={`tfc-btn tfc-btn-c shrink-0 rounded-full border px-4 py-2 text-[11px] font-black uppercase tracking-widest transition-all ${filtro === f ? 'border-yellow-500 bg-yellow-500 text-black shadow-[0_0_14px_rgba(245,196,0,.5)]' : 'border-white/15 text-white/70'}`}>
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
                      capitao={capitao && atual?.tipo === 'elenco' && atual.id === a.id} heroi={heroi && atual?.tipo === 'elenco' && atual.id === a.id}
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
                <span className="ml-auto font-bold text-yellow-500">{atletaMarcado.contratoAte ? `Contrato até ${anoContrato(atletaMarcado)}` : 'Contrato não divulgado'}</span>
              </div>
            )}
          </>
        ) : (
          <OlheiroSonho posicao={posicao}
            inicial={atual?.tipo === 'sonho' ? { nome: atual.nome, clube: atual.clube } : null}
            onConfirmar={(c) => onEscolher({ tipo: 'sonho', nome: c.nome, clube: c.clube, posicao: c.posicao, foto: c.foto })} />
        )}

        {/* Barra de ações (sempre visível, zona do polegar) */}
        <div className={`grid ${onHeroi && onCapitao ? 'grid-cols-4 sm:grid-cols-5' : onCapitao ? 'grid-cols-3' : 'grid-cols-2'} gap-2 border-t border-white/10 bg-black/60 px-4 pt-3`} style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
          <button type="button"
            disabled={aba === 'elenco' ? !marcado : true}
            onClick={() => aba === 'elenco' && marcado && onEscolher({ tipo: 'elenco', id: marcado })}
            className={`${onHeroi && onCapitao ? 'col-span-4 sm:col-span-1' : onCapitao ? 'col-span-3 sm:col-span-1' : 'col-span-2 sm:col-span-1'} tfc-btn rounded-xl bg-yellow-500 py-4 text-sm font-black uppercase tracking-widest text-black shadow-[0_0_24px_rgba(245,196,0,.35)] transition-transform active:scale-[.98] disabled:opacity-30`}>
            {aba === 'sonho' ? 'Escolha no olheiro ↑' : temAtual ? 'Substituir' : 'Escalar'}
          </button>
          {onCapitao && (
            <button type="button" onClick={onCapitao} disabled={!temAtual || capitao}
              className="tfc-btn rounded-xl border border-yellow-500/50 py-4 text-xs font-black uppercase text-yellow-500 disabled:opacity-30 col-span-1 sm:col-span-1">
              {capitao ? 'Capitão ✓' : 'Capitão'}
            </button>
          )}
          {onHeroi && onCapitao && (
            <button type="button" onClick={onHeroi} disabled={!temAtual || heroi}
              className="tfc-btn tfc-btn-h rounded-xl border py-4 text-xs font-black uppercase text-[#FF8FA8] disabled:opacity-30">
              {heroi ? 'Herói ✓' : 'Herói'}
            </button>
          )}
          <button type="button" onClick={() => onEscolher(null)} disabled={!temAtual}
            className="tfc-btn tfc-btn-m rounded-xl border border-white/15 py-4 text-xs font-black uppercase text-white/70 disabled:opacity-30">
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
