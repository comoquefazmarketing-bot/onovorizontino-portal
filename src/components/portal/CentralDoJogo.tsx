'use client';
// Central do Jogo (como ge e ESPN): antes do jogo mostra contagem e o que a torcida escalou; durante, placar,
// relógio, lances e estatísticas (atualiza sozinho); depois do apito, as Notas da torcida com XP no Tigre FC.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Escudo from '@/components/tigre-fc/Escudo';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { nomeCompeticao } from '@/lib/tigre-fc/pontuacao';
import { CLUBE } from '@/data/clube';
import type { AoVivo } from '@/lib/central-jogo';

type Escolha = { id: string; nome: string; pct: number };
type Dados = {
  partida: { id: string; competicao: string; rodada: number; adversario: string; mando: 'casa' | 'fora'; inicio: string; local: string | null; status: string; placarNov: number | null; placarAdv: number | null; horarioConfirmado: boolean };
  vivo: AoVivo | null;
  torcida: { total: number; maisEscalados: Escolha[]; capitaes: Escolha[]; placares: { nov: number; adv: number; pct: number }[] } | null;
  notas: { votantes: number; medias: { id: string; nome: string; media: number; votos: number }[]; minhas: Record<string, number> } | null;
  notasAbertas: boolean; logado: boolean;
  elegiveis: { id: string; nome: string; posicao: string; foto: string | null }[];
};

const fmtHora = (iso: string) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', weekday: 'long', day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' });

function Contagem({ inicio }: { inicio: string }) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, new Date(inicio).getTime() - agora);
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
  return (
    <div className="mt-6 grid grid-cols-4 gap-2 text-center">
      {[[d, 'dias'], [h, 'horas'], [m, 'min'], [s, 'seg']].map(([v, r]) => (
        <div key={r as string} className="rounded-xl border border-white/10 bg-white/[.03] py-3">
          <span className="block text-3xl font-black tabular-nums text-white">{String(v).padStart(2, '0')}</span>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{r}</span>
        </div>
      ))}
    </div>
  );
}

function Titulo({ sobre, titulo }: { sobre: string; titulo: string }) {
  return (<><p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">{sobre}</p><h2 className="mt-1 text-2xl font-black uppercase italic text-white">{titulo}</h2></>);
}

function Notas({ d, recarregar }: { d: Dados; recarregar: () => void }) {
  const minhas = d.notas?.minhas ?? {};
  const [rasc, setRasc] = useState<Record<string, number>>(minhas);
  const [msg, setMsg] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const jaVotou = Object.keys(minhas).length > 0;
  const enviar = async () => {
    setEnviando(true); setMsg(null);
    const r = await fetch(`/api/jogo/${d.partida.id}/notas`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notas: rasc }) })
      .then((x) => x.json()).catch(() => null) as { ok?: boolean; motivo?: string; xp?: number } | null;
    setEnviando(false);
    if (!r?.ok) { setMsg(r?.motivo ?? 'Não deu agora. Tente de novo.'); return; }
    if (r.xp) mostrarXp(r.xp);
    setMsg(jaVotou ? 'Notas atualizadas!' : 'Notas enviadas! Veja como ficou a média da torcida.');
    recarregar();
  };
  const medias = d.notas?.medias ?? [];
  const craque = medias[0];
  return (
    <section className="mt-8">
      <Titulo sobre="Depois do apito" titulo="Notas da torcida" />
      <p className="mt-1 text-sm text-zinc-400">De 0 a 10, quem jogou bem? Votação aberta por 72 horas. {d.logado ? '+15 XP no Tigre FC.' : 'Entre no Tigre FC e ganhe +15 XP.'}</p>
      {craque && craque.votos >= 3 && (
        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[#F5C400]/50 bg-gradient-to-r from-[#F5C400]/20 to-transparent p-4">
          <span className="text-4xl">⭐</span>
          <div className="flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#F5C400]">Craque da torcida</p>
            <Link href={`/elenco/${craque.id}`} className="text-2xl font-black uppercase italic text-white hover:text-[#F5C400]">{craque.nome}</Link>
          </div>
          <span className="text-4xl font-black tabular-nums text-[#F5C400]">{craque.media.toFixed(1)}</span>
        </div>
      )}
      <ul className="mt-4 space-y-2">
        {d.elegiveis.map((a) => {
          const m = medias.find((x) => x.id === a.id);
          return (
            <li key={a.id} className="rounded-xl border border-white/10 bg-white/[.03] p-3">
              <div className="flex items-center gap-3">
                {a.foto ? <img src={a.foto} alt="" className="h-10 w-10 rounded-full bg-zinc-800 object-cover object-top" /> : <span className="h-10 w-10 rounded-full bg-zinc-800" />}
                <Link href={`/elenco/${a.id}`} className="flex-1 font-black uppercase italic text-white hover:text-[#F5C400]">{a.nome} <span className="text-[10px] not-italic text-zinc-500">{a.posicao}</span></Link>
                {m && <span className="text-right"><span className="block text-lg font-black tabular-nums text-[#F5C400]">{m.media.toFixed(1)}</span><span className="text-[9px] font-bold uppercase text-zinc-500">{m.votos} votos</span></span>}
              </div>
              <div className="no-scrollbar mt-2 flex gap-1 overflow-x-auto">
                {Array.from({ length: 11 }, (_, n) => (
                  <button key={n} type="button" onClick={() => setRasc((r) => ({ ...r, [a.id]: n }))}
                    className={`h-9 min-w-9 flex-1 rounded-md text-sm font-black tabular-nums ${rasc[a.id] === n ? 'bg-[#F5C400] text-black' : 'bg-white/5 text-zinc-300 hover:bg-white/10'}`}>{n}</button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      {d.elegiveis.length === 0 && <p className="mt-4 text-sm text-zinc-500">A lista de quem jogou aparece assim que a escalação oficial for publicada.</p>}
      {d.elegiveis.length > 0 && (
        <button type="button" disabled={enviando || !Object.keys(rasc).length} onClick={enviar}
          className="mt-4 w-full bg-[#F5C400] py-4 text-[12px] font-black uppercase tracking-widest text-black disabled:opacity-50">
          {enviando ? 'Enviando…' : jaVotou ? 'Atualizar minhas notas' : `Enviar notas (${Object.keys(rasc).length})`}
        </button>
      )}
      {msg && <p role="status" className="mt-3 text-center text-sm font-bold text-[#F5C400]">{msg}</p>}
      {d.notas && d.notas.votantes > 0 && <p className="mt-2 text-center text-[11px] font-bold uppercase tracking-widest text-zinc-500">{d.notas.votantes} {d.notas.votantes === 1 ? 'torcedor votou' : 'torcedores votaram'}</p>}
    </section>
  );
}

export default function CentralDoJogo({ id }: { id: string }) {
  const [d, setD] = useState<Dados | null>(null);
  const [erro, setErro] = useState(false);
  const [agora, setAgora] = useState(0);
  const carregar = useCallback(() => {
    fetch(`/api/jogo/${id}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : Promise.reject())).then((x: Dados) => { setD(x); setAgora(Date.now()); }).catch(() => setErro(true));
  }, [id]);
  useEffect(() => { carregar(); }, [carregar]);
  const estado = d?.vivo?.estado;
  useEffect(() => {
    const t = setInterval(carregar, estado === 'in' ? 20000 : 60000);
    return () => clearInterval(t);
  }, [carregar, estado]);

  if (erro && !d) return <main className="min-h-screen bg-[#050505] px-4 pt-16 text-center text-zinc-400">Central indisponível agora. Tente de novo em instantes.</main>;
  if (!d) return <main className="min-h-screen bg-[#050505] px-4 pt-10"><div className="mx-auto h-72 max-w-3xl animate-pulse rounded-3xl bg-white/5" /></main>;

  const p = d.partida, v = d.vivo;
  const casa = p.mando === 'casa';
  const nov = v?.placarNov ?? p.placarNov, adv = v?.placarAdv ?? p.placarAdv;
  const comecou = estado === 'in' || estado === 'post' || p.status === 'encerrada' || p.status === 'processada' || new Date(p.inicio).getTime() <= agora;
  const lado = (nome: string, gols: number | null, nosso: boolean) => (
    <div className="flex flex-1 flex-col items-center gap-2 text-center">
      <Escudo nome={nosso ? 'Novorizontino' : nome} tamanho={72} />
      <span className={`text-xs font-black uppercase tracking-wide sm:text-sm ${nosso ? 'text-[#F5C400]' : 'text-white'}`}>{nosso ? CLUBE : nome}</span>
      {comecou && <span className="text-5xl font-black tabular-nums text-white sm:text-6xl">{gols ?? 0}</span>}
    </div>
  );

  return (
    <main className="min-h-screen bg-[#050505] pb-24 text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(245,196,0,.18),transparent_60%)]" />
        <div className="relative mx-auto max-w-3xl px-4 pb-8 pt-8">
          <div className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">
            {estado === 'in' && <span className="flex items-center gap-1.5 rounded-sm bg-red-600 px-2 py-0.5 text-white"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" /> Ao vivo</span>}
            <span>Central do Jogo · {nomeCompeticao(p.competicao)} · Rodada {p.rodada}</span>
          </div>
          <div className="mt-6 flex items-start justify-between gap-2">
            {casa ? lado(CLUBE, nov, true) : lado(p.adversario, adv, false)}
            <div className="pt-6 text-center">
              {estado === 'in' && <span className="block text-lg font-black text-red-400">{v?.relogio ?? ''}</span>}
              {estado === 'post' || p.status === 'encerrada' || p.status === 'processada' ? <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400">Fim de jogo</span>
                : estado !== 'in' ? <span className="text-2xl font-black text-zinc-500">×</span> : null}
            </div>
            {casa ? lado(p.adversario, adv, false) : lado(CLUBE, nov, true)}
          </div>
          <p className="mt-6 text-center text-xs font-bold uppercase tracking-widest text-zinc-400">
            {fmtHora(p.inicio)}{p.horarioConfirmado ? '' : ' (horário a confirmar)'}{p.local ? ` · ${p.local}` : ''}
          </p>
          {!comecou && <Contagem inicio={p.inicio} />}
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4">
        {!comecou && (
          <Link href="/tigre-fc/escalar" className="mt-6 flex items-center gap-4 rounded-2xl border border-[#F5C400]/40 bg-gradient-to-r from-[#F5C400]/15 to-transparent p-4">
            <img src="/img/tigre-fc-logo-128.webp" alt="" className="h-12 w-12" />
            <span className="flex-1"><span className="block text-lg font-black uppercase italic">Escale o seu time para este jogo</span><span className="text-sm text-zinc-400">Tigre FC: grátis, valendo ranking e XP. Não é aposta.</span></span>
            <span className="text-2xl text-[#F5C400]">→</span>
          </Link>
        )}

        {d.notasAbertas && <Notas d={d} recarregar={carregar} />}

        {v?.lances && v.lances.length > 0 && (
          <section className="mt-8">
            <Titulo sobre="Minuto a minuto" titulo={v.estado === 'in' ? 'Lance a lance · AO VIVO' : 'Lance a lance'} />
            <ol className="mt-3 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10">
              {v.lances.map((l, i) => (
                <li key={i} className={`flex gap-3 px-4 py-3 ${l.nosso ? 'bg-[#F5C400]/[.06]' : ''}`}>
                  <span className="w-12 shrink-0 text-sm font-black tabular-nums text-[#F5C400]">{l.minuto}</span>
                  <span className={`text-sm ${l.chave === 'gol' && l.nosso ? 'font-black text-[#F5C400]' : 'text-zinc-200'}`}>{l.frase ?? `${l.tipo}${l.texto ? ` · ${l.texto}` : ''}`}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {v?.estatisticas && v.estatisticas.length > 0 && (
          <section className="mt-8">
            <Titulo sobre="Números" titulo="Estatísticas" />
            <ul className="mt-3 space-y-3">
              {v.estatisticas.map((s) => {
                const a = parseFloat(s.nov) || 0, b = parseFloat(s.adv) || 0, pct = a + b ? (a / (a + b)) * 100 : 50;
                return (
                  <li key={s.nome}>
                    <div className="flex justify-between text-sm font-black"><span className="text-[#F5C400]">{s.nov}</span><span className="text-[11px] uppercase tracking-widest text-zinc-400">{s.nome}</span><span>{s.adv}</span></div>
                    <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-white/10"><div className="bg-[#F5C400]" style={{ width: `${pct}%` }} /></div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {v?.escalacao && (
          <section className="mt-8">
            <Titulo sobre={v.escalacao.formacao ? `Formação ${v.escalacao.formacao}` : 'Escalação'} titulo={`${CLUBE} em campo`} />
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {v.escalacao.jogadores.filter((j) => j.titular || j.entrou).map((j) => (
                <li key={`${j.nome}-${j.numero}`} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.03] px-3 py-2">
                  <span className="w-7 text-center font-black tabular-nums text-[#F5C400]">{j.numero ?? ''}</span>
                  {j.atletaId ? <Link href={`/elenco/${j.atletaId}`} className="flex-1 font-bold hover:text-[#F5C400]">{j.nome}</Link> : <span className="flex-1 font-bold">{j.nome}</span>}
                  {!j.titular && <span className="text-[10px] font-black uppercase text-green-400">Entrou</span>}
                  {j.titular && j.saiu && <span className="text-[10px] font-black uppercase text-red-400">Saiu</span>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {d.torcida && d.torcida.total > 0 && (
          <section className="mt-8">
            <Titulo sobre={`Tigre FC · ${d.torcida.total} ${d.torcida.total === 1 ? 'escalação' : 'escalações'}`} titulo="O que a torcida escalou" />
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 p-4">
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Mais escalados</p>
                <ol className="mt-2 space-y-1">
                  {d.torcida.maisEscalados.map((x) => <li key={x.id} className="flex justify-between text-sm"><Link href={`/elenco/${x.id}`} className="hover:text-[#F5C400]">{x.nome}</Link><span className="font-black tabular-nums text-[#F5C400]">{x.pct}%</span></li>)}
                </ol>
              </div>
              <div className="space-y-3">
                <div className="rounded-2xl border border-white/10 p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Capitão preferido</p>
                  {d.torcida.capitaes.map((x) => <p key={x.id} className="flex justify-between text-sm"><span>{x.nome}</span><span className="font-black text-[#F5C400]">{x.pct}%</span></p>)}
                </div>
                <div className="rounded-2xl border border-white/10 p-4">
                  <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Placares mais palpitados</p>
                  {d.torcida.placares.map((x, i) => <p key={i} className="flex justify-between text-sm"><span>{CLUBE.split(' ').pop()} {x.nov} × {x.adv} {p.adversario}</span><span className="font-black text-[#F5C400]">{x.pct}%</span></p>)}
                </div>
              </div>
            </div>
          </section>
        )}

        {!v && comecou && <p className="mt-8 text-center text-sm text-zinc-500">Os lances ao vivo aparecem aqui quando a ESPN publicar os dados da partida.</p>}

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/tabela" className="border border-white/15 px-5 py-3 text-[11px] font-black uppercase tracking-widest hover:border-[#F5C400]">Tabela</Link>
          <Link href="/noticias" className="border border-white/15 px-5 py-3 text-[11px] font-black uppercase tracking-widest hover:border-[#F5C400]">Notícias</Link>
          <Link href="/tigre-fc/ranking" className="border border-white/15 px-5 py-3 text-[11px] font-black uppercase tracking-widest hover:border-[#F5C400]">Ranking do Tigre FC</Link>
        </div>
      </div>
    </main>
  );
}
