'use client';
// Admin de patrocínio: cadastro de marcas, quem ocupa cada espaço e relatório (impressões, únicos, cliques, CTR).
// Os números vêm de /api/patrocinio/admin; o CSV sai do mesmo endereço com &formato=csv.
import { useCallback, useEffect, useMemo, useState } from 'react';

type Pat = { id: string; nome: string; link: string | null; logo: string | null; cota: string | null; ativo: boolean };
type Linha = { patrocinador: string; espaco: string; impressoes: number; unicos: number; cliques: number; clicantes: number };
type Dados = {
  desde: string; ate: string; espacosDisponiveis: Record<string, string>; patrocinadores: Pat[]; espacos: Record<string, string>;
  ligas: { id: string; nome: string; patrocinadorNome: string | null; patrocinadorId: string | null }[];
  linhas: Linha[]; dias: { dia: string; patrocinador: string; impressoes: number; cliques: number }[];
};
const COTAS = ['Master', 'Ouro', 'Prata', 'Apoiador local'];
const num = (n: number) => n.toLocaleString('pt-BR');
const ctr = (c: number, i: number) => (i ? `${((c / i) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%` : '–');
const diaBR = (iso: string) => iso.split('-').reverse().slice(0, 2).join('/');

export default function AdminPatrocinio({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [d, setD] = useState<Dados | null>(null);
  const [per, setPer] = useState({ desde: '', ate: '' });
  const [f, setF] = useState({ id: '', nome: '', link: '', logo: '', cota: 'Apoiador local', ativo: true });

  const carregar = useCallback((q = per) => {
    const qs = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString();
    fetch(`/api/patrocinio/admin${qs ? `?${qs}` : ''}`, { cache: 'no-store' }).then((r) => r.json()).then((x) => {
      if (x.ok) { setD(x); setPer({ desde: x.desde, ate: x.ate }); } else avisar(false, x.motivo ?? 'Falhou ao carregar o patrocínio.');
    }).catch(() => avisar(false, 'Falhou ao carregar o patrocínio.'));
  }, [per, avisar]);
  useEffect(() => { carregar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function post(corpo: Record<string, unknown>, ok: string) {
    const r = await fetch('/api/patrocinio/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    const x = await r.json().catch(() => ({}));
    if (!x.ok) { avisar(false, x.motivo ?? 'Falhou.'); return false; }
    avisar(true, ok); carregar(); return true;
  }

  const nomes = useMemo(() => {
    const m = new Map<string, string>();
    d?.patrocinadores.forEach((p) => m.set(p.id, p.nome));
    d?.ligas.forEach((l) => m.set(`liga:${l.id}`, `${l.patrocinadorNome ?? 'Liga'} (liga ${l.nome})`));
    return m;
  }, [d]);
  const totais = useMemo(() => (d?.linhas ?? []).reduce((a, l) => ({ i: a.i + l.impressoes, u: a.u + l.unicos, c: a.c + l.cliques }), { i: 0, u: 0, c: 0 }), [d]);

  const campo = 'w-full rounded-xl border border-white/15 bg-black px-3 py-3 text-sm';
  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-zinc-950 p-4">
      <h2 className="text-sm font-black uppercase tracking-widest text-yellow-500">Patrocínio · espaços e relatório</h2>
      <p className="mt-1 text-xs text-zinc-500">Toda marca no site passa por aqui: impressão conta quando o espaço fica metade visível por 1 segundo; clique conta no redirecionamento (com UTM para o patrocinador). Robôs ficam de fora e nenhum dado pessoal é guardado.</p>

      {/* Relatório */}
      <div className="mt-4 flex flex-wrap items-end gap-2">
        <label className="text-xs text-zinc-400">De<input type="date" className={campo} value={per.desde} onChange={(e) => setPer({ ...per, desde: e.target.value })} /></label>
        <label className="text-xs text-zinc-400">Até<input type="date" className={campo} value={per.ate} onChange={(e) => setPer({ ...per, ate: e.target.value })} /></label>
        <button type="button" onClick={() => carregar(per)} className="rounded-xl bg-yellow-500 px-4 py-3 text-xs font-black uppercase text-black">Atualizar</button>
        <a href={`/api/patrocinio/admin?desde=${per.desde}&ate=${per.ate}&formato=csv`} className="rounded-xl border border-white/20 px-4 py-3 text-xs font-black uppercase">⬇ Baixar CSV</a>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[['Impressões', num(totais.i)], ['Visitantes únicos', num(totais.u)], ['Cliques', `${num(totais.c)} · CTR ${ctr(totais.c, totais.i)}`]].map(([a, b]) => (
          <div key={a} className="rounded-xl border border-white/10 p-3"><div className="text-[10px] uppercase tracking-widest text-zinc-500">{a}</div><div className="mt-1 font-black text-yellow-400">{b}</div></div>
        ))}
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-[10px] uppercase tracking-widest text-zinc-500"><tr><th className="p-2">Patrocinador</th><th className="p-2">Espaço</th><th className="p-2 text-right">Impressões</th><th className="p-2 text-right">Únicos</th><th className="p-2 text-right">Cliques</th><th className="p-2 text-right">CTR</th></tr></thead>
          <tbody>
            {(d?.linhas ?? []).map((l) => (
              <tr key={`${l.patrocinador}|${l.espaco}`} className="border-t border-white/5">
                <td className="p-2 font-bold">{nomes.get(l.patrocinador) ?? l.patrocinador}</td>
                <td className="p-2 text-zinc-400">{d?.espacosDisponiveis[l.espaco] ?? l.espaco}</td>
                <td className="p-2 text-right">{num(l.impressoes)}</td><td className="p-2 text-right">{num(l.unicos)}</td>
                <td className="p-2 text-right">{num(l.cliques)}</td><td className="p-2 text-right">{ctr(l.cliques, l.impressoes)}</td>
              </tr>
            ))}
            {d && d.linhas.length === 0 && <tr><td colSpan={6} className="p-3 text-zinc-500">Nenhuma impressão no período.</td></tr>}
          </tbody>
        </table>
      </div>
      {d && d.dias.length > 0 && (
        <details className="mt-2 text-sm"><summary className="cursor-pointer text-xs font-black uppercase tracking-widest text-zinc-400">Dia a dia</summary>
          <ul className="mt-2 space-y-1">{d.dias.map((x) => (
            <li key={`${x.dia}|${x.patrocinador}`} className="flex justify-between border-b border-white/5 py-1"><span>{diaBR(x.dia)} · {nomes.get(x.patrocinador) ?? x.patrocinador}</span><span className="text-zinc-400">{num(x.impressoes)} imp. · {num(x.cliques)} cliques</span></li>
          ))}</ul>
        </details>
      )}

      {/* Cadastro */}
      <form onSubmit={async (e) => { e.preventDefault(); if (await post({ acao: 'salvar', ...f, id: f.id || undefined }, `Patrocinador salvo: ${f.nome}.`)) setF({ id: '', nome: '', link: '', logo: '', cota: 'Apoiador local', ativo: true }); }}
        className="mt-6 grid gap-2 sm:grid-cols-2">
        <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400 sm:col-span-2">{f.id ? `Editando ${f.nome}` : 'Novo patrocinador'}</h3>
        <input className={campo} placeholder="Nome da marca" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} required />
        <select className={campo} value={f.cota} onChange={(e) => setF({ ...f, cota: e.target.value })}>{COTAS.map((c) => <option key={c}>{c}</option>)}</select>
        <input className={campo} placeholder="Site ou Instagram (https://…)" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} />
        <input className={campo} placeholder="Logo (https://… ou /img/…)" value={f.logo} onChange={(e) => setF({ ...f, logo: e.target.value })} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.ativo} onChange={(e) => setF({ ...f, ativo: e.target.checked })} /> Ativo (aparece no site)</label>
        <button className="rounded-xl bg-yellow-500 px-4 py-3 text-xs font-black uppercase text-black">{f.id ? 'Salvar alterações' : 'Cadastrar'}</button>
      </form>
      {d && d.patrocinadores.length > 0 && (
        <ul className="mt-3 space-y-2">{d.patrocinadores.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 p-3 text-sm">
            {p.logo && <img src={p.logo} alt="" className="h-8 w-auto max-w-[80px] object-contain" />}
            <b>{p.nome}</b><span className="text-xs text-zinc-500">{p.cota ?? '—'} · {p.ativo ? 'ativo' : 'pausado'}</span>
            <button type="button" onClick={() => setF({ id: p.id, nome: p.nome, link: p.link ?? '', logo: p.logo ?? '', cota: p.cota ?? 'Apoiador local', ativo: p.ativo })} className="ml-auto text-xs font-black uppercase text-yellow-500">Editar</button>
          </li>
        ))}</ul>
      )}

      {/* Espaços */}
      {d && (
        <div className="mt-6">
          <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400">Quem ocupa cada espaço</h3>
          <ul className="mt-2 space-y-2">
            {Object.entries(d.espacosDisponiveis).filter(([k]) => k !== 'liga').map(([k, rot]) => (
              <li key={k} className="grid items-center gap-2 sm:grid-cols-2">
                <span className="text-sm">{rot}</span>
                <select className={campo} value={d.espacos[k] ?? ''} onChange={(e) => post({ acao: 'espaco', espaco: k, patrocinador: e.target.value || null }, e.target.value ? 'Espaço atribuído.' : 'Espaço liberado.')}>
                  <option value="">— Vago —</option>
                  {d.patrocinadores.map((p) => <option key={p.id} value={p.id}>{p.nome}{p.ativo ? '' : ' (pausado)'}</option>)}
                </select>
              </li>
            ))}
            {d.ligas.map((l) => (
              <li key={l.id} className="grid items-center gap-2 sm:grid-cols-2">
                <span className="text-sm">Liga “{l.nome}” <span className="text-zinc-500">({l.patrocinadorNome ?? 'sem marca'})</span></span>
                <select className={campo} value={l.patrocinadorId ?? ''} onChange={(e) => post({ acao: 'liga', liga: l.id, patrocinador: e.target.value || null }, 'Liga vinculada.')}>
                  <option value="">Métricas próprias da liga</option>
                  {d.patrocinadores.map((p) => <option key={p.id} value={p.id}>Somar em {p.nome}</option>)}
                </select>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-zinc-500">Espaços ainda sem lugar na página (herói da rodada, missão, selo nos cards, aviso de dia de jogo) já aceitam cadastro; as métricas aparecem quando o formato entrar no ar.</p>
        </div>
      )}
    </section>
  );
}
