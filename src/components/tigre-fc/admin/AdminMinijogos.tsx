'use client';
// Minijogos do Jorjão nos últimos 7 dias: partidas, repetição, placa legível e fluidez no celular.
import { useCallback, useEffect, useState } from 'react';
import type { ResumoMini } from '@/lib/tigre-fc/minijogo';

const NOME: Record<ResumoMini['modo'], string> = { penalti: 'Pênaltis', falta: 'Faltas', goleiro: 'Goleiro' };
const tempo = (s: number) => (s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`);
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : 'sem dado');

export default function AdminMinijogos() {
  const [l, setL] = useState<ResumoMini[] | null>(null), [falhou, setFalhou] = useState(false);
  const carregar = useCallback(() => fetch('/api/tigre-fc/minijogo', { cache: 'no-store' }).then((r) => r.json()).then((x) => { if (!x.ok) throw new Error(); setL(x.modos); setFalhou(false); }).catch(() => setFalhou(true)), []);
  useEffect(() => { carregar(); }, [carregar]);
  return (
    <section className="rounded-2xl border border-white/15 bg-white/[.03] p-4" aria-label="Minijogos do Jorjão">
      <h2 className="text-base font-black text-white">Minijogos do Jorjão</h2>
      <p className="mt-1 text-sm text-zinc-300">Últimos 7 dias, com e sem login. Conta desde 30/12/2026.</p>
      {falhou ? <p role="alert" className="mt-3 text-sm text-red-300">Não consegui carregar. <button type="button" onClick={carregar} className="min-h-11 font-bold underline">Tentar de novo</button></p>
        : !l ? <p className="mt-3 text-sm text-zinc-400">Carregando…</p>
        : <div className="mt-3 grid gap-3 md:grid-cols-3">{l.map((m) => (
          <div key={m.modo} className="rounded-xl bg-black/40 p-3">
            <h3 className="font-black text-yellow-400">{NOME[m.modo]}</h3>
            {!m.aberturas ? <p className="mt-1 text-sm text-zinc-400">Ninguém abriu ainda.</p> : <dl className="mt-1 text-sm">{([
              ['Abriram', m.aberturas], ['Jogaram', `${m.jogaram} (${pct(m.jogaram, m.aberturas)})`], ['Partidas', m.partidas], ['Terminadas', pct(m.terminadas, m.partidas)], ['Jogaram de novo', pct(m.repetiram, m.jogaram)],
              ['Placa da Bonani legível', tempo(m.placa)], ['Parte do tempo de jogo', pct(m.placa, m.tela)], ['FPS médio no celular', m.fpsCelular ?? 'sem dado'], ['Celulares abaixo de 30 FPS', pct(m.lentos, m.celulares)],
            ] as const).map(([r, v]) => <div key={r} className="flex justify-between gap-3 border-t border-white/10 py-1.5"><dt className="text-zinc-300">{r}</dt><dd className="text-right font-bold tabular-nums text-white">{v}</dd></div>)}</dl>}
          </div>))}</div>}
    </section>
  );
}
