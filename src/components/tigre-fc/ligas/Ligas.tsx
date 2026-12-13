'use client';
// Minhas ligas: criar, entrar por código e ligas patrocinadas.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import BotaoGoogle from '@/components/tigre-fc/jogador/BotaoGoogle';
import { useAoVoltar } from '@/components/tigre-fc/jogador/useAoVoltar';
import LinkPatrocinadorLiga from '@/components/patrocinio/LinkPatrocinadorLiga';

export type LigaResumo = {
  id: string; nome: string; codigo: string | null; tipo: 'privada' | 'patrocinada'; escudo: string; membros: number;
  patrocinador: { nome: string; logo: string | null; link: string | null; chave: string } | null;
};

type Requisito = { nivelMin: number; nivelAtual: number; patenteMin: string; liberado: boolean; xp: number; xpAlvo: number; xpFalta: number; pct: number };

export const ESCUDOS = ['garra-ouro', 'garra-amarela', 'garra-listrada', 'garra-neon', 'garra-branca', 'garra-fogo'];

export default function Ligas() {
  const router = useRouter();
  const [d, setD] = useState<{ logado: boolean; minhas: LigaResumo[]; patrocinadas: LigaResumo[]; requisito?: Requisito | null } | null>(null);
  const [modo, setModo] = useState<'nada' | 'criar' | 'entrar'>('nada');
  const [nome, setNome] = useState('');
  const [escudo, setEscudo] = useState(ESCUDOS[0]);
  const [codigo, setCodigo] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const [versaoLigas, setVersaoLigas] = useState(0);
  useEffect(() => {
    fetch('/api/tigre-fc/ligas', { cache: 'no-store' }).then((r) => r.json()).then(setD).catch(() => setD((v) => v ?? { logado: false, minhas: [], patrocinadas: [] }));
  }, [versaoLigas]);
  useAoVoltar(() => setVersaoLigas((v) => v + 1));

  async function enviar(corpo: Record<string, string>) {
    setEnviando(true); setMsg(null);
    try {
      const r = await fetch('/api/tigre-fc/ligas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
      const j = await r.json().catch(() => ({}));
      if (j.ok && j.id) { router.push(`/tigre-fc/ligas/${j.id}${corpo.acao === 'criar' ? '?nova=1' : ''}`); return; }
      setMsg(j.motivo ?? 'Não deu certo agora. Tente de novo.');
    } catch { setMsg('Sem conexão. Tente de novo.'); }
    setEnviando(false);
  }

  return (
    <main className="min-h-screen bg-black pb-16 text-white">
      <section className="relative overflow-hidden border-b border-white/10">
        <img src="/tigre-fc/arena-tigre-fc.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black" />
        <div className="relative mx-auto max-w-3xl px-6 py-12 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.45em] text-yellow-500">Tigre FC 2027</p>
          <h1 className="mt-3 text-4xl font-black uppercase italic tracking-tighter md:text-5xl">Ligas</h1>
          <p className="mx-auto mt-3 max-w-lg text-zinc-400">Crie a liga da sua turma, mande o convite no WhatsApp e veja quem entende mais do Tigre.</p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4">
        {!d && <div className="mt-8 h-48 animate-pulse rounded-3xl bg-white/5" />}

        {d && !d.logado && (
          <div className="mt-8 rounded-3xl border border-white/10 bg-zinc-950 p-8 text-center">
            <p className="text-xl font-black uppercase italic">Entre para jogar em ligas</p>
            <BotaoGoogle volta="/tigre-fc/ligas" className="mt-6" />
          </div>
        )}

        {d?.logado && (
          <>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {d.requisito && !d.requisito.liberado ? (
                <div className="rounded-2xl border border-white/10 bg-zinc-950 p-5 text-left">
                  <span className="text-2xl" aria-hidden>🔒</span>
                  <p className="mt-2 font-black uppercase italic">Criar liga</p>
                  <p className="text-xs text-zinc-400">Libera no <b className="text-yellow-400">nível {d.requisito.nivelMin}</b>. Você está no {d.requisito.nivelAtual}.</p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-yellow-600 to-yellow-300" style={{ width: `${d.requisito.pct}%` }} />
                  </div>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-zinc-500">Faltam {d.requisito.xpFalta} XP · <Link href="/tigre-fc/perfil" className="text-yellow-500">ver missões</Link></p>
                </div>
              ) : (
                <button type="button" onClick={() => { setModo(modo === 'criar' ? 'nada' : 'criar'); setMsg(null); }}
                  className={`rounded-2xl border p-5 text-left transition-colors ${modo === 'criar' ? 'border-yellow-500 bg-yellow-500/10' : 'border-white/10 bg-zinc-950 hover:border-yellow-500/50'}`}>
                  <span className="text-2xl" aria-hidden>➕</span>
                  <p className="mt-2 font-black uppercase italic">Criar liga</p>
                  <p className="text-xs text-zinc-400">Você ganha o código de convite.</p>
                </button>
              )}
              <button type="button" onClick={() => { setModo(modo === 'entrar' ? 'nada' : 'entrar'); setMsg(null); }}
                className={`rounded-2xl border p-5 text-left transition-colors ${modo === 'entrar' ? 'border-yellow-500 bg-yellow-500/10' : 'border-white/10 bg-zinc-950 hover:border-yellow-500/50'}`}>
                <span className="text-2xl" aria-hidden>🔑</span>
                <p className="mt-2 font-black uppercase italic">Entrar com código</p>
                <p className="text-xs text-zinc-400">Recebeu um convite? Use aqui.</p>
              </button>
            </div>

            {modo === 'criar' && (
              <form className="mt-4 rounded-2xl border border-white/10 bg-zinc-950 p-5" onSubmit={(e) => { e.preventDefault(); enviar({ acao: 'criar', nome, escudo }); }}>
                <label className="block">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Nome da liga</span>
                  <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={30} placeholder="Ex.: Resenha do Jorjão" required
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-lg font-bold outline-none focus:border-yellow-500" />
                </label>
                <span className="mt-4 block text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Escudo</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ESCUDOS.map((e) => (
                    <button key={e} type="button" onClick={() => setEscudo(e)} aria-pressed={escudo === e} aria-label={e}
                      className={`rounded-xl p-0.5 ${escudo === e ? 'ring-2 ring-yellow-400' : 'opacity-70'}`}>
                      <img src={`/tigre-fc/avatares/${e}.webp`} alt="" className="h-12 w-12 rounded-lg" />
                    </button>
                  ))}
                </div>
                <button disabled={enviando} className="mt-5 w-full rounded-xl bg-yellow-500 py-4 text-[12px] font-black uppercase tracking-widest text-black disabled:opacity-60">
                  {enviando ? 'Criando…' : 'Criar liga'}
                </button>
              </form>
            )}

            {modo === 'entrar' && (
              <form className="mt-4 rounded-2xl border border-white/10 bg-zinc-950 p-5" onSubmit={(e) => { e.preventDefault(); enviar({ acao: 'entrar', codigo }); }}>
                <label className="block">
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Código de convite</span>
                  <input value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} maxLength={8} placeholder="ABC123" required autoCapitalize="characters"
                    className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 text-center text-2xl font-black tracking-[0.4em] outline-none focus:border-yellow-500" />
                </label>
                <button disabled={enviando} className="mt-5 w-full rounded-xl bg-yellow-500 py-4 text-[12px] font-black uppercase tracking-widest text-black disabled:opacity-60">
                  {enviando ? 'Entrando…' : 'Entrar na liga'}
                </button>
              </form>
            )}

            {msg && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{msg}</p>}

            <h2 className="mt-10 text-xl font-black uppercase italic">Minhas ligas</h2>
            {d.minhas.length === 0
              ? <p className="mt-3 text-zinc-500">Você ainda não está em nenhuma liga.</p>
              : <ul className="mt-4 space-y-3">{d.minhas.map((l) => <CardLiga key={l.id} l={l} />)}</ul>}
          </>
        )}

        {d && d.patrocinadas.length > 0 && (
          <>
            <h2 className="mt-10 text-xl font-black uppercase italic">Ligas oficiais</h2>
            <ul className="mt-4 space-y-3">{d.patrocinadas.map((l) => <CardLiga key={l.id} l={l} />)}</ul>
          </>
        )}
      </div>
    </main>
  );
}

function CardLiga({ l }: { l: LigaResumo }) {
  return (
    <li>
      <Link href={`/tigre-fc/ligas/${l.id}`} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-zinc-950 p-4 transition-colors hover:border-yellow-500/50">
        <img src={l.patrocinador?.logo ?? `/tigre-fc/avatares/${l.escudo}.webp`} alt="" className="h-14 w-14 rounded-xl object-cover" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-lg font-black uppercase italic">{l.nome}</span>
          <span className="text-xs text-zinc-500">{l.membros} {l.membros === 1 ? 'torcedor' : 'torcedores'}{l.patrocinador && <> · apresentada por <LinkPatrocinadorLiga p={l.patrocinador} soTexto /></>}</span>
        </span>
        <span className="text-yellow-500" aria-hidden>→</span>
      </Link>
    </li>
  );
}
