'use client';
// Painel do admin do Tigre FC: partidas, escalação oficial, placar, scouts, processamento de pontos,
// ligas patrocinadas e fechamento de competição. Acesso pela sessão Google com e-mail em TIGRE_FC_ADMINS.
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ELENCO_2027, FORMACOES, PAULISTAO_2027, SERIE_A_2027, POSICAO_LABEL } from '@/data/tigre-fc-2027';
import { COMPETICOES, nomeCompeticao, type Scout } from '@/lib/tigre-fc/pontuacao';
import AdminBoatos from './AdminBoatos';
import AdminAutomacao from './AdminAutomacao';
import AdminSimulacao from './AdminSimulacao';
import AdminEscudos from './AdminEscudos';
import AdminDuda from './AdminDuda';
import AdminRadar from './AdminRadar';
import AdminRedacaoQuente from './AdminRedacaoQuente';
import AdminTermometroPesos from './AdminTermometroPesos';
import AdminMinijogos from './AdminMinijogos';
import AdminPatrocinio from './AdminPatrocinio';
import AdminFunil from './AdminFunil';
import AdminInstagram from './AdminInstagram';

type Partida = {
  id: string; competicao: string; rodada: number; adversario: string; mando: string; inicio: string; status: string;
  placarNov: number | null; placarAdv: number | null; formacaoOficial: string | null; titularesOficiais: string[]; escalacoes?: number;
  horarioConfirmado?: boolean; local?: string | null;
};

const api = async (corpo?: Record<string, unknown>, q = '') => {
  const r = await fetch(`/api/tigre-fc/admin${q}`, corpo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) } : { cache: 'no-store' });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.motivo ?? `Erro ${r.status}`);
  return d;
};

const fmt = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
const ADVERSARIOS = [...new Set([...PAULISTAO_2027.map((c) => c.nome), ...SERIE_A_2027.map((c) => c.nome)])].filter((n) => !/novorizontino/i.test(n)).sort();

export default function AdminTigreFc() {
  const [acesso, setAcesso] = useState<'carregando' | 'ok' | 'negado' | 'deslogado'>('carregando');
  const [partidas, setPartidas] = useState<Partida[]>([]);
  const [aberta, setAberta] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);

  const recarregar = useCallback(async () => {
    try { const d = await api(); setPartidas(d.partidas ?? []); setAcesso('ok'); }
    catch { setAcesso('negado'); }
  }, []);

  useEffect(() => {
    fetch('/api/tigre-fc/eu', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      if (!d.logado) setAcesso('deslogado'); else if (!d.admin) setAcesso('negado'); else recarregar();
    }).catch(() => setAcesso('negado'));
  }, [recarregar]);

  const avisar = (ok: boolean, t: string) => { setMsg({ ok, t }); setTimeout(() => setMsg(null), 6000); };

  if (acesso === 'carregando') return <Tela><p className="text-zinc-400">Carregando…</p></Tela>;
  if (acesso === 'deslogado') return <Tela><p>Entre com o Google primeiro.</p><a className="mt-4 inline-block bg-yellow-500 px-5 py-3 font-black text-black" href="/api/auth/google?volta=/admin/tigre-fc">Entrar</a></Tela>;
  if (acesso === 'negado') return <Tela><p>Acesso restrito. O seu e-mail precisa estar em <code>TIGRE_FC_ADMINS</code> na Vercel.</p></Tela>;

  return (
    <Tela>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black uppercase italic">Admin · Tigre FC</h1>
        <div className="flex gap-4"><Link href="/admin/painel" className="text-xs font-black uppercase tracking-widest text-green-400">● Painel ao vivo</Link>
        <Link href="/tigre-fc" className="text-xs font-black uppercase tracking-widest text-yellow-500">← Voltar ao jogo</Link></div>
      </div>
      {msg && <p role="status" className={`mt-4 rounded-xl border p-3 text-sm ${msg.ok ? 'border-green-400/40 bg-green-500/10 text-green-200' : 'border-red-400/40 bg-red-500/10 text-red-200'}`}>{msg.t}</p>}

      {/* Dia a dia: alertas, Radar e jogos */}
      <AdminDuda avisar={avisar} />
      <div className="mt-6"><AdminRedacaoQuente avisar={avisar} /></div>
      <div className="mt-6"><AdminTermometroPesos avisar={avisar} /></div>
      <div className="mt-6"><AdminMinijogos /></div>
      <div className="mt-6"><AdminRadar avisar={avisar} /></div>
      <div className="mt-6"><Gaveta titulo="💬 Instagram: comentários e direct"><AdminInstagram avisar={avisar} /></Gaveta></div>

      <section className="mt-8">
        <h2 className="text-xl font-black uppercase italic">Partidas</h2>
        {partidas.length === 0 && <p className="mt-3 text-zinc-500">Nenhuma partida cadastrada.</p>}
        <ul className="mt-3 space-y-2">
          {partidas.map((p) => (
            <li key={p.id} className="rounded-2xl border border-white/10 bg-zinc-950">
              <button type="button" onClick={() => setAberta(aberta === p.id ? null : p.id)} className="flex w-full flex-wrap items-center gap-3 p-4 text-left">
                <span className="rounded-full border border-white/15 px-2 py-1 text-[10px] font-black uppercase">{p.status}</span>
                <span className="font-black">{nomeCompeticao(p.competicao)} · R{p.rodada} · {p.mando === 'casa' ? 'x' : '@'} {p.adversario}</span>
                <span className="text-sm text-zinc-500">{fmt(p.inicio)}</span>
                {p.placarNov !== null && <span className="font-black text-yellow-400">{p.placarNov} × {p.placarAdv}</span>}
                {p.horarioConfirmado === false && <span className="rounded-full bg-orange-500/20 px-2 py-1 text-[10px] font-black uppercase text-orange-300">horário a confirmar</span>}
                <span className="ml-auto text-xs text-zinc-500">{p.escalacoes ?? 0} escalações</span>
              </button>
              {aberta === p.id && <EditorPartida id={p.id} onMudou={recarregar} avisar={avisar} />}
            </li>
          ))}
        </ul>
      </section>

      {/* Uso ocasional: fica fechado até precisar */}
      <h2 className="mt-12 text-xs font-black uppercase tracking-[0.3em] text-zinc-500">Mais ferramentas</h2>
      <div className="mt-3 space-y-2">
        <Gaveta titulo="📊 Funil e engajamento"><AdminFunil /></Gaveta>
        <Gaveta titulo="➕ Cadastrar partida">
          <NovaPartida onCriada={(id) => { avisar(true, 'Partida criada.'); recarregar(); setAberta(id); }} onErro={(t) => avisar(false, t)} />
        </Gaveta>
        <Gaveta titulo="⚙️ Automação e log"><AdminAutomacao avisar={avisar} /></Gaveta>
        <Gaveta titulo="🗣️ Vem ou Não Vem (boatos)"><AdminBoatos avisar={avisar} /></Gaveta>
        <Gaveta titulo="🤝 Patrocínio e liga patrocinada"><LigaPatrocinada avisar={avisar} /><AdminPatrocinio avisar={avisar} /></Gaveta>
        <Gaveta titulo="🛡️ Escudos"><AdminEscudos /></Gaveta>
        <Gaveta titulo="🤖 Simulação com bots"><AdminSimulacao avisar={avisar} /></Gaveta>
        <Gaveta titulo="🧰 Ferramentas de manutenção"><Ferramentas avisar={avisar} /></Gaveta>
      </div>
    </Tela>
  );
}

/** Seção recolhível: o título fica visível e o conteúdo só abre quando precisa. */
function Gaveta({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl border border-white/10 bg-zinc-950/60 [&_section]:mt-0 [&_section]:border-0 [&_section]:bg-transparent">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-black uppercase tracking-wide text-zinc-200 [&::-webkit-details-marker]:hidden">
        {titulo}<span className="text-zinc-500 transition group-open:rotate-45">+</span>
      </summary>
      <div className="px-4 pb-4">{children}</div>
    </details>
  );
}

function NovaPartida({ onCriada, onErro }: { onCriada: (id: string) => void; onErro: (t: string) => void }) {
  const [f, setF] = useState({ competicao: COMPETICOES[0].id, rodada: 1, adversario: '', mando: 'casa', data: '', hora: '16:00' });
  async function criar() {
    try {
      const d = await api({ acao: 'criar-partida', competicao: f.competicao, rodada: f.rodada, adversario: f.adversario, mando: f.mando, inicio: `${f.data}T${f.hora}:00-03:00` });
      onCriada(d.id);
    } catch (e) { onErro((e as Error).message); }
  }
  const campo = 'rounded-xl border border-white/15 bg-black px-3 py-3 text-sm text-white';
  return (
    <section className="mt-6 rounded-2xl border border-yellow-500/30 bg-yellow-500/[.04] p-4">
      <h2 className="text-sm font-black uppercase tracking-widest text-yellow-500">Nova partida</h2>
      <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-6">
        <select className={campo} value={f.competicao} onChange={(e) => setF({ ...f, competicao: e.target.value })}>{COMPETICOES.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
        <input className={campo} type="number" min={1} max={60} value={f.rodada} onChange={(e) => setF({ ...f, rodada: Number(e.target.value) })} aria-label="Rodada" />
        <input className={campo} list="adversarios" placeholder="Adversário" value={f.adversario} onChange={(e) => setF({ ...f, adversario: e.target.value })} />
        <datalist id="adversarios">{ADVERSARIOS.map((a) => <option key={a} value={a} />)}</datalist>
        <select className={campo} value={f.mando} onChange={(e) => setF({ ...f, mando: e.target.value })}><option value="casa">Em casa</option><option value="fora">Fora</option></select>
        <input className={campo} type="date" value={f.data} onChange={(e) => setF({ ...f, data: e.target.value })} aria-label="Data" />
        <input className={campo} type="time" value={f.hora} onChange={(e) => setF({ ...f, hora: e.target.value })} aria-label="Hora (Brasília)" />
      </div>
      <button type="button" onClick={criar} disabled={!f.adversario || !f.data} className="mt-3 rounded-xl bg-yellow-500 px-5 py-3 text-xs font-black uppercase tracking-widest text-black disabled:opacity-40">Criar partida</button>
      <p className="mt-2 text-xs text-zinc-500">A escalação trava sozinha no horário do jogo (horário de Brasília).</p>
    </section>
  );
}

type LinhaScout = Scout & { jogou: boolean };

function EditorPartida({ id, onMudou, avisar }: { id: string; onMudou: () => void; avisar: (ok: boolean, t: string) => void }) {
  const [p, setP] = useState<Partida | null>(null);
  const [placar, setPlacar] = useState<{ nov: string; adv: string }>({ nov: '', adv: '' });
  const [formacao, setFormacao] = useState('');
  const [scouts, setScouts] = useState<Record<string, LinhaScout>>({});
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    api(undefined, `?acao=partida&id=${encodeURIComponent(id)}`).then((d) => {
      const partida = d.partida as Partida;
      setP(partida);
      setPlacar({ nov: partida.placarNov?.toString() ?? '', adv: partida.placarAdv?.toString() ?? '' });
      setFormacao(partida.formacaoOficial ?? '');
      const m: Record<string, LinhaScout> = {};
      for (const a of ELENCO_2027) m[a.id] = { atletaId: a.id, titular: partida.titularesOficiais.includes(a.id), minutos: 0, gols: 0, assist: 0, amarelo: 0, vermelho: 0, jogou: false };
      for (const s of d.scouts as Scout[]) m[s.atletaId] = { ...s, jogou: true };
      setScouts(m);
    }).catch((e) => avisar(false, (e as Error).message));
  }, [id, avisar]);

  const titulares = useMemo(() => Object.values(scouts).filter((s) => s.titular).map((s) => s.atletaId), [scouts]);
  const muda = (aid: string, campo: keyof LinhaScout, v: number | boolean) =>
    setScouts((m) => {
      const s = { ...m[aid], [campo]: v };
      if (campo === 'titular' && v === true && !s.jogou) { s.jogou = true; s.minutos = s.minutos || 90; }
      if (campo === 'jogou' && v === true && !s.minutos) s.minutos = s.titular ? 90 : 20;
      if (campo === 'jogou' && v === false) { s.titular = false; s.minutos = 0; }
      return { ...m, [aid]: s };
    });

  async function salvar(processar = false) {
    if (titulares.length && titulares.length !== 11) { avisar(false, `Marque exatamente 11 titulares (agora: ${titulares.length}).`); return; }
    setOcupado(true);
    try {
      await api({
        acao: 'salvar-resultado', id, placarNov: placar.nov, placarAdv: placar.adv, formacaoOficial: formacao || null,
        titularesOficiais: titulares, scouts: Object.values(scouts).filter((s) => s.jogou && s.minutos > 0),
      });
      if (processar) {
        const r = await api({ acao: 'processar', id });
        avisar(true, `Pontos calculados: ${r.escalacoes} escalações · média ${r.media} · maior ${r.maior}.`);
      } else avisar(true, 'Resultado e scouts salvos.');
      onMudou();
    } catch (e) { avisar(false, (e as Error).message); }
    setOcupado(false);
  }

  async function remover() {
    if (!confirm('Apagar esta partida e todas as escalações dela? Não dá para desfazer.')) return;
    try { await api({ acao: 'remover-partida', id }); avisar(true, 'Partida removida.'); onMudou(); }
    catch (e) { avisar(false, (e as Error).message); }
  }

  if (!p) return <div className="border-t border-white/10 p-4 text-sm text-zinc-500">Carregando…</div>;
  const num = 'w-14 rounded-lg border border-white/15 bg-black px-2 py-2 text-center text-sm';

  return (
    <div className="space-y-4 border-t border-white/10 p-4">
      <HorarioOficial p={p} avisar={avisar} onMudou={onMudou} />
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs">Placar Novorizontino<input className={`${num} mt-1 block`} type="number" min={0} value={placar.nov} onChange={(e) => setPlacar({ ...placar, nov: e.target.value })} /></label>
        <label className="text-xs">Placar {p.adversario}<input className={`${num} mt-1 block`} type="number" min={0} value={placar.adv} onChange={(e) => setPlacar({ ...placar, adv: e.target.value })} /></label>
        <label className="text-xs">Formação oficial
          <select className="mt-1 block rounded-lg border border-white/15 bg-black px-3 py-2 text-sm" value={formacao} onChange={(e) => setFormacao(e.target.value)}>
            <option value="">—</option>{Object.keys(FORMACOES).map((f) => <option key={f}>{f}</option>)}
          </select>
        </label>
        <span className={`text-xs font-black ${titulares.length === 11 ? 'text-green-400' : 'text-zinc-500'}`}>{titulares.length}/11 titulares</span>
      </div>
      <p className="text-xs text-zinc-500">
        Dica: lance a <b>escalação oficial</b> (titulares + formação) assim que ela sair, antes do jogo, e salve. Depois do apito final, complete placar e scouts e clique em <b>Calcular pontos</b>. Pode recalcular quantas vezes quiser.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="text-[10px] uppercase tracking-widest text-zinc-500">
            <tr><th className="p-2 text-left">Jogador</th><th>Titular</th><th>Jogou</th><th>Min</th><th>Gols</th><th>Assist.</th><th>🟨</th><th>🟥</th></tr>
          </thead>
          <tbody>
            {ELENCO_2027.map((a) => {
              const s = scouts[a.id];
              if (!s) return null;
              return (
                <tr key={a.id} className={`border-t border-white/5 ${s.jogou ? '' : 'opacity-50'}`}>
                  <td className="p-2"><b>{a.nome}</b> <span className="text-xs text-zinc-500">{POSICAO_LABEL[a.posicao]}</span></td>
                  <td className="text-center"><input type="checkbox" checked={s.titular} onChange={(e) => muda(a.id, 'titular', e.target.checked)} aria-label={`${a.nome} titular`} /></td>
                  <td className="text-center"><input type="checkbox" checked={s.jogou} onChange={(e) => muda(a.id, 'jogou', e.target.checked)} aria-label={`${a.nome} jogou`} /></td>
                  {(['minutos', 'gols', 'assist', 'amarelo', 'vermelho'] as const).map((c) => (
                    <td key={c} className="p-1 text-center"><input className={num} type="number" min={0} disabled={!s.jogou} value={s[c]} onChange={(e) => muda(a.id, c, Number(e.target.value))} aria-label={`${a.nome} ${c}`} /></td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={ocupado} onClick={() => salvar(false)} className="rounded-xl border border-white/20 px-5 py-3 text-xs font-black uppercase tracking-widest">Salvar</button>
        <button type="button" disabled={ocupado || placar.nov === '' || placar.adv === ''} onClick={() => salvar(true)} className="rounded-xl bg-yellow-500 px-5 py-3 text-xs font-black uppercase tracking-widest text-black disabled:opacity-40">⚡ Salvar e calcular pontos</button>
        <button type="button" onClick={remover} className="ml-auto rounded-xl border border-red-500/40 px-5 py-3 text-xs font-black uppercase tracking-widest text-red-300">Apagar partida</button>
      </div>
    </div>
  );
}

function LigaPatrocinada({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [f, setF] = useState({ nome: '', patrocinador: '', logo: '', link: '' });
  const campo = 'rounded-xl border border-white/15 bg-black px-3 py-3 text-sm text-white';
  async function criar() {
    try { const r = await api({ acao: 'criar-liga-patrocinada', ...f }); avisar(true, `Liga criada. Código: ${r.codigo}`); setF({ nome: '', patrocinador: '', logo: '', link: '' }); }
    catch (e) { avisar(false, (e as Error).message); }
  }
  return (
    <section className="mt-10 rounded-2xl border border-white/10 bg-zinc-950 p-4">
      <h2 className="text-sm font-black uppercase tracking-widest text-yellow-500">Liga patrocinada</h2>
      <p className="mt-1 text-xs text-zinc-500">Aparece para todos em /tigre-fc/ligas com a marca do patrocinador. Antes de prometer prêmio, confirme as regras de promoção comercial.</p>
      <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-4">
        <input className={campo} placeholder="Nome da liga" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
        <input className={campo} placeholder="Patrocinador" value={f.patrocinador} onChange={(e) => setF({ ...f, patrocinador: e.target.value })} />
        <input className={campo} placeholder="Logo (https://… ou /img/…)" value={f.logo} onChange={(e) => setF({ ...f, logo: e.target.value })} />
        <input className={campo} placeholder="Link do patrocinador (https://…)" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} />
      </div>
      <button type="button" onClick={criar} disabled={!f.nome || !f.patrocinador} className="mt-3 rounded-xl border border-yellow-500/50 px-5 py-3 text-xs font-black uppercase tracking-widest text-yellow-400 disabled:opacity-40">Criar liga patrocinada</button>
    </section>
  );
}

function Ferramentas({ avisar }: { avisar: (ok: boolean, t: string) => void }) {
  const [comp, setComp] = useState(COMPETICOES[0].id);
  async function fechar() {
    if (!confirm(`Distribuir as divisões de ${nomeCompeticao(comp)} agora? Pode refazer depois se precisar.`)) return;
    try { const r = await api({ acao: 'fechar-competicao', competicao: comp }); avisar(true, `Divisões distribuídas para ${r.torcedores} torcedores.`); }
    catch (e) { avisar(false, (e as Error).message); }
  }
  async function reconstruir() {
    try { const r = await api({ acao: 'reconstruir-ranking-xp' }); avisar(true, `Ranking de XP reconstruído (${r.jogadores} jogadores).`); }
    catch (e) { avisar(false, (e as Error).message); }
  }
  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-zinc-950 p-4">
      <h2 className="text-sm font-black uppercase tracking-widest text-yellow-500">Ferramentas</h2>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <select className="rounded-xl border border-white/15 bg-black px-3 py-3 text-sm" value={comp} onChange={(e) => setComp(e.target.value)}>{COMPETICOES.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
        <button type="button" onClick={fechar} className="rounded-xl border border-white/20 px-5 py-3 text-xs font-black uppercase tracking-widest">🏅 Fechar competição (divisões)</button>
        <button type="button" onClick={reconstruir} className="rounded-xl border border-white/20 px-5 py-3 text-xs font-black uppercase tracking-widest">♻️ Reconstruir ranking de XP</button>
      </div>
    </section>
  );
}

function HorarioOficial({ p, avisar, onMudou }: { p: Partida; avisar: (ok: boolean, t: string) => void; onMudou: () => void }) {
  const loc = new Date(p.inicio);
  const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(loc);
  const hora = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false }).format(loc);
  const [f, setF] = useState({ data: dia, hora });
  async function salvar() {
    try {
      await api({ acao: 'criar-partida', competicao: p.competicao, rodada: p.rodada, adversario: p.adversario, mando: p.mando, inicio: `${f.data}T${f.hora}:00-03:00` });
      avisar(true, 'Horário oficial salvo. A escalação passa a travar nesse horário.'); onMudou();
    } catch (e) { avisar(false, (e as Error).message); }
  }
  return (
    <div className={`flex flex-wrap items-end gap-2 rounded-xl border p-3 ${p.horarioConfirmado === false ? 'border-orange-500/40 bg-orange-500/5' : 'border-white/10'}`}>
      <span className="w-full text-xs font-black uppercase tracking-widest text-zinc-400">
        {p.horarioConfirmado === false ? '⏰ Horário provisório (trava às 11h). Quando a FPF divulgar, confirme aqui:' : 'Data e horário (Brasília)'}
      </span>
      <input type="date" value={f.data} onChange={(e) => setF({ ...f, data: e.target.value })} className="rounded-lg border border-white/15 bg-black px-3 py-2 text-sm" />
      <input type="time" value={f.hora} onChange={(e) => setF({ ...f, hora: e.target.value })} className="rounded-lg border border-white/15 bg-black px-3 py-2 text-sm" />
      <button type="button" onClick={salvar} className="rounded-lg bg-yellow-500 px-4 py-2 text-[11px] font-black uppercase text-black">Confirmar horário</button>
    </div>
  );
}

function Tela({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-black p-4 text-white md:p-8"><div className="mx-auto max-w-5xl">{children}</div></main>;
}
