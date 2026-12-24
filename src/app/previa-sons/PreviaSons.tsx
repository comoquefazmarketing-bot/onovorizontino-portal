'use client';
import { useEffect, useState } from 'react';
import SomGlobal from '@/components/tigre-fc/SomGlobal';
import * as novo from '@/lib/tigre-fc/som';
import * as antigo from '@/lib/tigre-fc/som-antigo';

type Fn = ((...a: number[]) => void) | undefined;
type Motor = { som: Record<string, Fn>; arquibancada: (n: number | null) => void; acordar: () => unknown };
const NOVO: Motor = { som: novo.som as unknown as Record<string, Fn>, arquibancada: novo.arquibancada, acordar: () => novo.destravar() };
const ANTIGO: Motor = { som: antigo.som as unknown as Record<string, Fn>, arquibancada: antigo.arquibancada, acordar: () => antigo.destravar() };
const lado = () => Math.random() * 1.6 - .8;
const depois = (ms: number, f: () => void) => setTimeout(f, ms);

type Item = { nome: string; onde: string; tocar: (m: Motor) => void; soNovo?: boolean };
type Grupo = { titulo: string; itens: Item[] };
const GRUPOS: Grupo[] = [
  {
    titulo: 'No campo',
    itens: [
      { nome: 'Um card caindo', onde: 'Escolher um jogador: o meteoro despenca e explode do lado do campo onde cai', tocar: (m) => { const p = lado(); m.som.queda?.(p); depois(225, () => m.som.impacto?.(1, 0, p)); } },
      { nome: 'Time inteiro caindo', onde: 'Auto-escalar: os 11 cards em sequência', tocar: (m) => { m.som.queda?.(0); for (let i = 0; i < 11; i++) depois(i * 70 + 225, () => m.som.impacto?.(.8, 0, (i % 5) / 2 - 1)); } },
      { nome: 'Arrastar e soltar', onde: 'Trocar o jogador de lugar no campo', tocar: (m) => m.som.impacto?.(.2) },
      { nome: 'Capitão', onde: 'Escolher o capitão (a torcida canta "olé")', tocar: (m) => m.som.capitao?.() },
      { nome: 'Herói da rodada', onde: 'Escolher o herói', tocar: (m) => m.som.heroi?.() },
    ],
  },
  {
    titulo: 'Arquibancada',
    itens: [
      { nome: 'GOL', onde: 'Revelação de pontos: gol do seu jogador', tocar: (m) => m.som.gol?.() },
      { nome: 'Vitória', onde: 'Acertou o Quem é o Tigre, completou o time, subiu de patente', tocar: (m) => m.som.festa?.() },
      { nome: 'Canto "TI-GRE!"', onde: 'Fim da entrada em campo', tocar: (m) => m.som.canto?.(), soNovo: true },
      { nome: 'Aplausos', onde: 'Palmas da torcida', tocar: (m) => m.som.palmas?.() },
      { nome: 'Corneta', onde: 'Buzina de arquibancada', tocar: (m) => m.som.corneta?.() },
      { nome: 'Errou', onde: 'Quiz errado ou pontos negativos (a torcida faz "uuuh")', tocar: (m) => m.som.errado?.() },
    ],
  },
  {
    titulo: 'Entrada em campo',
    itens: [
      { nome: 'Refletores acendendo', onde: 'As quatro torres de luz do estádio', tocar: (m) => [0, 350, 700, 1050].forEach((ms) => depois(ms, () => m.som.refletor?.())) },
      { nome: 'Tambor', onde: 'A cada jogador que entra', tocar: (m) => [0, 900, 1800].forEach((ms, i) => depois(ms, () => m.som.tambor?.(.5 + i * .1))) },
      { nome: 'Apito', onde: 'Apito final do árbitro', tocar: (m) => m.som.apito?.(1) },
    ],
  },
  {
    titulo: 'Menus',
    itens: [
      { nome: 'Clique de botão', onde: 'Qualquer botão do jogo', tocar: (m) => [0, 140, 280].forEach((ms) => depois(ms, () => m.som.toque?.())) },
      { nome: 'Troca de tela', onde: 'Ir de uma tela para outra', tocar: (m) => { m.som.transicao?.(); depois(420, () => m.som.chegada?.()); } },
      { nome: 'Contagem de pontos', onde: 'Os pontos subindo na rodada', tocar: (m) => [0, 1, 2, 3, 4, 5, 6].forEach((n) => depois(n * 110, () => m.som.conta?.(n))) },
      { nome: 'Confirmar escalação', onde: 'Salvar o time', tocar: (m) => m.som.confirmar?.() },
      { nome: 'Moeda de XP', onde: 'Ganhar pontos de experiência', tocar: (m) => m.som.moeda?.() },
    ],
  },
];
const NIVEIS = [{ rotulo: 'Fundo', n: .22, dica: 'Como fica na escalação' }, { rotulo: 'Empolgada', n: .5, dica: 'Jogo esquentando' }, { rotulo: 'Charanga', n: .95, dica: 'Festa total' }];

function Botao({ rotulo, destaque, ativo, desligado, onClick }: { rotulo: string; destaque?: boolean; ativo?: boolean; desligado?: boolean; onClick: () => void }) {
  return (
    <button type="button" data-sem-som onClick={onClick} disabled={desligado}
      className={`h-11 min-w-20 rounded-xl px-3 text-sm font-bold transition-colors disabled:opacity-25 ${ativo ? 'bg-white text-black' : destaque ? 'bg-yellow-400 text-black hover:bg-yellow-300' : 'border border-white/15 bg-white/[.04] text-zinc-300 hover:border-white/40'}`}>
      {rotulo}
    </button>
  );
}

export default function PreviaSons() {
  const [fundo, setFundo] = useState<string | null>(null);
  const [pronto, setPronto] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setPronto(novo.bancoPronto()), 400);
    return () => { clearInterval(iv); novo.arquibancada(null); antigo.arquibancada(null); };
  }, []);
  const trocarFundo = (qual: 'antigo' | 'novo', n: number) => {
    novo.arquibancada(null); antigo.arquibancada(null);
    const chave = `${qual}-${n}`;
    if (fundo === chave) { setFundo(null); return; }
    const m = qual === 'novo' ? NOVO : ANTIGO; m.acordar(); m.arquibancada(n); setFundo(chave);
  };
  const tocar = (m: Motor, item: Item) => { m.acordar(); item.tocar(m); };
  const pct = Math.round(pronto * 100);
  return (
    <main className="mx-auto max-w-2xl px-5 py-10 text-zinc-100">
      <SomGlobal />
      <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">Tigre FC · prévia interna</p>
      <h1 className="mt-2 text-3xl font-black">Sons do jogo: versão nova</h1>
      <p className="mt-3 text-sm text-zinc-400">
        Ouça no celular com o volume alto (funciona até no silencioso). Em cada som, compare <b className="text-zinc-200">No ar</b> (o jogo hoje) com <b className="text-yellow-400">Novo</b>.
        Tudo é criado no próprio código: vozes da torcida, explosões, charanga e fanfarra, sem arquivo para baixar.
      </p>
      <p className="mt-2 text-xs text-zinc-500" aria-live="polite">
        {pct === 0 ? 'Toque em qualquer botão para ligar o som.' : pct < 100 ? `Preparando as vozes da torcida… ${pct}%` : 'Todos os sons novos prontos.'}
      </p>
      <div className="mt-6 rounded-2xl border border-yellow-500/40 bg-yellow-500/[.06] p-4">
        <p className="text-xs font-black uppercase tracking-widest text-yellow-400">Arquibancada ao fundo</p>
        <p className="mt-1 text-xs text-zinc-400">Deixe uma ligada e toque nos sons de baixo por cima dela.</p>
        {NIVEIS.map((nv) => (
          <div key={nv.rotulo} className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div><p className="text-sm font-bold">{nv.rotulo}</p><p className="text-xs text-zinc-500">{nv.dica}</p></div>
            <div className="flex gap-2">
              <Botao rotulo={fundo === `antigo-${nv.n}` ? 'Parar' : 'No ar'} ativo={fundo === `antigo-${nv.n}`} onClick={() => trocarFundo('antigo', nv.n)} />
              <Botao rotulo={fundo === `novo-${nv.n}` ? 'Parar' : 'Novo'} destaque ativo={fundo === `novo-${nv.n}`} onClick={() => trocarFundo('novo', nv.n)} />
            </div>
          </div>
        ))}
      </div>
      {GRUPOS.map((g) => (
        <section key={g.titulo} className="mt-8">
          <h2 className="text-xs font-black uppercase tracking-widest text-zinc-500">{g.titulo}</h2>
          <ul className="mt-2 divide-y divide-white/10 border-y border-white/10">
            {g.itens.map((item) => (
              <li key={item.nome} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="min-w-0 flex-1"><p className="font-bold">{item.nome}</p><p className="text-xs text-zinc-500">{item.onde}</p></div>
                <div className="flex gap-2">
                  <Botao rotulo="No ar" desligado={item.soNovo} onClick={() => tocar(ANTIGO, item)} />
                  <Botao rotulo="Novo" destaque onClick={() => tocar(NOVO, item)} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-6 text-xs text-zinc-600">Página fora do Google e fora do menu. Sai do ar quando a versão nova for aprovada.</p>
    </main>
  );
}
