'use client';
// Gera PNG de um nó (artes de compartilhar) funcionando também no Safari do iPhone.
// O Safari desenha o SVG intermediário antes de decodificar as imagens, e a 1ª captura sai sem as fotos.
// Correção: (1) embutir cada <img> como data URL e esperar decodificar; (2) capturar algumas vezes e usar a última.
type Opcoes = { width: number; height: number; backgroundColor?: string };

const cache = new Map<string, string>();

async function paraDataUrl(src: string): Promise<string> {
  if (src.startsWith('data:')) return src;
  const abs = new URL(src, window.location.href).toString();
  const hit = cache.get(abs);
  if (hit) return hit;
  const r = await fetch(abs, { cache: 'force-cache' });
  if (!r.ok) throw new Error(`img ${r.status}`);
  const blob = await r.blob();
  const url = await new Promise<string>((ok, erro) => {
    const fr = new FileReader(); fr.onload = () => ok(String(fr.result)); fr.onerror = erro; fr.readAsDataURL(blob);
  });
  cache.set(abs, url);
  return url;
}

async function embutirImagens(no: HTMLElement) {
  const imgs = Array.from(no.querySelectorAll('img'));
  await Promise.all(imgs.map(async (img) => {
    const original = img.getAttribute('src');
    if (!original) return;
    try {
      const data = await paraDataUrl(original);
      if (img.getAttribute('src') !== data) img.setAttribute('src', data);
      img.removeAttribute('crossorigin');
      img.loading = 'eager';
      await img.decode().catch(() => undefined);
    } catch { /* imagem que falhar fica como está */ }
  }));
}

const ehSafari = () => /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent) || /iP(hone|ad|od)/.test(navigator.userAgent);

export async function capturarPng(no: HTMLElement, o: Opcoes): Promise<string> {
  const { toPng } = await import('html-to-image');
  await embutirImagens(no);
  const base = { pixelRatio: 1, width: o.width, height: o.height, backgroundColor: o.backgroundColor ?? '#000' };
  const tentar = async () => {
    try { return await toPng(no, { ...base }); }
    catch { return await toPng(no, { ...base, skipFonts: true }); }
  };
  // Aquecimento: no Safari as primeiras passadas saem sem imagem.
  const passadas = ehSafari() ? 3 : 1;
  let url = '';
  for (let i = 0; i < passadas; i++) url = await tentar();
  return url;
}
