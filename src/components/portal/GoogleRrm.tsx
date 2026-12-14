// Reader Revenue Manager (Google): habilita a inscrição de um toque no Bom dia, Tigre pelo Google nas matérias.
// Termos aceitos em 14/12/2026 (publicação CAowrd7iCw, acesso aberto, sem paywall nem cobrança).
// Os botões só aparecem depois que o Google aprova a publicação e quando a CTA está ativa no Publisher Center.
import Script from 'next/script';

const INIT = `(self.SWG_BASIC = self.SWG_BASIC || []).push(function (basicSubscriptions) {
  basicSubscriptions.init({
    type: "NewsArticle",
    isPartOfType: ["Product"],
    isPartOfProductId: "CAowrd7iCw:openaccess",
    clientOptions: { theme: "dark", lang: "pt-BR" },
  });
});`;

export default function GoogleRrm() {
  if ((process.env.NEXT_PUBLIC_GOOGLE_RRM ?? 'on').toLowerCase() === 'off') return null;
  return (
    <>
      <Script id="swg-basic" src="https://news.google.com/swg/js/v1/swg-basic.js" strategy="afterInteractive" />
      <Script id="swg-basic-init" strategy="afterInteractive">{INIT}</Script>
    </>
  );
}
