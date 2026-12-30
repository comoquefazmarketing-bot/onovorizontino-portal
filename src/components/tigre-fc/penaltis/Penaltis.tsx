'use client';
// Pênalti no Jorjão: 5 cobranças. Arraste da bola ao gol (a curva do traço vira efeito) e solte com o anel no verde.
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { enviarEvento, useExposicao } from '@/components/patrocinio/sponsor';
import { BONANI } from '@/data/bonani';
import BannerBonani from '@/components/patrocinio/BannerBonani';
import { som, instalarDestrave } from '@/lib/tigre-fc/som';
import { vibrar } from '@/lib/tigre-fc/vibrar';
import { ganharXp, mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { PAGINA_MODO, desafioDoDia, type Desafio, type Lance } from '@/lib/tigre-fc/desafio';
import { criarMedidor, guardarRecorde, lerRecorde, novoId } from './medidor';
import type { Penalti, Fim, Qualidade } from '@/lib/tigre-fc/penalti3d';
import type { Defesa } from '@/lib/tigre-fc/defesa3d';

const TEXTO: Record<Fim, string> = { gol: 'GOOOL!', defesa: 'DEFENDEU!', trave: 'NA TRAVE!', fora: 'PRA FORA!', barreira: 'NA BARREIRA!' };
const COR: Record<Qualidade, string> = { verde: '#22c55e', amarelo: '#facc15', vermelho: '#ef4444' };
/** Anel fecha e abre no ritmo da respiração: 1 = aberto (vermelho), 0 = fechado (verde). */
const anelEm = (ms: number) => Math.abs(Math.sin((ms / 1500) * Math.PI));
const qualidade = (a: number): Qualidade => (a < .3 ? 'verde' : a < .75 ? 'amarelo' : 'vermelho');

/** O que falta para o recorde de acertos seguidos, dito no fim da partida. */
export function fraseDoRecorde(m: { atual: number; recorde: number; melhor: number; novo: boolean }, goleiro: boolean) {
  const um = goleiro ? 'defesa' : 'gol', varios = goleiro ? 'defesas' : 'gols', q = (n: number) => `${n} ${n === 1 ? um : varios}`, s = (n: number) => (n === 1 ? '' : goleiro ? ' seguidas' : ' seguidos');
  if (m.novo) return `Novo recorde: ${q(m.recorde)}${s(m.recorde)}!${m.atual === m.recorde ? ' A sequência continua na próxima.' : ''}`;
  if (m.atual > 0) return `Você está com ${q(m.atual)}${s(m.atual)}. ${m.atual === m.recorde ? 'Mais 1 e o recorde é novo.' : `Faltam ${m.recorde - m.atual + 1} para o recorde novo.`}`;
  const falta = m.recorde - m.melhor;
  return falta <= 0 ? `Igualou seu recorde: ${q(m.recorde)}${s(m.recorde)}.` : falta === 1 ? `Faltou 1 para igualar seu recorde de ${q(m.recorde)}${s(m.recorde)}.` : `Seu recorde: ${q(m.recorde)}${s(m.recorde)}.`;
}

export default function Penaltis({ modo = 'penalti' }: { modo?: 'penalti' | 'falta' | 'goleiro' }) {
  const falta = modo === 'falta', goleiro = modo === 'goleiro', titulo = goleiro ? 'Goleiro no Jorjão' : falta ? 'Faltas no Jorjão' : 'Pênalti no Jorjão';
  const certo: Fim = goleiro ? 'defesa' : 'gol';
  const cobranca = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** No modo goleiro o jogo apita e, num instante sorteado, cobra. */
  const cobrar = () => {
    if (!goleiro) return;
    if (cobranca.current) clearTimeout(cobranca.current);
    cobranca.current = setTimeout(() => { const d = jogo.current as Defesa | null; if (!d) return; som.chute(.45 + d.indice * .12); d.bater(); }, 1200 + Math.random() * 1300);
  };
  /** A partida conta no primeiro gesto de quem joga (no Goleiro a bola sai sozinha). */
  const contada = useRef(false);
  const contarInicio = () => { const m = medidor.current; if (m && !contada.current) { contada.current = true; m.n.iniciadas++; m.enviar(); } };
  const caixa = useRef<HTMLDivElement>(null), anel = useRef<HTMLDivElement>(null), traco = useRef<SVGPolylineElement>(null);
  const jogo = useRef<Penalti | null>(null), pontos = useRef<{ x: number; y: number; t: number }[]>([]);
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'erro'>('carregando');
  const [placar, setPlacar] = useState<Fim[]>([]);
  const [aviso, setAviso] = useState<{ texto: string; sub: string } | null>(null);
  const [xp, setXp] = useState(0);
  // Acertos seguidos: passam de uma partida para a outra; o recorde fica no aparelho
  const seguidos = useRef(0), melhorDaPartida = useRef(0), medidor = useRef<ReturnType<typeof criarMedidor> | null>(null);
  const [marca, setMarca] = useState({ atual: 0, recorde: 0, melhor: 0, novo: false });
  const fila = useRef(Promise.resolve()), fimDeJogo = useRef(false);
  const livre = useRef(true), feitos = useRef<Fim[]>([]), ultimo = useRef(''), espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Desafio do dia (o mesmo para todos) e posição no ranking da semana, que chega do servidor no fim da partida
  const lances = useRef<Lance[]>([]), tiroAtual = useRef<Omit<Lance, 'f'>>({}), partida = useRef(0);
  const [desafio, setDesafio] = useState<Desafio | null>(null), [cumprido, setCumprido] = useState(false);
  const [semana, setSemana] = useState<{ posicao: number; pontos: number } | 'entrar' | null>(null);
  useEffect(() => setDesafio(desafioDoDia()), []);
  /** Entra na fila depois do XP dos lances; quem não está logado recebe o convite para entrar. */
  const enviarPartida = () => {
    const corpo = JSON.stringify({ id: novoId(), modo, lances: lances.current }), vez = partida.current;
    fila.current = fila.current.then(async () => {
      try {
        const r = await fetch('/api/tigre-fc/minijogo/partida', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: corpo });
        const d = r.ok ? await r.json() : null;
        if (d?.ganho) mostrarXp(d.ganho);
        if (vez !== partida.current) return; // já começou outra
        if (r.status === 401) setSemana('entrar'); else if (d?.eu) setSemana(d.eu);
        if (d?.ganho) setXp((t) => t + d.ganho);
      } catch { /* sem rede: a partida só não entra no ranking */ }
    });
  };
  // Faltas: ponto de impacto na bola (x = lado, y = altura, de -1 a 1)
  const [impacto, setImpacto] = useState({ x: 0, y: 0 });
  const toque = useRef({ x: 0, y: 0 }), alvoBola = useRef<HTMLDivElement>(null), barra = useRef<HTMLDivElement>(null), forca = useRef<HTMLDivElement>(null);
  const efeito = () => ({ curva: toque.current.x * 2.4, top: Math.max(0, Math.min(1, toque.current.y * 1.25)) });
  const guia = () => { if (falta) jogo.current?.previa({ x: 0, y: 1.8, kmh: 100, ...efeito() }); };
  const escolher = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!livre.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    let x = ((e.clientX - r.left) / r.width) * 2 - 1, y = 1 - ((e.clientY - r.top) / r.height) * 2;
    const m = Math.max(1, Math.hypot(x, y)); x /= m; y /= m;
    toque.current = { x, y }; setImpacto(toque.current); guia();
  };
  useExposicao(caixa, 'arena_3d', estado === 'pronto');
  const somarXp = (acao: 'penalti_gol' | 'penalti_bonus' | 'falta_gol' | 'defesa_jorjao', ref?: string) => { fila.current = fila.current.then(() => ganharXp(acao, ref)).then((x) => setXp((t) => t + x)); };

  useEffect(() => {
    const el = caixa.current; if (!el) return;
    let vivo = true, limpar = () => {};
    const destrave = instalarDestrave();
    (async () => {
      const canvas = document.createElement('canvas'); canvas.className = 'absolute inset-0 h-full w-full';
      try {
        const [{ Arena3D }, { Penalti }, { Falta }, { Defesa }] = await Promise.all([import('@/lib/tigre-fc/arena3d'), import('@/lib/tigre-fc/penalti3d'), import('@/lib/tigre-fc/falta3d'), import('@/lib/tigre-fc/defesa3d')]);
        if (!vivo) return;
        el.prepend(canvas); const a = new Arena3D(canvas), p = goleiro ? await Defesa.criar(a) : falta ? await Falta.criar(a) : await Penalti.criar(a); if (!vivo) { a.destruir(); return; } jogo.current = p;
        a.aoFalhar = () => setEstado('erro'); a.luzes([1, 1, 1, 1]); a.mostrarTelao(titulo.toUpperCase());
        a.aoQuadro = (t, dt) => {
          p.quadro(t, dt); medidor.current?.quadro(() => !fimDeJogo.current && p.placaLegivel(el.clientHeight));
          const n = anel.current;
          if (n) { const b = p.naTela(), v = anelEm(performance.now()), d = 46 + v * 74; Object.assign(n.style, { left: `${b.x * 100}%`, top: `${b.y * 100}%`, width: `${d}px`, height: `${d}px`, borderColor: COR[qualidade(v)], opacity: livre.current && !goleiro ? '1' : '0' }); }
          const m = alvoBola.current;
          if (m) { const b = p.naTela(); Object.assign(m.style, { left: `${b.x * 100}%`, top: `${b.y * 100}%`, opacity: livre.current ? '1' : '0' }); }
        };
        p.aoSom = (s) => { vibrar(s === 'trave' ? [40, 30, 60] : 35); if (s === 'rede') som.rede(); else if (s === 'trave') som.cravar(); else som.encaixe(1.3); };
        p.aoFim = (f) => {
          const n = feitos.current.length + 1; feitos.current = [...feitos.current, f]; setPlacar(feitos.current);
          const texto = goleiro ? (f === 'defesa' ? 'DEFESAÇA!' : f === 'gol' ? 'GOL DELES!' : TEXTO[f]) : TEXTO[f];
          const d = desafioDoDia(), antes = d.modo === modo && d.cumpriu(lances.current); lances.current = [...lances.current, { ...tiroAtual.current, f }];
          const cumpriuAgora = !antes && d.modo === modo && d.cumpriu(lances.current); if (cumpriuAgora) setCumprido(true);
          setAviso({ texto, sub: cumpriuAgora ? 'Desafio do dia cumprido!' : ultimo.current }); a.mostrarTelao(texto);
          if (n === 1) melhorDaPartida.current = 0;
          seguidos.current = f === certo ? seguidos.current + 1 : 0; melhorDaPartida.current = Math.max(melhorDaPartida.current, seguidos.current);
          const atual = seguidos.current, melhor = melhorDaPartida.current;
          setMarca((v) => { const novo = atual > v.recorde; return { atual, recorde: Math.max(v.recorde, atual), melhor, novo: (n > 1 && v.novo) || novo }; });
          if (seguidos.current > lerRecorde(modo)) guardarRecorde(modo, seguidos.current);
          const md = medidor.current;
          if (md) { if (f === certo) md.n.acertos++; md.n.melhor = Math.max(md.n.melhor, seguidos.current); if (n === 5 && contada.current) { md.n.terminadas++; md.enviar(); } }
          if (f === certo) { p.nivel++; a.festa(1); som.gol(); somarXp(goleiro ? 'defesa_jorjao' : falta ? 'falta_gol' : 'penalti_gol', String(n)); }
          else { a.festa(.3); som.quase(); }
          // Bônus dos pênaltis entra depois do último gol ser gravado
          if (modo === 'penalti' && n === 5 && feitos.current.filter((x) => x === 'gol').length >= 4) somarXp('penalti_bonus');
          if (n === 5 && contada.current) enviarPartida();
          const proxima = () => {
            if (!vivo) return;
            setAviso(null); fimDeJogo.current = n === 5;
            if (n < 5) { p.indice = n; p.repor(); a.festa(.35); livre.current = true; som.apito(); guia(); cobrar(); }
          };
          // Golaço de falta: replay em câmera lenta antes da próxima
          if (falta && f === 'gol') espera.current = setTimeout(() => { setAviso({ texto: 'REPLAY', sub: ultimo.current }); p.replay(proxima); }, 1500);
          else espera.current = setTimeout(proxima, 2700);
        };
        a.desenhar(0); medidor.current = criarMedidor(modo, el); setMarca((v) => ({ ...v, recorde: lerRecorde(modo) })); a.iniciar(); setEstado('pronto'); guia(); cobrar();
        limpar = () => { medidor.current?.fechar(); medidor.current = null; p.destruir(); a.destruir(); canvas.remove(); };
      } catch { canvas.remove(); setEstado('erro'); }
    })();
    return () => { vivo = false; if (espera.current) clearTimeout(espera.current); if (cobranca.current) clearTimeout(cobranca.current); destrave(); limpar(); };
  }, [modo]);

  const ponto = (e: React.PointerEvent) => { const r = caixa.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
  const desce = (e: React.PointerEvent) => {
    if (!livre.current || !jogo.current || (e.target as Element).closest('a,button')) return;
    if (goleiro) {
      const p = ponto(e), el = caixa.current!, j = jogo.current as Defesa, alvo = j.alvo((p.x / el.clientWidth) * 2 - 1, 1 - (p.y / el.clientHeight) * 2);
      if (j.pular(alvo.x, alvo.y)) { contarInicio(); vibrar(30); }
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId); pontos.current = [ponto(e)];
  };
  const move = (e: React.PointerEvent) => {
    const ps = pontos.current; if (!ps.length || !jogo.current) return;
    const p = ponto(e); ps.push(p); traco.current?.setAttribute('points', ps.map((q) => `${q.x},${q.y}`).join(' '));
    // Mira parada no mesmo lado por tempo demais: o goleiro antecipa
    jogo.current.mira = !falta && p.t - ps[0].t > 900 ? Math.sign(p.x - ps[0].x) : 0;
    const tiro = ler(ps, p);
    if (!falta) return;
    if (tiro) jogo.current.previa(tiro);
    if (barra.current && forca.current) { barra.current.style.opacity = '1'; forca.current.style.clipPath = `inset(0 ${100 - Math.max(6, Math.min(100, (((tiro?.kmh ?? 88) - 88) / 37) * 100))}% 0 0)`; }
  };
  /** Lê o gesto: fim = alvo no gol, velocidade = força, arco = curva, nas faltas o ponto de impacto soma curva e folha seca. */
  const ler = (ps: { x: number; y: number; t: number }[], b: { x: number; y: number; t: number }) => {
    const j = jogo.current, el = caixa.current; if (!j || !el || ps.length < 2) return null;
    const a = ps[0], W = el.clientWidth, H = el.clientHeight, dx = b.x - a.x, dy = b.y - a.y, corda = Math.hypot(dx, dy);
    if (dy > -H * .08) return null; // precisa arrastar para o gol
    let desvio = 0, comp = 0;
    ps.forEach((p, i) => { const d = ((p.x - a.x) * -dy + (p.y - a.y) * dx) / corda; if (Math.abs(d) > Math.abs(desvio)) desvio = d; if (i) comp += Math.hypot(p.x - ps[i - 1].x, p.y - ps[i - 1].y); });
    // Velocidade do trecho final: segurar a mira antes de soltar não enfraquece o chute
    let i = ps.length - 1; while (i > 0 && b.t - ps[i].t < 140) i--;
    const vel = Math.max(comp / H / Math.max(.12, (b.t - a.t) / 1000), Math.hypot(b.x - ps[i].x, b.y - ps[i].y) / H / Math.max(.05, (b.t - ps[i].t) / 1000));
    const alvo = j.alvo((b.x / W) * 2 - 1, 1 - (b.y / H) * 2);
    const kmh = Math.round(Math.min(125, (falta ? 88 : 58) + vel * (falta ? 22 : 32)));
    if (falta) alvo.y = Math.min(4.2, alvo.y);
    const e = falta ? efeito() : { curva: 0, top: 0 };
    return { ...alvo, curva: Math.max(-2.6, Math.min(2.6, e.curva + (desvio / corda) * 9)), kmh, top: e.top };
  };
  const solta = (e: React.PointerEvent) => {
    const ps = pontos.current, j = jogo.current; pontos.current = []; traco.current?.setAttribute('points', '');
    if (!ps.length || !j) return;
    if (barra.current) barra.current.style.opacity = '0';
    ps.push(ponto(e));
    const tiro = ler(ps, ps[ps.length - 1]); if (!tiro) return guia();
    j.previa(null);
    const q = qualidade(anelEm(performance.now()));
    const kmh = q === 'verde' ? Math.round(tiro.kmh * 1.08) : tiro.kmh;
    livre.current = false;
    ultimo.current = `${kmh} km/h${tiro.top > .4 ? ' · folha seca' : Math.abs(tiro.curva) > .6 ? ' · com efeito' : ''}${q === 'verde' ? ' · tempo perfeito' : ''}`;
    tiroAtual.current = { verde: q === 'verde', kmh, seca: tiro.top > .4, efeito: Math.abs(tiro.curva) > .6 };
    contarInicio(); som.chute((kmh - 58) / 72); vibrar(kmh > 100 ? 60 : 35); j.chutar({ ...tiro, kmh, q });
  };

  const gols = placar.filter((f) => f === certo).length, acabou = placar.length === 5 && !aviso;
  const denovo = () => { const j = jogo.current; if (!j) return; feitos.current = []; fimDeJogo.current = contada.current = false; setPlacar([]); setXp(0); lances.current = []; partida.current++; setCumprido(false); setSemana(null); j.nivel = 0; j.indice = 0; j.repor(); livre.current = true; som.apito(); guia(); cobrar(); };

  return (
    <main className="bg-black text-white">
      <div ref={caixa} onPointerDown={desce} onPointerMove={move} onPointerUp={solta} onPointerCancel={() => { pontos.current = []; traco.current?.setAttribute('points', ''); if (barra.current) barra.current.style.opacity = '0'; }}
        className="relative h-[calc(100svh-166px-var(--shell-bottom,0px))] min-h-[400px] md:h-[calc(100svh-150px)] md:min-h-[440px] w-full touch-none select-none overflow-hidden">
        <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full"><polyline ref={traco} fill="none" stroke="#F5C400" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity=".85" /></svg>
        <div ref={anel} aria-hidden className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-4" />

        {falta && estado === 'pronto' && (
          <>
            {/* Mira na bola do campo */}
            <div ref={alvoBola} aria-hidden className="pointer-events-none absolute z-10 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/80">
              <span className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 border-yellow-400 bg-black" style={{ left: `${50 + impacto.x * 40}%`, top: `${50 - impacto.y * 40}%` }} />
            </div>
            <div className="absolute bottom-3 left-3 z-20 text-center">
              <button type="button" aria-label="Escolher o ponto de impacto na bola" onPointerDown={escolher} onPointerMove={(e) => { if (e.buttons) escolher(e); }}
                className="relative block h-24 w-24 touch-none rounded-full border-2 border-white bg-[radial-gradient(circle_at_35%_30%,#fff,#9ca3af_70%,#4b5563)] shadow-lg">
                <span className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black bg-yellow-400" style={{ left: `${50 + impacto.x * 40}%`, top: `${50 - impacto.y * 40}%` }} />
              </button>
              <span className="mt-1 block rounded bg-black/70 px-2 py-0.5 text-[10px] font-black uppercase">{impacto.y > .4 ? 'Folha seca' : impacto.x > .3 ? 'Colocada' : impacto.x < -.3 ? 'Trivela' : 'Ponto de impacto'}</span>
            </div>
            <div ref={barra} aria-hidden className="pointer-events-none absolute bottom-28 right-3 z-20 w-40 md:bottom-5 opacity-0 sm:w-56">
              <span className="block text-right text-[10px] font-black uppercase tracking-widest drop-shadow-[0_2px_3px_#000]">Potência</span>
              <div className="h-4 -skew-x-12 overflow-hidden border border-white/70 bg-black/70"><div ref={forca} className="h-full bg-gradient-to-r from-green-500 via-yellow-400 to-red-600" /></div>
            </div>
          </>
        )}

        {/* Placar de transmissão. O resultado do lance fica no gramado, para não cobrir a placa nem o gol */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 overflow-hidden rounded-lg border border-white/15 bg-[#0D1117]/90">
          <div className="flex items-center gap-3 px-3 py-1.5 text-xs font-black uppercase italic"><span className="text-yellow-400">Tigre</span><span className="text-xl leading-none">{gols}</span><span className="text-zinc-500">{titulo}</span></div>
          <div className="flex gap-1.5 border-t border-white/10 px-3 py-1.5">
            {Array.from({ length: 5 }, (_, i) => <span key={i} className={`h-3 w-3 rounded-full ${placar[i] ? (placar[i] === certo ? 'bg-green-500' : 'bg-red-500') : 'border border-white/30'}`} />)}
            {marca.recorde > 0 && <span className="ml-2 text-[11px] font-bold leading-3 text-zinc-200">Seguidos {marca.atual} · recorde {marca.recorde}</span>}
          </div>
        </div>
        <Link href="/tigre-fc" className="absolute right-3 top-3 z-20 rounded-lg border border-white/15 bg-[#0D1117]/90 px-3 py-2 text-xs font-black uppercase">Sair</Link>
        <a href={BONANI.whatsapp} target="_blank" rel="noopener sponsored" onClick={() => enviarEvento('click_whatsapp', 'arena_3d')} aria-label={`Publicidade: pedir na ${BONANI.nome} pelo WhatsApp`}
          className="absolute right-3 top-[84px] z-20 md:top-14 flex items-center gap-2 rounded-lg border border-orange-500/60 bg-[#120805]/90 py-1 pl-2 pr-1 text-right text-[10px] font-black uppercase leading-tight text-zinc-300">
          <span>Publicidade<br /><span className="text-yellow-400">Pedir esfiha</span></span>
          <img src={BONANI.logo} alt="" width={40} height={40} className="h-10 w-10 object-contain" />
        </a>

        {aviso && <div role="status" className="pointer-events-none absolute inset-x-0 top-[64%] z-20 text-center drop-shadow-[0_4px_12px_rgba(0,0,0,.9)]"><div className="text-5xl font-black italic text-yellow-400 sm:text-7xl">{aviso.texto}</div><div className="mt-1 text-sm font-black uppercase tracking-widest">{aviso.sub}</div></div>}
        {estado === 'pronto' && !placar.length && !aviso && <div className={`pointer-events-none absolute inset-x-4 ${falta ? 'top-36' : 'bottom-4'} z-20 text-center text-xs font-bold text-white drop-shadow-[0_2px_4px_#000]`}>{desafio?.modo === modo && <p className="mb-1 text-sm font-black text-yellow-400">Desafio do dia: {desafio.texto}</p>}<p>{goleiro ? 'Espere o chute e toque no lugar do gol para onde a bola vai: você voa nela.' : <>Arraste da bola até o gol. Curve o dedo para dar efeito{falta ? ', toque na bola do canto para trivela ou folha seca' : ''} e solte com o anel verde.</>}</p></div>}
        {estado === 'carregando' && <p className="absolute inset-0 grid place-items-center text-sm font-black uppercase tracking-widest text-yellow-400">Entrando no Jorjão…</p>}
        {estado === 'erro' && <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm font-bold">Seu aparelho não conseguiu abrir o estádio 3D.</p>}

        {acabou && (
          <div className="absolute inset-0 z-30 grid place-items-center overflow-y-auto bg-black/75 p-3 sm:p-5">
            <div className="w-full max-w-sm rounded-2xl border border-yellow-500/50 bg-[#0D1117] p-4 text-center sm:p-6">
              <div className="text-5xl font-black italic text-yellow-400">{gols}/5</div>
              <p className="mt-2 font-black uppercase">{gols >= 3 ? (goleiro ? 'Paredão do Jorjão!' : 'Noite de artilheiro!') : goleiro ? 'Os batedores levaram essa.' : 'O goleiro levou essa.'}</p>
              {marca.recorde > 0 && <p className="mt-2 rounded-lg bg-yellow-400/10 px-3 py-2 text-sm font-bold text-yellow-300">{fraseDoRecorde(marca, goleiro)}</p>}
              {desafio && (desafio.modo !== modo
                ? <Link href={PAGINA_MODO[desafio.modo].link} className="mt-2 block text-sm font-bold underline">Desafio do dia: {desafio.texto}</Link>
                : <p className={`mt-2 text-sm font-bold ${cumprido ? 'text-green-400' : 'text-zinc-200'}`}>{cumprido ? 'Desafio do dia cumprido!' : `Desafio do dia: ${desafio.texto}`}</p>)}
              <Link href={semana === 'entrar' ? '/tigre-fc/entrar' : `/tigre-fc/minijogos?modo=${modo}`} className="mt-1 block text-sm font-bold text-yellow-300 underline">{semana === 'entrar' ? 'Entre para valer no ranking e no desafio' : semana ? `Ranking da semana: ${semana.posicao}º, com ${semana.pontos} pontos` : 'Ver o ranking da semana'}</Link>
              {gols > 0 && <p className="mt-1 text-sm text-zinc-300">{xp ? `+${xp} XP no ranking` : <Link href="/tigre-fc/entrar" className="underline">Entre no Tigre FC para somar XP (até 100 por dia)</Link>}</p>}
                <div className="mt-3 rounded-xl border border-orange-500/60 bg-[#120805] p-3 sm:p-4">
                  <div className="text-[11px] font-bold text-zinc-400">Publicidade</div>
                  <p className="font-black">{gols >= 3 ? 'Comemore com' : 'Console-se com'} a {BONANI.produto} na {BONANI.nome}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                  <a href={BONANI.whatsapp} target="_blank" rel="noopener sponsored" onClick={() => enviarEvento('click_whatsapp', 'arena_3d')} className="grid min-h-12 place-items-center rounded-xl bg-[#25D366] px-1 text-sm font-black text-black">Pedir no WhatsApp</a>
                  <a href={BONANI.cardapio} target="_blank" rel="noopener sponsored" onClick={() => enviarEvento('click_menu', 'arena_3d')} className="grid min-h-12 place-items-center rounded-xl border border-yellow-400/70 px-1 text-sm font-black text-yellow-300">Ver cardápio</a>
                  </div>
                </div>
              <button type="button" onClick={denovo} className="btn-arcade mt-3 w-full rounded-xl py-4 text-sm font-black uppercase tracking-widest">{goleiro ? 'Defender de novo' : 'Cobrar de novo'}</button>
            </div>
          </div>
        )}
      </div>
      <BannerBonani local="arena_3d" className="mx-auto my-4 max-w-5xl" />
    </main>
  );
}
