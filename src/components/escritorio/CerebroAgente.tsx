'use client';
// Painel do cérebro de um agente: nível, meta, última análise, iniciativas, conversa e memória. Lido só quando o painel abre.
import { useCallback, useEffect, useRef, useState } from 'react';
import { FICHAS, NIVEIS, quemE, type Iniciativa, type PainelCerebro } from '@/data/agentes-fichas';

type Resposta = { ok?: boolean; motivo?: string; texto?: string; resposta?: string; guardou?: string | null; painel?: PainelCerebro; iniciativas?: Iniciativa[] };
async function pedir(corpo?: Record<string, unknown>, id?: string): Promise<Resposta> {
  try {
    const r = await fetch(`/api/admin/agente${id ? `?id=${encodeURIComponent(id)}` : ''}`, corpo
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) } : { cache: 'no-store' });
    return (await r.json()) as Resposta;
  } catch { return { ok: false, motivo: 'Não consegui falar com o servidor. Tente de novo.' }; }
}
const fmt = (n: number, u = '') => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}${u}`;
const TIPO = { ideia: { t: 'Ideia', cor: 'bg-yellow-400 text-black' }, problema: { t: 'Problema', cor: 'bg-red-700 text-white' }, pergunta: { t: 'Pergunta', cor: 'bg-sky-800 text-white' } } as const;
const LEMBRANCA: Record<string, string> = { correcao: 'Você corrigiu', preferencia: 'Você prefere', decisao: 'Você decidiu', aprendizado: 'Aprendeu' };
const caixa = 'mt-4 rounded-2xl border-2 border-black p-3';
const titulo = 'text-sm font-black';
const botao = 'min-h-11 rounded-xl px-4 text-sm font-black disabled:opacity-40';
const campo = 'w-full rounded-xl border border-zinc-400 bg-white p-3 text-base';

function CartaoIniciativa({ i, comNome, aoDecidir }: { i: Iniciativa; comNome?: boolean; aoDecidir: (aviso: { ok: boolean; t: string }, id?: string) => void }) {
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState(false);
  async function decidir(decisao: 'aprovar' | 'recusar' | 'responder') {
    setOcupado(true);
    const r = await pedir({ acao: 'decidir', iniciativa: i.id, decisao, texto });
    setOcupado(false);
    aoDecidir({ ok: !!r.ok, t: r.ok ? r.texto ?? 'Anotado.' : r.motivo ?? 'Não deu certo. Tente de novo.' }, r.ok ? i.id : undefined);
  }
  return (
    <li className="rounded-xl border border-zinc-300 bg-white p-3 text-sm">
      <p className="flex flex-wrap items-center gap-2 text-xs"><span className={`rounded-full px-2 py-0.5 font-black ${TIPO[i.tipo].cor}`}>{TIPO[i.tipo].t}</span>
        {comNome && <b>{quemE(i.agente)?.nome}</b>}<span className="text-zinc-600">{i.dia}</span></p>
      <p className="mt-2 font-black [overflow-wrap:anywhere]">{i.titulo}</p>
      <p className="mt-1 [overflow-wrap:anywhere]">{i.texto}</p>
      <p className="mt-1 text-xs text-zinc-600 [overflow-wrap:anywhere]"><b>Base:</b> {i.evidencia}</p>
      <label className="mt-2 block text-xs font-bold text-zinc-600">{i.tipo === 'pergunta' ? 'Sua resposta' : 'Observação ou motivo (opcional)'}
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={400} rows={2} className={`${campo} mt-1 font-normal text-black`} /></label>
      <div className="mt-2 flex flex-wrap gap-2">
        {i.tipo === 'pergunta' ? <button type="button" disabled={ocupado || texto.trim().length < 2} onClick={() => decidir('responder')} className={`${botao} bg-black text-yellow-300`}>Responder</button>
          : <button type="button" disabled={ocupado} onClick={() => decidir('aprovar')} className={`${botao} bg-black text-yellow-300`}>Aprovar e mandar fazer</button>}
        <button type="button" disabled={ocupado} onClick={() => decidir('recusar')} className={`${botao} border-2 border-black`}>{i.tipo === 'pergunta' ? 'Dispensar' : 'Recusar'}</button>
      </div>
    </li>
  );
}

const Aviso = ({ a }: { a: { ok: boolean; t: string } | null }) => (a ? <p role="status" className={`mt-2 text-sm font-bold ${a.ok ? 'text-green-800' : 'text-red-700'}`}>{a.t}</p> : null);

/** Tudo o que a equipe propôs e espera o Felipe (sala dele). */
export function IniciativasEquipe({ demo }: { demo: boolean }) {
  const [lista, setLista] = useState<Iniciativa[] | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; t: string } | null>(null);
  useEffect(() => { if (!demo) pedir().then((r) => { if (r.ok) setLista(r.iniciativas ?? []); else setAviso({ ok: false, t: r.motivo ?? 'Não consegui ler as iniciativas.' }); }); }, [demo]);
  return (
    <section className={caixa} aria-label="Iniciativas da equipe">
      <h3 className={titulo}>Iniciativas da equipe{lista?.length ? ` · ${lista.length} esperando você` : ''}</h3>
      {demo ? <p className="mt-1 text-sm text-zinc-600">Na prévia as iniciativas não são lidas. No site, com o seu login, elas aparecem aqui.</p>
        : !lista ? !aviso && <p className="mt-1 text-sm text-zinc-600">Lendo…</p>
        : !lista.length ? <p className="mt-1 text-sm text-zinc-600">Nada esperando você. A equipe analisa os dados toda madrugada, às 5h.</p>
        : <ul className="mt-2 space-y-2">{lista.map((i) => <CartaoIniciativa key={i.id} i={i} comNome aoDecidir={(a, id) => { setAviso(a); if (id) setLista((l) => (l ?? []).filter((x) => x.id !== id)); }} />)}</ul>}
      <Aviso a={aviso} />
    </section>
  );
}

/** semConversa: para quem já tem o chat do setor na mesma tela (Marketing, Game Studio e Financeiro). */
export default function CerebroAgente({ id, nome, demo, semConversa }: { id: string; nome: string; demo: boolean; semConversa?: boolean }) {
  const [p, setP] = useState<PainelCerebro | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; t: string } | null>(null);
  const [avisoIni, setAvisoIni] = useState<{ ok: boolean; t: string } | null>(null);
  const [erroChat, setErroChat] = useState<{ ok: boolean; t: string } | null>(null);
  const [texto, setTexto] = useState('');
  const [esperando, setEsperando] = useState('');
  const [novaMeta, setNovaMeta] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const rolagem = useRef<HTMLDivElement>(null);
  const f = FICHAS[id], u = f.meta.unidade ?? '';

  const ler = useCallback(async () => { const r = await pedir(undefined, id); if (r.ok && r.painel) setP(r.painel); else setAviso({ ok: false, t: r.motivo ?? 'Não consegui abrir o painel.' }); }, [id]);
  useEffect(() => { if (!demo) ler(); }, [demo, ler]);
  useEffect(() => { rolagem.current?.scrollTo({ top: rolagem.current.scrollHeight }); }, [p?.conversa.length, esperando]);

  async function enviar() {
    const t = texto.trim();
    if (t.length < 2 || esperando) return;
    if (demo) { setErroChat({ ok: false, t: 'Na prévia não há conversa. No site, com o seu login, funciona.' }); return; }
    setTexto(''); setErroChat(null); setEsperando(t);
    const r = await pedir({ acao: 'conversar', id, texto: t });
    setEsperando('');
    if (!r.ok || !r.resposta) { setTexto((x) => x || t); setErroChat({ ok: false, t: r.motivo ?? 'Não consegui responder agora.' }); return; }
    setP((x) => x && { ...x, conversa: [...x.conversa, { de: 'felipe', texto: t }, { de: 'agente', texto: r.resposta! }] });
    if (r.guardou) { setErroChat({ ok: true, t: `${nome} guardou na memória: ${r.guardou}` }); ler(); }
  }
  async function mudar(corpo: Record<string, unknown>, certo: string) {
    setOcupado(true); const r = await pedir({ ...corpo, id }); setOcupado(false);
    if (r.ok && r.painel) { setP(r.painel); setAviso({ ok: true, t: certo }); return true; }
    setAviso({ ok: false, t: r.motivo ?? 'Não deu certo. Tente de novo.' }); return false;
  }
  const valorMeta = Number(novaMeta.replace(',', '.'));
  const ultimo = p?.dias[0];

  return (
    <>
      <section className={caixa} aria-label={`Desempenho de ${nome}`}>
        <h3 className={titulo}>Nível: {p ? NIVEIS[p.nivel].nome : '…'}</h3>
        <div className="mt-2 grid grid-cols-4 gap-1" role="img" aria-label={p ? `Nível ${p.nivel + 1} de 4` : 'Nível ainda não lido'}>
          {NIVEIS.map((n, i) => <span key={n.nome} className="text-center text-xs text-zinc-600"><span className={`mb-1 block h-2 rounded-full ${p && i <= p.nivel ? 'bg-yellow-400' : 'bg-zinc-200'}`} />{n.nome}</span>)}
        </div>
        <p className="mt-3 text-sm">{f.missao}</p>
        <p className="mt-2 text-sm"><b>{f.meta.rotulo}:</b> {!p ? (demo ? 'na prévia não há medição' : '…') : !ultimo || ultimo.valor === null ? 'sem medição ainda' : `${fmt(ultimo.valor, u)} em ${ultimo.dia}`}
          {p && <> · meta {p.meta === null ? 'em formação (precisa de 3 medições)' : `${f.meta.menor ? 'até ' : ''}${fmt(p.meta, u)}${p.metaDoFelipe ? ', definida por você' : ''}`}</>}</p>
        {!!p?.dias.length && <p className="mt-2 flex flex-wrap gap-1.5 text-xs">{[...p.dias].reverse().map((d) => (
          <span key={d.dia} className={`rounded-lg border px-2 py-1 ${d.bateu === null ? 'border-zinc-300 text-zinc-600' : d.bateu ? 'border-green-700 bg-green-50 text-green-900' : 'border-red-700 bg-red-50 text-red-900'}`}>
            {d.dia} {d.valor === null ? 'sem medição' : `${fmt(d.valor, u)}${d.bateu === null ? '' : d.bateu ? ' ✓' : ' ✕'}`}</span>))}</p>}
        {p && <details className="mt-2 text-sm"><summary className="cursor-pointer py-1 font-bold">Ajustar a meta</summary>
          <form className="mt-1 flex flex-wrap items-end gap-2" onSubmit={async (e) => { e.preventDefault(); if (await mudar({ acao: 'meta', valor: valorMeta }, 'Meta atualizada. Vale a partir da próxima análise.')) setNovaMeta(''); }}>
            <label className="text-xs font-bold">Nova meta{u ? ` (${u})` : ''}<input inputMode="decimal" value={novaMeta} onChange={(e) => setNovaMeta(e.target.value)} className="mt-1 block min-h-11 w-28 rounded-xl border border-zinc-400 px-3 text-base font-normal" /></label>
            <button type="submit" disabled={ocupado || !novaMeta.trim() || !(valorMeta >= 0)} className={`${botao} bg-black text-yellow-300`}>Salvar meta</button>
            {p.metaDoFelipe && <button type="button" disabled={ocupado} onClick={() => mudar({ acao: 'meta', valor: null }, 'Voltou para a meta automática.')} className={`${botao} border-2 border-black`}>Voltar à automática</button>}
          </form></details>}
        <Aviso a={aviso} />
      </section>

      {p && <section className={caixa} aria-label="Última análise">
        <h3 className={titulo}>Última análise{p.avaliacao ? ` · ${p.avaliacao.dia}` : ''}</h3>
        {p.avaliacao ? <div className="mt-1 space-y-1.5 text-sm [overflow-wrap:anywhere]"><p>{p.avaliacao.achado}</p>
          {p.avaliacao.funcionou && <p><b>Funcionou:</b> {p.avaliacao.funcionou}</p>}{p.avaliacao.falhou && <p><b>Falhou:</b> {p.avaliacao.falhou}</p>}{p.avaliacao.proximo && <p><b>Próximo passo:</b> {p.avaliacao.proximo}</p>}</div>
          : <p className="mt-1 text-sm text-zinc-600">A primeira sai às 5h da manhã.</p>}
      </section>}

      {p && (p.iniciativas.length > 0 || avisoIni) && <section className={caixa} aria-label={`Iniciativas de ${nome}`}>
        <h3 className={titulo}>Iniciativas esperando você</h3>
        <ul className="mt-2 space-y-2">{p.iniciativas.map((i) => <CartaoIniciativa key={i.id} i={i} aoDecidir={(a, feita) => { setAvisoIni(a); if (feita) { setP((x) => x && { ...x, iniciativas: x.iniciativas.filter((y) => y.id !== feita) }); ler(); } }} />)}</ul>
        <Aviso a={avisoIni} />
      </section>}

      {!semConversa && <section className={caixa} aria-label={`Conversa com ${nome}`}>
        <h3 className={titulo}>Conversar com {nome}</h3>
        <div ref={rolagem} className="mt-2 max-h-72 space-y-2 overflow-y-auto text-sm" aria-live="polite">
          {!p?.conversa.length && !esperando && <p className="text-zinc-600">{nome} responde com os dados da própria área, lembra das conversas e aprende quando você corrige.</p>}
          {p?.conversa.map((m, i) => <p key={i} className={`whitespace-pre-wrap rounded-2xl p-3 [overflow-wrap:anywhere] ${m.de === 'felipe' ? 'ml-8 bg-yellow-400 font-medium text-black' : 'mr-8 bg-zinc-100'}`}>{m.texto}</p>)}
          {esperando && <><p className="ml-8 whitespace-pre-wrap rounded-2xl bg-yellow-400 p-3 font-medium text-black [overflow-wrap:anywhere]">{esperando}</p><p className="text-zinc-600 motion-safe:animate-pulse">{nome} está pensando…</p></>}
        </div>
        <form className="mt-2" onSubmit={(e) => { e.preventDefault(); enviar(); }}>
          <label className="text-xs font-bold text-zinc-600">Mensagem<textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={2000} rows={2} className={`${campo} mt-1 font-normal text-black`} /></label>
          <button type="submit" disabled={!!esperando || texto.trim().length < 2} className={`${botao} mt-2 bg-black text-yellow-300`}>Enviar</button>
        </form>
        <Aviso a={erroChat} />
      </section>}

      {p && <details className="mt-4 rounded-2xl border border-zinc-300 bg-zinc-50 p-3 text-sm">
        <summary className="cursor-pointer py-1 font-black">Memória de {nome} · {p.memoria.length}</summary>
        {!p.memoria.length && <p className="mt-1 text-zinc-600">Vazia por enquanto. Corrija ou ensine algo na conversa e fica guardado aqui.</p>}
        <ul className="mt-1 divide-y divide-zinc-200">{p.memoria.map((m) => (
          <li key={m.id} className="flex items-start justify-between gap-2 py-2"><span className="min-w-0 [overflow-wrap:anywhere]"><b>{LEMBRANCA[m.tipo] ?? m.tipo}</b> <span className="text-xs text-zinc-600">{m.dia}</span><br />{m.texto}</span>
            <button type="button" disabled={ocupado} onClick={() => mudar({ acao: 'esquecer', memoria: m.id }, 'Esquecido.')} className="min-h-11 shrink-0 px-2 text-xs font-bold underline disabled:opacity-40">Esquecer</button></li>))}</ul>
      </details>}
    </>
  );
}
