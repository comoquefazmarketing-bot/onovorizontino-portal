'use client';
// Caderno da Diretoria Financeira: saldo real do livro-caixa para o Victor; notas, prazos e compras para a Clara.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Caderno } from '@/lib/agents/aprendizado';

const reais = (n: unknown) => (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const TIPOS = [['gasto', 'Gasto pago'], ['receita', 'Receita recebida'], ['aporte', 'Aporte'], ['vencimento', 'Vencimento'], ['compra', 'Item a comprar']] as const;
const seguro = (c: Partial<Caderno> | null | undefined): Caderno => ({
  saldo: Number(c?.saldo) || 0, aportes: Number(c?.aportes) || 0, receitas: Number(c?.receitas) || 0, gastos: Number(c?.gastos) || 0,
  lancamentos: Array.isArray(c?.lancamentos) ? c.lancamentos : [], agenda: Array.isArray(c?.agenda) ? c.agenda : [],
});
const novaChave = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
/** "1.234,56", "1234,56" e "36.00" */
const numero = (t: string) => Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t);

export default function CadernoCaixa({ demo, editar }: { demo: boolean; editar: boolean }) {
  const [cad, setCad] = useState<Caderno | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; t: string } | null>(null);
  const [tipo, setTipo] = useState<string>('gasto');
  const [titulo, setTitulo] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const chave = useRef('');

  const chamar = useCallback(async (metodo: 'GET' | 'POST' | 'PATCH', corpo?: unknown) => {
    try {
      const d = await fetch('/api/admin/caderno', { method: metodo, cache: 'no-store', ...(corpo ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) } : {}) }).then((r) => r.json());
      if (!d?.ok) { setAviso({ ok: false, t: d?.motivo ?? 'Não consegui abrir o caderno.' }); return false; }
      setCad(seguro(d.caderno)); return true;
    } catch { setAviso({ ok: false, t: 'Não consegui falar com o servidor. Tente de novo.' }); return false; }
  }, []);
  useEffect(() => { if (!demo) chamar('GET'); }, [demo, chamar]);

  const noCaixa = tipo === 'gasto' || tipo === 'receita' || tipo === 'aporte';
  async function registrar() {
    if (demo) { setAviso({ ok: false, t: 'Na prévia nada é salvo.' }); return; }
    chave.current ||= novaChave(); setOcupado(true); setAviso(null);
    if (await chamar('POST', { tipo, titulo, chave: chave.current, ...(noCaixa ? { valor: numero(valor) } : { data: data || null }) })) {
      setAviso({ ok: true, t: `Registrado: ${titulo.trim()}.` }); setTitulo(''); setValor(''); setData(''); chave.current = '';
    }
    setOcupado(false);
  }
  async function mudar(corpo: { id: string; feito?: boolean; data?: string }) { setOcupado(true); setAviso(null); await chamar('PATCH', corpo); setOcupado(false); }

  const campo = 'mt-1 min-h-11 w-full rounded-xl border border-zinc-400 bg-white px-3 text-base font-normal';
  return (
    <section className="mb-4 rounded-2xl border-2 border-black p-3" aria-label="Livro-caixa">
      {demo ? <p className="text-sm text-zinc-600">Na prévia o livro-caixa não é lido. No site, com o seu login, o saldo aparece aqui.</p> : !cad ? <p className="text-sm text-zinc-600">{aviso ? '' : 'Abrindo o livro-caixa…'}</p> : <>
        <p className="text-xs font-bold text-zinc-600">Saldo livre</p>
        <p className="text-3xl font-black text-emerald-700">{reais(cad.saldo)}</p>
        <p className="mt-1 text-xs text-zinc-600">Aportes {reais(cad.aportes)} · receitas {reais(cad.receitas)} · gastos {reais(cad.gastos)}</p>
        <details className="mt-3 text-sm" open={editar}><summary className="cursor-pointer font-black">Lançamentos</summary>
          <ul className="mt-2 divide-y divide-zinc-200">{cad.lancamentos.map((l) => (
            <li key={l.id} className="flex items-baseline justify-between gap-3 py-1.5"><span className="min-w-0"><span className="text-xs text-zinc-500">{l.dia}</span> {l.descricao}</span><b className={`shrink-0 ${l.tipo === 'gasto' ? 'text-red-700' : 'text-emerald-700'}`}>{l.tipo === 'gasto' ? '−' : '+'} {reais(l.valor)}</b></li>))}</ul></details>
        {editar && <div className="mt-3 text-sm"><h3 className="font-black">Prazos e compras</h3>
          {!cad.agenda.length && <p className="mt-1 text-zinc-600">Nada na agenda.</p>}
          <ul className="mt-1 divide-y divide-zinc-200">{cad.agenda.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-3 py-1"><label className="flex min-h-11 min-w-0 flex-1 items-center gap-2"><input type="checkbox" checked={a.feito} disabled={ocupado} onChange={() => mudar({ id: a.id, feito: !a.feito })} className="h-5 w-5 shrink-0 accent-emerald-700" /><span className={a.feito ? 'text-zinc-500 line-through' : ''}>{a.titulo}</span></label>
              {a.data ? <span className="text-xs font-bold">{a.data.split('-').reverse().join('/')}</span> : a.tipo === 'vencimento' && !a.feito ? <label className="text-xs text-zinc-600">Data a confirmar <input type="date" disabled={ocupado} onBlur={(e) => { if (e.target.value) mudar({ id: a.id, data: e.target.value }); }} className="min-h-11 rounded-lg border border-zinc-400 px-2" /></label> : null}</li>))}</ul></div>}
      </>}
      {editar && <form className="mt-3 border-t border-zinc-200 pt-3 text-xs font-bold" onSubmit={(e) => { e.preventDefault(); if (!ocupado) registrar(); }}>
        <div className="grid grid-cols-2 gap-2">
          <label>Tipo<select value={tipo} onChange={(e) => { setTipo(e.target.value); chave.current = ''; }} className={campo}>{TIPOS.map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select></label>
          {noCaixa ? <label>Valor em reais<input value={valor} onChange={(e) => { setValor(e.target.value); chave.current = ''; }} inputMode="decimal" required placeholder="59,99" className={campo} /></label>
            : <label>Data (opcional)<input type="date" value={data} onChange={(e) => { setData(e.target.value); chave.current = ''; }} className={campo} /></label>}
        </div>
        <label className="mt-2 block">Descrição<input value={titulo} onChange={(e) => { setTitulo(e.target.value); chave.current = ''; }} required minLength={3} maxLength={200} placeholder="O que foi pago, recebido ou precisa ser feito" className={campo} /></label>
        <button type="submit" disabled={ocupado} className="mt-2 min-h-11 w-full rounded-xl bg-black px-4 text-sm font-black text-yellow-300 disabled:opacity-50">{ocupado ? 'Registrando…' : 'Registrar'}</button>
      </form>}
      {aviso && <p role={aviso.ok ? 'status' : 'alert'} className={`mt-2 text-sm font-bold ${aviso.ok ? 'text-green-800' : 'text-red-700'}`}>{aviso.t}</p>}
    </section>
  );
}
