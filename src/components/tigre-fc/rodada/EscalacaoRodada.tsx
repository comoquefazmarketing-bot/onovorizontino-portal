'use client';
// Escalação da rodada: campo 3D, gaveta só com o elenco atual, capitão (×2), herói, palpite de placar
// e contagem regressiva até a trava. Depois do jogo, mostra os pontos por eixo.
import { comOrigem } from '@/lib/origem';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import Campo3D, { type SlotCampo } from '@/components/tigre-fc/pre-temporada/Campo3D';
import SeletorFifa from '@/components/tigre-fc/pre-temporada/SeletorFifa';
import BotaoGoogle from '@/components/tigre-fc/jogador/BotaoGoogle';
import Escudo from '@/components/tigre-fc/Escudo';
import { ELENCO_2027, FORMACOES, type Posicao } from '@/data/tigre-fc-2027';
import { nomeCompeticao, ROTULO_EVENTO, MAX_RESERVAS } from '@/lib/tigre-fc/pontuacao';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { vibrar } from '@/lib/tigre-fc/vibrar';
import { ambiente, som } from '@/lib/tigre-fc/som';
import NumeroRolante from '../NumeroRolante';
import { capturarPng } from '@/lib/tigre-fc/captura';
import ArteRodada, { type DadosArteRodada } from './ArteRodada';
import ArteEscalacao, { type DadosArteEscalacao } from './ArteEscalacao';
import DuelosDaRodada from '../duelo/DuelosDaRodada';
import { CLUBE } from '@/data/clube';
import Celebracao from '../Celebracao';
import BannerBonani from '@/components/patrocinio/BannerBonani';

const EntradaEmCampo = dynamic(() => import('../arena/EntradaEmCampo'), { ssr: false });

type Partida = {
  id: string; competicao: string; rodada: number; adversario: string; mando: 'casa' | 'fora'; inicio: string;
  status: string; placarNov: number | null; placarAdv: number | null; formacaoOficial: string | null; titularesOficiais: string[]; travada: boolean;
  local?: string | null; horarioConfirmado?: boolean;
};
type Minha = { formacao: string; atletas: string[]; reservas?: string[]; capitaoId: string; heroiId: string; palpiteNov: number; palpiteAdv: number; salvaEm: string };
type Resultado = {
  total: number; posicao: number | null; participantes: number | null; eventos: { tipo: string; atletaId: string | null; pontos: number }[];
  capitao?: { id: string; pontos: number } | null; palpite?: { nov: number; adv: number } | null;
  geral?: { posicao: number; antes: number | null; total: number } | null; eu?: { nome: string; avatar: string | null } | null;
};
type Resposta = { partida: Partida | null; logado?: boolean; eu?: { nome: string; avatar: string | null } | null; minha?: Minha | null; ultima?: Minha | null; participantes?: number; resultado?: Resultado | null; erro?: string };

type Estado = { formacao: string; escolhas: Record<string, string>; reservas: string[]; capitao: string | null; heroi: string | null; nov: number; adv: number };
const BANCO_VAZIO = Array.from({ length: MAX_RESERVAS }, () => '');
const VAZIO: Estado = { formacao: '4-3-3', escolhas: {}, reservas: BANCO_VAZIO, capitao: null, heroi: null, nov: 1, adv: 0 };
const completarBanco = (r: string[] | undefined) => [...(r ?? []), ...BANCO_VAZIO].slice(0, MAX_RESERVAS);

const VIZINHAS: Record<Posicao, Posicao[]> = { GOL: [], ZAG: ['VOL'], LAT: ['ZAG'], VOL: ['MEI', 'ZAG'], MEI: ['VOL', 'ATA'], ATA: ['MEI'] };
const ATLETA = Object.fromEntries(ELENCO_2027.map((a) => [a.id, a]));

function deMinha(m: Minha, tirarQuemSaiu = true): Estado {
  const vale = (id: string) => !tirarQuemSaiu || Boolean(ATLETA[id]);
  const slots = FORMACOES[m.formacao] ?? FORMACOES['4-3-3'];
  const escolhas: Record<string, string> = {};
  // Rodada aberta: quem saiu do elenco depois de a escalação ser salva vira vaga vazia (o torcedor escolhe outro e salva
  // de novo). Rodada travada ou jogada: a escalação aparece como foi salva.
  slots.forEach((s, i) => { if (m.atletas[i] && vale(m.atletas[i])) escolhas[s.id] = m.atletas[i]; });
  const slotDe = (id: string) => (vale(id) ? slots.find((_, i) => m.atletas[i] === id)?.id ?? null : null);
  return { formacao: m.formacao, escolhas, reservas: completarBanco((m.reservas ?? []).filter(vale)), capitao: slotDe(m.capitaoId), heroi: slotDe(m.heroiId), nov: m.palpiteNov, adv: m.palpiteAdv };
}

/** Time montado sem login, levado no endereço de volta: no Instagram o login abre em outro navegador, que não vê o rascunho.
    Cada jogador vai pelo número dele no elenco: o endereço de volta do login aceita só 200 caracteres (voltaSegura). */
const num = (id: string | null | undefined) => { const i = ELENCO_2027.findIndex((a) => a.id === id); return i < 0 ? '' : String(i); };
const timeNaUrl = (e: Estado) => [e.formacao, FORMACOES[e.formacao].map((s) => num(e.escolhas[s.id])).join('.'), e.reservas.filter(Boolean).map(num).join('.'),
  num(e.capitao && e.escolhas[e.capitao]), num(e.heroi && e.escolhas[e.heroi]), e.nov, e.adv].join('~');
function daUrl(): Estado | null {
  const url = new URL(window.location.href), t = url.searchParams.get('time');
  if (!t) return null;
  const [formacao, atletas = '', reservas = '', cap = '', her = '', nov, adv] = t.split('~');
  if (!Object.hasOwn(FORMACOES, formacao)) return null;
  const id = (n: string) => (n ? ELENCO_2027[Number(n)]?.id ?? '' : '');
  const gols = (v: string) => Math.min(15, Math.max(0, Math.trunc(Number(v)) || 0));
  return deMinha({ formacao, atletas: atletas.split('.').map(id), reservas: reservas.split('.').map(id).filter(Boolean), capitaoId: id(cap), heroiId: id(her), palpiteNov: gols(nov), palpiteAdv: gols(adv), salvaEm: '' });
}

/** A escalação salva tem jogador que saiu do elenco? */
const temQuemSaiu = (m: Minha) => [...m.atletas, ...(m.reservas ?? [])].some((id) => id && !ATLETA[id]);
const AVISO_SAIU = 'Um jogador da sua escalação saiu do elenco do clube. Escolha outro para a vaga vazia e salve de novo.';

const fmtData = (iso: string) => new Date(iso).toLocaleString('pt-BR', {
  weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo',
});

function Contagem({ ate }: { ate: string }) {
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  // Clima de estádio enquanto o torcedor escala: arquibancada viva ao fundo, que grita quando o card cai no campo
  useEffect(() => { ambiente(.18); return () => ambiente(null); }, []); // fundo suave (teto de 12% em som.ts)
  const falta = Math.max(0, new Date(ate).getTime() - agora);
  const d = Math.floor(falta / 86400000), h = Math.floor(falta / 3600000) % 24, m = Math.floor(falta / 60000) % 60, s = Math.floor(falta / 1000) % 60;
  const cel = (v: number, r: string) => (
    <span className="flex min-w-[56px] flex-col items-center tfc-vidro rounded-lg px-2 py-1.5">
      <b className="text-2xl font-black italic tabular-nums text-white">{String(v).padStart(2, '0')}</b>
      <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">{r}</span>
    </span>
  );
  return <div className="flex items-center gap-1.5">{d > 0 && cel(d, 'dias')}{cel(h, 'h')}<b className="text-yellow-500">:</b>{cel(m, 'min')}<b className="text-yellow-500">:</b>{cel(s, 's')}</div>;
}

/**
 * Põe o jogador que veio da matéria (?jogador=) na escalação: na primeira vaga livre da posição dele ou, sem vaga,
 * no lugar do primeiro da mesma posição. Se ele já está no time ou no banco, nada muda.
 */
function comDestaque(e: Estado, id: string): Estado {
  const atleta = ATLETA[id];
  if (!atleta || Object.values(e.escolhas).includes(id) || e.reservas.includes(id)) return e;
  const slots = FORMACOES[e.formacao] ?? FORMACOES['4-3-3'];
  const daPosicao = slots.filter((s) => s.posicao === atleta.posicao);
  const alvo = daPosicao.find((s) => !e.escolhas[s.id]) ?? daPosicao[0]
    ?? slots.find((s) => !e.escolhas[s.id] && VIZINHAS[atleta.posicao].includes(s.posicao));
  if (!alvo) return e;
  return { ...e, escolhas: { ...e.escolhas, [alvo.id]: id } };
}

export default function EscalacaoRodada({ partidaId, destaque }: { partidaId?: string; destaque?: string }) {
  const [dados, setDados] = useState<Resposta | null>(null);
  const [est, setEst] = useState<Estado>(VAZIO);
  const [ajustes, setAjustes] = useState<Record<string, { x: number; y: number }>>({});
  const [slotAberto, setSlotAberto] = useState<string | null>(null);
  const [bancoAberto, setBancoAberto] = useState<number | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);

  const [entrada, setEntrada] = useState(false);
  const [celebrar, setCelebrar] = useState(false);
  const celebrarDepois = useRef(false); // 1ª confirmação: a celebração vem depois da entrada em campo

  const chaveRascunho = (id: string) => `tfc27:rodada:${id}`;

  const carregar = useCallback(async () => {
    try {
      const r = await fetch(`/api/tigre-fc/rodada${partidaId ? `?partida=${encodeURIComponent(partidaId)}` : ''}`, { cache: 'no-store' });
      const d = (await r.json()) as Resposta;
      setDados(d);
      if (d.partida) {
        if (d.minha) {
          setEst(deMinha(d.minha, !d.partida.travada));
          if (!d.partida.travada && temQuemSaiu(d.minha)) setAviso({ tipo: 'erro', texto: AVISO_SAIU });
        } else {
          let inicial: Estado = VAZIO;
          const trazido = daUrl();
          if (trazido) inicial = trazido;
          else try {
            const raw = localStorage.getItem(chaveRascunho(d.partida.id));
            if (raw) {
              const e = { ...VAZIO, ...JSON.parse(raw) } as Estado;
              const escolhas = Object.fromEntries(Object.entries(e.escolhas ?? {}).filter(([, id]) => ATLETA[id]));
              const ok = (slot: string | null) => (slot && escolhas[slot] ? slot : null);
              inicial = { ...e, escolhas, capitao: ok(e.capitao), heroi: ok(e.heroi), reservas: completarBanco((e.reservas ?? []).map((r) => (r && ATLETA[r] ? r : ''))) };
            }
          } catch { /* sem storage */ }
          // Veio de uma matéria: o jogador dela já entra no time (só antes da trava e sem escalação salva).
          if (destaque && ATLETA[destaque] && !d.partida.travada) {
            const comEle = comDestaque(inicial, destaque);
            if (comEle !== inicial) {
              // Se ele tomou o lugar do capitão ou do herói, a marca sai (o torcedor escolhe de novo).
              const slot = Object.keys(comEle.escolhas).find((k) => comEle.escolhas[k] === destaque) ?? null;
              const trocou = slot && inicial.escolhas[slot];
              inicial = { ...comEle, capitao: trocou && comEle.capitao === slot ? null : comEle.capitao, heroi: trocou && comEle.heroi === slot ? null : comEle.heroi };
              setAviso({ tipo: 'ok', texto: `${ATLETA[destaque].nome} já está no seu time. Complete a escalação e salve.` });
            }
          }
          setEst(inicial);
        }
      }
    } catch { setDados({ partida: null, erro: 'rede' }); }
  }, [partidaId, destaque]);

  useEffect(() => { carregar(); }, [carregar]);

  const partida = dados?.partida ?? null;
  const editavel = Boolean(partida && !partida.travada);

  // Rascunho local enquanto não salva (vale também para quem ainda não entrou)
  useEffect(() => {
    if (!partida || !editavel) return;
    try { localStorage.setItem(chaveRascunho(partida.id), JSON.stringify(est)); } catch { /* sem storage */ }
  }, [est, partida, editavel]);

  const base = FORMACOES[est.formacao];
  const slots: SlotCampo[] = base.map((s) => ({
    id: s.id, posicao: s.posicao, x: ajustes[s.id]?.x ?? s.x, y: ajustes[s.id]?.y ?? s.y,
    atleta: est.escolhas[s.id] ? ATLETA[est.escolhas[s.id]] ?? null : null, sonho: null,
  }));
  const preenchidos = slots.filter((s) => s.atleta).length;
  const idsUsados = useMemo(() => new Set([...Object.values(est.escolhas), ...est.reservas.filter(Boolean)]), [est.escolhas, est.reservas]);
  const noBanco = est.reservas.filter(Boolean).length;
  const pronto = preenchidos === 11 && est.capitao && est.heroi;
  const capNome = est.capitao && est.escolhas[est.capitao] ? ATLETA[est.escolhas[est.capitao]]?.nome : null;
  const textoDesafio = partida
    ? `Escalei o Tigre contra o ${partida.adversario} no Tigre FC: ${est.formacao}${capNome ? `, capitão ${capNome}` : ''} e palpite ${partida.mando === 'casa' ? `${est.nov}×${est.adv}` : `${est.adv}×${est.nov}`}. Monta o seu e me desafia 🐯 ${comOrigem('https://www.onovorizontino.com.br/tigre-fc/escalar', 'whatsapp', 'escalacao')}`
    : '';

  function trocarFormacao(f: string) {
    // Reaproveita os jogadores pela ordem dos setores
    const antigos = FORMACOES[est.formacao].map((s) => est.escolhas[s.id]).filter(Boolean);
    const escolhas: Record<string, string> = {};
    const livres = [...antigos];
    for (const s of FORMACOES[f]) {
      const i = livres.findIndex((id) => ATLETA[id]?.posicao === s.posicao);
      if (i >= 0) { escolhas[s.id] = livres[i]; livres.splice(i, 1); }
    }
    const slotDe = (slot: string | null) => { const id = slot ? est.escolhas[slot] : null; return id ? Object.keys(escolhas).find((k) => escolhas[k] === id) ?? null : null; };
    setEst({ ...est, formacao: f, escolhas, capitao: slotDe(est.capitao), heroi: slotDe(est.heroi) });
    setAjustes({});
  }

  function autoEscalar(partir: Estado = est) {
    const est = partir;
    const base = FORMACOES[est.formacao];
    const escolhas = Object.fromEntries(Object.entries(est.escolhas).filter(([, id]) => ATLETA[id]));
    const usados = new Set(Object.values(escolhas));
    // Quem tem contrato para 2027 vem antes de quem está "a definir"
    const elenco = [...ELENCO_2027].sort((a, b) => Number(a.status === 'definir') - Number(b.status === 'definir'));
    const livre = (p: Posicao) => elenco.find((a) => a.posicao === p && !usados.has(a.id));
    for (const s of base) {
      if (escolhas[s.id]) continue;
      const a = livre(s.posicao) ?? VIZINHAS[s.posicao].map(livre).find(Boolean);
      if (a) { escolhas[s.id] = a.id; usados.add(a.id); }
    }
    // Banco: completa com quem sobrou, variando as posições (ataque e meio primeiro, que mais entram)
    const ordem: Posicao[] = ['ATA', 'MEI', 'VOL', 'LAT', 'ZAG', 'ATA', 'MEI', 'GOL'];
    const reservas = est.reservas.map((r) => (r && ATLETA[r] ? r : ''));
    for (const usado of reservas) if (usado) usados.add(usado);
    let k = 0;
    for (let i = 0; i < reservas.length; i++) {
      if (reservas[i]) continue;
      let a: (typeof ELENCO_2027)[number] | undefined;
      for (let t = 0; t < ordem.length && !a; t++) a = livre(ordem[(k + t) % ordem.length]);
      k++;
      if (a) { reservas[i] = a.id; usados.add(a.id); }
    }
    // Capitão e herói: se faltar, um atacante de capitão e um meia de herói (dá para trocar depois)
    const porPos = (ps: Posicao[], fora?: string | null) => base.find((s) => s.id !== fora && escolhas[s.id] && ps.includes(ATLETA[escolhas[s.id]]?.posicao as Posicao))?.id ?? null;
    const capitao = est.capitao && escolhas[est.capitao] ? est.capitao : porPos(['ATA', 'MEI', 'VOL']);
    const heroi = est.heroi && escolhas[est.heroi] && est.heroi !== capitao ? est.heroi : porPos(['MEI', 'ATA', 'VOL', 'ZAG'], capitao);
    setEst({ ...est, escolhas, reservas, capitao, heroi });
  }

  /** Repete a última escalação salva (de outra partida) e completa o que faltar (ex.: jogador que saiu do elenco). */
  function repetirUltimo() {
    if (!dados?.ultima) return;
    autoEscalar(deMinha(dados.ultima));
    setAjustes({});
  }

  function trocar(a: string, b: string) {
    setEst((e) => {
      const escolhas = { ...e.escolhas };
      const ea = escolhas[a], eb = escolhas[b];
      if (eb) escolhas[a] = eb; else delete escolhas[a];
      if (ea) escolhas[b] = ea; else delete escolhas[b];
      const mapa = (x: string | null) => (x === a ? b : x === b ? a : x);
      return { ...e, escolhas, capitao: mapa(e.capitao), heroi: mapa(e.heroi) };
    });
  }

  async function salvar() {
    if (!partida || !pronto) return;
    setSalvando(true); setAviso(null);
    try {
      const r = await fetch('/api/tigre-fc/rodada', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partidaId: partida.id, formacao: est.formacao, atletas: base.map((s) => est.escolhas[s.id]), reservas: est.reservas.filter(Boolean),
          capitaoId: est.escolhas[est.capitao!], heroiId: est.escolhas[est.heroi!], palpiteNov: est.nov, palpiteAdv: est.adv,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) {
        setAviso({ tipo: 'ok', texto: 'Escalação salva! Dá para mudar até o apito inicial.' });
        vibrar([30, 50, 80]); som.confirmar();
        // Primeira vez que confirma nesta rodada: o time entra em campo (dá para pular; depois, só pelo botão)
        if (!dados?.minha && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          celebrarDepois.current = true; setTimeout(() => setEntrada(true), 900);
          import('canvas-confetti').then((m) => m.default({ particleCount: 90, spread: 70, origin: { y: 0.8 }, colors: ['#F5C400', '#fff', '#000'] })).catch(() => {});
        } else setCelebrar(true);
        if (d.xp) mostrarXp(d.xp);
        carregar();
      } else setAviso({ tipo: 'erro', texto: d.motivo ?? 'Não deu certo agora. Tente de novo.' });
    } catch { setAviso({ tipo: 'erro', texto: 'Sem conexão. Sua escalação ficou salva neste aparelho.' }); }
    setSalvando(false);
  }

  // ── Estados de carregamento ──
  if (!dados) return <Caixa><div className="h-96 animate-pulse rounded-3xl bg-white/5" /></Caixa>;

  if (!partida) {
    return (
      <Caixa>
        <div className="rounded-3xl border border-white/10 bg-zinc-950 p-8 text-center md:p-12">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-yellow-500">Escalação da rodada</p>
          <h1 className="mt-3 text-3xl font-black uppercase italic md:text-4xl">Nenhuma rodada marcada ainda</h1>
          <p className="mx-auto mt-4 max-w-md text-zinc-400">
            Assim que a tabela do Paulistão 2027 sair, a primeira rodada abre aqui. O desafio: acertar a escalação do
            Enderson, o placar e o herói do jogo.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/tigre-fc#time-dos-sonhos" className="rounded-xl bg-yellow-500 px-6 py-4 text-xs font-black uppercase tracking-widest text-black hover:bg-white">⚡ Montar o time dos sonhos</Link>
            <Link href="/tigre-fc/ligas" className="rounded-xl border border-white/20 px-6 py-4 text-xs font-black uppercase tracking-widest text-white hover:border-yellow-500">🏆 Criar uma liga</Link>
          </div>
        </div>
      </Caixa>
    );
  }

  const casa = partida.mando === 'casa';
  const processada = partida.status === 'processada';
  const arteEscalacao: DadosArteEscalacao = {
    competicao: nomeCompeticao(partida.competicao), rodada: partida.rodada, adversario: partida.adversario, casa,
    formacao: est.formacao, palpite: { nov: est.nov, adv: est.adv },
    slots, capitao: est.capitao, heroi: est.heroi,
    banco: est.reservas.filter(Boolean).map((id) => ATLETA[id]).filter(Boolean),
    nome: dados.eu?.nome ?? 'Torcedor', avatar: dados.eu?.avatar ?? null,
  };
  const noSlot = (slot: string | null) => (slot ? ATLETA[est.escolhas[slot]] : undefined);
  const capAtleta = noSlot(est.capitao), heroiAtleta = noSlot(est.heroi);

  return (
    <Caixa>
      {/* Cabeçalho da partida: tela de confronto de game (escudo × escudo, VS ou placar no meio) */}
      <section className="relative overflow-hidden tfc-carbono rounded-3xl border border-yellow-500/25 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.14),0_18px_50px_rgba(0,0,0,.6)] md:p-7">
        {/* metades: Tigre em amarelo, adversário em cinza, cortadas na diagonal */}
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: casa
          ? 'linear-gradient(105deg, rgba(245,196,0,.22) 0%, rgba(245,196,0,.06) 47%, rgba(255,255,255,.05) 53%, rgba(255,255,255,.02) 100%)'
          : 'linear-gradient(105deg, rgba(255,255,255,.05) 0%, rgba(255,255,255,.02) 47%, rgba(245,196,0,.06) 53%, rgba(245,196,0,.22) 100%)' }} />
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40" style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.04) 0 1px, transparent 1px 4px)' }} />
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-full w-px -translate-x-1/2 rotate-[15deg] bg-gradient-to-b from-transparent via-yellow-500/50 to-transparent" />

        <div className="relative flex justify-center">
          <span className="rounded-md border border-yellow-500/50 bg-black/70 px-3 py-1 text-[10px] font-black uppercase tracking-[0.3em] text-yellow-400">
            {nomeCompeticao(partida.competicao)} · Rodada {partida.rodada}
          </span>
        </div>

        <div className="relative mt-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
          {[casa ? CLUBE : partida.adversario, casa ? partida.adversario : CLUBE].map((time, k) => (
            <div key={time} className={`flex min-w-0 flex-col items-center text-center ${k === 1 ? 'order-3' : ''}`}>
              <div className="relative">
                <div aria-hidden className={`absolute inset-0 -m-3 rounded-full blur-xl ${time === CLUBE ? 'bg-yellow-500/30' : 'bg-white/10'}`} />
                <Escudo nome={time} tamanho={84} className="relative drop-shadow-[0_8px_16px_rgba(0,0,0,.7)]" />
              </div>
              <p className="mt-3 line-clamp-2 w-full text-[clamp(.68rem,3.05vw,1.35rem)] font-black uppercase italic leading-[.95] tracking-tight [overflow-wrap:anywhere]">{time}</p>
              <p className={`mt-1 text-[9px] font-black uppercase tracking-[0.3em] ${time === CLUBE ? 'text-yellow-500' : 'text-zinc-500'}`}>{k === 0 ? 'Mandante' : 'Visitante'}</p>
            </div>
          ))}
          <div className="tfc-vidro order-2 flex flex-col items-center rounded-2xl px-2 py-3">
            {processada ? (
              <p className="text-[clamp(2rem,10vw,3.5rem)] font-black italic leading-none tabular-nums">
                {casa ? partida.placarNov : partida.placarAdv}<span className="mx-1 text-yellow-500">×</span>{casa ? partida.placarAdv : partida.placarNov}
              </p>
            ) : (
              <p className="text-[clamp(2rem,9.5vw,4rem)] font-black italic leading-none text-yellow-400 [text-shadow:0_0_24px_rgba(245,196,0,.7)]">VS</p>
            )}
            <p className="mt-2 rounded bg-white/5 px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-zinc-400">{processada ? 'Encerrado' : partida.travada ? 'Em jogo' : 'Pré-jogo'}</p>
          </div>
        </div>

        <p className="relative mt-4 text-center text-xs text-zinc-400">
          {partida.horarioConfirmado === false
            ? new Date(partida.inicio).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', timeZone: 'America/Sao_Paulo' })
            : fmtData(partida.inicio)}
          {' · '}{partida.local ?? (casa ? 'Jorjão' : 'Fora de casa')}
          {' · '}<b className="text-white">{dados.participantes ?? 0}</b> escalaram
        </p>
        {partida.horarioConfirmado === false && (
          <p className="relative mx-auto mt-3 flex w-fit rounded-full border border-orange-400/40 bg-orange-500/10 px-3 py-1.5 text-center text-[11px] font-bold text-orange-200">
            ⏰ Horário a definir pela FPF · por segurança, a escalação trava às 11h do dia do jogo
          </p>
        )}
        {editavel && (
          <div className="relative mt-4 flex flex-col items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-[0.35em] text-yellow-500">⏱ Escalação trava em</span>
            <Contagem ate={partida.inicio} />
          </div>
        )}
        {!editavel && !processada && (
          <p className="relative mx-auto mt-4 flex w-fit rounded-full border border-red-400/40 bg-red-500/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-red-300">
            🔒 Escalação travada · os pontos saem depois do jogo
          </p>
        )}
      </section>

      {/* Resultado */}
      {processada && dados.resultado && <PainelResultado r={dados.resultado} partida={partida} />}
      {processada && dados.logado && <div className="mt-4"><DuelosDaRodada partidaId={partida.id} aberta={false} /></div>}
      {processada && !dados.minha && <p className="mt-6 text-center text-zinc-400">Você não escalou nesta rodada. A próxima abre logo!</p>}

      {!dados.logado && editavel && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-yellow-500/30 bg-yellow-500/[.06] p-4">
          <p className="text-sm text-zinc-200">Monte à vontade. Para valer pontos, <b className="text-yellow-400">entre com o Google</b> antes de salvar.</p>
          <BotaoGoogle volta="/tigre-fc/escalar" texto="Entrar" className="!py-3" />
        </div>
      )}

      {(editavel || dados.minha) && (
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            {editavel && preenchidos === 0 && (
              <button type="button" onClick={() => autoEscalar()}
                className="tfc-btn mb-3 w-full rounded-xl bg-yellow-500 py-4 text-xs font-black uppercase tracking-widest text-black lg:hidden">
                ⚡ Time completo em 1 toque
              </button>
            )}
            {editavel && (
              <div className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
                {Object.keys(FORMACOES).map((f) => (
                  <button key={f} type="button" onClick={() => trocarFormacao(f)}
                    className={`tfc-btn tfc-btn-c shrink-0 rounded-full border px-5 py-3 text-sm font-black ${est.formacao === f ? 'border-yellow-500 bg-yellow-500 text-black' : 'border-white/15 text-zinc-300'}`}>{f}</button>
                ))}
              </div>
            )}
            <div className="rounded-2xl bg-[#050505] p-3">
              <Campo3D formacao={est.formacao} slots={slots} capitao={est.capitao} heroi={est.heroi} selecionado={slotAberto}
                onTocar={(id) => editavel && setSlotAberto(id)}
                onMover={(id, p) => editavel && setAjustes((a) => ({ ...a, [id]: p }))}
                onTrocar={(a, b) => editavel && trocar(a, b)} />
            </div>

            {/* Banco de reservas */}
            <div className="tfc-vidro mt-3 rounded-2xl p-3">
              <div className="flex items-baseline justify-between px-1">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500"><b className="tfc-glitch" data-texto="Banco">Banco</b> · {noBanco}/{MAX_RESERVAS}</span>
                <span className="text-[10px] text-zinc-500">Reserva que entrar em campo pontua</span>
              </div>
              <ul className="mt-2 grid grid-cols-5 gap-2">
                {est.reservas.map((id, i) => {
                  const a = id ? ATLETA[id] : null;
                  return (
                    <li key={i}>
                      <button type="button" disabled={!editavel} onClick={() => setBancoAberto(i)} aria-label={a ? `Reserva ${i + 1}: ${a.nome}` : `Escolher reserva ${i + 1}`}
                        className={`flex aspect-[3/4] w-full flex-col items-center justify-end overflow-hidden rounded-xl border text-center transition-colors ${a ? 'border-white/20 bg-zinc-900' : 'border-dashed border-white/20 hover:border-yellow-500'} disabled:cursor-default`}>
                        {a ? (
                          <>
                            <img src={a.foto ?? `/tigre-fc/atletas/${a.id}.webp`} alt="" className="h-full w-full object-cover object-left-top" loading="lazy" />
                            <span className="w-full truncate bg-black/80 px-1 py-1 text-[9px] font-black uppercase">{a.nome}</span>
                          </>
                        ) : <span className="mb-auto mt-auto text-2xl text-zinc-600">+</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <div className="tfc-vidro rounded-2xl p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-black uppercase">Escalados</span>
                <span className="text-2xl font-black italic text-yellow-500">{preenchidos}<span className="text-base text-zinc-500">/11</span></span>
              </div>
              <ul className="mt-3 space-y-2 text-sm">
                <Item ok={preenchidos === 11} texto="11 jogadores do elenco" />
                <Item ok={Boolean(est.capitao)} texto={est.capitao ? `Capitão: ${ATLETA[est.escolhas[est.capitao]]?.nome ?? '—'} (pontos ×2)` : 'Capitão: toque num jogador → Capitão'} />
                <Item ok={noBanco === MAX_RESERVAS} texto={`Banco: ${noBanco}/${MAX_RESERVAS} reservas (pontuam se entrarem)`} />
                <Item ok={Boolean(est.heroi)} texto={est.heroi ? `Herói: ${ATLETA[est.escolhas[est.heroi]]?.nome ?? '—'} (+10 se for o craque)` : 'Herói: toque num jogador → Herói'} />
              </ul>
            </div>

            {/* Palpite */}
            <div className="tfc-vidro rounded-2xl p-4">
              <span className="tfc-glitch text-sm font-black uppercase" data-texto="Palpite de placar">Palpite de placar</span>
              <p className="text-xs text-zinc-500">Placar exato +15 · resultado certo +5</p>
              <div className="mt-3 flex items-center justify-center gap-3">
                <Placar rotulo={casa ? CLUBE : partida.adversario} valor={casa ? est.nov : est.adv} editavel={editavel}
                  mudar={(v) => setEst((e) => (casa ? { ...e, nov: v } : { ...e, adv: v }))} />
                <span className="text-2xl font-black text-zinc-600">×</span>
                <Placar rotulo={casa ? partida.adversario : CLUBE} valor={casa ? est.adv : est.nov} editavel={editavel}
                  mudar={(v) => setEst((e) => (casa ? { ...e, adv: v } : { ...e, nov: v }))} />
              </div>
            </div>

            {editavel && (
              <>
                {dados.ultima && !dados.minha && (
                  <button type="button" onClick={repetirUltimo}
                    className="tfc-btn tfc-btn-m w-full rounded-xl border border-white/20 bg-white/5 py-4 text-xs font-black uppercase tracking-widest text-white">
                    🔁 Repetir meu último time
                  </button>
                )}
                <button type="button" onClick={() => autoEscalar()} disabled={Boolean(pronto)}
                  className="tfc-btn w-full rounded-xl border border-yellow-500/50 bg-yellow-500/10 py-4 text-xs font-black uppercase tracking-widest text-yellow-400 disabled:opacity-30">
                  ⚡ {preenchidos === 0 ? 'Escalação rápida (time completo em 1 toque)' : 'Completar com o elenco'}
                </button>
                {pronto && dados.logado && !dados.minha && <p className="text-center text-xs text-zinc-300">Seu time está pronto. Falta só confirmar.</p>}
                {pronto && !dados.logado ? (
                  <div className="[&>span]:block"><BotaoGoogle volta={`/tigre-fc/escalar?${partidaId ? `partida=${encodeURIComponent(partidaId)}&` : ''}time=${encodeURIComponent(timeNaUrl(est))}`} texto="Entrar e salvar meu time" comEmail={false} className="w-full" /></div>
                ) : (
                <button type="button" onClick={salvar} disabled={!pronto || salvando}
                  className="tfc-btn w-full rounded-xl bg-yellow-500 py-4 text-sm font-black uppercase tracking-widest text-black shadow-[0_0_24px_rgba(245,196,0,.35)] disabled:opacity-40">
                  {salvando ? 'Salvando…' : preenchidos < 11 ? `Faltam ${11 - preenchidos} para confirmar` : !est.capitao ? 'Escolha o capitão' : !est.heroi ? 'Escolha o herói' : dados.minha ? 'Atualizar escalação' : 'Confirmar escalação'}
                </button>
                )}
              </>
            )}
            {dados.minha && preenchidos === 11 && est.capitao && est.heroi && (
              <>
              <button type="button" onClick={() => setEntrada(true)} className="btn-arcade w-full rounded-xl py-4 text-sm font-black uppercase tracking-widest">▶ Ver meu time entrar em campo</button>
              <CompartilharEscalacao texto={textoDesafio} arte={arteEscalacao} />
              </>
            )}
            <BannerBonani local="escalar" />
            {dados.logado && !processada && <DuelosDaRodada partidaId={partida.id} aberta={editavel} />}
            {aviso && <p role="status" className={`rounded-xl border p-3 text-sm ${aviso.tipo === 'ok' ? 'border-green-400/40 bg-green-400/10 text-green-200' : 'border-red-400/40 bg-red-500/10 text-red-200'}`}>{aviso.texto}</p>}
            <p className="text-[11px] leading-relaxed text-zinc-600">
              Leitura de jogo: +1 por titular que você acertar, +3 pela formação e +15 se acertar os 11.
              Reservas: quem entrar em campo soma os próprios pontos (+3 por entrar, mais gols, assistências e cartões).
            </p>
          </div>
        </div>
      )}

      {entrada && <EntradaEmCampo slots={slots} capitao={est.capitao} nomeTime={dados.eu?.nome ? `Time de ${dados.eu.nome.split(' ')[0]}` : 'Meu time'} rotuloAcao="Compartilhar meu time" onFechar={() => { setEntrada(false); if (celebrarDepois.current) { celebrarDepois.current = false; setCelebrar(true); } }}
        onCompartilhar={() => document.getElementById('compartilhar-escalacao')?.scrollIntoView({ behavior: 'smooth', block: 'center' })} />}

      {celebrar && !entrada && (
        <Celebracao selo={`${nomeCompeticao(partida.competicao)} · Rodada ${partida.rodada}`} titulo="Escalação confirmada" linha={`${est.formacao} contra ${partida.adversario}. Dá para mudar até o apito inicial.`}
          cards={capAtleta && heroiAtleta && capAtleta.id === heroiAtleta.id ? [{ atleta: capAtleta, capitao: true, heroi: true }]
            : [...(capAtleta ? [{ atleta: capAtleta, capitao: true }] : []), ...(heroiAtleta ? [{ atleta: heroiAtleta, heroi: true }] : [])]}
          arte={(ref) => <ArteEscalacao ref={ref} d={arteEscalacao} />} arquivo={`tigre-fc-escalacao-r${partida.rodada}`}
          tituloEnvio="Minha escalação no Tigre FC" texto={textoDesafio} onFechar={() => setCelebrar(false)} />
      )}

      {bancoAberto !== null && editavel && (() => {
        const i = bancoAberto;
        const atualId = est.reservas[i];
        return (
          <SeletorFifa somenteElenco posicao={atualId ? ATLETA[atualId]?.posicao ?? 'ATA' : 'ATA'} filtroInicial="TODOS" rotuloSlot={`Reserva ${i + 1}`}
            atual={atualId ? { tipo: 'elenco', id: atualId } : null} capitao={false} idsUsados={idsUsados}
            onFechar={() => setBancoAberto(null)}
            onEscolher={(esc) => {
              setEst((e) => { const reservas = [...e.reservas]; reservas[i] = esc && esc.tipo === 'elenco' ? esc.id : ''; return { ...e, reservas }; });
              if (!esc && atualId) som.quase();
              setBancoAberto(null);
            }} />
        );
      })()}

      {slotAberto && editavel && (() => {
        const s = base.find((x) => x.id === slotAberto)!;
        const atual = est.escolhas[s.id] ? { tipo: 'elenco' as const, id: est.escolhas[s.id] } : null;
        return (
          <SeletorFifa somenteElenco posicao={s.posicao} atual={atual} capitao={est.capitao === s.id} heroi={est.heroi === s.id}
            idsUsados={idsUsados} onFechar={() => setSlotAberto(null)}
            onEscolher={(esc) => {
              setEst((e) => {
                const escolhas = { ...e.escolhas };
                if (esc && esc.tipo === 'elenco') escolhas[s.id] = esc.id; else delete escolhas[s.id];
                return { ...e, escolhas, capitao: !esc && e.capitao === s.id ? null : e.capitao, heroi: !esc && e.heroi === s.id ? null : e.heroi };
              });
              setSlotAberto(null);
            }}
            onCapitao={() => { vibrar([25, 40, 25]); som.capitao(); setEst((e) => ({ ...e, capitao: s.id })); setSlotAberto(null); }}
            onHeroi={() => { vibrar([25, 40, 25]); som.heroi(); setEst((e) => ({ ...e, heroi: s.id })); setSlotAberto(null); }} />
        );
      })()}
    </Caixa>
  );
}

/** Gera o PNG da arte e abre o compartilhar do celular (ou baixa, no computador). Devolve um aviso ou null. */
async function compartilharArte(el: HTMLElement, arquivo: string, titulo: string, texto: string): Promise<string | null> {
  try {
    const url = await capturarPng(el, { width: 1080, height: 1920, backgroundColor: '#000' });
    const blob = await (await fetch(url)).blob();
    const file = new File([blob], arquivo, { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
    if (nav.canShare?.({ files: [file] })) { await nav.share({ files: [file], title: titulo, text: texto }); return null; }
    const a = document.createElement('a'); a.href = url; a.download = arquivo; document.body.appendChild(a); a.click(); a.remove();
    return 'Card salvo! Poste no story e marque @o_novorizontino.';
  } catch (e) {
    return (e as Error)?.name === 'AbortError' ? null : 'Não consegui gerar a imagem agora. Tente de novo.';
  }
}

function CompartilharEscalacao({ arte, texto }: { arte: DadosArteEscalacao; texto: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [gerando, setGerando] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  async function gerar() {
    if (!ref.current) return;
    setGerando(true); setMsg(null);
    setMsg(await compartilharArte(ref.current, `tigre-fc-escalacao-r${arte.rodada}.png`, 'Minha escalação no Tigre FC', texto));
    setGerando(false);
  }
  return (
    <div id="compartilhar-escalacao" className="rounded-2xl border border-yellow-500/40 bg-gradient-to-br from-yellow-500/15 via-black to-black p-4">
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-yellow-500">Desafie a galera</p>
      <p className="mt-1 text-sm text-zinc-300">Mostre seu time antes do jogo e chame os amigos para montar o deles.</p>
      <div className="mt-3 grid gap-2">
        <button type="button" onClick={gerar} disabled={gerando}
          className="tfc-btn w-full rounded-xl bg-yellow-500 py-3.5 text-[11px] font-black uppercase tracking-widest text-black transition-colors hover:bg-white disabled:opacity-60">
          {gerando ? 'Gerando card…' : '📸 Card da escalação'}
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer"
          className="w-full rounded-xl bg-[#25D366] py-3.5 text-center text-[11px] font-black uppercase tracking-widest text-black">
          Desafiar no WhatsApp
        </a>
      </div>
      {msg && <p className="mt-2 text-center text-xs text-zinc-300">{msg}</p>}
      <div aria-hidden style={{ position: 'fixed', left: -99999, top: 0, pointerEvents: 'none' }}>
        <ArteEscalacao ref={ref} d={arte} />
      </div>
    </div>
  );
}

const DESTAQUES: Record<string, string> = { PLACAR_EXATO: 'Cravou o placar', LEITURA_PERFEITA: 'Leitura perfeita', HEROI: 'Acertou o herói' };

function PainelResultado({ r, partida }: { r: Resultado; partida: Partida }) {
  const porTipo = new Map<string, number>();
  for (const e of r.eventos) porTipo.set(e.tipo, (porTipo.get(e.tipo) ?? 0) + e.pontos);
  const arteRef = useRef<HTMLDivElement>(null);
  const [gerando, setGerando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const comp = nomeCompeticao(partida.competicao);
  const link = comOrigem('https://www.onovorizontino.com.br/tigre-fc', 'whatsapp', 'rodada');
  // Vindo do aviso "sua rodada saiu": rola até aqui (a página carrega os dados depois do primeiro paint).
  useEffect(() => {
    if (window.location.hash === '#minha-rodada') document.getElementById('minha-rodada')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // Os pontos entram um a um, com som, e o total sobe junto (como fim de fase). Só começa quando o painel aparece na tela.
  const linhas = [...porTipo.entries()];
  const [reveladas, setReveladas] = useState(0);
  const painel = useRef<HTMLElement>(null);
  useEffect(() => {
    const total = linhas.length;
    if (!total || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !painel.current) { setReveladas(total); return; }
    let iv: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      let n = 0;
      iv = setInterval(() => { n++; setReveladas(n); const tipo = linhas[n - 1]?.[0]; if (linhas[n - 1]?.[1] < 0) som.errado(); else if (tipo === 'GOL') som.gol(); else if (tipo === 'PLACAR_EXATO') som.festa(); else som.conta(n); if (n >= total) { clearInterval(iv); setTimeout(() => som.capitao(), 350); } }, 420);
    }, { threshold: .15 });
    io.observe(painel.current);
    return () => { io.disconnect(); clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linhas.length]);
  const parcial = reveladas >= linhas.length ? r.total : linhas.slice(0, reveladas).reduce((t, [, p]) => t + p, 0);

  // Vitória do Tigre: celebração uma vez por partida, depois que todos os pontos entraram
  const [vitoria, setVitoria] = useState(false);
  const venceu = (partida.placarNov ?? 0) > (partida.placarAdv ?? 0);
  const tudoRevelado = linhas.length > 0 && reveladas >= linhas.length;
  useEffect(() => {
    if (!venceu || !tudoRevelado) return;
    const chave = `tfc27:vitoria:${partida.id}`;
    try { if (localStorage.getItem(chave)) return; } catch { return; }
    const t = setTimeout(() => { try { localStorage.setItem(chave, '1'); } catch { /* sem storage */ } setVitoria(true); }, 1100);
    return () => clearTimeout(t);
  }, [venceu, tudoRevelado, partida.id]);
  const capitaoAtleta = r.capitao ? ATLETA[r.capitao.id] : undefined;

  const arte: DadosArteRodada = {
    competicao: comp, rodada: partida.rodada, adversario: partida.adversario, casa: partida.mando === 'casa',
    placarNov: partida.placarNov ?? 0, placarAdv: partida.placarAdv ?? 0,
    total: r.total, posicao: r.posicao, participantes: r.participantes, geral: r.geral ?? null,
    capitao: r.capitao ? { nome: ATLETA[r.capitao.id]?.nome ?? 'Capitão', pontos: r.capitao.pontos } : null,
    palpite: r.palpite ?? null,
    destaques: Object.keys(DESTAQUES).filter((t) => porTipo.has(t)).map((t) => DESTAQUES[t]),
    nome: r.eu?.nome ?? 'Torcedor', avatar: r.eu?.avatar ?? null,
  };

  const provocacao = `Fiz ${r.total} pts na rodada ${partida.rodada} do Tigre FC (${partida.adversario})`
    + (r.posicao ? ` e fiquei em ${r.posicao}º de ${r.participantes}` : '')
    + (r.geral ? `. No geral estou em ${r.geral.posicao}º` : '') + '. Duvido você me passar 🐯 ' + link;

  async function story() {
    if (!arteRef.current) return;
    setGerando(true); setAviso(null);
    setAviso(await compartilharArte(arteRef.current, `tigre-fc-rodada-${partida.rodada}.png`, 'Minha rodada no Tigre FC', provocacao));
    setGerando(false);
  }


  return (
    <section id="minha-rodada" ref={painel} className="mt-6 scroll-mt-24 rounded-3xl border border-yellow-500/40 bg-gradient-to-br from-yellow-500/15 via-black to-black p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.35em] text-yellow-500">Seus pontos</p>
          <p className="text-6xl font-black italic text-white">{parcial < 0 ? '−' : ''}<NumeroRolante valor={Math.abs(parcial)} /></p>
        </div>
        <div className="flex gap-6 text-right">
          {r.posicao && <p className="text-sm text-zinc-400"><b className="block text-3xl font-black text-yellow-400">{r.posicao}º</b>de {r.participantes} na rodada</p>}
          {r.geral && (
            <p className="text-sm text-zinc-400">
              <b className="block text-3xl font-black text-white">{r.geral.posicao}º</b>
              no geral{' '}
              {r.geral.antes !== null && r.geral.antes !== r.geral.posicao && (
                <b className={r.geral.antes > r.geral.posicao ? 'text-green-400' : 'text-red-400'}>
                  {r.geral.antes > r.geral.posicao ? `▲${r.geral.antes - r.geral.posicao}` : `▼${r.geral.posicao - r.geral.antes}`}
                </b>
              )}
            </p>
          )}
        </div>
      </div>
      <ul className="mt-5 divide-y divide-white/5">
        {linhas.map(([t, p], i) => (
          <li key={t} className={`flex justify-between py-2 text-sm transition-all duration-300 ${i < reveladas ? '' : 'translate-x-6 opacity-0'}`}><span className="text-zinc-300">{ROTULO_EVENTO[t] ?? t}</span><b className={p >= 0 ? 'text-yellow-400' : 'text-red-400'}>{p > 0 ? `+${p}` : p}</b></li>
        ))}
      </ul>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={story} disabled={gerando}
          className="rounded-xl bg-yellow-500 py-4 text-[11px] font-black uppercase tracking-widest text-black transition-colors hover:bg-white disabled:opacity-60">
          {gerando ? 'Gerando card…' : '📸 Card para o story'}
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(provocacao)}`} target="_blank" rel="noopener noreferrer"
          className="rounded-xl bg-[#25D366] py-4 text-center text-[11px] font-black uppercase tracking-widest text-black">
          Provocar no WhatsApp
        </a>
      </div>
      {aviso && <p className="mt-3 text-center text-sm text-zinc-300">{aviso}</p>}
      <Link href="/tigre-fc/ranking" className="mt-4 inline-block text-[11px] font-black uppercase tracking-widest text-yellow-500">Ver ranking →</Link>

      <div aria-hidden style={{ position: 'fixed', left: -99999, top: 0, pointerEvents: 'none' }}>
        <ArteRodada ref={arteRef} d={arte} />
      </div>
      {vitoria && (
        <Celebracao selo={`${comp} · Rodada ${partida.rodada}`} titulo="Vitória do Tigre" linha={`${CLUBE} ${partida.placarNov} × ${partida.placarAdv} ${partida.adversario}. Você fez ${r.total} pontos.`}
          cards={capitaoAtleta ? [{ atleta: capitaoAtleta, capitao: true }] : []}
          arte={(ref) => <ArteRodada ref={ref} d={arte} />} arquivo={`tigre-fc-rodada-${partida.rodada}`}
          tituloEnvio="Minha rodada no Tigre FC" texto={provocacao} onFechar={() => setVitoria(false)} />
      )}
    </section>
  );
}

function Placar({ rotulo, valor, editavel, mudar }: { rotulo: string; valor: number; editavel: boolean; mudar: (v: number) => void }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="max-w-[110px] truncate text-[10px] font-black uppercase tracking-widest text-zinc-400">{rotulo}</span>
      <span className="tfc-vidro w-[120px] rounded-xl py-2 text-center text-5xl font-black italic tabular-nums">{valor}</span>
      <div className="flex items-center gap-2">
        {editavel && <button type="button" aria-label={`Menos um gol para ${rotulo}`} onClick={() => { som.conta(Math.max(0, valor - 1)); vibrar(10); mudar(Math.max(0, valor - 1)); }} className="tfc-btn tfc-btn-c h-14 w-14 rounded-xl border border-white/15 text-xl font-black">−</button>}
        {editavel && <button type="button" aria-label={`Mais um gol para ${rotulo}`} onClick={() => { som.conta(valor + 1); vibrar(10); mudar(Math.min(15, valor + 1)); }} className="tfc-btn tfc-btn-c h-14 w-14 rounded-xl border border-yellow-500/50 text-xl font-black text-yellow-400">+</button>}
      </div>
    </div>
  );
}

function Item({ ok, texto }: { ok: boolean; texto: string }) {
  return <li className={`flex gap-2 ${ok ? 'text-zinc-200' : 'text-zinc-500'}`}><span className={ok ? 'text-green-400' : 'text-zinc-600'}>{ok ? '✓' : '○'}</span>{texto}</li>;
}

function Caixa({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#05050A] text-white"><div className="mx-auto max-w-6xl px-4 py-8">{children}</div></main>;
}
