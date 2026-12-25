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
    titulo: '1 · Menus e prancheta (UI tátil)',
    itens: [
      { nome: 'Passar o mouse', onde: 'Só no computador: micro-clique abafado ao passar por um botão', tocar: (m) => [0, 120, 240].forEach((ms) => depois(ms, () => (m.som.hover ?? m.som.toque)?.())) },
      { nome: 'Clique de botão', onde: 'Qualquer botão do jogo', tocar: (m) => [0, 140, 280].forEach((ms) => depois(ms, () => m.som.toque?.())) },
      { nome: 'Trocar de aba', onde: 'Deslize curto de card', tocar: (m) => (m.som.aba ?? m.som.toque)?.(), soNovo: true },
      { nome: 'Trocar de tela', onde: 'Whoosh de card deslizando', tocar: (m) => m.som.transicao?.() },
      { nome: 'Escalar um jogador', onde: 'Encaixe do card no campo: batida grave e seca (no ar hoje é o BOOM de meteoro)', tocar: (m) => { const p = lado(); if (m === NOVO) { m.som.deslize?.(p); depois(225, () => m.som.encaixe?.(1, p)); } else { m.som.queda?.(); depois(225, () => m.som.impacto?.(1)); } } },
      { nome: 'Time inteiro', onde: 'Auto-escalar: os 11 cards encaixando', tocar: (m) => { if (m === NOVO) { m.som.deslize?.(0); for (let i = 0; i < 11; i++) depois(i * 70 + 225, () => m.som.encaixe?.(.8, (i % 5) / 2 - 1)); } else { m.som.queda?.(); for (let i = 0; i < 11; i++) depois(i * 70 + 225, () => m.som.impacto?.(.8)); } } },
      { nome: 'Capitão', onde: 'Encaixe mais pesado e a braçadeira brilhando', tocar: (m) => m.som.capitao?.() },
      { nome: 'Herói', onde: 'Encaixe e dois sinos', tocar: (m) => m.som.heroi?.() },
      { nome: 'Arrastar e soltar', onde: 'Trocar o jogador de lugar', tocar: (m) => (m === NOVO ? m.som.encaixe?.(.45) : m.som.impacto?.(.2)) },
    ],
  },
  {
    titulo: '2 · Recompensas (stingers)',
    itens: [
      { nome: 'Ganhar XP', onde: 'Stinger curto de metais', tocar: (m) => m.som.moeda?.() },
      { nome: 'Subir de patente', onde: 'Fanfarra épica: tímpano, metais, cordas e prato', tocar: (m) => { if (m === NOVO) { m.som.encaixe?.(1.3); m.som.patente?.(); } else { m.som.impacto?.(1); m.som.festa?.(); } } },
      { nome: 'Confirmar escalação', onde: 'Acorde enérgico de time pronto', tocar: (m) => m.som.confirmar?.() },
      { nome: 'Time dos Sonhos completo', onde: 'Fanfarra e arquibancada explodindo', tocar: (m) => m.som.festa?.() },
    ],
  },
  {
    titulo: '3 · Jogo e quiz (matchday)',
    itens: [
      { nome: 'Acerto no quiz', onde: 'Bola na rede e a torcida explode', tocar: (m) => (m === NOVO ? m.som.acerto?.() : m.som.festa?.()) },
      { nome: 'GOL', onde: 'Rede, "GOOOL" do estádio, rugido e corneta', tocar: (m) => m.som.gol?.() },
      { nome: 'Erro / alerta', onde: 'Apito curto do árbitro', tocar: (m) => m.som.errado?.() },
      { nome: 'Apito final', onde: 'Fim da entrada em campo', tocar: (m) => m.som.apito?.(1) },
    ],
  },
  {
    titulo: 'Novos pontos de som',
    itens: [
      { nome: 'Revelação do olheiro', onde: 'Rufar a cada pista (bandeira, posição, clube) e o card aparecendo', tocar: (m) => { [0, 750, 1500].forEach((ms, i) => depois(ms, () => m.som.tambor?.(.45 + i * .15))); depois(2250, () => m.som.capitao?.()); }, soNovo: true },
      { nome: 'Carrossel de cards', onde: 'Trazer um card do elenco para a frente', tocar: (m) => m.som.deslize?.(.5), soNovo: true },
      { nome: 'Aceitar duelo', onde: 'Encaixe pesado ao aceitar o desafio', tocar: (m) => m.som.encaixe?.(1.2), soNovo: true },
      { nome: 'Rugido do Tigre', onde: 'Time dos Sonhos completo, patente Imortal e fim da entrada em campo', tocar: (m) => m.som.tigre?.(), soNovo: true },
      { nome: 'Cravar boato', onde: 'Batida seca ao cravar um palpite de contratação', tocar: (m) => m.som.cravar?.(), soNovo: true },
    ],
  },
  {
    titulo: 'Entrada em campo (continua igual, com os sons novos)',
    itens: [
      { nome: 'BOOM de meteoro', onde: 'Cada jogador entrando no estádio', tocar: (m) => { const p = lado(); m.som.queda?.(p); depois(225, () => m.som.impacto?.(1, 0, p)); } },
      { nome: 'Refletores acendendo', onde: 'As quatro torres de luz', tocar: (m) => [0, 350, 700, 1050].forEach((ms) => depois(ms, () => m.som.refletor?.())) },
      { nome: 'Canto "TI-GRE!"', onde: 'Fim da entrada em campo', tocar: (m) => m.som.canto?.(), soNovo: true },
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
  const [arquivos, setArquivos] = useState<string[]>([]);
  useEffect(() => {
    const iv = setInterval(() => { setPronto(novo.bancoPronto()); setArquivos(novo.arquivosEncontrados()); }, 400);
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
      <h1 className="mt-2 text-3xl font-black">Sons do jogo em 3 camadas</h1>
      <p className="mt-3 text-sm text-zinc-400">
        Ouça no celular com o volume alto (funciona até no silencioso). Em cada som, compare <b className="text-zinc-200">No ar</b> (o jogo hoje) com <b className="text-yellow-400">Novo</b>.
        Hoje tudo é criado no próprio código. Quando você colocar as gravações em /public/sounds, elas tocam no lugar da torcida, da rede e do apito.
      </p>
      <p className="mt-2 text-xs text-zinc-500" aria-live="polite">
        {pct === 0 ? 'Toque em qualquer botão para ligar o som.' : pct < 100 ? `Preparando as vozes da torcida… ${pct}%` : 'Todos os sons novos prontos.'}
      </p>
      {pct > 0 && <p className="mt-1 text-xs text-zinc-500">Gravações em /public/sounds: {arquivos.length ? arquivos.join(', ') : 'nenhuma ainda (tocando o som do código)'}</p>}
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
