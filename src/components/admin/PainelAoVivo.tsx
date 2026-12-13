'use client';
// Painel ao vivo do portal e do Tigre FC (admin). Atualiza a cada 15 s e gera o card "em números" em PNG.
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import type { Painel } from '@/lib/metricas';

const num = (n: number) => n.toLocaleString('pt-BR');
const ORIGEM: Record<string, string> = { direto: 'WhatsApp / direto', busca: 'Google e buscadores', instagram: 'Instagram', facebook: 'Facebook', ia: 'ChatGPT e outras IAs', whatsapp: 'WhatsApp (link)', x: 'X / Threads', video: 'YouTube / TikTok', outros: 'Outros sites' };
const SECAO: Record<string, string> = { 'tigre-fc': 'Tigre FC', noticias: 'Notícias', home: 'Página inicial', outras: 'Outras páginas' };
const diaBR = (iso: string) => iso.slice(8, 10) + '/' + iso.slice(5, 7);

function Barras({ dados, rotulo, altura = 120 }: { dados: { k: string; v: number }[]; rotulo?: (k: string) => string; altura?: number }) {
  const max = Math.max(1, ...dados.map((d) => d.v));
  return (
    <div className="flex items-end gap-1" style={{ height: altura + 28 }}>
      {dados.map((d) => (
        <div key={d.k} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${rotulo ? rotulo(d.k) : d.k}: ${num(d.v)}`}>
          <span className="text-[10px] font-bold text-zinc-400">{d.v || ''}</span>
          <div className="w-full rounded-t bg-gradient-to-t from-yellow-600 to-yellow-400" style={{ height: Math.max(2, (d.v / max) * altura) }} />
          <span className="text-[9px] text-zinc-500">{rotulo ? rotulo(d.k) : d.k}</span>
        </div>
      ))}
    </div>
  );
}

function Kpi({ v, r, destaque = false, sub }: { v: string; r: string; destaque?: boolean; sub?: string }) {
  return (
    <div className={`rounded-2xl border-t-4 border-yellow-500 p-4 ${destaque ? 'bg-yellow-500 text-black' : 'bg-white/[.05]'}`}>
      <div className={`font-black italic leading-none tracking-tighter ${destaque ? 'text-5xl' : 'text-4xl text-yellow-400'}`}>{v}</div>
      <div className={`mt-2 text-xs font-bold uppercase tracking-widest ${destaque ? 'text-black/70' : 'text-zinc-400'}`}>{r}</div>
      {sub && <div className={`mt-1 text-xs ${destaque ? 'text-black/60' : 'text-zinc-500'}`}>{sub}</div>}
    </div>
  );
}

export default function PainelAoVivo() {
  const [d, setD] = useState<Painel | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [ig, setIg] = useState({ views: '', seg: '' });

  const carregar = useCallback(() => {
    fetch('/api/admin/painel', { cache: 'no-store' }).then(async (r) => {
      const x = await r.json().catch(() => ({}));
      if (r.status === 403) { setErro('deslogado'); return; }
      if (!x.ok) { setErro(x.motivo ?? 'Falhou ao carregar.'); return; }
      setErro(null); setD(x);
    }).catch(() => setErro('Sem conexão.'));
  }, []);
  useEffect(() => {
    carregar();
    const t = setInterval(() => { if (document.visibilityState === 'visible') carregar(); }, 15000);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lê o que o admin digitou da última vez (só existe no navegador)
    try { const s = JSON.parse(localStorage.getItem('painel_ig') ?? '{}'); setIg({ views: s.views ?? '', seg: s.seg ?? '' }); } catch { /* */ }
    return () => clearInterval(t);
  }, [carregar]);
  useEffect(() => { try { localStorage.setItem('painel_ig', JSON.stringify(ig)); } catch { /* */ } }, [ig]);

  if (erro === 'deslogado') return (
    <main className="min-h-screen bg-black p-8 text-white"><p>Acesso restrito ao admin.</p>
      <a className="mt-4 inline-block bg-yellow-500 px-5 py-3 font-black text-black" href="/api/auth/google?volta=/admin/painel">Entrar com Google</a></main>
  );

  const card = (formato: 'feed' | 'story') => `/api/admin/painel/card?formato=${formato}&ig_views=${encodeURIComponent(ig.views.replace(/\D/g, ''))}&ig_seg=${encodeURIComponent(ig.seg.replace(/\D/g, ''))}`;
  const hora = new Date().getHours();
  const horas = Array.from({ length: hora + 1 }, (_, h) => ({ k: String(h), v: d?.visitas.porHora.find((x) => x.hora === h)?.pv ?? 0 }));

  return (
    <main className="min-h-screen bg-[#0B0A07] bg-[radial-gradient(circle_at_85%_0%,rgba(245,196,0,.16),transparent_45%)] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-yellow-500">Portal O Novorizontino · Tigre FC</p>
            <h1 className="mt-1 text-5xl font-black uppercase italic leading-none tracking-tighter md:text-6xl">Painel <span className="text-yellow-400">ao vivo</span></h1>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-green-500/40 bg-green-500/10 px-4 py-3">
            <span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex h-3 w-3 rounded-full bg-green-400" /></span>
            <div><div className="text-3xl font-black leading-none">{d ? num(d.visitas.online) : '–'}</div><div className="text-[10px] font-bold uppercase tracking-widest text-green-300">no site agora</div></div>
          </div>
        </div>
        {erro && erro !== 'deslogado' && <p className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 p-3 text-sm text-red-200">{erro}</p>}
        <p className="mt-2 text-xs text-zinc-500">{d ? `Atualizado às ${new Date(d.atualizadoEm).toLocaleTimeString('pt-BR')} · atualiza sozinho a cada 15 s` : 'Carregando…'}</p>

        {d && <>
          <section className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Kpi destaque v={num(d.jogadores.total)} r="Torcedores no Tigre FC" sub={`+${num(d.jogadores.hoje)} hoje · +${num(d.jogadores.semana)} em 7 dias`} />
            <Kpi v={num(d.jogadores.ativosHoje)} r="Jogaram hoje" sub={`${num(d.jogadores.ativosSemana)} na semana`} />
            <Kpi v={num(d.visitas.hoje.unicos)} r="Visitantes hoje" sub={`${num(d.visitas.hoje.pv)} páginas vistas`} />
            <Kpi v={num(d.visitas.semana.unicos)} r="Visitantes em 7 dias" sub={`${num(d.visitas.semana.pv)} páginas vistas`} />
            <Kpi v={num(d.hoje.xp)} r="XP distribuído hoje" sub={`${num(d.hoje.acoes)} ações no jogo`} />
            <Kpi v={num(d.hoje.quemE)} r="Acertos no Quem é o Tigre? hoje" />
            <Kpi v={num(d.hoje.leituras)} r="Matérias lidas até o fim hoje" sub={`${num(d.total.leituras)} no total`} />
            <Kpi v={d.retencao?.d1 !== null && d.retencao?.d1 !== undefined ? `${d.retencao.d1}%` : '–'} r="Voltam no dia seguinte (D1)" sub={`base: ${num(d.retencao?.base1 ?? 0)} jogadores`} />
            <Kpi v={d.retencao?.d7 !== null && d.retencao?.d7 !== undefined ? `${d.retencao.d7}%` : '–'} r="Voltam na 1ª semana (D7)" sub={`base: ${num(d.retencao?.base7 ?? 0)} jogadores`} />
            <Kpi v={d.retencao?.d30 !== null && d.retencao?.d30 !== undefined ? `${d.retencao.d30}%` : '–'} r="Seguem no 1º mês (D30)" sub={d.retencao?.base30 ? `base: ${num(d.retencao.base30)}` : 'conta a partir de 30 dias'} />
            <Kpi v={(d.retencao?.diasPorSemana ?? 0).toLocaleString('pt-BR')} r="Dias ativos por semana (média)" sub={d.retencao?.conversao !== null && d.retencao?.conversao !== undefined ? `${d.retencao.conversao.toLocaleString('pt-BR')}% dos visitantes viraram jogadores (7 dias)` : ''} />
            <Kpi v={d.proxima ? num(d.proxima.escalados) : '–'} r="Escalados para a próxima rodada" sub={d.proxima ? `${d.proxima.mando === 'casa' ? 'x' : '@'} ${d.proxima.adversario}` : ''} />
          </section>

          <section className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-yellow-500">Páginas vistas hoje, por hora</h2>
              <div className="mt-3"><Barras dados={horas} rotulo={(k) => `${k}h`} /></div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-yellow-500">Visitantes por dia · 14 dias</h2>
              <div className="mt-3"><Barras dados={d.visitas.porDia.map((x) => ({ k: x.dia, v: x.unicos }))} rotulo={diaBR} /></div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-yellow-500">Novos jogadores por dia · 14 dias</h2>
              <div className="mt-3"><Barras dados={d.novosPorDia.map((x) => ({ k: x.dia, v: x.n }))} rotulo={diaBR} /></div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-yellow-500">De onde chegam · 7 dias</h2>
              <ul className="mt-3 space-y-2">
                {d.visitas.origens.length === 0 && <li className="text-sm text-zinc-500">Contagem começou agora; as origens aparecem com as próximas visitas.</li>}
                {d.visitas.origens.map((o) => {
                  const tot = d.visitas.origens.reduce((a, b) => a + b.n, 0) || 1;
                  return (
                    <li key={o.origem}>
                      <div className="flex justify-between text-sm"><span>{ORIGEM[o.origem] ?? o.origem}</span><b>{num(o.n)} · {Math.round((o.n / tot) * 100)}%</b></div>
                      <div className="mt-1 h-2 rounded bg-white/10"><div className="h-2 rounded bg-yellow-500" style={{ width: `${(o.n / tot) * 100}%` }} /></div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          <section className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-yellow-500">Mais vistas · 7 dias</h2>
              <ol className="mt-3 space-y-1 text-sm">{d.visitas.paginas.map((p) => <li key={p.caminho} className="flex justify-between gap-2"><span className="truncate text-zinc-300">{p.caminho}</span><b>{num(p.pv)}</b></li>)}</ol>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-yellow-500">Agora no site</h2>
              <ul className="mt-3 space-y-1 text-sm">{d.visitas.agoraNo.length === 0 ? <li className="text-zinc-500">Ninguém nos últimos 5 minutos.</li> : d.visitas.agoraNo.map((p) => <li key={p.caminho} className="flex justify-between gap-2"><span className="truncate text-zinc-300">{p.caminho}</span><b>{p.n}</b></li>)}</ul>
              <h2 className="mt-4 text-xs font-black uppercase tracking-widest text-yellow-500">Por seção · 7 dias</h2>
              <ul className="mt-2 space-y-1 text-sm">{d.visitas.porSecao.map((p) => <li key={p.secao} className="flex justify-between"><span className="text-zinc-300">{SECAO[p.secao] ?? p.secao}</span><b>{num(p.pv)}</b></li>)}</ul>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[.03] p-4">
              <h2 className="text-xs font-black uppercase tracking-widest text-yellow-500">Comunidade e patrocínio</h2>
              <ul className="mt-3 space-y-1 text-sm">
                {[['XP total da torcida', d.total.xp], ['Palpites no Vem ou não vem', (d.total as Record<string, number>).palpites_boatos], ['Duelos 1×1', (d.total as Record<string, number>).duelos], ['Ligas', (d.total as Record<string, number>).ligas], ['Comentários nas matérias', (d.total as Record<string, number>).comentarios], ['Impressões de patrocínio · 30 dias', d.patrocinio.impressoes], ['Cliques em patrocinadores · 30 dias', d.patrocinio.cliques]].map(([a, b]) => (
                  <li key={String(a)} className="flex justify-between"><span className="text-zinc-300">{a}</span><b>{num(Number(b ?? 0))}</b></li>
                ))}
              </ul>
            </div>
          </section>

          <section className="mt-6 rounded-2xl border border-yellow-500/40 bg-yellow-500/[.06] p-4">
            <h2 className="text-xs font-black uppercase tracking-widest text-yellow-500">Card para Instagram e patrocinadores</h2>
            <p className="mt-1 text-sm text-zinc-400">Gera uma imagem com os números de agora. Os do Instagram são opcionais: copie do Metricool.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <input className="rounded-xl border border-white/15 bg-black px-3 py-3 text-sm" inputMode="numeric" placeholder="Visualizações no Instagram (30 dias), ex.: 89900" value={ig.views} onChange={(e) => setIg({ ...ig, views: e.target.value })} />
              <input className="rounded-xl border border-white/15 bg-black px-3 py-3 text-sm" inputMode="numeric" placeholder="Seguidores no Instagram, ex.: 1100" value={ig.seg} onChange={(e) => setIg({ ...ig, seg: e.target.value })} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={card('feed')} className="rounded-xl bg-yellow-500 px-5 py-3 text-xs font-black uppercase tracking-widest text-black">⬇ Baixar card do feed (1080×1350)</a>
              <a href={card('story')} className="rounded-xl border border-yellow-500 px-5 py-3 text-xs font-black uppercase tracking-widest text-yellow-400">⬇ Baixar card do story (1080×1920)</a>
              <Link href="/admin/tigre-fc" className="rounded-xl border border-white/20 px-5 py-3 text-xs font-black uppercase tracking-widest">Admin do Tigre FC</Link>
            </div>
          </section>
          <p className="mt-4 text-xs text-zinc-600">Visitas contadas pelo próprio portal desde 13/12/2026, sem cookies e sem guardar IP. O histórico anterior está no Vercel Analytics.</p>
        </>}
      </div>
    </main>
  );
}
