'use client';
// Bloco de anúncio do AdSense (display responsivo). Não renderiza nada se o AdSense estiver desligado, sem ID do bloco,
// sem consentimento de publicidade ou numa tela sem anúncio.
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { ADSENSE_CLIENT, ADSENSE_LIGADO, ADSENSE_SLOTS, CHAVE_PUBLICIDADE, rotaSemAnuncio, type EspacoAdSense } from '@/lib/adsense';
import { useEscolhaCookie } from '@/lib/consentimento';

export default function AnuncioAdSense({ espaco, className = '' }: { espaco: EspacoAdSense; className?: string }) {
  const pathname = usePathname() ?? '/';
  const escolha = useEscolhaCookie(CHAVE_PUBLICIDADE);
  const empurrado = useRef(false);
  const slot = ADSENSE_SLOTS[espaco];
  const mostrar = ADSENSE_LIGADO && Boolean(slot) && escolha === 'sim' && !rotaSemAnuncio(pathname);

  useEffect(() => {
    if (!mostrar || empurrado.current) return;
    empurrado.current = true;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch { /* bloqueador de anúncio: o bloco fica vazio */ }
  }, [mostrar]);

  if (!mostrar) return null;
  return (
    <aside aria-label="Publicidade" className={className || 'my-8'}>
      <p className="mb-2 text-center text-[9px] font-black uppercase tracking-[0.4em] text-zinc-600">Publicidade</p>
      <ins
        className="adsbygoogle block min-h-[100px] w-full"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
