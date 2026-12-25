// Sentinela: o que NÃO é erro do portal. Navegadores de apps (Instagram, Facebook, TikTok no Android e no iPhone),
// extensões e o próprio navegador injetam scripts na página; quando esses scripts falham, o erro aparece como se
// fosse do site. Este arquivo é puro (sem servidor) para valer no navegador e na API.

/** Mensagens e arquivos de scripts que não são nossos. */
const DE_FORA = new RegExp([
  'Java object is gone', // ponte do WebView do Android (Instagram/Facebook) depois que a tela do app fecha
  'navigation_performance_logger', // script do navegador interno do Instagram/Facebook no Android
  'Error invoking postMessage', // ponte nativa de apps no Android
  'instantSearchSDKJSBridge', // navegador interno do Facebook no iPhone
  '_AutofillCallbackHandler', // preenchimento automático do navegador interno do Facebook/Instagram no iPhone
  'gCrWeb', // Chrome no iPhone
  'webkit\\.messageHandlers', // ponte nativa de apps no iPhone
  'zaloJSV2|ZaloJS', // navegador interno do Zalo
  'ResizeObserver loop', // aviso do navegador, não quebra nada
  'extension:', 'moz-extension', 'safari-(?:web-)?extension', '^chrome', // extensões
  '^Script error\\.?(?:\\s*\\(|$)', // erro de script de outra origem, sem detalhe nenhum
].join('|'), 'i');

export const erroDeFora = (texto: string) => DE_FORA.test(texto.trim());

/**
 * Um relato de erro guardado conta como erro do portal? Precisa ter o arquivo onde aconteceu (o navegador só manda
 * isso para scripts do nosso domínio) ou ser uma promessa rejeitada, e não pode bater com o que vem de fora.
 */
export function erroDoPortal(detalhe: string) {
  const d = detalhe.trim();
  if (!d || erroDeFora(d)) return false;
  return /^Promessa rejeitada:/i.test(d) || /\([^()\s]+:\d+\)$/.test(d);
}

/** No navegador: o arquivo do erro é um script do próprio site? Endereço completo e mesma origem da página. */
export function arquivoDoPortal(arquivo: string, origemDaPagina: string) {
  if (!/^https?:\/\//i.test(arquivo)) return false; // nome solto, "about:", "blob:", sem arquivo: injetado ou desconhecido
  try { return new URL(arquivo).origin === origemDaPagina; } catch { return false; }
}
