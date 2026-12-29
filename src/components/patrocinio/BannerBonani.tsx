'use client';
// Bonani Pizzas & Esfihas: chamada de pedido no horário de funcionamento e selo de parceira fora dele. Sempre rotulada.
// Pedido da Bonani (28/12): sem telefone fixo e sem preço; primeiro mostra o produto, o contato é só o WhatsApp.
import { useEffect, useRef, useState } from 'react';
import { MessageCircle, UtensilsCrossed } from 'lucide-react';
import { BONANI, situacaoBonani } from '@/data/bonani';
import { enviarEvento, useExposicao } from './sponsor';

export default function BannerBonani({ local, className = '' }: { local: 'home' | 'escalar' | 'arena_3d'; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  // A página é pré-gerada: começa como "fechado" e o relógio do navegador acerta logo em seguida
  const [s, setS] = useState({ aberto: false, abre: 'Abre às 18h' });
  useEffect(() => {
    const ver = () => setS(situacaoBonani());
    ver(); const t = setInterval(ver, 30_000); return () => clearInterval(t);
  }, []);
  useExposicao(ref, local);
  const faixa = local !== 'escalar';
  const botao = 'flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 text-sm font-black transition-transform active:scale-95';
  return (
    <aside ref={ref} aria-label={`Publicidade: ${BONANI.nome}`} data-aberto={s.aberto}
      className={`relative overflow-hidden rounded-2xl border bg-[#120805] p-5 text-white ${s.aberto ? 'border-orange-500 shadow-[0_0_30px_rgba(249,115,22,.4)]' : 'border-yellow-600/50'} ${className}`}>
      <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(50% 130% at 0% 50%, rgba(220,38,38,${s.aberto ? .5 : .22}), transparent), radial-gradient(40% 120% at 100% 0%, rgba(245,196,0,${s.aberto ? .24 : .12}), transparent)` }} />
      <div className={`relative flex flex-col gap-4 ${faixa ? 'lg:flex-row lg:items-center lg:gap-6' : ''}`}>
        <a href={BONANI.whatsapp} target="_blank" rel="noopener sponsored" onClick={() => enviarEvento('click_whatsapp', local)} aria-label={`${BONANI.produto}: pedir no WhatsApp`}
          className={`group relative block aspect-[960/424] shrink-0 overflow-hidden rounded-xl border border-yellow-500/40 ${faixa ? 'lg:w-72' : ''}`}>
          <img src={BONANI.foto} alt={`${BONANI.produto}, da ${BONANI.nome}`} width={960} height={424} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent" />
          <span className="absolute bottom-2 left-3 right-3 leading-none">
            <span className="inline-block rounded bg-yellow-400 px-1.5 py-0.5 text-[10px] font-black uppercase tracking-[.2em] text-black">Lançamento</span>
            <span className="mt-1.5 block text-base font-black italic leading-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,.9)] sm:text-lg">Esfiha <span className="text-yellow-400">Fúria</span> Novo Horizontino</span>
          </span>
        </a>
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <img src={BONANI.logo} alt="" width={96} height={96} className="h-20 w-20 shrink-0 object-contain sm:h-24 sm:w-24" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[11px] font-bold text-zinc-400">Publicidade</span>
              {s.aberto && <span className="inline-flex items-center gap-2 rounded-full border border-green-400/60 bg-green-500/15 px-2.5 py-1 text-[11px] font-black text-green-300"><i aria-hidden className="h-2 w-2 rounded-full bg-green-400 motion-safe:animate-pulse" />ABERTO AGORA · ENTREGA ~60 MIN</span>}
            </div>
            {s.aberto ? (
              <>
                <p className="mt-1.5 text-lg font-black leading-tight sm:text-xl">🔥 Hora da {BONANI.produto}!</p>
                <p className="mt-1 text-sm text-zinc-200"><b>{BONANI.nome}</b> · A 4 min do Jorjão · Peça pelo WhatsApp</p>
              </>
            ) : (
              <>
                <p className="mt-1.5 text-lg font-black leading-tight sm:text-xl">{BONANI.nome}</p>
                <p className="mt-1 text-sm text-zinc-200">Parceira Oficial do Tigre FC · {s.abre} · Peça pelo WhatsApp</p>
              </>
            )}
          </div>
        </div>
        <div className={`flex flex-col gap-2 ${faixa ? 'sm:flex-row lg:shrink-0' : ''}`}>
          <a href={BONANI.whatsapp} target="_blank" rel="noopener sponsored" onClick={() => enviarEvento('click_whatsapp', local)} className={`${botao} bg-[#25D366] text-black`}><MessageCircle size={18} aria-hidden />Pedir no WhatsApp</a>
          <a href={BONANI.cardapio} target="_blank" rel="noopener sponsored" onClick={() => enviarEvento('click_menu', local)} className={`${botao} border border-yellow-400/70 text-yellow-300`}><UtensilsCrossed size={18} aria-hidden />Ver Cardápio Online</a>
        </div>
      </div>
    </aside>
  );
}
