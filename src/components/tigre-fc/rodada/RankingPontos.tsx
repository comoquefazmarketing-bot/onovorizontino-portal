'use client';
// Ranking de pontos das rodadas: geral da competição, da rodada ou da minha cidade.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Avatar from '@/components/tigre-fc/jogador/Avatar';

type Linha = { posicao: number; id: string; nome: string; avatar: string | null; cidade: string | null; pontos: number; rodadas: number; exatos: number };
type Resp = { ranking: Linha[]; eu: Linha | null; cidade?: string; semCidade?: boolean; erro?: string };

export default function RankingPontos({ escopo }: { escopo: 'geral' | 'rodada' | 'cidade' }) {
  const [d, setD] = useState<Resp | null>(null);
  useEffect(() => {
    setD(null);
    fetch(`/api/tigre-fc/ranking?escopo=${escopo}`, { cache: 'no-store' }).then((r) => r.json()).then(setD).catch(() => setD({ ranking: [], eu: null, erro: 'rede' }));
  }, [escopo]);

  if (!d) return <div className="mt-8 h-72 animate-pulse rounded-3xl bg-white/5" />;
  if (d.semCidade) {
    return (
      <Vazio titulo="Escolha sua cidade" texto="Diga de onde você torce e dispute o ranking da sua cidade.">
        <Link href="/tigre-fc/perfil" className="mt-6 inline-block rounded-xl bg-yellow-500 px-6 py-4 text-xs font-black uppercase tracking-widest text-black">Escolher no perfil</Link>
      </Vazio>
    );
  }
  if (!d.ranking.length) {
    return (
      <Vazio titulo="Ainda sem pontos" texto="O ranking de pontos começa na primeira rodada do Paulistão. Até lá, vale o XP da pré-temporada.">
        <Link href="/tigre-fc/escalar" className="mt-6 inline-block rounded-xl border border-yellow-500/50 px-6 py-4 text-xs font-black uppercase tracking-widest text-yellow-400">Ver a rodada</Link>
      </Vazio>
    );
  }
  const euFora = d.eu && !d.ranking.some((l) => l.id === d.eu!.id);
  return (
    <div className="mt-8">
      {d.cidade && <p className="mb-3 text-center text-sm text-zinc-400">Ranking de <b className="text-white">{d.cidade}</b></p>}
      <ol className="divide-y divide-white/5 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950">
        {[...d.ranking, ...(euFora ? [d.eu!] : [])].map((l) => (
          <li key={l.id} className={`flex items-center gap-4 px-4 py-3 ${l.id === d.eu?.id ? 'bg-yellow-500/10' : ''}`}>
            <span className={`w-8 text-center font-black ${l.posicao <= 3 ? 'text-yellow-400' : 'text-zinc-500'}`}>{l.posicao <= 3 ? ['🥇', '🥈', '🥉'][l.posicao - 1] : l.posicao}</span>
            <Avatar src={l.avatar} nome={l.nome} raridade={l.posicao === 1 ? 'lenda' : 'prata'} tamanho={36} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-black">{l.id === d.eu?.id ? `${l.nome} (você)` : l.nome}</span>
              <span className="text-[10px] uppercase tracking-widest text-zinc-500">{l.rodadas} rodada(s) · {l.exatos} placar(es) exato(s)</span>
            </span>
            <span className="text-lg font-black text-yellow-500">{l.pontos}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Vazio({ titulo, texto, children }: { titulo: string; texto: string; children?: React.ReactNode }) {
  return (
    <div className="mt-8 rounded-3xl border border-white/10 bg-zinc-950 p-10 text-center">
      <p className="text-2xl font-black uppercase italic">{titulo}</p>
      <p className="mx-auto mt-2 max-w-md text-zinc-400">{texto}</p>
      {children}
    </div>
  );
}
