'use client';
// Radar da Redação: notícias e possíveis furos sobre o clube, encontrados sozinhos a cada ~10 min.
// Nada é publicado daqui: abra a fonte, peça um rascunho de nota (que cita a fonte) ou descarte.
import { useCallback, useEffect, useState } from 'react';

type Item = {
  id: string; titulo: string; link: string; fonte: string; oficial: boolean; publicadoEm: string | null; encontradoEm: string;
  categoria: string; prioridade: number; furo: boolean; resumo: string | null; status: string; rascunho: { titulo: string; texto: string } | null;
};
const ROTULO: Record<string, string> = { oficial: 'Oficial', mercado: 'Mercado', jogo: 'Jogo', bastidores: 'Bastidores', boato: 'Boato', base: 'Base', outro: 'Outro' };
const fmt = (iso?: string | null) => (iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }) : '');

export default function AdminRadar({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [filtro, setFiltro] = useState<'novos' | 'furos' | 'todos'>('novos');
  const [itens, setItens] = useState<Item[] | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);

  const carregar = useCallback(() => {
    fetch(`/api/tigre-fc/radar?filtro=${filtro}`, { cache: 'no-store' }).then((r) => r.json()).then((d) => d.ok && setItens(d.itens)).catch(() => null);
  }, [filtro]);
  useEffect(() => { carregar(); const t = setInterval(carregar, 120_000); return () => clearInterval(t); }, [carregar]);

  async function acao(acao: string, id?: string, ok = 'Feito.') {
    setOcupado(id ?? acao);
    try {
      const r = await fetch('/api/tigre-fc/radar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao, id }) }).then((x) => x.json());
      if (acao === 'varrer' && r.ok) avisar(true, `Radar leu ${r.lidos} manchetes, ${r.novos} novas${r.falhas?.length ? ` · sem resposta: ${r.falhas.join(', ')}` : ''}.`);
      else avisar(r.ok !== false, r.ok !== false ? ok : r.motivo ?? 'Falhou.');
      carregar();
    } catch { avisar(false, 'Falhou.'); } finally { setOcupado(null); }
  }

  async function copiar(i: Item) {
    if (!i.rascunho) return;
    const texto = `${i.rascunho.titulo}\n\n${i.rascunho.texto}\n\nFonte: ${i.fonte} (${i.link})`;
    try { await navigator.clipboard.writeText(texto); avisar(true, 'Rascunho copiado.'); } catch { avisar(false, 'Não deu para copiar. Selecione o texto.'); }
  }

  return (
    <section className="mt-6 rounded-2xl border border-fuchsia-400/30 bg-fuchsia-400/[.04] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-black uppercase tracking-widest text-fuchsia-300">📡 Radar da Redação · notícias e furos</h2>
        <button type="button" disabled={ocupado !== null} onClick={() => acao('varrer')} className="rounded-xl border border-white/20 px-4 py-2 text-[11px] font-black uppercase disabled:opacity-50">{ocupado === 'varrer' ? 'Varrendo…' : 'Varrer agora'}</button>
      </div>
      <p className="mt-1 text-xs text-zinc-400">Varre o Google Notícias e o site do clube a cada ~10 min. Possíveis furos e notícias quentes chegam no sino e no celular. Nada é publicado sozinho.</p>

      <div className="mt-3 flex gap-2 text-[11px] font-black uppercase">
        {(['novos', 'furos', 'todos'] as const).map((f) => (
          <button key={f} type="button" onClick={() => setFiltro(f)} className={`rounded-full px-4 py-2 ${filtro === f ? 'bg-fuchsia-400 text-black' : 'border border-white/15 text-zinc-300'}`}>{f === 'novos' ? 'Novos' : f === 'furos' ? 'Furos' : 'Todos'}</button>
        ))}
      </div>

      {itens === null ? <p className="mt-4 text-sm text-zinc-500">Carregando…</p> : itens.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">{filtro === 'novos' ? 'Nada novo por enquanto. O Radar avisa quando aparecer.' : 'Nada por aqui ainda.'}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {itens.map((i) => (
            <li key={i.id} className={`rounded-xl border p-3 ${i.furo ? 'border-fuchsia-400/60 bg-fuchsia-400/10' : i.oficial ? 'border-green-400/40 bg-green-400/[.06]' : 'border-white/10 bg-black/30'} ${i.status === 'descartado' ? 'opacity-50' : ''}`}>
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                {i.furo && <span className="rounded bg-fuchsia-400 px-1.5 py-0.5 text-black">Possível furo</span>}
                <span className={`rounded px-1.5 py-0.5 ${i.oficial || i.categoria === 'oficial' ? 'bg-green-400 text-black' : 'bg-white/10 text-zinc-300'}`}>{ROTULO[i.categoria] ?? i.categoria}</span>
                <span className="text-yellow-400">{'★'.repeat(i.prioridade)}<span className="text-zinc-700">{'★'.repeat(5 - i.prioridade)}</span></span>
                <span className="text-zinc-500">{i.fonte} · {fmt(i.publicadoEm ?? i.encontradoEm)}</span>
                {i.status !== 'novo' && <span className="text-zinc-500">· {i.status}</span>}
              </div>
              <p className="mt-1.5 font-bold leading-snug text-white">{i.titulo}</p>
              {i.resumo && <p className="mt-1 text-sm text-zinc-400">{i.resumo}</p>}
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-black uppercase">
                <a href={i.link} target="_blank" rel="noopener noreferrer" onClick={() => i.status === 'novo' && acao('visto', i.id, 'Marcado como visto.')} className="rounded-lg border border-white/20 px-3 py-2 text-white">Abrir fonte ↗</a>
                <button type="button" disabled={ocupado !== null} onClick={() => acao('rascunho', i.id, 'Rascunho pronto.')} className="rounded-lg border border-fuchsia-400/50 px-3 py-2 text-fuchsia-200 disabled:opacity-50">{ocupado === i.id ? 'Escrevendo…' : i.rascunho ? 'Refazer rascunho' : 'Rascunho de nota'}</button>
                {i.status === 'descartado'
                  ? <button type="button" disabled={ocupado !== null} onClick={() => acao('reabrir', i.id, 'Reaberto.')} className="rounded-lg border border-white/10 px-3 py-2 text-zinc-400">Reabrir</button>
                  : <button type="button" disabled={ocupado !== null} onClick={() => acao('descartar', i.id, 'Descartado.')} className="rounded-lg border border-white/10 px-3 py-2 text-zinc-400">Descartar</button>}
              </div>
              {i.rascunho && (
                <div className="mt-3 rounded-lg border border-white/10 bg-zinc-950 p-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-fuchsia-300">Rascunho · revise antes de publicar</p>
                  <p className="mt-1 font-black text-white">{i.rascunho.titulo}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-zinc-300">{i.rascunho.texto}</p>
                  <p className="mt-2 text-xs text-zinc-500">Fonte: {i.fonte}</p>
                  <button type="button" onClick={() => copiar(i)} className="mt-2 rounded-lg bg-white px-3 py-2 text-[11px] font-black uppercase text-black">Copiar rascunho</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
