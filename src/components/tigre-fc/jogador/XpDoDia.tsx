'use client';
// "XP do dia": card do perfil com o XP que ainda dá para pegar hoje, ação por ação, com atalho para cada uma.
// Também exporta o aviso diário (AvisoXpDoDia), que aparece uma vez por dia quando sobra XP para pegar.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAoVoltar } from './useAoVoltar';
import { FolhaConectado, type Estado as EstadoConectado } from '../conectado/MissaoConectado';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';

type Item = { acao: string; titulo: string; link: string; cta: string; xpCada: number; bonusXp: number; limite: number; feitos: number; max: number; pego: number; falta: number };
type Unica = { acao: string; titulo: string; texto: string; icone: string; xp: number; feito: boolean };
type Marco = { dias: number; xp: number; falta: number } | null;
type Resp = { logado: boolean; itens?: Item[]; falta?: number; pego?: number; sequencia?: number; erro?: string; unicas?: Unica[]; proximoMarco?: Marco; folgaUsada?: boolean };

/** Linha fina da sequência: quanto falta para o próximo bônus. Aceita dados prontos (prévia). */
export function LinhaSequencia({ dias, marco, folgaUsada }: { dias: number; marco: Marco; folgaUsada?: boolean }) {
  if (dias < 1) return null;
  const pct = marco ? Math.round((dias / marco.dias) * 100) : 100;
  return (
    <div className="mt-2" title="Uma falta por semana não quebra a sequência">
      <div className="h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-orange-400 transition-all" style={{ width: `${pct}%` }} /></div>
      <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-zinc-500">
        {marco ? <>🔥 Faltam {marco.falta} {marco.falta === 1 ? 'dia' : 'dias'} para <span className="text-orange-400">+{marco.xp} XP</span></> : <>🔥 Todos os bônus de sequência pegos</>}
        {' · '}{folgaUsada ? 'folga da semana usada' : '1 folga livre na semana'}
      </p>
    </div>
  );
}

function useXpDoDia() {
  const [d, setD] = useState<Resp | null>(null);
  const [versao, setVersao] = useState(0);
  useEffect(() => {
    fetch('/api/tigre-fc/xp-hoje', { cache: 'no-store' }).then((r) => r.json()).then(setD).catch(() => setD((v) => v));
  }, [versao]);
  useAoVoltar(() => setVersao((v) => v + 1));
  return d;
}

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;

export default function XpDoDia() {
  const d = useXpDoDia();
  const [folha, setFolha] = useState(false);
  const [conectado, setConectado] = useState<EstadoConectado | null>(null);
  const [feitas, setFeitas] = useState<string[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const abrirCelular = async () => {
    const e = await fetch('/api/tigre-fc/contato', { cache: 'no-store' }).then((r) => r.json()).catch(() => null) as EstadoConectado | null;
    setConectado(e); setFolha(true);
  };
  const receberEmail = async () => {
    setOcupado(true);
    const r = await fetch('/api/newsletter/minha', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ativo: true }) })
      .then((x) => x.json()).catch(() => null) as { ok?: boolean; ganho?: number } | null;
    setOcupado(false);
    if (r?.ok) { setFeitas((f) => [...f, 'bomdia_email']); if (r.ganho) mostrarXp(r.ganho); }
  };
  const unicas = (d?.unicas ?? []).filter((u) => !u.feito && !feitas.includes(u.acao));
  const pronto = !!(d?.logado && d.itens);
  // Links com #xp-do-dia (perfil de outro torcedor, aviso "Pegar") chegam antes do card carregar:
  // quando ele aparece, rola até ele e limpa o endereço. Os cards de cima ainda carregam e empurram a tela,
  // então reajusta algumas vezes no primeiro segundo e meio, até a pessoa tocar ou rolar.
  useEffect(() => {
    if (!pronto || window.location.hash !== '#xp-do-dia') return;
    const ir = () => {
      document.getElementById('xp-do-dia')?.scrollIntoView({ block: 'start' });
      if (window.location.hash) history.replaceState(history.state, '', window.location.pathname + window.location.search);
    };
    const timers = [60, 400, 900, 1500].map((ms) => setTimeout(ir, ms));
    const parar = () => { timers.forEach(clearTimeout); tirar(); };
    const eventos = ['touchstart', 'wheel', 'keydown', 'mousedown'] as const;
    const tirar = () => eventos.forEach((e) => window.removeEventListener(e, parar));
    eventos.forEach((e) => window.addEventListener(e, parar, { passive: true }));
    return parar;
  }, [pronto]);
  if (!d?.logado || !d.itens) return null;
  const total = (d.falta ?? 0) + (d.pego ?? 0);
  const pct = total ? Math.round(((d.pego ?? 0) / total) * 100) : 0;
  return (
    <section id="xp-do-dia" className="relative mt-3 scroll-mt-24 overflow-hidden border border-yellow-500/40 bg-[#0b0a05] p-4 sm:p-5" style={{ clipPath: corte(16) }}>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-black uppercase italic">XP do dia</h2>
        {(d.sequencia ?? 0) >= 2
          ? <span className="text-[11px] font-black uppercase tracking-widest text-orange-400" title="Dias seguidos entrando no Tigre FC">🔥 {d.sequencia} dias seguidos</span>
          : <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">zera à meia-noite</span>}
      </div>
      <p className="text-sm text-zinc-400">
        {d.falta ? <>Ainda tem <b className="text-yellow-400">+{d.falta} XP</b> para pegar hoje.</> : <>Você pegou todo o XP do dia. Volte amanhã! 🏆</>}
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-yellow-500 transition-all" style={{ width: `${pct}%` }} /></div>
      <LinhaSequencia dias={d.sequencia ?? 0} marco={d.proximoMarco ?? null} folgaUsada={d.folgaUsada} />
      {unicas.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">⭐ Missões especiais · valem uma vez</p>
          <ul className="space-y-2">
            {unicas.map((u) => (
              <li key={u.acao} className="flex items-center gap-3 border border-yellow-500/70 bg-gradient-to-r from-yellow-500/20 to-yellow-500/[.04] p-3 shadow-[0_0_24px_rgba(245,196,0,.15)]" style={{ clipPath: corte(8) }}>
                <span className="text-2xl" aria-hidden>{u.icone}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black uppercase text-white">{u.titulo}</p>
                  <p className="truncate text-[11px] text-zinc-400">{u.texto}</p>
                </div>
                <button type="button" disabled={ocupado} onClick={u.acao === 'bomdia_email' ? receberEmail : abrirCelular}
                  className="shrink-0 bg-yellow-500 px-3 py-2 text-[11px] font-black uppercase tracking-widest text-black disabled:opacity-50" style={{ clipPath: corte(6) }}>
                  {u.acao === 'bomdia_email' ? 'Quero' : 'Pegar'} · +{u.xp}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <FolhaConectado aberta={folha} estado={conectado} origem="xp-do-dia" onAtualizar={setConectado}
        onFechar={(pulou) => { setFolha(false); if (!pulou) setFeitas((f) => [...f, 'celular_cadastrado']); }} />
      <ul className="mt-4 space-y-2">
        {d.itens.map((i) => {
          const completo = i.falta === 0;
          const detalhe = i.limite > 1 ? `${i.feitos}/${i.limite} · ${i.xpCada} XP cada` : i.bonusXp ? `${i.xpCada} XP + ${i.bonusXp} em até 3 chutes` : `${i.xpCada} XP`;
          return (
            <li key={i.acao} className={`flex items-center gap-3 border p-3 ${completo ? 'border-yellow-500/30 bg-yellow-500/[.06]' : 'border-white/10 bg-black/40'}`} style={{ clipPath: corte(8) }}>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-black ${completo ? 'bg-yellow-500 text-black' : 'border border-white/20 text-zinc-400'}`} aria-hidden>{completo ? '✓' : '+'}</span>
              <div className="min-w-0 flex-1">
                <p className={`truncate text-sm font-black uppercase ${completo ? 'text-zinc-400 line-through decoration-yellow-500/60' : 'text-white'}`}>{i.titulo}</p>
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">{detalhe}</p>
              </div>
              {completo
                ? <span className="text-xs font-black text-yellow-500">+{i.pego} XP</span>
                : i.acao === 'login_diario'
                  ? <span className="text-xs font-black text-zinc-500">+{i.falta}</span>
                  : <Link href={i.link} className="shrink-0 border border-yellow-500 px-3 py-1.5 text-[11px] font-black uppercase tracking-widest text-yellow-400 hover:bg-yellow-500 hover:text-black" style={{ clipPath: corte(6) }}>{i.cta} · +{i.falta}</Link>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const CHAVE_AVISO = 'tfc:aviso-xp-dia';
const SEM_AVISO = ['/tigre-fc/ajuda', '/tigre-fc/perfil', '/tigre-fc/escalar', '/tigre-fc/quem-e', '/tigre-fc/vem-ou-nao-vem', '/tigre-fc/duelo', '/tigre-fc/temporada-2026'];

/** Aviso que sobe uma vez por dia: "Você tem X XP para pegar hoje". Some sozinho e não aparece nas telas de jogo. */
export function AvisoXpDoDia() {
  const p = usePathname() ?? '';
  const [falta, setFalta] = useState(0);
  const [seq, setSeq] = useState(0);
  const [aberto, setAberto] = useState(false);
  const bloqueado = SEM_AVISO.some((t) => p.startsWith(t));

  useEffect(() => {
    if (bloqueado) return;
    let hoje = '';
    try {
      hoje = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
      if (localStorage.getItem(CHAVE_AVISO) === hoje) return;
    } catch { return; }
    let vivo = true;
    const t = setTimeout(() => {
      fetch('/api/tigre-fc/xp-hoje', { cache: 'no-store' }).then((r) => r.json()).then((d: Resp) => {
        if (!vivo || !d.logado || !d.falta || d.falta < 20) return;
        setFalta(d.falta); setSeq(d.sequencia ?? 0); setAberto(true);
        try { localStorage.setItem(CHAVE_AVISO, hoje); } catch { /* ok */ }
      }).catch(() => undefined);
    }, 3500);
    return () => { vivo = false; clearTimeout(t); };
  }, [bloqueado]);

  useEffect(() => {
    if (!aberto) return;
    const t = setTimeout(() => setAberto(false), 12000);
    return () => clearTimeout(t);
  }, [aberto]);

  if (!aberto || bloqueado) return null;
  return (
    <div role="status" className="fixed inset-x-3 z-[60] mx-auto max-w-md" style={{ bottom: 'calc(var(--shell-bottom, 0px) + 16px)' }}>
      <div className="flex items-center gap-3 border border-yellow-500 bg-zinc-950/95 p-3 shadow-[0_0_40px_rgba(245,196,0,.25)] backdrop-blur" style={{ clipPath: corte(12) }}>
        <span className="text-3xl" aria-hidden>🎁</span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black uppercase italic text-white">Tem <span className="text-yellow-400">+{falta} XP</span> esperando você</p>
          <p className="text-xs text-zinc-400">{seq >= 2 ? `🔥 ${seq} dias seguidos. Não perca a sequência!` : 'Missões do dia: Quem é o Tigre, votos, palpites e leituras.'}</p>
        </div>
        <Link href="/tigre-fc/perfil#xp-do-dia" onClick={() => setAberto(false)} className="shrink-0 bg-yellow-500 px-3 py-2 text-[11px] font-black uppercase tracking-widest text-black" style={{ clipPath: corte(6) }}>Pegar</Link>
        <button type="button" onClick={() => setAberto(false)} aria-label="Fechar aviso" className="shrink-0 px-1 text-lg text-zinc-500 hover:text-white">×</button>
      </div>
    </div>
  );
}
