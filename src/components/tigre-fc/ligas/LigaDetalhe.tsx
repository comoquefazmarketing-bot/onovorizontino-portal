'use client';
// Uma liga: ranking dos membros, convite (código, link, WhatsApp) e opções do dono.
import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Avatar from '@/components/tigre-fc/jogador/Avatar';
import BotaoGoogle from '@/components/tigre-fc/jogador/BotaoGoogle';
import BotaoDenunciar from '@/components/tigre-fc/jogador/BotaoDenunciar';
import { ESCUDOS, type LigaResumo } from './Ligas';
import { useAoVoltar } from '@/components/tigre-fc/jogador/useAoVoltar';

type Linha = { posicao: number; id: string; nome: string; avatar: string | null; pontos: number; rodadas: number; exatos: number; xp?: number };
type Resp = { liga: (LigaResumo & { donoId: string | null }) | null; ranking: Linha[]; eu: string | null; souMembro: boolean; souDono: boolean; erro?: string };

export default function LigaDetalhe({ id, nova }: { id: string; nova?: boolean }) {
  const router = useRouter();
  const [d, setD] = useState<Resp | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState('');
  const [escudo, setEscudo] = useState('');
  const [versao, setVersao] = useState(0);
  const editandoRef = useRef(false);

  useEffect(() => {
    fetch(`/api/tigre-fc/ligas/${id}`, { cache: 'no-store' }).then((r) => r.json()).then((j: Resp) => {
      setD(j); if (j.liga && !editandoRef.current) { setNome(j.liga.nome); setEscudo(j.liga.escudo); }
    }).catch(() => setD((v) => v ?? { liga: null, ranking: [], eu: null, souMembro: false, souDono: false, erro: 'rede' }));
  }, [id, versao]);
  editandoRef.current = editando;
  useAoVoltar(() => { if (!editandoRef.current) setVersao((v) => v + 1); });

  if (!d) return <Tela><div className="h-72 animate-pulse rounded-3xl bg-white/5" /></Tela>;
  if (!d.liga) return <Tela><p className="text-center text-zinc-400">Liga não encontrada.</p><p className="mt-4 text-center"><Link href="/tigre-fc/ligas" className="text-yellow-500">← Minhas ligas</Link></p></Tela>;

  const liga = d.liga;
  const link = typeof window !== 'undefined' && liga.codigo ? `${window.location.origin}/tigre-fc/ligas/entrar/${liga.codigo}` : '';
  const zap = `https://wa.me/?text=${encodeURIComponent(`Entra na minha liga "${liga.nome}" no Tigre FC, o fantasy do FURIA Novorizontino! 🐯\n${link}`)}`;
  const temPontos = d.ranking.some((r) => r.rodadas > 0);

  async function acao(corpo: Record<string, string>) {
    const r = await fetch(`/api/tigre-fc/ligas/${id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    return r.json().catch(() => ({}));
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(link); setCopiado(true); setTimeout(() => setCopiado(false), 2000); } catch { /* sem permissão */ }
  }

  return (
    <Tela>
      <Link href="/tigre-fc/ligas" className="text-[11px] font-black uppercase tracking-widest text-zinc-500 hover:text-white">← Minhas ligas</Link>

      <section className="mt-4 flex items-center gap-5 rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 to-black p-6">
        <img src={liga.patrocinador?.logo ?? `/tigre-fc/avatares/${liga.escudo}.webp`} alt="" className="h-20 w-20 rounded-2xl object-cover shadow-[0_0_30px_rgba(245,196,0,.25)]" />
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[0.35em] text-yellow-500">{liga.tipo === 'patrocinada' ? 'Liga oficial' : 'Liga privada'}</p>
          <h1 className="truncate text-3xl font-black uppercase italic tracking-tighter">{liga.nome}</h1>
          <p className="text-sm text-zinc-400">{liga.membros} {liga.membros === 1 ? 'torcedor' : 'torcedores'}</p>
          {liga.patrocinador && (
            <p className="mt-1 text-xs text-zinc-400">Apresentada por {liga.patrocinador.link
              ? <a href={liga.patrocinador.link} target="_blank" rel="noopener noreferrer sponsored" className="font-bold text-yellow-500">{liga.patrocinador.nome}</a>
              : <b className="text-white">{liga.patrocinador.nome}</b>}</p>
          )}
        </div>
      </section>

      {/* Convite */}
      {liga.codigo && (d.souMembro || liga.tipo === 'patrocinada') && (
        <section className={`mt-4 rounded-3xl border p-5 ${nova ? 'border-yellow-500 bg-yellow-500/10' : 'border-white/10 bg-zinc-950'}`}>
          {nova && <p className="mb-3 font-black uppercase italic text-yellow-400">Liga criada! Agora chame a turma 👇</p>}
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Código</p>
              <p className="text-3xl font-black tracking-[0.3em] text-white">{liga.codigo}</p>
            </div>
            <span className="flex-1" />
            <a href={zap} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#25D366] px-5 py-3 text-[11px] font-black uppercase tracking-widest text-black">Convidar no WhatsApp</a>
            <button type="button" onClick={copiar} className="rounded-xl border border-white/20 px-5 py-3 text-[11px] font-black uppercase tracking-widest">{copiado ? 'Link copiado ✓' : 'Copiar link'}</button>
          </div>
        </section>
      )}

      {!d.eu && (
        <section className="mt-4 rounded-3xl border border-white/10 bg-zinc-950 p-6 text-center">
          <p className="font-black uppercase italic">Entre para participar</p>
          <BotaoGoogle volta={`/tigre-fc/ligas/${id}`} className="mt-4" />
        </section>
      )}
      {d.eu && !d.souMembro && liga.tipo === 'patrocinada' && liga.codigo && (
        <button type="button" className="mt-4 w-full rounded-xl bg-yellow-500 py-4 text-[12px] font-black uppercase tracking-widest text-black"
          onClick={async () => { await fetch('/api/tigre-fc/ligas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'entrar', codigo: liga.codigo }) }); setVersao((v) => v + 1); }}>
          Entrar nesta liga
        </button>
      )}

      {/* Ranking */}
      <section className="mt-6">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-black uppercase italic">Classificação</h2>
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{temPontos ? 'Pontos das rodadas' : 'Pré-temporada · por XP'}</span>
        </div>
        <ol className="mt-4 divide-y divide-white/5 overflow-hidden rounded-3xl border border-white/10 bg-zinc-950">
          {d.ranking.map((r) => (
            <li key={r.id} className={`flex items-center gap-4 px-4 py-3 ${r.id === d.eu ? 'bg-yellow-500/10' : ''}`}>
              <span className={`w-8 text-center font-black ${r.posicao <= 3 ? 'text-yellow-500' : 'text-zinc-500'}`}>{r.posicao <= 3 ? ['🥇', '🥈', '🥉'][r.posicao - 1] : r.posicao}</span>
              <Avatar src={r.avatar} nome={r.nome} tamanho={36} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-black">{r.nome}{r.id === liga.donoId ? ' 👑' : ''}</span>
                <span className="text-[10px] uppercase tracking-widest text-zinc-500">{r.rodadas} rodadas · {r.exatos} placares cravados</span>
              </span>
              <BotaoDenunciar id={r.id} nome={r.nome} meuId={d.eu} />
              <span className="text-right font-black text-yellow-500">{temPontos ? `${r.pontos} pts` : `${(r.xp ?? 0).toLocaleString('pt-BR')} XP`}</span>
              {d.souDono && r.id !== d.eu && liga.tipo === 'privada' && (
                <button type="button" aria-label={`Remover ${r.nome}`} className="text-zinc-600 hover:text-red-400"
                  onClick={async () => { if (confirm(`Remover ${r.nome} da liga?`)) { await acao({ acao: 'editar', removerMembro: r.id }); setVersao((v) => v + 1); } }}>×</button>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Dono e saída */}
      {d.souDono && liga.tipo === 'privada' && (
        <section className="mt-6 rounded-3xl border border-white/10 bg-zinc-950 p-5">
          <button type="button" onClick={() => setEditando(!editando)} className="text-[11px] font-black uppercase tracking-widest text-zinc-300">⚙️ Editar liga</button>
          {editando && (
            <form className="mt-4" onSubmit={async (e) => { e.preventDefault(); await acao({ acao: 'editar', nome, escudo }); setEditando(false); setVersao((v) => v + 1); }}>
              <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={30}
                className="w-full rounded-xl border border-white/10 bg-black px-4 py-3 font-bold outline-none focus:border-yellow-500" />
              <div className="mt-3 flex flex-wrap gap-2">
                {ESCUDOS.map((e) => (
                  <button key={e} type="button" onClick={() => setEscudo(e)} aria-pressed={escudo === e} aria-label={e} className={`rounded-xl p-0.5 ${escudo === e ? 'ring-2 ring-yellow-400' : 'opacity-70'}`}>
                    <img src={`/tigre-fc/avatares/${e}.webp`} alt="" className="h-10 w-10 rounded-lg" />
                  </button>
                ))}
              </div>
              <button className="mt-4 rounded-xl bg-yellow-500 px-6 py-3 text-[11px] font-black uppercase tracking-widest text-black">Salvar</button>
            </form>
          )}
        </section>
      )}
      {d.souMembro && (
        <p className="mt-8 text-center">
          <button type="button" className="text-xs font-bold uppercase tracking-widest text-zinc-600 hover:text-red-400"
            onClick={async () => { if (confirm(d.souDono ? 'Sair da liga? Ela passa para o membro mais antigo.' : 'Sair desta liga?')) { await acao({ acao: 'sair' }); router.push('/tigre-fc/ligas'); } }}>
            Sair da liga
          </button>
        </p>
      )}
    </Tela>
  );
}

function Tela({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-black text-white"><div className="mx-auto max-w-3xl px-4 py-8">{children}</div></main>;
}
