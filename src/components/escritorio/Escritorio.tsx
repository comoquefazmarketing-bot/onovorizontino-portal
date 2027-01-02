'use client';
// Escritório 3D dos agentes de IA (interno), no estilo Faria Lima: baias, salas de vidro, organograma e telão.
// Acesso pela sessão Google do Tigre FC com e-mail em TIGRE_FC_ADMINS. O status e os números do telão são lidos
// uma vez ao abrir e quando o chefe toca em "Atualizar" (sem polling). Os comandos de voz só movem a equipe na cena.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AGENTES, CHEFE, METAS, RETRATO_CLAUDE, SETORES, VAGAS, type AgenteEscritorio, GAME_STUDIO, MARKETING, CFO, CLARA } from '@/data/escritorio';
import { HABILIDADES, MEMORIA } from '@/data/escritorio-memoria';
import type { Escritorio as Cena, StatusAgente, Telao } from '@/lib/escritorio3d';
import { interpretar, interpretarPedido } from './comandos';
import { proximaConversa } from './conversas';
import SetorMarketing from './SetorMarketing';
import { MARCAS } from './marcas';
import SalaReuniao from './SalaReuniao';
import ChatMarketing from './ChatMarketing';
import Protecao from './Protecao';
import CadernoCaixa from './CadernoCaixa';
import CerebroAgente, { IniciativasEquipe } from './CerebroAgente';
import { FICHAS, quemE } from '@/data/agentes-fichas';
import { linkPermitido, type Relatorio } from '@/lib/escritorio-relatorios';

type Direcao = { id: string; agente: string; texto: string; em: string; feita: boolean; estado?: 'recebida' | 'fazendo' | 'feita' | 'precisa_voce'; resposta?: string; por?: string; atualizadaEm?: string; setor?: string; acionadaEm?: string; execucao?: string; entrega?: string };
type StatusVivo = { status: StatusAgente; texto: string; numero?: string; link?: string; em?: string };
type Pauta = { titulo: string; fonte: string; categoria: string; furo: boolean; termometro: number | null };
type Leitura = { versao?: string; lidoEm: string; status: Record<string, StatusVivo>; direcoes: Direcao[]; redis: boolean; telao: Omit<Telao, 'previa'> | null; pautas?: Pauta[]; relatorios?: Relatorio[] };

const ROTULO: Record<StatusAgente, string> = { trabalhando: 'Trabalhando', escala: 'Na escala', aguardando: 'Espera você', parado: 'Parado', erro: 'Com erro' };
const PONTO: Record<StatusAgente, string> = { trabalhando: 'bg-green-500', escala: 'bg-[#6b8fbf]', aguardando: 'bg-amber-500', parado: 'bg-zinc-400', erro: 'bg-red-500 animate-pulse' };
const fmt = (iso: string) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
const setorNome = (id: string) => SETORES.find((s) => s.id === id)?.nome ?? id;
const supervisorDe = (setor: string) => AGENTES.find((a) => a.setor === setor && a.supervisor);
const FOCO = 'Foco do escritório: bater a meta até a estreia do Paulistão (09/01): 750 visitantes e 4.000 páginas vistas na semana.';
const diasEstreia = () => Math.max(0, Math.ceil((Date.parse('2027-01-09T00:00:00-03:00') - Date.now()) / 86_400_000));

type Reconhecedor = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

export default function Escritorio({ previa = false }: { previa?: boolean }) {
  const [acesso, setAcesso] = useState<'carregando' | 'ok' | 'negado' | 'deslogado' | 'erro'>('carregando');
  const [quem, setQuem] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);
  const [leitura, setLeitura] = useState<Leitura | null>(null);
  const [lendo, setLendo] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [cenaPronta, setCenaPronta] = useState(false);
  const [semWebgl, setSemWebgl] = useState<string | false>(false);
  const [modo, setModo] = useState<'foto' | '3d'>('3d');
  const [ouvindo, setOuvindo] = useState(false);
  const [falado, setFalado] = useState('');
  const [entendi, setEntendi] = useState<{ ok: boolean; t: string } | null>(null);
  const [baloes, setBaloes] = useState<Record<string, string>>({});
  const [paraClaude, setParaClaude] = useState<string | null>(null);
  const [conversas, setConversas] = useState(true);
  const [mesaVista, setMesaVista] = useState<string>('');
  const naSala = useRef<Set<string>>(new Set());
  const [pausados, setPausados] = useState<Set<string>>(new Set());
  const [jogo, setJogo] = useState(false);
  const [atasNovas, setAtasNovas] = useState(0);
  const [mkt, setMkt] = useState('setor');
  const [gs, setGs] = useState('studio');
  const [fin, setFin] = useState('cfo');
  const palco = useRef<HTMLDivElement>(null);
  const cena = useRef<Cena | null>(null);
  const etiquetas = useRef<Record<string, HTMLButtonElement | null>>({});
  const reconhecedor = useRef<Reconhecedor | null>(null);
  const ultimoPlacar = useRef<number | null>(null);

  const avisar = (ok: boolean, t: string) => { setMsg({ ok, t }); setTimeout(() => setMsg(null), 6000); };

  const ler = useCallback(async () => {
    setLendo(true);
    try {
      const r = await fetch('/api/tigre-fc/escritorio', { cache: 'no-store' });
      if (r.status === 403) { setAcesso('negado'); return; }
      const d = await r.json();
      if (d.ok) setLeitura(d);
      fetch('/api/admin/board-meeting', { cache: 'no-store' }).then((x) => x.json()).then((x) => { if (x?.ok) setAtasNovas(Number(x.naoLidas) || 0); }).catch(() => undefined);
    } catch { avisar(false, 'Não consegui ler o status agora.'); } finally { setLendo(false); }
  }, []);

  useEffect(() => {
    setAcesso('carregando');
    fetch('/api/tigre-fc/eu', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      if (d.admin) { setAcesso('ok'); ler(); return; }
      if (previa) { setAcesso('ok'); return; }
      setQuem(d.usuario?.nome ?? d.nome ?? null);
      // Erro do servidor ao conferir a conta não é falta de permissão: mostra "tentar de novo"
      if (d.erro) { setAcesso('erro'); return; }
      setAcesso(d.logado ? 'negado' : 'deslogado');
    }).catch(() => setAcesso(previa ? 'ok' : 'erro'));
  }, [ler, previa, tentativa]);
  const demo = previa && !leitura;
  // mesa do Felipe: relatórios das tarefas agendadas; "novo" é o que chegou depois da última vez que ele abriu a sala
  const relatoriosMesa: Relatorio[] = demo ? EXEMPLOS_MESA : leitura?.relatorios ?? [];
  const novosNaMesa = relatoriosMesa.filter((r) => !mesaVista || r.em > mesaVista).length;
  useEffect(() => { try { setMesaVista(localStorage.getItem('escritorio:mesaVista') ?? ''); } catch { /* sem armazenamento */ } }, []);
  useEffect(() => {
    if (sel !== 'chefe') return;
    const agora = new Date().toISOString();
    return () => { try { localStorage.setItem('escritorio:mesaVista', agora); } catch { /* sem armazenamento */ } setMesaVista(agora); };
  }, [sel]);

  const status = useMemo(() => {
    const out: Record<string, StatusVivo> = {};
    for (const a of AGENTES) {
      const esperando = a.ala === 'site' && !leitura && !previa;
      out[a.id] = leitura?.status[a.id] ?? { status: esperando ? 'escala' : a.status, texto: esperando ? 'Lendo ao vivo…' : previa && a.ala === 'site' && !leitura ? 'Na prévia, o status ao vivo não é lido' : a.statusTexto };
    }
    return out;
  }, [leitura, previa]);
  const abertas = useMemo(() => (leitura?.direcoes ?? []).filter((d) => !d.feita), [leitura]);
  const porAgente = useMemo(() => { const c: Record<string, number> = {}; for (const d of abertas) c[d.agente] = (c[d.agente] ?? 0) + 1; return c; }, [abertas]);
  // Em campo (25/12): quem trabalha agora e quem está na escala, esperando a vez. Amarelo é só o que espera o Felipe.
  const trabalhando = AGENTES.filter((a) => status[a.id].status === 'trabalhando' || status[a.id].status === 'escala').length;
  const esperamVoce = AGENTES.filter((a) => status[a.id].status === 'aguardando').length;
  const tl = leitura?.telao;

  // Conversas: uma troca de falas a cada ~9 s (sem chamar o servidor; usa o que a página já leu)
  const ctxConversa = useRef({ status, leitura });
  ctxConversa.current = { status, leitura };
  useEffect(() => {
    if (!conversas || acesso !== 'ok') { setBaloes({}); return; }
    const timers: ReturnType<typeof setTimeout>[] = [];
    const rodar = () => {
      const { status: st, leitura: le } = ctxConversa.current;
      const falas = proximaConversa({ status: st, direcoes: le?.direcoes ?? [], telao: le?.telao ?? null, pautas: le?.pautas ?? [], naSala: [...naSala.current] });
      falas.forEach((f, i) => {
        timers.push(setTimeout(() => setBaloes((b) => ({ ...b, [f.id]: f.texto })), i * 2600));
        timers.push(setTimeout(() => setBaloes((b) => { const n = { ...b }; if (n[f.id] === f.texto) delete n[f.id]; return n; }), i * 2600 + 6500));
      });
    };
    rodar();
    const iv = setInterval(rodar, 9000);
    return () => { clearInterval(iv); timers.forEach(clearTimeout); };
  }, [conversas, acesso]);

  // Resumo do dia (montado na hora em que a página abre ou em Atualizar)
  const resumo = useMemo(() => {
    const travados = AGENTES.filter((a) => status[a.id].status === 'erro' || status[a.id].status === 'parado');
    const fv = tl?.semanaVisitantes == null ? null : Math.max(0, 750 - tl.semanaVisitantes);
    const fp = tl?.semanaPaginas == null ? null : Math.max(0, 4000 - tl.semanaPaginas);
    return { saiu: tl?.materias.length ?? null, travados, fv, fp, dias: tl?.diasParaEstreia ?? diasEstreia() };
  }, [status, tl]);
  // Pautas abertas do Radar, divididas pela Duda entre a equipe da Redação (só na tela)
  const divisao = useMemo(() => {
    const time = AGENTES.filter((a) => a.setor === 'redacao' && !a.supervisor && a.id !== 'sentinela');
    return (leitura?.pautas ?? []).map((p, i) => ({ ...p, quem: time[i % time.length] }));
  }, [leitura]);

  // Cena 3D
  useEffect(() => {
    if (acesso !== 'ok' || !palco.current) return;
    let vivo = true;
    setCenaPronta(false); setSemWebgl(false);
    const opcoes = {
      aoTocar: (id: string) => abrir(id),
      posicao2d: (id: string, x: number, y: number, vis: boolean) => {
        const e = etiquetas.current[id]; if (!e) return;
        e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`; e.style.opacity = vis ? '1' : '0'; e.style.pointerEvents = vis ? 'auto' : 'none';
      },
    };
    if (modo === 'foto') {
      // fundo renderizado: imagem realista com os agentes por cima (não precisa de WebGL)
      import('@/lib/escritorioFoto').then(({ montarEscritorioFoto }) => {
        if (!vivo || !palco.current) return;
        const c = montarEscritorioFoto(palco.current, AGENTES, opcoes);
        cena.current = c; setCenaPronta(true);
      });
      return () => { vivo = false; cena.current?.destruir(); cena.current = null; };
    }
    const teste = document.createElement('canvas');
    if (!(teste.getContext('webgl2') || teste.getContext('webgl'))) { setSemWebgl('sem WebGL'); return; }
    import('@/lib/escritorio3d').then(async ({ montarEscritorio }) => {
      if (!vivo || !palco.current) return;
      const c = await montarEscritorio(palco.current, AGENTES, SETORES, {
        aoTocar: (id) => abrir(id),
        posicao2d: (id, x, y, vis) => {
          const e = etiquetas.current[id]; if (!e) return;
          e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`; e.style.opacity = vis ? '1' : '0'; e.style.pointerEvents = vis ? 'auto' : 'none';
        },
        vagas: VAGAS,
        metricas: () => Promise.all(Object.values(MARCAS).map((x) => fetch(x.url(7), { cache: 'no-store' }).then((r) => r.json()).then((d) => (d.ok ? x.ler(d) : null)).catch(() => null))),
      });
      if (!vivo) { c.destruir(); return; }
      cena.current = c; setCenaPronta(true);
    }).catch((e) => setSemWebgl(String((e as Error)?.message ?? e).slice(0, 120)));
    return () => { vivo = false; cena.current?.destruir(); cena.current = null; };
  }, [acesso, modo]);

  useEffect(() => {
    const c = cena.current; if (!c || !cenaPronta) return;
    for (const a of AGENTES) c.definirStatus(a.id, status[a.id].status);
    c.pausar([...pausados], true);
    c.definirDirecoes(porAgente); c.placar(trabalhando, AGENTES.length, abertas.length);
    c.telao(tl ? { ...tl } : { hojeVisitantes: null, hojePaginas: null, semanaVisitantes: null, semanaPaginas: null, metaVisitantes: 750, metaPaginas: 4000,
      diasParaEstreia: diasEstreia(), materias: [], previa: demo });
    // dia de jogo automático quando o portal registra uma partida em andamento; gol novo = comemoração
    if (tl?.jogo) {
      if (!jogo) setJogo(true);
      c.diaDeJogo(true, tl.jogo);
      if (ultimoPlacar.current !== null && tl.jogo.nov > ultimoPlacar.current) c.gol();
      ultimoPlacar.current = tl.jogo.nov;
    }
  }, [status, porAgente, trabalhando, abertas.length, cenaPronta, tl, demo]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (cenaPronta) cena.current?.ataNova?.(atasNovas > 0); }, [atasNovas, cenaPronta]);

  /** Crachá ou boneco de um mezanino (mkt-… ou gs-…) abre o painel do setor já na conversa com aquela pessoa. */
  function abrir(id: string) {
    const setor = id === 'marketing' || id.startsWith('mkt-');
    if (setor) setMkt(id === 'marketing' ? 'setor' : id);
    const jogos = id === 'studio' || id.startsWith('gs-');
    if (jogos) setGs(id);
    const financas = id === CFO.id || id === CLARA.id;
    if (financas) setFin(id);
    const alvo = setor ? 'marketing' : jogos ? 'studio' : id;
    setSel(financas ? 'cfo' : alvo); setTexto(''); cena.current?.focar(alvo);
  }
  const vista = (v: string) => { setSel(null); cena.current?.vista(v); };

  // ── Comandos (voz ou texto) ──
  function executar(frase: string) {
    const c = interpretar(frase);
    if (!c) { pedir(frase); return; }
    const cn = cena.current;
    const tirarPausa = () => setPausados((p) => { const n = new Set(p); c.ids.forEach((i) => n.delete(i)); return n; });
    // quem vem para a sua sala só entra na conversa depois de chegar e sentar (~15 s de caminhada)
    if (c.acao === 'chefe') setTimeout(() => c.ids.forEach((i) => naSala.current.add(i)), 15000);
    else if (c.acao !== 'pausa') c.ids.forEach((i) => naSala.current.delete(i));
    if (c.acao === 'pausa') { setPausados((p) => new Set([...p, ...c.ids])); cn?.pausar(c.ids, true); }
    else if (c.acao === 'retomar') { tirarPausa(); cn?.pausar(c.ids, false); cn?.mover(c.ids, 'mesa'); }
    else { if (c.acao === 'mesa') { tirarPausa(); cn?.pausar(c.ids, false); } cn?.mover(c.ids, c.acao); }
    setEntendi({ ok: true, t: `${c.quem} → ${c.onde}` });
  }
  // Frase com quem, mas sem para onde: anota no quadro e, se for algo que o robô faz de verdade, ele faz agora.
  async function pedir(frase: string) {
    const p = interpretarPedido(frase);
    if (!p) { setEntendi({ ok: false, t: `Não entendi "${frase}". Comece por quem: um nome (Rita, Caio…) ou uma equipe (Redação, Tigre FC…).` }); return; }
    if (p.foco) cena.current?.mover(p.ids, 'telao');
    const partes: string[] = [];
    if (p.foco) partes.push('foram para o telão, onde está a meta');
    if (!p.acaoReal) {
      const nota = await post({ acao: 'direcao', agente: p.agente, texto: p.texto });
      if (nota.ok) { partes.push(nota.texto ?? 'anotei no quadro'); ler(); }
      else partes.push(demo ? 'na prévia a anotação não é salva' : (nota.motivo ?? 'não consegui anotar'));
    } else {
      const r = await post({ acao: p.acaoReal });
      partes.push(r.ok ? (r.texto ?? 'feito') : (r.motivo ?? 'a ação falhou'));
    }
    const doClaude = AGENTES.filter((a) => p.ids.includes(a.id) && a.ala === 'claude');
    setParaClaude(!p.acaoReal && doClaude.length ? `Direção do chefe para ${p.quem}: ${frase}` : null);
    setEntendi({ ok: true, t: `${p.quem}: ${partes.join('; ')}.` });
  }
  // "Alexa" da casa: comando dado por voz é respondido por voz
  const porVoz = useRef(false);
  useEffect(() => {
    if (!porVoz.current || !entendi || !('speechSynthesis' in window)) return;
    porVoz.current = false;
    const fala = new SpeechSynthesisUtterance(entendi.t.replace('→', ', indo para '));
    fala.lang = 'pt-BR'; window.speechSynthesis.cancel(); window.speechSynthesis.speak(fala);
  }, [entendi]);
  function falar() {
    const W = window as unknown as { SpeechRecognition?: new () => Reconhecedor; webkitSpeechRecognition?: new () => Reconhecedor };
    const R = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!R) { setEntendi({ ok: false, t: 'Este navegador não ouve voz. Digite o comando.' }); return; }
    if (ouvindo) { reconhecedor.current?.stop(); return; }
    const r = new R(); r.lang = 'pt-BR'; r.interimResults = true; r.continuous = false;
    let final = '';
    r.onresult = (e) => { final = Array.from(e.results).map((x) => x[0].transcript).join(' '); setFalado(final); };
    r.onend = () => { setOuvindo(false); const frase = final.replace(/^\s*((ei|ok)\s+)?tigr[aã]o[,!.]?\s*/i, '').trim(); if (frase) { porVoz.current = true; executar(frase); } };
    r.onerror = () => { setOuvindo(false); setEntendi({ ok: false, t: 'Não consegui ouvir. Confira a permissão do microfone.' }); };
    reconhecedor.current = r; setFalado(''); setOuvindo(true); r.start();
  }
  function alternarJogo() {
    const novo = !jogo; setJogo(novo);
    cena.current?.diaDeJogo(novo, tl?.jogo ?? null);
    setEntendi({ ok: true, t: novo ? 'Dia de jogo: todo mundo de camisa no telão.' : 'Fim de jogo: a equipe volta para as mesas.' });
  }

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
    if (r.ok) { setTexto(''); avisar(true, r.texto ?? 'Direção no quadro.'); ler(); } else avisar(false, r.motivo ?? 'Falhou.');
  }
  async function marcar(id: string, acao: 'concluir' | 'apagar') { const r = await post({ acao, id }); if (r.ok) ler(); else avisar(false, r.motivo ?? 'Falhou.'); }
  async function acaoReal(id: string) { const r = await post({ acao: id }); avisar(r.ok, r.ok ? r.texto ?? 'Feito.' : r.motivo ?? 'Falhou.'); if (r.ok) ler(); }
  async function levarProClaude(a: AgenteEscritorio | null, t: string) {
    const quem = a ? `${a.nome} (${a.cargo})` : 'a equipe toda';
    try { await navigator.clipboard.writeText(`Direção do chefe para ${quem}: ${t}`); avisar(true, 'Texto copiado. Cole no Claude Duet.'); } catch { avisar(false, 'Não consegui copiar; copie o texto à mão.'); }
    window.open('https://claude.ai/messages', '_blank', 'noopener');
  }

  if (acesso === 'carregando') return <Tela><p className="text-zinc-500">Abrindo o escritório…</p></Tela>;
  const dicaSafari = <p className="mx-auto mt-4 max-w-xs text-xs text-zinc-500">No iPhone, abra este endereço no Safari. Dentro de outros apps o Google costuma bloquear o login.</p>;
  if (acesso === 'deslogado') return <Tela><p>Entre com o Google do admin do Tigre FC.</p><a className="mt-4 inline-block rounded-xl bg-yellow-400 px-5 py-3 font-black text-black" href="/api/auth/google?volta=/admin/escritorio">Entrar com o Google</a>{dicaSafari}</Tela>;
  if (acesso === 'erro') return <Tela><p>Não consegui confirmar o seu acesso agora.</p><button className="mt-4 inline-block rounded-xl bg-yellow-400 px-5 py-3 font-black text-black" onClick={() => setTentativa((t) => t + 1)}>Tentar de novo</button></Tela>;
  if (acesso === 'negado') return <Tela>
    <p>Acesso restrito ao chefe da redação.</p>
    <p className="mt-2 text-sm text-zinc-500">{quem ? `Você entrou como ${quem}, que não está na lista do admin.` : 'Esta conta não está na lista do admin.'}</p>
    <form method="post" action="/api/auth/sair"><button className="mt-4 rounded-xl bg-black px-5 py-3 font-black text-white">Sair e entrar com outra conta</button></form>
    {dicaSafari}
  </Tela>;

  const agente = AGENTES.find((a) => a.id === sel) ?? null;
  const direcoesDele = (leitura?.direcoes ?? []).filter((d) => d.agente === sel);
  const n = (x: number | null | undefined) => (x == null ? '—' : x.toLocaleString('pt-BR'));

  const BlocoResumo = () => (
    <Bloco t="Resumo do dia">
      {demo ? 'Na prévia não há números. No site, com o seu login, o resumo aparece aqui assim que você abre o escritório.' : (
        <ul className="space-y-1">
          <li><b>Saiu hoje:</b> {resumo.saiu == null ? '—' : `${resumo.saiu} matéria(s)`}</li>
          <li><b>Travado:</b> {resumo.travados.length ? resumo.travados.map((a) => `${a.nome} (${status[a.id].texto})`).join('; ') : 'nada travado'}{abertas.length ? ` · ${abertas.length} direção(ões) abertas` : ''}</li>
          <li><b>Meta da estreia:</b> faltam {n(resumo.fv)} visitantes e {n(resumo.fp)} páginas no ritmo dos últimos 7 dias, a {resumo.dias} dias do jogo.</li>
        </ul>
      )}
    </Bloco>
  );

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#f2f4f6] text-zinc-900">
      <div ref={palco} className="absolute inset-0" aria-label="Escritório 3D dos agentes de IA" />

      {/* Crachás com o nome, sobre a cabeça de cada um */}
      <div className="pointer-events-none absolute inset-0">
        {AGENTES.map((a) => (
          <button key={a.id} ref={(e) => { etiquetas.current[a.id] = e; }} type="button" onClick={() => abrir(a.id)} style={{ opacity: 0 }}
            className={`absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap rounded-lg border-2 px-1.5 py-0.5 text-[10px] sm:px-2 sm:text-[13px] font-black shadow-md transition-opacity ${sel === a.id ? 'border-black bg-yellow-400 text-black' : a.supervisor ? 'border-yellow-400 bg-black text-yellow-300' : 'border-black bg-white text-black'}`}>
            <span className={`h-2.5 w-2.5 rounded-full ${pausados.has(a.id) ? 'bg-sky-400' : PONTO[status[a.id].status]}`} />
            {a.supervisor && '★ '}{a.nome}
            {porAgente[a.id] ? <span className="rounded bg-yellow-300 px-1 text-[10px] text-black">{porAgente[a.id]}</span> : null}
            {baloes[a.id] && <Balao texto={baloes[a.id]} id={a.id} />}
          </button>
        ))}
        {[...MARKETING, ...GAME_STUDIO].map((m) => (
          <button key={m.id} ref={(e) => { etiquetas.current[m.id] = e; }} type="button" onClick={() => abrir(m.id)}
            className="absolute left-0 top-0 whitespace-nowrap rounded-lg border-2 bg-black px-1.5 py-0.5 text-left text-[10px] font-black leading-tight shadow-md transition-opacity sm:px-2 sm:text-[13px]" style={{ opacity: 0, borderColor: m.cor, color: m.cor }}>★ {m.nome}<span className="block text-[9px] text-white sm:text-[10px]">{m.cargo}</span></button>
        ))}
        <button ref={(e) => { etiquetas.current.cfo = e; }} type="button" onClick={() => abrir('cfo')} style={{ opacity: 0 }}
          className="absolute left-0 top-0 whitespace-nowrap rounded-lg border-2 border-black bg-[#10B981] px-2 py-0.5 text-[10px] font-black text-black shadow-md transition-opacity sm:text-[13px]">★ {CFO.nome} ({CFO.cargo})</button>
        <button ref={(e) => { etiquetas.current.clara = e; }} type="button" onClick={() => abrir('clara')} style={{ opacity: 0 }}
          className="absolute left-0 top-0 whitespace-nowrap rounded-lg border-2 border-black bg-[#F5B800] px-2 py-0.5 text-[10px] font-black text-black shadow-md transition-opacity sm:text-[13px]">★ {CLARA.nome} (Secretária Executiva)</button>
        <button ref={(e) => { etiquetas.current.reuniao = e; }} type="button" onClick={() => abrir('reuniao')} style={{ opacity: 0 }}
          className={`absolute left-0 top-0 whitespace-nowrap rounded-lg border-2 px-2 py-1 text-[11px] font-black shadow-lg sm:text-[13px] ${atasNovas ? 'border-[#7cff3a] bg-black text-[#7cff3a] shadow-[0_0_18px_#7cff3a]' : 'border-black bg-white text-black'}`}>
          {atasNovas > 0 && <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-[#7cff3a] motion-safe:animate-pulse" />}{atasNovas ? 'Nova Ata Disponível' : 'Sala de Reunião'}</button>
        <button ref={(e) => { etiquetas.current.chefe = e; }} type="button" onClick={() => abrir('chefe')} style={{ opacity: 0 }}
          className="absolute left-0 top-0 rounded-lg border-2 border-black bg-yellow-400 px-3 py-1 text-[13px] font-black text-black shadow-lg">♛ Sala do Felipe{baloes.chefe && <Balao texto={baloes.chefe} />}</button>
      </div>

      {leitura?.versao && process.env.NEXT_PUBLIC_VERSAO && leitura.versao !== process.env.NEXT_PUBLIC_VERSAO && (
        <button type="button" onClick={() => window.location.reload()} className="absolute left-1/2 top-24 z-30 -translate-x-1/2 rounded-xl border-2 border-black bg-yellow-400 px-4 py-2 text-xs font-black uppercase text-black shadow-xl">
          Tem versão nova do escritório · toque para recarregar
        </button>
      )}
      {/* Topo */}
      <header className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-white via-white/85 to-transparent p-3 sm:p-4">
        <div className="pointer-events-auto flex flex-wrap items-center gap-3">
          <Link href="/" className="shrink-0 rounded-lg bg-black px-2 py-1"><img src="/img/logo-o-novorizontino-transparente.png" alt="O Novorizontino" className="h-8 w-auto sm:h-10" /></Link>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[.3em] text-yellow-600">Escritório · interno{demo ? ' · prévia' : ''}</p>
            <h1 className="text-lg font-black uppercase italic leading-none sm:text-2xl">A equipe do Tigre</h1>
          </div>
          <div className="ml-auto flex items-center gap-2 text-[11px] font-black uppercase">
            <span className="hidden rounded-full bg-black px-3 py-1 text-yellow-300 md:inline">Meta da estreia · faltam {resumo.dias} dias</span>
            <span className="rounded-full bg-green-100 px-3 py-1 text-green-800" title="Verde: trabalhando agora. Cinza-azulado: na escala, esperando a vez. Os dois contam como em campo.">{trabalhando}/{AGENTES.length} em campo</span>
            {esperamVoce > 0 && <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800" title="Amarelo: entrega ou item esperando o seu ok.">{esperamVoce} {esperamVoce > 1 ? 'esperam' : 'espera'} você</span>}
            <button type="button" onClick={ler} disabled={lendo || demo} className="rounded-full border-2 border-black bg-white px-3 py-1 disabled:opacity-40">{lendo ? 'Lendo…' : '↻ Atualizar'}</button>
            <button type="button" onClick={() => acaoReal('redacao-rodar')} disabled={ocupado || demo} className="rounded-full border-2 border-black bg-yellow-400 px-3 py-1 text-black disabled:opacity-40">{ocupado ? 'Rodando…' : '▶ Rodar Redação / Publicar Agora'}</button>
          </div>
        </div>
        <nav className="pointer-events-auto mt-3 flex gap-2 overflow-x-auto pb-1 text-[11px] font-black uppercase">
          <Chip forte onClick={() => abrir('reuniao')}>📢 Convocar Reunião Geral</Chip>
          <Chip forte onClick={() => abrir('marketing')}>💰 Marketing & Patrocínios</Chip>
          <Chip forte onClick={() => abrir('studio')}>🎮 Game Studio</Chip>
          <Chip forte onClick={() => abrir('cfo')}>💰 Financeiro & ROI</Chip>
          <Chip onClick={() => vista('geral')}>Visão geral</Chip>
          <Chip onClick={() => { setSel(null); setJogo(false); setModo(modo === 'foto' ? '3d' : 'foto'); }}>{modo === 'foto' ? '🧊 Ver em 3D' : '📷 Ver foto realista'}</Chip>
          <Chip forte onClick={() => abrir('chefe')}>♛ Minha sala</Chip>
          <Chip forte={novosNaMesa > 0} onClick={() => abrir('chefe')}>📥 Minha mesa{novosNaMesa ? ` · ${novosNaMesa} novo${novosNaMesa > 1 ? 's' : ''}` : ''}</Chip>
          {atasNovas > 0 && <Chip forte onClick={() => abrir('reuniao')}>🟢 Nova Ata Disponível · {atasNovas}</Chip>}
          <Chip onClick={() => abrir('organograma')}>Organograma</Chip>
          <Chip onClick={() => abrir('telao')}>Telão</Chip>
          {SETORES.map((s) => <Chip key={s.id} onClick={() => vista(s.id)}><span className="mr-1 inline-block h-2 w-2 rounded-full" style={{ background: s.cor }} />{s.nome}</Chip>)}
          <Chip onClick={() => vista('lounge')}>🎮 Descompressão</Chip>
          <Chip forte={conversas} onClick={() => setConversas((v) => !v)}>💬 {conversas ? 'Conversas ligadas' : 'Conversas'}</Chip>
          <Chip forte={jogo} onClick={alternarJogo}>⚽ {jogo ? 'Encerrar jogo' : 'Dia de jogo'}</Chip>
          {jogo && <Chip onClick={() => cena.current?.gol()}>Gol!</Chip>}
        </nav>
      </header>

      {semWebgl && (
        <div className="absolute inset-x-4 top-40 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-700 shadow">
          Este aparelho não abriu o 3D ({semWebgl}). A equipe está na lista: toque em um nome.
          <div className="mt-3 flex flex-wrap gap-2">{AGENTES.map((a) => <button key={a.id} type="button" onClick={() => abrir(a.id)} className="rounded-full border-2 border-black px-3 py-1 text-xs font-black">{a.nome}</button>)}</div>
        </div>
      )}

      {/* Comando de voz */}
      {!sel && (
        <div className="absolute inset-x-3 bottom-3 z-10 mx-auto max-w-xl rounded-2xl border-2 border-black bg-white p-3 shadow-xl">
          <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); const f = (e.currentTarget.elements.namedItem('cmd') as HTMLInputElement); if (f.value.trim()) { executar(f.value); f.value = ''; } }}>
            <button type="button" onClick={falar} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg font-black ${ouvindo ? 'animate-pulse bg-red-500 text-white' : 'bg-yellow-400 text-black'}`} aria-label="Falar um comando">🎤</button>
            <input name="cmd" placeholder={ouvindo ? (falado || 'Ouvindo…') : 'Ex.: "Redação, vai pro telão" ou "Rita, vem aqui"'} className="min-w-0 flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-black" />
            <button type="submit" className="rounded-xl bg-black px-3 py-2 text-xs font-black uppercase text-yellow-300">Ir</button>
          </form>
          <p className={`mt-2 text-xs ${entendi ? (entendi.ok ? 'text-green-700' : 'text-red-600') : 'text-zinc-500'}`}>
            {entendi ? (entendi.ok ? `Entendi: ${entendi.t}` : entendi.t) : 'Chame pelo nome ou pela equipe: para onde ir (telão, reunião, sua sala, café, mesa) ou o que fazer.'}
          </p>
          {paraClaude && (
            <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(paraClaude); } catch { /* segue */ } window.open('https://claude.ai/messages', '_blank', 'noopener'); setEntendi({ ok: true, t: 'Comando copiado. Cole no Claude Duet e envie: ele executa na hora.' }); setParaClaude(null); }}
              className="mt-2 w-full rounded-xl bg-black px-3 py-2 text-xs font-black uppercase text-yellow-300">Mandar pro Claude agora (copia e abre o chat)</button>
          )}
        </div>
      )}

      {msg && <p role="status" className={`absolute left-1/2 top-32 z-30 -translate-x-1/2 rounded-xl border px-4 py-2 text-sm shadow ${msg.ok ? 'border-green-300 bg-green-50 text-green-800' : 'border-red-300 bg-red-50 text-red-700'}`}>{msg.t}</p>}

      {/* Painel do agente */}
      {agente && (
        <Painel fechar={() => vista('geral')}>
          <div className="flex items-start gap-3">
            <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-black bg-zinc-200">
              {/* retrato de crachá feito a partir do boneco 3D (23/12) */}
              <img src={`/img/escritorio/retratos/${agente.id}.webp`} alt={`Retrato de ${agente.nome}`} width={64} height={64} className="h-full w-full object-cover" />
              <span className="absolute bottom-0 right-0 rounded-tl-md bg-black px-1 text-[10px] font-black text-yellow-300">{agente.numero}</span>
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-black uppercase tracking-[.2em] text-zinc-500">{setorNome(agente.setor)} · {agente.ala === 'site' ? 'robô do site' : 'Claude'}</p>
              <h2 className="text-3xl font-black uppercase italic leading-none">{agente.supervisor && <span className="text-yellow-500">★ </span>}{agente.nome}</h2>
              <p className="mt-1 text-sm font-bold text-zinc-600">{agente.cargo}{agente.apelido !== agente.nome ? ` · antes "${agente.apelido}"` : ''}</p>
            </div>
          </div>
          <p className="mt-4 flex items-start gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-sm">
            <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${pausados.has(agente.id) ? 'bg-sky-400' : PONTO[status[agente.id].status]}`} />
            <span><b>{pausados.has(agente.id) ? 'Em pausa na tela.' : `${ROTULO[status[agente.id].status]}.`}</b> {status[agente.id].texto}{status[agente.id].link ? <> · <a href={status[agente.id].link} target="_blank" rel="noopener noreferrer" className="font-bold text-yellow-700 underline">Ver a entrega</a></> : null}{agente.ala === 'claude' ? <span className="text-zinc-400"> (retrato de {RETRATO_CLAUDE})</span> : null}</span>
          </p>
          {FICHAS[agente.id] && <Protecao key={agente.id}><CerebroAgente id={agente.id} nome={agente.nome} demo={demo} /></Protecao>}
          <Bloco t="Equipe">{agente.supervisor ? `Supervisiona: ${AGENTES.filter((a) => a.setor === agente.setor && !a.supervisor).map((a) => a.nome).join(', ') || 'ninguém ainda'}` : `Supervisor: ${supervisorDe(agente.setor)?.nome ?? '—'}`}</Bloco>
          {agente.supervisor && VAGAS.some((v) => v.setor === agente.setor) && (
            <Bloco t="Vagas abertas (propostas, ainda não existem)"><ul className="space-y-1">{VAGAS.filter((v) => v.setor === agente.setor).map((v) => <li key={v.titulo}><b>{v.titulo}:</b> {v.funcao}</li>)}</ul></Bloco>
          )}
          {agente.id === 'duda' && (
            <>
              <p className="mt-4 rounded-xl bg-black p-3 text-xs font-bold text-yellow-300">{FOCO}</p>
              <BlocoResumo />
              <Bloco t="Pautas do dia, divididas pela Duda">
                {demo ? 'Na prévia não há pautas. No site, ela divide as novidades abertas do Radar entre a equipe da Redação.' : divisao.length ? (
                  <ul className="space-y-1.5">{divisao.map((p) => <li key={p.titulo}><button type="button" onClick={() => abrir(p.quem.id)} className="font-black text-yellow-700">{p.quem.nome}:</button> {p.titulo} <span className="text-zinc-400">({p.fonte}{p.furo ? ', possível furo' : ''})</span></li>)}</ul>
                ) : 'O Radar não tem novidade aberta agora.'}
                <p className="mt-1 text-xs text-zinc-500">A divisão aparece aqui na tela. Para a Duda distribuir as pautas e te mandar o resumo de manhã de verdade, é preciso mudar a rotina dela no site, e isso fica para quando você pedir.</p>
              </Bloco>
            </>
          )}
          {agente.responsabilidades && <Bloco t="Responsabilidades no cargo"><ul className="list-disc space-y-1 pl-4">{agente.responsabilidades.map((l) => <li key={l}>{l}</li>)}{agente.id === 'duda' && <><li>Dividir as pautas do dia entre a equipe da Redação.</li><li>Entregar a você, toda manhã, o resumo do que saiu, do que travou e de quanto falta para a meta.</li></>}</ul><p className="mt-1 text-xs text-zinc-500">Definidas no organograma do escritório; o robô continua rodando como antes.</p></Bloco>}
          <Bloco t="Horário">{agente.horario}</Bloco>
          <Bloco t="Função">{agente.funcao}</Bloco>
          <Bloco t="Limite">{agente.limite}</Bloco>
          {HABILIDADES[agente.id] && <Bloco t="Habilidades"><ul className="list-disc space-y-1 pl-4">{HABILIDADES[agente.id].map((h) => <li key={h}>{h}</li>)}</ul></Bloco>}
          <details className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-sm">
            <summary className="cursor-pointer text-[10px] font-black uppercase tracking-widest text-zinc-600">Memória da equipe · {MEMORIA.length} registros</summary>
            <ul className="mt-2 space-y-2">{MEMORIA.map((m) => <li key={m.texto}><b className="text-yellow-700">{m.em}</b> · {m.texto}</li>)}</ul>
          </details>
          {agente.lembretes.length > 0 && <Bloco t="Lembretes"><ul className="list-disc space-y-1 pl-4">{agente.lembretes.map((l) => <li key={l}>{l}</li>)}</ul></Bloco>}
          <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-black uppercase">
            <button type="button" onClick={() => executar(`${agente.nome} vem aqui`)} className="rounded-xl border-2 border-black px-3 py-2">Chamar na minha sala</button>
            <button type="button" onClick={() => executar(`${agente.nome} volta pra mesa`)} className="rounded-xl border-2 border-black px-3 py-2">Mandar pra mesa</button>
          </div>
          {agente.acao && (
            <div className="mt-4 rounded-2xl border border-cyan-300 bg-cyan-50 p-3">
              <button type="button" disabled={ocupado} onClick={() => acaoReal(agente.acao!.id)} className="w-full rounded-xl bg-black px-4 py-2.5 text-sm font-black uppercase text-cyan-300 disabled:opacity-50">{agente.acao.rotulo}</button>
              <p className="mt-2 text-xs text-zinc-600">{agente.acao.explica}</p>
            </div>
          )}
          <ComandoDirecao agente={agente} texto={texto} setTexto={setTexto} ocupado={ocupado} redis={leitura?.redis !== false}
            salvar={() => salvarDirecao(agente.id)} claude={() => levarProClaude(agente, texto)} />
          <ListaDirecoes lista={direcoesDele} marcar={marcar} ocupado={ocupado} />
        </Painel>
      )}

      {/* Sala do Felipe */}
      {sel === 'chefe' && (
        <Painel fechar={() => vista('geral')}>
          <div className="flex items-start gap-3">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-black bg-yellow-400 text-3xl text-black">♛</span>
            <div><p className="text-[10px] font-black uppercase tracking-[.2em] text-yellow-600">Presidência</p><h2 className="text-2xl font-black uppercase italic leading-tight">{CHEFE.nome}</h2><p className="text-sm text-zinc-500">{CHEFE.cargo}</p></div>
          </div>
          <MesaRelatorios lista={relatoriosMesa} exemplo={demo} vistaEm={mesaVista} />
          <Protecao><IniciativasEquipe demo={demo} /></Protecao>
          <p className="mt-4 rounded-xl bg-black p-3 text-xs font-bold text-yellow-300">{FOCO}</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <Num n={`${trabalhando}/${AGENTES.length}`} r="em campo" />
            <Num n={String(AGENTES.filter((a) => status[a.id].status === 'erro').length)} r="com erro" alerta />
            <Num n={String(abertas.length)} r="direções abertas" />
          </div>
          <BlocoResumo />
          <Bloco t="Metas e prazos"><ul className="space-y-1">{METAS.map((m) => <li key={m.texto}><b className="text-yellow-600">{m.prazo}</b> · {m.texto}</li>)}</ul></Bloco>
          <Bloco t="Agenda"><ul className="space-y-1">{CHEFE.agenda.map((x) => <li key={x.data + x.texto}><b>{x.data}</b> · {x.texto}</li>)}</ul></Bloco>
          <ComandoDirecao agente={null} texto={texto} setTexto={setTexto} ocupado={ocupado} redis={leitura?.redis !== false}
            salvar={() => salvarDirecao('equipe')} claude={() => levarProClaude(null, texto)} />
          <p className="mt-5 text-[10px] font-black uppercase tracking-widest text-zinc-500">Quadro de direções</p>
          <ListaDirecoes lista={leitura?.direcoes ?? []} marcar={marcar} ocupado={ocupado} comNome />
        </Painel>
      )}

      {/* Organograma */}
      {sel === 'organograma' && (
        <Painel fechar={() => vista('geral')} largo>
          <p className="text-[10px] font-black uppercase tracking-[.2em] text-yellow-600">Organograma</p>
          <h2 className="text-2xl font-black uppercase italic">Quem responde a quem</h2>
          <p className="mt-2 rounded-xl bg-black p-3 text-xs font-bold text-yellow-300">{FOCO}</p>
          <div className="mt-4 rounded-2xl border-2 border-black bg-yellow-400 p-3 text-center font-black">♛ Felipe · Presidente</div>
          <div className="mx-auto h-4 w-0.5 bg-black" />
          {(() => { const d = supervisorDe('diretoria'); return d && (
            <button type="button" onClick={() => abrir(d.id)} className="w-full rounded-2xl border-2 border-black bg-black p-3 text-center font-black text-yellow-300">★ {d.nome} · Diretor executivo
              <span className="block text-xs font-bold text-zinc-300">Gabinete: {AGENTES.filter((a) => a.setor === 'diretoria' && !a.supervisor).map((a) => a.nome).join(', ')}</span></button>); })()}
          <div className="mx-auto h-4 w-0.5 bg-black" />
          <div className="grid grid-cols-2 gap-2">
            {SETORES.filter((s) => s.id !== 'diretoria').map((s) => { const sup = supervisorDe(s.id); return (
              <div key={s.id} className="rounded-2xl border-2 border-black bg-white p-3" style={{ borderTopColor: s.cor, borderTopWidth: 6 }}>
                <p className="text-xs font-black uppercase">{s.nome}</p>
                <p className="text-[11px] text-zinc-500">{s.missao}</p>
                {sup && <button type="button" onClick={() => abrir(sup.id)} className="mt-2 block font-black">★ {sup.nome} <span className="text-xs font-bold text-zinc-500">{sup.id === 'duda' ? 'supervisora' : 'supervisor'}</span></button>}
                <div className="mt-1 flex flex-wrap gap-1">{AGENTES.filter((a) => a.setor === s.id && !a.supervisor).map((a) => <button key={a.id} type="button" onClick={() => abrir(a.id)} className="rounded-full border border-zinc-300 px-2 py-0.5 text-xs font-bold">{a.nome}</button>)}{VAGAS.filter((v) => v.setor === s.id).map((v) => <span key={v.titulo} title={v.funcao} className="rounded-full border border-dashed border-zinc-400 px-2 py-0.5 text-xs italic text-zinc-500">vaga: {v.titulo}</span>)}</div>
              </div>); })}
          </div>
          <Bloco t="Metas e prazos"><ul className="space-y-1">{METAS.map((m) => <li key={m.texto}><b className="text-yellow-600">{m.prazo}</b> · {m.texto}</li>)}</ul></Bloco>
          <p className="mt-3 text-xs text-zinc-500">O organograma vale para o escritório: cada robô continua fazendo o que já fazia.</p>
        </Painel>
      )}

      {/* Marketing & Patrocínios */}
      {sel === 'studio' && <Painel fechar={() => vista('geral')} largo>
        <p className="text-xs font-black text-yellow-700">Jogos, arte e temporadas do Tigre FC</p><h2 className="mb-3 text-2xl font-black uppercase italic">Game Studio</h2>
        <ChatMarketing demo={demo} quem={gs} trocar={setGs} />
        {gs !== 'studio' && quemE(gs) && <Protecao key={gs}><CerebroAgente id={gs} nome={quemE(gs)!.nome} demo={demo} semConversa /></Protecao>}
        <p className="mt-3 text-xs text-zinc-600">As respostas são propostas escritas por IA. Nada é criado nem publicado por aqui.</p></Painel>}
      {sel === 'cfo' && <Painel fechar={() => vista('geral')} largo>
        <p className="text-xs font-black text-emerald-700">Diretoria Financeira & ROI</p><h2 className="mb-3 text-2xl font-black uppercase italic">★ {fin === CLARA.id ? 'Clara · Notas & Prazos' : 'Victor · CFO'}</h2>
        <Protecao><CadernoCaixa demo={demo} editar={fin === CLARA.id} /></Protecao>
        <ChatMarketing demo={demo} quem={fin} trocar={(id) => abrir(id)} />
        {quemE(fin) && <Protecao key={fin}><CerebroAgente id={fin} nome={quemE(fin)!.nome} demo={demo} semConversa /></Protecao>}
        <p className="mt-3 text-xs text-zinc-600">Análise escrita por IA. Nada é comprado, contratado nem publicado por aqui.</p></Painel>}
      {sel === 'marketing' && <Painel fechar={() => vista('geral')} largo><SetorMarketing demo={demo} quem={mkt} trocar={setMkt} /></Painel>}

      {sel === 'reuniao' && <Painel fechar={() => vista('geral')} largo><Protecao><SalaReuniao demo={demo} aoMudar={setAtasNovas} aoAprovar={ler}
        reunir={(sim) => { const ids = ['duda', 'automacao', 'sentinela']; cena.current?.mover(ids, sim ? 'reuniao' : 'mesa'); cena.current?.vista('reuniao'); }} /></Protecao></Painel>}

      {/* Telão */}
      {sel === 'telao' && (
        <Painel fechar={() => vista('geral')}>
          <p className="text-[10px] font-black uppercase tracking-[.2em] text-yellow-600">Telão da entrada</p>
          <h2 className="text-2xl font-black uppercase italic">Redação ao vivo</h2>
          <p className="mt-2 rounded-xl bg-black p-3 text-xs font-bold text-yellow-300">{FOCO}</p>
          {demo ? <p className="mt-3 text-sm text-zinc-600">Na prévia os números ficam vazios. No site, com o seu login, aparecem as visitas e as matérias de hoje.</p> : (
            <>
              <div className="mt-4 grid grid-cols-2 gap-2 text-center">
                <Num n={n(tl?.hojeVisitantes)} r="visitantes hoje" />
                <Num n={n(tl?.hojePaginas)} r="páginas hoje" />
                <Num n={n(tl?.semanaVisitantes)} r="visitantes em 7 dias" />
                <Num n={n(tl?.semanaPaginas)} r="páginas em 7 dias" />
              </div>
              <Bloco t={`Meta da estreia (10 a 16/01) · faltam ${resumo.dias} dias`}>750 visitantes e 4.000 páginas vistas na semana. No ritmo dos últimos 7 dias, faltam {n(resumo.fv)} visitantes e {n(resumo.fp)} páginas. Os visitantes são a soma dos visitantes de cada dia, contados pelo próprio portal.</Bloco>
              <Bloco t={`Matérias de hoje · ${tl?.materias.length ?? 0}`}>{tl?.materias.length ? <ul className="list-disc space-y-1 pl-4">{tl.materias.map((m) => <li key={m}>{m}</li>)}</ul> : 'Nenhuma publicada hoje até agora.'}</Bloco>
            </>
          )}
        </Painel>
      )}
    </main>
  );
}

function Painel({ children, fechar, largo }: { children: React.ReactNode; fechar: () => void; largo?: boolean }) {
  return (
    <aside className={`absolute inset-x-0 bottom-0 z-20 max-h-[62dvh] overflow-y-auto rounded-t-3xl border-t-4 border-yellow-400 bg-white p-5 shadow-2xl sm:inset-x-auto sm:right-4 sm:top-32 sm:bottom-4 sm:max-h-none sm:rounded-3xl sm:border-2 sm:border-black ${largo ? 'sm:w-[520px]' : 'sm:w-[420px]'}`}>
      <button type="button" onClick={fechar} className="float-right rounded-full border-2 border-black px-3 py-1 text-xs font-black" aria-label="Fechar">✕</button>
      {children}
    </aside>
  );
}

function Chip({ children, onClick, forte }: { children: React.ReactNode; onClick: () => void; forte?: boolean }) {
  return <button type="button" onClick={onClick} className={`shrink-0 rounded-full border-2 px-3 py-1.5 ${forte ? 'border-black bg-yellow-400 text-black' : 'border-black/80 bg-white'}`}>{children}</button>;
}

function ComandoDirecao({ agente, texto, setTexto, ocupado, redis, salvar, claude }: { agente: AgenteEscritorio | null; texto: string; setTexto: (t: string) => void; ocupado: boolean; redis: boolean; salvar: () => void; claude: () => void }) {
  const doClaude = !agente || agente.ala === 'claude';
  return (
    <div className="mt-5 rounded-2xl border-2 border-yellow-400 bg-yellow-50 p-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-yellow-700">{agente ? `Dar uma direção para ${agente.nome}` : 'Direção para a equipe toda'}</p>
      <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={500} rows={3} placeholder="Ex.: prioridade total para notícias da estreia contra o Corinthians"
        className="mt-2 w-full resize-none rounded-xl border border-zinc-300 bg-white p-3 text-sm outline-none focus:border-black" />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" disabled={ocupado || texto.trim().length < 3 || !redis} onClick={salvar} className="rounded-xl bg-black px-4 py-2 text-xs font-black uppercase text-yellow-300 disabled:opacity-40">Salvar no quadro</button>
        {doClaude && <button type="button" disabled={texto.trim().length < 3} onClick={claude} className="rounded-xl border-2 border-black px-4 py-2 text-xs font-black uppercase disabled:opacity-40">Mandar pro Claude agora</button>}
      </div>
      <p className="mt-2 text-[11px] leading-snug text-zinc-600">
        {agente?.ala === 'site'
          ? 'A direção fica no quadro e no post-it da mesa. Os robôs do site seguem as regras do código: ela não muda sozinha o que eles fazem. Nada é publicado nem enviado.'
          : '"Mandar pro Claude agora" copia o comando e abre o Claude Duet: cole no chat e envie, que ele executa na hora. "Salvar no quadro" responde na hora o que a equipe já sabe; o que for tarefa vai para o supervisor da área e o Claude é chamado para executar. Publicar e enviar seguem as regras que você definiu.'}
      </p>
    </div>
  );
}

// Na prévia, só para mostrar como fica: nada disso é real.
const EXEMPLOS_MESA: Relatorio[] = [
  { id: 'ex1', agente: 'elenco', titulo: 'Exemplo · Audiência da meta', resumo: 'Exemplo de como chega: ontem foram X visitantes e Y páginas; faltam tantos para a meta da semana da estreia. Pauta sugerida: …', em: new Date(Date.now() - 50 * 60_000).toISOString() },
  { id: 'ex2', agente: 'igor', titulo: 'Exemplo · 2 matérias prontas para comparar', resumo: 'Exemplo de como chega: duas matérias no padrão da redacao-tigre, com status do Placar do Mercado e fonte, num documento privado.', em: new Date(Date.now() - 5 * 3600_000).toISOString(), precisaVoce: true },
];

function MesaRelatorios({ lista, exemplo, vistaEm }: { lista: Relatorio[]; exemplo: boolean; vistaEm: string }) {
  const [todos, setTodos] = useState(false);
  const mostrados = todos ? lista : lista.slice(0, 6);
  const nome = (id: string) => { const a = AGENTES.find((x) => x.id === id); return a ? `${a.nome} · ${a.cargo}` : id; };
  return (
    <div className="mt-4 rounded-2xl border-2 border-black bg-zinc-50 p-3">
      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-600">📥 Na sua mesa{exemplo ? ' · exemplo da prévia' : ''}</p>
      {!lista.length ? (
        <p className="mt-2 text-xs text-zinc-500">Ainda não chegou relatório. A cada rodada, o último relatório de cada agente aparece aqui, com o link do documento.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {mostrados.map((r) => {
            const novo = !vistaEm || r.em > vistaEm;
            return (
              <li key={r.id} className={`rounded-xl border bg-white p-3 text-sm ${novo ? 'border-yellow-400' : 'border-zinc-200'}`}>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-black uppercase">
                  {novo && <span className="rounded-full bg-yellow-400 px-2 py-0.5 text-black">Novo</span>}
                  {r.precisaVoce && <span className="rounded-full bg-red-100 px-2 py-0.5 text-red-700">Precisa de você</span>}
                  <span className="text-zinc-500">{nome(r.agente)} · {fmt(r.em)}</span>
                </div>
                <p className="mt-1 font-black leading-snug">{r.titulo}</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-700">{r.resumo}</p>
                {r.link && linkPermitido(r.link) && <a href={r.link} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block rounded-lg bg-black px-3 py-1 text-[11px] font-black uppercase text-yellow-300">Abrir o relatório</a>}
              </li>
            );
          })}
        </ul>
      )}
      {lista.length > 6 && <button type="button" onClick={() => setTodos((v) => !v)} className="mt-2 text-[11px] font-black uppercase text-zinc-600">{todos ? 'Ver menos' : `Ver todos (${lista.length})`}</button>}
    </div>
  );
}

const ESTADO_DIRECAO = {
  recebida: { t: 'Recebida · na fila', cor: 'bg-zinc-200 text-zinc-700' },
  fazendo: { t: 'Em andamento', cor: 'bg-sky-100 text-sky-800' },
  feita: { t: 'Concluída', cor: 'bg-green-100 text-green-800' },
  precisa_voce: { t: 'Precisa de você', cor: 'bg-red-100 text-red-700' },
} as const;

function ListaDirecoes({ lista, marcar, ocupado, comNome }: { lista: Direcao[]; marcar: (id: string, a: 'concluir' | 'apagar') => void; ocupado: boolean; comNome?: boolean }) {
  if (!lista.length) return <p className="mt-3 text-xs text-zinc-400">Nenhuma direção ainda.</p>;
  const nome = (id: string) => (id === 'equipe' ? 'Equipe toda' : AGENTES.find((a) => a.id === id)?.nome ?? id);
  return (
    <ul className="mt-3 space-y-2">
      {lista.map((d) => (
        <li key={d.id} className={`rounded-xl border p-3 text-sm ${d.feita ? 'border-zinc-200 bg-zinc-50' : 'border-yellow-300 bg-yellow-50'}`}>
          {(() => { const e = d.feita ? 'feita' : d.estado ?? 'recebida'; const E = ESTADO_DIRECAO[e];
            return <span className={`mb-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-black uppercase no-underline ${E.cor}`} style={{ textDecoration: 'none' }}>{E.t}</span>; })()}
          <div className={`[overflow-wrap:anywhere] ${d.feita ? 'text-zinc-400' : ''}`}>{comNome && <b className="mr-1">{nome(d.agente)}:</b>}{d.texto}</div>
          {d.resposta && <p className="mt-2 rounded-lg bg-white p-2 text-xs text-zinc-700 [overflow-wrap:anywhere]" style={{ textDecoration: 'none' }}><b>{d.por ?? 'Equipe'}:</b> {d.resposta}</p>}
          {d.entrega && <details className="mt-2 rounded-lg bg-white text-zinc-800"><summary className="min-h-11 cursor-pointer px-3 py-3 text-sm font-bold">Ler o documento</summary><div className="max-w-prose whitespace-pre-line px-3 pb-3 text-sm leading-relaxed [overflow-wrap:anywhere]">{d.entrega}</div></details>}
          <div className="mt-2 flex items-center gap-3 text-[10px] font-black uppercase text-zinc-500">
            <span>{fmt(d.em)}</span>
            {(() => { const sup = supervisorDe(d.setor ?? AGENTES.find((x) => x.id === d.agente)?.setor ?? 'redacao'); return sup && !d.feita ? <span className="rounded-full bg-black px-2 py-0.5 text-yellow-300">★ Com {sup.nome}</span> : null; })()}
            {d.acionadaEm && !d.feita && (d.execucao ? <a href={d.execucao} target="_blank" rel="noreferrer" className="underline">Acompanhar execução</a> : <span>Acionada {fmt(d.acionadaEm)}</span>)}
            <button type="button" disabled={ocupado} onClick={() => marcar(d.id, 'concluir')} className="text-green-700">{d.feita ? 'Reabrir' : 'Concluída'}</button>
            <button type="button" disabled={ocupado} onClick={() => marcar(d.id, 'apagar')} className="text-red-600">Apagar</button>
          </div>
        </li>
      ))}
    </ul>
  );
}

const Bloco = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <div className="mt-4"><p className="text-[10px] font-black uppercase tracking-widest text-zinc-500">{t}</p><div className="mt-1 text-sm leading-relaxed text-zinc-800">{children}</div></div>
);
const Num = ({ n, r, alerta }: { n: string; r: string; alerta?: boolean }) => (
  <div className={`rounded-2xl border-2 p-2 ${alerta && n !== '0' ? 'border-red-400 bg-red-50' : 'border-black bg-white'}`}><p className="text-2xl font-black">{n}</p><p className="text-[10px] font-black uppercase text-zinc-500">{r}</p></div>
);
/** Balão de fala sobre a cabeça. Vem do status real, do quadro, da meta e do Radar; ideia é sempre dita como ideia. */
function Balao({ texto, id }: { texto: string; id?: string }) {
  return (
    <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 block w-52 -translate-x-1/2 whitespace-normal rounded-xl border-2 border-black bg-white px-2.5 py-1.5 text-left text-[11px] font-semibold leading-snug text-black shadow-lg sm:w-60 sm:text-[12px]">
      {id && <img src={`/img/escritorio/retratos/${id}.webp`} alt="" width={22} height={22} className="float-left mr-1.5 mt-0.5 h-[22px] w-[22px] rounded-full border border-black object-cover" />}
      {texto}
      <span className="absolute left-1/2 top-full -mt-px block h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-b-2 border-r-2 border-black bg-white" />
    </span>
  );
}

function Tela({ children }: { children: React.ReactNode }) {
  return <main className="grid min-h-[100dvh] place-items-center bg-[#f2f4f6] p-6 text-center text-zinc-900"><div><div className="mx-auto mb-6 inline-block rounded-xl bg-black p-3"><img src="/img/logo-o-novorizontino-transparente.png" alt="" className="h-14 w-auto" /></div>{children}</div></main>;
}
