// Origem marcada nos links que a torcida compartilha: utm_source (onde foi parar) e utm_campaign (o que foi
// compartilhado). O Vercel Analytics lê esses parâmetros e mostra de onde veio cada visita.
// fonte: whatsapp (botão do WhatsApp), story/feed (arte do Instagram), compartilhar (menu do celular), link (copiar).
export type Fonte = 'whatsapp' | 'story' | 'feed' | 'compartilhar' | 'link';

const CHAVE_UID = 'tfc:meu-id';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Guarda o id do torcedor logado no aparelho, para os links compartilhados levarem o convite dele (Convite 2.0). */
export function lembrarMeuId(id: string | null | undefined) {
  try { if (typeof window !== 'undefined' && id && UUID.test(id)) sessionStorage.setItem(CHAVE_UID, id); } catch { /* ok */ }
}

function meuId(): string | null {
  try { const v = typeof window !== 'undefined' ? sessionStorage.getItem(CHAVE_UID) : null; return v && UUID.test(v) ? v : null; } catch { return null; }
}

export function comOrigem(url: string, fonte: Fonte, campanha: string) {
  if (!url) return url;
  try {
    const u = new URL(url, 'https://www.onovorizontino.com.br');
    // Link do Tigre FC compartilhado por um torcedor logado vira convite dele (o amigo que entrar conta para ele).
    const id = meuId();
    if (id && /onovorizontino\.com\.br$/.test(u.hostname) && u.pathname.startsWith('/tigre-fc') && !u.searchParams.has('convite')) u.searchParams.set('convite', id);
    u.searchParams.set('utm_source', fonte);
    u.searchParams.set('utm_medium', 'compartilhar');
    u.searchParams.set('utm_campaign', campanha);
    return u.toString();
  } catch { return url; }
}
