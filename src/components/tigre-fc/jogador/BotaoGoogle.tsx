'use client';
// Botão "Entrar com Google" (link simples para a rota de início do login).
// O Google bloqueia login dentro dos navegadores embutidos de apps (Instagram, Facebook, TikTok...):
// a pessoa vê "403: disallowed_useragent" e desiste. Nesses casos o botão vira "abrir no navegador":
// no Android abre direto no Chrome; no iPhone oferece Chrome (já logado no Google) e Safari, com passo a passo + copiar link.
import { useEffect, useState } from 'react';

const EMBUTIDO = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|Pinterest|LinkedInApp|Twitter/i;
type Ambiente = 'normal' | 'android' | 'ios';

function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.8 6C12.4 13.6 17.7 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/>
      <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.8-6C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6z"/>
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z"/>
    </svg>
  );
}

export default function BotaoGoogle({ volta = '/tigre-fc/perfil', texto = 'Entrar com Google', className = '', comEmail = true }: { volta?: string; texto?: string; className?: string; comEmail?: boolean }) {
  const [amb, setAmb] = useState<Ambiente>('normal');
  const [copiado, setCopiado] = useState(false);
  // Opção de receber o Bom dia, Tigre por e-mail (desmarcada: consentimento só vale se a pessoa marcar)
  const [querEmail, setQuerEmail] = useState(false);
  const rota = `/api/auth/google?volta=${encodeURIComponent(volta)}${comEmail && querEmail ? '&news=1' : ''}`;
  const opcaoEmail = comEmail ? (
    <label className="mt-3 flex cursor-pointer items-start gap-2 text-left text-[12px] leading-snug text-zinc-300">
      <input type="checkbox" checked={querEmail} onChange={(e) => setQuerEmail(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-yellow-400" />
      <span>Quero receber o <b className="text-white">Bom dia, Tigre</b> no meu e-mail (até 3 por dia, cancele quando quiser).</span>
    </label>
  ) : null;

  useEffect(() => {
    const ua = navigator.userAgent || '';
    if (!EMBUTIDO.test(ua)) return;
    setAmb(/Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) ? 'ios' : 'normal');
  }, []);

  const classe = `inline-flex items-center justify-center gap-3 rounded-xl bg-white px-6 py-4 text-[12px] font-black uppercase tracking-widest text-black transition-colors hover:bg-yellow-400 ${className}`;

  if (amb === 'normal') return <span className="inline-block"><a href={rota} className={classe}><GoogleG />{texto}</a>{opcaoEmail}</span>;

  // No navegador de verdade, já abre o login do Google (e depois volta para onde a pessoa estava)
  const host = typeof window !== 'undefined' ? window.location.host : '';
  const destino = `${host}${rota}`;
  if (amb === 'android') {
    return (
      <span className="block">
        <a href={`intent://${destino}#Intent;scheme=https;action=android.intent.action.VIEW;end`} className={classe}><GoogleG />Abrir no navegador para entrar</a>
        <span className="mt-2 block text-[11px] text-zinc-400">O Google não deixa entrar pelo navegador do app. No Chrome (ou no navegador do celular) é um toque só.</span>
      </span>
    );
  }
  const copiar = async () => {
    try { await navigator.clipboard.writeText(`https://${host}${volta}`); setCopiado(true); setTimeout(() => setCopiado(false), 3000); } catch { /* sem permissão */ }
  };
  return (
    <span className="block text-left">
      {/* Chrome primeiro: quem usa já está logado no Google ali. Sem Chrome instalado, o link não faz nada e vale o Safari. */}
      <a href={`googlechromes://${destino}`} className={classe}><GoogleG />Abrir no Chrome para entrar</a>
      <a href={`x-safari-https://${destino}`} className="mt-2 flex w-full items-center justify-center rounded-xl border border-white/20 px-6 py-3 text-[11px] font-black uppercase tracking-widest text-white">Não tenho Chrome: abrir no Safari</a>
      <span className="mt-3 block rounded-xl border border-white/10 bg-black/40 p-3 text-xs leading-relaxed text-zinc-300">
        O Google não deixa entrar pelo navegador do Instagram. Se nenhum botão funcionar: toque em <b className="text-white">•••</b> no canto da tela e escolha <b className="text-white">Abrir no navegador</b>.
        <button type="button" data-livre onClick={copiar} className="mt-2 block w-full rounded-lg border border-yellow-500/60 px-3 py-2 text-[11px] font-black uppercase tracking-widest text-yellow-400">
          {copiado ? 'Link copiado! Cole no navegador' : 'Copiar link do jogo'}
        </button>
      </span>
    </span>
  );
}
