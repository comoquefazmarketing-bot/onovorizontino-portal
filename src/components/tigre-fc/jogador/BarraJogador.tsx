'use client';
// Faixa do jogador no topo do hub do Tigre FC: nível, XP, missões e o XP que ainda dá para pegar hoje,
// ou convite para entrar. Igual no celular e no PC.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Avatar from './Avatar';
import BotaoGoogle from './BotaoGoogle';
import type { RespostaEu } from './tipos';
import { useAoVoltar } from './useAoVoltar';
import { lembrarMeuId } from '@/lib/origem';

export default function BarraJogador() {
  const [eu, setEu] = useState<RespostaEu | null>(null);
  const [xpHoje, setXpHoje] = useState(0);
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    fetch('/api/tigre-fc/eu', { cache: 'no-store' }).then((r) => r.json())
      .then((d: RespostaEu) => { setEu(d); if ('usuario' in d && d.usuario?.id) lembrarMeuId(d.usuario.id); }).catch(() => setEu((v) => v));
    fetch('/api/tigre-fc/xp-hoje', { cache: 'no-store' }).then((r) => r.json())
      .then((d: { logado?: boolean; falta?: number }) => setXpHoje(d.logado ? d.falta ?? 0 : 0)).catch(() => undefined);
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
    <div className="border-b border-white/10 bg-zinc-950">
    <Link href="/tigre-fc/perfil" className="block transition-colors hover:bg-zinc-900">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-4 sm:px-6">
        <Avatar src={eu.usuario.avatar} nome={eu.usuario.nome} raridade={eu.patente.raridade} tamanho={48} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="max-w-full truncate text-sm font-black uppercase italic">{eu.usuario.nome}</span>
            <span className="shrink-0 text-[10px] font-black uppercase tracking-widest" style={{ color: eu.patente.cor }}>Nv {eu.nivel} · {eu.patente.nome}</span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-yellow-600 to-yellow-300" style={{ width: `${eu.pct}%` }} />
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Missões</p>
          <p className="text-sm font-black text-yellow-500">{feitas}/{eu.semana.missoes.length}</p>
        </div>
        {eu.ranking.posicao && (
          <div className="shrink-0 text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Ranking</p>
            <p className="text-sm font-black text-white">#{eu.ranking.posicao}</p>
          </div>
        )}
      </div>
    </Link>
    {/* XP a resgatar hoje: sempre à vista enquanto sobrar (o aviso flutuante só sobe uma vez por dia) */}
    {xpHoje > 0 && (
      <Link href="/tigre-fc/perfil#xp-do-dia" className="block border-t border-yellow-500/30 bg-yellow-500/[.08] transition-colors hover:bg-yellow-500/15">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <span className="text-xl" aria-hidden>🎁</span>
          <p className="min-w-0 flex-1 text-sm text-zinc-200">Tem <b className="font-black text-yellow-400">+{xpHoje.toLocaleString('pt-BR')} XP</b> para pegar hoje</p>
          <span className="shrink-0 bg-yellow-500 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-black">Pegar</span>
        </div>
      </Link>
    )}
    </div>
  );
}
