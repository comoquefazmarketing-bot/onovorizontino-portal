'use client';
// Placar da Torcida com cara de game de console: pódio em painéis inclinados, emblemas de patente,
// linhas de classificação e o "você" sempre destacado. Usado na home do portal, no início do Tigre FC
// e (em tamanho completo) na página de ranking.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import EmblemaPatente from './EmblemaPatente';
import { rotuloPatente, PATENTES } from '@/lib/tigre-fc/progresso';
import { useAoVoltar } from './useAoVoltar';
import { useEntrada, NumeroRolando } from './RankingAnimado';

export type ItemRanking = { posicao: number; id: string; nome: string; avatar: string | null; xp: number; nivel: number; patente: string; pontos?: number };
/** O que o placar mostra: XP (pré-temporada) ou pontos das rodadas. */
export type Unidade = 'XP' | 'pts';
const valorDe = (p: ItemRanking, u: Unidade) => (u === 'pts' ? p.pontos ?? 0 : p.xp);
type Eu = (Partial<ItemRanking> & { posicao: number | null; total: number }) | null;

/** Patentes cyber por faixa de nível: Base, Titular, Craque, Ídolo e Topo (Lenda/Imortal, dourado + roxo pulsante). */
export const TIER_CYBER = [
  { min: 40, nome: 'Topo', cor: '#FFD600', cor2: '#B829FF' },
  { min: 30, nome: 'Ídolo', cor: '#B829FF' },
  { min: 20, nome: 'Craque', cor: '#00FF66' },
  { min: 10, nome: 'Titular', cor: '#00F0FF' },
  { min: 0, nome: 'Base', cor: '#94A3B8' },
] as const;
export const tierCyber = (nivel: number) => TIER_CYBER.find((t) => (nivel ?? 0) >= t.min) ?? TIER_CYBER[TIER_CYBER.length - 1];

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;
const fmt = (n: number) => n.toLocaleString('pt-BR');

export function useRankingXp() {
  const [lista, setLista] = useState<ItemRanking[] | null>(null);
  const [eu, setEu] = useState<Eu>(null);
  const [logado, setLogado] = useState<boolean | null>(null);
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    // Na volta à aba, pede o ranking sem o cache da borda (o primeiro carregamento usa o cache de 60 s)
    const url = versao ? `/api/tigre-fc/ranking-xp?t=${Date.now()}` : '/api/tigre-fc/ranking-xp';
    fetch(url, versao ? { cache: 'no-store' } : undefined).then((r) => r.json()).then((d) => setLista(d.ranking ?? [])).catch(() => setLista((v) => v ?? []));
    fetch('/api/tigre-fc/ranking-xp?eu=1', { cache: 'no-store' }).then((r) => r.json())
      .then((d) => { setLogado(Boolean(d.logado)); setEu(d.eu ?? null); }).catch(() => setLogado((v) => v ?? false));
  }, [versao]);
  useAoVoltar(() => setVersao((v) => v + 1));
  // Busca de novo, ao vivo (sem o cache da borda): usado quando o card de compartilhar vê um ranking mais novo
  const atualizar = useCallback(() => setVersao((v) => v + 1), []);
  return { lista, eu, logado, atualizar };
}

function Foto({ src, nome, tamanho, borda }: { src: string | null; nome: string; tamanho: number; borda: string }) {
  return (
    <span className="relative inline-block shrink-0" style={{ width: tamanho, height: tamanho, clipPath: 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)', background: borda, padding: 3 }}>
      <span className="block h-full w-full overflow-hidden bg-zinc-900" style={{ clipPath: 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)' }}>
        {src
          ? <img src={src} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
          : <span className="flex h-full w-full items-center justify-center font-black text-yellow-500" style={{ fontSize: tamanho / 2.4 }}>{nome.slice(0, 1).toUpperCase()}</span>}
      </span>
    </span>
  );
}

const MEDALHA = ['#F5C400', '#d4d4d8', '#cd7f32'];

// Entrada do pódio: 3º, depois 2º, e o campeão por último (ms desde que o placar aparece)
const SOBE_EM: Record<number, number> = { 3: 0, 2: 160, 1: 320 };

// Altura de cada degrau do pódio (px), pelo lugar
const DEGRAU = { grande: { 1: 132, 2: 100, 3: 80 }, normal: { 1: 104, 2: 80, 3: 64 } } as const;

/**
 * Pódio: 2º · 1º · 3º. Cada torcedor (foto, patente e nome) fica em cima do seu degrau; o degrau traz
 * a posição e os pontos. Ao aparecer, os degraus sobem do chão levando a pessoa junto, e os pontos giram.
 */
export function PodioGame({ top, meuId, grande = false, unidade = 'XP' }: { top: ItemRanking[]; meuId?: string | null; grande?: boolean; unidade?: Unidade }) {
  const ordem = [top[1], top[0], top[2]];
  const { ref, ativo, reduzido } = useEntrada<HTMLOListElement>();
  return (
    <ol ref={ref} className="grid grid-cols-3 items-end gap-2 overflow-hidden sm:gap-3">
      {ordem.map((p, i) => {
        if (!p) return <li key={i} />;
        const sobe = SOBE_EM[p.posicao] ?? 0;
        const campeao = p.posicao === 1;
        const cor = MEDALHA[p.posicao - 1];
        const altura = DEGRAU[grande ? 'grande' : 'normal'][p.posicao as 1 | 2 | 3] ?? 64;
        return (
          <li key={p.id} className="relative flex flex-col items-center text-center"
            style={reduzido ? undefined : { transform: ativo ? 'none' : `translateY(${altura + 4}px)`, transition: `transform 640ms cubic-bezier(.22,1.12,.36,1) ${sobe}ms` }}>
            <Link href={`/tigre-fc/jogador/${p.id}`} aria-label={`Ver o perfil de ${p.nome}`} className="absolute inset-0 z-10" />
            {/* o torcedor, em cima do degrau */}
            <span className="relative" style={campeao ? { filter: 'drop-shadow(0 0 14px rgba(245,196,0,.45))' } : undefined}>
              <Foto src={p.avatar} nome={p.nome} tamanho={campeao ? (grande ? 88 : 64) : (grande ? 68 : 50)} borda={`linear-gradient(140deg, #fff, ${cor} 45%, #000)`} />
            </span>
            <span className="-mt-3 relative"><EmblemaPatente patente={p.patente} nivel={p.nivel} tamanho={campeao ? 34 : 28} /></span>
            <span className={`mt-1 w-full truncate px-1 font-black uppercase italic ${campeao ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'} ${p.id === meuId ? 'text-yellow-400' : ''}`}>{p.nome}</span>
            <span className="tfc-tier-txt mb-2 text-[9px] font-black uppercase tracking-widest" data-tier={tierCyber(p.nivel).nome} style={{ ['--tier' as string]: tierCyber(p.nivel).cor, ['--tier2' as string]: '#B829FF' }}>{tierCyber(p.nivel).nome} · Nv {p.nivel}</span>
            {/* o degrau: posição e pontos */}
            <span className="flex w-full flex-col items-center justify-start pt-2"
              style={{ height: altura, clipPath: 'polygon(10px 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%,0 10px)', borderTop: `3px solid ${cor}`,
                background: campeao ? 'linear-gradient(180deg, rgba(245,196,0,.34), rgba(245,196,0,.06) 85%)' : 'linear-gradient(180deg, rgba(255,255,255,.12), rgba(255,255,255,.03) 85%)' }}>
              <span className={`${grande ? 'text-[2.6rem]' : 'text-[2rem]'} font-black italic leading-none`} style={{ color: cor, textShadow: campeao ? '0 0 18px rgba(245,196,0,.7)' : undefined }}>{p.posicao}</span>
              <span className="mt-1 text-sm font-black italic tabular-nums" style={{ color: cor }}><NumeroRolando valor={valorDe(p, unidade)} ativo={ativo} reduzido={reduzido} atraso={sobe + 260} duracao={1150} /> <span className="text-[10px] text-zinc-400">{unidade}</span></span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Linha de classificação: posição grande, emblema, nome/patente, barra de nível e XP. */
export function LinhaGame({ p, eu = false, extra, unidade = 'XP' }: { p: ItemRanking; eu?: boolean; extra?: React.ReactNode; unidade?: Unidade }) {
  const { ref, ativo, reduzido } = useEntrada<HTMLLIElement>();
  const t = tierCyber(p.nivel);
  return (
    <li ref={ref} id={eu ? 'tfc-eu' : undefined} data-tier={t.nome} className={`tfc-linha relative flex items-center gap-3 px-3 py-2.5 ${eu ? 'tfc-linha-eu' : 'odd:bg-white/[.025]'}`}
      style={{ ['--tier' as string]: t.cor, ['--tier2' as string]: 'cor2' in t ? t.cor2 : t.cor, boxShadow: `inset 3px 0 0 ${t.cor}`, contentVisibility: 'auto', containIntrinsicSize: '0 58px' }}>
      <Link href={`/tigre-fc/jogador/${p.id}`} aria-label={`Ver o perfil de ${p.nome}`} className="absolute inset-0 z-10 hover:bg-white/[.04]" />
      <span className={`w-9 shrink-0 text-center text-xl font-black italic tabular-nums ${eu ? 'text-yellow-400' : 'text-zinc-500'}`}>{p.posicao}</span>
      <EmblemaPatente patente={p.patente} nivel={p.nivel} tamanho={32} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-sm font-black uppercase italic">{p.nome}</span>
          {eu && <span className="shrink-0 rounded-sm bg-yellow-500 px-1.5 py-px text-[9px] font-black tracking-widest text-black">VOCÊ</span>}
        </span>
        <span className="flex min-w-0 items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
          <span className="tfc-tier shrink-0 rounded-sm px-1.5 py-px text-[9px] font-black tracking-widest">{t.nome}</span>
          <span className="truncate">{p.patente === 'Fundador' ? 'Fundador' : rotuloPatente(p.nivel)} · Nv {p.nivel}</span>
        </span>
      </span>
      <span className="shrink-0 text-right font-black italic tabular-nums text-yellow-400"><NumeroRolando valor={valorDe(p, unidade)} ativo={ativo} reduzido={reduzido} atraso={p.posicao <= 10 ? 450 + Math.max(0, p.posicao - 4) * 50 : 0} duracao={950} /><span className="ml-1 text-[10px] text-zinc-500">{unidade}</span></span>
      {extra && <span className="relative z-20">{extra}</span>}
    </li>
  );
}

/** Cabeçalho HUD do placar (título inclinado + selo "em disputa"). */
export function CabecalhoGame({ titulo, sub, extra }: { titulo: string; sub: string; extra?: string }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 truncate text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">{sub}</p>
        <span className="flex shrink-0 items-center gap-2 rounded-sm border border-yellow-500/40 bg-yellow-500/10 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-yellow-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-500" /> Em disputa
        </span>
      </div>
      <h2 className="mt-2 text-[clamp(1.7rem,8vw,2.8rem)] font-black uppercase italic leading-[.9] tracking-tight">{titulo}</h2>
      {extra && <p className="mt-1 text-[10px] font-black uppercase tracking-widest text-zinc-500">{extra}</p>}
    </div>
  );
}

/** Placar compacto (top 5 + você) para a home do portal e o início do Tigre FC. */
export default function PlacarTorcida({ variante = 'home' }: { variante?: 'home' | 'hub' }) {
  const { lista, eu, logado } = useRankingXp();
  const top = (lista ?? []).slice(0, 5);
  const meuId = eu?.id ?? null;
  const euNoTop = meuId ? top.some((p) => p.id === meuId) : false;

  return (
    <section className={variante === 'home' ? 'bg-black px-4 py-12 text-white md:py-16' : 'px-4 py-10 text-white'} aria-label="Ranking da Torcida">
      <div className="relative mx-auto max-w-3xl overflow-hidden border border-yellow-500/30 bg-[#07080a] p-4 sm:p-6" style={{ clipPath: corte(22) }}>
        {/* textura HUD */}
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-50" style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.035) 0 1px, transparent 1px 4px)' }} />
        <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 h-48 w-[120%] -translate-x-1/2 rounded-[50%] bg-yellow-500/15 blur-3xl" />

        <div className="relative">
          <CabecalhoGame titulo="Ranking da Torcida" sub="Tigre FC · Pré-temporada 2027" extra={eu?.total ? `${fmt(eu.total)} torcedores na disputa` : undefined} />

          {variante === 'home' && (
            <p className="mt-3 max-w-xl text-sm leading-snug text-zinc-400">
              O reduto da torcida: tudo o que você faz no portal dá XP (escalar, palpitar, cravar boatos, missões da semana). O XP sobe seu nível e sua patente, de {PATENTES[PATENTES.length - 1].nome} a {PATENTES[0].nome}.{' '}
              <Link href="/tigre-fc/sobre" className="whitespace-nowrap font-black text-white underline decoration-yellow-500 underline-offset-2 hover:text-yellow-400">Ver patentes e como ganhar XP →</Link>
            </p>
          )}

          {lista === null && <div className="mt-6 h-56 animate-pulse bg-white/5" style={{ clipPath: corte(14) }} />}

          {lista?.length === 0 && (
            <div className="mt-6 p-6 text-center" style={{ clipPath: corte(14), background: 'rgba(255,255,255,.04)' }}>
              <p className="text-xl font-black uppercase italic">O topo está livre</p>
              <p className="mt-1 text-sm text-zinc-400">Entre agora e seja o primeiro nome do ranking.</p>
            </div>
          )}

          {top.length > 0 && <div className="mt-6"><PodioGame top={top.slice(0, 3)} meuId={meuId} /></div>}
          {(top.length > 3 || (eu?.posicao && !euNoTop)) && (
            <ol className="mt-2 overflow-hidden border border-white/10" style={{ clipPath: corte(10) }}>
              {top.slice(3).map((p) => <LinhaGame key={p.id} p={p} eu={p.id === meuId} />)}
              {eu?.posicao && !euNoTop && eu.id && (
                <>
                  <li aria-hidden className="py-0.5 text-center text-xs tracking-[0.5em] text-zinc-600">···</li>
                  <LinhaGame eu p={{ posicao: eu.posicao, id: eu.id, nome: eu.nome ?? 'Você', avatar: eu.avatar ?? null, xp: eu.xp ?? 0, nivel: eu.nivel ?? 1, patente: eu.patente ?? 'Filhote' }} />
                </>
              )}
            </ol>
          )}

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <Link href="/tigre-fc/ranking"
              className="block bg-yellow-500 py-3.5 text-center text-[11px] font-black uppercase tracking-widest text-black transition-colors hover:bg-white" style={{ clipPath: corte(10) }}>
              Ver ranking completo
            </Link>
            <Link href={logado ? '/tigre-fc/quem-e' : '/tigre-fc/perfil'}
              className="block border border-yellow-500/50 py-3.5 text-center text-[11px] font-black uppercase tracking-widest text-yellow-400 transition-colors hover:bg-yellow-500/10" style={{ clipPath: corte(10) }}>
              {logado ? 'Ganhar XP agora' : 'Entrar no ranking'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
