'use client';

// Especial "FURIA Novorizontino como esquadrão de CS".
// O texto da matéria (com todas as informações e fontes) já vem no HTML. Este componente só
// encaixa as partes interativas nos espaços <div class="esq-slot" data-esq="..."> do texto.
// Sem JS, a matéria continua completa. Visual original: nenhum logo, mapa, arma ou HUD de jogo.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type PointerEvent as PEvent } from 'react';
import { createPortal } from 'react-dom';
import s from './EsquadraoCs.module.css';

const IMG = '/img/materias/esquadrao-cs/';

/* ---------- utilidades ---------- */
function useVisivel<T extends HTMLElement>(margem = '0px 0px -15% 0px') {
  const ref = useRef<T | null>(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setVis(true); return; }
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); o.disconnect(); } }, { rootMargin: margem });
    o.observe(el);
    return () => o.disconnect();
  }, [margem]);
  return [ref, vis] as const;
}

function useContagem(alvo: number, ligado: boolean, dur = 1600) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!ligado) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(alvo); return; }
    let raf = 0; const ini = performance.now();
    const passo = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - ini) / dur));
      setV(Math.round(alvo * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [alvo, ligado, dur]);
  return v;
}

const fmt = (n: number) => n.toLocaleString('pt-BR');

/* ---------- 1. Tela de abertura ---------- */
function Intro() {
  const [ref, vis] = useVisivel<HTMLDivElement>('0px');
  const pct = useContagem(100, vis, 1800);
  const pronto = pct >= 100;
  return (
    <div ref={ref} className={`${s.intro} ${vis ? s.on : ''} ${pronto ? s.pronto : ''}`}>
      <div className={s.introFoto} aria-hidden="true" style={{ backgroundImage: `url(${IMG}abertura-esquadrao-tatico.webp)` }} />
      <div className={s.introVeu} aria-hidden="true" />
      <div className={s.chao} aria-hidden="true" />
      <div className={s.scan} aria-hidden="true" />
      <div className={s.introTopo}>
        <span className={s.ponto} /> ESQUADRÃO TIGRE · TEMPORADA 2027
        <span className={s.seloIa}>MONTAGEM COM IA · HUMOR</span>
      </div>
      <div className={s.carregando} aria-hidden={pronto}>
        <span>CARREGANDO ESQUADRÃO</span>
        <div className={s.barra}><i style={{ width: `${pct}%` }} /></div>
        <b>{pct}%</b>
      </div>
      <blockquote className={s.frase}>
        <span className={s.aspas}>“</span>Não conhecia, agora conheço.<span className={s.aspas}>”</span>
        <cite>Enderson Moreira, na coletiva de 28/12, no Jorjão · ele conheceu o CS pela própria FURIA</cite>
      </blockquote>
      <div className={s.placares}>
        <div><small>CS · Major de Singapura · 13/12</small><b>FURIA 3 × 1 NAVI</b></div>
        <div><small>Futebol · Série B · 14/11</small><b>TIGRE CAMPEÃO</b></div>
      </div>
      <p className={s.rolar}>Role para montar o esquadrão ↓</p>
      <p className={s.creditoIa}>Imagem: montagem O Novorizontino com IA</p>
    </div>
  );
}

/* ---------- 2. Linha do tempo das duas FURIAs ---------- */
type Evento = { d: string; dia: number; lado: 'cs' | 'fut'; t: string; x: string; fonte: string };
// dia = dias desde 1/6/2026
const EVENTOS: Evento[] = [
  { d: '21.06', dia: 20, lado: 'cs', t: 'O vice que doeu', x: 'Final do Major de Colônia: 0 a 3 para a Falcons.', fonte: 'Liquipedia' },
  { d: '18.10', dia: 139, lado: 'cs', t: 'Thunderpick World Championship', x: 'Primeiro título S-Tier do semestre, 3 a 2 na final.', fonte: 'Liquipedia' },
  { d: '31.10', dia: 152, lado: 'cs', t: 'PGL Masters Bucareste', x: 'Mais uma final de cinco mapas vencida, 3 a 2.', fonte: 'Liquipedia' },
  { d: '14.11', dia: 166, lado: 'fut', t: 'Tigre campeão da Série B', x: '1 a 0 no Criciúma, gol de Juninho, saindo do banco.', fonte: 'Tudo Sobre Paulista' },
  { d: '15.11', dia: 167, lado: 'cs', t: 'BLAST Rivals Hong Kong', x: 'Um dia depois do Tigre: 3 a 0 na Spirit.', fonte: 'Liquipedia' },
  { d: '26.11', dia: 178, lado: 'fut', t: 'Nasce o FURIA Novorizontino', x: 'A parceria muda o nome do clube a partir de 2027.', fonte: 'FURIA Novorizontino' },
  { d: '30.11', dia: 182, lado: 'cs', t: 'O Professor fica', x: 'FalleN desiste da aposentadoria e joga 2027.', fonte: 'HLTV e Dust2' },
  { d: '13.12', dia: 195, lado: 'cs', t: 'O primeiro Major', x: '3 a 1 na NAVI. molodoy é o melhor do torneio.', fonte: 'HLTV' },
  { d: '16.12', dia: 198, lado: 'fut', t: 'Reapresentação', x: 'O elenco de 2027 volta ao CT.', fonte: 'FURIA Novorizontino' },
  { d: '28.12', dia: 210, lado: 'fut', t: '"Agora conheço"', x: 'Na coletiva, Enderson conta que conheceu o CS pela própria FURIA.', fonte: 'Coletiva de 28/12' },
];
const TOTAL_DIAS = 213;
const MESES = ['JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

function Timeline() {
  const [ref, vis] = useVisivel<HTMLDivElement>();
  const [sel, setSel] = useState(7);
  const e = EVENTOS[sel];
  return (
    <div ref={ref} className={`${s.bloco} ${s.tl} ${vis ? s.on : ''}`}>
      <p className={s.rotulo}>Gráfico · o 2026 das duas FURIAs</p>
      <div className={s.tlTrilho}>
        <div className={s.tlLado}><span className={s.tagCs}>CS</span></div>
        <div className={s.tlLado} style={{ top: 'auto', bottom: 22 }}><span className={s.tagFut}>FUTEBOL</span></div>
        <div className={s.tlLinha} />
        {MESES.map((m, i) => (
          <span key={m} className={s.tlMes} style={{ left: `${(i / 7) * 100 + 7}%` }}>{m}</span>
        ))}
        {EVENTOS.map((ev, i) => (
          <button
            key={ev.d}
            type="button"
            aria-label={`${ev.d}: ${ev.t}`}
            onClick={() => setSel(i)}
            className={`${s.tlPino} ${ev.lado === 'cs' ? s.pinoCs : s.pinoFut} ${i === sel ? s.ativo : ''}`}
            style={{ left: `${(ev.dia / TOTAL_DIAS) * 100}%`, '--i': i } as CSSProperties}
          />
        ))}
      </div>
      <div className={s.tlCartao} key={sel}>
        <time>{e.d}</time>
        <div>
          <b>{e.t}</b>
          <p>{e.x}</p>
          <small>Fonte: {e.fonte}</small>
        </div>
      </div>
      <div className={s.tlNav}>
        <button type="button" onClick={() => setSel((sel + EVENTOS.length - 1) % EVENTOS.length)} aria-label="Evento anterior">←</button>
        <span>{sel + 1}/{EVENTOS.length} · toque nos pontos</span>
        <button type="button" onClick={() => setSel((sel + 1) % EVENTOS.length)} aria-label="Próximo evento">→</button>
      </div>
    </div>
  );
}

/* ---------- 3. Seleção de funções (cards que viram) ---------- */
type Funcao = {
  id: string; funcao: string; resumo: string;
  tigre: { nome: string; pos: string; img: string; fatos: string[]; tatico?: boolean };
  cs: { nick: string; nome: string; pais: string; idade: number; fatos: string[] };
  elo: string;
};
const FUNCOES: Funcao[] = [
  {
    id: 'igl', funcao: 'IGL', resumo: 'O capitão que pensa a jogada',
    tigre: { nome: 'Eduardo', pos: 'Meia · 37 anos', img: 'eduardo-tatico', tatico: true, fatos: ['Campeão da Libertadores e do Brasileirão em 2024', 'Artilheiro do Mirassol em 2026: 11 gols'] },
    cs: { nick: 'FalleN', nome: 'Gabriel Toledo', pais: 'BR', idade: 35, fatos: ['"The Professor", IGL e rifler', '3.808 dias entre dois Majors: recorde'] },
    elo: 'O veterano que organiza. O "10 centralizado" que Enderson diz gostar.',
  },
  {
    id: 'awp', funcao: 'AWP', resumo: 'Um tiro, uma decisão',
    tigre: { nome: 'Perotti', pos: 'Centroavante · 29 anos', img: 'perotti-tatico', tatico: true, fatos: ['15 gols na Série B 2026 pelo Sport', 'Contrato para 2027 e 2028'] },
    cs: { nick: 'molodoy', nome: 'Danil Golubenko', pais: 'KZ', idade: 21, fatos: ['Melhor jogador do Major', 'Final: 77 abates e rating 1,52'] },
    elo: 'O AWPer é o 9 do CS: o time trabalha para deixá-lo na posição do tiro.',
  },
  {
    id: 'entry', funcao: 'ENTRY', resumo: 'O primeiro a entrar',
    tigre: { nome: 'Carlos Eduardo', pos: 'Atacante · 30 anos', img: 'carlos-eduardo-tatico', tatico: true, fatos: ['Joga pelos lados ou de referência', 'Campeão da Sul-Americana de 2021'] },
    cs: { nick: 'YEKINDAR', nome: 'Mareks Gaļinskis', pais: 'LV', idade: 27, fatos: ['Entry da FURIA desde 2025', 'Chegou como substituto e ficou'] },
    elo: 'Abre o espaço, arrasta a marcação e deixa o caminho livre para quem finaliza.',
  },
  {
    id: 'lurker', funcao: 'LURKER', resumo: 'Aparece por onde ninguém olha',
    tigre: { nome: 'Matheus Bianqui', pos: 'Meia', img: 'matheus-bianqui-tatico', tatico: true, fatos: ['43 jogos e 9 gols em 2026', 'Renovou até dez/2029 (oficial)'] },
    cs: { nick: 'KSCERATO', nome: 'Kaike Cerato', pais: 'BR', idade: 27, fatos: ['Na FURIA desde 2018, da base', 'Candidato a MVP do Major (HLTV)'] },
    elo: 'Sai do meio sem a bola e chega à área quando a defesa olha para o 9.',
  },
  {
    id: 'rifler', funcao: 'RIFLER', resumo: 'O que nunca some',
    tigre: { nome: 'Léo Naldi', pos: 'Volante', img: 'leo-naldi-tatico', tatico: true, fatos: ['Renovou até 2029', '42 jogos na Série B 2026'] },
    cs: { nick: 'yuurih', nome: 'Yuri Boian', pais: 'BR', idade: 27, fatos: ['O mais antigo da FURIA: desde 2017', 'Fechou o 2º mapa da final num 3 contra 4'] },
    elo: 'Protege, cobre, distribui. Não aparece nos melhores momentos, mas segura o time.',
  },
  {
    id: 'coach', funcao: 'COACH', resumo: 'O cérebro fora do jogo',
    tigre: { nome: 'Enderson Moreira', pos: 'Técnico', img: 'enderson-tatico', tatico: true, fatos: ['Primeiro tetracampeão da Série B (Correio)', 'Contrato até o fim de 2027'] },
    cs: { nick: 'sidde', nome: 'Sidnei Macedo', pais: 'BR', idade: 29, fatos: ['Técnico principal desde julho de 2024', 'Levou a FURIA ao primeiro Major'] },
    elo: 'Técnicos de processo: ganharam com um núcleo que já se conhecia.',
  },
];

function CartaoFuncao({ f, ativo }: { f: Funcao; ativo: boolean }) {
  const [virado, setVirado] = useState(false);
  const ref = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { if (!ativo) setVirado(false); }, [ativo]);
  const mover = (e: PEvent) => {
    const el = ref.current; if (!el || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`);
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`);
  };
  const sair = () => { ref.current?.style.setProperty('--rx', '0deg'); ref.current?.style.setProperty('--ry', '0deg'); };
  return (
    <button
      ref={ref}
      type="button"
      className={`${s.carta} ${virado ? s.virado : ''}`}
      onClick={() => setVirado((v) => !v)}
      onPointerMove={mover}
      onPointerLeave={sair}
      aria-label={`${f.funcao}: ${f.tigre.nome} e ${f.cs.nick}. Toque para virar`}
    >
      <span className={s.cartaMiolo}>
        {/* frente: o Tigre */}
        <span className={`${s.face} ${s.frente}`}>
          <span className={s.selo}>{f.funcao}</span>
          <span className={s.lado}>TIGRE</span>
          <img src={`${IMG}${f.tigre.img}.webp`} alt={f.tigre.tatico ? `${f.tigre.nome} com roupa tática (montagem com IA)` : f.tigre.nome} loading="lazy" className={f.tigre.tatico ? s.fotoCheia : s.foto} />
          {f.tigre.tatico && <span className={s.seloIaCarta}>IA · HUMOR</span>}
          <span className={s.cartaBase}>
            <b>{f.tigre.nome}</b>
            <small>{f.tigre.pos}</small>
            {f.tigre.fatos.map((x) => <em key={x}>{x}</em>)}
            <span className={s.virar}>Toque para ver o par na FURIA ⟳</span>
          </span>
        </span>
        {/* verso: a FURIA do CS, em ilustração tipográfica */}
        <span className={`${s.face} ${s.verso}`}>
          <span className={s.selo}>{f.funcao}</span>
          <span className={s.lado}>FURIA · CS</span>
          <span className={s.hex} aria-hidden="true"><span>{f.cs.nick.slice(0, 2).toUpperCase()}</span></span>
          <span className={s.nick}>{f.cs.nick}</span>
          <span className={s.cartaBase}>
            <b>{f.cs.nome}</b>
            <small>{f.cs.pais} · {f.cs.idade} anos</small>
            {f.cs.fatos.map((x) => <em key={x}>{x}</em>)}
            <span className={s.eloCarta}>{f.elo}</span>
          </span>
        </span>
      </span>
    </button>
  );
}

function Selecao() {
  const [ref, vis] = useVisivel<HTMLDivElement>();
  const [ativo, setAtivo] = useState(0);
  const trilho = useRef<HTMLDivElement | null>(null);
  const ir = (i: number) => {
    setAtivo(i);
    const t = trilho.current; const c = t?.children[i] as HTMLElement | undefined;
    if (t && c) t.scrollTo({ left: c.offsetLeft - (t.clientWidth - c.clientWidth) / 2, behavior: 'smooth' });
  };
  const aoRolar = () => {
    const t = trilho.current; if (!t) return;
    const meio = t.scrollLeft + t.clientWidth / 2;
    let melhor = 0, dist = Infinity;
    Array.from(t.children).forEach((c, i) => {
      const el = c as HTMLElement; const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - meio);
      if (d < dist) { dist = d; melhor = i; }
    });
    if (melhor !== ativo) setAtivo(melhor);
  };
  return (
    <div ref={ref} className={`${s.bloco} ${s.selecao} ${vis ? s.on : ''}`}>
      <p className={s.rotulo}>Seleção de funções · análise do portal</p>
      <h3 className={s.tituloBloco}>Escolha a função</h3>
      <div className={s.chips} role="tablist" aria-label="Funções do esquadrão">
        {FUNCOES.map((f, i) => (
          <button key={f.id} type="button" role="tab" aria-selected={i === ativo} className={i === ativo ? s.chipOn : ''} onClick={() => ir(i)}>
            {f.funcao}
          </button>
        ))}
      </div>
      <p className={s.resumoFuncao}>{FUNCOES[ativo].resumo}</p>
      <div className={s.trilho} ref={trilho} onScroll={aoRolar}>
        {FUNCOES.map((f, i) => (
          <div key={f.id} className={`${s.slide} ${i === ativo ? s.slideOn : ''}`} style={{ '--i': i } as CSSProperties}>
            <CartaoFuncao f={f} ativo={i === ativo} />
          </div>
        ))}
      </div>
      <p className={s.nota}>Dados: Liquipedia, HLTV, Dust2, ge, Transfermarkt, MeuSport, Correio e clube. Pares de funções: análise do portal. Fotos: divulgação/FURIA Novorizontino. Cartas com roupa tática: montagem O Novorizontino com IA, em tom de humor. Jogadores de CS em ilustração do portal.</p>
    </div>
  );
}

/* ---------- 4. Contador de FalleN ---------- */
function Contador() {
  const [ref, vis] = useVisivel<HTMLDivElement>();
  const dias = useContagem(3808, vis, 2200);
  return (
    <div ref={ref} className={`${s.bloco} ${s.contador} ${vis ? s.on : ''}`}>
      <p className={s.rotulo}>Gráfico · a maior espera entre dois Majors</p>
      <div className={s.numeraoWrap}>
        <span className={s.numerao}>{fmt(dias)}</span>
        <span className={s.unid}>dias</span>
      </div>
      <p className={s.legendaNum}>de Colônia 2016 a Singapura 2026: FalleN, o "Professor"</p>
      <div className={s.barras}>
        <div className={s.barraLinha}>
          <span>FalleN · 2016 → 2026</span>
          <div><i style={{ width: vis ? '100%' : '0%' }} /></div>
          <b>3.808</b>
        </div>
        <div className={s.barraLinha}>
          <span>Recorde anterior · apEX · 2015 → 2023</span>
          <div><i className={s.cinza} style={{ width: vis ? `${(2758 / 3808) * 100}%` : '0%' }} /></div>
          <b>2.758</b>
        </div>
      </div>
      <p className={s.nota}>Fonte: HLTV (13/12/2026).</p>
    </div>
  );
}

/* ---------- 5. Mapa tático ---------- */
type P = Record<string, [number, number]>;
const NOMES: Record<string, string> = {
  JOR: 'Jordi', MAD: 'Madson', LRI: 'Lucas Ribeiro', BRO: 'Brock', SAN: 'Sander', NMO: 'Neto Moura', NAL: 'Naldi',
  CED: 'C. Eduardo', EDU: 'Eduardo', BIA: 'Bianqui', PER: 'Perotti',
};
const DESTAQUE = new Set(['EDU', 'PER', 'CED', 'BIA', 'NAL']);
const FASES: { id: string; nome: string; texto: string; pos: P; setas: [number, number, number, number][] }[] = [
  {
    id: 'base', nome: 'Formação', texto: 'O 4-2-3-1 com Eduardo de camisa 10, exercício do portal com o elenco atual. Os cinco em dourado são o "esquadrão" das funções.',
    pos: { JOR: [50, 142], MAD: [86, 112], LRI: [62, 120], BRO: [38, 120], SAN: [14, 112], NMO: [61, 94], NAL: [39, 94], CED: [84, 62], EDU: [50, 66], BIA: [16, 62], PER: [50, 36] },
    setas: [],
  },
  {
    id: 'pistol', nome: 'Pistol', texto: 'Rodada de pistola: os primeiros minutos valem dobrado. Pressão alta na saída de bola, com o time inteiro alguns metros à frente.',
    pos: { JOR: [50, 132], MAD: [86, 92], LRI: [62, 102], BRO: [38, 102], SAN: [14, 92], NMO: [60, 70], NAL: [40, 72], CED: [80, 30], EDU: [56, 40], BIA: [22, 32], PER: [50, 20] },
    setas: [[50, 36, 50, 22], [84, 62, 80, 32], [16, 62, 22, 34], [50, 66, 56, 42]],
  },
  {
    id: 'entrada', nome: 'Entrada', texto: 'Entrada no "bomb site": Carlos Eduardo abre pelo lado (entry), Perotti fixa os zagueiros (AWP) e Bianqui chega de trás, como o lurker.',
    pos: { JOR: [50, 138], MAD: [84, 100], LRI: [62, 112], BRO: [38, 112], SAN: [16, 104], NMO: [60, 82], NAL: [42, 76], CED: [88, 22], EDU: [54, 40], BIA: [34, 22], PER: [52, 16] },
    setas: [[84, 62, 88, 24], [16, 62, 34, 24], [50, 36, 52, 18], [50, 66, 54, 42]],
  },
  {
    id: 'ct', nome: 'Lado CT', texto: 'Defesa do lado CT: duas linhas de quatro e o bloco fechado, a receita da semifinal de 2026. Na final do Major, a FURIA fechou dois tempos de defesa por 9 a 3 (HLTV).',
    pos: { JOR: [50, 144], MAD: [80, 122], LRI: [60, 126], BRO: [40, 126], SAN: [20, 122], NMO: [58, 104], NAL: [42, 104], CED: [80, 100], EDU: [50, 84], BIA: [20, 100], PER: [50, 70] },
    setas: [[84, 62, 80, 98], [16, 62, 20, 98], [50, 66, 50, 82]],
  },
];

function Mapa() {
  const [ref, vis] = useVisivel<HTMLDivElement>();
  const [fase, setFase] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!vis || !auto) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setFase((f) => (f + 1) % FASES.length), 4200);
    return () => clearInterval(t);
  }, [vis, auto]);
  const F = FASES[fase];
  return (
    <div ref={ref} className={`${s.bloco} ${s.mapa} ${vis ? s.on : ''}`}>
      <p className={s.rotulo}>Mapa tático · exercício do portal</p>
      <h3 className={s.tituloBloco}>Como o Tigre jogaria uma rodada</h3>
      <div className={s.fases} role="tablist">
        {FASES.map((f, i) => (
          <button key={f.id} type="button" role="tab" aria-selected={i === fase} className={i === fase ? s.chipOn : ''} onClick={() => { setFase(i); setAuto(false); }}>
            {f.nome}
          </button>
        ))}
      </div>
      <div className={s.campoWrap}>
        <svg viewBox="0 0 100 154" className={s.campo} role="img" aria-label={`Mapa tático: ${F.nome}`}>
          <defs>
            <pattern id="esq-grade" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M10 0H0V10" fill="none" stroke="rgba(245,196,0,.07)" strokeWidth=".4" />
            </pattern>
            <marker id="esq-seta" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto">
              <path d="M0 0L6 3L0 6z" fill="#F5C400" />
            </marker>
            <radialGradient id="esq-luz" cx="50%" cy="20%" r="70%">
              <stop offset="0" stopColor="rgba(245,196,0,.18)" />
              <stop offset="1" stopColor="rgba(0,0,0,0)" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="100" height="154" fill="#0b0b0b" />
          <rect x="0" y="0" width="100" height="154" fill="url(#esq-grade)" />
          <rect x="0" y="0" width="100" height="154" fill="url(#esq-luz)" />
          <g fill="none" stroke="rgba(255,255,255,.28)" strokeWidth=".5">
            <rect x="4" y="4" width="92" height="146" />
            <line x1="4" y1="77" x2="96" y2="77" />
            <circle cx="50" cy="77" r="9" />
            <rect x="24" y="4" width="52" height="20" />
            <rect x="37" y="4" width="26" height="7" />
            <rect x="24" y="130" width="52" height="20" />
            <rect x="37" y="143" width="26" height="7" />
          </g>
          {/* área de ataque destacada, como um "site" */}
          <rect x="24" y="4" width="52" height="20" className={`${s.site} ${fase === 2 ? s.siteOn : ''}`} />
          <g key={F.id}>
            {F.setas.map(([x1, y1, x2, y2], i) => (
              <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={s.seta} markerEnd="url(#esq-seta)" style={{ animationDelay: `${i * 120}ms` }} />
            ))}
          </g>
          {Object.entries(F.pos).map(([k, [x, y]]) => (
            <g key={k} className={s.jogador} style={{ transform: `translate(${x}px, ${y}px)` }}>
              <circle r={DESTAQUE.has(k) ? 3.4 : 2.7} className={DESTAQUE.has(k) ? s.jOuro : s.jCinza} />
              <text y={DESTAQUE.has(k) ? 7.4 : 6.6} className={s.jNome}>{NOMES[k]}</text>
            </g>
          ))}
        </svg>
      </div>
      <p className={s.faseTexto} key={F.id + 't'}><b>{F.nome}.</b> {F.texto}</p>
      <p className={s.nota}>Exercício do portal, a partir do 4-2-3-1 do raio-x do elenco. Não é escalação divulgada pelo clube.</p>
    </div>
  );
}

/* ---------- 6. Gráficos do núcleo ---------- */
const TEMPO_FURIA = [
  { n: 'yuurih', v: 9.1, x: 'desde nov/2017' },
  { n: 'KSCERATO', v: 8.8, x: 'desde fev/2018' },
  { n: 'FalleN', v: 3.4, x: 'desde jul/2023' },
  { n: 'molodoy', v: 1.7, x: 'desde abr/2025' },
  { n: 'YEKINDAR', v: 1.6, x: 'desde abr/2025' },
];
const CONTRATOS = [
  { n: 'Léo Naldi', ate: 2029, x: 'renovou' },
  { n: 'Matheus Bianqui', ate: 2029, x: 'renovado em 28/12' },
  { n: 'Perotti', ate: 2028, x: 'reforço' },
  { n: 'Juninho', ate: 2028, x: 'gol do título' },
  { n: 'Diego Galo', ate: 2028, x: '' },
  { n: 'Jordi', ate: 2027, x: 'goleiro do título' },
  { n: 'Enderson Moreira', ate: 2027, x: 'técnico' },
];
function Graficos() {
  const [ref, vis] = useVisivel<HTMLDivElement>();
  return (
    <div ref={ref} className={`${s.bloco} ${s.graficos} ${vis ? s.on : ''}`}>
      <p className={s.rotulo}>Gráficos · o núcleo que fica</p>
      <div className={s.duo}>
        <div className={s.painelG}>
          <h4>FURIA (CS): anos de casa no dia do Major</h4>
          {TEMPO_FURIA.map((t, i) => (
            <div key={t.n} className={s.gLinha} style={{ '--i': i } as CSSProperties}>
              <span>{t.n}</span>
              <div><i style={{ width: vis ? `${(t.v / 9.1) * 100}%` : '0%' }} /></div>
              <b>{fmt(t.v)}</b>
              <small>{t.x}</small>
            </div>
          ))}
          <p className={s.nota}>Fonte: Liquipedia e HLTV. Anos aproximados até 13/12/2026.</p>
        </div>
        <div className={s.painelG}>
          <h4>Tigre: contrato até</h4>
          <div className={s.anos}><span>2026</span><span>2027</span><span>2028</span><span>2029</span></div>
          {CONTRATOS.map((c, i) => (
            <div key={c.n} className={s.gLinha} style={{ '--i': i } as CSSProperties}>
              <span>{c.n}</span>
              <div><i className={(c as { tracejado?: boolean }).tracejado ? s.tracejado : ''} style={{ width: vis ? `${((c.ate - 2026) / 3) * 100}%` : '0%' }} /></div>
              <b>{c.ate}</b>
              <small>{c.x}</small>
            </div>
          ))}
          <p className={s.nota}>Fontes: FURIA Novorizontino, ge, oGol e levantamento de contratos do portal. Bianqui: renovação oficializada pelo clube em 28/12/2026.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- montagem nos espaços do texto ---------- */
const PECAS: Record<string, () => ReactNode> = {
  intro: () => <Intro />,
  timeline: () => <Timeline />,
  cards: () => <Selecao />,
  contador: () => <Contador />,
  mapa: () => <Mapa />,
  graficos: () => <Graficos />,
  elenco: () => <Elenco />,
};

function Elenco() {
  const [aberto, setAberto] = useState(false);
  const rolo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false); };
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', fechar);
    requestAnimationFrame(centrar);
    return () => { document.body.style.overflow = antes; window.removeEventListener('keydown', fechar); };
  }, [aberto]);
  function centrar() { const r = rolo.current; if (r) r.scrollLeft = (r.scrollWidth - r.clientWidth) / 2; }
  const alt = 'Montagem com IA: os 31 jogadores do elenco do FURIA Novorizontino e o técnico Enderson Moreira com roupas táticas';
  return (
    <figure className={s.elenco}>
      <button type="button" className={s.elencoBotao} onClick={() => setAberto(true)} aria-label="Ampliar a imagem do elenco completo">
        <img src={`${IMG}esquadrao-completo-tatico.webp`} alt={alt} width={1600} height={900} loading="lazy" />
        <span className={s.seloIaCarta}>IA · HUMOR</span>
        <span className={s.elencoAmpliar}>Toque para ampliar ⤢</span>
      </button>
      <figcaption className={s.nota}>Montagem com IA, em tom de humor: os 31 jogadores do elenco e Enderson Moreira, ao centro, em modo esquadrão. Os rostos foram ajustados a partir das fotos de divulgação do clube. Imagem: montagem O Novorizontino com IA · Fotos de referência: divulgação/FURIA Novorizontino</figcaption>
      {aberto && createPortal(
        <div className={s.zoom} role="dialog" aria-modal="true" aria-label="Elenco completo ampliado" onClick={() => setAberto(false)}>
          <button type="button" className={s.zoomFechar} onClick={() => setAberto(false)} aria-label="Fechar">✕</button>
          <div className={s.zoomRolo} ref={rolo} onClick={(e) => e.stopPropagation()}>
            <img src={`${IMG}esquadrao-completo-tatico.webp`} alt={alt} onLoad={centrar} />
          </div>
          <p className={s.zoomDica}>Arraste para os lados para ver todos · toque fora para fechar</p>
        </div>,
        document.body,
      )}
    </figure>
  );
}

export default function EsquadraoCs() {
  const [alvos, setAlvos] = useState<{ id: string; el: HTMLElement }[]>([]);
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.materia .esq-slot[data-esq]'));
    els.forEach((el) => el.classList.add(s.slot, 'not-prose'));
    // A lista da linha do tempo no texto é a versão sem JS; com o gráfico na tela, ela sai para não repetir.
    const tl = els.find((el) => el.dataset.esq === 'timeline');
    const prox = tl?.nextElementSibling as HTMLElement | null;
    if (prox && prox.tagName === 'OL' && prox.classList.contains('m-linha')) prox.hidden = true;
    // A foto do esquadrão no texto é a versão sem JS; com a abertura na tela, ela sai para não repetir.
    document.querySelectorAll<HTMLElement>('.materia .esq-fallback').forEach((el) => { el.hidden = true; });
    setAlvos(els.map((el) => ({ id: el.dataset.esq ?? '', el })).filter((a) => a.id in PECAS));
  }, []);
  return <>{alvos.map((a) => createPortal(PECAS[a.id](), a.el, a.id))}</>;
}
