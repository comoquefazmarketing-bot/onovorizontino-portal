'use client';
// Compartilhar a posição no Ranking da Torcida: manda o card (imagem de story) quando o celular aceita arquivo,
// senão o texto com o link. O link leva o convite do torcedor (+50 XP se um amigo entrar por ele).
import { useState } from 'react';

const corte = (c: number) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;

type Eu = { id?: string; posicao?: number | null; total?: number; xp?: number; patente?: string } | null | undefined;

export default function CompartilharRanking({ eu, logado }: { eu: Eu; logado: boolean }) {
  const [estado, setEstado] = useState<'' | 'gerando' | 'copiado'>('');
  const comPosicao = Boolean(logado && eu?.id && eu?.posicao);

  async function compartilhar() {
    const origem = window.location.origin;
    const link = comPosicao ? `${origem}/tigre-fc/ranking?convite=${eu!.id}` : `${origem}/tigre-fc/ranking`;
    const texto = comPosicao
      ? `Tô em #${eu!.posicao}${eu!.total ? ` de ${eu!.total.toLocaleString('pt-BR')}` : ''} no Ranking da Torcida do Tigre FC 🐯 ${eu!.patente ? `${eu!.patente}, ` : ''}${(eu!.xp ?? 0).toLocaleString('pt-BR')} XP. Duvido me passar! Grátis, não é aposta.`
      : 'Olha o Ranking da Torcida do Tigre FC 🐯 o fantasy do FURIA Novorizontino. Grátis, não é aposta.';
    const nav = navigator as Navigator & { share?: (x: unknown) => Promise<void>; canShare?: (x: unknown) => boolean };
    setEstado('gerando');
    try {
      if (nav.share && nav.canShare) {
        try {
          const r = await fetch(`/tigre-fc/ranking/card/${comPosicao ? eu!.id : 'geral'}`, { cache: 'no-store' });
          if (r.ok) {
            const arquivo = new File([await r.blob()], 'ranking-tigre-fc.png', { type: 'image/png' });
            if (nav.canShare({ files: [arquivo] })) { await nav.share({ files: [arquivo], text: `${texto} ${link}` }); return; }
          }
        } catch (e) { if ((e as Error).name === 'AbortError') return; }
      }
      if (nav.share) { try { await nav.share({ title: 'Tigre FC', text: texto, url: link }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(`${texto} ${link}`); setEstado('copiado'); setTimeout(() => setEstado(''), 2500); return; } catch { /* sem permissão */ }
      window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${link}`)}`, '_blank', 'noopener');
    } finally { setEstado((e) => (e === 'gerando' ? '' : e)); }
  }

  return (
    <button type="button" onClick={compartilhar} disabled={estado === 'gerando'}
      className="mt-5 inline-flex items-center gap-2 bg-yellow-500 px-5 py-3 text-[11px] font-black uppercase italic tracking-widest text-black transition hover:brightness-110 disabled:opacity-60"
      style={{ clipPath: corte(8) }}>
      <span aria-hidden>↗</span>
      {estado === 'gerando' ? 'Gerando o card…' : estado === 'copiado' ? 'Link copiado!' : comPosicao ? `Compartilhar meu #${eu!.posicao}` : 'Compartilhar o ranking'}
    </button>
  );
}
