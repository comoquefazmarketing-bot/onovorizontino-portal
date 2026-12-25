// Escritório com fundo renderizado: uma imagem realista como cenário e os agentes por cima, como fichas
// que andam pela foto. Mesma interface do 3D (montarEscritorio), então os crachás, os comandos de voz,
// o dia de jogo e os painéis funcionam igual. Nada aqui lê dados do servidor.
import type { AgenteEscritorio } from '@/data/escritorio';
import { uniformeDe } from '@/data/escritorio';

// camisa do clube na ficha: listrada preta e amarela ou branca com friso
const CAMISA = { listrado: 'repeating-linear-gradient(90deg,#F5C400 0 3px,#111 3px 5px)', branco: 'linear-gradient(#111 0 3px,#F5C400 3px 5px,#F4F4F5 5px)' } as const;
import { FUNDO, type Ponto } from '@/data/escritorio-fundo';
import type { Destino, Escritorio, StatusAgente, Telao } from './escritorio3d';
import { arvoreSvg, gorroSvg } from './natal-arte';
import { natalAtivo } from './natal';

type Opcoes = { aoTocar: (id: string) => void; posicao2d: (id: string, x: number, y: number, visivel: boolean) => void };
const COR: Record<StatusAgente, string> = { trabalhando: '#22c55e', aguardando: '#f59e0b', parado: '#6b7280', erro: '#ef4444' };

type Ficha = {
  id: string; el: HTMLDivElement; corpo: HTMLDivElement; ponto: HTMLSpanElement; nota: HTMLSpanElement;
  casa: Ponto; pos: Ponto; caminho: Ponto[]; destino: Destino; vaga: Ponto | null; manual: boolean; autoVolta: number;
  status: StatusAgente; pausado: boolean; fase: number; cor: string;
};

export function montarEscritorioFoto(el: HTMLDivElement, agentes: AgenteEscritorio[], op: Opcoes): Escritorio {
  const W0 = FUNDO.largura, H0 = FUNDO.altura;
  const vista = document.createElement('div');
  Object.assign(vista.style, { position: 'absolute', inset: '0', overflow: 'hidden', background: 'linear-gradient(#dfe8ef, #eef0ef)', touchAction: 'none', cursor: 'grab' });
  el.appendChild(vista);
  const mundo = document.createElement('div');
  Object.assign(mundo.style, { position: 'absolute', left: '0', top: '0', width: `${W0}px`, height: `${H0}px`, transformOrigin: '0 0', willChange: 'transform' });
  vista.appendChild(mundo);
  const img = document.createElement('img');
  img.src = FUNDO.src; img.alt = ''; img.draggable = false;
  Object.assign(img.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', userSelect: 'none', pointerEvents: 'none' });
  mundo.appendChild(img);
  const px = (p: Ponto) => ({ x: (p.x / 100) * W0, y: (p.y / 100) * H0 });

  // telão no painel atrás da recepção
  const tl = FUNDO.telao, tlW = (tl.largura / 100) * W0;
  const telao = document.createElement('button');
  telao.type = 'button'; telao.setAttribute('aria-label', 'Telão da entrada');
  Object.assign(telao.style, { position: 'absolute', left: `${px(tl).x - tlW / 2}px`, top: `${px(tl).y - tlW * 0.3}px`, width: `${tlW}px`, height: `${tlW * 0.56}px`,
    transform: `skewY(${tl.inclinacao}deg)`, background: '#050506', border: '3px solid #1f1f22', borderRadius: '2px', boxShadow: '0 6px 14px rgba(0,0,0,.35)',
    color: '#fff', font: '700 7px/1.15 Arial, sans-serif', padding: '0', overflow: 'hidden', textAlign: 'left', cursor: 'pointer' });
  telao.addEventListener('click', (e) => { e.stopPropagation(); op.aoTocar('telao'); });
  mundo.appendChild(telao);
  let dadosTelao: Telao | null = null; let placarJogo: { adversario: string; nov: number; adv: number } | null = null;
  const fmt = (n: number | null) => (n === null ? '—' : n.toLocaleString('pt-BR'));
  const desenharTelao = () => {
    const d = dadosTelao;
    const topo = placarJogo ? `AO VIVO · TIGRE ${placarJogo.nov} x ${placarJogo.adv} ${placarJogo.adversario.toUpperCase()}` : 'FOCO: META ATÉ A ESTREIA · 09/01';
    const v = d?.semanaVisitantes ?? null, p = d?.semanaPaginas ?? null;
    const barra = (atual: number | null, meta: number) => `<div style="height:4px;background:#1f2937;margin:1px 0 3px"><div style="height:4px;width:${atual === null ? 0 : Math.min(100, (atual / meta) * 100)}%;background:#f5c400"></div></div>`;
    telao.innerHTML = `<div style="background:#f5c400;color:#0b0b0c;font:900 6px Arial;padding:2px 3px;white-space:nowrap">${topo}</div>
      <div style="padding:2px 4px"><div style="color:#9ca3af">7 DIAS · FALTAM ${d ? d.diasParaEstreia : '—'} DIAS</div>
      <div>Visitantes ${fmt(v)} de ${(d?.metaVisitantes ?? 750).toLocaleString('pt-BR')}</div>${barra(v, d?.metaVisitantes ?? 750)}
      <div>Páginas ${fmt(p)} de ${(d?.metaPaginas ?? 4000).toLocaleString('pt-BR')}</div>${barra(p, d?.metaPaginas ?? 4000)}
      <div style="color:#f5c400">Matérias hoje: ${d?.previa ? '—' : d ? d.materias.length : '—'}</div></div>`;
  };
  desenharTelao();

  // sala do Felipe: toque abre o painel do chefe
  const sc = FUNDO.salaChefe;
  const salaChefe = document.createElement('div');
  Object.assign(salaChefe.style, { position: 'absolute', left: `${(sc.x / 100) * W0}px`, top: `${(sc.y / 100) * H0}px`, width: `${(sc.w / 100) * W0}px`, height: `${(sc.h / 100) * H0}px`, cursor: 'pointer' });
  salaChefe.addEventListener('click', (e) => { e.stopPropagation(); op.aoTocar('chefe'); });
  mundo.appendChild(salaChefe);
  // o Felipe na mesa dele, dentro da sala
  const felipe = document.createElement('div');
  const pf = px({ x: 48.5, y: 79 });
  Object.assign(felipe.style, { position: 'absolute', left: `${pf.x - 13}px`, top: `${pf.y - 13}px`, width: '26px', height: '26px', borderRadius: '50%', background: '#f5c400',
    border: '3px solid #0b0b0c', boxShadow: '0 3px 6px rgba(0,0,0,.45), 0 0 0 2px #fff', display: 'grid', placeItems: 'center', font: '900 12px Arial', color: '#0b0b0c', zIndex: '3', pointerEvents: 'none' });
  felipe.textContent = '♛';
  mundo.appendChild(felipe);

  // Natal (25/12): árvore gigante ao lado da recepção, de frente para o telão. Some sozinha depois de 06/01.
  const natal = natalAtivo();
  if (natal) {
    const arv = document.createElement('div'); const base = px(FUNDO.arvore);
    const aw = (FUNDO.arvore.largura / 100) * W0, ah = aw * 1.5;
    Object.assign(arv.style, { position: 'absolute', left: `${base.x - aw / 2}px`, top: `${base.y - ah * (278 / 300)}px`, width: `${aw}px`, height: `${ah}px`,
      zIndex: String(2 + Math.round(FUNDO.arvore.y)), pointerEvents: 'none', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.25))' });
    arv.innerHTML = arvoreSvg();
    mundo.appendChild(arv);
  }

  // mesas das vagas abertas
  for (const v of FUNDO.vagas) {
    const m = document.createElement('div'); const p = px(v);
    Object.assign(m.style, { position: 'absolute', left: `${p.x}px`, top: `${p.y}px`, transform: 'translate(-50%,-50%)', padding: '1px 4px', borderRadius: '6px',
      border: '1.5px dashed #0b0b0c', background: 'rgba(245,196,0,.9)', font: '900 7px Arial', color: '#0b0b0c', whiteSpace: 'nowrap', pointerEvents: 'none' });
    m.textContent = 'VAGA ABERTA'; mundo.appendChild(m);
  }

  // fichas dos agentes: cabeça e ombros na cor da camisa, com sombra, o ponto de status e o bilhete de direção
  const fichas: Ficha[] = [];
  agentes.forEach((a, i) => {
    const casa = FUNDO.lugares[a.id] ?? { x: 50, y: 50 };
    const f = document.createElement('div');
    Object.assign(f.style, { position: 'absolute', left: '0', top: '0', width: '0', height: '0', cursor: 'pointer', zIndex: '2' });
    const corpo = document.createElement('div');
    const camisa = CAMISA[uniformeDe(a.id)];
    Object.assign(corpo.style, { position: 'absolute', left: '-11px', top: '-11px', width: '22px', height: '22px', borderRadius: '50%', background: camisa, textShadow: '0 0 2px #fff, 0 0 2px #fff',
      border: '2.5px solid #0b0b0c', boxShadow: '0 3px 6px rgba(0,0,0,.45), 0 0 0 2px #fff', display: 'grid', placeItems: 'center',
      font: '900 10px Arial', color: '#0b0b0c', transition: 'border-color .3s, background .3s' });
    corpo.textContent = a.nome.slice(0, 1);
    const ponto = document.createElement('span');
    Object.assign(ponto.style, { position: 'absolute', right: '-4px', bottom: '-3px', width: '8px', height: '8px', borderRadius: '50%', border: '1.5px solid #fff', background: COR[a.status] });
    corpo.appendChild(ponto);
    const nota = document.createElement('span');
    Object.assign(nota.style, { position: 'absolute', left: '-6px', top: '-6px', width: '9px', height: '9px', background: '#fde047', border: '1px solid #a16207', transform: 'rotate(-12deg)', display: 'none' });
    corpo.appendChild(nota);
    if (natal) {
      const gorro = document.createElement('span');
      Object.assign(gorro.style, { position: 'absolute', left: '4px', top: '-15px', width: '23px', height: '21px', transform: 'rotate(16deg)', pointerEvents: 'none' });
      gorro.innerHTML = gorroSvg(); corpo.appendChild(gorro);
    }
    f.appendChild(corpo); mundo.appendChild(f);
    f.addEventListener('click', (e) => { e.stopPropagation(); op.aoTocar(a.id); });
    fichas.push({ id: a.id, el: f, corpo, ponto, nota, casa, pos: { ...casa }, caminho: [], destino: 'mesa', vaga: null, manual: false, autoVolta: 0,
      status: a.status, pausado: false, fase: i * 0.77, cor: camisa });
  });

  const celular = () => vista.clientWidth < 700;
  // ── câmera: cabe tudo na tela; arrastar move, roda do mouse e pinça aproximam ──
  let escala = 1, tx = 0, ty = 0; let alvo: { escala: number; tx: number; ty: number } | null = null;
  const caber = () => Math.min(vista.clientWidth / (W0 * 0.72), vista.clientHeight / (H0 * 0.78));
  const poseDe = (x: number, y: number, zoom: number) => { const s = caber() * zoom * (celular() && zoom < 1.2 ? 1.9 : 1); return { escala: s, tx: vista.clientWidth / 2 - (x / 100) * W0 * s, ty: vista.clientHeight / 2 - (y / 100) * H0 * s }; };
  const irPara = (x: number, y: number, zoom: number) => { alvo = poseDe(x, y, zoom); };
  { const g = FUNDO.vistas.geral; const p = poseDe(g.x, g.y, g.zoom * 0.8); escala = p.escala; tx = p.tx; ty = p.ty; irPara(g.x, g.y, g.zoom); }
  const ponteiros = new Map<number, { x: number; y: number }>(); let distPinca = 0;
  const onDown = (e: PointerEvent) => { ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY }); vista.setPointerCapture(e.pointerId); alvo = null; vista.style.cursor = 'grabbing'; };
  const onMove = (e: PointerEvent) => {
    const ant = ponteiros.get(e.pointerId); if (!ant) return;
    if (ponteiros.size === 1) { tx += e.clientX - ant.x; ty += e.clientY - ant.y; }
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ponteiros.size === 2) {
      const [a, b] = [...ponteiros.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (distPinca) zoomEm((a.x + b.x) / 2, (a.y + b.y) / 2, d / distPinca);
      distPinca = d;
    }
  };
  const onUp = (e: PointerEvent) => { ponteiros.delete(e.pointerId); if (ponteiros.size < 2) distPinca = 0; vista.style.cursor = 'grab'; };
  const zoomEm = (cx: number, cy: number, k: number) => {
    const r = vista.getBoundingClientRect(); const x = cx - r.left, y = cy - r.top;
    const nova = Math.max(caber() * 0.6, Math.min(caber() * 5, escala * k)); const f = nova / escala;
    tx = x - (x - tx) * f; ty = y - (y - ty) * f; escala = nova;
  };
  const onWheel = (e: WheelEvent) => { e.preventDefault(); alvo = null; zoomEm(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015)); };
  vista.addEventListener('pointerdown', onDown); vista.addEventListener('pointermove', onMove);
  vista.addEventListener('pointerup', onUp); vista.addEventListener('pointercancel', onUp);
  vista.addEventListener('wheel', onWheel, { passive: false });

  // ── movimento ──
  // Natal: ninguém fica parado dentro da árvore; quem iria para trás dela no dia de jogo fica em volta
  const destinos = { ...FUNDO.destinos };
  if (natal) {
    const a = FUNDO.arvore, meia = a.largura * 0.5, alto = (a.largura * 1.5 * (W0 / H0)) * (242 / 300);
    const dentro = (p: Ponto) => { const subida = a.y - p.y; if (subida < -1.2 || subida > alto) return false; return Math.abs(p.x - a.x) < meia * (1 - Math.max(0, subida) / alto) + 1.2; };
    destinos.telao = [...FUNDO.destinos.telao.filter((p) => !dentro(p)), ...FUNDO.arvoreVizinhos];
  }
  const ocupadas = new Set<Ponto>();
  const mover = (ids: string[], destino: Destino) => {
    for (const id of ids) {
      const f = fichas.find((x) => x.id === id); if (!f) continue;
      if (f.destino === destino && destino !== 'mesa') continue;
      if (f.vaga) { ocupadas.delete(f.vaga); f.vaga = null; }
      let para: Ponto;
      if (destino === 'mesa') para = f.casa;
      else { const lista = destinos[destino]; const livre = lista.find((v) => !ocupadas.has(v)) ?? lista[Math.floor(Math.random() * lista.length)]; ocupadas.add(livre); f.vaga = livre; para = livre; }
      f.caminho = [para]; f.destino = destino;
    }
  };

  let rodando = true, ultimo = performance.now(), t = 0, proxAuto = 7, festaAte = 0, modoJogo = false;
  const quadro = () => {
    if (!rodando) return;
    requestAnimationFrame(quadro);
    if (document.hidden) { ultimo = performance.now(); return; }
    const agora = performance.now(); const dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora; t += dt;
    if (alvo) {
      const k = Math.min(1, dt * 4);
      escala += (alvo.escala - escala) * k; tx += (alvo.tx - tx) * k; ty += (alvo.ty - ty) * k;
      if (Math.abs(alvo.escala - escala) < 0.0005 && Math.abs(alvo.tx - tx) < 0.3) alvo = null;
    }
    mundo.style.transform = `translate(${tx}px, ${ty}px) scale(${escala})`;
    // vida própria: pausa para café ou descompressão de vez em quando (os seus comandos mandam mais)
    if (!modoJogo && t > proxAuto) {
      proxAuto = t + 35 + Math.random() * 25; // menos circulação à toa
      const fora = fichas.filter((f) => !f.manual && f.destino !== 'mesa').length;
      const livres = fichas.filter((f) => !f.manual && !f.pausado && f.destino === 'mesa' && !f.caminho.length && f.status !== 'parado' && f.status !== 'erro');
      if (fora < 3 && livres.length) {
        const f = livres[Math.floor(Math.random() * livres.length)];
        const setor = agentes.find((a) => a.id === f.id)?.setor;
        const colega = livres.find((g) => g !== f && agentes.find((a) => a.id === g.id)?.setor === setor);
        if (colega && Math.random() < 0.7) { mover([f.id, colega.id], 'reuniao'); const v = t + 40 + Math.random() * 20; f.autoVolta = v; colega.autoVolta = v; }
        else { mover([f.id], 'cafe'); f.autoVolta = t + 14 + Math.random() * 10; }
      }
    }
    for (const f of fichas) if (!f.manual && f.autoVolta && t > f.autoVolta && !f.caminho.length && f.destino !== 'mesa') { f.autoVolta = 0; mover([f.id], 'mesa'); }
    const r = vista.getBoundingClientRect();
    const k = 1.15 / escala; // as fichas ficam sempre do mesmo tamanho na tela, com qualquer zoom
    felipe.style.transform = `scale(${k})`;
    for (const f of fichas) {
      let pulo = 0;
      const para = f.caminho[0];
      if (para) {
        const dx = para.x - f.pos.x, dy = (para.y - f.pos.y) * (H0 / W0), d = Math.hypot(dx, dy), passo = (modoJogo ? 16 : 12) * dt;
        if (d <= passo) { f.pos = { ...para }; f.caminho.shift(); }
        else { f.pos.x += (dx / d) * passo; f.pos.y += ((dy / d) * passo) / (H0 / W0); pulo = Math.abs(Math.sin(t * 12 + f.fase)) * 3; }
      } else if (t < festaAte && f.destino === 'telao') pulo = Math.abs(Math.sin(t * 9 + f.fase)) * 9;
      const p = px(f.pos);
      f.el.style.transform = `translate(${p.x}px, ${p.y - pulo * k}px)`;
      f.corpo.style.transform = `scale(${k})`;
      f.el.style.zIndex = String(2 + Math.round(f.pos.y));
      const sx = tx + p.x * escala, sy = ty + p.y * escala - pulo * 1.15;
      const vis = sx > -20 && sx < r.width + 20 && sy > -20 && sy < r.height + 20;
      op.posicao2d(f.id, sx, sy - (natal ? 22 : 16), vis);
    }
    const rc = px(FUNDO.salaChefe.rotulo);
    op.posicao2d('chefe', tx + rc.x * escala, ty + rc.y * escala, !celular() || escala > caber() * 1.4);
  };
  requestAnimationFrame(quadro);
  const ro = new ResizeObserver(() => { const g = FUNDO.vistas.geral; if (!alvo) irPara(g.x, g.y, g.zoom); }); ro.observe(vista);

  const pintar = (f: Ficha) => {
    f.ponto.style.background = f.pausado ? '#60a5fa' : COR[f.status];
    f.corpo.style.opacity = f.status === 'parado' && !f.pausado ? '0.7' : '1';
    f.corpo.style.borderColor = f.pausado ? '#60a5fa' : '#0b0b0c';
  };

  return {
    destruir: () => {
      rodando = false; ro.disconnect();
      vista.removeEventListener('pointerdown', onDown); vista.removeEventListener('pointermove', onMove);
      vista.removeEventListener('pointerup', onUp); vista.removeEventListener('pointercancel', onUp); vista.removeEventListener('wheel', onWheel);
      vista.remove();
    },
    definirStatus: (id, s) => { const f = fichas.find((x) => x.id === id); if (f) { f.status = s; pintar(f); } },
    definirDirecoes: (cont) => { for (const f of fichas) f.nota.style.display = (cont[f.id] ?? 0) > 0 ? 'block' : 'none'; },
    focar: (id) => {
      if (!id) return;
      const v = FUNDO.vistas[id]; if (v) { irPara(v.x, v.y, v.zoom); return; }
      const f = fichas.find((x) => x.id === id); if (!f) return;
      irPara(f.pos.x, f.pos.y + (celular() ? 17 : 0), 2.8);
    },
    vista: (v) => { const p = FUNDO.vistas[v] ?? FUNDO.vistas.geral; irPara(p.x, p.y, p.zoom); },
    placar: () => {},
    telao: (d) => { dadosTelao = d; desenharTelao(); },
    mover: (ids, destino) => {
      for (const id of ids) { const f = fichas.find((x) => x.id === id); if (f) { f.manual = destino !== 'mesa'; f.autoVolta = 0; } }
      mover(ids, destino);
      const v = destino === 'telao' ? 'entrada' : destino === 'chefe' ? 'frentechefe' : destino === 'mesa' ? 'geral' : destino === 'cafe' ? 'copa' : destino;
      const p = FUNDO.vistas[v] ?? FUNDO.vistas.geral; irPara(p.x, p.y, p.zoom);
    },
    diaDeJogo: (ligado, placar) => {
      placarJogo = ligado ? placar ?? { adversario: 'adversário', nov: 0, adv: 0 } : null; desenharTelao();
      if (ligado === modoJogo) return;
      modoJogo = ligado;
      for (const f of fichas) { f.manual = ligado; f.autoVolta = 0; f.pausado = false; f.corpo.style.background = ligado ? '#F5C400' : f.cor; pintar(f); }
      mover(fichas.map((f) => f.id), ligado ? 'telao' : 'mesa');
      const p = FUNDO.vistas[ligado ? 'entrada' : 'geral']; irPara(p.x, p.y, p.zoom);
    },
    gol: () => { festaAte = t + 4.5; },
    pausar: (ids, sim) => { for (const id of ids) { const f = fichas.find((x) => x.id === id); if (f) { f.pausado = sim; pintar(f); } } },
  };
}
