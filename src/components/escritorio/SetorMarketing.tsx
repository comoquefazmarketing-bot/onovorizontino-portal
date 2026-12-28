'use client';
// Setor de Marketing & Patrocínios do Escritório: três especialistas lendo os números reais de sponsor_events.
import { useEffect, useState } from 'react';
import type { Local, Metricas } from '@/lib/sponsor';
import ChatMarketing from './ChatMarketing';

const LOCAL: Record<Local, string> = { home: 'Home', escalar: 'Escalação', arena_3d: 'Estádio 3D' };
const num = (v: number) => v.toLocaleString('pt-BR');
const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = (v: number) => `${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
const tempo = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}h ${m}min` : m ? `${m}min ${s % 60}s` : `${s}s`; };
const diaBR = (atras: number) => new Date(Date.now() - atras * 864e5).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });

export default function SetorMarketing({ demo, quem, trocar }: { demo: boolean; quem: string; trocar: (id: string) => void }) {
  const [dias, setDias] = useState(7);
  const [m, setM] = useState<Metricas | null>(null);
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  // Referência de mercado (Meta Ads Brasil 2026: CPM de feed R$ 15 a 35, CPC de alimentação R$ 0,40 a 1,00). Editável.
  const [cpm, setCpm] = useState(20);
  const [cpc, setCpc] = useState(1);
  useEffect(() => {
    if (demo) return;
    let vivo = true;
    fetch(`/api/sponsor-metrics?sponsor=bonani&days=${dias}`, { cache: 'no-store' }).then((r) => r.json())
      .then((d) => { if (!vivo) return; if (d.ok) { setM(d); setErro(''); } else { setM(null); setErro(d.motivo ?? 'Falhou.'); } })
      .catch(() => { if (vivo) { setM(null); setErro('Não consegui ler os números agora.'); } });
    return () => { vivo = false; };
  }, [dias, demo]);

  const topo = (
    <>
      <p className="text-[10px] font-black uppercase tracking-[.2em] text-yellow-700">Marketing & Patrocínios</p>
      <h2 className="text-2xl font-black uppercase italic">Bonani Pizzas & Esfihas</h2>
      <div className="mt-3"><ChatMarketing demo={demo} quem={quem} trocar={trocar} /></div>
      <h3 className="mt-6 font-black">Números da campanha</h3>
      <div className="mt-3 flex gap-2">{[[7, 'Semanal'], [30, 'Mensal']].map(([d, r]) => (
        <button key={d} type="button" aria-pressed={dias === d} onClick={() => { setAviso(''); setDias(Number(d)); }} className={`rounded-full border-2 border-black px-4 py-2 text-xs font-black ${dias === d ? 'bg-yellow-400' : 'bg-white'}`}>{r}</button>))}</div>
    </>
  );
  if (demo) return <>{topo}<p className="mt-4 text-sm text-zinc-600">Na prévia os números ficam vazios. No site, com o seu login, aparecem os dados reais da campanha.</p></>;
  if (erro) return <>{topo}<p role="alert" className="mt-4 text-sm font-bold text-red-700">{erro}</p></>;
  if (!m) return <>{topo}<p className="mt-4 text-sm text-zinc-600">Lendo os números…</p></>;

  const locais = Object.keys(LOCAL) as Local[];
  const vMidia = (m.impressoes / 1000) * cpm, vClique = m.cliques * cpc, emv = vMidia + vClique, ctr = m.impressoes ? (m.cliques / m.impressoes) * 100 : 0;
  // O estádio 3D não tem link: o CTR de quem podia clicar fica só com Home e Escalação
  const clicaveis = m.locais.home.impressoes + m.locais.escalar.impressoes, ctrClicavel = clicaveis ? (m.cliques / clicaveis) * 100 : 0;
  const maior = Math.max(1, ...m.horas.map((h) => h.impressoes));
  const pico = m.horas.slice(18).reduce((s, h) => ({ i: s.i + h.impressoes, c: s.c + h.cliques }), { i: 0, c: 0 });
  const picoPct = m.impressoes ? (pico.i / m.impressoes) * 100 : 0;
  const periodo = `${diaBR(dias - 1)} a ${diaBR(0)}`, tipo = dias === 7 ? 'Semanal' : 'Mensal';
  const base = `Estimativa: CPM de ${reais(cpm)} e CPC de ${reais(cpc)}, referência de anúncio pago em rede social.`;
  const resumo = [`*Relatório ${tipo} · Bonani Pizzas & Esfihas*`, `Portal O Novorizontino e Tigre FC · ${periodo}`, '',
    `👁️ Impressões: ${num(m.impressoes)}`, ...locais.map((l) => `   • ${LOCAL[l]}: ${num(m.locais[l].impressoes)}`), `⏱️ Tempo na tela: ${tempo(m.segundos)}`,
    `💬 Cliques no WhatsApp: ${num(m.whatsapp)}`, `📋 Cliques no cardápio: ${num(m.cardapio)}`, `📞 Toques no telefone: ${num(m.telefone)}`,
    `🎯 CTR: ${pct(ctr)}`, `🌙 Das 18h às 23h59: ${num(pico.i)} impressões e ${num(pico.c)} cliques`, '', `💰 Valor equivalente de mídia: ${reais(emv)}`, base].join('\n');

  async function copiar() { try { await navigator.clipboard.writeText(resumo); setAviso('Resumo copiado: é só colar no WhatsApp.'); } catch { setAviso('O navegador não deixou copiar.'); } }
  function imprimir() {
    const w = window.open('', '_blank'); if (!w) { setAviso('Libere as janelas pop-up para gerar o PDF.'); return; }
    const caixa = (r: string, v: string) => `<div><b>${v}</b><span>${r}</span></div>`;
    w.document.write(`<!doctype html><html lang="pt-br"><head><meta charset="utf-8"><title>Relatório ${tipo} Bonani</title><style>
@page{size:A4;margin:16mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font:15px/1.5 Inter,Arial,sans-serif;color:#141414;margin:0 auto;max-width:760px;padding:24px}
header{background:#0a0a0a;color:#fff;padding:22px 24px;border-bottom:6px solid #f5c400;display:flex;justify-content:space-between;align-items:center;gap:20px}header img{height:58px}h1{font-size:25px;line-height:1.15;margin:0}header p{margin:4px 0 0;color:#ddd}
h2{font-size:17px;margin:26px 0 8px}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:20px}.g div{border:1px solid #ccc;padding:12px 14px}.g b{display:block;font-size:23px}.g span{color:#444;font-size:13px}
.v{background:#f5c400;padding:16px 20px;margin-top:20px}.v b{font-size:32px;display:block;line-height:1.2}table{width:100%;border-collapse:collapse}td,th{padding:8px 6px;border-bottom:1px solid #ccc;text-align:right}td:first-child,th:first-child{text-align:left}small{color:#444;display:block;margin-top:22px}</style></head><body>
<header><div><h1>Bonani Pizzas &amp; Esfihas</h1><p>Relatório ${tipo.toLowerCase()} · ${periodo}</p></div><img src="${location.origin}/img/logo-o-novorizontino-transparente.png" alt="O Novorizontino"></header>
<div class="v">Valor equivalente de mídia (estimativa)<b>${reais(emv)}</b></div>
<div class="g">${caixa('impressões reais', num(m!.impressoes))}${caixa('tempo na tela', tempo(m!.segundos))}${caixa('CTR geral', pct(ctr))}${caixa('cliques no WhatsApp', num(m!.whatsapp))}${caixa('cliques no cardápio', num(m!.cardapio))}${caixa('toques no telefone', num(m!.telefone))}</div>
<h2>Onde a marca apareceu</h2><table><tr><th>Local</th><th>Impressões</th><th>Tempo na tela</th><th>Cliques</th></tr>${locais.map((l) => `<tr><td>${LOCAL[l]}</td><td>${num(m!.locais[l].impressoes)}</td><td>${tempo(m!.locais[l].segundos)}</td><td>${num(m!.locais[l].cliques)}</td></tr>`).join('')}</table>
<h2>Horário de pico</h2><p>Das 18h às 23h59: ${num(pico.i)} impressões (${pct(picoPct)} do total) e ${num(pico.c)} cliques.</p>
<small>Impressão: pelo menos metade do anúncio visível por 1 segundo, uma vez por carregamento de página. No Estádio 3D, a placa aparece ao redor do gramado e não tem link. ${base}</small>
</body></html>`);
    w.document.close(); const im = w.document.images[0]; const abrir = () => { w.focus(); w.print(); };
    if (!im || im.complete) setTimeout(abrir, 200); else { im.onload = abrir; im.onerror = abrir; }
  }

  return (
    <>
      {topo}
      <p className="mt-2 text-xs text-zinc-600">{periodo}{m.desde ? ` · medindo desde ${m.desde.split('-').reverse().join('/')}` : ' · nenhuma exibição registrada ainda'}</p>

      <Especialista nome="Analista de Exposição & EMV" cor="#B829FF">
        <div className="grid grid-cols-2 gap-2"><Dado n={num(m.impressoes)} r="impressões reais" /><Dado n={tempo(m.segundos)} r="tempo na tela" /></div>
        <table className="mt-3 w-full text-sm"><thead><tr className="text-left text-xs text-zinc-600"><th className="py-1">Local</th><th className="text-right">Impressões</th><th className="text-right">Tempo</th></tr></thead>
          <tbody>{locais.map((l) => <tr key={l} className="border-t border-zinc-200"><td className="py-1.5 font-bold">{LOCAL[l]}</td><td className="text-right tabular-nums">{num(m.locais[l].impressoes)}</td><td className="text-right tabular-nums">{tempo(m.locais[l].segundos)}</td></tr>)}</tbody></table>
        <div className="mt-3 rounded-xl bg-black p-4 text-white"><p className="text-xs">Valor equivalente de mídia (estimativa)</p><p className="text-3xl font-black text-yellow-300">{reais(emv)}</p>
          <p className="mt-1 text-xs text-zinc-300">Exposição {reais(vMidia)} + cliques {reais(vClique)}. É o que custaria em anúncio pago, não é venda.</p></div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs font-bold"><Ref r="CPM de referência (R$)" v={cpm} mudar={setCpm} /><Ref r="CPC de referência (R$)" v={cpc} mudar={setCpc} /></div>
      </Especialista>

      <Especialista nome="Especialista de Conversão & Pico" cor="#16a34a">
        <div className="grid grid-cols-2 gap-2"><Dado n={num(m.whatsapp)} r="cliques no WhatsApp" /><Dado n={num(m.cardapio)} r="cliques no cardápio" /><Dado n={num(m.telefone)} r="toques no telefone" /><Dado n={pct(ctr)} r="CTR geral" /></div>
        <p className="mt-2 text-xs text-zinc-600">Só onde há botão (Home e Escalação), o CTR é {pct(ctrClicavel)}.</p>
        <div className="mt-4 flex h-24 items-end gap-0.5" role="img" aria-label={`Impressões por hora. Das 18h às 23h59: ${num(pico.i)}`}>
          {m.horas.map((h, i) => <span key={i} title={`${i}h: ${num(h.impressoes)} impressões, ${num(h.cliques)} cliques`} className={`flex-1 rounded-t ${i >= 18 ? 'bg-orange-500' : 'bg-zinc-300'}`} style={{ height: `${Math.max(2, (h.impressoes / maior) * 100)}%` }} />)}</div>
        <div className="mt-1 flex justify-between text-xs text-zinc-600"><span>0h</span><span>6h</span><span>12h</span><span>18h</span><span>23h</span></div>
        <p className="mt-2 text-sm"><b>Pico noturno (18h às 23h59):</b> {num(pico.i)} impressões ({pct(picoPct)}) e {num(pico.c)} cliques.</p>
      </Especialista>

      <Especialista nome="Diretor de Contas" cor="#F5C400">
        <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl bg-zinc-100 p-3 font-sans text-sm">{resumo}</pre>
        <div className="mt-3 grid gap-2">
          <button type="button" onClick={copiar} className="min-h-12 rounded-xl bg-black px-4 py-3 text-sm font-black text-yellow-300">Copiar Resumo para WhatsApp</button>
          <button type="button" onClick={imprimir} className="min-h-12 rounded-xl border-2 border-black px-4 py-3 text-sm font-black">Imprimir / Salvar PDF Executivo</button>
        </div>
        {aviso && <p role="status" className="mt-2 text-sm font-bold text-green-800">{aviso}</p>}
      </Especialista>
    </>
  );
}

function Especialista({ nome, cor, children }: { nome: string; cor: string; children: React.ReactNode }) {
  return <section className="mt-5 rounded-2xl border-2 border-black p-4"><h3 className="mb-3 flex items-center gap-2 font-black"><i aria-hidden className="h-3 w-3 rounded-full" style={{ background: cor }} />{nome}</h3>{children}</section>;
}
function Dado({ n, r }: { n: string; r: string }) {
  return <div className="rounded-xl bg-zinc-100 p-3"><p className="text-2xl font-black tabular-nums">{n}</p><p className="text-xs text-zinc-600">{r}</p></div>;
}
function Ref({ r, v, mudar }: { r: string; v: number; mudar: (v: number) => void }) {
  return <label className="block">{r}<input type="number" min={0} step={0.1} value={v} onChange={(e) => mudar(Math.max(0, Number(e.target.value) || 0))} className="mt-1 w-full rounded-lg border-2 border-black px-3 py-2 text-base" /></label>;
}
