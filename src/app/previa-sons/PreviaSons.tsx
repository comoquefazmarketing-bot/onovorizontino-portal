'use client';
import { useEffect, useRef, useState } from 'react';
import SomGlobal from '@/components/tigre-fc/SomGlobal';
import * as novo from '@/lib/tigre-fc/som';
import * as antigo from '@/lib/tigre-fc/som-antigo';

type Motor = { som: Record<string, ((...a: number[]) => void) | undefined>; arquibancada: (n: number | null) => void };
const NOVO: Motor = { som: novo.som, arquibancada: novo.arquibancada };
const ANTIGO: Motor = { som: antigo.som, arquibancada: antigo.arquibancada };
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Item = { nome: string; onde: string; tocar: (m: Motor) => void | Promise<void>; soNovo?: boolean };
const GRUPOS: { titulo: string; itens: Item[] }[] = [
  { titulo: 'Torcida', itens: [
    { nome: 'Torcida esquentando', onde: 'Do murmúrio à charanga com surdo, caixa e palmas (8 s)', tocar: async (m) => { for (let i = 0; i <= 10; i++) { m.arquibancada(i / 10); await espera(650); } await espera(1500); m.arquibancada(null); } },
    { nome: 'GOL', onde: 'Ponto de gol na rodada: arquibancada explode, corneta e charanga', tocar: (m) => m.som.gol?.(), soNovo: true },
    { nome: 'Festa', onde: 'Time em campo, subida de patente, placar exato', tocar: (m) => m.som.festa?.() },
    { nome: 'Corneta', onde: 'Buzina de gás da arquibancada', tocar: (m) => m.som.corneta?.(), soNovo: true },
    { nome: 'Palmas', onde: 'Arquibancada aplaudindo', tocar: (m) => m.som.palmas?.(), soNovo: true },
    { nome: 'Apito', onde: 'Apito do árbitro na entrada em campo', tocar: (m) => m.som.apito?.(1) },
    { nome: 'Tambor', onde: 'Entre um jogador e outro na entrada em campo', tocar: async (m) => { for (let i = 0; i < 4; i++) { m.som.tambor?.(.5 + i * .05); await espera(420); } } },
  ] },
  { titulo: 'Menus e telas', itens: [
    { nome: 'Toque', onde: 'Agora em todo botão do jogo', tocar: (m) => m.som.toque?.() },
    { nome: 'Troca de tela', onde: 'O "vush" ao ir para outra tela, e a chegada', tocar: (m) => { m.som.transicao?.(); setTimeout(() => m.som.chegada?.(), 430); }, soNovo: true },
    { nome: 'Confirmar', onde: 'Confirmar a escalação e o palpite', tocar: (m) => m.som.confirmar?.() },
    { nome: 'Capitão', onde: 'Escolher o capitão e subir de nível', tocar: (m) => m.som.capitao?.() },
    { nome: 'Herói', onde: 'Escolher o herói da rodada', tocar: (m) => m.som.heroi?.() },
    { nome: 'Contagem de pontos', onde: 'Pontos revelados um a um', tocar: async (m) => { for (let i = 0; i < 8; i++) { m.som.conta?.(i); await espera(110); } } },
    { nome: 'Certo / Errado', onde: 'Quem é o Tigre', tocar: async (m) => { m.som.certo?.(); await espera(600); m.som.errado?.(); } },
    { nome: 'Moeda', onde: 'Ao ligar o som e ganhar moedas', tocar: (m) => m.som.moeda?.() },
  ] },
  { titulo: 'Estádio', itens: [
    { nome: 'Carta caindo', onde: 'Carta do jogador caindo no gramado', tocar: (m) => { m.som.queda?.(); setTimeout(() => m.som.impacto?.(.9), 380); } },
    { nome: 'Refletor', onde: 'Luzes do estádio acendendo', tocar: (m) => m.som.refletor?.() },
  ] },
];

function Botao({ rotulo, destaque, onClick, desligado }: { rotulo: string; destaque?: boolean; onClick: () => void; desligado?: boolean }) {
  return (
    <button type="button" data-sem-som disabled={desligado} onClick={onClick}
      className={`h-11 min-w-20 rounded-xl px-3 text-sm font-bold transition-colors disabled:opacity-25 ${destaque ? 'bg-yellow-400 text-black hover:bg-yellow-300' : 'border border-white/15 bg-white/[.04] text-zinc-300 hover:border-white/40'}`}>
      {rotulo}
    </button>
  );
}

export default function PreviaSons() {
  const [fundoLigado, setFundoLigado] = useState(false);
  const [estado, setEstado] = useState('');
  const vivo = useRef(true);
  useEffect(() => () => { vivo.current = false; novo.ambiente(null); novo.arquibancada(null); antigo.arquibancada(null); }, []);
  const tocar = (m: Motor, item: Item) => { if (m === NOVO) novo.destravar(); else antigo.acordar(); void item.tocar(m); };
  const teste = () => {
    novo.destravar(); novo.som.capitao();
    setTimeout(() => { if (!vivo.current) return; const c = (window as unknown as { __tfcCtx?: AudioContext }).__tfcCtx; setEstado(c ? c.state : 'ok'); }, 400);
  };
  return (
    <main className="mx-auto max-w-2xl px-5 py-10 text-zinc-100">
      <SomGlobal />
      <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">Tigre FC · prévia interna</p>
      <h1 className="mt-2 text-3xl font-black">Sons 2.0: torcida e menus</h1>
      <p className="mt-3 text-sm text-zinc-400">
        Toque em <b className="text-zinc-200">No ar</b> (o que está no jogo hoje) e em <b className="text-yellow-400">Novo</b>. No iPhone, agora o som toca
        mesmo com a chave do silencioso ligada; só confira se o volume do aparelho está alto. Tudo é criado no próprio código, sem arquivo para baixar e sem som de jogo copiado.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-yellow-500/40 bg-yellow-500/[.06] p-4">
        <Botao rotulo="Teste de som" destaque onClick={teste} />
        <Botao rotulo={fundoLigado ? 'Parar murmúrio' : 'Murmúrio da escalação'} onClick={() => { novo.destravar(); const v = !fundoLigado; setFundoLigado(v); novo.ambiente(v ? .12 : null); }} />
        {estado && <span className="text-xs text-zinc-400">Áudio: {estado === 'running' || estado === 'ok' ? 'funcionando' : estado}</span>}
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
