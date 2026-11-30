'use client';
// GA4 com consentimento (LGPD): o script só carrega depois que o leitor aceita os cookies de medição.
import Script from 'next/script';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { GA_ID, CHAVE_CONSENTIMENTO } from '@/lib/analytics';

type Gtag = (...args: unknown[]) => void;

function lerEscolha(): 'sim' | 'nao' | null {
  try { const v = localStorage.getItem(CHAVE_CONSENTIMENTO); return v === 'sim' || v === 'nao' ? v : null; } catch { return null; }
}

export default function GoogleAnalytics() {
  const pathname = usePathname();
  const [escolha, setEscolha] = useState<'sim' | 'nao' | null | 'carregando'>('carregando');

  useEffect(() => { setEscolha(lerEscolha()); }, []);

  // page_view a cada troca de página (App Router não recarrega a página)
  useEffect(() => {
    if (escolha !== 'sim' || !GA_ID) return;
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    if (typeof gtag === 'function') gtag('event', 'page_view', { page_path: pathname, page_location: window.location.href, page_title: document.title });
  }, [pathname, escolha]);

  if (!GA_ID) return null;

  const decidir = (v: 'sim' | 'nao') => {
    try { localStorage.setItem(CHAVE_CONSENTIMENTO, v); } catch { /* navegador sem armazenamento */ }
    setEscolha(v);
  };

  return (
    <>
      {escolha === 'sim' && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${GA_ID}', { send_page_view: false, anonymize_ip: true });
            gtag('event', 'page_view', { page_path: location.pathname, page_location: location.href, page_title: document.title });
          `}</Script>
        </>
      )}
      {escolha === null && (
        <div role="dialog" aria-label="Aviso de cookies"
          className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-[60] mx-auto max-w-xl rounded-2xl border border-white/10 bg-zinc-950/95 p-4 text-sm text-zinc-300 shadow-2xl backdrop-blur md:bottom-6">
          <p>
            Usamos cookies de medição para saber quais matérias você mais lê e melhorar o portal.{' '}
            <Link href="/politica-de-privacidade" className="text-yellow-400 underline">Política de Privacidade</Link>
          </p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => decidir('sim')} className="min-h-11 flex-1 rounded-xl bg-yellow-400 px-4 font-bold text-black hover:bg-yellow-300">Aceitar</button>
            <button type="button" onClick={() => decidir('nao')} className="min-h-11 flex-1 rounded-xl border border-white/15 px-4 font-bold text-zinc-200 hover:bg-white/10">Recusar</button>
          </div>
        </div>
      )}
    </>
  );
}
