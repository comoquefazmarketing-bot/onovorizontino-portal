'use client';
// GA4 com consentimento (LGPD): o script só carrega depois que o leitor aceita os cookies de medição.
// O mesmo aviso pergunta sobre os cookies de publicidade quando o AdSense está ligado (ver src/lib/adsense.ts).
// Cada escolha é guardada à parte: quem já respondeu sobre a medição só é perguntado sobre a publicidade.
import Script from 'next/script';
import Link from 'next/link';
import { GA_ID, GA_IDS_EXTRAS, CHAVE_CONSENTIMENTO } from '@/lib/analytics';
import { ADSENSE_LIGADO, CHAVE_PUBLICIDADE } from '@/lib/adsense';
import { gravarEscolhasCookie, useEscolhaCookie } from '@/lib/consentimento';

export default function GoogleAnalytics() {
  const medicao = useEscolhaCookie(CHAVE_CONSENTIMENTO);
  const publicidade = useEscolhaCookie(CHAVE_PUBLICIDADE);

  // As trocas de página (App Router) são contadas pela medição otimizada do GA4 (histórico do navegador).

  // undefined = ainda lendo o navegador: não mostra o aviso para não piscar.
  const perguntaMedicao = Boolean(GA_ID) && medicao === null;
  const perguntaPublicidade = ADSENSE_LIGADO && publicidade === null;

  const decidir = (v: 'sim' | 'nao') => {
    gravarEscolhasCookie({
      ...(perguntaMedicao ? { [CHAVE_CONSENTIMENTO]: v } : {}),
      ...(perguntaPublicidade ? { [CHAVE_PUBLICIDADE]: v } : {}),
    });
  };

  const texto = perguntaMedicao && perguntaPublicidade
    ? 'Usamos cookies de medição para saber quais matérias você mais lê e cookies de publicidade do Google para exibir anúncios que ajudam a manter o portal gratuito.'
    : perguntaPublicidade
      ? 'O portal passou a exibir anúncios do Google, que ajudam a mantê-lo gratuito. Podemos usar cookies de publicidade?'
      : 'Usamos cookies de medição para saber quais matérias você mais lê e melhorar o portal.';

  return (
    <>
      {GA_ID && medicao === 'sim' && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${GA_ID}');${GA_IDS_EXTRAS.map((id) => `\n            gtag('config', '${id}');`).join('')}
          `}</Script>
        </>
      )}
      {(perguntaMedicao || perguntaPublicidade) && (
        <div role="dialog" aria-label="Aviso de cookies"
          className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-[60] mx-auto max-w-xl rounded-2xl border border-white/10 bg-zinc-950/95 p-3 text-xs text-zinc-300 md:p-4 md:text-sm shadow-2xl backdrop-blur md:bottom-6">
          <p>
            {texto}{' '}
            <Link href="/politica-de-privacidade" className="text-yellow-400 underline">Política de Privacidade</Link>
          </p>
          <div className="mt-2 flex gap-2 md:mt-3">
            <button type="button" onClick={() => decidir('sim')} className="min-h-11 flex-1 rounded-xl bg-yellow-400 px-4 font-bold text-black hover:bg-yellow-300">Aceitar</button>
            <button type="button" onClick={() => decidir('nao')} className="min-h-11 flex-1 rounded-xl border border-white/15 px-4 font-bold text-zinc-200 hover:bg-white/10">Recusar</button>
          </div>
        </div>
      )}
    </>
  );
}
