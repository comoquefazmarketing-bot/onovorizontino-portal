'use client';
// Escritório 3D dos agentes de IA (interno). Acesso pela sessão Google do Tigre FC com e-mail em TIGRE_FC_ADMINS.
// O status dos robôs do site é lido uma vez ao abrir e quando o chefe toca em "Atualizar" (sem polling).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AGENTES, CHEFE, RETRATO_CLAUDE, type AgenteEscritorio } from '@/data/escritorio';
import type { Escritorio as Cena, StatusAgente, Vista } from '@/lib/escritorio3d';

type Direcao = { id: string; agente: string; texto: string; em: string; feita: boolean };
type StatusVivo = { status: StatusAgente; texto: string; numero?: string };
type Leitura = { lidoEm: string; status: Record<string, StatusVivo>; direcoes: Direcao[]; redis: boolean };

const ROTULO: Record<StatusAgente, string> = { trabalhando: 'Trabalhando', aguardando: 'Aguardando', parado: 'Parado', erro: 'Com erro' };
const PONTO: Record<StatusAgente, string> = { trabalhando: 'bg-green-500', aguardando: 'bg-amber-500', parado: 'bg-zinc-500', erro: 'bg-red-500 animate-pulse' };
const fmt = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });

export default function Escritorio({ previa = false }: { previa?: boolean }) {
  const [acesso, setAcesso] = useState<'carregando' | 'ok' | 'negado' | 'deslogado'>('carregando');
  const [leitura, setLeitura] = useState<Leitura | null>(null);
  const [lendo, setLendo] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [cenaPronta, setCenaPronta] = useState(false);
  const [semWebgl, setSemWebgl] = useState<string | false>(false);
  const palco = useRef<HTMLDivElement>(null);
  const cena = useRef<Cena | null>(null);
  const etiquetas = useRef<Record<string, HTMLButtonElement | null>>({});

  const avisar = (ok: boolean, t: string) => { setMsg({ ok, t }); setTimeout(() => setMsg(null), 6000); };

  const ler = useCallback(async () => {
    setLendo(true);
    try {
      const r = await fetch('/api/tigre-fc/escritorio', { cache: 'no-store' });
      if (r.status === 403) { setAcesso('negado'); return; }
      const d = await r.json();
      if (d.ok) setLeitura(d);
    } catch { avisar(false, 'Não consegui ler o status agora.'); } finally { setLendo(false); }
  }, []);

  useEffect(() => {
    fetch('/api/tigre-fc/eu', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      if (d.admin) { setAcesso('ok'); ler(); return; }
      if (previa) { setAcesso('ok'); return; }
      setAcesso(d.logado ? 'negado' : 'deslogado');
    }).catch(() => setAcesso(previa ? 'ok' : 'negado'));
  }, [ler, previa]);
  const demo = previa && !leitura;

  // Status efetivo de cada agente: ao vivo (robôs do site) ou o retrato salvo (Claude)
  const status = useMemo(() => {
    const out: Record<string, StatusVivo> = {};
    for (const a of AGENTES) {
      const esperando = a.ala === 'site' && !leitura && !previa;
      out[a.id] = leitura?.status[a.id] ?? { status: esperando ? 'aguardando' : a.status, texto: esperando ? 'Lendo ao vivo…' : previa && a.ala === 'site' && !leitura ? 'Na prévia, o status ao vivo não é lido' : a.statusTexto };
    }
    return out;
  }, [leitura, previa]);
  const abertas = useMemo(() => (leitura?.direcoes ?? []).filter((d) => !d.feita), [leitura]);
  const porAgente = useMemo(() => { const c: Record<string, number> = {}; for (const d of abertas) c[d.agente] = (c[d.agente] ?? 0) + 1; return c; }, [abertas]);
  const trabalhando = AGENTES.filter((a) => status[a.id].status === 'trabalhando').length;

  // Monta a cena 3D depois do login
  useEffect(() => {
    if (acesso !== 'ok' || !palco.current) return;
    let vivo = true;
    const teste = document.createElement('canvas');
    if (!(teste.getContext('webgl2') || teste.getContext('webgl'))) { setSemWebgl('sem WebGL'); return; }
    import('@/lib/escritorio3d').then(async ({ montarEscritorio }) => {
      if (!vivo || !palco.current) return;
      const c = await montarEscritorio(palco.current, AGENTES, {
        aoTocar: (id) => { setSel(id); c.focar(id); },
        posicao2d: (id, x, y, vis) => {
          const e = etiquetas.current[id]; if (!e) return;
          e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`; e.style.opacity = vis ? '1' : '0'; e.style.pointerEvents = vis ? 'auto' : 'none';
        },
      });
      if (!vivo) { c.destruir(); return; }
      cena.current = c; setCenaPronta(true);
    }).catch((e) => setSemWebgl(String((e as Error)?.message ?? e).slice(0, 120)));
    return () => { vivo = false; cena.current?.destruir(); cena.current = null; };
  }, [acesso]);

  // Leva o status e as direções para dentro da cena
  useEffect(() => {
    const c = cena.current; if (!c || !cenaPronta) return;
    for (const a of AGENTES) c.definirStatus(a.id, status[a.id].status);
    c.definirDirecoes(porAgente); c.placar(trabalhando, AGENTES.length, abertas.length);
  }, [status, porAgente, trabalhando, abertas.length, cenaPronta]);

  const abrir = (id: string) => { setSel(id); setTexto(''); cena.current?.focar(id); };
  const vista = (v: Vista) => { setSel(null); cena.current?.vista(v); };

  async function post(corpo: Record<string, unknown>) {
    if (demo) return { ok: false, motivo: 'Na prévia nada é salvo nem executado. Depois de publicado, funciona com o seu login.' };
    setOcupado(true);
    try {
      const r = await fetch('/api/tigre-fc/escritorio', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }).then((x) => x.json());
      return r as { ok: boolean; motivo?: string; texto?: string };
    } catch { return { ok: false, motivo: 'Falhou.' }; } finally { setOcupado(false); }
  }
  async function salvarDirecao(agente: string) {
    const r = await post({ acao: 'direcao', agente, texto });
    if (r.ok) { setTexto(''); avisar(true, 'Direção salva no quadro.'); ler(); } else avisar(false, r.motivo ?? 'Falhou.');
  }
  async function marcar(id: string, acao: 'concluir' | 'apagar') { const r = await post({ acao, id }); if (r.ok) ler(); else avisar(false, r.motivo ?? 'Falhou.'); }
  async function acaoReal(id: string) { const r = await post({ acao: id }); avisar(r.ok, r.ok ? r.texto ?? 'Feito.' : r.motivo ?? 'Falhou.'); if (r.ok) ler(); }
  async function levarProClaude(a: AgenteEscritorio | null, t: string) {
    const quem = a ? `${a.nome} (${a.cargo})` : 'a equipe toda';
    try { await navigator.clipboard.writeText(`Direção do chefe para ${quem}: ${t}`); avisar(true, 'Texto copiado. Cole no Claude Duet.'); } catch { avisar(false, 'Não consegui copiar; copie o texto à mão.'); }
    window.open('https://claude.ai/messages', '_blank', 'noopener');
  }

  if (acesso === 'carregando') return <Tela><p className="text-zinc-400">Abrindo o escritório…</p></Tela>;
  if (acesso === 'deslogado') return <Tela><p>Entre com o Google primeiro.</p><a className="mt-4 inline-block rounded-xl bg-yellow-400 px-5 py-3 font-black text-black" href="/api/auth/google?volta=/admin/escritorio">Entrar</a></Tela>;
  if (acesso === 'negado') return <Tela><p>Acesso restrito ao chefe da redação.</p></Tela>;

  const agente = AGENTES.find((a) => a.id === sel) ?? null;
  const direcoesDele = (leitura?.direcoes ?? []).filter((d) => d.agente === sel);

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#07070a] text-white">
      <div ref={palco} className="absolute inset-0" aria-label="Escritório 3D dos agentes de IA" />

      {/* Etiquetas que seguem os agentes */}
      <div className="pointer-events-none absolute inset-0">
        {AGENTES.map((a) => (
          <button key={a.id} ref={(e) => { etiquetas.current[a.id] = e; }} type="button" onClick={() => abrir(a.id)}
            style={{ opacity: 0 }}
            className={`absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-black uppercase tracking-wide shadow-lg backdrop-blur transition-opacity ${sel === a.id ? 'border-yellow-300 bg-yellow-400 text-black' : 'border-white/15 bg-black/70 text-white'}`}>
            <span className={`h-2 w-2 rounded-full ${PONTO[status[a.id].status]}`} />{a.nome}
            {porAgente[a.id] ? <span className="rounded-full bg-yellow-300 px-1.5 text-[10px] text-black">{porAgente[a.id]}</span> : null}
          </button>
        ))}
        <button ref={(e) => { etiquetas.current.chefe = e; }} type="button" onClick={() => abrir('chefe')} style={{ opacity: 0 }}
          className="absolute left-0 top-0 rounded-full border border-yellow-300 bg-gradient-to-r from-yellow-300 to-amber-500 px-3 py-1 text-[11px] font-black uppercase text-black shadow-[0_0_24px_rgba(245,196,0,.6)]">
          ♛ Sala do chefe
        </button>
      </div>

      {/* Topo */}
      <header className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/90 via-black/60 to-transparent p-3 sm:p-4">
        <div className="pointer-events-auto flex flex-wrap items-center gap-3">
          <Link href="/" className="shrink-0"><img src="/img/logo-o-novorizontino-transparente.png" alt="O Novorizontino" className="h-9 w-auto sm:h-11" /></Link>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[.3em] text-yellow-400">Escritório · interno{demo ? ' · prévia' : ''}</p>
            <h1 className="text-lg font-black uppercase italic leading-none sm:text-2xl">A equipe do Tigre</h1>
          </div>
          <div className="ml-auto flex items-center gap-2 text-[11px] font-black uppercase">
            <span className="rounded-full bg-green-500/15 px-3 py-1 text-green-300">{trabalhando}/{AGENTES.length} em campo</span>
            <button type="button" onClick={ler} disabled={lendo} className="rounded-full border border-white/20 px-3 py-1 disabled:opacity-50">{lendo ? 'Lendo…' : '↻ Atualizar'}</button>
          </div>
        </div>
        <nav className="pointer-events-auto mt-3 flex gap-2 overflow-x-auto pb-1 text-[11px] font-black uppercase">
          {([['geral', 'Visão geral'], ['chefe', '♛ Sala do chefe'], ['site', '⚡ Robôs do site'], ['claude', '✦ Ala do Claude']] as [Vista, string][]).map(([v, r]) => (
            <button key={v} type="button" onClick={() => (v === 'chefe' ? abrir('chefe') : vista(v))}
              className={`shrink-0 rounded-full border px-3 py-1.5 ${v === 'chefe' ? 'border-yellow-300 bg-yellow-400 text-black' : 'border-white/15 bg-black/50'}`}>{r}</button>
          ))}
        </nav>
      </header>

      {semWebgl && (
        <div className="absolute inset-x-4 top-36 rounded-2xl border border-white/10 bg-zinc-950 p-4 text-sm text-zinc-300">
          Este aparelho não abriu o 3D ({semWebgl}). A equipe está na lista: toque em um nome.
          <div className="mt-3 flex flex-wrap gap-2">{AGENTES.map((a) => <button key={a.id} type="button" onClick={() => abrir(a.id)} className="rounded-full border border-white/15 px-3 py-1 text-xs font-black">{a.nome}</button>)}</div>
        </div>
      )}

      {/* Legenda */}
      {!sel && (
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-2xl border border-white/10 bg-black/70 p-3 text-[10px] font-black uppercase tracking-wide backdrop-blur">
          {(Object.keys(ROTULO) as StatusAgente[]).map((s) => <p key={s} className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${PONTO[s]}`} />{ROTULO[s]}</p>)}
          <p className="mt-1 flex items-center gap-2"><span className="h-2 w-2 bg-yellow-300" />Post-it = direção aberta</p>
          <p className="mt-2 normal-case text-zinc-400">{leitura ? `Site lido às ${fmt(leitura.lidoEm)}` : demo ? 'Prévia: status de exemplo' : 'Lendo o site…'} · Claude: retrato de {RETRATO_CLAUDE}</p>
        </div>
      )}

      {msg && <p role="status" className={`absolute left-1/2 top-28 z-30 -translate-x-1/2 rounded-xl border px-4 py-2 text-sm ${msg.ok ? 'border-green-400/40 bg-green-950/90 text-green-200' : 'border-red-400/40 bg-red-950/90 text-red-200'}`}>{msg.t}</p>}

      {/* Painel do agente */}
      {agente && (
        <aside className="absolute inset-x-0 bottom-0 z-20 max-h-[62dvh] overflow-y-auto rounded-t-3xl border-t border-yellow-400/40 bg-zinc-950/95 p-5 backdrop-blur sm:inset-x-auto sm:right-4 sm:top-28 sm:bottom-4 sm:max-h-none sm:w-[400px] sm:rounded-3xl sm:border">
          <div className="flex items-start gap-3">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl font-black text-black shadow-lg" style={{ background: agente.cor }}>{agente.numero}</span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[.25em] text-zinc-400">{agente.ala === 'site' ? '⚡ Robô do site' : '✦ Ala do Claude'}</p>
              <h2 className="text-2xl font-black uppercase italic leading-tight">{agente.nome}</h2>
              <p className="text-sm text-yellow-300">{agente.cargo}</p>
            </div>
            <button type="button" onClick={() => vista('geral')} className="ml-auto rounded-full border border-white/15 px-3 py-1 text-xs font-black" aria-label="Fechar">✕</button>
          </div>
          <p className="mt-4 flex items-start gap-2 rounded-2xl border border-white/10 bg-white/[.03] p-3 text-sm">
            <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${PONTO[status[agente.id].status]}`} />
            <span><b>{ROTULO[status[agente.id].status]}.</b> {status[agente.id].texto}{agente.ala === 'claude' ? <span className="text-zinc-500"> (retrato de {RETRATO_CLAUDE})</span> : null}</span>
          </p>
          <Bloco t="Horário">{agente.horario}</Bloco>
          <Bloco t="Função">{agente.funcao}</Bloco>
          <Bloco t="Limite">{agente.limite}</Bloco>
          {agente.lembretes.length > 0 && <Bloco t="Lembretes"><ul className="list-disc space-y-1 pl-4">{agente.lembretes.map((l) => <li key={l}>{l}</li>)}</ul></Bloco>}
          {agente.acao && (
            <div className="mt-4 rounded-2xl border border-cyan-400/30 bg-cyan-400/[.05] p-3">
              <button type="button" disabled={ocupado} onClick={() => acaoReal(agente.acao!.id)} className="w-full rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-black uppercase text-black disabled:opacity-50">{agente.acao.rotulo}</button>
              <p className="mt-2 text-xs text-zinc-400">{agente.acao.explica}</p>
            </div>
          )}
          <Comando agente={agente} texto={texto} setTexto={setTexto} ocupado={ocupado} redis={leitura?.redis !== false}
            salvar={() => salvarDirecao(agente.id)} claude={() => levarProClaude(agente, texto)} />
          <ListaDirecoes lista={direcoesDele} marcar={marcar} ocupado={ocupado} />
        </aside>
      )}

      {/* Sala do chefe */}
      {sel === 'chefe' && (
        <aside className="absolute inset-x-0 bottom-0 z-20 max-h-[62dvh] overflow-y-auto rounded-t-3xl border-t border-yellow-400 bg-gradient-to-b from-zinc-950/95 to-black/95 p-5 backdrop-blur sm:inset-x-auto sm:right-4 sm:top-28 sm:bottom-4 sm:max-h-none sm:w-[420px] sm:rounded-3xl sm:border">
          <div className="flex items-start gap-3">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-yellow-300 to-amber-600 text-3xl text-black">♛</span>
            <div><p className="text-[10px] font-black uppercase tracking-[.25em] text-yellow-400">Sala do chefe</p><h2 className="text-2xl font-black uppercase italic leading-tight">{CHEFE.nome}</h2><p className="text-sm text-zinc-400">{CHEFE.cargo}</p></div>
            <button type="button" onClick={() => vista('geral')} className="ml-auto rounded-full border border-white/15 px-3 py-1 text-xs font-black" aria-label="Fechar">✕</button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <Num n={`${trabalhando}/${AGENTES.length}`} r="em campo" />
            <Num n={String(AGENTES.filter((a) => status[a.id].status === 'erro').length)} r="com erro" alerta />
            <Num n={String(abertas.length)} r="direções abertas" />
          </div>
          <Bloco t="A equipe agora">
            <ul className="space-y-1.5">
              {AGENTES.filter((a) => status[a.id].status !== 'trabalhando').map((a) => (
                <li key={a.id}><button type="button" onClick={() => abrir(a.id)} className="flex w-full items-start gap-2 text-left"><span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${PONTO[status[a.id].status]}`} /><span><b>{a.nome}:</b> {status[a.id].texto}</span></button></li>
              ))}
              {AGENTES.every((a) => status[a.id].status === 'trabalhando') && <li>Todo mundo trabalhando.</li>}
            </ul>
          </Bloco>
          <Bloco t="Agenda"><ul className="space-y-1">{CHEFE.agenda.map((x) => <li key={x.data}><b className="text-yellow-300">{x.data}</b> · {x.texto}</li>)}</ul></Bloco>
          <Bloco t="Pilares">{CHEFE.pilares.join(' · ')}</Bloco>
          <Comando agente={null} texto={texto} setTexto={setTexto} ocupado={ocupado} redis={leitura?.redis !== false}
            salvar={() => salvarDirecao('equipe')} claude={() => levarProClaude(null, texto)} />
          <p className="mt-5 text-[10px] font-black uppercase tracking-widest text-zinc-400">Quadro de direções</p>
          <ListaDirecoes lista={leitura?.direcoes ?? []} marcar={marcar} ocupado={ocupado} comNome />
        </aside>
      )}
    </main>
  );
}

function Comando({ agente, texto, setTexto, ocupado, redis, salvar, claude }: { agente: AgenteEscritorio | null; texto: string; setTexto: (t: string) => void; ocupado: boolean; redis: boolean; salvar: () => void; claude: () => void }) {
  const doClaude = !agente || agente.ala === 'claude';
  return (
    <div className="mt-5 rounded-2xl border border-yellow-400/30 bg-yellow-400/[.04] p-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-yellow-300">{agente ? `Dar uma direção para ${agente.nome}` : 'Direção para a equipe toda'}</p>
      <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={500} rows={3} placeholder="Ex.: prioridade total para notícias da estreia contra o Corinthians"
        className="mt-2 w-full resize-none rounded-xl border border-white/15 bg-black/60 p-3 text-sm outline-none focus:border-yellow-400" />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" disabled={ocupado || texto.trim().length < 3 || !redis} onClick={salvar} className="rounded-xl bg-yellow-400 px-4 py-2 text-xs font-black uppercase text-black disabled:opacity-40">Salvar no quadro</button>
        {doClaude && <button type="button" disabled={texto.trim().length < 3} onClick={claude} className="rounded-xl border border-white/20 px-4 py-2 text-xs font-black uppercase disabled:opacity-40">Levar pro Claude</button>}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-zinc-400">
        {agente?.ala === 'site'
          ? 'A direção fica no quadro e no post-it da mesa. Os robôs do site seguem as regras do código: ela não muda sozinha o que eles fazem. Nada é publicado nem enviado.'
          : 'A direção fica no quadro. "Levar pro Claude" copia o texto e abre o Claude Duet para você colar. Nada é publicado nem enviado sozinho.'}
      </p>
    </div>
  );
}

function ListaDirecoes({ lista, marcar, ocupado, comNome }: { lista: Direcao[]; marcar: (id: string, a: 'concluir' | 'apagar') => void; ocupado: boolean; comNome?: boolean }) {
  if (!lista.length) return <p className="mt-3 text-xs text-zinc-500">Nenhuma direção ainda.</p>;
  const nome = (id: string) => (id === 'equipe' ? 'Equipe toda' : AGENTES.find((a) => a.id === id)?.nome ?? id);
  return (
    <ul className="mt-3 space-y-2">
      {lista.map((d) => (
        <li key={d.id} className={`rounded-xl border p-3 text-sm ${d.feita ? 'border-white/5 bg-white/[.02] text-zinc-500 line-through' : 'border-yellow-300/30 bg-yellow-300/[.06]'}`}>
          {comNome && <b className="mr-1 text-yellow-300 no-underline">{nome(d.agente)}:</b>}{d.texto}
          <div className="mt-2 flex items-center gap-3 text-[10px] font-black uppercase text-zinc-400 no-underline">
            <span>{fmt(d.em)}</span>
            <button type="button" disabled={ocupado} onClick={() => marcar(d.id, 'concluir')} className="text-green-300">{d.feita ? 'Reabrir' : 'Concluída'}</button>
            <button type="button" disabled={ocupado} onClick={() => marcar(d.id, 'apagar')} className="text-red-300">Apagar</button>
          </div>
        </li>
      ))}
    </ul>
  );
}

const Bloco = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <div className="mt-4"><p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{t}</p><div className="mt-1 text-sm leading-relaxed text-zinc-200">{children}</div></div>
);
const Num = ({ n, r, alerta }: { n: string; r: string; alerta?: boolean }) => (
  <div className={`rounded-2xl border p-2 ${alerta && n !== '0' ? 'border-red-400/40 bg-red-500/10' : 'border-white/10 bg-white/[.03]'}`}><p className="text-2xl font-black">{n}</p><p className="text-[10px] font-black uppercase text-zinc-400">{r}</p></div>
);
function Tela({ children }: { children: React.ReactNode }) {
  return <main className="grid min-h-[100dvh] place-items-center bg-[#07070a] p-6 text-center text-white"><div><img src="/img/logo-o-novorizontino-transparente.png" alt="" className="mx-auto mb-6 h-16 w-auto" />{children}</div></main>;
}
