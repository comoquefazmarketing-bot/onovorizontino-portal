'use client';
// Tela do duelo 1×1 (o link que vai no WhatsApp): confronto de game com os dois torcedores,
// e a ação certa para cada momento: aceitar, escalar, aguardar, ver o resultado ou pedir revanche.
import { comOrigem } from '@/lib/origem';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import EmblemaPatente from '@/components/tigre-fc/jogador/EmblemaPatente';
import BotaoGoogle from '@/components/tigre-fc/jogador/BotaoGoogle';
import Escudo from '@/components/tigre-fc/Escudo';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { som } from '@/lib/tigre-fc/som';
import type { Duelo, Lado } from '@/lib/tigre-fc/duelos';
import { CLUBE } from '@/data/clube';
import GorroNatal from '@/components/natal/GorroNatal';
import { natalAtivo } from '@/lib/natal';

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;
const HEX = 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)';
const SITE = 'https://www.onovorizontino.com.br';

export function textoConvite(d: Pick<Duelo, 'codigo' | 'partida'>, fonte: 'whatsapp' | 'compartilhar' = 'whatsapp') {
  return `⚔️ Te desafio no Tigre FC: rodada ${d.partida.rodada} contra o ${d.partida.adversario}. Quem fizer mais pontos vence. Aceita? ${comOrigem(`${SITE}/tigre-fc/duelo/${d.codigo}`, fonte, 'duelo')}`;
}

export async function compartilharConvite(d: Pick<Duelo, 'codigo' | 'partida'>) {
  const nav = navigator as Navigator & { share?: (x: unknown) => Promise<void> };
  if (nav.share) { try { await nav.share({ title: 'Duelo no Tigre FC', text: textoConvite(d, 'compartilhar') }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
  window.open(`https://wa.me/?text=${encodeURIComponent(textoConvite(d))}`, '_blank', 'noopener');
}

function Jogador({ l, vazio, venceu, perdeu, mostrarPts }: { l: Lado | null; vazio?: string; venceu?: boolean; perdeu?: boolean; mostrarPts?: boolean }) {
  const borda = venceu ? 'linear-gradient(140deg,#fff,#F5C400 45%,#7a5a08)' : 'linear-gradient(140deg,#e4e4e7,#52525b 50%,#18181b)';
  return (
    <div className={`flex min-w-0 flex-col items-center text-center transition-opacity ${perdeu ? 'opacity-55' : ''}`}>
      <div className="relative">
        {venceu && <div aria-hidden className="absolute -inset-6 rounded-full bg-yellow-500/35 blur-2xl" />}
        {venceu && <span aria-hidden className={`absolute text-3xl ${natalAtivo() ? '-top-5 left-[14%] -translate-x-1/2 -rotate-12' : '-top-7 left-1/2 -translate-x-1/2'}`}>👑</span>}
        <span className="relative block" style={{ width: 'clamp(84px,26vw,120px)', aspectRatio: '1', clipPath: HEX, background: borda, padding: 3 }}>
          <span className="flex h-full w-full items-center justify-center overflow-hidden bg-zinc-900" style={{ clipPath: HEX }}>
            {l?.avatar ? <img src={l.avatar} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              : <span className="text-4xl font-black text-yellow-500">{l ? l.nome.slice(0, 1).toUpperCase() : '?'}</span>}
          </span>
        </span>
        {l && <span className="absolute -bottom-4 left-1/2 -translate-x-1/2"><EmblemaPatente patente={l.patente} nivel={l.nivel} tamanho={36} /></span>}
        {l && <GorroNatal />}
      </div>
      <p className="mt-6 w-full truncate text-[clamp(.9rem,4.2vw,1.4rem)] font-black uppercase italic leading-none">{l ? l.nome : vazio}</p>
      <p className="mt-1 text-[9px] font-black uppercase tracking-widest text-zinc-500">{l ? `${l.patente} · Nv ${l.nivel}` : 'Aguardando'}</p>
      {l && mostrarPts ? (
        <p className={`mt-2 text-3xl font-black italic tabular-nums ${venceu ? 'text-yellow-400' : 'text-white'}`}>{l.pontos ?? 0}<span className="ml-1 text-xs text-zinc-500">pts</span></p>
      ) : l ? (
        <span className={`mt-2 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${l.escalou ? 'bg-green-500/15 text-green-300' : 'bg-white/5 text-zinc-400'}`} style={{ clipPath: corte(5) }}>
          {l.escalou ? '✓ Escalado' : 'Ainda não escalou'}
        </span>
      ) : null}
    </div>
  );
}

export default function TelaDuelo({ codigo }: { codigo: string }) {
  const router = useRouter();
  const [d, setD] = useState<{ duelo: Duelo | null; eu: string | null; logado: boolean } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const carregar = useCallback(() => {
    fetch(`/api/tigre-fc/duelos?codigo=${encodeURIComponent(codigo)}`, { cache: 'no-store' })
      .then((r) => r.json()).then(setD).catch(() => setD({ duelo: null, eu: null, logado: false }));
  }, [codigo]);
  useEffect(() => { carregar(); }, [carregar]);

  async function acao(corpo: Record<string, unknown>) {
    setOcupado(true); setMsg(null);
    try {
      const r = await fetch('/api/tigre-fc/duelos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }).then((x) => x.json());
      if (r.ok === false) setMsg(r.motivo ?? 'Não deu certo agora.');
      return r;
    } catch { setMsg('Sem conexão. Tente de novo.'); return null; } finally { setOcupado(false); }
  }

  if (!d) return <Moldura><div className="h-96 animate-pulse bg-white/5" style={{ clipPath: corte(20) }} /></Moldura>;
  const duelo = d.duelo;
  if (!duelo) {
    return (
      <Moldura>
        <div className="border border-white/10 bg-[#07080a] p-10 text-center" style={{ clipPath: corte(20) }}>
          <p className="text-2xl font-black uppercase italic">Duelo não encontrado</p>
          <p className="mt-2 text-sm text-zinc-400">O link pode ter sido cancelado. Crie o seu na tela da rodada.</p>
          <Link href="/tigre-fc/escalar" className="mt-6 inline-block bg-yellow-500 px-6 py-3.5 text-[11px] font-black uppercase tracking-widest text-black" style={{ clipPath: corte(10) }}>Ir para a rodada</Link>
        </div>
      </Moldura>
    );
  }

  const souA = d.eu === duelo.desafiante.id, souB = Boolean(d.eu && duelo.desafiado?.id === d.eu);
  const participo = souA || souB;
  const fim = duelo.status === 'encerrado';
  const empate = fim && !duelo.vencedorId;
  const casa = duelo.partida.mando === 'casa';
  const eu = souA ? duelo.desafiante : souB ? duelo.desafiado : null;
  const quando = new Date(duelo.partida.inicio).toLocaleString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

  const estado = fim ? (empate ? 'Empate' : 'Encerrado') : duelo.status === 'expirado' ? 'Expirado' : duelo.status === 'aceito' ? (duelo.partida.travada ? 'Em jogo' : 'Marcado') : 'Aguardando rival';

  return (
    <Moldura>
      <section className="relative overflow-hidden border border-yellow-500/30 bg-[#07080a]" style={{ clipPath: corte(24) }}>
        <img src="/tigre-fc/arena-tigre-fc.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/75 to-[#07080a]" />
        <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(105deg, rgba(245,196,0,.16) 0%, rgba(245,196,0,0) 46%, rgba(56,189,248,0) 54%, rgba(56,189,248,.12) 100%)' }} />
        <div aria-hidden className="absolute inset-0 opacity-50" style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 4px)' }} />

        <div className="relative px-4 pb-6 pt-6">
          <div className="flex items-center justify-between gap-2">
            <span className="border border-yellow-500/50 bg-black/60 px-2 py-1 text-[10px] font-black uppercase tracking-[0.3em] text-yellow-400" style={{ clipPath: corte(6) }}>⚔️ Duelo 1×1</span>
            <span className="bg-white/10 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-200" style={{ clipPath: corte(6) }}>{estado}</span>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-black uppercase tracking-widest text-zinc-300">
            <Escudo nome={casa ? CLUBE : duelo.partida.adversario} tamanho={26} />
            Rodada {duelo.partida.rodada} · {casa ? CLUBE : duelo.partida.adversario} × {casa ? duelo.partida.adversario : CLUBE}
            <Escudo nome={casa ? duelo.partida.adversario : CLUBE} tamanho={26} />
          </div>
          <p className="mt-1 text-center text-[10px] font-bold uppercase tracking-widest text-zinc-500">{quando}</p>

          <div className="mt-8 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <Jogador l={duelo.desafiante} mostrarPts={fim} venceu={fim && duelo.vencedorId === duelo.desafiante.id} perdeu={fim && !empate && duelo.vencedorId !== duelo.desafiante.id} />
            <div className="flex flex-col items-center">
              <span className="text-[clamp(2.4rem,12vw,4.2rem)] font-black italic leading-none text-yellow-400 [text-shadow:0_0_26px_rgba(245,196,0,.7)]">VS</span>
            </div>
            <Jogador l={duelo.desafiado} vazio="Você?" mostrarPts={fim} venceu={fim && duelo.vencedorId === duelo.desafiado?.id} perdeu={fim && !empate && duelo.vencedorId !== duelo.desafiado?.id} />
          </div>

          {fim && (
            <p className="mt-6 text-center text-lg font-black uppercase italic">
              {empate ? 'Empate técnico 🤝' : participo ? (duelo.vencedorId === d.eu ? 'Vitória! +40 XP 🏆' : 'Derrota. Pede a revanche!') : `${duelo.vencedorId === duelo.desafiante.id ? duelo.desafiante.nome : duelo.desafiado?.nome} venceu`}
            </p>
          )}
        </div>
      </section>

      {/* Ações */}
      <div className="mt-3 grid gap-2">
        {duelo.status === 'aberto' && !souA && !duelo.partida.travada && (
          d.logado ? (
            <button type="button" disabled={ocupado} onClick={async () => { const r = await acao({ acao: 'aceitar', codigo }); if (r?.ok) { som.encaixe(1.2); if (r.xp) mostrarXp(r.xp); carregar(); } }}
              className="w-full bg-yellow-500 py-4 text-sm font-black uppercase italic tracking-widest text-black shadow-[0_0_30px_rgba(245,196,0,.35)] disabled:opacity-60" style={{ clipPath: corte(12) }}>
              {ocupado ? 'Aceitando…' : '⚔️ Aceitar o duelo'}
            </button>
          ) : (
            <div className="border border-white/10 bg-[#07080a] p-4 text-center" style={{ clipPath: corte(12) }}>
              <p className="text-sm text-zinc-300">Entre com o Google para aceitar. É grátis e leva 5 segundos.</p>
              <BotaoGoogle volta={`/tigre-fc/duelo/${codigo}`} texto="Entrar e aceitar" className="mt-3 w-full" />
            </div>
          )
        )}

        {duelo.status === 'aberto' && souA && (
          <>
            <p className="text-center text-sm text-zinc-400">Mande o link para quem você quer desafiar. O primeiro que aceitar entra no duelo.</p>
            <button type="button" onClick={() => compartilharConvite(duelo)} className="w-full bg-[#25D366] py-4 text-[11px] font-black uppercase tracking-widest text-black" style={{ clipPath: corte(12) }}>Enviar desafio no WhatsApp</button>
            <button type="button" disabled={ocupado} onClick={async () => { const r = await acao({ acao: 'cancelar', codigo }); if (r?.ok) router.push('/tigre-fc/escalar'); }}
              className="text-[11px] font-black uppercase tracking-widest text-zinc-500 hover:text-red-300">Cancelar duelo</button>
          </>
        )}

        {duelo.status === 'aceito' && participo && !duelo.partida.travada && (
          <Link href={`/tigre-fc/escalar?partida=${encodeURIComponent(duelo.partida.id)}`}
            className={`w-full py-4 text-center text-sm font-black uppercase italic tracking-widest ${eu?.escalou ? 'border border-yellow-500/50 text-yellow-400' : 'bg-yellow-500 text-black'}`} style={{ clipPath: corte(12) }}>
            {eu?.escalou ? 'Ajustar minha escalação' : 'Escalar meu time agora'}
          </Link>
        )}
        {duelo.status === 'aceito' && duelo.partida.travada && <p className="text-center text-sm text-zinc-400">Bola rolando. O resultado sai junto com os pontos da rodada.</p>}

        {fim && participo && (
          <button type="button" disabled={ocupado} onClick={async () => { const r = await acao({ acao: 'revanche', dueloId: duelo.id }); if (r?.ok) router.push(`/tigre-fc/duelo/${r.codigo}`); }}
            className="w-full bg-yellow-500 py-4 text-sm font-black uppercase italic tracking-widest text-black disabled:opacity-60" style={{ clipPath: corte(12) }}>
            {ocupado ? 'Criando…' : duelo.vencedorId === d.eu ? 'Dar revanche na próxima rodada' : 'Pedir revanche'}
          </button>
        )}

        {duelo.status === 'expirado' && <p className="text-center text-sm text-zinc-400">Ninguém aceitou antes do apito. Crie um duelo novo para a próxima rodada.</p>}

        {!participo && duelo.status !== 'aberto' && (
          <Link href="/tigre-fc/escalar" className="w-full border border-yellow-500/50 py-4 text-center text-[11px] font-black uppercase tracking-widest text-yellow-400" style={{ clipPath: corte(12) }}>
            Criar o meu duelo
          </Link>
        )}
        {msg && <p role="status" className="text-center text-sm text-red-300">{msg}</p>}
      </div>

      <p className="mt-6 text-center text-xs text-zinc-500">
        Quem fizer mais pontos na rodada vence. Vitória vale +40 XP e o troféu Duelista. <Link href="/tigre-fc/sobre" className="text-yellow-500">Como funciona</Link>
      </p>
    </Moldura>
  );
}

function Moldura({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#050608] text-white"><div className="mx-auto max-w-xl px-4 py-6">{children}</div></main>;
}
