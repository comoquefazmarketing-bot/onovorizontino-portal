'use client';
// Sala de Reunião do escritório: atas da Reunião Executiva (diárias, de pauta quente e convocadas) e a mesa ao vivo.
import { useCallback, useEffect, useRef, useState } from 'react';
import { CONVIDADOS, GATILHOS, LIDERES, MESA, RODADAS, type Fala, type LiderId, type Reuniao } from '@/data/board-lideres';

/** Quem não está na mesa (nome novo com a página antiga aberta, ata velha) aparece como "Equipe" em vez de derrubar a tela. */
const lider = (id: unknown): { nome: string; cargo: string; cor: string } => MESA.find((l) => l.id === id) ?? { nome: 'Equipe', cargo: '', cor: '#71717A' };
const texto = (v: unknown) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '');
const itens = <T,>(v: unknown) => (Array.isArray(v) ? v.filter((x) => x !== null && x !== undefined) : []) as T[];
const falaSegura = (f: Partial<Fala>): Fala => ({ lider: f.lider as LiderId, texto: texto(f.texto), rodada: f.rodada });
/** Toda ata passa por aqui antes de ir para a tela: campo que faltar vira vazio. */
const ataSegura = (r: Partial<Reuniao>): Reuniao => ({
  id: texto(r.id), gatilho: r.gatilho as Reuniao['gatilho'], tema: texto(r.tema) || 'Reunião sem título', resumo: texto(r.resumo), lida: !!r.lida, em: texto(r.em),
  falas: itens<Partial<Fala>>(r.falas).map(falaSegura), dados: itens<unknown>(r.dados).map(texto).filter(Boolean),
  ideias: itens<Partial<Reuniao['ideias'][number]>>(r.ideias).map((i, n) => ({ ...i, id: texto(i.id) || `i${n + 1}`, titulo: texto(i.titulo), descricao: texto(i.descricao), tipo: texto(i.tipo), lider: i.lider as LiderId })),
});
const atasSeguras = (v: unknown) => itens<Partial<Reuniao>>(v).map(ataSegura).filter((r) => r.id);
const quando = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? 'sem data' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }); };
type AoVivo = { falas: Fala[]; estado: string };

export default function SalaReuniao({ demo, aoMudar, aoAprovar, reunir }: { demo: boolean; aoMudar: (naoLidas: number) => void; aoAprovar: () => void; reunir: (sim: boolean) => void }) {
  const [atas, setAtas] = useState<Reuniao[] | null>(null);
  const [naoLidas, setNaoLidas] = useState(0);
  const [aberta, setAberta] = useState<string | null>(null);
  const [tema, setTema] = useState('');
  const [vivo, setVivo] = useState<AoVivo | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; t: string } | null>(null);
  const [aprovando, setAprovando] = useState('');
  const montado = useRef(true);
  const mudar = useRef(aoMudar); mudar.current = aoMudar;

  const contar = (n: number) => { setNaoLidas(n); mudar.current(n); };
  const ler = useCallback(async () => {
    try {
      const d = await fetch('/api/admin/board-meeting', { cache: 'no-store' }).then((r) => r.json());
      if (!montado.current) return;
      if (d.ok) { const n = Number(d.naoLidas) || 0; setAtas(atasSeguras(d.reunioes)); setNaoLidas(n); mudar.current(n); } else { setAtas((a) => a ?? []); setAviso({ ok: false, t: d.motivo ?? 'Não consegui ler as atas.' }); }
    } catch { if (montado.current) { setAtas((a) => a ?? []); setAviso({ ok: false, t: 'Não consegui ler as atas agora.' }); } }
  }, []);
  useEffect(() => { montado.current = true; if (demo) setAtas([]); else ler(); return () => { montado.current = false; }; }, [demo, ler]);

  function abrir(r: Reuniao) {
    setAberta(aberta === r.id ? null : r.id);
    if (r.lida) return;
    fetch('/api/admin/board-meeting', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: r.id, acao: 'lida' }) }).then((x) => x.json()).then((d) => {
      if (!d.ok || !montado.current) return;
      setAtas((l) => l?.map((x) => (x.id === r.id ? { ...x, lida: true } : x)) ?? l); contar(Math.max(0, naoLidas - 1));
    }).catch(() => undefined);
  }

  async function convocar() {
    if (demo) { setAviso({ ok: false, t: 'Na prévia não há reunião. No site, com o seu login, funciona.' }); return; }
    setAviso(null); setAberta(null); setVivo({ falas: [], estado: 'Chamando os líderes para a mesa…' }); reunir(true);
    let acabou = false;
    try {
      const r = await fetch('/api/admin/board-meeting', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tema }) });
      if (!r.ok || !r.body) throw new Error(((await r.json().catch(() => null)) as { motivo?: string } | null)?.motivo ?? 'A reunião não começou. Tente de novo.');
      const leitor = r.body.getReader(), dec = new TextDecoder();
      let resto = '';
      for (;;) {
        const { done, value } = await leitor.read();
        if (done) break;
        resto += dec.decode(value, { stream: true });
        const partes = resto.split('\n\n'); resto = partes.pop() ?? '';
        for (const p of partes) {
          if (!p.startsWith('data: ')) continue;
          let e; try { e = JSON.parse(p.slice(6)); } catch { continue; }
          if (!e) continue;
          if (!montado.current) continue;
          if (e.tipo === 'pensando') setVivo((v) => v && { ...v, estado: `${lider(e.lider).nome} está com a palavra…` });
          else if (e.tipo === 'rodada') setVivo((v) => v && { ...v, estado: ['Os pitches vão começar…', 'Os líderes estão debatendo…', 'A mesa está escrevendo a ata final…'][e.n - 1] ?? v.estado });
          else if (e.tipo === 'fala' && e.fala) setVivo((v) => v && { ...v, falas: [...v.falas, falaSegura(e.fala)] });
          else if (e.tipo === 'erro') { acabou = true; setAviso({ ok: false, t: texto(e.motivo) || 'A reunião parou. Tente de novo.' }); }
          else if (e.tipo === 'fim' && e.reuniao) { acabou = true; const nova = ataSegura(e.reuniao); setAtas((l) => [nova, ...(l ?? [])]); setAberta(nova.id); setTema(''); }
        }
      }
      if (!acabou) throw new Error('A transmissão caiu. Se a reunião terminar, a ata aparece aqui.');
    } catch (e) { if (montado.current) { setAviso({ ok: false, t: String((e as Error).message) }); ler(); } }
    if (montado.current) { setVivo(null); reunir(false); }
  }

  async function aprovar(r: Reuniao, ideia: string) {
    setAprovando(r.id + ideia); setAviso(null);
    try {
      const d = await fetch('/api/admin/board-meeting', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: r.id, acao: 'aprovar', ideia }) }).then((x) => x.json());
      setAviso({ ok: d.ok, t: d.ok ? d.texto : d.motivo ?? 'Não consegui aprovar.' });
      if (d.ok) { setAtas((l) => l?.map((x) => (x.id === r.id ? { ...x, ideias: x.ideias.map((i) => (i.id === ideia ? { ...i, execucao: true } : i)) } : x)) ?? l); aoAprovar(); }
    } catch { setAviso({ ok: false, t: 'Não consegui aprovar agora. Tente de novo.' }); } finally { setAprovando(''); }
  }

  return (
    <>
      <p className="text-xs font-black text-yellow-700">Mesa redonda dos líderes</p>
      <h2 className="text-2xl font-black uppercase italic">Reunião Geral</h2>
      <ul className="mt-3 grid grid-cols-2 gap-2 text-xs">{LIDERES.map((l) => <li key={l.id} className="flex items-center gap-2"><i aria-hidden className="h-3 w-3 shrink-0 rounded-full" style={{ background: l.cor }} /><span><b>{l.nome}</b><br />{l.cargo}</span></li>)}</ul>

      <p className="mt-3 text-xs text-zinc-600">No debate também entram especialistas: {CONVIDADOS.map((c) => c.nome).join(', ')}. Victor (CFO) valida o custo e o retorno antes da ata.</p>

      <form className="mt-4" onSubmit={(e) => { e.preventDefault(); if (!vivo) convocar(); }}>
        <label className="text-xs font-bold">Pauta (opcional)
          <input value={tema} onChange={(e) => setTema(e.target.value)} maxLength={200} disabled={!!vivo} placeholder="Ex.: Ideias pós-coletiva no Jorjão" className="mt-1 w-full rounded-xl border-2 border-black px-3 py-2 text-base font-normal" /></label>
        <button type="submit" disabled={!!vivo} className="mt-2 min-h-12 w-full rounded-xl bg-black px-4 py-3 text-sm font-black text-yellow-300 disabled:opacity-60">{vivo ? 'Reunião em andamento…' : 'Iniciar Debate Agora'}</button>
      </form>
      {aviso && <p role={aviso.ok ? 'status' : 'alert'} className={`mt-3 text-sm font-bold ${aviso.ok ? 'text-green-800' : 'text-red-700'}`}>{aviso.t}</p>}

      {vivo && <section className="mt-4 rounded-2xl border-2 border-black p-4" aria-live="polite"><h3 className="font-black">Ao vivo</h3><Dialogo falas={vivo.falas} /><p className="mt-3 text-sm font-bold text-zinc-600 motion-safe:animate-pulse">{vivo.estado}</p></section>}

      <h3 className="mt-6 font-black">Atas{naoLidas ? ` · ${naoLidas} nova${naoLidas > 1 ? 's' : ''}` : ''}</h3>
      {!atas ? <p className="mt-2 text-sm text-zinc-600">Abrindo as atas…</p> : !atas.length ? <p className="mt-2 text-sm text-zinc-600">Nenhuma ata ainda. A diária acontece às 9h; matéria nova ou alerta de reforço também reúne a mesa.</p> : (
        <ul className="mt-2 space-y-2">{atas.map((r) => (
          <li key={r.id} className={`rounded-2xl border-2 ${r.lida ? 'border-zinc-300' : 'border-green-600 bg-green-50'}`}>
            <button type="button" aria-expanded={aberta === r.id} onClick={() => abrir(r)} className="w-full p-3 text-left">
              <span className="text-xs text-zinc-600">{!r.lida && <b className="text-green-800">Nova · </b>}{GATILHOS[r.gatilho] ?? 'Reunião'} · {quando(r.em)}</span>
              <span className="block font-black leading-snug">{r.tema}</span>
            </button>
            {aberta === r.id && (
              <div className="border-t border-zinc-200 p-3">
                {r.resumo && <p className="text-sm">{r.resumo}</p>}
                <h4 className="mt-4 text-sm font-black">Ideias aprovadas pela mesa</h4>
                <ul className="mt-2 space-y-3">{r.ideias.map((i) => (
                  <li key={i.id} className="rounded-xl bg-zinc-100 p-3 text-sm"><b>{i.titulo}</b><p className="mt-1">{i.descricao}</p><p className="mt-1 text-xs text-zinc-600">{lider(i.lider).nome} · {i.tipo}</p>
                    {i.execucao ? (i.despachadoPor
                      ? <p className="mt-2 inline-block rounded-full bg-green-600 px-3 py-1 text-xs font-black text-white">✓ Despachado por Guto &amp; Helena → {i.executor ?? 'Equipe'}</p>
                      : <p className="mt-2 text-xs font-black text-green-800">✓ Aprovada para execução, no quadro de tarefas</p>)
                      : <>{i.consenso && <p className="mt-2 text-xs font-bold text-red-700">{i.consenso === 'ceo' ? 'Impacto financeiro ou contrato: precisa do seu ok.' : 'Vetada por Guto e Helena: só sai com o seu ok.'}</p>}<button type="button" disabled={!!aprovando} onClick={() => aprovar(r, i.id)} className="mt-2 min-h-11 w-full rounded-xl border-2 border-black bg-yellow-400 px-3 py-2 text-xs font-black text-black disabled:opacity-60">{aprovando === r.id + i.id ? 'Aprovando…' : 'Marcar Ideia como Aprovada para Execução'}</button></>}
                  </li>))}</ul>
                <h4 className="mt-4 text-sm font-black">Diálogo completo</h4><Dialogo falas={r.falas} />
                <details className="mt-4 text-xs text-zinc-600"><summary className="cursor-pointer font-bold">Dados reais usados na reunião</summary><ul className="mt-2 list-disc space-y-1 pl-4">{r.dados.map((d, i) => <li key={i}>{d}</li>)}</ul></details>
              </div>
            )}
          </li>))}</ul>
      )}
      <p className="mt-4 text-xs text-zinc-600">Conversa escrita por IA com os números do portal. Nada é publicado sem a sua aprovação.</p>
    </>
  );
}

function Dialogo({ falas }: { falas: Fala[] }) {
  return <ol className="mt-2 space-y-3">{falas.map((f, i) => { const l = lider(f.lider); return (
    <li key={i} className="flex flex-wrap gap-2 text-sm">{f.rodada && f.rodada !== falas[i - 1]?.rodada && <h5 className="mt-2 w-full rounded-lg bg-black px-3 py-1.5 text-xs font-black text-yellow-300">Rodada {f.rodada} · {RODADAS[f.rodada - 1] ?? ''}</h5>}<i aria-hidden className="mt-1.5 h-3 w-3 shrink-0 rounded-full" style={{ background: l.cor }} /><p className="min-w-0 flex-1"><b>{l.nome}</b> <span className="text-xs text-zinc-600">{l.cargo}</span><br />{f.texto}</p></li>); })}</ol>;
}
