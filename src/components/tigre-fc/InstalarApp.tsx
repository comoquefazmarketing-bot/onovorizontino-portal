'use client';
// Lembrete para salvar o Tigre FC como app na tela de início (PWA).
// Android/Chrome: botão "Instalar" com o pedido nativo do navegador. iPhone: passo a passo do Compartilhar.
// Aparece a partir da 2ª visita (ou depois de 25 s na 1ª), some por 7 dias ao fechar e nunca mais para quem instalou.
// Abriu pelo ícone pela primeira vez: +30 XP (uma vez por conta).
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

type PedidoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
const K_ADIADO = 'tfc:app:adiado-ate';
const K_VISITAS = 'tfc:app:visitas';
const K_XP = 'tfc:app:xp';
const EMBUTIDO = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|Pinterest|LinkedInApp|Twitter/i;
const SEM_AVISO = ['/tigre-fc/escalar', '/tigre-fc/quem-e', '/tigre-fc/vem-ou-nao-vem', '/tigre-fc/duelo', '/tigre-fc/temporada-2026'];

const instalado = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;

export default function InstalarApp() {
  const p = usePathname() ?? '';
  const [pedido, setPedido] = useState<PedidoInstalar | null>(null);
  const [modo, setModo] = useState<'android' | 'ios' | null>(null);
  const [aberto, setAberto] = useState(false);

  // Abriu pelo ícone: dá o XP uma vez
  useEffect(() => {
    if (!instalado()) return;
    try { if (localStorage.getItem(K_XP)) return; } catch { return; }
    fetch('/api/tigre-fc/xp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'app_instalado' }) })
      .then((r) => r.json()).then((d: { ok?: boolean; ganho?: number }) => {
        if (d.ok) { try { localStorage.setItem(K_XP, '1'); } catch { /* ok */ } }
        if (d.ganho) import('@/lib/tigre-fc/xp-cliente').then((m) => m.mostrarXp(d.ganho!, 'XP · App instalado')).catch(() => undefined);
      }).catch(() => undefined);
  }, []);

  useEffect(() => {
    const ua = navigator.userAgent || '';
    if (instalado() || EMBUTIDO.test(ua)) return;
    try { if (Number(localStorage.getItem(K_ADIADO) ?? 0) > Date.now()) return; } catch { return; }
    const ios = /iPhone|iPad|iPod/i.test(ua);
    // Conta uma visita por sessão do navegador
    let visitas = 1;
    try {
      visitas = Number(localStorage.getItem(K_VISITAS) ?? 0);
      if (!sessionStorage.getItem(K_VISITAS)) { visitas += 1; localStorage.setItem(K_VISITAS, String(visitas)); sessionStorage.setItem(K_VISITAS, '1'); }
    } catch { /* ok */ }
    // Espera o aviso de "XP do dia" (que sobe nos primeiros segundos) sair da tela
    const atraso = visitas >= 2 ? 17000 : 25000;
    let t: ReturnType<typeof setTimeout> | undefined;
    const aoPedido = (e: Event) => { e.preventDefault(); setPedido(e as PedidoInstalar); setModo('android'); };
    window.addEventListener('beforeinstallprompt', aoPedido);
    if (ios) setModo('ios');
    t = setTimeout(() => setAberto(true), atraso);
    const aoInstalar = () => { setAberto(false); try { localStorage.setItem(K_ADIADO, String(Date.now() + 3650 * 86400_000)); } catch { /* ok */ } };
    window.addEventListener('appinstalled', aoInstalar);
    return () => { window.removeEventListener('beforeinstallprompt', aoPedido); window.removeEventListener('appinstalled', aoInstalar); if (t) clearTimeout(t); };
  }, []);

  const adiar = () => { setAberto(false); try { localStorage.setItem(K_ADIADO, String(Date.now() + 7 * 86400_000)); } catch { /* ok */ } };
  const instalar = async () => {
    if (!pedido) return;
    await pedido.prompt();
    const r = await pedido.userChoice.catch(() => ({ outcome: 'dismissed' as const }));
    setPedido(null);
    if (r.outcome === 'accepted') { setAberto(false); try { localStorage.setItem(K_ADIADO, String(Date.now() + 3650 * 86400_000)); } catch { /* ok */ } } else adiar();
  };

  if (!aberto || !modo || SEM_AVISO.some((t) => p.startsWith(t))) return null;
  return (
    <div role="dialog" aria-label="Instalar o Tigre FC" data-livre className="fixed inset-x-3 z-[61] mx-auto max-w-md" style={{ bottom: 'calc(var(--shell-bottom, 0px) + 16px)' }}>
      <div className="border border-yellow-500 bg-zinc-950/95 p-4 shadow-[0_0_40px_rgba(245,196,0,.25)] backdrop-blur" style={{ clipPath: corte(12) }}>
        <div className="flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/icone-192.png" alt="" className="h-12 w-12 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-black uppercase italic text-white">Tigre FC na tela do celular</p>
            <p className="mt-0.5 text-xs text-zinc-400">Abre em 1 toque, em tela cheia, e recebe os avisos da rodada. Ganhe <b className="text-yellow-400">+30 XP</b> ao abrir pelo ícone.</p>
          </div>
          <button type="button" onClick={adiar} aria-label="Fechar" className="px-1 text-lg text-zinc-500 hover:text-white">×</button>
        </div>
        {modo === 'android' && pedido && (
          <button type="button" onClick={instalar} className="mt-3 w-full bg-yellow-500 py-3 text-[12px] font-black uppercase tracking-widest text-black" style={{ clipPath: corte(8) }}>Instalar app</button>
        )}
        {modo === 'android' && !pedido && (
          <p className="mt-3 text-xs text-zinc-300">No menu <b className="text-white">⋮</b> do navegador, toque em <b className="text-white">Instalar app</b> ou <b className="text-white">Adicionar à tela inicial</b>.</p>
        )}
        {modo === 'ios' && (
          <ol className="mt-3 space-y-1.5 text-xs text-zinc-300">
            <li>1. Toque em <b className="text-white">Compartilhar</b> <span aria-hidden className="inline-block rounded border border-white/30 px-1">⬆</span> na barra do navegador</li>
            <li>2. Escolha <b className="text-white">Adicionar à Tela de Início</b></li>
            <li>3. Abra pelo ícone do Tigre e pegue seus <b className="text-yellow-400">+30 XP</b></li>
          </ol>
        )}
        <button type="button" onClick={adiar} className="mt-2 w-full py-2 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white">Agora não</button>
      </div>
    </div>
  );
}

/**
 * Primeira abertura pelo ícone sem login (no iPhone o app instalado não enxerga o login do Safari):
 * em vez de tratar como visitante novo, pede para entrar uma vez aqui no app.
 */
export function EntrarNoApp() {
  const [ver, setVer] = useState(false);
  const [volta, setVolta] = useState('/tigre-fc');
  useEffect(() => {
    if (!instalado()) return;
    setVolta(window.location.pathname + window.location.search);
    fetch('/api/tigre-fc/nuvem', { cache: 'no-store' }).then((r) => r.json())
      .then((d: { logado?: boolean }) => { if (d && d.logado === false) setVer(true); }).catch(() => undefined);
  }, []);
  if (!ver) return null;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="entrar-app-titulo" data-portao
      className="fixed inset-0 z-[4001] flex items-end justify-center bg-black/85 backdrop-blur-sm sm:items-center">
      <div className="w-full max-w-md rounded-t-3xl border border-yellow-500/40 bg-zinc-950 px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-7 text-center text-white sm:rounded-3xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/icone-192.png" alt="" className="mx-auto h-16 w-16 rounded-2xl" />
        <h2 id="entrar-app-titulo" className="mt-4 text-2xl font-black uppercase italic leading-none">App instalado! 🐯</h2>
        <p className="mt-3 text-sm text-zinc-300">Falta só entrar <b className="text-white">uma vez</b> aqui no app com a mesma conta Google. Seu time, XP e patente aparecem na hora, e você ganha <b className="text-yellow-400">+30 XP</b>.</p>
        <a href={`/api/auth/google?volta=${encodeURIComponent(volta)}`}
          className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-white px-6 py-4 text-[12px] font-black uppercase tracking-widest text-black">Entrar com Google</a>
        <button type="button" onClick={() => setVer(false)} className="mt-3 w-full py-3 text-[11px] font-black uppercase tracking-widest text-zinc-500 hover:text-white">Agora não</button>
      </div>
    </div>
  );
}
