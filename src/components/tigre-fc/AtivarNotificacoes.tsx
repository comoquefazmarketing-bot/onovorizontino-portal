'use client';
// Botão "Ativar notificações no celular". No iPhone, só funciona com o site salvo na tela de início
// (limitação da Apple): aí mostramos o passo a passo em vez do botão.
import { useEffect, useState } from 'react';

type Estado = 'carregando' | 'indisponivel' | 'iphone-instalar' | 'pronto' | 'ativo' | 'bloqueado' | 'ativando';

function paraBytes(b64: string) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  const bin = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export default function AtivarNotificacoes({ compacto = false }: { compacto?: boolean }) {
  const [estado, setEstado] = useState<Estado>('carregando');
  const [publica, setPublica] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const instalado = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const suporta = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    if (ios && !instalado) { setEstado('iphone-instalar'); return; }
    if (!suporta) { setEstado('indisponivel'); return; }
    if (Notification.permission === 'denied') { setEstado('bloqueado'); return; }
    fetch('/api/tigre-fc/push', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      if (!d.disponivel) { setEstado('indisponivel'); return; }
      setPublica(d.publica);
      setEstado(d.ativo && Notification.permission === 'granted' ? 'ativo' : 'pronto');
    }).catch(() => setEstado('indisponivel'));
  }, []);

  async function ativar() {
    if (!publica) return;
    setEstado('ativando'); setMsg(null);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { setEstado(perm === 'denied' ? 'bloqueado' : 'pronto'); return; }
      const reg = await navigator.serviceWorker.register('/sw-tigre.js', { scope: '/' });
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: paraBytes(publica) });
      const r = await fetch('/api/tigre-fc/push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acao: 'inscrever', sub: sub.toJSON() }) }).then((x) => x.json());
      if (!r.ok) { setMsg(r.motivo ?? 'Não deu certo agora.'); setEstado('pronto'); return; }
      setEstado('ativo');
    } catch { setMsg('Não deu certo neste navegador. Tente pelo Chrome ou pelo site salvo na tela de início.'); setEstado('pronto'); }
  }

  if (estado === 'carregando' || estado === 'indisponivel') return null;
  const caixa = compacto ? 'px-4 py-3' : 'p-4';

  if (estado === 'ativo') {
    return <p className={`${caixa} text-[11px] font-black uppercase tracking-widest text-green-300`}>🔔 Notificações ativadas neste aparelho</p>;
  }
  if (estado === 'bloqueado') {
    return <p className={`${caixa} text-xs text-zinc-400`}>🔕 As notificações estão bloqueadas. Libere nas configurações do navegador para o onovorizontino.com.br.</p>;
  }
  if (estado === 'iphone-instalar') {
    return (
      <div className={`${caixa} text-xs leading-relaxed text-zinc-300`}>
        <p className="font-black uppercase tracking-widest text-yellow-500">🔔 Notificações no iPhone</p>
        <p className="mt-1">Toque em <b>Compartilhar</b> <span aria-hidden>⬆️</span> → <b>Adicionar à Tela de Início</b>. Abra o Tigre FC pelo ícone e ative aqui.</p>
      </div>
    );
  }
  return (
    <div className={caixa}>
      <button type="button" onClick={ativar} disabled={estado === 'ativando'}
        className="w-full bg-yellow-500 py-3 text-[11px] font-black uppercase italic tracking-widest text-black disabled:opacity-60"
        style={{ clipPath: 'polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px)' }}>
        {estado === 'ativando' ? 'Ativando…' : '🔔 Ativar notificações no celular'}
      </button>
      <p className="mt-1.5 text-[10px] text-zinc-500">Aviso quando alguém te passar, a rodada fechar e 2h antes da escalação travar.</p>
      {msg && <p className="mt-1 text-[11px] text-red-300">{msg}</p>}
    </div>
  );
}
