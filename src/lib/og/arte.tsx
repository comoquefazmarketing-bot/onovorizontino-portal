// Peças em comum dos cards de compartilhar (prévia do link 1200×630 e Story 1080×1920), no visual do Ranking da Torcida:
// faixas douradas, foto em hexágono, fontes Anton e Inter. Copiado do card do ranking para não mexer nele.
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import type { ReactElement } from 'react';

export const GOLD = '#F5C400', PRATA = '#E4E4E7', BRONZE = '#D0803F';
export const CORES_PODIO = [GOLD, PRATA, BRONZE];
export const CORTE = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;
export const n = (x: number) => x.toLocaleString('pt-BR');
export const CACHE = 'public, s-maxage=300, stale-while-revalidate=600';

/** Foto de perfil (o gerador de imagem não lê WebP: tudo passa pelo sharp). Sem foto ou com erro: null. */
export async function foto(avatar: string | null | undefined, origem: string): Promise<Buffer | null> {
  if (!avatar) return null;
  try {
    const url = /^https:\/\//.test(avatar) ? avatar.replace(/=s\d+-c$/, '=s240-c') : avatar.startsWith('/') ? `${origem}${avatar}` : null;
    if (!url) return null;
    const r = await fetch(url, { signal: AbortSignal.timeout(3500), cache: 'force-cache' });
    if (!r.ok) return null;
    return Buffer.from(await r.arrayBuffer());
  } catch { return null; }
}

const pontosHex = (t: number, m = 0) => [[0.25, 0.03], [0.75, 0.03], [1, 0.5], [0.75, 0.97], [0.25, 0.97], [0, 0.5]]
  .map(([x, y]) => `${m + x * (t - 2 * m)},${m + y * (t - 2 * m)}`).join(' ');

/** Hexágono pronto (PNG): moldura na cor pedida e a foto recortada dentro; sem foto, fundo para a inicial. */
export async function hexagono(img: Buffer | null, cor: string, t: number): Promise<string> {
  const borda = Math.round(t * 0.05);
  const moldura = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}"><polygon points="${pontosHex(t)}" fill="${cor}"/><polygon points="${pontosHex(t, borda)}" fill="#7c2d12"/></svg>`);
  const camadas: sharp.OverlayOptions[] = [];
  if (img) {
    try {
      const mascara = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}"><polygon points="${pontosHex(t, borda)}" fill="#fff"/></svg>`);
      const rosto = await sharp(img).resize(t, t, { fit: 'cover' }).composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
      camadas.push({ input: rosto });
    } catch { /* fica a inicial */ }
  }
  const png = await sharp(moldura).composite(camadas).png().toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

export function Hexagono({ nome, png, comFoto, tam }: { nome?: string; png: string; comFoto: boolean; tam: number }) {
  return (
    <div style={{ width: tam, height: tam, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={png} width={tam} height={tam} style={{ position: 'absolute', left: 0, top: 0 }} alt="" />
      {!comFoto && <span style={{ fontFamily: 'Inter', fontSize: tam * 0.42, color: '#fff' }}>{(nome ?? '?')[0]?.toUpperCase()}</span>}
    </div>
  );
}

/** Faixas douradas inclinadas do topo (assinatura visual do Tigre FC). */
export function Faixas({ largura, topo = -40, inclinacao = -10 }: { largura: number; topo?: number; inclinacao?: number }) {
  return (
    <>
      <div style={{ position: 'absolute', left: -300, top: topo, width: largura + 600, height: largura > 1100 ? 54 : 60, background: GOLD, transform: `rotate(${inclinacao}deg)`, display: 'flex' }} />
      <div style={{ position: 'absolute', left: -300, top: topo + (largura > 1100 ? 76 : 90), width: largura + 600, height: 12, background: GOLD, opacity: 0.45, transform: `rotate(${inclinacao}deg)`, display: 'flex' }} />
    </>
  );
}

export async function fontes(origem: string) {
  const [anton, inter] = await Promise.all([
    fetch(`${origem}/fonts/Anton-Regular.ttf`).then((r) => r.arrayBuffer()),
    fetch(`${origem}/fonts/Inter-Bold.otf`).then((r) => r.arrayBuffer()),
  ]);
  return [{ name: 'Anton', data: anton, weight: 400 as const }, { name: 'Inter', data: inter, weight: 700 as const }];
}

type Fontes = Awaited<ReturnType<typeof fontes>>;

/** Story 1080×1920 em PNG (o Instagram recebe o arquivo como está). */
export function story(el: ReactElement, f: Fontes) {
  return new ImageResponse(el, { width: 1080, height: 1920, fonts: f, headers: { 'Cache-Control': CACHE } });
}

/** Prévia do link 1200×630 em JPEG leve: o WhatsApp ignora imagem de prévia pesada. */
export async function previa(el: ReactElement, f: Fontes) {
  const img = new ImageResponse(el, { width: 1200, height: 630, fonts: f });
  const jpg = await sharp(Buffer.from(await img.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': CACHE } });
}

/** Rodapé com a chamada e o endereço, igual ao card do ranking. */
export function Rodape({ chamada, endereco, grande }: { chamada: string; endereco: string; grande?: boolean }) {
  return (
    <div style={{ position: 'absolute', left: grande ? 50 : 60, right: 50, bottom: grande ? 40 : 34, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: grande ? 34 : 28, color: GOLD }}>{chamada}</span>
      <span style={{ fontSize: grande ? 26 : 22, color: '#a1a1aa' }}>{endereco}</span>
    </div>
  );
}
