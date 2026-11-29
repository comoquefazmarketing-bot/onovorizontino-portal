'use client';
// Sino de avisos do Tigre FC: "fulano passou você", "você passou fulano", "sua rodada saiu".
// Conta os não lidos ao abrir a página; ao abrir o painel, lista e marca tudo como lido.
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import AtivarNotificacoes from './AtivarNotificacoes';

type Aviso = { id: string; icone: string; texto: string; link: string | null; quando: string; lido: boolean };

function haQuanto(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'agora';
  if (s < 3600) return `há ${Math.floor(s / 60)} min`;
  if (s < 86400) return `há ${Math.floor(s / 3600)} h`;
  const d = Math.floor(s / 86400);
  return d === 1 ? 'ontem' : `há ${d} dias`;
}

export default function Avisos() {
  const [logado, setLogado] = useState(false);
  const [naoLidos, setNaoLidos] = useState(0);
  const [aberto, setAberto] = useState(false);
  const [lista, setLista] = useState<Aviso[] | null>(null);
  const caixa = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/tigre-fc/avisos?contar=1', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d?.logado) { setLogado(true); setNaoLidos(Number(d.naoLidos ?? 0)); } })
      .catch(() => undefined);
  }, []);

  const abrir = useCallback(async () => {
    setAberto(true);
    try {
      const d = await (await fetch('/api/tigre-fc/avisos', { cache: 'no-store' })).json();
      setLista(d.avisos ?? []);
      if (naoLidos) {
        setNaoLidos(0);
        fetch('/api/tigre-fc/avisos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => undefined);
      }
    } catch { setLista([]); }
  }, [naoLidos]);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => { if (caixa.current && !caixa.current.contains(e.target as Node)) setAberto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false); };
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fora); document.removeEventListener('keydown', esc); };
  }, [aberto]);

  if (!logado) return null;

  return (
    <div ref={caixa} className="relative">
      <button type="button" onClick={() => (aberto ? setAberto(false) : abrir())} aria-expanded={aberto}
        aria-label={naoLidos ? `Avisos: ${naoLidos} novos` : 'Avisos'}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[.04] transition-colors hover:border-yellow-500/60">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        {naoLidos > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-yellow-500 px-1 text-[10px] font-black text-black shadow-[0_0_12px_rgba(245,196,0,.7)]">
            {naoLidos > 9 ? '9+' : naoLidos}
          </span>
        )}
      </button>

      {aberto && (
        <div role="dialog" aria-label="Avisos"
          className="absolute right-0 top-12 z-[70] w-[min(92vw,380px)] overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-2xl shadow-black">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <p className="text-[10px] font-black uppercase tracking-[0.35em] text-yellow-500">Avisos</p>
            <button type="button" onClick={() => setAberto(false)} className="text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-white">Fechar</button>
          </div>
          <div className="border-b border-white/10"><AtivarNotificacoes compacto /></div>
          <div className="max-h-[65vh] overflow-y-auto">
            {!lista && <div className="m-4 h-20 animate-pulse rounded-xl bg-white/5" />}
            {lista && !lista.length && (
              <p className="px-5 py-8 text-center text-sm text-zinc-400">
                Nenhum aviso ainda. Quando alguém passar você no ranking ou numa liga, aparece aqui.
              </p>
            )}
            {lista?.map((a) => {
              const corpo = (
                <>
                  <span className="text-xl leading-none" aria-hidden>{a.icone}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm leading-snug ${a.lido ? 'text-zinc-400' : 'text-white'}`}>{a.texto}</span>
                    <span className="mt-1 block text-[10px] font-bold uppercase tracking-widest text-zinc-600">{haQuanto(a.quando)}</span>
                  </span>
                  {!a.lido && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-yellow-500" aria-label="novo" />}
                </>
              );
              const cls = 'flex gap-3 border-b border-white/5 px-4 py-3 last:border-0';
              return a.link
                ? <Link key={a.id} href={a.link} onClick={() => setAberto(false)} className={`${cls} hover:bg-white/[.04]`}>{corpo}</Link>
                : <div key={a.id} className={cls}>{corpo}</div>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
