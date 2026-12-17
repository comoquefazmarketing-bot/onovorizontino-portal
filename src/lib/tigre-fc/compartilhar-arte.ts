'use client';
// Mandar uma arte (imagem) pelo menu de compartilhar do celular, do jeito que funciona no Android e no iPhone.
//
// Android: vários apps (Instagram, WhatsApp em alguns aparelhos, Xiaomi) falham quando recebem a imagem
// junto com texto/título no mesmo envio. Lá vai só a imagem; o texto vai para a área de transferência
// para colar na legenda. No iPhone segue imagem + texto, que já funcionava.
// A imagem sai em JPEG (bem menor que PNG), o que deixa o envio mais leve nos celulares mais simples.
// Se o celular recusar o envio, a imagem é baixada para a pessoa postar a partir da galeria.

export type ArteCompartilhavel = { arquivo: File; dataUrl: string };
export type ResultadoEnvio = 'enviado' | 'cancelado' | 'baixado';

export const ehAndroid = () => typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);

/** Converte o PNG gerado em JPEG (cai no PNG original se a conversão falhar). */
export async function prepararArte(dataUrlPng: string, nomeBase: string, fundo = '#000'): Promise<ArteCompartilhavel> {
  try {
    const img = new Image();
    img.src = dataUrlPng;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    if (!ctx) throw new Error('sem canvas');
    ctx.fillStyle = fundo; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
    if (!blob) throw new Error('sem jpeg');
    return { arquivo: new File([blob], `${nomeBase}.jpg`, { type: 'image/jpeg' }), dataUrl: c.toDataURL('image/jpeg', 0.9) };
  } catch {
    const blob = await (await fetch(dataUrlPng)).blob();
    return { arquivo: new File([blob], `${nomeBase}.png`, { type: 'image/png' }), dataUrl: dataUrlPng };
  }
}

export function baixarArte(arte: ArteCompartilhavel) {
  const a = document.createElement('a');
  a.href = arte.dataUrl; a.download = arte.arquivo.name;
  document.body.appendChild(a); a.click(); a.remove();
}

/**
 * Abre o menu de compartilhar com a arte. Chame direto no toque (com a arte já pronta),
 * porque o celular só abre o menu logo depois do toque.
 */
export async function compartilharArte(arte: ArteCompartilhavel, extra: { titulo?: string; texto?: string }): Promise<ResultadoEnvio> {
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  const files = [arte.arquivo];
  if (typeof nav.share !== 'function' || !nav.canShare?.({ files })) { baixarArte(arte); return 'baixado'; }

  const android = ehAndroid();
  // No Android o texto vai para a área de transferência (sem esperar, para não perder o toque).
  if (android && extra.texto) navigator.clipboard?.writeText(extra.texto).catch(() => undefined);
  const dados: ShareData = android ? { files } : { files, title: extra.titulo, text: extra.texto };

  try {
    await nav.share(dados);
    return 'enviado';
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return 'cancelado';
    baixarArte(arte);
    return 'baixado';
  }
}
