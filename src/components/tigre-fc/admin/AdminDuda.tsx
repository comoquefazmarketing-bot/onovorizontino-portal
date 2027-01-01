'use client';
// Painel da Duda: tudo funciona sozinho; aqui é só para acompanhar e, se quiser, intervir.
import { useCallback, useEffect, useState } from 'react';
import { ELENCO_2027 } from '@/data/tigre-fc-2027';

type Alerta = { chave: string; nivel: 'critico' | 'atencao' | 'info'; texto: string; acao?: string | null; desde?: string; em?: string };
type Msg = { id: number; texto: string; resposta: string | null; respondidoPor: string | null; status: string; categoria: string | null; avaliacao: number | null; criadoEm: string; quem: string | null; resumo: string | null; prioridade: string | null; rascunho?: string | null };
type Painel = {
  config: { ia: boolean; provedor?: string | null; whatsapp: boolean; push: boolean; redis: boolean };
  alertas: Alerta[]; resolvidos: Alerta[];
  ultimo: { t: string; correcoes: string[]; respondidas: number } | null;
  resumo: { t: string; texto: string } | null;
  boletim?: { t: string; titulo: string; texto: string } | null;
  pendentesElenco: { partida: string; nome: string; numero: number | null }[];
  pausas?: { alvo: string; por: string; em: string }[];
  caixa: { contagem: Record<string, number>; mensagens: Msg[] };
};

const COR = { critico: 'border-red-500/50 bg-red-500/10 text-red-200', atencao: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-100', info: 'border-white/10 bg-white/[.03] text-zinc-300' };
const ICONE = { critico: '🚨', atencao: '⚠️', info: 'ℹ️' };
const STATUS: Record<string, string> = { pendente: 'Pendente', respondido: 'Respondido', escalado: 'Conferir', moderacao: 'Moderação', resolvido: 'Resolvido' };
const fmt = (iso?: string) => (iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }) : '');

export default function AdminDuda({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [p, setP] = useState<Painel | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [filtro, setFiltro] = useState<'conferir' | 'todas'>('conferir');
  const [rasc, setRasc] = useState<Record<number, string>>({});
  const [alias, setAlias] = useState<Record<string, string>>({});

  const carregar = useCallback(() => {
    fetch('/api/tigre-fc/duda', { cache: 'no-store' }).then((r) => r.json()).then((d) => d.ok && setP(d)).catch(() => null);
  }, []);
  useEffect(() => { carregar(); const t = setInterval(carregar, 60_000); return () => clearInterval(t); }, [carregar]);

  async function acao(corpo: Record<string, unknown>, ok: string) {
    setOcupado(true);
    try {
      const r = await fetch('/api/tigre-fc/duda', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }).then((x) => x.json());
      avisar(r.ok !== false, r.ok !== false ? ok : r.motivo ?? 'Falhou.');
      carregar();
      return r;
    } catch { avisar(false, 'Falhou.'); } finally { setOcupado(false); }
  }

  const msgs = (p?.caixa.mensagens ?? []).filter((m) => filtro === 'todas' || ['escalado', 'pendente', 'moderacao'].includes(m.status));
  const c = p?.caixa.contagem ?? {};
  const pausa = p?.pausas?.[0];

  return (
    <section className="mt-6 rounded-2xl border border-cyan-400/30 bg-cyan-400/[.04] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-black uppercase tracking-widest text-cyan-300">🐯 Duda · operação e suporte</h2>
        <span className="flex flex-wrap gap-2">
          <button type="button" disabled={ocupado} onClick={() => acao({ acao: 'resumo' }, 'Resumo enviado para você.')} className="rounded-xl border border-white/20 px-4 py-2 text-[11px] font-black uppercase disabled:opacity-50">Resumo agora</button>
          <button type="button" disabled={ocupado} onClick={() => acao({ acao: 'rodar' }, 'Duda rodou.')} className="rounded-xl border border-white/20 px-4 py-2 text-[11px] font-black uppercase disabled:opacity-50">{ocupado ? '…' : 'Rodar agora'}</button>
        </span>
      </div>
      <p className="mt-1 text-xs text-zinc-400">Tudo aqui roda sozinho a cada ~10 min. Você recebe no sino/celular{p?.config.whatsapp ? ' e no WhatsApp' : ''} só o que importa.</p>

      {p && (
        <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-black uppercase tracking-widest">
          {([['ia', 'IA nas respostas'], ['whatsapp', 'WhatsApp'], ['push', 'Notificações'], ['redis', 'Redis']] as const).map(([k, r]) => (
            <span key={k} className={`rounded-md border px-2 py-1 ${p.config[k] ? 'border-green-500/40 text-green-300' : 'border-white/15 text-zinc-500'}`}>{p.config[k] ? '●' : '○'} {r}{k === 'ia' && p.config.provedor ? ` (${p.config.provedor})` : ''}</span>
          ))}
          {p.ultimo && <span className="rounded-md border border-white/10 px-2 py-1 text-zinc-400">Última ronda {fmt(p.ultimo.t)}</span>}
        </div>
      )}

      {/* Interruptor geral da rede de agentes */}
      {p && (
        <div className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-sm ${pausa ? 'border-red-500/50 bg-red-500/10 text-red-200' : 'border-white/10 text-zinc-300'}`}>
          <span>{pausa ? <><b>⏸️ Rede pausada</b> ({p.pausas!.map((x) => x.alvo).join(', ')}) desde {fmt(pausa.em)}. Nada sai para a torcida; os alertas para você continuam.</>
            : 'Envios ligados: X, e-mail, notificações, matéria de resultado, atendimento e Instagram (se ligado).'}</span>
          <button type="button" disabled={ocupado} onClick={() => {
            if (pausa && !window.confirm('Religar todos os envios da rede?')) return;
            acao({ acao: pausa ? 'retomar' : 'pausar', alvo: 'tudo' }, pausa ? 'Rede religada.' : 'Tudo pausado.');
          }} className={`rounded-xl px-4 py-2 text-[11px] font-black uppercase disabled:opacity-50 ${pausa ? 'border border-white/30' : 'bg-red-600 text-white'}`}>{pausa ? 'Religar' : 'Pausar tudo'}</button>
        </div>
      )}

      {/* Alertas */}
      <div className="mt-4 space-y-2">
        {!p ? <p className="text-sm text-zinc-500">Carregando…</p> : !p.alertas.length ? (
          <p className="rounded-xl border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-200">🟢 Nenhum alerta aberto. Tudo funcionando.</p>
        ) : p.alertas.map((a) => (
          <div key={a.chave} className={`rounded-xl border p-3 text-sm ${COR[a.nivel]}`}>
            <p><b>{ICONE[a.nivel]}</b> {a.texto} <span className="text-[10px] opacity-60">desde {fmt(a.desde)}</span></p>
            {a.acao && <p className="mt-1 text-xs opacity-80">➡️ {a.acao}</p>}
          </div>
        ))}
        {!!p?.ultimo?.correcoes?.length && <p className="text-xs text-zinc-400">🔧 Última correção automática: {p.ultimo.correcoes.join('; ')}</p>}
        {!!p?.resolvidos.length && (
          <details className="text-xs text-zinc-500"><summary className="cursor-pointer">Resolvidos sozinhos (3 dias): {p.resolvidos.length}</summary>
            <ul className="mt-2 space-y-1">{p.resolvidos.map((a) => <li key={a.chave + a.em}>✅ {fmt(a.em)} · {a.texto}</li>)}</ul>
          </details>
        )}
      </div>

      {/* Jogadores que a ESPN escreveu diferente e a Duda não teve certeza */}
      {!!p?.pendentesElenco.length && (
        <div className="mt-4 rounded-xl border border-yellow-500/30 p-3">
          <p className="text-xs font-black uppercase tracking-widest text-yellow-400">Associar nome da ESPN ao elenco</p>
          {p.pendentesElenco.map((x) => (
            <div key={x.partida + x.nome} className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <span className="min-w-[10rem]">{x.nome}{x.numero ? ` #${x.numero}` : ''}</span>
              <select value={alias[x.nome] ?? ''} onChange={(e) => setAlias((a) => ({ ...a, [x.nome]: e.target.value }))} className="rounded-lg border border-white/20 bg-black px-2 py-1 text-sm">
                <option value="">Escolha…</option>
                {ELENCO_2027.map((a) => <option key={a.id} value={a.id}>{a.nome}{a.numero ? ` #${a.numero}` : ''}</option>)}
              </select>
              <button type="button" disabled={!alias[x.nome] || ocupado} onClick={() => acao({ acao: 'alias', nome: x.nome, atletaId: alias[x.nome] }, 'Associado. Pontos recalculados.')} className="rounded-lg bg-yellow-500 px-3 py-1 text-[11px] font-black uppercase text-black disabled:opacity-40">Salvar</button>
            </div>
          ))}
        </div>
      )}

      {/* Resumo */}
      {p?.resumo && (
        <details className="mt-4 rounded-xl border border-white/10 p-3">
          <summary className="cursor-pointer text-xs font-black uppercase tracking-widest text-zinc-300">📊 Último resumo · {fmt(p.resumo.t)}</summary>
          <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-zinc-300">{p.resumo.texto}</pre>
        </details>
      )}

      {/* Boletim da redação (vigia: 6h40, 14h20, 21h10) */}
      {p?.boletim && (
        <details className="mt-4 rounded-xl border border-white/10 p-3">
          <summary className="cursor-pointer text-xs font-black uppercase tracking-widest text-zinc-300">📰 {p.boletim.titulo} · {fmt(p.boletim.t)}</summary>
          <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-zinc-300">{p.boletim.texto}</pre>
        </details>
      )}

      {/* Caixa */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-black uppercase tracking-widest text-zinc-300">💬 Fale com a gente · {c.dia ?? 0} nas 24h · 👍 {c.positivas ?? 0} · 👎 {c.negativas ?? 0}</h3>
        <span className="flex gap-1 text-[11px] font-black uppercase">
          <button type="button" onClick={() => setFiltro('conferir')} className={`rounded-lg px-3 py-1 ${filtro === 'conferir' ? 'bg-cyan-400 text-black' : 'border border-white/20'}`}>Conferir ({(c.escalados ?? 0) + (c.pendentes ?? 0)})</button>
          <button type="button" onClick={() => setFiltro('todas')} className={`rounded-lg px-3 py-1 ${filtro === 'todas' ? 'bg-cyan-400 text-black' : 'border border-white/20'}`}>Todas</button>
        </span>
      </div>
      <div className="mt-2 space-y-3">
        {!msgs.length && <p className="text-sm text-zinc-500">{filtro === 'conferir' ? 'Nada para conferir. A Duda deu conta de tudo.' : 'Nenhuma mensagem ainda.'}</p>}
        {msgs.map((m) => (
          <div key={m.id} className="rounded-xl border border-white/10 bg-black/40 p-3 text-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
              {fmt(m.criadoEm)} · {m.quem ?? 'Torcedor'} · {m.categoria ?? '—'} · {STATUS[m.status] ?? m.status}{m.prioridade === 'alta' ? ' · prioridade alta' : ''}{m.avaliacao === -1 ? ' · 👎' : m.avaliacao === 1 ? ' · 👍' : ''}
            </p>
            <p className="mt-1 whitespace-pre-wrap text-zinc-100">{m.texto}</p>
            {m.resposta && <p className="mt-2 whitespace-pre-wrap border-l-2 border-cyan-400/50 pl-3 text-zinc-400">{m.resposta} <span className="text-[10px] uppercase">({m.respondidoPor === 'equipe' ? 'você' : m.respondidoPor === 'ia' ? 'IA' : 'resposta pronta'})</span></p>}
            {m.status !== 'resolvido' && (
              <div className="mt-2 flex flex-wrap gap-2">
                <textarea rows={m.rascunho ? 4 : 1} value={rasc[m.id] ?? m.rascunho ?? ''} onChange={(e) => setRasc((r) => ({ ...r, [m.id]: e.target.value }))} placeholder="Responder como equipe (opcional)…" title={m.rascunho ? 'Rascunho da IA: revise antes de enviar' : undefined} className="min-w-0 w-full flex-1 rounded-lg border border-white/15 bg-black px-3 py-2 text-sm" />
                <button type="button" disabled={ocupado || (rasc[m.id] ?? m.rascunho ?? '').trim().length < 4} onClick={() => acao({ acao: 'responder', id: m.id, texto: rasc[m.id] ?? m.rascunho }, 'Resposta enviada ao torcedor.').then(() => setRasc((r) => ({ ...r, [m.id]: '' })))} className="rounded-lg bg-cyan-400 px-3 py-2 text-[11px] font-black uppercase text-black disabled:opacity-40">Enviar</button>
                <button type="button" disabled={ocupado} onClick={() => acao({ acao: 'resolver', id: m.id }, 'Marcado como resolvido.')} className="rounded-lg border border-white/20 px-3 py-2 text-[11px] font-black uppercase">Resolvido</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
