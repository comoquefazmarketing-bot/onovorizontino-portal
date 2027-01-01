'use client';
// HUD do jogador, fixo no rodapé do hub do Tigre FC (acima da barra do app no celular): nível, XP, missões e o XP que ainda dá para pegar hoje,
// ou convite para entrar. Igual no celular e no PC.
import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Avatar from './Avatar';
import type { RespostaEu } from './tipos';
import { useAoVoltar } from './useAoVoltar';
import { lembrarMeuId } from '@/lib/origem';

/** Barra fixa + espaço no fim da página para ela não cobrir o rodapé do site. */
function Hud({ children }: { children: ReactNode }) {
  return (
    <div data-tutorial="jogador" className="tfc-carbono fixed inset-x-0 z-40 border-t border-white/15" style={{ bottom: 'var(--shell-bottom, 0px)' }}>
      <style>{'.shell-conteudo { padding-bottom: calc(var(--shell-bottom) + 64px); }'}</style>
      {children}
    </div>
  );
}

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

  if (!eu) return null;

  if (!eu.logado) {
    if (!('loginDisponivel' in eu && eu.loginDisponivel)) return null;
    return (
      <Hud>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <p className="text-sm leading-tight text-zinc-200"><b className="font-black uppercase italic text-yellow-500">Ganhe XP desde já.</b> <span className="hidden sm:inline">Entre e comece a subir de patente antes da estreia.</span></p>
          <Link href="/tigre-fc/entrar?volta=/tigre-fc" className="flex min-h-11 shrink-0 items-center rounded-xl bg-yellow-500 px-5 text-xs font-black uppercase text-black hover:bg-yellow-400">Entrar e jogar</Link>
        </div>
      </Hud>
    );
  }

  if (eu.erro) return null;
  const feitas = eu.semana.missoes.filter((m) => m.completa).length;
  return (
    <Hud>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 sm:px-6">
      <Link href="/tigre-fc/perfil" className="flex min-w-0 flex-1 items-center gap-3 py-2 transition-[filter] hover:brightness-125 sm:gap-4">
        <Avatar src={eu.usuario.avatar} nome={eu.usuario.nome} raridade={eu.patente.raridade} tamanho={40} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="max-w-full truncate text-sm font-black uppercase italic">{eu.usuario.nome}</span>
            <span className="shrink-0 text-[10px] font-black uppercase tracking-widest" style={{ color: eu.patente.cor }}>Nv {eu.nivel} · {eu.patente.nome}</span>
          </div>
          <div className="tfc-xp mt-1.5 h-2.5">
            <div className="tfc-xp-fill" style={{ width: `${eu.pct}%` }} />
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
      </Link>
      {xpHoje > 0 && (
        <Link href="/tigre-fc/perfil#xp-do-dia" aria-label={`Pegar ${xpHoje} XP de hoje`}
          className="flex min-h-10 shrink-0 items-center rounded-lg bg-yellow-500 px-3 text-xs font-black text-black hover:bg-yellow-400">+{xpHoje.toLocaleString('pt-BR')} XP</Link>
      )}
      </div>
    </Hud>
  );
}
