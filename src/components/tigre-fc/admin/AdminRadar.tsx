'use client';
// Radar da Redação: notícias e possíveis furos sobre o clube dos últimos 7 dias (apuração tem validade).
// O verde do Termômetro vira pauta do Igor (/api/redacao/pautas); o resto espera aqui: abrir a fonte, pedir rascunho ou descartar.
import { useCallback, useEffect, useState } from 'react';

type Item = {
  id: string; titulo: string; link: string; fonte: string; oficial: boolean; publicadoEm: string | null; encontradoEm: string;
  categoria: string; prioridade: number; furo: boolean; resumo: string | null; status: string; rascunho: { titulo: string; texto: string } | null;
  termometro: number | null; faixa: 'verde' | 'amarelo' | 'cinza' | null; publicadoSlug: string | null;
};
type Resumo = { novos: number; furos: number; publicadas: number; todos: number };
type Filtro = 'novos' | 'furos' | 'publicadas' | 'todos';
const ROTULO: Record<string, string> = { oficial: 'Oficial', mercado: 'Mercado', jogo: 'Jogo', bastidores: 'Bastidores', boato: 'Boato', base: 'Base', outro: 'Outro' };
const ABAS: { id: Filtro; nome: string }[] = [{ id: 'novos', nome: 'Novos' }, { id: 'furos', nome: 'Furos' }, { id: 'publicadas', nome: 'Publicadas sozinhas' }, { id: 'todos', nome: 'Tudo (7 dias)' }];
const COR_FAIXA = { verde: 'bg-green-400 text-black', amarelo: 'bg-yellow-400 text-black', cinza: 'bg-white/10 text-zinc-400' } as const;

function quando(iso?: string | null) {
  if (!iso) return '';
  const h = (Date.now() - Date.parse(iso)) / 3600e3;
  if (h < 1) return `há ${Math.max(1, Math.round(h * 60))} min`;
  if (h < 24) return `há ${Math.round(h)} h`;
  return `há ${Math.round(h / 24)} d`;
}

export default function AdminRadar({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [filtro, setFiltro] = useState<Filtro>('novos');
  const [itens, setItens] = useState<Item[] | null>(null);
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [aberto, setAberto] = useState<string | null>(null);
  const [limite, setLimite] = useState(12);
  const [ocupado, setOcupado] = useState<string | null>(null);

  const carregar = useCallback(() => {
    fetch(`/api/tigre-fc/radar?filtro=${filtro}`, { cache: 'no-store' }).then((r) => r.json())
      .then((d) => { if (d.ok) { setItens(d.itens); setResumo(d.resumo ?? null); } }).catch(() => null);
  }, [filtro]);
  useEffect(() => { setLimite(12); carregar(); const t = setInterval(carregar, 120_000); return () => clearInterval(t); }, [carregar]);

  async function acao(acao: string, id?: string, ok = 'Feito.') {
    setOcupado(id ?? acao);
    try {
      const r = await fetch('/api/tigre-fc/radar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao, id }) }).then((x) => x.json());
      if (acao === 'varrer' && r.ok) avisar(true, `Radar leu ${r.lidos} manchetes, ${r.novos} novas${r.falhas?.length ? ` · sem resposta: ${r.falhas.join(', ')}` : ''}.`);
      else if (acao === 'todos-vistos' && r.ok) avisar(true, `${r.n} apuração(ões) marcada(s) como vista(s).`);
      else avisar(r.ok !== false, r.ok !== false ? ok : r.motivo ?? 'Falhou.');
      carregar();
    } catch { avisar(false, 'Falhou.'); } finally { setOcupado(null); }
  }

  async function copiar(i: Item) {
    if (!i.rascunho) return;
    const texto = `${i.rascunho.titulo}\n\n${i.rascunho.texto}\n\nFonte: ${i.fonte} (${i.link})`;
    try { await navigator.clipboard.writeText(texto); avisar(true, 'Rascunho copiado.'); } catch { avisar(false, 'Não deu para copiar. Selecione o texto.'); }
  }

  const lista = itens?.slice(0, limite) ?? [];
  return (
    <section className="rounded-2xl border border-fuchsia-400/30 bg-fuchsia-400/[.04] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-black uppercase tracking-widest text-fuchsia-300">📡 Radar da Redação</h2>
          <p className="text-[11px] text-zinc-500">Últimos 7 dias · o verde do Termômetro vira pauta do Igor</p>
        </div>
        <div className="flex gap-2">
          {filtro === 'novos' && (resumo?.novos ?? 0) > 0 && (
            <button type="button" disabled={ocupado !== null} onClick={() => acao('todos-vistos')} className="rounded-lg border border-white/15 px-3 py-2 text-[10px] font-black uppercase text-zinc-300 disabled:opacity-50">Limpar caixa</button>
          )}
          <button type="button" disabled={ocupado !== null} onClick={() => acao('varrer')} className="rounded-lg border border-white/20 px-3 py-2 text-[10px] font-black uppercase disabled:opacity-50">{ocupado === 'varrer' ? 'Varrendo…' : 'Varrer agora'}</button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-black uppercase">
        {ABAS.map((a) => (
          <button key={a.id} type="button" onClick={() => setFiltro(a.id)} className={`rounded-full px-3 py-1.5 ${filtro === a.id ? 'bg-fuchsia-400 text-black' : 'border border-white/15 text-zinc-300'}`}>
            {a.nome}{resumo ? ` · ${resumo[a.id]}` : ''}
          </button>
        ))}
      </div>

      {itens === null ? <p className="mt-4 text-sm text-zinc-500">Carregando…</p> : itens.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">{filtro === 'novos' ? 'Caixa limpa. O Radar avisa quando aparecer algo.' : 'Nada nos últimos 7 dias.'}</p>
      ) : (
        <ul className="mt-3 divide-y divide-white/5">
          {lista.map((i) => {
            const abrir = aberto === i.id;
            return (
              <li key={i.id} className={`py-2.5 ${i.status === 'descartado' ? 'opacity-40' : ''}`}>
                <button type="button" onClick={() => setAberto(abrir ? null : i.id)} className="flex w-full items-start gap-3 text-left">
                  <span className={`mt-0.5 w-9 shrink-0 rounded px-1 py-0.5 text-center text-[11px] font-black ${COR_FAIXA[i.faixa ?? 'cinza']}`} title="Termômetro de Pertinência">{i.termometro ?? '—'}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold leading-snug text-white">{i.titulo}</span>
                    <span className="mt-0.5 flex flex-wrap gap-x-2 text-[10px] font-black uppercase tracking-widest text-zinc-500">
                      {i.furo && <span className="text-fuchsia-300">Furo</span>}
                      <span className={i.oficial || i.categoria === 'oficial' ? 'text-green-400' : ''}>{ROTULO[i.categoria] ?? i.categoria}</span>
                      <span>{i.fonte}</span><span>{quando(i.publicadoEm ?? i.encontradoEm)}</span>
                      {i.publicadoSlug && <span className="text-green-400">● publicada</span>}
                      {i.status === 'visto' && !i.publicadoSlug && <span>vista</span>}
                    </span>
                  </span>
                  <span className="shrink-0 text-zinc-600">{abrir ? '−' : '+'}</span>
                </button>
                {abrir && (
                  <div className="ml-12 mt-2">
                    {i.resumo && <p className="text-sm text-zinc-400">{i.resumo}</p>}
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-black uppercase">
                      <a href={i.link} target="_blank" rel="noopener noreferrer" onClick={() => i.status === 'novo' && acao('visto', i.id, 'Marcado como visto.')} className="rounded-lg border border-white/20 px-3 py-1.5 text-white">Fonte ↗</a>
                      {i.publicadoSlug && <a href={`/noticias/${i.publicadoSlug}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-green-400/50 px-3 py-1.5 text-green-300">Ver matéria ↗</a>}
                      {!i.publicadoSlug && <button type="button" disabled={ocupado !== null} onClick={() => acao('rascunho', i.id, 'Rascunho pronto.')} className="rounded-lg border border-fuchsia-400/50 px-3 py-1.5 text-fuchsia-200 disabled:opacity-50">{ocupado === i.id ? 'Escrevendo…' : i.rascunho ? 'Refazer rascunho' : 'Rascunho'}</button>}
                      {i.status === 'descartado'
                        ? <button type="button" disabled={ocupado !== null} onClick={() => acao('reabrir', i.id, 'Reaberto.')} className="rounded-lg border border-white/10 px-3 py-1.5 text-zinc-400">Reabrir</button>
                        : !i.publicadoSlug && <button type="button" disabled={ocupado !== null} onClick={() => acao('descartar', i.id, 'Descartado.')} className="rounded-lg border border-white/10 px-3 py-1.5 text-zinc-400">Descartar</button>}
                    </div>
                    {i.rascunho && (
                      <div className="mt-2 rounded-lg border border-white/10 bg-zinc-950 p-3">
                        <p className="text-[10px] font-black uppercase tracking-widest text-fuchsia-300">Rascunho · revise antes de publicar</p>
                        <p className="mt-1 font-black text-white">{i.rascunho.titulo}</p>
                        <p className="mt-1 whitespace-pre-line text-sm text-zinc-300">{i.rascunho.texto}</p>
                        <button type="button" onClick={() => copiar(i)} className="mt-2 rounded-lg bg-white px-3 py-1.5 text-[10px] font-black uppercase text-black">Copiar</button>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {itens && itens.length > limite && (
        <button type="button" onClick={() => setLimite((n) => n + 12)} className="mt-2 w-full rounded-lg border border-white/10 py-2 text-[10px] font-black uppercase text-zinc-400">Ver mais ({itens.length - limite})</button>
      )}
    </section>
  );
}
