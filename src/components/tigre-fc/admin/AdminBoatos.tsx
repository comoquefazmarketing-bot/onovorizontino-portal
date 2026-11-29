'use client';
// Admin do Vem ou Não Vem?: publicar boato (sempre com fonte), buscar foto e encerrar (veio / não veio / cancelar).
import { useCallback, useEffect, useState } from 'react';

type Boato = { id: string; jogador: string; posicao: string; clube: string; fonteNome: string; status: string; vem: number; naoVem: number; aberto: boolean };
type Foto = { nome: string; clube: string; posicao: string; foto?: string };
const POS = ['ATA', 'MEI', 'VOL', 'LAT', 'ZAG', 'GOL'];

export default function AdminBoatos({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [lista, setLista] = useState<Boato[]>([]);
  const [f, setF] = useState({ jogador: '', posicao: 'ATA', clube: '', fonteNome: '', fonteUrl: '', foto: '', prazo: '' });
  const [fotos, setFotos] = useState<Foto[]>([]);

  const carregar = useCallback(() => {
    fetch('/api/tigre-fc/boatos', { cache: 'no-store' }).then((r) => r.json()).then((d) => setLista(d.boatos ?? [])).catch(() => null);
  }, []);
  useEffect(() => { carregar(); }, [carregar]);

  async function post(corpo: Record<string, unknown>) {
    const r = await fetch('/api/tigre-fc/boatos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
    const d = await r.json().catch(() => ({}));
    if (!d.ok) throw new Error(d.motivo ?? 'Falhou');
    return d;
  }

  async function buscarFoto() {
    if (f.jogador.trim().length < 3) return;
    const d = await fetch(`/api/tigre-fc/buscar-jogador?q=${encodeURIComponent(f.jogador)}`).then((r) => r.json()).catch(() => ({ resultados: [] }));
    setFotos((d.resultados ?? []).filter((x: Foto) => x.foto).slice(0, 8));
  }

  async function criar(e: React.FormEvent) {
    e.preventDefault();
    try {
      await post({ acao: 'criar', ...f, prazo: f.prazo ? new Date(f.prazo).toISOString() : '' });
      avisar(true, `Boato publicado: ${f.jogador}.`);
      setF({ jogador: '', posicao: 'ATA', clube: '', fonteNome: '', fonteUrl: '', foto: '', prazo: '' }); setFotos([]); carregar();
    } catch (er) { avisar(false, (er as Error).message); }
  }

  async function resolver(b: Boato, status: string) {
    const rot = status === 'fechou' ? 'VEIO (contratação confirmada)' : status === 'nao_fechou' ? 'NÃO VEIO' : 'CANCELAR (sem pontos)';
    if (!confirm(`${b.jogador}: marcar como ${rot}?`)) return;
    try {
      const d = await post({ acao: 'resolver', id: b.id, status });
      avisar(true, status === 'cancelado' ? 'Boato cancelado.' : `Encerrado. ${d.acertaram} torcedores acertaram e ganharam +25 XP.`);
      carregar();
    } catch (er) { avisar(false, (er as Error).message); }
  }

  const campo = 'w-full rounded-xl border border-white/15 bg-black px-3 py-3 text-sm';
  return (
    <section className="mt-8 rounded-2xl border border-white/10 bg-zinc-950 p-4">
      <h2 className="text-sm font-black uppercase tracking-widest text-yellow-500">Vem ou Não Vem? · Boatos do mercado</h2>
      <p className="mt-1 text-xs text-zinc-500">Publique só boato com fonte (veículo ou jornalista). A torcida crava e, quando fechar ou cair, quem acertou ganha XP.</p>
      <form onSubmit={criar} className="mt-4 grid gap-2 sm:grid-cols-2">
        <div className="flex gap-2 sm:col-span-2">
          <input className={campo} placeholder="Jogador" value={f.jogador} onChange={(e) => setF({ ...f, jogador: e.target.value })} required />
          <button type="button" onClick={buscarFoto} className="shrink-0 rounded-xl border border-white/20 px-4 text-xs font-black uppercase">🔎 Foto</button>
        </div>
        {fotos.length > 0 && (
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            {fotos.map((x) => (
              <button key={x.foto} type="button" onClick={() => setF({ ...f, foto: x.foto!, clube: f.clube || x.clube })}
                className={`flex items-center gap-2 rounded-xl border p-1 pr-3 text-left text-xs ${f.foto === x.foto ? 'border-yellow-500' : 'border-white/10'}`}>
                <img src={x.foto} alt="" className="h-10 w-10 rounded-lg object-cover" /><span>{x.nome}<br /><span className="text-zinc-500">{x.clube}</span></span>
              </button>
            ))}
          </div>
        )}
        <select className={campo} value={f.posicao} onChange={(e) => setF({ ...f, posicao: e.target.value })}>{POS.map((p) => <option key={p}>{p}</option>)}</select>
        <input className={campo} placeholder="Clube atual" value={f.clube} onChange={(e) => setF({ ...f, clube: e.target.value })} required />
        <input className={campo} placeholder="Fonte (ex.: ge, jornalista X)" value={f.fonteNome} onChange={(e) => setF({ ...f, fonteNome: e.target.value })} required />
        <input className={campo} placeholder="Link da fonte (https://…)" value={f.fonteUrl} onChange={(e) => setF({ ...f, fonteUrl: e.target.value })} />
        <label className="text-xs text-zinc-400 sm:col-span-2">Palpites até (opcional)
          <input type="datetime-local" className={`${campo} mt-1`} value={f.prazo} onChange={(e) => setF({ ...f, prazo: e.target.value })} />
        </label>
        <button className="rounded-xl bg-yellow-500 py-3 text-xs font-black uppercase tracking-widest text-black sm:col-span-2">Publicar boato</button>
      </form>

      <ul className="mt-5 space-y-2">
        {lista.map((b) => (
          <li key={b.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 p-3 text-sm">
            <b className="font-black uppercase">{b.jogador}</b><span className="text-zinc-500">{b.posicao} · {b.clube} · {b.fonteNome}</span>
            <span className="text-xs text-zinc-400">{b.vem} vem / {b.naoVem} não vem</span>
            <span className="flex-1" />
            {b.status === 'aberto' ? (
              <>
                <button type="button" onClick={() => resolver(b, 'fechou')} className="rounded-lg bg-green-500 px-3 py-2 text-[10px] font-black uppercase text-black">Veio</button>
                <button type="button" onClick={() => resolver(b, 'nao_fechou')} className="rounded-lg bg-red-500 px-3 py-2 text-[10px] font-black uppercase">Não veio</button>
                <button type="button" onClick={() => resolver(b, 'cancelado')} className="rounded-lg border border-white/20 px-3 py-2 text-[10px] font-black uppercase">Cancelar</button>
              </>
            ) : <span className="text-[10px] font-black uppercase text-zinc-500">{b.status === 'fechou' ? 'Veio' : 'Não veio'}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
