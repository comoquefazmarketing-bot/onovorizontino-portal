'use client';
// Desafio do dia e ranking da semana dos minijogos do Jorjão, um modo por vez.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MELHORES_DA_SEMANA, PAGINA_MODO, desafioDoDia, type Desafio } from '@/lib/tigre-fc/desafio';
import { ACOES } from '@/lib/tigre-fc/progresso';
import type { LinhaMini } from '@/lib/tigre-fc/mini-ranking';
import type { ModoMini } from '@/lib/tigre-fc/minijogo';

const MODOS = Object.keys(PAGINA_MODO) as ModoMini[];
type Dados = { top: LinhaMini[]; logado: boolean; eu: LinhaMini | null };

export default function RankingMinijogos() {
  const [modo, setModo] = useState<ModoMini>('penalti');
  const [desafio, setDesafio] = useState<Desafio | null>(null);
  const [dados, setDados] = useState<Dados | 'erro' | null>(null);
  // Só no navegador: o dia (e o desafio) muda sem depender da página gerada no servidor
  useEffect(() => {
    const d = desafioDoDia(), pedido = new URLSearchParams(window.location.search).get('modo') as ModoMini;
    setDesafio(d); setModo(MODOS.includes(pedido) ? pedido : d.modo);
  }, []);
  useEffect(() => {
    if (!desafio) return;
    let vivo = true; setDados(null);
    const ler = (extra = '') => fetch(`/api/tigre-fc/minijogo/ranking?modo=${modo}${extra}`).then((r) => { if (!r.ok) throw new Error(); return r.json(); });
    Promise.all([ler(), ler('&eu=1')]).then(([a, b]) => { if (vivo) setDados({ top: a.top, logado: b.logado, eu: b.eu }); }).catch(() => { if (vivo) setDados('erro'); });
    return () => { vivo = false; };
  }, [modo, desafio]);

  const { nome, link } = PAGINA_MODO[modo], ok = dados && dados !== 'erro' ? dados : null;
  const fila = (l: LinhaMini, meu = false) => (
    <li key={l.posicao} className={`flex items-center gap-3 px-4 py-3 ${meu ? 'bg-yellow-400/10 text-yellow-300' : ''}`}>
      <span className="w-8 shrink-0 text-lg font-black italic tabular-nums">{l.posicao}º</span>
      <span className="min-w-0 flex-1 truncate font-bold">{l.nome}{meu && ' (você)'}</span>
      <span className="shrink-0 font-black tabular-nums">{l.pontos} pts</span>
    </li>
  );
  return (
    <main className="min-h-[70vh] bg-black px-4 py-6 text-white">
      <div className="mx-auto max-w-xl">
        <h1 className="text-3xl font-black uppercase italic">Minijogos do Jorjão</h1>
        {desafio && (
          <section className="mt-5 rounded-2xl border border-yellow-500/50 bg-[#0D1117] p-5">
            <h2 className="text-sm font-black text-yellow-400">Desafio do dia · +{ACOES.desafio_dia.xp} XP</h2>
            <p className="mt-1 text-lg font-bold">{desafio.texto}</p>
            <Link href={PAGINA_MODO[desafio.modo].link} className="btn-arcade mt-4 grid min-h-12 place-items-center rounded-xl text-sm font-black uppercase">Jogar o desafio</Link>
          </section>
        )}
        <h2 className="mt-8 text-xl font-black uppercase italic">Ranking da semana</h2>
        <p className="mt-1 text-sm text-zinc-400">Soma das suas {MELHORES_DA_SEMANA} melhores partidas. Cada acerto vale 10 pontos, e acertos seguidos valem mais. Zera toda segunda-feira.</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {MODOS.map((m) => (
            <button key={m} type="button" aria-pressed={m === modo} onClick={() => setModo(m)}
              className={`min-h-11 rounded-lg border text-sm font-black ${m === modo ? 'border-yellow-500 bg-yellow-500 text-black' : 'border-white/20 text-zinc-300'}`}>{PAGINA_MODO[m].nome}</button>
          ))}
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl border border-white/15 bg-[#0D1117]" aria-live="polite">
          {!dados && <p className="p-5 text-sm text-zinc-400">Carregando…</p>}
          {dados === 'erro' && <p className="p-5 text-sm text-zinc-300">O ranking não abriu agora. Tente de novo em instantes.</p>}
          {ok && !ok.top.length && <p className="p-5 text-sm text-zinc-300">Ninguém pontuou em {nome} nesta semana. A liderança está livre.</p>}
          {ok && ok.top.length > 0 && <ol className="divide-y divide-white/10">{ok.top.map((l) => fila(l, l.posicao === ok.eu?.posicao))}</ol>}
          {ok?.eu && !ok.top.some((l) => l.posicao === ok.eu?.posicao) && <ul className="border-t border-white/20">{fila(ok.eu, true)}</ul>}
        </div>
        {ok && !ok.logado && <Link href="/tigre-fc/entrar" className="mt-3 block text-sm font-bold text-yellow-400 underline">Entre no Tigre FC para aparecer no ranking</Link>}
        <Link href={link} className="mt-4 grid min-h-12 place-items-center rounded-xl border border-yellow-400/70 text-sm font-black text-yellow-300">Jogar {nome}</Link>
      </div>
    </main>
  );
}
