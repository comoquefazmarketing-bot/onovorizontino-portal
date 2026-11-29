'use client';
// Perfil do torcedor: card de jogador com patente, XP, missões da semana e histórico.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Avatar from './Avatar';
import EditarPerfil from './EditarPerfil';
import BotaoGoogle from './BotaoGoogle';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { CONQUISTAS, DIVISOES, nomeCompeticao } from '@/lib/tigre-fc/pontuacao';
import type { RespostaEu } from './tipos';

const fmtData = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', timeZone: 'America/Sao_Paulo' }) : '';

export default function PainelJogador() {
  const [eu, setEu] = useState<RespostaEu | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [editando, setEditando] = useState(false);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    fetch('/api/tigre-fc/eu', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: RespostaEu) => {
        setEu(d);
        if (d.logado && !d.erro) {
          const hoje = d.historico.find((h) => h.rotulo.startsWith('Check-in') || h.rotulo.startsWith('Boas-vindas'));
          if (hoje && hoje.quando && Date.now() - new Date(hoje.quando).getTime() < 15000) mostrarXp(hoje.xp);
        }
      })
      .catch(() => setFalhou(true));
  }, [versao]);

  if (falhou) return <Caixa><p className="text-zinc-400">Não foi possível carregar seu perfil agora.</p></Caixa>;
  if (!eu) return <Caixa><div className="h-64 animate-pulse rounded-3xl bg-white/5" /></Caixa>;

  if (!eu.logado) {
    return (
      <Caixa>
        <div className="rounded-3xl border border-white/10 bg-zinc-950 p-10 text-center">
          <img src="/img/tigre-fc-icone.png" alt="" className="mx-auto h-20 w-20 rounded-full" />
          <h1 className="mt-6 text-3xl font-black uppercase italic">Seu perfil de jogador</h1>
          <p className="mx-auto mt-3 max-w-sm text-zinc-400">Entre com o Google para ganhar XP, subir de patente e aparecer no ranking.</p>
          {eu.loginDisponivel
            ? <BotaoGoogle className="mt-8" />
            : <p className="mt-8 text-sm text-yellow-500">O login abre em instantes. Volte daqui a pouco.</p>}
        </div>
      </Caixa>
    );
  }

  if (eu.erro) return <Caixa><p className="text-zinc-400">Olá, {eu.usuario.nome}! O servidor está lento agora, tente de novo em instantes.</p></Caixa>;

  return (
    <Caixa>
      {/* Card do jogador */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 via-black to-zinc-950 p-6 md:p-8">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl" style={{ background: `${eu.patente.cor}22` }} />
        <div className="relative flex flex-col items-center gap-6 text-center md:flex-row md:text-left">
          <Avatar src={eu.usuario.avatar} nome={eu.usuario.nome} raridade={eu.patente.raridade} tamanho={112} />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.4em]" style={{ color: eu.patente.cor }}>{eu.patente.nome}</p>
            <h1 className="mt-1 truncate text-3xl font-black uppercase italic tracking-tighter md:text-4xl">{eu.usuario.nome}</h1>
            <p className="mt-1 text-xs text-zinc-500">No Tigre FC desde {fmtData(eu.usuario.desde)}</p>
            <button type="button" onClick={() => setEditando(true)}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-zinc-200 hover:border-yellow-500 hover:text-yellow-500">
              ✏️ Editar apelido e foto
            </button>
          </div>
          <div className="flex gap-3">
            <Stat rotulo="Nível" valor={String(eu.nivel)} destaque />
            <Stat rotulo="XP" valor={eu.xp.toLocaleString('pt-BR')} />
            <Stat rotulo="Ranking" valor={eu.ranking.posicao ? `#${eu.ranking.posicao}` : '—'} />
          </div>
        </div>
        <div className="relative mt-6">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-zinc-500">
            <span>Nível {eu.nivel}</span><span>{eu.xpNoNivel}/{eu.xpParaProximo} XP</span><span>Nível {eu.nivel + 1}</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-200 shadow-[0_0_16px_rgba(245,196,0,.6)] transition-[width] duration-700" style={{ width: `${eu.pct}%` }} />
          </div>
        </div>
      </section>

      {/* Atalhos do jogo */}
      <nav className="mt-6 grid grid-cols-3 gap-3" aria-label="Atalhos do Tigre FC">
        {[['/tigre-fc/escalar', '🎯', 'Escalar rodada'], ['/tigre-fc/ligas', '🏆', 'Minhas ligas'], ['/tigre-fc/ranking', '📊', 'Ranking']].map(([href, ic, txt]) => (
          <Link key={href} href={href} className="rounded-2xl border border-white/10 bg-zinc-950 p-4 text-center transition-colors hover:border-yellow-500/50">
            <span className="block text-2xl" aria-hidden>{ic}</span>
            <span className="mt-1 block text-[10px] font-black uppercase tracking-widest text-zinc-200">{txt}</span>
          </Link>
        ))}
      </nav>

      {/* Missões */}
      <section className="mt-6 rounded-3xl border border-white/10 bg-zinc-950 p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-black uppercase italic">Missões da semana</h2>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">até {fmtData(`${eu.semana.fim}T12:00:00-03:00`)}</span>
        </div>
        <ul className="mt-4 space-y-3">
          {eu.semana.missoes.map((m) => (
            <li key={m.id} className={`flex items-center gap-4 rounded-2xl border p-4 ${m.completa ? 'border-yellow-500/40 bg-yellow-500/[.07]' : 'border-white/10 bg-white/[.03]'}`}>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black ${m.completa ? 'bg-yellow-500 text-black' : 'border border-white/20 text-zinc-400'}`}>
                {m.completa ? '✓' : `${m.feito}/${m.meta}`}
              </span>
              <span className="min-w-0 flex-1 text-sm text-zinc-200">{m.titulo}</span>
              {!m.completa && <Link href={m.link} className="shrink-0 text-[11px] font-black uppercase tracking-widest text-yellow-500">{m.cta} →</Link>}
            </li>
          ))}
        </ul>
        <div className={`mt-4 flex items-center gap-3 rounded-2xl border border-dashed p-4 text-sm ${eu.semana.bauResgatado ? 'border-yellow-500/60 text-yellow-400' : 'border-white/15 text-zinc-400'}`}>
          <span className="text-2xl" aria-hidden>{eu.semana.bauResgatado ? '🏆' : '🎁'}</span>
          {eu.semana.bauResgatado ? `Baú aberto: +${eu.semana.bauXp} XP nesta semana!` : `Complete as 3 missões e abra o baú de +${eu.semana.bauXp} XP.`}
        </div>
      </section>

      {/* Conquistas */}
      <section className="mt-6 rounded-3xl border border-white/10 bg-zinc-950 p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-black uppercase italic">Conquistas</h2>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{Object.keys(eu.conquistas ?? {}).length}/{CONQUISTAS.length}</span>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {CONQUISTAS.map((c) => {
            const quando = eu.conquistas?.[c.id];
            return (
              <li key={c.id} title={c.texto} className={`rounded-2xl border p-3 text-center ${quando ? 'border-yellow-500/50 bg-yellow-500/[.08]' : 'border-white/10 opacity-45 grayscale'}`}>
                <span className="block text-3xl" aria-hidden>{quando ? c.icone : '🔒'}</span>
                <span className="mt-1 block text-[11px] font-black uppercase leading-tight">{c.nome}</span>
                <span className="mt-1 block text-[10px] leading-snug text-zinc-500">{quando ? fmtData(quando) : c.texto}</span>
              </li>
            );
          })}
        </ul>
        {(eu.divisoes ?? []).length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {eu.divisoes!.map((d) => {
              const dv = DIVISOES.find((x) => x.id === d.divisao);
              return (
                <span key={d.competicao} className="rounded-full border px-4 py-2 text-[11px] font-black uppercase tracking-widest" style={{ borderColor: dv?.cor, color: dv?.cor }}>
                  {dv?.nome ?? d.divisao} · {nomeCompeticao(d.competicao)} · #{d.posicao}
                </span>
              );
            })}
          </div>
        )}
      </section>

      {/* Histórico */}
      <section className="mt-6 rounded-3xl border border-white/10 bg-zinc-950 p-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-black uppercase italic">Últimos XP</h2>
          <Link href="/tigre-fc/ranking" className="text-[11px] font-black uppercase tracking-widest text-yellow-500">Ver ranking →</Link>
        </div>
        <ul className="mt-4 divide-y divide-white/5">
          {eu.historico.map((h, i) => (
            <li key={i} className="flex items-center justify-between py-3 text-sm">
              <span className="text-zinc-300">{h.rotulo}</span>
              <span className="flex items-center gap-3"><span className="text-xs text-zinc-600">{fmtData(h.quando)}</span><b className="text-yellow-500">+{h.xp}</b></span>
            </li>
          ))}
        </ul>
      </section>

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

function Caixa({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-black text-white"><div className="mx-auto max-w-3xl px-4 py-10">{children}</div></main>;
}

function Stat({ rotulo, valor, destaque }: { rotulo: string; valor: string; destaque?: boolean }) {
  return (
    <div className={`min-w-[78px] rounded-2xl border px-3 py-3 text-center ${destaque ? 'border-yellow-500/50 bg-yellow-500/10' : 'border-white/10 bg-white/[.04]'}`}>
      <p className={`text-2xl font-black italic ${destaque ? 'text-yellow-400' : 'text-white'}`}>{valor}</p>
      <p className="text-[9px] font-black uppercase tracking-widest text-zinc-500">{rotulo}</p>
    </div>
  );
}
