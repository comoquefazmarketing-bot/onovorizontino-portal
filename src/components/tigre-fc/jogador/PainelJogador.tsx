'use client';
// Perfil do torcedor: card de jogador com patente, XP, missões da semana e histórico.
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import EmblemaPatente from './EmblemaPatente';
import AtivarNotificacoes from '../AtivarNotificacoes';
import { PATENTES, xpDoNivel, rotuloPatente } from '@/lib/tigre-fc/progresso';
import EditarPerfil from './EditarPerfil';
import BotaoGoogle from './BotaoGoogle';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { CONQUISTAS, DIVISOES, nomeCompeticao } from '@/lib/tigre-fc/pontuacao';
import type { RespostaEu } from './tipos';
import { useAoVoltar } from './useAoVoltar';
import XpDoDia from './XpDoDia';
import { CartaoConectado } from '../conectado/MissaoConectado';
import CardConvite from './Convite';
import PreferenciasAvisos from './PreferenciasAvisos';
import BomDiaEmail from './BomDiaEmail';

const fmtData = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', timeZone: 'America/Sao_Paulo' }) : '';

export default function PainelJogador() {
  const [eu, setEu] = useState<RespostaEu | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [editando, setEditando] = useState(false);
  const [versao, setVersao] = useState(0);
  const jaMostrouCheckin = useRef(false);

  useEffect(() => {
    fetch('/api/tigre-fc/eu', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: RespostaEu) => {
        setEu(d);
        if (!jaMostrouCheckin.current && d.logado && !d.erro) {
          jaMostrouCheckin.current = true;
          const hoje = d.historico.find((h) => h.rotulo.startsWith('Check-in') || h.rotulo.startsWith('Boas-vindas'));
          if (hoje && hoje.quando && Date.now() - new Date(hoje.quando).getTime() < 15000) mostrarXp(hoje.xp);
        }
      })
      .catch(() => { if (!eu) setFalhou(true); });
  }, [versao]); // eslint-disable-line react-hooks/exhaustive-deps
  // Voltou para a aba ou ganhou XP: recarrega sem piscar a tela (não atualiza enquanto edita o perfil)
  useAoVoltar(() => { if (!editando) setVersao((v) => v + 1); });

  if (falhou) return <Caixa><p className="text-zinc-400">Não foi possível carregar seu perfil agora.</p></Caixa>;
  if (!eu) return <Caixa><div className="h-64 animate-pulse rounded-3xl bg-white/5" /></Caixa>;

  if (!eu.logado) {
    return (
      <Caixa>
        <div className="rounded-3xl border border-white/10 bg-zinc-950 p-10 text-center">
          <img src="/img/tigre-fc-icone-192.webp" alt="" className="mx-auto h-20 w-20 rounded-full" />
          <h1 className="mt-6 text-3xl font-black uppercase italic">Seu perfil de jogador</h1>
          <p className="mx-auto mt-3 max-w-sm text-zinc-400">Entre com o Google para ganhar XP, subir de patente e aparecer no ranking.</p>
          {('loginDisponivel' in eu && eu.loginDisponivel)
            ? <BotaoGoogle className="mt-8" />
            : <p className="mt-8 text-sm text-yellow-500">O login abre em instantes. Volte daqui a pouco.</p>}
        </div>
      </Caixa>
    );
  }

  if (eu.erro) return <Caixa><p className="text-zinc-400">Olá, {eu.usuario.nome}! O servidor está lento agora, tente de novo em instantes.</p></Caixa>;

  const proxima = [...PATENTES].reverse().find((p) => p.min > eu.nivel) ?? null;
  const xpProxima = proxima ? Math.max(0, xpDoNivel(proxima.min) - eu.xp) : 0;
  const nConq = Object.keys(eu.conquistas ?? {}).length;

  return (
    <Caixa>
      {/* Card do jogador (estilo tela de perfil de game) */}
      <section className="relative overflow-hidden border border-yellow-500/30 bg-[#07080a]" style={{ clipPath: corte(26) }}>
        <img src="/tigre-fc/arena-tigre-fc.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/70 to-[#07080a]" />
        <div aria-hidden className="absolute inset-0 opacity-50" style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 4px)' }} />
        <div aria-hidden className="absolute -top-28 left-1/2 h-56 w-[130%] -translate-x-1/2 rounded-[50%] blur-3xl" style={{ background: `${eu.patente.cor}33` }} />

        <div className="relative px-5 pb-6 pt-7 text-center">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-[0.3em]">
            <span className="text-yellow-500">Perfil de jogador</span>
            <span className="text-zinc-500">Desde {fmtData(eu.usuario.desde)}</span>
          </div>

          <div className="relative mx-auto mt-6 w-fit">
            <span className="block" style={{ width: 132, height: 132, clipPath: HEX, background: `linear-gradient(140deg, #fff, ${eu.patente.cor} 45%, #000)`, padding: 4 }}>
              <span className="block h-full w-full overflow-hidden bg-zinc-900" style={{ clipPath: HEX }}>
                {eu.usuario.avatar
                  ? <img src={eu.usuario.avatar} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                  : <span className="flex h-full w-full items-center justify-center text-5xl font-black text-yellow-500">{eu.usuario.nome.slice(0, 1).toUpperCase()}</span>}
              </span>
            </span>
            <span className="absolute -bottom-5 left-1/2 -translate-x-1/2"><EmblemaPatente patente={eu.patente.nome} nivel={eu.nivel} tamanho={56} /></span>
          </div>

          <p className="mt-8 text-[11px] font-black uppercase tracking-[0.35em]" style={{ color: eu.patente.cor }}>{eu.patente.nome === 'Fundador' ? `Fundador · Nv ${eu.nivel}` : rotuloPatente(eu.nivel)}</p>
          <h1 className="mt-1 truncate text-[clamp(2rem,9vw,3.2rem)] font-black uppercase italic leading-none tracking-tight">{eu.usuario.nome}</h1>
          {eu.usuario.cidade && <p className="mt-1 text-xs font-bold uppercase tracking-widest text-zinc-500">{eu.usuario.cidade}</p>}
          <button type="button" onClick={() => setEditando(true)}
            className="mt-4 inline-flex items-center gap-2 border border-white/15 bg-black/50 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-zinc-200 hover:border-yellow-500 hover:text-yellow-500" style={{ clipPath: corte(8) }}>
            Editar apelido e foto
          </button>
          <Link href={`/tigre-fc/jogador/${eu.usuario.id}`}
            className="ml-2 mt-4 inline-flex items-center gap-2 border border-yellow-500/50 bg-yellow-500/10 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-yellow-400 hover:bg-yellow-500/20" style={{ clipPath: corte(8) }}>
            Perfil público · rivais
          </Link>

          {/* HUD */}
          <div className="mt-6 grid grid-cols-3 gap-2">
            <Stat rotulo="Nível" valor={String(eu.nivel)} destaque />
            <Stat rotulo="XP total" valor={eu.xp.toLocaleString('pt-BR')} />
            <Stat rotulo="Ranking" valor={eu.ranking.posicao ? `#${eu.ranking.posicao}` : '—'} />
          </div>

          {/* Barra de XP segmentada */}
          <div className="mt-5 text-left">
            <div className="flex items-baseline justify-between text-[10px] font-black uppercase tracking-widest">
              <span className="text-zinc-400">Nível {eu.nivel} → {eu.nivel + 1}</span>
              <span className="text-yellow-400">{eu.xpNoNivel}/{eu.xpParaProximo} XP</span>
            </div>
            <div className="mt-2 flex gap-1" aria-label={`${eu.pct}% do nível`}>
              {Array.from({ length: 20 }).map((_, k) => (
                <span key={k} className={`tfc-xp-gomo h-3 flex-1 ${k < Math.round(eu.pct / 5) ? 'bg-yellow-400 shadow-[0_0_10px_rgba(245,196,0,.6)]' : 'bg-white/10'}`} style={{ clipPath: 'polygon(30% 0,100% 0,70% 100%,0 100%)', ['--k' as string]: k }} />
              ))}
            </div>
            {proxima && (
              <p className="mt-3 flex items-center gap-2 text-xs text-zinc-400">
                <EmblemaPatente patente={proxima.nome} tamanho={22} />
                <span className="min-w-0">Próxima patente: <b className="text-white">{proxima.nome}</b> no nível {proxima.min} · faltam {xpProxima.toLocaleString('pt-BR')} XP</span>
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Menu do jogo */}
      <nav className="mt-3 grid grid-cols-3 gap-2" aria-label="Atalhos do Tigre FC">
        {[['/tigre-fc/escalar', 'Escalar', 'rodada'], ['/tigre-fc/ligas', 'Ligas', 'amigos'], ['/tigre-fc/ranking', 'Ranking', 'torcida']].map(([href, txt, sub]) => (
          <Link key={href} href={href} className="border border-white/10 bg-white/[.03] px-2 py-4 text-center transition-colors hover:border-yellow-500/60 hover:bg-yellow-500/10" style={{ clipPath: corte(12) }}>
            <span className="block text-base font-black uppercase italic">{txt}</span>
            <span className="block text-[9px] font-black uppercase tracking-widest text-zinc-500">{sub}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-3 border border-white/10 bg-[#07080a]" style={{ clipPath: corte(14) }}><AtivarNotificacoes /></div>
      <div id="bom-dia-email"><BomDiaEmail /></div>
      <CartaoConectado />
      <PreferenciasAvisos />

      {/* XP que ainda dá para pegar hoje */}
      {eu.primeirosPassos && !eu.primeirosPassos.completos && (
        <div id="primeiros-passos">
          <Bloco titulo="Primeiros passos" extra={`${eu.primeirosPassos.passos.filter((p) => p.feito).length}/${eu.primeirosPassos.passos.length}`}>
            <p className="mb-3 text-xs text-zinc-400">Complete os {eu.primeirosPassos.passos.length} passos e ganhe <b className="text-yellow-400">+{eu.primeirosPassos.bonusXp} XP</b> de bônus.</p>
            <div className="mb-3 h-1.5 bg-white/10"><div className="h-full bg-yellow-400" style={{ width: `${(eu.primeirosPassos.passos.filter((p) => p.feito).length / eu.primeirosPassos.passos.length) * 100}%` }} /></div>
            <ol className="space-y-2">
              {eu.primeirosPassos.passos.map((p, i) => (
                <li key={p.id} className={`flex items-center gap-3 border p-3 ${p.feito ? 'border-yellow-500/50 bg-yellow-500/[.08]' : 'border-white/10 bg-white/[.03]'}`} style={{ clipPath: corte(10) }}>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center text-xs font-black ${p.feito ? 'bg-yellow-500 text-black' : 'border border-white/20 text-zinc-300'}`} style={{ clipPath: HEX }}>{p.feito ? '✓' : i + 1}</span>
                  <span className={`min-w-0 flex-1 text-sm font-bold ${p.feito ? 'text-zinc-400 line-through decoration-yellow-500/60' : 'text-zinc-200'}`}>{p.titulo}</span>
                  {!p.feito && <Link href={p.link} className="shrink-0 bg-yellow-500 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-black" style={{ clipPath: corte(6) }}>{p.cta}</Link>}
                </li>
              ))}
            </ol>
          </Bloco>
        </div>
      )}
      <XpDoDia />
      <CardConvite meuId={eu.usuario.id} />

      {/* Desafios da semana */}
      <Bloco titulo="Desafios da semana" extra={`até ${fmtData(`${eu.semana.fim}T12:00:00-03:00`)}`}>
        <ul className="space-y-2">
          {eu.semana.missoes.map((m) => (
            <li key={m.id} className={`border p-3 ${m.completa ? 'border-yellow-500/50 bg-yellow-500/[.08]' : 'border-white/10 bg-white/[.03]'}`} style={{ clipPath: corte(10) }}>
              <div className="flex items-center gap-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center text-xs font-black ${m.completa ? 'bg-yellow-500 text-black' : 'border border-white/20 text-zinc-300'}`} style={{ clipPath: HEX }}>
                  {m.completa ? '✓' : `${m.feito}/${m.meta}`}
                </span>
                <span className="min-w-0 flex-1 text-sm font-bold text-zinc-200">{m.titulo}</span>
                {!m.completa && <Link href={m.link} className="shrink-0 bg-yellow-500 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-black" style={{ clipPath: corte(6) }}>{m.cta}</Link>}
              </div>
              <div className="mt-2 h-1.5 bg-white/10"><div className="h-full bg-yellow-400" style={{ width: `${Math.min(100, (m.feito / m.meta) * 100)}%` }} /></div>
            </li>
          ))}
        </ul>
        <div className={`mt-3 flex items-center gap-3 border border-dashed p-3 text-sm ${eu.semana.bauResgatado ? 'border-yellow-500/60 text-yellow-400' : 'border-white/15 text-zinc-400'}`} style={{ clipPath: corte(10) }}>
          <span className="text-2xl" aria-hidden>{eu.semana.bauResgatado ? '🏆' : '🎁'}</span>
          {eu.semana.bauResgatado ? `Baú aberto: +${eu.semana.bauXp} XP nesta semana!` : `Complete os 3 desafios e abra o baú de +${eu.semana.bauXp} XP.`}
        </div>
      </Bloco>

      {/* Troféus */}
      <Bloco titulo="Troféus" extra={`${nConq}/${CONQUISTAS.length}`}>
        <div className="mb-3 h-1.5 bg-white/10"><div className="h-full bg-yellow-400" style={{ width: `${(nConq / CONQUISTAS.length) * 100}%` }} /></div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CONQUISTAS.map((c) => {
            const quando = eu.conquistas?.[c.id];
            return (
              <li key={c.id} title={c.texto} className={`border p-3 text-center ${quando ? 'border-yellow-500/60 bg-gradient-to-b from-yellow-500/15 to-transparent' : 'border-white/10 bg-white/[.02]'}`} style={{ clipPath: corte(10) }}>
                <span className={`mx-auto flex h-12 w-12 items-center justify-center text-2xl ${quando ? 'bg-yellow-500/20' : 'bg-white/5 grayscale opacity-40'}`} style={{ clipPath: HEX }} aria-hidden>{quando ? c.icone : '🔒'}</span>
                <span className={`mt-2 block text-[11px] font-black uppercase italic leading-tight ${quando ? '' : 'text-zinc-500'}`}>{c.nome}</span>
                <span className="mt-1 block text-[10px] leading-snug text-zinc-500">{quando ? `Ganhou em ${fmtData(quando)}` : c.texto}</span>
              </li>
            );
          })}
        </ul>
        {(eu.divisoes ?? []).length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {eu.divisoes!.map((d) => {
              const dv = DIVISOES.find((x) => x.id === d.divisao);
              return (
                <span key={d.competicao} className="border px-3 py-1.5 text-[11px] font-black uppercase tracking-widest" style={{ borderColor: dv?.cor, color: dv?.cor, clipPath: corte(6) }}>
                  {dv?.nome ?? d.divisao} · {nomeCompeticao(d.competicao)} · #{d.posicao}
                </span>
              );
            })}
          </div>
        )}
      </Bloco>

      {/* Registro de XP */}
      <Bloco titulo="Registro de XP" extra={<Link href="/tigre-fc/ranking" className="text-yellow-500">Ver ranking →</Link>}>
        <ul className="divide-y divide-white/5">
          {eu.historico.map((h, i) => (
            <li key={i} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0 truncate text-zinc-300">{h.rotulo}</span>
              <span className="flex shrink-0 items-center gap-3"><span className="text-xs text-zinc-600">{fmtData(h.quando)}</span><b className="font-black italic text-yellow-400">+{h.xp}</b></span>
            </li>
          ))}
        </ul>
      </Bloco>

      {editando && <EditarPerfil eu={eu} onFechar={() => setEditando(false)} onSalvo={() => { setEditando(false); setVersao((v) => v + 1); }} />}

      <form action="/api/auth/sair" method="post" className="mt-8 text-center">
        <button className="text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-white">Sair da conta</button>
      </form>
      <p className="mt-6 text-center">
        <button type="button" className="text-[11px] text-zinc-700 underline hover:text-red-400" onClick={async () => {
          const c = window.prompt('Isso apaga sua conta, XP, escalações, ligas e palpites para sempre. Digite EXCLUIR para confirmar.');
          if (c !== 'EXCLUIR') return;
          const r = await fetch('/api/tigre-fc/conta', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirmar: c }) });
          if (r.ok) window.location.href = '/tigre-fc'; else window.alert('Não foi possível excluir agora. Tente de novo.');
        }}>Excluir minha conta e meus dados</button>
      </p>
    </Caixa>
  );
}

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;
const HEX = 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)';

function Bloco({ titulo, extra, children }: { titulo: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="relative mt-3 overflow-hidden border border-white/10 bg-[#07080a] p-4 sm:p-5" style={{ clipPath: corte(16) }}>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-black uppercase italic">{titulo}</h2>
        {extra && <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{extra}</span>}
      </div>
      {children}
    </section>
  );
}

function Caixa({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#050608] text-white"><div className="mx-auto max-w-3xl px-4 py-6">{children}</div></main>;
}

function Stat({ rotulo, valor, destaque }: { rotulo: string; valor: string; destaque?: boolean }) {
  return (
    <div className={`border px-2 py-3 text-center ${destaque ? 'border-yellow-500/60 bg-yellow-500/10' : 'border-white/10 bg-black/50'}`} style={{ clipPath: corte(10) }}>
      <p className={`truncate text-2xl font-black italic tabular-nums ${destaque ? 'text-yellow-400' : 'text-white'}`}>{valor}</p>
      <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">{rotulo}</p>
    </div>
  );
}
