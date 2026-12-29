'use client';
// Tutorial de início estilo game: escurece a tela, acende um holofote em cada parte do Tigre FC
// e explica item por item. Abre sozinho na 1ª visita só no computador: no celular cobria o jogo inteiro na chegada; o botão "Como jogar" (evento tfc:tutorial) reabre.
import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

/** `alvo`: seletores CSS em ordem de preferência; vale o primeiro que estiver visível nesta tela. */
type Passo = { curto?: boolean; alvo?: string | string[]; icone: string; titulo: string; texto: string; dica?: string };

// Barra inferior (só no celular) ou, no PC, o menu do Tigre FC no topo: o tour é o mesmo nas duas telas.
const NO_MENU = (href: string) => [`nav[aria-label="Navegação rápida"] a[href="${href}"]`, `nav[aria-label="Tigre FC"] a[href="${href}"]`];

const PASSOS: Passo[] = [
  { curto: true, icone: '🐯', titulo: 'Bem-vindo ao Tigre FC',
    texto: 'O fantasy da torcida do FURIA Novorizontino: grátis, sem aposta, só resenha. Em 4 toques eu te mostro o essencial.',
    dica: 'Dá para pular quando quiser e rever pelo botão "Como jogar".' },
  { alvo: '[data-tutorial="jogador"]', icone: '⚡', titulo: 'Seu perfil de jogador',
    texto: 'Entre com o Google e cada ação no portal vira XP. O XP sobe seu nível e sua patente, de Filhote até Imortal.',
    dica: 'Só de entrar você já ganha 50 XP de boas-vindas.' },
  { curto: true, alvo: '[data-tutorial="quem-e"]', icone: '🧩', titulo: 'Quem é o Tigre?',
    texto: 'Todo dia um jogador misterioso do elenco. Você tem 6 chutes e a foto vai ficando nítida a cada erro. As pistas coloridas mostram se você chegou perto.',
    dica: 'Acertou? Poste o story no Instagram e desafie os amigos. Vale +30 XP por dia.' },
  { alvo: '#elenco', icone: '🃏', titulo: 'Elenco 2027',
    texto: 'Os cards são os jogadores garantidos para a temporada. O selo mostra até quando vai o contrato de cada um.',
    dica: 'Os cards pretos com os escudos são vagas abertas: reforços que ainda vão chegar.' },
  { alvo: '#time-dos-sonhos', icone: '🏟️', titulo: 'Monte o time dos sonhos',
    texto: 'Escolha a formação e toque numa posição do campo para escalar. Arraste um card para trocar de lugar e toque de novo para escolher o capitão.',
    dica: 'Compartilhe a arte do seu time e ganhe +20 XP.' },
  { alvo: '#mercado', icone: '🔎', titulo: 'Mercado da Torcida',
    texto: 'Procure qualquer jogador no Olheiro e peça a contratação. O ranking mostra os reforços mais pedidos pela torcida.',
    dica: 'Ali também tem o Vem ou Não Vem?: crave se os boatos do mercado vão se confirmar e ganhe +25 XP por acerto.' },
  { alvo: '#adversarios', icone: '⚔️', titulo: 'Conheça os rivais',
    texto: 'Os adversários do Paulistão e da primeira Série A da história do clube, com quem é clássico e quem subiu junto.' },
  { curto: true, alvo: [...NO_MENU('/tigre-fc/escalar'), 'a[aria-label^="Tigre FC: escalar"]', 'nav[aria-label="Tigre FC"] a[href="/tigre-fc#time-dos-sonhos"]'], icone: '🎯', titulo: 'Escalação da rodada',
    texto: 'Antes de cada jogo, escale os 11 que você acha que o técnico vai mandar a campo, escolha capitão e herói, monte o banco com 5 reservas e crave o placar. Trava no apito inicial.',
    dica: 'Reserva seu que entrar em campo também pontua. E acertar os 11 titulares vale +15.' },
  { alvo: NO_MENU('/tigre-fc/ranking'), icone: '🏆', titulo: 'Ranking da Torcida',
    texto: 'Aqui você vê quem está na frente. Na pré-temporada vale o XP; a partir da estreia, os pontos das rodadas.' },
  { curto: true, icone: '👥', titulo: 'Ligas com a turma',
    texto: 'Entrando no nível 3 você cria sua liga, manda o convite no WhatsApp e disputa com os amigos. Entrar na liga de alguém é livre. Tem também o ranking da sua cidade.',
    dica: 'O tour completo, com elenco, mercado e rivais, fica no botão "Como jogar".' },
];

const CHAVE = 'tfc27:tutorial:v4';
const MARGEM = 10;

type Caixa = { top: number; left: number; width: number; height: number };

function visivel(el: Element | null): el is HTMLElement {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
}

/** O primeiro alvo visível do passo, ou o primeiro que existir. */
function achar(alvo: Passo['alvo']): Element | null {
  if (!alvo) return null;
  const lista = Array.isArray(alvo) ? alvo : [alvo];
  for (const sel of lista) { const el = document.querySelector(sel); if (visivel(el)) return el; }
  return document.querySelector(lista[0]);
}

export default function TutorialTigreFc() {
  const [aberto, setAberto] = useState(false);
  const [i, setI] = useState(0);
  const [caixa, setCaixa] = useState<Caixa | null>(null);
  const [vw, setVw] = useState(390);
  const [vh, setVh] = useState(800);

  // Passos cujo alvo não existe nesta tela (ex.: barra inferior só no celular) são pulados.
  // Primeira visita: tour curto (4 passos). Botão "Como jogar": tour completo.
  const passosValidos = useCallback(
    (curto = false) => PASSOS.filter((p) => (!curto || p.curto) && (!p.alvo || visivel(achar(p.alvo)))), []);
  const [passos, setPassos] = useState<Passo[]>(PASSOS);

  const abrir = useCallback((curto = false) => { setPassos(passosValidos(curto)); setI(0); setAberto(true); }, [passosValidos]);

  const fechar = useCallback(() => {
    setAberto(false); setCaixa(null);
    try { localStorage.setItem(CHAVE, '1'); } catch { /* modo privado */ }
  }, []);

  useEffect(() => {
    const reabrir = () => abrir();
    window.addEventListener('tfc:tutorial', reabrir);
    let visto = false;
    try { visto = localStorage.getItem(CHAVE) === '1'; } catch { /* modo privado */ }
    const noApp = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const celular = window.matchMedia('(max-width: 639px)').matches;
    const t = !visto && !noApp && !celular && !window.location.hash ? setTimeout(() => abrir(true), 1200) : undefined;
    return () => { window.removeEventListener('tfc:tutorial', reabrir); clearTimeout(t); };
  }, [abrir]);

  const passo = passos[i];

  // Rola até o alvo e mede onde ele ficou.
  useLayoutEffect(() => {
    if (!aberto || !passo) return;
    const medir = () => {
      setVw(window.innerWidth); setVh(window.innerHeight);
      const el = achar(passo.alvo);
      if (!visivel(el)) { setCaixa(null); return; }
      const r = el.getBoundingClientRect();
      const top = Math.max(r.top, 64), bottom = Math.min(r.bottom, window.innerHeight);
      setCaixa({ top: top - MARGEM, left: r.left - MARGEM, width: r.width + MARGEM * 2, height: Math.max(40, bottom - top) + MARGEM * 2 });
    };
    const el = achar(passo.alvo);
    if (visivel(el) && !el.closest('nav')) {
      const r = el.getBoundingClientRect();
      // Seções altas: mostra o começo delas; baixas: centraliza.
      const destino = window.scrollY + r.top - (r.height > window.innerHeight * 0.55 ? 90 : (window.innerHeight - r.height) / 2.4);
      window.scrollTo({ top: Math.max(0, destino), behavior: 'smooth' });
    }
    medir();
    const t1 = setTimeout(medir, 350), t2 = setTimeout(medir, 800);
    window.addEventListener('resize', medir); window.addEventListener('scroll', medir, { passive: true });
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener('resize', medir); window.removeEventListener('scroll', medir); };
  }, [aberto, passo]);

  // Teclado: setas e Esc.
  useEffect(() => {
    if (!aberto) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowRight') setI((n) => Math.min(passos.length - 1, n + 1));
      if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1));
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [aberto, fechar, passos.length]);

  if (!aberto || !passo) return null;

  const ultimo = i === passos.length - 1;
  const celular = vw < 640;
  // Cartão: no celular fica fixo embaixo (ou em cima se o holofote estiver embaixo); no desktop, ao lado do alvo.
  const alvoEmbaixo = caixa ? caixa.top + caixa.height / 2 > vh * 0.55 : false;
  let estiloCartao: React.CSSProperties;
  if (!caixa) estiloCartao = { inset: 0, margin: 'auto', height: 'fit-content' };
  else if (celular) estiloCartao = alvoEmbaixo ? { left: 12, right: 12, top: 76 } : { left: 12, right: 12, bottom: 'calc(var(--shell-bottom, 0px) + 12px)' };
  else {
    const larg = 380;
    const left = Math.min(Math.max(16, caixa.left + caixa.width / 2 - larg / 2), vw - larg - 16);
    estiloCartao = alvoEmbaixo
      ? { left, width: larg, bottom: Math.max(16, vh - caixa.top + 14) }
      : { left, width: larg, top: Math.min(vh - 300, caixa.top + caixa.height + 14) };
  }

  return (
    <div className="fixed inset-0 z-[2500]" role="dialog" aria-modal="true" aria-label={`Tutorial: ${passo.titulo}`}>
      {/* Escurecimento + holofote */}
      {caixa ? (
        <div className="tfc-holofote pointer-events-none fixed rounded-2xl border-2 border-yellow-400 transition-all duration-300"
          style={{ ...caixa, boxShadow: '0 0 0 9999px rgba(0,0,0,.82), 0 0 40px rgba(245,196,0,.55)' }} />
      ) : <div className="fixed inset-0 bg-black/85 backdrop-blur-sm" />}
      {/* Clique fora não fecha sem querer: só bloqueia a página por trás */}
      <div className="fixed inset-0" onClick={(e) => e.stopPropagation()} />

      <div key={i} className="tfc-cartao-tutorial fixed rounded-3xl border border-yellow-500/50 bg-zinc-950/95 p-5 shadow-[0_20px_60px_rgba(0,0,0,.7)] backdrop-blur"
        style={{ ...estiloCartao, maxWidth: caixa ? undefined : 420, width: caixa ? estiloCartao.width : 'calc(100% - 24px)' }}>
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-yellow-500/40 bg-yellow-500/10 text-2xl" aria-hidden>{passo.icone}</span>
          <div className="min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.35em] text-yellow-500">Tutorial · {i + 1}/{passos.length}</p>
            <h2 className="mt-1 text-xl font-black uppercase italic leading-tight text-white">{passo.titulo}</h2>
          </div>
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-zinc-300">{passo.texto}</p>
        {passo.dica && <p className="mt-3 rounded-xl border border-white/10 bg-white/[.04] px-3 py-2 text-sm text-yellow-200/90">💡 {passo.dica}</p>}

        {/* Progresso */}
        <div className="mt-4 flex gap-1.5" aria-hidden>
          {passos.map((_, n) => (
            <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors ${n <= i ? 'bg-yellow-500' : 'bg-white/10'}`} />
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2">
          {!ultimo && <button type="button" onClick={fechar} className="px-2 py-3 text-[11px] font-bold uppercase tracking-widest text-zinc-500 hover:text-white">Pular</button>}
          <span className="flex-1" />
          {i > 0 && (
            <button type="button" onClick={() => setI(i - 1)}
              className="rounded-xl border border-white/15 px-4 py-3 text-[11px] font-black uppercase tracking-widest text-white hover:border-yellow-500">Voltar</button>
          )}
          <button type="button" autoFocus onClick={() => (ultimo ? fechar() : setI(i + 1))}
            className="rounded-xl bg-yellow-500 px-5 py-3 text-[11px] font-black uppercase tracking-widest text-black hover:bg-white">
            {ultimo ? 'Bora jogar ⚡' : i === 0 ? 'Começar' : 'Próximo'}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Botão que reabre o tutorial. */
export function BotaoComoJogar({ className = '' }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event('tfc:tutorial'))}
      className={`rounded-xl border border-white/20 px-6 py-4 text-xs font-black uppercase tracking-widest text-white transition-colors hover:border-yellow-500 hover:text-yellow-500 ${className}`}>
      ❓ Como jogar
    </button>
  );
}
