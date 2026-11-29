'use client';
// Ranking de pontos das rodadas (geral da competição, da rodada ou da minha cidade), no visual de game:
// mesmo pódio e linhas do Placar da Torcida, valendo pontos em vez de XP.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PodioGame, LinhaGame, type ItemRanking } from '@/components/tigre-fc/jogador/PlacarTorcida';
import { nivelDe, patenteDe } from '@/lib/tigre-fc/progresso';

type Linha = { posicao: number; id: string; nome: string; avatar: string | null; cidade: string | null; pontos: number; rodadas: number; exatos: number; xp?: number };
type Resp = { ranking: Linha[]; eu: Linha | null; cidade?: string; semCidade?: boolean; erro?: string };

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;
const paraItem = (l: Linha): ItemRanking => {
  const nv = nivelDe(l.xp ?? 0).nivel;
  return { posicao: l.posicao, id: l.id, nome: l.nome, avatar: l.avatar, xp: l.xp ?? 0, nivel: nv, patente: patenteDe(nv).nome, pontos: l.pontos };
};

export default function RankingPontos({ escopo }: { escopo: 'geral' | 'rodada' | 'cidade' }) {
  const [d, setD] = useState<Resp | null>(null);
  useEffect(() => {
    setD(null);
    fetch(`/api/tigre-fc/ranking?escopo=${escopo}`, { cache: 'no-store' }).then((r) => r.json()).then(setD).catch(() => setD({ ranking: [], eu: null, erro: 'rede' }));
  }, [escopo]);

  if (!d) return <div className="mt-8 h-72 animate-pulse bg-white/5" style={{ clipPath: corte(16) }} />;
  if (d.semCidade) {
    return (
      <Vazio titulo="Escolha sua cidade" texto="Diga de onde você torce e dispute o ranking da sua cidade.">
        <Link href="/tigre-fc/perfil" className="mt-6 inline-block bg-yellow-500 px-6 py-4 text-[11px] font-black uppercase tracking-widest text-black" style={{ clipPath: corte(10) }}>Escolher no perfil</Link>
      </Vazio>
    );
  }
  if (!d.ranking.length) {
    return (
      <Vazio titulo="Bola ainda não rolou" texto="O ranking de pontos começa na primeira rodada do Paulistão, em 10 de janeiro. Até lá, vale o XP da pré-temporada.">
        <Link href="/tigre-fc/escalar" className="mt-6 inline-block border border-yellow-500/50 px-6 py-4 text-[11px] font-black uppercase tracking-widest text-yellow-400" style={{ clipPath: corte(10) }}>Ver a rodada</Link>
      </Vazio>
    );
  }
  const itens = d.ranking.map(paraItem);
  const meuId = d.eu?.id ?? null;
  const euFora = d.eu && !d.ranking.some((l) => l.id === d.eu!.id) ? paraItem(d.eu) : null;

  return (
    <div className="mt-6">
      {d.cidade && <p className="mb-4 text-center text-[11px] font-black uppercase tracking-widest text-zinc-400">Ranking de <span className="text-yellow-400">{d.cidade}</span></p>}
      <PodioGame top={itens.slice(0, 3)} meuId={meuId} grande unidade="pts" />
      {(itens.length > 3 || euFora) && (
        <ol className="mt-2 overflow-hidden border border-white/10 bg-black/60" style={{ clipPath: corte(12) }}>
          {itens.slice(3).map((p) => <LinhaGame key={p.id} p={p} eu={p.id === meuId} unidade="pts" />)}
          {euFora && (
            <>
              <li aria-hidden className="py-0.5 text-center text-xs tracking-[0.5em] text-zinc-600">···</li>
              <LinhaGame p={euFora} eu unidade="pts" />
            </>
          )}
        </ol>
      )}
    </div>
  );
}

function Vazio({ titulo, texto, children }: { titulo: string; texto: string; children?: React.ReactNode }) {
  return (
    <div className="relative mt-8 overflow-hidden border border-white/10 bg-[#07080a] p-8 text-center" style={{ clipPath: corte(16) }}>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-50" style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 4px)' }} />
      <p className="relative text-2xl font-black uppercase italic">{titulo}</p>
      <p className="relative mx-auto mt-2 max-w-md text-sm text-zinc-400">{texto}</p>
      <div className="relative">{children}</div>
    </div>
  );
}
