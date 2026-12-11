'use client';
// Faixa do jogador no topo do hub do Tigre FC: nível, XP e missões, ou convite para entrar.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Avatar from './Avatar';
import BotaoGoogle from './BotaoGoogle';
import type { RespostaEu } from './tipos';
import { useAoVoltar } from './useAoVoltar';

export default function BarraJogador() {
  const [eu, setEu] = useState<RespostaEu | null>(null);
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    fetch('/api/tigre-fc/eu', { cache: 'no-store' }).then((r) => r.json()).then(setEu).catch(() => setEu((v) => v));
  }, [versao]);
  useAoVoltar(() => setVersao((v) => v + 1));

  if (!eu) return <div className="h-[76px] border-b border-white/10 bg-zinc-950" aria-hidden />;

  if (!eu.logado) {
    if (!eu.loginDisponivel) return null;
    return (
      <div className="border-b border-yellow-500/30 bg-gradient-to-r from-yellow-500/15 via-black to-black">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <p className="text-sm text-zinc-200"><b className="font-black uppercase italic text-yellow-500">Ganhe XP desde já.</b> Entre e comece a subir de patente antes da estreia.</p>
          <BotaoGoogle volta="/tigre-fc" texto="Entrar e jogar" className="!py-3" />
        </div>
      </div>
    );
  }

  if (eu.erro) return null;
  const feitas = eu.semana.missoes.filter((m) => m.completa).length;
  return (
    <Link href="/tigre-fc/perfil" className="block border-b border-white/10 bg-zinc-950 transition-colors hover:bg-zinc-900">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 py-3">
        <Avatar src={eu.usuario.avatar} nome={eu.usuario.nome} raridade={eu.patente.raridade} tamanho={48} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="truncate text-sm font-black uppercase italic">{eu.usuario.nome}</span>
            <span className="shrink-0 text-[10px] font-black uppercase tracking-widest" style={{ color: eu.patente.cor }}>Nv {eu.nivel} · {eu.patente.nome}</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-yellow-600 to-yellow-300" style={{ width: `${eu.pct}%` }} />
          </div>
        </div>
        <div className="hidden text-right sm:block">
          <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Missões</p>
          <p className="text-sm font-black text-yellow-500">{feitas}/{eu.semana.missoes.length}</p>
        </div>
        {eu.ranking.posicao && (
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Ranking</p>
            <p className="text-sm font-black text-white">#{eu.ranking.posicao}</p>
          </div>
        )}
      </div>
    </Link>
  );
}
