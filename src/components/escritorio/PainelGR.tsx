'use client';
// Números da GR Imports: resumo no Escritório e versão completa (`completo`) em /admin/gr-imports. Lê só /api/gr-imports/metricas (tabela gr_imports_eventos), nunca os dados da Bonani.
import { useEffect, useState } from 'react';
import type { GrLocal, MetricasGr } from '@/lib/gr-imports';

const LOCAL: Record<GrLocal, string> = { materia_card: 'Card no meio das matérias', materia_travessia: 'Scooter no meio das matérias', home: 'Scooter na home' };
const CLIQUE = { clique_orcamento: 'Orçamento', clique_assistencia: 'Assistência técnica', clique_whatsapp: 'WhatsApp', clique_catalogo: 'Site', clique_rota: 'Rota até a loja' } as const;
const num = (v: number) => v.toLocaleString('pt-BR');
const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = (v: number) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
const tempo = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}h ${m}min` : m ? `${m}min ${s % 60}s` : `${s}s`; };
const diaBR = (atras: number) => new Date(Date.now() - atras * 864e5).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
// Mesma referência de mercado do painel da Bonani (SetorMarketing.tsx)
const CPM = 20, CPC = 1;
const PERIODOS: [number, string][] = [[1, 'Hoje'], [7, 'Semanal'], [30, 'Mensal'], [365, 'Anual']];
const diaCurto = (d: string) => d.slice(5).split('-').reverse().join('/');

export default function PainelGR({ demo, completo = false }: { demo: boolean; completo?: boolean }) {
  const [dias, setDias] = useState(7);
  const [m, setM] = useState<MetricasGr | null>(null);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  useEffect(() => {
    if (demo) return;
    let vivo = true;
    fetch(`/api/gr-imports/metricas?days=${dias}`, { cache: 'no-store' }).then((r) => r.json())
      .then((d) => { if (!vivo) return; if (d.ok) { setM(d); setErro(''); } else { setM(null); setErro(d.motivo ?? 'Falhou.'); } })
      .catch(() => { if (vivo) { setM(null); setErro('Não consegui ler os números agora.'); } });
    return () => { vivo = false; };
  }, [dias, demo]);

  const topo = (
    <>
      <h2 className="text-2xl font-black uppercase italic">GR Imports</h2>
      <p className="text-xs text-zinc-600">2º Patrocinador Oficial · banco próprio (gr_imports_eventos), separado da Bonani</p>
      {!completo && <a href="/admin/gr-imports" className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-[#120b1f] px-4 text-sm font-black text-violet-300">Abrir o painel completo da GR</a>}
      <div className="mt-3 flex flex-wrap gap-2">{PERIODOS.filter(([d]) => completo || d === 7 || d === 30).map(([d, r]) => (
        <button key={d} type="button" aria-pressed={dias === d} onClick={() => { setAviso(''); setDias(d); }} className={`rounded-full border-2 border-black px-4 py-2 text-xs font-black ${dias === d ? 'bg-violet-300' : 'bg-white'}`}>{r}</button>))}</div>
    </>
  );
  if (demo) return <>{topo}<p className="mt-4 text-sm text-zinc-600">Na prévia os números ficam vazios. No site, com o seu login, aparecem os dados reais.</p></>;
  if (erro) return <>{topo}<p role="alert" className="mt-4 text-sm font-bold text-red-700">{erro}</p>
    {completo && erro === 'Só o admin.' && <a className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-black px-5 font-black text-white" href="/api/auth/google?volta=/admin/gr-imports">Entrar com Google</a>}</>;
  if (!m) return <>{topo}<p className="mt-4 text-sm text-zinc-600">Lendo os números…</p></>;

  const locais = Object.keys(LOCAL) as GrLocal[], tipos = Object.keys(CLIQUE) as (keyof typeof CLIQUE)[];
  const emv = (m.impressoes / 1000) * CPM + m.cliques * CPC, ctr = m.impressoes ? (m.cliques / m.impressoes) * 100 : 0;
  const inicio = diaBR(dias - 1), medido = m.desde?.split('-').reverse().join('/');
  // No anual, o período começa na primeira medição: não promete meses que não existiam
  const periodo = dias === 1 ? diaBR(0) : `${dias === 365 && medido ? medido : inicio} a ${diaBR(0)}`, tipo = dias === 1 ? 'Diário' : PERIODOS.find(([d]) => d === dias)![1];
  const contra = (agora: number, antes?: number) => !completo ? undefined : antes === undefined ? 'sem período anterior para comparar' : !antes ? 'antes: 0'
    : `${agora >= antes ? '▲' : '▼'} ${Math.abs(((agora - antes) / antes) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}% · antes: ${num(antes)}`;
  const resumo = [`*Relatório ${tipo} · GR Imports*`, `Portal O Novorizontino · ${periodo}`, '',
    `👁️ Impressões: ${num(m.impressoes)}`, ...locais.map((l) => `   • ${LOCAL[l]}: ${num(m.locais[l].impressoes)}`), `⏱️ Tempo na tela: ${tempo(m.segundos)}`,
    ...tipos.map((t) => `👉 ${CLIQUE[t]}: ${num(m.porTipo[t])}`), `🎯 CTR: ${pct(ctr)}`, '',
    `💰 Valor equivalente de mídia: ${reais(emv)}`, `Estimativa: CPM de ${reais(CPM)} e CPC de ${reais(CPC)}, referência de anúncio pago em rede social.`].join('\n');

  async function copiar() { try { await navigator.clipboard.writeText(resumo); setAviso('Resumo copiado: é só colar no WhatsApp.'); } catch { setAviso('O navegador não deixou copiar.'); } }
  function imprimir() {
    const w = window.open('', '_blank'); if (!w) { setAviso('Libere as janelas pop-up para gerar o PDF.'); return; }
    const caixa = (r: string, v: string) => `<div><b>${v}</b><span>${r}</span></div>`;
    w.document.write(`<!doctype html><html lang="pt-br"><head><meta charset="utf-8"><title>Relatório ${tipo} GR Imports</title><style>
@page{size:A4;margin:16mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:15px/1.5 Inter,Arial,sans-serif;color:#141414;margin:0 auto;max-width:760px;padding:24px}
header{background:#120b1f;color:#fff;padding:20px 24px;border-bottom:6px solid #8b5cf6;display:flex;justify-content:space-between;align-items:center;gap:20px}header img{height:52px}h1{font-size:24px;margin:0}header p{margin:4px 0 0;color:#ddd}
h2{font-size:17px;margin:26px 0 8px}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:20px}.g div{border:1px solid #ccc;padding:12px 14px}.g b{display:block;font-size:23px}.g span{color:#444;font-size:13px}
.v{background:#8b5cf6;color:#fff;padding:16px 20px;margin-top:20px}.v b{font-size:32px;display:block;line-height:1.2}table{width:100%;border-collapse:collapse}td,th{padding:8px 6px;border-bottom:1px solid #ccc;text-align:right}td:first-child,th:first-child{text-align:left}small{color:#444;display:block;margin-top:22px}</style></head><body>
<header><div><h1>GR Imports</h1><p>Relatório ${tipo.toLowerCase()} · ${periodo}</p></div><img src="${location.origin}/img/patrocinadores/gr-imports-horizontal.webp" alt="GR Imports"></header>
<div class="v">Valor equivalente de mídia (estimativa)<b>${reais(emv)}</b></div>
<div class="g">${caixa('impressões reais', num(m!.impressoes))}${caixa('tempo na tela', tempo(m!.segundos))}${caixa('CTR geral', pct(ctr))}${tipos.map((t) => caixa(`cliques: ${CLIQUE[t].toLowerCase()}`, num(m!.porTipo[t]))).join('')}</div>
<h2>Onde a marca apareceu</h2><table><tr><th>Local</th><th>Impressões</th><th>Tempo na tela</th><th>Cliques</th></tr>${locais.map((l) => `<tr><td>${LOCAL[l]}</td><td>${num(m!.locais[l].impressoes)}</td><td>${tempo(m!.locais[l].segundos)}</td><td>${num(m!.locais[l].cliques)}</td></tr>`).join('')}</table>
${m!.materias.length ? `<h2>Matérias que mais entregaram</h2><table><tr><th>Matéria</th><th>Impressões</th><th>Cliques</th></tr>${m!.materias.map((x) => `<tr><td>${esc(x.pagina)}</td><td>${num(x.impressoes)}</td><td>${num(x.cliques)}</td></tr>`).join('')}</table>` : ''}
<small>Impressão: pelo menos metade do anúncio visível por 1 segundo, uma vez por carregamento de página. Valor de mídia: CPM de ${reais(CPM)} e CPC de ${reais(CPC)}, referência de anúncio pago em rede social.</small>
</body></html>`);
    w.document.close(); const im = w.document.images[0]; const abrir = () => { w.focus(); w.print(); };
    if (!im || im.complete) setTimeout(abrir, 200); else { im.onload = abrir; im.onerror = abrir; }
  }

  return (
    <>
      {topo}
      <p className="mt-2 text-xs text-zinc-600">{periodo}{m.desde ? ` · medindo desde ${m.desde.split('-').reverse().join('/')}` : ' · nenhuma exibição registrada ainda'}</p>
      <section className="mt-5 rounded-2xl border-2 border-black p-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Dado n={num(m.impressoes)} r="impressões reais" x={contra(m.impressoes, m.anterior?.impressoes)} /><Dado n={tempo(m.segundos)} r="tempo na tela" /><Dado n={num(m.cliques)} r="cliques" x={contra(m.cliques, m.anterior?.cliques)} /><Dado n={pct(ctr)} r="CTR geral" />
        </div>
        {completo && <div className="mt-6 grid gap-6 md:grid-cols-2">
          {m.serie.length > 1 && <><Barras titulo="Impressões por dia" cor="#7c3aed" itens={m.serie.map((s) => ({ r: diaCurto(s.dia), v: s.impressoes }))} />
            <Barras titulo="Cliques por dia" cor="#7c3aed" itens={m.serie.map((s) => ({ r: diaCurto(s.dia), v: s.cliques }))} /></>}
          <Barras titulo="Impressões por hora do dia" cor="#7c3aed" itens={m.horas.map((h, i) => ({ r: `${i}h`, v: h.impressoes }))} />
          <Barras titulo="Cliques por hora do dia" cor="#7c3aed" itens={m.horas.map((h, i) => ({ r: `${i}h`, v: h.cliques }))} />
        </div>}
        <table className="mt-4 w-full text-sm"><thead><tr className="text-left text-xs text-zinc-600"><th className="py-1">Local</th><th className="text-right">Impressões</th><th className="text-right">Tempo</th><th className="text-right">Cliques</th></tr></thead>
          <tbody>{locais.map((l) => <tr key={l} className="border-t border-zinc-200"><td className="py-1.5 font-bold">{LOCAL[l]}</td><td className="text-right tabular-nums">{num(m.locais[l].impressoes)}</td><td className="text-right tabular-nums">{tempo(m.locais[l].segundos)}</td><td className="text-right tabular-nums">{num(m.locais[l].cliques)}</td></tr>)}</tbody></table>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">{tipos.map((t) => <Dado key={t} n={num(m.porTipo[t])} r={CLIQUE[t]} />)}</div>
        {m.materias.length > 0 && <><h3 className="mt-4 text-sm font-black">Matérias que mais entregaram</h3>
          <ul className="mt-1 space-y-1 text-sm">{m.materias.map((x) => <li key={x.pagina} className="flex justify-between gap-2 border-t border-zinc-200 pt-1"><a href={`/noticias/${x.pagina}`} target="_blank" rel="noopener" className="truncate underline">{x.pagina}</a><span className="shrink-0 tabular-nums">{num(x.impressoes)} · {num(x.cliques)} cliques</span></li>)}</ul></>}
        <div className="mt-4 rounded-xl bg-[#120b1f] p-4 text-white"><p className="text-xs">Valor equivalente de mídia (estimativa)</p><p className="text-3xl font-black text-violet-300">{reais(emv)}</p>
          <p className="mt-1 text-xs text-zinc-300">CPM de {reais(CPM)} e CPC de {reais(CPC)}. É o que custaria em anúncio pago, não é venda.</p></div>
        <pre className="mt-4 max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl bg-zinc-100 p-3 font-sans text-sm">{resumo}</pre>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={copiar} className="min-h-12 rounded-xl bg-black px-4 py-3 text-sm font-black text-violet-300">Copiar Resumo para WhatsApp</button>
          <button type="button" onClick={imprimir} className="min-h-12 rounded-xl border-2 border-black px-4 py-3 text-sm font-black">Imprimir / Salvar PDF Executivo</button>
        </div>
        {aviso && <p role="status" className="mt-2 text-sm font-bold text-green-800">{aviso}</p>}
      </section>
    </>
  );
}

/** Barras de uma série só. Passar o mouse, tocar ou usar as setas mostra o valor; sem seleção, mostra o maior. */
function Barras({ titulo, cor, itens }: { titulo: string; cor: string; itens: { r: string; v: number }[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const maior = Math.max(0, ...itens.map((i) => i.v)), topo = itens.findIndex((i) => i.v === maior), a = itens[sel ?? topo];
  return (
    <figure className="min-w-0">
      <figcaption className="flex items-baseline justify-between gap-2 text-sm"><b>{titulo}</b><span className="shrink-0 text-xs tabular-nums text-zinc-600">{maior && a ? `${sel === null || !itens[sel] ? 'Pico: ' : ''}${a.r} · ${num(a.v)}` : 'nada no período'}</span></figcaption>
      <div role="group" tabIndex={0} aria-label={`${titulo}. Use as setas para ler cada valor.`} onPointerLeave={() => setSel(null)} onBlur={() => setSel(null)}
        onKeyDown={(e) => { const p = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (p) { e.preventDefault(); setSel((s) => Math.min(itens.length - 1, Math.max(0, (s ?? topo) + p))); } }}
        className="mt-2 flex h-32 items-end border-b border-zinc-400">
        {itens.map((i, n) => <span key={i.r} onPointerEnter={() => setSel(n)} onPointerDown={() => setSel(n)} className="flex h-full min-w-0 flex-1 items-end justify-center px-px">
          <i className="block w-full max-w-6 rounded-t" style={{ background: cor, opacity: sel === null || sel === n ? 1 : .45, height: i.v ? `${Math.max(2, (i.v / maior) * 100)}%` : 0 }} /></span>)}
      </div>
      <div className="mt-1 flex justify-between text-xs text-zinc-600"><span>{itens[0]?.r}</span><span>{itens[itens.length - 1]?.r}</span></div>
      <details className="mt-1 text-xs text-zinc-600"><summary className="cursor-pointer py-1">Ver em tabela</summary>
        <table className="w-full max-w-60 tabular-nums"><tbody>{itens.map((i) => <tr key={i.r} className="border-t border-zinc-200"><th scope="row" className="py-0.5 text-left font-normal">{i.r}</th><td className="text-right">{num(i.v)}</td></tr>)}</tbody></table></details>
    </figure>
  );
}

function Dado({ n, r, x }: { n: string; r: string; x?: string }) {
  return <div className="rounded-xl bg-zinc-100 p-3"><p className="text-2xl font-black tabular-nums">{n}</p><p className="text-xs text-zinc-600">{r}</p>{x && <p className="mt-1 text-xs text-zinc-600">{x}</p>}</div>;
}
