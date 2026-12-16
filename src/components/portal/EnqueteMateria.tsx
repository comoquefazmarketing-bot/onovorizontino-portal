'use client';
// Enquete rápida no fim da matéria: um toque para votar, resultado na hora, +XP para quem está no Tigre FC.
// Depois do voto: mandar o resultado no grupo (WhatsApp) ou postar o card no Story. O card é gerado logo após
// o voto, porque o iPhone só abre o compartilhamento com arquivo se ele for chamado direto no toque.
import { useEffect, useRef, useState } from 'react';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';
import { registrarEvento } from '@/lib/analytics';
import { comOrigem } from '@/lib/origem';

type Res = { votos: number[]; total: number; meu: number | null };

export default function EnqueteMateria({ slug, pergunta, opcoes }: { slug: string; pergunta: string; opcoes: string[] }) {
  const [r, setR] = useState<Res | null>(null);
  const [enviando, setEnviando] = useState(false);
  useEffect(() => {
    fetch(`/api/enquete?slug=${encodeURIComponent(slug)}`, { cache: 'no-store' }).then((x) => x.json()).then((d: Res) => { if (d.votos) setR(d); }).catch(() => undefined);
  }, [slug]);
  const votar = async (i: number) => {
    if (enviando || r?.meu !== null && r?.meu !== undefined) return;
    setEnviando(true);
    const d = await fetch('/api/enquete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, opcao: i }) })
      .then((x) => x.json()).catch(() => null) as (Res & { ok: boolean; xp?: number }) | null;
    if (d?.ok) { setR(d); if (d.xp) mostrarXp(d.xp); }
    setEnviando(false);
  };
  const votou = r?.meu !== null && r?.meu !== undefined;

  // Card do Story pronto de antemão (um por resultado)
  const chave = votou ? `${r!.meu}-${r!.total}` : '';
  const card = useRef<{ chave: string; arquivo: File } | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [gerando, setGerando] = useState(false);
  const carregarCard = (k: string) => fetch(`/capa/enquete/${encodeURIComponent(slug)}?voto=${r?.meu ?? ''}&t=${r?.total ?? 0}`)
    .then((x) => { if (!x.ok) throw new Error('card'); return x.blob(); })
    .then((b) => { const arquivo = new File([b], 'enquete-o-novorizontino.png', { type: 'image/png' }); card.current = { chave: k, arquivo }; return arquivo; });
  useEffect(() => {
    if (chave) carregarCard(chave).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  const link = (fonte: 'whatsapp' | 'story') => `${comOrigem(`${typeof window !== 'undefined' ? window.location.origin : 'https://www.onovorizontino.com.br'}/noticias/${slug}`, fonte, 'enquete')}#enquete`;
  const resumo = votou ? opcoes.map((o, i) => `• ${o}: ${r!.total ? Math.round((r!.votos[i] / r!.total) * 100) : 0}%`).join('\n') : '';
  const textoZap = votou ? `📊 Enquete da torcida: ${pergunta}\n${resumo}\n(${r!.total.toLocaleString('pt-BR')} votos até agora)\n\nVota você também 👇\n${link('whatsapp')}` : '';

  async function postarStory() {
    setAviso(null);
    registrarEvento('share', { method: 'story', content_type: 'enquete', item_id: slug });
    const pronto = card.current?.chave === chave ? card.current.arquivo : null;
    if (!pronto) setGerando(true);
    try {
      const arquivo = pronto ?? await carregarCard(chave);
      const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
      if (nav.canShare?.({ files: [arquivo] })) {
        try { await nav.share({ files: [arquivo], text: link('story') }); setAviso('Pronto! No Instagram, escolha Story e cole o link no adesivo de link.'); return; }
        catch (e) { if ((e as Error).name === 'AbortError') return; }
      }
      const url = URL.createObjectURL(arquivo);
      const a = document.createElement('a'); a.href = url; a.download = arquivo.name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setAviso('Card baixado. Poste no Story e cole o link no adesivo de link.');
    } catch { setAviso('Não deu para gerar o card agora. Tente de novo.'); }
    finally { setGerando(false); }
  }

  return (
    <section id="enquete" className="not-prose my-10 scroll-mt-24 overflow-hidden rounded-2xl border border-[#F5C400]/40 bg-gradient-to-br from-[#F5C400]/10 to-transparent p-5">
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#F5C400]">Enquete da torcida</p>
      <h3 className="mt-1 text-xl font-black uppercase italic leading-tight text-white">{pergunta}</h3>
      <ul className="mt-4 space-y-2">
        {opcoes.map((o, i) => {
          const pct = r && r.total ? Math.round((r.votos[i] / r.total) * 100) : 0;
          return (
            <li key={o}>
              <button type="button" disabled={votou || enviando} onClick={() => votar(i)}
                className={`relative w-full overflow-hidden rounded-lg border px-4 py-3 text-left text-sm font-black uppercase tracking-wide transition-colors ${r?.meu === i ? 'border-[#F5C400] text-white' : 'border-white/15 text-zinc-200'} ${votou ? '' : 'hover:border-[#F5C400]/70 hover:bg-white/5'}`}>
                {votou && <span aria-hidden className="absolute inset-y-0 left-0 bg-[#F5C400]/20 transition-all duration-700" style={{ width: `${pct}%` }} />}
                <span className="relative flex items-center justify-between gap-3">
                  <span>{r?.meu === i ? '✓ ' : ''}{o}</span>
                  {votou && <span className="tabular-nums text-[#F5C400]">{pct}%</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] font-bold uppercase tracking-widest text-zinc-500">
        {votou ? `${r!.total.toLocaleString('pt-BR')} ${r!.total === 1 ? 'voto' : 'votos'}` : 'Vote e veja o resultado · +5 XP no Tigre FC'}
      </p>
      {votou && (
        <div className="mt-4 border-t border-white/10 pt-4">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">Chame a torcida para votar</p>
          <div className="grid grid-cols-2 gap-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(textoZap)}`} target="_blank" rel="noopener noreferrer"
              onClick={() => registrarEvento('share', { method: 'whatsapp', content_type: 'enquete', item_id: slug })}
              className="flex min-h-11 items-center justify-center rounded-xl border border-[#25D366]/50 bg-[#25D366]/10 text-[11px] font-black uppercase tracking-widest text-[#7dfcae] hover:bg-[#25D366]/20">
              Mandar no grupo
            </a>
            <button type="button" disabled={gerando} onClick={postarStory}
              className="min-h-11 rounded-xl border border-fuchsia-400/50 bg-fuchsia-400/10 text-[11px] font-black uppercase tracking-widest text-fuchsia-200 hover:bg-fuchsia-400/20 disabled:opacity-50">
              {gerando ? 'Gerando…' : 'Postar no Story'}
            </button>
          </div>
          {aviso && <p role="status" className="mt-3 text-xs font-bold text-emerald-400">{aviso}</p>}
        </div>
      )}
    </section>
  );
}
