// Google AdSense do portal. DESLIGADO por padrão: só liga com NEXT_PUBLIC_ADSENSE=on na Vercel (e um novo deploy,
// porque variáveis NEXT_PUBLIC_ entram no build). O ID do editor (ca-pub-...) não é segredo: está no ads.txt.
// Regras: só carrega depois que o leitor aceita os cookies de publicidade; só blocos manuais (deixe os
// "Anúncios automáticos" DESLIGADOS no painel do AdSense); nunca em telas sem conteúdo editorial (lista abaixo).
// Os banners de patrocinador direto (BannerPatrocinado) não dependem disto.

export const ADSENSE_CLIENT = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'ca-pub-8594673486819604').trim();
export const ADSENSE_LIGADO = (process.env.NEXT_PUBLIC_ADSENSE ?? 'off').trim().toLowerCase() === 'on' && ADSENSE_CLIENT.startsWith('ca-pub-');

// IDs dos blocos de anúncio criados no painel do AdSense (Anúncios > Por bloco de anúncio > Display, responsivo).
// Bloco sem ID não aparece.
export const ADSENSE_SLOTS = {
  materia: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_MATERIA ?? '').trim(),       // logo depois do texto da matéria
  materiaFim: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_MATERIA_FIM ?? '').trim(), // antes do "Leia também"
  lista: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_LISTA ?? '').trim(),           // no meio da lista de /noticias
} as const;
export type EspacoAdSense = keyof typeof ADSENSE_SLOTS;

// Consentimento separado do de medição (GA4): quem já aceitou só a medição é perguntado de novo quando o AdSense ligar.
export const CHAVE_PUBLICIDADE = 'on_cookies_publicidade'; // 'sim' | 'nao' (ver src/lib/consentimento.ts)

// Telas sem conteúdo editorial ou de uso logado: o AdSense proíbe anúncio nelas, e o jogo fica limpo.
const SEM_ANUNCIO = ['/tigre-fc', '/admin', '/auth', '/escritorio', '/apoie', '/anuncie', '/capa', '/escalacao', '/busca'];
export function rotaSemAnuncio(pathname: string): boolean {
  return SEM_ANUNCIO.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
