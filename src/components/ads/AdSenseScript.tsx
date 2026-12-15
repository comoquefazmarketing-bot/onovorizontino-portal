'use client';
// Carrega o script do AdSense só com o AdSense ligado, consentimento de publicidade e fora das telas sem anúncio.
// Depois de carregado, o Next mantém o script (mesmo id) ao trocar de página; como só usamos blocos manuais
// (anúncios automáticos desligados no painel), nada aparece nas telas que não têm bloco.
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { ADSENSE_CLIENT, ADSENSE_LIGADO, CHAVE_PUBLICIDADE, rotaSemAnuncio } from '@/lib/adsense';
import { useEscolhaCookie } from '@/lib/consentimento';

export default function AdSenseScript() {
  const pathname = usePathname() ?? '/';
  const escolha = useEscolhaCookie(CHAVE_PUBLICIDADE);
  if (!ADSENSE_LIGADO || escolha !== 'sim' || rotaSemAnuncio(pathname)) return null;
  return (
    <Script
      id="adsense"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}
