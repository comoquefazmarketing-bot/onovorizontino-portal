'use client';
// Painel de SEO e audiência (admin): busca orgânica dia a dia, páginas que o Google e as IAs trazem, matérias dos
// últimos 14 dias, a meta da semana da estreia, a leitura da IA e o Raio-SEO de rascunhos. Nada aqui publica nada.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { PainelSeo as Dados } from '@/lib/metricas';
import type { RaioSeo, Analise } from '@/lib/seo/raio-seo';

const num = (n: number) => n.toLocaleString('pt-BR');
const diaBR = (iso: string) => iso.slice(8, 10) + '/' + iso.slice(5, 7);
const ORIGEM: Record<string, string> = { direto: 'WhatsApp / direto', busca: 'Google e buscadores', instagram: 'Instagram', facebook: 'Facebook', ia: 'ChatGPT e outras IAs', whatsapp: 'WhatsApp (link)', x: 'X / Threads', video: 'YouTube / TikTok', outros: 'Outros sites' };
const COR = { erro: 'border-red-400/40 bg-red-500/10 text-red-200', atencao: 'border-yellow-400/40 bg-yellow-500/10 text-yellow-100', ok: 'border-green-400/40 bg-green-500/10 text-green-200' };

function Caixa({ titulo, children, sub }: { titulo: string; children: React.ReactNode; sub?: string }) {
  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-white/[.03] p-5">
      <h2 className="text-lg font-black uppercase italic tracking-tight text-yellow-400">{titulo}</h2>
      {sub && <p className="mt-1 text-xs text-zinc-500">{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Progresso({ atual, meta, rotulo }: { atual: number; meta: number; rotulo: string }) {
  const pct = Math.min(100, Math.round((atual / Math.max(1, meta)) * 100));
  return (
    <div>
      <div className="flex justify-between text-sm"><span className="font-bold">{rotulo}</span><span className="text-zinc-400">{num(atual)} de {num(meta)} · {pct}%</span></div>
      <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-yellow-600 to-yellow-400" style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

function Lista({ itens, vazio }: { itens: { caminho: string; n: number }[]; vazio: string }) {
  if (!itens.length) return <p className="text-sm text-zinc-500">{vazio}</p>;
  const max = Math.max(1, ...itens.map((i) => i.n));
  return (
    <ul className="space-y-2">
      {itens.map((i) => (
        <li key={i.caminho} className="text-sm">
          <div className="flex justify-between gap-3"><a href={i.caminho} target="_blank" rel="noreferrer" className="truncate text-zinc-200 hover:text-yellow-400">{i.caminho}</a><b>{num(i.n)}</b></div>
          <div className="mt-1 h-1.5 rounded-full bg-yellow-500/70" style={{ width: `${(i.n / max) * 100}%` }} />
        </li>
      ))}
    </ul>
  );
}

export default function PainelSeo() {
  const [d, setD] = useState<Dados | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [analise, setAnalise] = useState<Analise | null>(null);
  const [analisando, setAnalisando] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [raio, setRaio] = useState<RaioSeo | null>(null);
  const [raioErro, setRaioErro] = useState<string | null>(null);
  const [raiando, setRaiando] = useState(false);

  const carregar = useCallback(() => {
    fetch('/api/admin/seo', { cache: 'no-store' }).then(async (r) => {
      const x = await r.json().catch(() => ({}));
      if (r.status === 403) { setErro('deslogado'); return; }
      if (!x.ok) { setErro(x.motivo ?? 'Falhou ao carregar.'); return; }
      setErro(null); setD(x);
    }).catch(() => setErro('Sem conexão.'));
  }, []);
  useEffect(() => { carregar(); }, [carregar]);

  const pedir = async (corpo: object) => {
    const r = await fetch('/api/admin/seo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
    return r.json().catch(() => ({ ok: false, motivo: 'Resposta inválida.' }));
  };
  const analisar = async () => {
    setAnalisando(true);
    const x = await pedir({ acao: 'analise' });
    setAnalisando(false);
    if (x.ok) setAnalise(x); else setErro(x.motivo ?? 'A IA não respondeu.');
  };
  const raiar = async () => {
    setRaiando(true); setRaioErro(null); setRaio(null);
    const x = await pedir({ acao: 'raio', titulo, texto });
    setRaiando(false);
    if (x.ok) setRaio(x); else setRaioErro(x.motivo ?? 'Falhou.');
  };

  if (erro === 'deslogado') return (
    <main className="min-h-screen bg-black p-8 text-white"><p>Acesso restrito ao admin.</p>
      <a className="mt-4 inline-block bg-yellow-500 px-5 py-3 font-black text-black" href="/api/auth/google?volta=/admin/seo">Entrar com Google</a></main>
  );

  const maxBusca = Math.max(1, ...(d?.porDia ?? []).map((x) => x.busca + x.ia));
  const variacao = d ? d.semana.busca - d.semana.buscaAnterior : 0;

  return (
    <main className="min-h-screen bg-[#0B0A07] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-black uppercase tracking-[0.4em] text-yellow-500">Portal O Novorizontino · Admin</p>
        <h1 className="mt-1 text-5xl font-black uppercase italic leading-none tracking-tighter md:text-6xl">SEO e <span className="text-yellow-400">audiência</span></h1>
        <p className="mt-2 text-sm text-zinc-400"><Link href="/admin/painel" className="underline hover:text-yellow-400">Painel ao vivo</Link> · os números são do contador próprio do portal (sem cookie). Posições exatas no Google ficam no Search Console.</p>
        {erro && erro !== 'deslogado' && <p className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-200">{erro}</p>}

        {!d ? <p className="mt-6 text-zinc-500">Carregando…</p> : <>
          <Caixa titulo="Meta da semana da estreia" sub={`${diaBR(d.meta.inicio)} a ${diaBR(d.meta.fim)} · ponto de partida: ${num(d.meta.partida.visitantes)} visitantes e ${num(d.meta.partida.paginas)} páginas vistas (${d.meta.partida.semana})`}>
            <div className="grid gap-4 md:grid-cols-2">
              <Progresso rotulo="Visitantes" atual={d.meta.atual.unicos} meta={d.meta.visitantes} />
              <Progresso rotulo="Páginas vistas" atual={d.meta.atual.pv} meta={d.meta.paginas} />
            </div>
            <p className="mt-3 text-xs text-zinc-500">Últimos 7 dias: {num(d.semana.unicos)} visitantes e {num(d.semana.pv)} páginas vistas, para comparar com a meta.</p>
          </Caixa>

          <Caixa titulo="Chegadas pelo Google e pelas IAs" sub={`Últimos 28 dias · ${d.fatiaBusca28}% das entradas vieram de buscadores · 7 dias: ${num(d.semana.busca)} (${variacao >= 0 ? '+' : ''}${num(variacao)} sobre a semana anterior)`}>
            <div className="flex items-end gap-1" style={{ height: 150 }}>
              {d.porDia.map((x) => (
                <div key={x.dia} className="flex flex-1 flex-col items-center justify-end gap-0.5" title={`${diaBR(x.dia)}: ${x.busca} do Google, ${x.ia} de IAs, ${x.unicos} visitantes`}>
                  <div className="w-full rounded-t bg-sky-400/80" style={{ height: Math.max(0, (x.ia / maxBusca) * 120) }} />
                  <div className="w-full bg-yellow-400" style={{ height: Math.max(2, (x.busca / maxBusca) * 120) }} />
                  <span className="text-[8px] text-zinc-500">{x.dia.slice(8, 10)}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-zinc-500"><span className="text-yellow-400">■</span> Google e buscadores · <span className="text-sky-400">■</span> ChatGPT, Gemini e outras IAs</p>
          </Caixa>

          <div className="grid gap-x-6 md:grid-cols-2">
            <Caixa titulo="Páginas que o Google traz" sub="Primeira página de quem chegou pela busca (28 dias). O contador novo começa a encher depois de publicado.">
              <Lista itens={d.entradasBusca} vazio="Ainda sem dados: a contagem por página começa quando esta versão for publicada." />
            </Caixa>
            <Caixa titulo="De onde vem a torcida" sub="Entradas por origem, 28 dias">
              <Lista itens={d.origens28.map((o) => ({ caminho: ORIGEM[o.origem] ?? o.origem, n: o.n }))} vazio="Sem dados." />
            </Caixa>
          </div>

          <Caixa titulo="Matérias dos últimos 14 dias" sub="Páginas vistas de cada uma (28 dias). Matéria com poucas visitas pede chamada no Instagram e no WhatsApp, e link a partir das mais lidas.">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[10px] uppercase tracking-widest text-zinc-500"><tr><th className="py-2">Matéria</th><th>Vistas</th><th>Palavras</th><th>SEO</th></tr></thead>
                <tbody>{d.materias.map((m) => (
                  <tr key={m.slug} className="border-t border-white/5">
                    <td className="max-w-md truncate py-2 pr-3"><a href={`/noticias/${m.slug}`} target="_blank" rel="noreferrer" className="hover:text-yellow-400">{m.titulo}</a></td>
                    <td className="font-bold">{num(m.pv)}</td>
                    <td className={m.palavras < 800 ? 'text-red-300' : m.palavras < 1500 ? 'text-yellow-200' : 'text-green-300'}>{num(m.palavras)}</td>
                    <td>{m.temSeo ? '✓' : <span className="text-yellow-300" title="Sem título e descrição próprios para o Google">falta</span>}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </Caixa>

          <Caixa titulo="Leitura da IA" sub="A IA lê só os números acima e sugere as prioridades da semana. Sugestão: quem decide é você.">
            {analise ? (
              <div>
                <p className="text-zinc-200">{analise.leitura}</p>
                <ol className="mt-4 space-y-3">{analise.prioridades.map((p, i) => (
                  <li key={i} className="rounded-xl border border-white/10 p-3"><b className="text-yellow-400">{i + 1}. {p.titulo}</b><p className="mt-1 text-sm text-zinc-400">{p.porque}</p><p className="mt-1 text-sm">{p.acao}</p></li>
                ))}</ol>
              </div>
            ) : <button onClick={analisar} disabled={analisando} className="bg-yellow-500 px-5 py-3 font-black uppercase text-black disabled:opacity-50">{analisando ? 'Analisando…' : 'Pedir a leitura da semana'}</button>}
          </Caixa>
        </>}

        <Caixa titulo="Raio-SEO da Redação" sub="Cole um rascunho antes de publicar: título e descrição para o Google, links internos, perguntas que o texto responde e os alertas das regras do portal. Não publica nem altera nada.">
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Título da matéria" className="w-full rounded-lg border border-white/15 bg-black px-3 py-3 text-white" />
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Texto da matéria (pode colar com HTML)" rows={10} className="mt-3 w-full rounded-lg border border-white/15 bg-black px-3 py-3 text-white" />
          <button onClick={raiar} disabled={raiando || !titulo.trim() || texto.trim().length < 50} className="mt-3 bg-yellow-500 px-5 py-3 font-black uppercase text-black disabled:opacity-50">{raiando ? 'Analisando…' : 'Fazer o Raio-SEO'}</button>
          {raioErro && <p className="mt-3 text-sm text-red-300">{raioErro}</p>}
          {raio && (
            <div className="mt-5 space-y-4">
              <ul className="space-y-2">{raio.checagens.map((c, i) => <li key={i} className={`rounded-lg border px-3 py-2 text-sm ${COR[c.nivel]}`}>{c.texto}</li>)}</ul>
              {!raio.ia ? <p className="text-sm text-zinc-400">{raio.iaDisponivel ? 'A IA não respondeu agora; ficaram as checagens automáticas acima.' : 'IA não configurada; ficaram as checagens automáticas acima.'}</p> : (
                <div className="space-y-3 text-sm">
                  <p><b className="text-yellow-400">Nota para o Google:</b> {raio.ia.nota}/100 · {raio.ia.resumo}</p>
                  <p><b className="text-yellow-400">Título SEO</b> ({raio.ia.titulo_seo.length}): {raio.ia.titulo_seo}</p>
                  <p><b className="text-yellow-400">Descrição</b> ({raio.ia.descricao_seo.length}): {raio.ia.descricao_seo}</p>
                  <p><b className="text-yellow-400">Slug:</b> /noticias/{raio.ia.slug}</p>
                  <p><b className="text-yellow-400">Palavras-chave:</b> {raio.ia.palavras_chave.join(' · ')}</p>
                  {raio.ia.links_internos.length > 0 && <div><b className="text-yellow-400">Links internos</b><ul className="mt-1 list-disc pl-5">{raio.ia.links_internos.map((l, i) => <li key={i}>“{l.trecho}” → <a href={l.url} target="_blank" rel="noreferrer" className="underline">{l.url.replace('https://www.onovorizontino.com.br', '')}</a></li>)}</ul></div>}
                  {raio.ia.perguntas.length > 0 && <div><b className="text-yellow-400">Perguntas que o texto responde (FAQ)</b><ul className="mt-1 list-disc pl-5">{raio.ia.perguntas.map((q, i) => <li key={i}><b>{q.pergunta}</b> {q.resposta}</li>)}</ul></div>}
                  {raio.ia.alertas.length > 0 && <div><b className="text-red-300">Alertas da IA</b><ul className="mt-1 list-disc pl-5 text-red-200">{raio.ia.alertas.map((a, i) => <li key={i}>{a}</li>)}</ul></div>}
                </div>
              )}
            </div>
          )}
        </Caixa>
      </div>
    </main>
  );
}
