'use client';
// "Quem é o Tigre?" — desafio diário: foto borrada + 6 chutes com pistas coloridas,
// sequência de dias, arte de story 9:16 e texto com quadradinhos para compartilhar.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ELENCO_2027, POSICAO_LABEL, type Posicao } from '@/data/tigre-fc-2027';
import BotaoGoogle from '@/components/tigre-fc/jogador/BotaoGoogle';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { vibrar } from '@/lib/tigre-fc/vibrar';
import { som } from '@/lib/tigre-fc/som';
import ArteStory from './ArteStory';
import { capturarPng } from '@/lib/tigre-fc/captura';
import { compartilharArte, ehAndroid, prepararArte, type ArteCompartilhavel } from '@/lib/tigre-fc/compartilhar-arte';
import { comOrigem } from '@/lib/origem';

type Estado = 'certo' | 'perto' | 'errado';
type Comparacao = {
  posicao: { valor: Posicao; estado: Estado };
  numero: { valor: number | null; estado: Estado; seta: 'acima' | 'abaixo' | null };
  contrato: { valor: number; estado: Estado; seta: 'acima' | 'abaixo' | null };
  situacao: { valor: string; estado: Estado };
};
export type Chute = { id: string; nome: string; c: Comparacao; acertou: boolean };
type Revelado = { id: string; nome: string; posicao: Posicao; numero: number | null; detalhe: string | null };
type Jogo = { numero: number; chutes: Chute[]; fim: 'ganhou' | 'perdeu' | null; revelado: Revelado | null };
type Stats = { jogos: number; vitorias: number; sequencia: number; melhor: number; dist: number[]; ultimo: number };

const DESFOQUE = [26, 20, 14, 9, 5, 2];
const MAX = 6;
const STATS0: Stats = { jogos: 0, vitorias: 0, sequencia: 0, melhor: 0, dist: [0, 0, 0, 0, 0, 0], ultimo: 0 };
const SITUACAO: Record<string, string> = { renovado: 'Renovou', contrato: 'Contrato 27+', definir: 'A definir', reforco: 'Reforço', integrado: 'Integrado' };
const COR: Record<Estado, string> = { certo: 'bg-green-500 text-black border-green-400', perto: 'bg-yellow-400 text-black border-yellow-300', errado: 'bg-zinc-800 text-zinc-300 border-zinc-700' };
const EMOJI: Record<Estado, string> = { certo: '🟩', perto: '🟨', errado: '⬛' };

const ler = <T,>(k: string, d: T): T => { try { const r = localStorage.getItem(k); return r ? { ...d, ...JSON.parse(r) } : d; } catch { return d; } };
const gravar = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sem storage */ } };

function Contagem({ ate }: { ate: string }) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const f = Math.max(0, new Date(ate).getTime() - agora);
  const p = (v: number) => String(v).padStart(2, '0');
  return <span className="tabular-nums">{p(Math.floor(f / 3600000))}:{p(Math.floor(f / 60000) % 60)}:{p(Math.floor(f / 1000) % 60)}</span>;
}

export function textoCompartilhar(numero: number, chutes: Chute[], ganhou: boolean, sequencia: number) {
  const linhas = chutes.map((x) => [x.c.posicao, x.c.numero, x.c.contrato, x.c.situacao].map((v) => EMOJI[v.estado]).join('') + (x.acertou ? '🐯' : ''));
  return `Quem é o Tigre? #${numero} ${ganhou ? `${chutes.length}/${MAX}` : `X/${MAX}`}${sequencia > 1 ? ` 🔥${sequencia}` : ''}\n${linhas.join('\n')}\n\nonovorizontino.com.br/tigre-fc/quem-e`;
}

export default function QuemEoTigre() {
  const [info, setInfo] = useState<{ numero: number; proximo: string; logado: boolean } | null>(null);
  const [jogo, setJogo] = useState<Jogo | null>(null);
  const [stats, setStats] = useState<Stats>(STATS0);
  const [busca, setBusca] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [gerando, setGerando] = useState(false);
  const arteRef = useRef<HTMLDivElement>(null);
  // Arte do story gerada assim que o resultado aparece, para o toque abrir o menu de compartilhar na hora
  const arteProntaRef = useRef<{ chave: string; arte: ArteCompartilhavel } | null>(null);
  const gerandoArteRef = useRef<Promise<ArteCompartilhavel | null> | null>(null);

  const chave = (n: number) => `tfc27:quem-e:${n}`;

  useEffect(() => {
    fetch('/api/tigre-fc/quem-e', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      setInfo(d);
      setJogo(ler<Jogo>(chave(d.numero), { numero: d.numero, chutes: [], fim: null, revelado: null }));
      setStats(ler<Stats>('tfc27:quem-e:stats', STATS0));
    }).catch(() => setAviso('Sem conexão agora. Tente de novo em instantes.'));
  }, []);

  useEffect(() => { if (jogo) gravar(chave(jogo.numero), jogo); }, [jogo]);

  // Save na nuvem trouxe o progresso de outro aparelho
  useEffect(() => {
    const h = () => {
      if (info) setJogo(ler<Jogo>(chave(info.numero), { numero: info.numero, chutes: [], fim: null, revelado: null }));
      setStats(ler<Stats>('tfc27:quem-e:stats', STATS0));
    };
    window.addEventListener('tfc27:nuvem', h);
    return () => window.removeEventListener('tfc27:nuvem', h);
  }, [info]);

  const usados = useMemo(() => new Set(jogo?.chutes.map((c) => c.id) ?? []), [jogo]);
  const sugestoes = useMemo(() => {
    const q = busca.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    if (!q) return [];
    return ELENCO_2027.filter((a) => !usados.has(a.id) && a.nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(q)).slice(0, 6);
  }, [busca, usados]);

  const fecharJogo = useCallback((ganhou: boolean, tentativas: number, numero: number) => {
    setStats((s) => {
      if (s.ultimo === numero) return s;
      const seguida = s.ultimo === numero - 1;
      const sequencia = ganhou ? (seguida ? s.sequencia + 1 : 1) : 0;
      const dist = [...s.dist]; if (ganhou) dist[tentativas - 1]++;
      const n = { jogos: s.jogos + 1, vitorias: s.vitorias + (ganhou ? 1 : 0), sequencia, melhor: Math.max(s.melhor, sequencia), dist, ultimo: numero };
      gravar('tfc27:quem-e:stats', n);
      return n;
    });
  }, []);

  async function chutar(id: string) {
    if (!jogo || jogo.fim || enviando) return;
    const a = ELENCO_2027.find((x) => x.id === id); if (!a) return;
    setEnviando(true); setAviso(null); setBusca('');
    try {
      const tentativa = jogo.chutes.length + 1;
      const r = await fetch('/api/tigre-fc/quem-e', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ palpite: id, tentativa, numero: jogo.numero }) });
      const d = await r.json();
      if (d.motivo === 'novo-dia') { window.location.reload(); return; }
      if (!d.ok) { setAviso('Não deu certo agora. Tente de novo.'); setEnviando(false); return; }
      const chutes = [...jogo.chutes, { id, nome: a.nome, c: d.comparacao, acertou: d.acertou }];
      const fim = d.acertou ? 'ganhou' : tentativa >= MAX ? 'perdeu' : null;
      setJogo({ ...jogo, chutes, fim, revelado: d.revelado ?? null });
      if (d.acertou) som.acerto(); else som.errado();
      if (fim) {
        fecharJogo(fim === 'ganhou', tentativa, jogo.numero);
        // A foto está no topo da página: sobe para o torcedor ver a carta virar; as partículas saem no meio do giro
        window.scrollTo({ top: 0, behavior: 'smooth' });
        vibrar(fim === 'ganhou' ? [40, 30, 60] : 40);
        if (fim === 'ganhou') setTimeout(() => import('canvas-confetti').then((m) => m.default({ particleCount: 150, spread: 85, startVelocity: 42, origin: { y: 0.42 }, colors: ['#F5C400', '#FFE27A', '#111111', '#ffffff'], disableForReducedMotion: true })).catch(() => {}), 420);
      }
      if (d.xp) mostrarXp(d.xp);
    } catch { setAviso('Sem conexão. Tente de novo.'); }
    setEnviando(false);
  }

  async function compartilharTexto() {
    if (!jogo) return;
    const texto = textoCompartilhar(jogo.numero, jogo.chutes, jogo.fim === 'ganhou', stats.sequencia);
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    try {
      if (nav.share) { await nav.share({ text: texto }); return; }
      await navigator.clipboard.writeText(texto); setAviso('Resultado copiado! Cole no WhatsApp, X ou onde quiser.');
    } catch (e) { if ((e as Error)?.name !== 'AbortError') setAviso('Não consegui compartilhar. Tente o botão do WhatsApp.'); }
  }

  const chaveArte = jogo?.fim ? `${jogo.numero}-${jogo.chutes.length}-${jogo.fim}-${stats.sequencia}` : null;

  const gerarArte = useCallback(async (chaveAtual: string, numero: number): Promise<ArteCompartilhavel | null> => {
    if (arteProntaRef.current?.chave === chaveAtual) return arteProntaRef.current.arte;
    if (!arteRef.current) return null;
    const png = await capturarPng(arteRef.current, { width: 1080, height: 1920, backgroundColor: '#000' });
    const arte = await prepararArte(png, `quem-e-o-tigre-${numero}`, '#000');
    arteProntaRef.current = { chave: chaveAtual, arte };
    return arte;
  }, []);

  // Pré-gera a arte quando o jogo termina (e de novo se a sequência mudar)
  useEffect(() => {
    if (!chaveArte || !jogo) return;
    let vivo = true;
    const t = setTimeout(() => {
      if (!vivo) return;
      const p = gerarArte(chaveArte, jogo.numero).catch(() => null);
      gerandoArteRef.current = p;
    }, 400);
    return () => { vivo = false; clearTimeout(t); };
  }, [chaveArte, jogo, gerarArte]);

  async function compartilharStory() {
    if (!jogo || !chaveArte) return;
    setAviso(null);
    const texto = `Jogue em ${comOrigem('https://www.onovorizontino.com.br/tigre-fc/quem-e', 'story', 'quem-e')}`;
    let arte = arteProntaRef.current?.chave === chaveArte ? arteProntaRef.current.arte : null;
    if (!arte) {
      // Ainda gerando (ou falhou): espera e tenta assim mesmo
      setGerando(true);
      try {
        arte = (await gerandoArteRef.current) ?? null;
        if (!arte || arteProntaRef.current?.chave !== chaveArte) arte = await gerarArte(chaveArte, jogo.numero);
      } catch { arte = null; }
      setGerando(false);
      if (!arte) { setAviso('Não consegui gerar a imagem agora. Tente de novo.'); return; }
    }
    const r = await compartilharArte(arte, { titulo: `Quem é o Tigre? #${jogo.numero}`, texto });
    if (r === 'baixado') setAviso('Story salvo na galeria! Poste no Instagram e marque @o_novorizontino.');
    else if (r === 'enviado' && ehAndroid()) setAviso('Link do jogo copiado: é só colar na legenda.');
  }

  if (!info || !jogo) {
    return <Tela><div className="h-[520px] animate-pulse rounded-3xl bg-white/5" />{aviso && <p className="mt-4 text-center text-zinc-400">{aviso}</p>}</Tela>;
  }

  const tentativas = jogo.chutes.length;
  const blur = DESFOQUE[Math.min(tentativas, DESFOQUE.length - 1)];
  const texto = textoCompartilhar(jogo.numero, jogo.chutes, jogo.fim === 'ganhou', stats.sequencia);

  return (
    <Tela>
      {/* Cabeçalho */}
      <header className="text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.45em] text-yellow-500">Desafio diário · #{jogo.numero}</p>
        <h1 className="mt-2 text-4xl font-black uppercase italic leading-none tracking-tighter md:text-6xl">Quem é o <span className="text-yellow-500">Tigre?</span></h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-zinc-400">Descubra o jogador do elenco 2027 em até 6 chutes. A cada erro, a foto fica mais nítida.</p>
      </header>

      {/* Foto */}
      <div className="tfc-flip mx-auto mt-6 aspect-square w-full max-w-[300px]" data-virada={jogo.fim ? 'true' : 'false'}>
        <div className="tfc-flip-miolo">
          {/* Frente: jogador misterioso */}
          <div aria-hidden={Boolean(jogo.fim)} className="tfc-flip-face border-2 border-yellow-500/60 bg-zinc-900">
            <img src={`/api/tigre-fc/quem-e/foto?d=${jogo.numero}`} alt="Jogador misterioso"
              className="h-full w-full object-cover object-top transition-[filter] duration-700"
              style={{ filter: `blur(${blur}px) grayscale(0.6) brightness(.85)`, transform: 'scale(1.12)' }} />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent pb-3 pt-10 text-center text-5xl font-black text-yellow-500">?</span>
          </div>
          {/* Verso: revelado (só entra na página quando o jogo acaba) */}
          <div className="tfc-flip-face tfc-flip-verso border-2 border-yellow-400 bg-zinc-900">
            {jogo.fim && (
              <>
                <img src={`/api/tigre-fc/quem-e/foto?d=${jogo.numero}`} alt={jogo.revelado?.nome ?? 'Jogador do dia'} className="h-full w-full object-cover object-top" />
                {jogo.revelado && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent pb-3 pt-12 text-center">
                  <b className="block text-2xl font-black uppercase italic">{jogo.revelado.nome}</b>
                  <span className="text-[10px] font-black uppercase tracking-widest text-yellow-500">{jogo.revelado.detalhe ?? POSICAO_LABEL[jogo.revelado.posicao]}{jogo.revelado.numero ? ` · #${jogo.revelado.numero}` : ''}</span>
                </span>}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tentativas restantes */}
      <div className="mt-4 flex justify-center gap-1.5" aria-label={`${MAX - tentativas} chutes restantes`}>
        {Array.from({ length: MAX }, (_, i) => (
          <span key={i} className={`h-2 w-8 rounded-full ${i < tentativas ? (jogo.chutes[i]?.acertou ? 'bg-green-500' : 'bg-zinc-700') : 'bg-yellow-500'}`} />
        ))}
      </div>

      {/* Busca */}
      {!jogo.fim && (
        <div className="relative mx-auto mt-5 max-w-md">
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`Chute ${tentativas + 1} de ${MAX}: digite um nome…`} disabled={enviando}
            className="w-full rounded-2xl border border-white/15 bg-zinc-950 px-5 py-4 text-lg font-bold text-white outline-none focus:border-yellow-500" aria-label="Nome do jogador" />
          {sugestoes.length > 0 && (
            <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl">
              {sugestoes.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => chutar(a.id)} className="flex w-full items-center justify-between px-5 py-3 text-left hover:bg-yellow-500/10">
                    <span className="font-black uppercase italic">{a.nome}</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{a.posicao}{a.numero ? ` · #${a.numero}` : ''}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Grade de pistas */}
      <div className="mx-auto mt-6 max-w-2xl">
        <div className="grid grid-cols-[1.4fr_repeat(4,1fr)] gap-1.5 px-1 text-center text-[9px] font-black uppercase tracking-widest text-zinc-500">
          <span className="text-left">Jogador</span><span>Posição</span><span>Número</span><span>Contrato</span><span>Situação</span>
        </div>
        <ol className="mt-2 space-y-1.5">
          {jogo.chutes.map((x, i) => (
            <li key={x.id} className="grid grid-cols-[1.4fr_repeat(4,1fr)] gap-1.5">
              <span className={`flex items-center truncate rounded-lg border px-2 py-3 text-xs font-black uppercase ${x.acertou ? COR.certo : 'border-white/10 bg-zinc-950 text-white'}`}>{x.nome}</span>
              <Pista e={x.c.posicao.estado} i={i} k={0}>{x.c.posicao.valor}</Pista>
              <Pista e={x.c.numero.estado} i={i} k={1}>{x.c.numero.valor ?? '—'}{x.c.numero.seta === 'acima' ? ' ↑' : x.c.numero.seta === 'abaixo' ? ' ↓' : ''}</Pista>
              <Pista e={x.c.contrato.estado} i={i} k={2}>{x.c.contrato.valor || '?'}{x.c.contrato.seta === 'acima' ? ' ↑' : x.c.contrato.seta === 'abaixo' ? ' ↓' : ''}</Pista>
              <Pista e={x.c.situacao.estado} i={i} k={3}>{SITUACAO[x.c.situacao.valor] ?? x.c.situacao.valor}</Pista>
            </li>
          ))}
        </ol>
        {tentativas === 0 && (
          <p className="mt-4 rounded-2xl border border-white/10 bg-white/[.03] p-4 text-center text-xs leading-relaxed text-zinc-400">
            <b className="text-green-400">Verde</b> = igual · <b className="text-yellow-300">Amarelo</b> = perto (mesmo setor do campo ou número a até 5) ·
            setas ↑↓ mostram se o número ou o ano de contrato do Tigre do dia é maior ou menor.
          </p>
        )}
      </div>

      {aviso && <p role="status" className="mx-auto mt-4 max-w-md rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center text-sm text-zinc-200">{aviso}</p>}

      {/* Fim de jogo */}
      {jogo.fim && (
        <section className="tfc-cartao-tutorial mx-auto mt-8 max-w-md rounded-3xl border border-yellow-500/50 bg-gradient-to-b from-yellow-500/15 to-black p-6 text-center">
          <p className="text-3xl font-black uppercase italic">{jogo.fim === 'ganhou' ? (tentativas <= 2 ? 'Que faro! 🐯' : 'Acertou! 🐯') : 'Não foi dessa vez'}</p>
          <p className="mt-1 text-zinc-300">{jogo.fim === 'ganhou' ? `Você achou o Tigre em ${tentativas} ${tentativas === 1 ? 'chute' : 'chutes'}.` : `Era ${jogo.revelado?.nome}.`}</p>

          <div className="mt-5 grid grid-cols-4 gap-2">
            <Num v={stats.jogos} r="Jogos" /><Num v={stats.jogos ? Math.round((stats.vitorias / stats.jogos) * 100) : 0} r="% acerto" />
            <Num v={stats.sequencia} r="🔥 Seguidos" /><Num v={stats.melhor} r="Recorde" />
          </div>

          <div className="mt-5 grid gap-2">
            <button type="button" onClick={compartilharStory} disabled={gerando}
              className="rounded-xl bg-gradient-to-r from-fuchsia-500 via-pink-500 to-yellow-400 py-4 text-[12px] font-black uppercase tracking-widest text-black disabled:opacity-60">
              {gerando ? 'Gerando story…' : '📸 Story para o Instagram'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer"
                className="rounded-xl bg-[#25D366] py-3 text-[11px] font-black uppercase tracking-widest text-black">WhatsApp</a>
              <button type="button" onClick={compartilharTexto} className="rounded-xl border border-white/20 py-3 text-[11px] font-black uppercase tracking-widest">Copiar resultado</button>
            </div>
          </div>

          <p className="mt-5 text-xs text-zinc-500">Próximo Tigre em <b className="text-yellow-500"><Contagem ate={info.proximo} /></b></p>
          {!info.logado && (
            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-sm text-zinc-300">Entre e ganhe <b className="text-yellow-400">+30 XP</b> por acerto (+20 se for em até 3 chutes).</p>
              <BotaoGoogle volta="/tigre-fc/quem-e" texto="Entrar e pontuar" className="mt-3 w-full" />
            </div>
          )}
          <div className="mt-5 flex justify-center gap-4 text-[11px] font-black uppercase tracking-widest">
            <Link href="/tigre-fc#time-dos-sonhos" className="text-yellow-500">Montar time dos sonhos →</Link>
            <Link href="/tigre-fc/ranking" className="text-zinc-400">Ranking →</Link>
          </div>
        </section>
      )}

      {/* Arte do story (fora da tela) */}
      {jogo.fim && (
        <div aria-hidden style={{ position: 'fixed', left: -99999, top: 0, pointerEvents: 'none' }}>
          <ArteStory ref={arteRef} numero={jogo.numero} chutes={jogo.chutes} ganhou={jogo.fim === 'ganhou'} nome={jogo.revelado?.nome ?? ''}
            foto={`/api/tigre-fc/quem-e/foto?d=${jogo.numero}`} sequencia={stats.sequencia} />
        </div>
      )}
    </Tela>
  );
}

function Pista({ e, i, k, children }: { e: Estado; i: number; k: number; children: React.ReactNode }) {
  return (
    <span className={`tfc-pista flex items-center justify-center rounded-lg border px-1 py-3 text-center text-[11px] font-black uppercase leading-tight ${COR[e]}`}
      style={{ animationDelay: `${k * 120}ms` }} data-linha={i}>{children}</span>
  );
}

function Num({ v, r }: { v: number; r: string }) {
  return <div><b className="block text-2xl font-black italic text-white">{v}</b><span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">{r}</span></div>;
}

function Tela({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black pb-16 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(245,196,0,.18),transparent_55%)]" />
      <div className="relative mx-auto max-w-3xl px-4 py-8">{children}</div>
    </main>
  );
}
