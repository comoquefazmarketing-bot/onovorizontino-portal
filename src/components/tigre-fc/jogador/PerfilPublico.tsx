'use client';
// Perfil público do torcedor, com cara de card de game: patente, ranking, números, conquistas e as interações
// que puxam a volta (seguir, mandar moral, desafiar para duelo). Cada interação vira aviso para o outro torcedor.
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import EmblemaPatente from './EmblemaPatente';
import BotaoGoogle from './BotaoGoogle';
import BotaoDenunciar from './BotaoDenunciar';
import { CapturarConvite } from './Convite';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { registrarEvento } from '@/lib/analytics';
import { comOrigem } from '@/lib/origem';
import { CONQUISTAS } from '@/lib/tigre-fc/pontuacao';
import type { perfilPublico, circulo, TipoMoral } from '@/lib/tigre-fc/perfis';
import GorroNatal from '@/components/natal/GorroNatal';
import { natalAtivo } from '@/lib/natal';

type Dados = NonNullable<Awaited<ReturnType<typeof perfilPublico>>>;
type ItemCirculo = Awaited<ReturnType<typeof circulo>>[number];

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;
const HEX = 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)';
const BORDA: Record<string, string> = {
  prata: 'linear-gradient(140deg,#f4f4f5,#71717a 50%,#18181b)',
  ouro: 'linear-gradient(140deg,#fff7cc,#F5C400 45%,#7a5a08)',
  neon: 'linear-gradient(140deg,#67e8f9,#F5C400 50%,#d946ef)',
  lenda: 'linear-gradient(140deg,#fff,#F5C400 40%,#7a5a08)',
};
const fmt = (n: number) => n.toLocaleString('pt-BR');
const mesAno = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }) : '');
function haQuanto(iso: string | null) {
  if (!iso) return '';
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 60) return `há ${Math.max(1, min)} min`;
  if (min < 1440) return `há ${Math.round(min / 60)} h`;
  return `há ${Math.round(min / 1440)} d`;
}

function Hex({ src, nome, raridade, tamanho }: { src: string | null; nome: string; raridade: string; tamanho: string }) {
  return (
    <span className="relative block" style={{ width: tamanho, aspectRatio: '1' }}>
      <span className="block h-full w-full" style={{ clipPath: HEX, background: BORDA[raridade] ?? BORDA.prata, padding: 3 }}>
        <span className="flex h-full w-full items-center justify-center overflow-hidden bg-zinc-900" style={{ clipPath: HEX }}>
          {src ? <img src={src} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            : <span className="text-4xl font-black text-yellow-500">{nome.slice(0, 1).toUpperCase()}</span>}
        </span>
      </span>
      <GorroNatal />
    </span>
  );
}

export default function PerfilPublico({ id }: { id: string }) {
  const router = useRouter();
  const [d, setD] = useState<Dados | null>(null);
  const [erro, setErro] = useState<'nao-encontrado' | 'indisponivel' | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [aba, setAba] = useState<'seguindo' | 'seguidores'>('seguindo');
  const [lista, setLista] = useState<ItemCirculo[] | null>(null);

  const carregar = useCallback(() => {
    fetch(`/api/tigre-fc/jogador/${id}`, { cache: 'no-store' })
      .then(async (r) => { const j = await r.json(); if (!r.ok) setErro(j.erro === 'nao-encontrado' ? 'nao-encontrado' : 'indisponivel'); else setD(j); })
      .catch(() => setErro('indisponivel'));
  }, [id]);
  useEffect(() => { carregar(); }, [carregar]);
  useEffect(() => {
    let vivo = true;
    fetch(`/api/tigre-fc/jogador/${id}/circulo?tipo=${aba}`, { cache: 'no-store' })
      .then((r) => r.json()).then((j: { lista?: ItemCirculo[] }) => { if (vivo) setLista(j.lista ?? []); })
      .catch(() => { if (vivo) setLista([]); });
    return () => { vivo = false; };
  }, [id, aba, d?.numeros.seguidores]);

  const agir = async (acao: 'seguir' | 'deixar' | 'moral' | 'desafiar', tipo?: TipoMoral) => {
    setOcupado(tipo ?? acao); setMsg(null);
    try {
      const r = await fetch(`/api/tigre-fc/jogador/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao, tipo }) });
      const j = (await r.json()) as { ok: boolean; motivo?: string; xp?: number; codigo?: string };
      if (!j.ok) { setMsg(j.motivo ?? 'Não deu certo agora. Tente de novo.'); return; }
      if (acao === 'desafiar' && j.codigo) { router.push(`/tigre-fc/duelo/${j.codigo}`); return; }
      if (j.xp) mostrarXp(j.xp);
      if (acao === 'moral') setMsg('Moral enviada! Ele vai ser avisado.');
      carregar();
    } catch { setMsg('Sem conexão. Tente de novo.'); }
    finally { setOcupado(null); }
  };

  // Texto do convite com o link do perfil (a prévia do link mostra a carta do torcedor) e a origem marcada
  const textoPerfil = (fonte: 'whatsapp' | 'compartilhar' | 'story') => {
    if (!d) return '';
    const meu = d.eu.souEu;
    const url = comOrigem(`${window.location.origin}/tigre-fc/jogador/${id}${meu ? `?convite=${id}` : ''}`, fonte, 'perfil');
    return meu
      ? `Olha meu perfil no Tigre FC 🐯 ${d.perfil.rotulo}, ${fmt(d.perfil.xp)} XP. Duvido me passar! ${url}`
      : `Olha o perfil de ${d.perfil.nome} no Tigre FC 🐯 ${url}`;
  };
  const compartilhar = async () => {
    if (!d) return;
    registrarEvento('share', { method: 'menu', content_type: 'perfil', item_id: id });
    const nav = navigator as Navigator & { share?: (x: unknown) => Promise<void> };
    if (nav.share) { try { await nav.share({ title: 'Tigre FC', text: textoPerfil('compartilhar') }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
    window.open(`https://wa.me/?text=${encodeURIComponent(textoPerfil('whatsapp'))}`, '_blank', 'noopener');
  };

  // Carta do torcedor para o Story: gerada ao abrir o próprio perfil, porque o iPhone só abre o compartilhamento
  // com arquivo se ele for chamado direto no toque. A prévia do link (WhatsApp) também já fica pronta.
  const carta = useRef<{ chave: string; arquivo: File } | null>(null);
  const [gerandoCarta, setGerandoCarta] = useState(false);
  const chaveCarta = d?.eu.souEu ? `${d.perfil.xp}` : '';
  const carregarCarta = (k: string) => fetch(`/tigre-fc/jogador/${id}/card?v=${k}`)
    .then((r) => { if (!r.ok) throw new Error('carta'); return r.blob(); })
    .then((b) => { const arquivo = new File([b], 'carta-tigre-fc.png', { type: 'image/png' }); carta.current = { chave: k, arquivo }; return arquivo; });
  useEffect(() => {
    if (!chaveCarta) return;
    carregarCarta(chaveCarta).catch(() => undefined);
    fetch(`/tigre-fc/jogador/${id}/card?formato=og`).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaveCarta, id]);
  const postarStory = async () => {
    setMsg(null);
    registrarEvento('share', { method: 'story', content_type: 'perfil', item_id: id });
    const pronta = carta.current?.chave === chaveCarta ? carta.current.arquivo : null;
    if (!pronta) setGerandoCarta(true);
    try {
      const arquivo = pronta ?? await carregarCarta(chaveCarta);
      const nav = navigator as Navigator & { canShare?: (x: unknown) => boolean };
      if (nav.canShare?.({ files: [arquivo] })) {
        try { await nav.share({ files: [arquivo], text: textoPerfil('story') }); setMsg('Pronto! No Instagram, escolha Story e cole o link do perfil no adesivo de link.'); return; }
        catch (e) { if ((e as Error).name === 'AbortError') return; }
      }
      const url = URL.createObjectURL(arquivo);
      const a = document.createElement('a'); a.href = url; a.download = arquivo.name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setMsg('Carta baixada. Poste no Story e cole o link do perfil no adesivo de link.');
    } catch { setMsg('Não deu para gerar a carta agora. Tente de novo.'); }
    finally { setGerandoCarta(false); }
  };

  if (erro) {
    return (
      <main className="min-h-screen bg-[#050608] px-4 pt-16 text-center text-white">
        <p className="text-2xl font-black uppercase italic">{erro === 'nao-encontrado' ? 'Torcedor não encontrado' : 'Perfil indisponível agora'}</p>
        <p className="mt-2 text-zinc-400">{erro === 'nao-encontrado' ? 'O perfil pode ter sido excluído.' : 'Tente de novo em instantes.'}</p>
        <Link href="/tigre-fc/ranking" className="mt-6 inline-block bg-yellow-500 px-6 py-3 text-[11px] font-black uppercase tracking-widest text-black" style={{ clipPath: corte(8) }}>Ver o ranking</Link>
      </main>
    );
  }
  if (!d) return <main className="min-h-screen bg-[#050608] px-4 pt-10"><div className="mx-auto h-80 max-w-3xl animate-pulse bg-white/5" style={{ clipPath: corte(16) }} /></main>;

  const { perfil: p, numeros: n, eu, comparacao: cmp } = d;
  const pct = p.xpProximo > p.xpNivel ? Math.min(100, Math.round(((p.xp - p.xpNivel) / (p.xpProximo - p.xpNivel)) * 100)) : 100;
  const primeiro = p.nome.split(' ')[0];
  const recebidas = d.morais.reduce((t, m) => t + m.total, 0);

  return (
    <main className="min-h-screen bg-[#050608] pb-32 text-white">
      <CapturarConvite />
      {/* Card do jogador */}
      <section className="relative overflow-hidden border-b border-yellow-500/20">
        <img src="/tigre-fc/arena-tigre-fc.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/70 to-[#050608]" />
        <div aria-hidden className="absolute inset-0 opacity-40" style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.04) 0 1px, transparent 1px 4px)' }} />
        <div className={`relative mx-auto flex max-w-3xl flex-col items-center px-4 pb-8 text-center ${natalAtivo() ? 'pt-14' : 'pt-8'}`}>
          <div className="relative">
            {(p.raridade === 'lenda' || p.raridade === 'neon' || p.posicao === 1) && <div aria-hidden className="absolute -inset-8 rounded-full bg-yellow-500/30 blur-3xl" />}
            {p.posicao && p.posicao <= 3 && <span aria-hidden className={`absolute text-3xl ${natalAtivo() ? '-top-5 left-[14%] -translate-x-1/2 -rotate-12' : '-top-7 left-1/2 -translate-x-1/2'}`}>{['👑', '🥈', '🥉'][p.posicao - 1]}</span>}
            <Hex src={p.avatar} nome={p.nome} raridade={p.raridade} tamanho="clamp(112px,34vw,150px)" />
            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2"><EmblemaPatente patente={p.patente} nivel={p.nivel} tamanho={44} /></span>
          </div>
          <h1 className="mt-6 max-w-full truncate text-[clamp(2rem,9vw,3.4rem)] font-black uppercase italic leading-none tracking-tight">{p.nome}</h1>
          <p className="mt-2 text-[11px] font-black uppercase tracking-[0.25em] text-yellow-400">{p.rotulo} · Nível {p.nivel}</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-widest text-zinc-500">
            {p.cidade ? `${p.cidade} · ` : ''}No Tigre FC desde {mesAno(p.desde)}
          </p>
          {eu.meSegue && <span className="mt-3 rounded-sm bg-white/10 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-300">Segue você</span>}

          <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-2">
            <Stat valor={p.posicao ? `#${p.posicao}` : '—'} rotulo={p.jogadores ? `de ${fmt(p.jogadores)}` : 'Ranking'} destaque />
            <Stat valor={fmt(p.xp)} rotulo="XP" />
            <Stat valor={String(d.conquistas.length)} rotulo="Troféus" />
          </div>
          <div className="mt-4 w-full max-w-md">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-zinc-500">
              <span>Nv {p.nivel}</span><span>{fmt(Math.max(0, p.xpProximo - p.xp))} XP para o Nv {p.nivel + 1}</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden bg-white/10" style={{ clipPath: corte(3) }}>
              <div className="h-full bg-gradient-to-r from-yellow-600 to-yellow-300" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4">
        {/* Ações */}
        <div className="-mt-4 relative flex gap-2">
          {eu.souEu ? (
            <>
              <Link href="/tigre-fc/perfil" className="border border-white/15 bg-black px-3 py-3 text-center text-[11px] font-black uppercase tracking-widest" style={{ clipPath: corte(8) }}>Painel</Link>
              <a href={`https://wa.me/?text=${encodeURIComponent(textoPerfil('whatsapp'))}`} target="_blank" rel="noopener noreferrer"
                onClick={() => registrarEvento('share', { method: 'whatsapp', content_type: 'perfil', item_id: id })}
                className="flex flex-1 items-center justify-center bg-[#25D366] py-3 text-[11px] font-black uppercase tracking-widest text-black" style={{ clipPath: corte(8) }}>WhatsApp</a>
              <button type="button" disabled={gerandoCarta} onClick={postarStory} className="flex-1 bg-yellow-500 py-3 text-[11px] font-black uppercase tracking-widest text-black disabled:opacity-60" style={{ clipPath: corte(8) }}>
                {gerandoCarta ? 'Gerando…' : 'Carta no Story'}
              </button>
              <button type="button" onClick={compartilhar} aria-label="Mais opções para compartilhar" className="border border-white/15 bg-black px-4 text-lg" style={{ clipPath: corte(8) }}>↗</button>
            </>
          ) : eu.logado ? (
            <>
              <button type="button" disabled={!!ocupado} onClick={() => agir(eu.sigo ? 'deixar' : 'seguir')}
                className={`flex-1 py-3 text-[11px] font-black uppercase tracking-widest disabled:opacity-60 ${eu.sigo ? 'border border-white/20 bg-black text-zinc-200' : 'bg-yellow-500 text-black'}`} style={{ clipPath: corte(8) }}>
                {eu.sigo ? '✓ Seguindo' : eu.meSegue ? 'Seguir de volta' : '+ Seguir'}
              </button>
              <button type="button" disabled={!!ocupado} onClick={() => agir('desafiar')}
                className="flex-1 border border-red-500/60 bg-red-600 py-3 text-[11px] font-black uppercase tracking-widest text-white disabled:opacity-60" style={{ clipPath: corte(8) }}>
                {ocupado === 'desafiar' ? 'Criando…' : '⚔️ Desafiar'}
              </button>
              <button type="button" onClick={compartilhar} aria-label="Compartilhar perfil" className="border border-white/15 bg-black px-4 text-lg" style={{ clipPath: corte(8) }}>↗</button>
            </>
          ) : (
            <div className="w-full border border-yellow-500/30 bg-black p-4 text-center" style={{ clipPath: corte(10) }}>
              <p className="text-sm text-zinc-300">Entre para seguir {primeiro}, mandar moral e desafiar para um duelo.</p>
              <BotaoGoogle volta={`/tigre-fc/jogador/${id}`} texto="Entrar com Google" className="mt-3" />
            </div>
          )}
        </div>
        {msg && <p role="status" className="mt-3 text-center text-sm font-bold text-yellow-300">{msg}</p>}

        {/* Você x ele */}
        {cmp && (
          <Link href="/tigre-fc/perfil#xp-do-dia" aria-label={`Você x ${primeiro}: ver os objetivos que dão XP`} className="group mt-6 block border border-yellow-500/30 bg-gradient-to-br from-yellow-500/10 to-transparent p-4 transition-colors hover:border-yellow-500/70 active:bg-yellow-500/10" style={{ clipPath: corte(14) }}>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Você x {primeiro}</p>
            <p className="mt-1 text-xl font-black uppercase italic leading-tight">
              {cmp.diferenca > 0 ? <>Faltam <span className="text-yellow-400">{fmt(cmp.diferenca + 1)} XP</span> para você passar</>
                : cmp.diferenca < 0 ? <>Você está <span className="text-yellow-400">{fmt(-cmp.diferenca)} XP</span> à frente</>
                  : <>Empatados no XP. Quem desempata?</>}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] font-bold uppercase tracking-widest text-zinc-400">
              <span>Você: {cmp.minhaPosicao ? `#${cmp.minhaPosicao}` : '—'} · {fmt(cmp.meuXp)} XP</span>
              <span>Duelos entre vocês: {cmp.h2h.v}V {cmp.h2h.e}E {cmp.h2h.d}D</span>
            </div>
            <span className="mt-4 flex items-center justify-between bg-yellow-500 px-4 py-2.5 text-[11px] font-black uppercase tracking-widest text-black" style={{ clipPath: corte(6) }}>
              {cmp.diferenca >= 0 ? 'Ver objetivos e ganhar XP' : 'Ver objetivos e abrir vantagem'}
              <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
        )}

        {/* Mandar moral */}
        <section className="mt-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">{eu.souEu ? 'Moral recebida' : 'Mande moral'}</p>
              <h2 className="text-xl font-black uppercase italic">{fmt(recebidas)} {recebidas === 1 ? 'reação' : 'reações'}</h2>
            </div>
            {eu.logado && !eu.souEu && <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{eu.moralHoje ? 'Volte amanhã' : '+5 XP pra você'}</span>}
          </div>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {d.morais.map((m) => {
              const escolhida = eu.moralHoje === m.tipo;
              const pode = eu.logado && !eu.souEu && !eu.moralHoje && !ocupado;
              return (
                <button key={m.tipo} type="button" disabled={!pode} onClick={() => agir('moral', m.tipo)} title={m.rotulo}
                  className={`flex flex-col items-center border px-1 py-3 transition-transform ${escolhida ? 'border-yellow-500 bg-yellow-500/15' : 'border-white/10 bg-white/[.03]'} ${pode ? 'hover:-translate-y-0.5 hover:border-yellow-500/60 active:scale-95' : 'cursor-default'}`}
                  style={{ clipPath: corte(8) }}>
                  <span className={`text-2xl ${ocupado === m.tipo ? 'animate-bounce' : ''}`}>{m.icone}</span>
                  <span className="mt-1 text-sm font-black tabular-nums">{fmt(m.total)}</span>
                  <span className="mt-0.5 hidden text-[9px] font-bold uppercase leading-tight text-zinc-500 sm:block">{m.rotulo}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Números */}
        <section className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat valor={fmt(n.seguidores)} rotulo="Seguidores" onClick={() => setAba('seguidores')} />
          <Stat valor={fmt(n.seguindo)} rotulo="Seguindo" onClick={() => setAba('seguindo')} />
          <Stat valor={fmt(n.rodadas)} rotulo="Rodadas escaladas" />
          <Stat valor={`${n.duelos.v}-${n.duelos.e}-${n.duelos.d}`} rotulo="Duelos V-E-D" />
        </section>
        <p className="mt-2 text-center text-[10px] font-bold uppercase tracking-widest text-zinc-600">👁 {fmt(n.visitas)} {n.visitas === 1 ? 'visita' : 'visitas'} ao perfil</p>

        {/* Conquistas */}
        <section className="mt-8">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Sala de troféus</p>
          <h2 className="text-xl font-black uppercase italic">{d.conquistas.length} de {CONQUISTAS.length} conquistas</h2>
          {d.conquistas.length ? (
            <ul className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2">
              {d.conquistas.map((c) => (
                <li key={c.id} className="flex w-28 shrink-0 flex-col items-center border border-yellow-500/30 bg-yellow-500/[.06] px-2 py-3 text-center" style={{ clipPath: corte(10) }}>
                  <span className="text-3xl">{c.icone}</span>
                  <span className="mt-1 text-[11px] font-black uppercase italic leading-tight">{c.nome}</span>
                  <span className="mt-1 text-[9px] leading-tight text-zinc-500">{c.texto}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-zinc-500">{eu.souEu ? 'As conquistas chegam com as rodadas: escale, crave placar e vença duelos.' : `${primeiro} ainda não tem troféus. As rodadas começam no Paulistão.`}</p>}
          {d.divisoes.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2">
              {d.divisoes.map((v) => <li key={v.competicao} className="border border-white/10 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-300">{v.competicao}: {v.divisao} · #{v.posicao}</li>)}
            </ul>
          )}
        </section>

        {/* Atividade */}
        {d.recente.length > 0 && (
          <section className="mt-8">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Últimos lances</p>
            <ol className="mt-2 overflow-hidden border border-white/10 bg-black/60" style={{ clipPath: corte(12) }}>
              {d.recente.map((r, i) => (
                <li key={i} className="flex items-center gap-3 px-3 py-2 odd:bg-white/[.025]">
                  <span className="min-w-0 flex-1 truncate text-sm">{r.rotulo}</span>
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-zinc-500">{haQuanto(r.quando)}</span>
                  <span className="w-14 shrink-0 text-right text-sm font-black italic text-yellow-400">+{r.xp}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Círculo */}
        <section className="mt-8">
          <div className="flex gap-1 border border-white/10 bg-black p-1" style={{ clipPath: corte(10) }}>
            {(['seguindo', 'seguidores'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setAba(t)}
                className={`flex-1 py-2 text-[11px] font-black uppercase italic tracking-widest ${aba === t ? 'bg-yellow-500 text-black' : 'text-zinc-400'}`} style={{ clipPath: corte(6) }}>
                {t === 'seguindo' ? (eu.souEu ? 'Seus rivais' : `Quem ${primeiro} segue`) : 'Seguidores'}
              </button>
            ))}
          </div>
          {lista === null ? <div className="mt-2 h-24 animate-pulse bg-white/5" /> : lista.length === 0 ? (
            <div className="mt-2 border border-white/10 p-6 text-center" style={{ clipPath: corte(12) }}>
              <p className="text-sm text-zinc-400">
                {aba === 'seguindo'
                  ? (eu.souEu ? 'Siga torcedores para montar seu ranking de rivais e ver quem está na sua cola.' : `${primeiro} ainda não segue ninguém.`)
                  : (eu.souEu ? 'Ninguém te segue ainda. Compartilhe seu perfil!' : `Seja o primeiro a seguir ${primeiro}.`)}
              </p>
              {eu.souEu && aba === 'seguindo' && <Link href="/tigre-fc/ranking" className="mt-3 inline-block text-[11px] font-black uppercase tracking-widest text-yellow-400">Achar torcedores no ranking →</Link>}
            </div>
          ) : (
            <ol className="mt-2 overflow-hidden border border-white/10 bg-black/60" style={{ clipPath: corte(12) }}>
              {lista.map((x) => (
                <li key={x.id} className="odd:bg-white/[.025]">
                  <Link href={`/tigre-fc/jogador/${x.id}`} className="flex items-center gap-3 px-3 py-2.5 hover:bg-white/5">
                    <span className="w-9 shrink-0 text-center text-sm font-black italic tabular-nums text-zinc-500">{x.posicao ? `#${x.posicao}` : '—'}</span>
                    <Hex src={x.avatar} nome={x.nome} raridade={x.raridade} tamanho="40px" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-black uppercase italic">{x.nome}</span>
                      <span className="block truncate text-[10px] font-bold uppercase tracking-widest text-zinc-500">{x.rotulo} · Nv {x.nivel}</span>
                    </span>
                    <span className="shrink-0 font-black italic tabular-nums text-yellow-400">{fmt(x.xp)} <span className="text-[10px] text-zinc-500">XP</span></span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        {eu.logado && !eu.souEu && (
          <p className="mt-8 flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-widest text-zinc-600">Foto ou apelido ofensivo? <BotaoDenunciar id={id} nome={p.nome} meuId="visitante" /></p>
        )}
      </div>
    </main>
  );
}

function Stat({ valor, rotulo, destaque = false, onClick }: { valor: string; rotulo: string; destaque?: boolean; onClick?: () => void }) {
  const cls = `flex flex-col items-center border px-2 py-3 text-center ${destaque ? 'border-yellow-500/50 bg-yellow-500/10' : 'border-white/10 bg-white/[.03]'}`;
  const corpo = (<>
    <span className={`text-2xl font-black italic tabular-nums leading-none ${destaque ? 'text-yellow-400' : ''}`}>{valor}</span>
    <span className="mt-1 text-[9px] font-black uppercase tracking-widest text-zinc-500">{rotulo}</span>
  </>);
  return onClick
    ? <button type="button" onClick={onClick} className={`${cls} hover:border-yellow-500/50`} style={{ clipPath: corte(8) }}>{corpo}</button>
    : <div className={cls} style={{ clipPath: corte(8) }}>{corpo}</div>;
}
