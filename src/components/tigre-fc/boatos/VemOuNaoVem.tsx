'use client';
// Vem ou Não Vem? — a torcida crava se cada boato do mercado vai se confirmar.
import { comOrigem } from '@/lib/origem';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Avatar from '@/components/tigre-fc/jogador/Avatar';
import BotaoGoogle from '@/components/tigre-fc/jogador/BotaoGoogle';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { vibrar } from '@/lib/tigre-fc/vibrar';
import { som } from '@/lib/tigre-fc/som';
import { capturarPng } from '@/lib/tigre-fc/captura';
import ArteBoato from './ArteBoato';

type Boato = {
  id: string; jogador: string; posicao: string; clube: string; fonteNome: string; fonteUrl: string | null; foto: string | null;
  prazo: string | null; status: 'aberto' | 'fechou' | 'nao_fechou'; vem: number; naoVem: number; meu: boolean | null; aberto: boolean;
};
type Faro = { posicao: number; id: string; nome: string; avatar: string | null; acertos: number; total: number };
type Resp = { logado: boolean; boatos: Boato[]; faro: Faro[]; eu: string | null; erro?: string };

const POS: Record<string, string> = { GOL: 'Goleiro', ZAG: 'Zagueiro', LAT: 'Lateral', VOL: 'Volante', MEI: 'Meia', ATA: 'Atacante' };
const pct = (b: Boato) => (b.vem + b.naoVem ? Math.round((b.vem / (b.vem + b.naoVem)) * 100) : 50);
const fmtPrazo = (iso: string) => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', timeZone: 'America/Sao_Paulo' });

export default function VemOuNaoVem() {
  const [d, setD] = useState<Resp | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [arte, setArte] = useState<Boato | null>(null);
  const arteRef = useRef<HTMLDivElement>(null);

  const carregar = useCallback(() => {
    fetch('/api/tigre-fc/boatos', { cache: 'no-store' }).then((r) => r.json()).then(setD).catch(() => setD({ logado: false, boatos: [], faro: [], eu: null, erro: 'rede' }));
  }, []);
  useEffect(() => { carregar(); }, [carregar]);

  // Comemora uma vez cada boato que o torcedor acertou (guardado no aparelho)
  useEffect(() => {
    const acertos = (d?.boatos ?? []).filter((b) => b.meu !== null && ((b.status === 'fechou' && b.meu) || (b.status === 'nao_fechou' && !b.meu))).map((b) => b.id);
    if (!acertos.length) return;
    let novos: string[] = [];
    try {
      const vistos: string[] = JSON.parse(localStorage.getItem('tfc27:boatos-comemorados') ?? '[]');
      novos = acertos.filter((id) => !vistos.includes(id));
      if (novos.length) localStorage.setItem('tfc27:boatos-comemorados', JSON.stringify([...vistos, ...novos].slice(-60)));
    } catch { return; }
    if (!novos.length) return;
    vibrar([40, 30, 60]); som.acerto();
    import('canvas-confetti').then((m) => m.default({ particleCount: 130, spread: 85, origin: { y: 0.5 }, colors: ['#F5C400', '#FFE27A', '#111111', '#ffffff'], disableForReducedMotion: true })).catch(() => {});
  }, [d]);

  async function cravar(b: Boato, vem: boolean) {
    setAviso(null); vibrar(35); som.encaixe(.8);
    // Mostra na hora (otimista) e confirma com o servidor
    setD((x) => x && { ...x, boatos: x.boatos.map((y) => (y.id === b.id ? { ...y, meu: vem, vem: y.vem + (vem ? 1 : 0), naoVem: y.naoVem + (vem ? 0 : 1) } : y)) });
    try {
      const r = await fetch('/api/tigre-fc/boatos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'palpitar', id: b.id, vem }) });
      const j = await r.json().catch(() => ({}));
      if (!j.ok) { setAviso(j.motivo ?? 'Não deu certo agora.'); carregar(); return; }
      if (j.xp) mostrarXp(j.xp);
    } catch { setAviso('Sem conexão. Tente de novo.'); carregar(); }
  }

  async function story(b: Boato) {
    setArte(b);
    await new Promise((r) => setTimeout(r, 60));
    if (!arteRef.current) return;
    try {
      const url = await capturarPng(arteRef.current, { width: 1080, height: 1920, backgroundColor: '#050505' });
      const file = new File([await (await fetch(url)).blob()], `vem-ou-nao-vem-${b.jogador}.png`, { type: 'image/png' });
      const nav = navigator as Navigator & { canShare?: (x: unknown) => boolean };
      if (nav.canShare?.({ files: [file] })) await nav.share({ files: [file], text: 'Vem ou não vem? Crave o seu em onovorizontino.com.br/tigre-fc/vem-ou-nao-vem' });
      else { const a = document.createElement('a'); a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setAviso('Story salvo! Poste e marque @o_novorizontino.'); }
    } catch (e) { if ((e as Error)?.name !== 'AbortError') setAviso('Não consegui gerar o story agora.'); }
  }

  const abertos = d?.boatos.filter((b) => b.aberto) ?? [];
  const encerrados = d?.boatos.filter((b) => !b.aberto) ?? [];

  return (
    <main className="relative min-h-screen overflow-hidden bg-black pb-16 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(34,197,94,.14),transparent_50%)]" />
      <div className="relative mx-auto max-w-3xl px-4 py-8">
        <header className="text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.45em] text-yellow-500">Mercado do Tigre 2027</p>
          <h1 className="mt-2 text-4xl font-black uppercase italic leading-none tracking-tighter md:text-6xl">Vem ou <span className="text-yellow-500">não vem?</span></h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-zinc-400">Os boatos do mercado do FURIA Novorizontino, sempre com a fonte. Crave o seu palpite: acertou, ganha <b className="text-yellow-400">+25 XP</b> quando o negócio fechar ou cair.</p>
          <div className="mt-4 flex justify-center gap-4 text-[11px] font-black uppercase tracking-widest">
            <Link href="/tigre-fc#mercado" className="text-zinc-400 hover:text-yellow-500">🗳️ Pedir reforço dos sonhos →</Link>
          </div>
        </header>

        {d && !d.logado && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-yellow-500/30 bg-yellow-500/[.06] p-4">
            <p className="text-sm text-zinc-200">Entre com o Google para cravar e entrar no ranking <b className="text-yellow-400">Faro de Mercado</b>.</p>
            <BotaoGoogle volta="/tigre-fc/vem-ou-nao-vem" texto="Entrar" className="!py-3" />
          </div>
        )}
        {aviso && <p role="status" className="mt-4 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center text-sm">{aviso}</p>}

        {!d && <div className="mt-8 h-64 animate-pulse rounded-3xl bg-white/5" />}

        {d && abertos.length === 0 && encerrados.length === 0 && (
          <div className="mt-8 rounded-3xl border border-white/10 bg-zinc-950 p-8 text-center">
            <p className="text-5xl" aria-hidden>📡</p>
            <p className="mt-3 text-xl font-black uppercase italic">A janela vai abrir</p>
            <p className="mx-auto mt-2 max-w-sm text-zinc-400">Assim que surgirem os primeiros nomes ligados ao Tigre, eles aparecem aqui para você cravar.</p>
          </div>
        )}

        {abertos.length > 0 && <h2 className="mt-8 text-xl font-black uppercase italic">🔥 Em negociação</h2>}
        <ul className="mt-4 space-y-4">
          {abertos.map((b) => <CardBoato key={b.id} b={b} logado={Boolean(d?.logado)} cravar={cravar} story={story} />)}
        </ul>

        {encerrados.length > 0 && <h2 className="mt-10 text-xl font-black uppercase italic">Desfecho</h2>}
        <ul className="mt-4 space-y-3">
          {encerrados.map((b) => <CardBoato key={b.id} b={b} logado={Boolean(d?.logado)} cravar={cravar} story={story} />)}
        </ul>

        {d && d.faro.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-black uppercase italic">📡 Faro de Mercado</h2>
            <p className="text-sm text-zinc-500">Quem mais acerta os desfechos.</p>
            <ol className="mt-4 divide-y divide-white/5 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950">
              {d.faro.map((f) => (
                <li key={f.id} className={`flex items-center gap-4 px-4 py-3 ${f.id === d.eu ? 'bg-yellow-500/10' : ''}`}>
                  <span className="w-8 text-center font-black text-zinc-500">{f.posicao <= 3 ? ['🥇', '🥈', '🥉'][f.posicao - 1] : f.posicao}</span>
                  <Avatar src={f.avatar} nome={f.nome} tamanho={36} />
                  <span className="min-w-0 flex-1 truncate font-black">{f.nome}</span>
                  <span className="font-black text-yellow-500">{f.acertos}/{f.total}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      {arte && (
        <div aria-hidden style={{ position: 'fixed', left: -99999, top: 0, pointerEvents: 'none' }}>
          <ArteBoato ref={arteRef} jogador={arte.jogador} clube={arte.clube} posicao={POS[arte.posicao] ?? arte.posicao} foto={arte.foto}
            vem={arte.meu !== false} pctVem={pct(arte)} total={arte.vem + arte.naoVem} />
        </div>
      )}
    </main>
  );
}

function CardBoato({ b, logado, cravar, story }: { b: Boato; logado: boolean; cravar: (b: Boato, vem: boolean) => void; story: (b: Boato) => void }) {
  const p = pct(b);
  const total = b.vem + b.naoVem;
  const resolvido = b.status === 'fechou' || b.status === 'nao_fechou';
  const acertou = resolvido && b.meu !== null && b.meu === (b.status === 'fechou');
  const zap = `https://wa.me/?text=${encodeURIComponent(`${b.jogador} vem pro Tigre? ${p}% da torcida acha que sim. Crave o seu: ${comOrigem('https://www.onovorizontino.com.br/tigre-fc/vem-ou-nao-vem', 'whatsapp', 'vem-ou-nao-vem')} 🐯`)}`;
  return (
    <li className={`overflow-hidden rounded-3xl border ${resolvido ? (b.status === 'fechou' ? 'border-green-500/40' : 'border-red-500/30') : 'border-white/10'} bg-zinc-950`}>
      <div className="flex items-center gap-4 p-4">
        {/* A carta vira quando o torcedor crava: no verso fica o palpite dele */}
        <span className="tfc-flip block h-20 w-20 shrink-0" data-virada={b.meu !== null ? 'true' : 'false'}>
          <span className="tfc-flip-miolo block">
            <span className="tfc-flip-face block !rounded-2xl border border-white/10 bg-zinc-900">
              {b.foto ? <img src={b.foto} alt="" className="h-full w-full object-cover object-top" loading="lazy" />
                : <span className="flex h-full w-full items-center justify-center text-3xl font-black text-yellow-500">?</span>}
            </span>
            <span className="tfc-flip-face tfc-flip-verso block !rounded-2xl border-2 border-yellow-400 bg-zinc-900" aria-hidden={b.meu === null}>
              {b.foto && <img src={b.foto} alt="" className="h-full w-full object-cover object-top" loading="lazy" />}
              {b.meu !== null && <span className={`absolute inset-x-0 bottom-0 py-1 text-center text-[10px] font-black uppercase ${b.meu ? 'bg-yellow-400 text-black' : 'bg-black text-yellow-400'}`}>{b.meu ? 'Vem' : 'Não vem'}</span>}
            </span>
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xl font-black uppercase italic">{b.jogador}</span>
          <span className="block text-xs font-bold uppercase tracking-widest text-zinc-400">{POS[b.posicao] ?? b.posicao} · {b.clube}</span>
          <span className="mt-1 block text-[11px] text-zinc-500">
            Fonte: {b.fonteUrl ? <a href={b.fonteUrl} target="_blank" rel="noopener noreferrer" className="text-yellow-500 underline">{b.fonteNome}</a> : b.fonteNome}
            {b.prazo && b.aberto ? ` · palpites até ${fmtPrazo(b.prazo)}` : ''}
          </span>
        </span>
        {resolvido && (
          <span className={`shrink-0 rounded-full px-3 py-2 text-[10px] font-black uppercase tracking-widest ${b.status === 'fechou' ? 'bg-green-500 text-black' : 'bg-red-500 text-white'}`}>
            {b.status === 'fechou' ? 'Veio ✅' : 'Não veio'}
          </span>
        )}
      </div>

      {/* Termômetro */}
      <div className="px-4">
        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
          <span className="text-green-400">Vem {p}%</span><span className="text-zinc-500">{total} {total === 1 ? 'palpite' : 'palpites'}</span><span className="text-red-400">{100 - p}% Não vem</span>
        </div>
        <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-red-500/70">
          <div className="h-full rounded-full bg-green-500 transition-[width] duration-700" style={{ width: `${p}%` }} />
        </div>
      </div>

      <div className="p-4">
        {b.aberto && b.meu === null && (
          logado ? (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => cravar(b, true)} className="rounded-xl bg-green-500 py-4 text-sm font-black uppercase tracking-widest text-black active:scale-[.98]">Vem! 🐯</button>
              <button type="button" onClick={() => cravar(b, false)} className="rounded-xl bg-red-500 py-4 text-sm font-black uppercase tracking-widest text-white active:scale-[.98]">Não vem ✋</button>
            </div>
          ) : <p className="text-center text-xs text-zinc-500">Entre para cravar o seu palpite.</p>
        )}
        {b.meu !== null && (
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full border px-3 py-2 text-[11px] font-black uppercase tracking-widest ${b.meu ? 'border-green-500/50 text-green-400' : 'border-red-500/50 text-red-400'}`}>
              Você cravou: {b.meu ? 'vem' : 'não vem'}{resolvido ? (acertou ? ' · acertou +25 XP' : ' · errou') : ''}
            </span>
            <span className="flex-1" />
            {b.aberto && <button type="button" onClick={() => story(b)} className="rounded-xl bg-gradient-to-r from-fuchsia-500 via-pink-500 to-yellow-400 px-4 py-2 text-[11px] font-black uppercase tracking-widest text-black">📸 Story</button>}
            <a href={zap} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#25D366] px-4 py-2 text-[11px] font-black uppercase tracking-widest text-black">WhatsApp</a>
          </div>
        )}
      </div>
    </li>
  );
}
