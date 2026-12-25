'use client';
// Setor Instagram: o que espera o ok do Felipe, o que já saiu, os modos e a pausa.
import { useCallback, useEffect, useState } from 'react';

type Item = { id: string; post_link: string | null; usuario: string; texto: string; comentado_em: string; tipo: string | null; resposta: string | null; resposta_status: string; resposta_por: string | null; direct: string | null; direct_status: string; direct_por: string | null; erro: string | null };
type Painel = {
  configurado: boolean; pausa: string | null; modo: { resposta: string; direct: string };
  ronda: { t: string; erro?: string } | null; fila: Item[]; registro: Item[];
  numeros: { comentarios: string; respostas: string; directs: string } | null;
};
const TIPO: Record<string, string> = { leve: 'Leve', pergunta: 'Pergunta', critica: 'Crítica', ofensa: 'Ofensa', boato: 'Boato', sensivel: 'Assunto sensível' };
const SITUACAO: Record<string, string> = { enviada: 'enviada', enviado: 'enviado', manual: 'você já tinha respondido', ignorada: 'não respondido', ignorado: 'não enviado', aprovada: 'na fila de envio', aprovado: 'na fila de envio', enviando: 'enviando', 'ja-convidado': 'já tinha recebido', venceu: 'prazo da Meta venceu', nova: 'na leitura', novo: 'na leitura' };
const fmt = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
const botao = 'rounded-lg px-3 py-2 text-[11px] font-black uppercase disabled:opacity-40';

export default function AdminInstagram({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [p, setP] = useState<Painel | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [rasc, setRasc] = useState<Record<string, string>>({});
  const carregar = useCallback(() => {
    fetch('/api/social/instagram/painel', { cache: 'no-store' }).then((r) => r.json()).then((d) => (d.ok ? setP(d) : avisar(false, d.motivo ?? 'Não consegui ler o setor Instagram.'))).catch(() => null);
  }, [avisar]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- carrega uma vez ao abrir; "Atualizar" recarrega
  useEffect(() => { carregar(); }, []);

  async function acao(corpo: Record<string, unknown>, ok: string) {
    setOcupado(true);
    try {
      const r = await fetch('/api/social/instagram/painel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }).then((x) => x.json());
      avisar(r.ok, r.ok ? ok : r.motivo ?? 'Falhou.');
      carregar();
    } catch { avisar(false, 'Falhou.'); } finally { setOcupado(false); }
  }

  if (!p) return <p className="text-sm text-zinc-500">Carregando…</p>;
  if (!p.configurado) return <p className="text-sm text-zinc-300">Desligado: falta a chave <code>IG_ACCESS_TOKEN</code> na Vercel. Nada é lido nem enviado.</p>;

  return (
    <section className="text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-zinc-400">{p.numeros ? `7 dias: ${p.numeros.comentarios} comentários, ${p.numeros.respostas} respostas e ${p.numeros.directs} convites enviados.` : ''} {p.ronda ? `Última ronda ${fmt(p.ronda.t)}.` : 'Ainda sem ronda.'}</p>
        <span className="flex gap-2">
          <button type="button" onClick={carregar} className={`${botao} border border-white/20`}>Atualizar</button>
          {p.pausa === 'tudo' ? <span className="rounded-lg border border-red-500/50 px-3 py-2 text-[11px] font-black uppercase text-red-200">Rede toda pausada</span>
            : <button type="button" disabled={ocupado} onClick={() => acao({ acao: p.pausa ? 'retomar' : 'pausar' }, p.pausa ? 'Setor religado.' : 'Setor pausado.')} className={`${botao} ${p.pausa ? 'border border-white/30' : 'bg-red-600 text-white'}`}>{p.pausa ? 'Religar setor' : 'Pausar setor'}</button>}
        </span>
      </div>
      {p.ronda?.erro && <p className="mt-3 rounded-xl border border-red-500/50 bg-red-500/10 p-3 text-red-200">A última ronda falhou: {p.ronda.erro}</p>}

      <div className="mt-3 grid gap-2 md:grid-cols-2">
        {([['resposta', 'Respostas a comentários leves'], ['direct', 'Convite para o Tigre FC no direct']] as const).map(([parte, rotulo]) => {
          const auto = p.modo[parte] === 'auto';
          return (
            <div key={parte} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 p-3">
              <span><b>{rotulo}</b><br /><span className="text-zinc-400">{auto ? 'Saem sozinhos' : 'Esperam o seu ok'}</span></span>
              <button type="button" disabled={ocupado} onClick={() => {
                if (!auto && !window.confirm(`${rotulo}: a partir de agora saem sem o seu ok, um a um. Confirma?`)) return;
                acao({ acao: 'modo', parte, valor: auto ? 'aprovar' : 'auto' }, auto ? 'Voltou a esperar o seu ok.' : 'Automático ligado.');
              }} className={`${botao} ${auto ? 'border border-white/30' : 'bg-yellow-500 text-black'}`}>{auto ? 'Voltar a aprovar' : 'Ligar automático'}</button>
            </div>
          );
        })}
      </div>

      <h3 className="mt-5 text-xs font-black uppercase tracking-widest text-zinc-300">Esperando você ({p.fila.length})</h3>
      <div className="mt-2 space-y-3">
        {!p.fila.length && <p className="text-zinc-500">Nenhum comentário esperando.</p>}
        {p.fila.map((c) => (
          <div key={c.id} className="rounded-xl border border-white/10 bg-black/40 p-3">
            <p className="text-xs text-zinc-500">{fmt(c.comentado_em)} · @{c.usuario} · {TIPO[c.tipo ?? ''] ?? 'Lendo'}{c.post_link && <> · <a href={c.post_link} target="_blank" rel="noopener noreferrer" className="underline">ver post</a></>}</p>
            <p className="mt-1 whitespace-pre-wrap text-zinc-100">{c.texto}</p>
            {c.erro && <p className="mt-1 text-xs text-yellow-300">Motivo: {c.erro}</p>}
            {['aguarda', 'falhou'].includes(c.resposta_status) && (
              <div className="mt-2 flex flex-wrap gap-2">
                <input aria-label={`Resposta para @${c.usuario}`} value={rasc[c.id] ?? c.resposta ?? ''} onChange={(e) => setRasc((r) => ({ ...r, [c.id]: e.target.value }))} className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black px-3 py-2" />
                <button type="button" disabled={ocupado || !(rasc[c.id] ?? c.resposta ?? '').trim()} onClick={() => acao({ acao: 'enviar', parte: 'resposta', id: c.id, texto: rasc[c.id] ?? c.resposta }, 'Resposta publicada.')} className={`${botao} bg-yellow-500 text-black`}>Publicar resposta</button>
                <button type="button" disabled={ocupado} onClick={() => acao({ acao: 'ignorar', parte: 'resposta', id: c.id }, 'Não vai responder.')} className={`${botao} border border-white/20`}>Não responder</button>
              </div>
            )}
            {['aguarda', 'falhou'].includes(c.direct_status) && (
              <details className="mt-2 text-zinc-400"><summary className="cursor-pointer">Convite no direct{c.direct_status === 'falhou' ? ' (falhou)' : ''}</summary>
                <p className="mt-2 whitespace-pre-wrap border-l-2 border-yellow-500/50 pl-3">{c.direct}</p>
                <div className="mt-2 flex gap-2">
                  {c.direct_status === 'aguarda' && <button type="button" disabled={ocupado} onClick={() => acao({ acao: 'enviar', parte: 'direct', id: c.id }, 'Convite enviado.')} className={`${botao} bg-yellow-500 text-black`}>Enviar convite</button>}
                  <button type="button" disabled={ocupado} onClick={() => acao({ acao: 'ignorar', parte: 'direct', id: c.id }, 'Convite descartado.')} className={`${botao} border border-white/20`}>Não enviar</button>
                </div>
              </details>
            )}
          </div>
        ))}
      </div>

      <details className="mt-5"><summary className="cursor-pointer text-xs font-black uppercase tracking-widest text-zinc-300">Registro ({p.registro.length} mais recentes)</summary>
        <ul className="mt-2 space-y-2">{p.registro.map((c) => (
          <li key={c.id} className="rounded-xl border border-white/10 p-3 text-zinc-400">
            <p className="text-xs">{fmt(c.comentado_em)} · @{c.usuario} · {TIPO[c.tipo ?? ''] ?? ''}</p>
            <p className="text-zinc-200">{c.texto}</p>
            <p>Resposta: {SITUACAO[c.resposta_status] ?? c.resposta_status}{c.resposta_por === 'auto' ? ' pelo robô' : ''}{c.resposta_status === 'enviada' ? `: “${c.resposta}”` : ''}</p>
            <p>Convite: {SITUACAO[c.direct_status] ?? c.direct_status}{c.direct_status === 'enviado' && c.direct_por === 'auto' ? ' pelo robô' : ''}</p>
          </li>
        ))}</ul>
      </details>
    </section>
  );
}
