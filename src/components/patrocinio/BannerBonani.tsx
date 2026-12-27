'use client';
// Bonani Pizzas & Esfihas: chamada de pedido no horário de funcionamento e selo de parceira fora dele. Sempre rotulada.
import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Pizza, UtensilsCrossed } from 'lucide-react';
import { BONANI, situacaoBonani } from '@/data/bonani';
import { enviarEvento, useExposicao } from './sponsor';

export default function BannerBonani({ local, className = '' }: { local: 'home' | 'escalar'; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  // A página é pré-gerada: começa como "fechado" e o relógio do navegador acerta logo em seguida
  const [s, setS] = useState({ aberto: false, abre: 'Abre às 18h' });
  useEffect(() => {
    const ver = () => setS(situacaoBonani());
    ver(); const t = setInterval(ver, 30_000); return () => clearInterval(t);
  }, []);
  useExposicao(ref, local);
  const faixa = local === 'home';
  const fone = <a href={BONANI.tel} onClick={() => enviarEvento('click_phone', local)} className="whitespace-nowrap font-black text-yellow-400 underline decoration-yellow-500/50 underline-offset-4">{BONANI.telefone}</a>;
  const botao = 'flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 py-3 text-sm font-black transition-transform active:scale-95';
  return (
    <aside ref={ref} aria-label={`Publicidade: ${BONANI.nome}`} data-aberto={s.aberto}
      className={`relative overflow-hidden rounded-2xl border bg-[#120805] p-5 text-white ${s.aberto ? 'border-orange-500 shadow-[0_0_30px_rgba(249,115,22,.4)]' : 'border-yellow-600/50'} ${className}`}>
      <div aria-hidden className="absolute inset-0" style={{ background: `radial-gradient(50% 130% at 0% 50%, rgba(220,38,38,${s.aberto ? .5 : .22}), transparent), radial-gradient(40% 120% at 100% 0%, rgba(245,196,0,${s.aberto ? .24 : .12}), transparent)` }} />
      <div className={`relative flex flex-col gap-4 ${faixa ? 'lg:flex-row lg:items-center lg:gap-6' : ''}`}>
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-yellow-400 text-red-700"><Pizza size={32} /></span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-[11px] font-bold text-zinc-400">Publicidade</span>
              {s.aberto && <span className="inline-flex items-center gap-2 rounded-full border border-green-400/60 bg-green-500/15 px-2.5 py-1 text-[11px] font-black text-green-300"><i aria-hidden className="h-2 w-2 rounded-full bg-green-400 motion-safe:animate-pulse" />ABERTO AGORA · ENTREGA ~60 MIN</span>}
            </div>
            {s.aberto ? (
              <>
                <p className="mt-1.5 text-lg font-black leading-tight sm:text-xl">🔥 Hora da Esfiha Aberta FURIA Novorizontino (R$ 14,00)!</p>
                <p className="mt-1 text-sm text-zinc-200"><b>{BONANI.nome}</b> · A 4 min do Jorjão · Tel: {fone}</p>
              </>
            ) : (
              <>
                <p className="mt-1.5 text-lg font-black leading-tight sm:text-xl">{BONANI.nome}</p>
                <p className="mt-1 text-sm text-zinc-200">Parceira Oficial do Tigre FC · {s.abre} · Tel: {fone}</p>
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
