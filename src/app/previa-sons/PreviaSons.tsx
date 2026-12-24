'use client';
import { som as novo, arquibancada as torcidaNova, acordar as acordarNovo } from '@/lib/tigre-fc/som';
import { som as antigo, arquibancada as torcidaAntiga, acordar as acordarAntigo } from '@/lib/tigre-fc/som-antigo';

type Motor = { som: Record<string, (...a: number[]) => void>; arquibancada: (n: number | null) => void; acordar: () => unknown };
const MOTORES: Record<'antigo' | 'novo', Motor> = {
  antigo: { som: antigo, arquibancada: torcidaAntiga, acordar: acordarAntigo },
  novo: { som: novo, arquibancada: torcidaNova, acordar: acordarNovo },
};

type Item = { nome: string; onde: string; tocar: (m: Motor) => void; soNovo?: boolean };
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

const ITENS: Item[] = [
  { nome: 'Toque', onde: 'Tocar num jogador no campo', tocar: (m) => m.som.toque() },
  { nome: 'Pop', onde: 'Novo: para escolhas rápidas (ainda não está nas telas)', tocar: (m) => m.som.pop(), soNovo: true },
  { nome: 'Moeda', onde: 'Ao ligar o som e ao ganhar moedas', tocar: (m) => m.som.moeda() },
  { nome: 'Contagem de pontos', onde: 'Pontos revelados um a um na rodada', tocar: async (m) => { for (let i = 0; i < 8; i++) { m.som.conta(i); await espera(110); } } },
  { nome: 'Certo', onde: 'Acertou no Quem é o Tigre', tocar: (m) => m.som.certo() },
  { nome: 'Errado', onde: 'Errou no Quem é o Tigre / limite da escalação', tocar: (m) => m.som.errado() },
  { nome: 'Confirmar', onde: 'Confirmar a escalação e o palpite', tocar: (m) => m.som.confirmar() },
  { nome: 'Herói', onde: 'Escolher o herói da rodada', tocar: (m) => m.som.heroi() },
  { nome: 'Capitão', onde: 'Escolher o capitão e subir de nível', tocar: (m) => m.som.capitao() },
  { nome: 'Carta caindo', onde: 'Carta do jogador caindo no gramado', tocar: (m) => { m.som.queda(); setTimeout(() => m.som.impacto(.9), 380); } },
  { nome: 'Refletor', onde: 'Luzes do estádio acendendo na entrada em campo', tocar: (m) => m.som.refletor() },
  { nome: 'Apito', onde: 'Apito do árbitro na entrada em campo', tocar: (m) => m.som.apito(1) },
  { nome: 'Tambor', onde: 'Tambor da torcida entre um jogador e outro', tocar: async (m) => { for (let i = 0; i < 4; i++) { m.som.tambor(.5 + i * .05); await espera(420); } } },
  { nome: 'Festa', onde: 'Time em campo, subida de patente, acerto no Vem ou não vem', tocar: (m) => m.som.festa() },
  { nome: 'Torcida', onde: 'Ruído da arquibancada (3 segundos)', tocar: async (m) => { m.arquibancada(.6); await espera(3000); m.arquibancada(null); } },
];

function Botao({ rotulo, destaque, onClick, desligado }: { rotulo: string; destaque?: boolean; onClick: () => void; desligado?: boolean }) {
  return (
    <button type="button" disabled={desligado} onClick={onClick}
      className={`h-11 min-w-24 rounded-xl px-4 text-sm font-bold transition-colors disabled:opacity-30 ${destaque ? 'bg-yellow-400 text-black hover:bg-yellow-300' : 'border border-white/15 bg-white/[.04] text-zinc-300 hover:border-white/40'}`}>
      {rotulo}
    </button>
  );
}

export default function PreviaSons() {
  const tocar = (qual: 'antigo' | 'novo', item: Item) => { const m = MOTORES[qual]; m.acordar(); item.tocar(m); };
  return (
    <main className="mx-auto max-w-2xl px-5 py-10 text-zinc-100">
      <p className="text-xs font-bold uppercase tracking-widest text-yellow-400">Tigre FC · prévia interna</p>
      <h1 className="mt-2 text-3xl font-black">Sons novos x sons de hoje</h1>
      <p className="mt-3 text-sm text-zinc-400">
        Toque em <b className="text-zinc-200">Hoje</b> e depois em <b className="text-yellow-400">Novo</b> para comparar. Com fone ou no celular fica mais fiel.
        Os sons novos são criados no próprio código (marimba, sino de vidro, sopro de ar e grave), inspirados no clima dos menus dos jogos de futebol atuais. Nenhum som de jogo foi copiado.
      </p>
      <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {ITENS.map((item) => (
          <li key={item.nome} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="min-w-0 flex-1">
              <p className="font-bold">{item.nome}</p>
              <p className="text-xs text-zinc-500">{item.onde}</p>
            </div>
            <div className="flex gap-2">
              <Botao rotulo="Hoje" desligado={item.soNovo} onClick={() => tocar('antigo', item)} />
              <Botao rotulo="Novo" destaque onClick={() => tocar('novo', item)} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-zinc-600">Página fora do Google e fora do menu. Sai do ar quando os sons novos forem aprovados.</p>
    </main>
  );
}
