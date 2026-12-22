'use client';
import { useCallback, useEffect, useState } from 'react';
import { POSICAO_LABEL, type Posicao } from '@/data/tigre-fc-2027';
import OlheiroSonho from './OlheiroSonho';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';

interface Item { nome: string; posicao: string; clube: string; votos: number; foto?: string }
interface Pedido { nome: string; posicao: Posicao; clube: string; foto?: string }

const MEUS = 'tfc27:meus-pedidos';

export default function MercadoTorcida() {
  const [ativo, setAtivo] = useState<boolean | null>(null);
  const [ranking, setRanking] = useState<Item[]>([]);
  const [total, setTotal] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [meus, setMeus] = useState<Pedido[]>([]);
  const [rodada, setRodada] = useState(0); // reinicia o olheiro depois de cada pedido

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
    const nuvem = () => { try { setMeus(JSON.parse(localStorage.getItem(MEUS) ?? '[]')); } catch { /* */ } };
    window.addEventListener('tfc27:mercado-atualizado', h);
    window.addEventListener('tfc27:nuvem', nuvem);
    return () => { window.removeEventListener('tfc27:mercado-atualizado', h); window.removeEventListener('tfc27:nuvem', nuvem); };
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
      else if (r.ok) { setMsg(`Pedido registrado: ${p.nome}!`); setRodada((n) => n + 1); if (d.xp) mostrarXp(d.xp); }
      else setMsg('Não deu certo agora. Tente de novo.');
    } catch { setMsg('Sem conexão. O pedido ficou salvo neste aparelho.'); }
    setEnviando(false);
    carregar();
  }

  const maxVotos = ranking[0]?.votos ?? 1;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

      {/* Olheiro: busca com foto + revelação, e o pedido vai para o ranking */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[.03] backdrop-blur">
        <div className="px-6 pt-6 text-yellow-500 text-[10px] font-black uppercase tracking-[0.3em]">Quem o Tigre deve contratar?</div>
        <div className="flex min-h-[360px] flex-col">
          <OlheiroSonho key={rodada} autoFocar={false} rotulo="Olheiro · Mercado da Torcida" textoConfirmar={enviando ? 'Enviando…' : '🗳️ Pedir esse reforço'}
            onConfirmar={(c) => votar({ nome: c.nome, posicao: c.posicao, clube: c.clube, foto: c.foto })} />
        </div>
        <div className="space-y-3 px-6 pb-6">
        {msg && <p className="text-sm text-yellow-400">{msg}</p>}
        <p className="text-zinc-600 text-[11px] leading-relaxed">
          Nomes aparecem no ranking depois de alguns pedidos.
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
        </div>
      </div>

      {/* Ranking */}
      <div className="rounded-2xl border border-white/10 bg-white/[.03] backdrop-blur p-6">
        <div className="flex items-baseline justify-between mb-5">
          <div className="text-white font-black uppercase italic text-2xl">Mais pedidos</div>
          {ativo && <div className="text-zinc-500 text-xs font-bold">{total} pedidos</div>}
        </div>

        {ativo === null && (
          <div role="status" aria-label="Carregando os mais pedidos" className="space-y-3 motion-safe:animate-pulse">
            {[92, 78, 64, 50, 38].map((w) => (
              <div key={w} className="flex items-center gap-3 px-3 py-2">
                <span className="h-4 w-6 rounded bg-white/10" />
                <span className="h-10 w-10 shrink-0 rounded-full border border-yellow-500/20 bg-white/10" />
                <span className="flex-1 space-y-2"><span className="block h-3 rounded bg-white/10" style={{ width: `${w}%` }} /><span className="block h-2 w-24 rounded bg-white/5" /></span>
              </div>
            ))}
          </div>
        )}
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
