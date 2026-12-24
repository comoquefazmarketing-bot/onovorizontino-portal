'use client';
import { useEffect, useState } from 'react';
import SomGlobal from '@/components/tigre-fc/SomGlobal';
import * as novo from '@/lib/tigre-fc/som';
import * as antigo from '@/lib/tigre-fc/som-antigo';

type Motor = { som: Record<string, ((...a: number[]) => void) | undefined>; ambiente: (n: number | null) => void; acordar: () => unknown };
const NOVO: Motor = { som: novo.som, ambiente: novo.ambiente, acordar: () => novo.destravar() };
const ANTIGO: Motor = { som: antigo.som, ambiente: antigo.ambiente, acordar: () => antigo.destravar() };

type Item = { nome: string; onde: string; tocar: (m: Motor) => void };
const ITENS: Item[] = [
  { nome: 'Um card caindo', onde: 'Escolher um jogador numa posição: o meteoro despenca e explode no gramado', tocar: (m) => { if (m === NOVO) m.som.queda?.(); setTimeout(() => m.som.impacto?.(m === NOVO ? 1 : .6), 225); } },
  { nome: 'Time inteiro caindo', onde: 'Auto-escalar: os 11 cards em sequência', tocar: (m) => { if (m === NOVO) m.som.queda?.(); for (let i = 0; i < 11; i++) setTimeout(() => m.som.impacto?.(m === NOVO ? .8 : .35), i * 70 + 225); } },
  { nome: 'Card do capitão', onde: 'Entrada em campo, o capitão batendo no gramado', tocar: (m) => { m.som.impacto?.(1); m.som.capitao?.(); } },
  { nome: 'Arrastar e soltar', onde: 'Trocar o jogador de lugar no campo', tocar: (m) => m.som.impacto?.(.2) },
];

function Botao({ rotulo, destaque, onClick }: { rotulo: string; destaque?: boolean; onClick: () => void }) {
  return (
    <button type="button" data-sem-som onClick={onClick}
      className={`h-11 min-w-20 rounded-xl px-3 text-sm font-bold transition-colors ${destaque ? 'bg-yellow-400 text-black hover:bg-yellow-300' : 'border border-white/15 bg-white/[.04] text-zinc-300 hover:border-white/40'}`}>
      {rotulo}
    </button>
  );
}

export default function PreviaSons() {
  const [fundo, setFundo] = useState<'nenhum' | 'antigo' | 'novo'>('nenhum');
  useEffect(() => () => { novo.ambiente(null); antigo.ambiente(null); }, []);
  const trocarFundo = (qual: 'antigo' | 'novo') => {
    novo.ambiente(null); antigo.ambiente(null);
    if (fundo === qual) { setFundo('nenhum'); return; }
    const m = qual === 'novo' ? NOVO : ANTIGO; m.acordar(); m.ambiente(qual === 'novo' ? .22 : .12); setFundo(qual);
  };
  const tocar = (m: Motor, item: Item) => { m.acordar(); item.tocar(m); };
  return (
    <main className="mx-auto max-w-2xl px-5 py-10 text-zinc-100">
      <SomGlobal />
      <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">Tigre FC · prévia interna</p>
      <h1 className="mt-2 text-3xl font-black">Card no campo: BOOM de meteoro</h1>
      <p className="mt-3 text-sm text-zinc-400">
        Ouça no celular, com o volume alto. Primeiro ligue a <b className="text-zinc-200">arquibancada</b> e depois toque nos cards, em <b className="text-zinc-200">No ar</b> (o jogo hoje) e em <b className="text-yellow-400">Novo</b>.
        Tudo é criado no próprio código, sem arquivo para baixar.
      </p>
      <div className="mt-6 rounded-2xl border border-yellow-500/40 bg-yellow-500/[.06] p-4">
        <p className="text-xs font-black uppercase tracking-widest text-yellow-400">Arquibancada ao fundo</p>
        <p className="mt-1 text-xs text-zinc-400">A torcida que fica tocando na escalação e no Time dos Sonhos.</p>
        <div className="mt-3 flex gap-2">
          <Botao rotulo={fundo === 'antigo' ? 'Parar' : 'No ar'} onClick={() => trocarFundo('antigo')} />
          <Botao rotulo={fundo === 'novo' ? 'Parar' : 'Novo'} destaque onClick={() => trocarFundo('novo')} />
        </div>
      </div>
      <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {ITENS.map((item) => (
          <li key={item.nome} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="min-w-0 flex-1"><p className="font-bold">{item.nome}</p><p className="text-xs text-zinc-500">{item.onde}</p></div>
            <div className="flex gap-2">
              <Botao rotulo="No ar" onClick={() => tocar(ANTIGO, item)} />
              <Botao rotulo="Novo" destaque onClick={() => tocar(NOVO, item)} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-zinc-600">Página fora do Google e fora do menu. Sai do ar quando a versão nova for aprovada.</p>
    </main>
  );
}
