// Origem marcada nos links que a torcida compartilha: utm_source (onde foi parar) e utm_campaign (o que foi
// compartilhado). O Vercel Analytics lê esses parâmetros e mostra de onde veio cada visita.
// fonte: whatsapp (botão do WhatsApp), story/feed (arte do Instagram), compartilhar (menu do celular), link (copiar).
export type Fonte = 'whatsapp' | 'story' | 'feed' | 'compartilhar' | 'link';

export function comOrigem(url: string, fonte: Fonte, campanha: string) {
  if (!url) return url;
  try {
    const u = new URL(url, 'https://www.onovorizontino.com.br');
    u.searchParams.set('utm_source', fonte);
    u.searchParams.set('utm_medium', 'compartilhar');
    u.searchParams.set('utm_campaign', campanha);
    return u.toString();
  } catch { return url; }
}
