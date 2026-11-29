'use client';
import { useCallback, useEffect, useState } from 'react';
import { CLUBES_ORIGEM, POSICAO_LABEL, type Posicao } from '@/data/tigre-fc-2027';

interface Item { nome: string; posicao: string; clube: string; votos: number; foto?: string }
interface Pedido { nome: string; posicao: Posicao; clube: string }

const POSICOES = Object.keys(POSICAO_LABEL) as Posicao[];
const MEUS = 'tfc27:meus-pedidos';

export default function MercadoTorcida() {
  const [ativo, setAtivo] = useState<boolean | null>(null);
  const [ranking, setRanking] = useState<Item[]>([]);
  const [total, setTotal] = useState(0);
  const [nome, setNome] = useState('');
  const [posicao, setPosicao] = useState<Posicao>('ATA');
  const [clube, setClube] = useState(CLUBES_ORIGEM[0]);
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [meus, setMeus] = useState<Pedido[]>([]);

  const carregar = useCallback(async () => {
    try {
      const r = await fetch('/api/tigre-fc/mercado', { cache: 'no-store' });
      const d = await r.json();
      setAtivo(Boolean(d.ativo)); setRanking(d.ranking ?? []); setTotal(d.total ?? 0);
    } catch { setAtivo(false); }
  }, []);

  useEffect(() => {
    carregar();
    try { setMeus(JSON.parse(localStorage.getItem(MEUS) ?? '[]')); } catch { /* */ }
    const h = () => carregar();
    window.addEventListener('tfc27:mercado-atualizado', h);
    return () => window.removeEventListener('tfc27:mercado-atualizado', h);
  }, [carregar]);

  function guardarLocal(p: Pedido) {
    const lista = [p, ...meus.filter((m) => m.nome.toLowerCase() !== p.nome.toLowerCase())].slice(0, 20);
    setMeus(lista);
    try { localStorage.setItem(MEUS, JSON.stringify(lista)); } catch { /* */ }
  }

  async function votar(p: Pedido) {
    setEnviando(true); setMsg(null);
    guardarLocal(p);
    try {
      const r = await fetch('/api/tigre-fc/mercado', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 503) setMsg('Pedido salvo neste aparelho. A contagem pública abre em breve.');
      else if (d.motivo === 'dados-invalidos') setMsg('Confira o nome do jogador (só letras, até 40 caracteres).');
      else if (d.motivo === 'limite-diario') setMsg('Você chegou ao limite de pedidos de hoje. Volte amanhã!');
      else if (d.repetido) setMsg('Você já pediu esse jogador hoje.');
      else if (r.ok) { setMsg(`Pedido registrado: ${p.nome}!`); setNome(''); }
      else setMsg('Não deu certo agora. Tente de novo.');
    } catch { setMsg('Sem conexão. O pedido ficou salvo neste aparelho.'); }
    setEnviando(false);
    carregar();
  }

  const maxVotos = ranking[0]?.votos ?? 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

      {/* Formulário */}
      <form className="rounded-2xl border border-white/10 bg-white/[.03] backdrop-blur p-6 space-y-4"
        onSubmit={(e) => { e.preventDefault(); if (nome.trim().length >= 2) votar({ nome: nome.trim(), posicao, clube }); }}>
        <div className="text-yellow-500 text-[10px] font-black uppercase tracking-[0.3em]">Quem o Tigre deve contratar?</div>
        <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={40} placeholder="Nome do jogador" required
          className="w-full bg-black border border-white/15 px-4 py-3 text-white font-bold outline-none focus:border-yellow-500" />
        <div className="grid grid-cols-2 gap-3">
          <select value={posicao} onChange={(e) => setPosicao(e.target.value as Posicao)}
            className="bg-black border border-white/15 px-3 py-3 text-white outline-none focus:border-yellow-500">
            {POSICOES.map((p) => <option key={p} value={p}>{POSICAO_LABEL[p]}</option>)}
          </select>
          <select value={clube} onChange={(e) => setClube(e.target.value)}
            className="bg-black border border-white/15 px-3 py-3 text-white outline-none focus:border-yellow-500">
            {CLUBES_ORIGEM.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button type="submit" disabled={enviando || nome.trim().length < 2}
          className="w-full bg-yellow-500 hover:bg-white disabled:opacity-40 text-black font-black uppercase tracking-widest text-xs py-4 transition-colors">
          {enviando ? 'Enviando…' : '🗳️ Pedir esse reforço'}
        </button>
        {msg && <p className="text-sm text-yellow-400">{msg}</p>}
        <p className="text-zinc-600 text-[11px] leading-relaxed">
          Votação da torcida, sem ligação com negociações do clube. Nomes aparecem no ranking depois de alguns pedidos.
        </p>

        {meus.length > 0 && (
          <div className="pt-4 border-t border-white/10">
            <div className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2">Seus pedidos</div>
            <div className="flex flex-wrap gap-2">
              {meus.map((m) => (
                <span key={m.nome + m.posicao} className="text-xs text-white bg-white/5 border border-white/10 px-2 py-1">
                  {m.nome} <span className="text-zinc-500">· {m.posicao}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </form>

      {/* Ranking */}
      <div className="rounded-2xl border border-white/10 bg-white/[.03] backdrop-blur p-6">
        <div className="flex items-baseline justify-between mb-5">
          <div className="text-white font-black uppercase italic text-2xl">Mais pedidos</div>
          {ativo && <div className="text-zinc-500 text-xs font-bold">{total} pedidos</div>}
        </div>

        {ativo === null && <p className="text-zinc-500 text-sm">Carregando…</p>}
        {ativo === false && (
          <p className="text-zinc-400 text-sm leading-relaxed">
            A contagem pública está sendo ligada. Faça seu pedido: ele fica salvo e entra no ranking assim que abrir.
          </p>
        )}
        {ativo && ranking.length === 0 && (
          <p className="text-zinc-400 text-sm">Ainda não há nomes suficientes no ranking. Seja o primeiro a pedir!</p>
        )}
        <ol className="space-y-3">
          {ranking.map((r, i) => (
            <li key={r.nome + r.posicao} className="relative">
              <div className="absolute inset-y-0 left-0 bg-yellow-500/10" style={{ width: `${(r.votos / maxVotos) * 100}%` }} />
              <div className="relative flex items-center gap-3 px-3 py-2">
                <span className="text-yellow-500 font-black italic w-6 text-right">{i + 1}</span>
                <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-yellow-500/40 bg-zinc-900">
                  {r.foto ? <img src={r.foto} alt="" className="h-full w-full object-cover object-top" loading="lazy" /> : <span className="flex h-full w-full items-center justify-center text-xs font-black text-yellow-500">{r.nome.slice(0, 1)}</span>}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-white font-black uppercase truncate">{r.nome}</div>
                  <div className="text-zinc-500 text-[11px] font-bold">{POSICAO_LABEL[r.posicao as Posicao] ?? r.posicao} · {r.clube}</div>
                </div>
                <span className="text-white font-black">{r.votos}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
