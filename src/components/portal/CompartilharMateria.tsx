'use client';
// Compartilhar matéria: link (WhatsApp, menu do celular, copiar) e artes prontas com a capa no formato
// do story (1080×1920) e do feed (1080×1350). No celular, a arte vai direto para o menu de compartilhar
// (dá para escolher Instagram → Story); no computador, ela é baixada.
import { registrarEvento } from '@/lib/analytics';
import { useRef, useState } from 'react';
import { capturarPng } from '@/lib/tigre-fc/captura';

type Formato = 'story' | 'feed';
const TAM: Record<Formato, { w: number; h: number }> = { story: { w: 1080, h: 1920 }, feed: { w: 1080, h: 1350 } };

export default function CompartilharMateria({ titulo, categoria, url, capa, capaMobile, credito, compacto }: {
  titulo: string; categoria: string; url: string; capa: string; capaMobile?: string | null; credito?: string | null; compacto?: boolean;
}) {
  const arte = useRef<HTMLDivElement>(null);
  const [formato, setFormato] = useState<Formato | null>(null);
  const [ocupado, setOcupado] = useState<Formato | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const texto = `${titulo}\n\n${url}`;

  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { canShare?: (d: unknown) => boolean }) : null;

  async function compartilharLink() {
    setAviso(null);
    registrarEvento('share', { method: nav?.share ? 'menu' : 'copiar', content_type: 'materia', item_id: url });
    if (nav?.share) {
      try { await nav.share({ title: titulo, text: titulo, url }); return; } catch (e) { if ((e as Error)?.name === 'AbortError') return; }
    }
    copiar();
  }

  async function copiar() {
    try { await navigator.clipboard.writeText(url); setAviso('Link copiado!'); }
    catch { setAviso('Não deu para copiar. Segure o endereço na barra e copie.'); }
  }

  async function gerarArte(f: Formato) {
    setAviso(null); setOcupado(f); setFormato(f);
    registrarEvento('share', { method: f, content_type: 'materia', item_id: url });
    try {
      // Espera a arte montar com o formato escolhido
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      if (!arte.current) throw new Error('sem arte');
      const { w, h } = TAM[f];
      const dataUrl = await capturarPng(arte.current, { width: w, height: h, backgroundColor: '#050505' });
      const nome = `o-novorizontino-${f}.png`;
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], nome, { type: 'image/png' });
      if (nav?.canShare?.({ files: [file] })) {
        try {
          await nav.share({ files: [file], title: titulo, text: texto });
          setAviso(f === 'story' ? 'Pronto! No Instagram, escolha Story e cole o link no adesivo de link.' : 'Arte compartilhada!');
        } catch (e) { if ((e as Error)?.name !== 'AbortError') baixar(dataUrl, nome); }
      } else {
        baixar(dataUrl, nome);
        setAviso('Arte baixada. Agora é só postar!');
      }
    } catch {
      setAviso('Não foi possível gerar a arte agora. Tente de novo.');
    } finally { setOcupado(null); }
  }

  function baixar(dataUrl: string, nome: string) {
    const a = document.createElement('a'); a.href = dataUrl; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  }

  const btn = 'inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-[11px] font-black uppercase tracking-widest transition-colors disabled:opacity-50';

  return (
    <div className={compacto ? '' : 'rounded-2xl border border-white/10 bg-white/[.03] p-4'}>
      {!compacto && <p className="mb-3 text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Compartilhe com a torcida</p>}
      <div className="flex flex-wrap gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noopener noreferrer" onClick={() => registrarEvento('share', { method: 'whatsapp', content_type: 'materia', item_id: url })}
          className={`${btn} border-[#25D366]/50 bg-[#25D366]/10 text-[#7dfcae] hover:bg-[#25D366]/20`}>
          <Icone d="M20.5 3.5A11 11 0 0 0 3.4 17.1L2 22l5-1.3A11 11 0 0 0 20.5 3.5ZM12 20a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3Z" cheio />
          WhatsApp
        </a>
        <button type="button" disabled={ocupado !== null} onClick={() => gerarArte('story')} className={`${btn} border-fuchsia-400/50 bg-fuchsia-400/10 text-fuchsia-200 hover:bg-fuchsia-400/20`}>
          <Icone d="M7 2h10a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm5 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
          {ocupado === 'story' ? 'Gerando…' : 'Story'}
        </button>
        <button type="button" disabled={ocupado !== null} onClick={() => gerarArte('feed')} className={`${btn} border-sky-400/50 bg-sky-400/10 text-sky-200 hover:bg-sky-400/20`}>
          <Icone d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 13 4.5-5 3.5 4 2.5-3L21 18" />
          {ocupado === 'feed' ? 'Gerando…' : 'Feed'}
        </button>
        <button type="button" onClick={compartilharLink} className={`${btn} border-white/15 text-zinc-200 hover:bg-white/10`}>
          <Icone d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M16 6l-4-4-4 4M12 2v14" />
          {nav?.share ? 'Mais opções' : 'Copiar link'}
        </button>
      </div>
      {aviso && <p role="status" className="mt-3 text-xs font-bold text-emerald-400">{aviso}</p>}

      {/* Arte de compartilhar (fora da tela, no tamanho real) */}
      {formato && (
        <div aria-hidden="true" style={{ position: 'fixed', left: -20000, top: 0, pointerEvents: 'none' }}>
          <ArteMateria ref={arte} formato={formato} titulo={titulo} categoria={categoria} credito={credito}
            capa={formato === 'story' && capaMobile ? capaMobile : capa} vertical={formato === 'story' && Boolean(capaMobile)} />
        </div>
      )}
    </div>
  );
}

function Icone({ d, cheio }: { d: string; cheio?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill={cheio ? 'currentColor' : 'none'} stroke={cheio ? 'none' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  );
}

function ArteMateria({ ref, formato, titulo, categoria, capa, vertical, credito }: {
  ref: React.Ref<HTMLDivElement>; formato: Formato; titulo: string; categoria: string; capa: string; vertical: boolean; credito?: string | null;
}) {
  const { w, h } = TAM[formato];
  const story = formato === 'story';
  // Área da foto: no story, a capa vertical ocupa o topo inteiro; a capa larga fica num bloco de 16:9 ampliado
  const fotoH = story ? (vertical ? 1180 : 1000) : 760;
  // Capa vertical: a arte ocupa só o topo; o título sobe para logo abaixo dela e o espaço de baixo fica para o adesivo de link
  const topoTitulo = story && vertical ? 690 : fotoH - (story ? 170 : 130);
  const tam = titulo.length > 95 ? (story ? 66 : 58) : titulo.length > 65 ? (story ? 78 : 66) : (story ? 92 : 78);
  // Story com capa vertical: a capa já traz a manchete, então entra inteira (sem título por cima, que encavalava)
  // e o rodapé com logo e endereço fica abaixo dela, deixando espaço livre para o adesivo de link.
  if (story && vertical) {
    const capaW = 864, capaH = 1440, capaX = (w - capaW) / 2, capaY = 56;
    return (
      <div ref={ref} style={{ width: w, height: h, position: 'relative', overflow: 'hidden', background: '#050505', color: '#fff', fontFamily: 'Inter, "Helvetica Neue", Arial, sans-serif' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 12, background: '#F5C400' }} />
        <div style={{ position: 'absolute', left: capaX - 6, top: capaY - 6, width: capaW + 12, height: capaH + 12, borderRadius: 30, background: 'linear-gradient(160deg, #F5C400, rgba(245,196,0,.15) 45%, #F5C400)', boxShadow: '0 30px 80px rgba(0,0,0,.7)' }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={capa} alt="" style={{ position: 'absolute', left: capaX, top: capaY, width: capaW, height: capaH, objectFit: 'cover', objectPosition: 'center top', borderRadius: 24 }} />
        <span style={{ position: 'absolute', left: capaX + 28, top: capaY + capaH - 34, background: '#F5C400', color: '#000', fontWeight: 900, fontStyle: 'italic', fontSize: 30, letterSpacing: 4, padding: '10px 22px', textTransform: 'uppercase' }}>{categoria}</span>
        <div style={{ position: 'absolute', left: 72, right: 72, top: capaY + capaH + 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo-o-novorizontino-transparente.png" alt="" style={{ height: 130, width: 'auto' }} />
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontWeight: 900, fontSize: 28, letterSpacing: 3, color: '#d4d4d8', textTransform: 'uppercase' }}>Leia a matéria completa</div>
            <div style={{ marginTop: 8, fontWeight: 900, fontSize: 40, color: '#F5C400' }}>onovorizontino.com.br</div>
          </div>
        </div>
        {credito && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', fontSize: 20, fontWeight: 700, color: '#a1a1aa' }}>{credito}</div>}
      </div>
    );
  }
  return (
    <div ref={ref} style={{ width: w, height: h, position: 'relative', overflow: 'hidden', background: '#050505', color: '#fff', fontFamily: 'Inter, "Helvetica Neue", Arial, sans-serif' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={capa} alt="" style={{ position: 'absolute', left: 0, top: 0, width: w, height: fotoH, objectFit: 'cover', objectPosition: vertical ? 'center top' : 'center 30%' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: fotoH - 420, height: 420, background: 'linear-gradient(180deg, rgba(5,5,5,0) 0%, #050505 92%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 12, background: '#F5C400' }} />
      {credito && <div style={{ position: 'absolute', right: 28, top: 30, maxWidth: w * 0.7, textAlign: 'right', fontSize: 22, fontWeight: 700, color: '#d4d4d8', background: 'rgba(0,0,0,.6)', padding: '6px 12px', borderRadius: 6 }}>{credito}</div>}
      <div style={{ position: 'absolute', left: 72, right: 72, top: topoTitulo, display: 'flex', flexDirection: 'column', gap: story ? 34 : 26 }}>
        <span style={{ alignSelf: 'flex-start', background: '#F5C400', color: '#000', fontWeight: 900, fontStyle: 'italic', fontSize: story ? 34 : 28, letterSpacing: 4, padding: '10px 22px', textTransform: 'uppercase' }}>{categoria}</span>
        <div style={{ fontWeight: 900, fontStyle: 'italic', fontSize: tam, lineHeight: 1.02, letterSpacing: -1.5, textTransform: 'uppercase' }}>{titulo}</div>
      </div>
      <div style={{ position: 'absolute', left: 72, right: 72, bottom: story ? 210 : 70, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/logo-o-novorizontino-transparente.png" alt="" style={{ height: story ? 150 : 120, width: 'auto' }} />
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontWeight: 900, fontSize: story ? 30 : 26, letterSpacing: 3, color: '#d4d4d8', textTransform: 'uppercase' }}>{story ? 'Leia a matéria completa' : 'Leia no portal'}</div>
          <div style={{ marginTop: 8, fontWeight: 900, fontSize: story ? 40 : 34, color: '#F5C400' }}>onovorizontino.com.br</div>
        </div>
      </div>
    </div>
  );
}
