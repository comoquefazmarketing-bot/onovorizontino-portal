'use client';
// Enquete rápida no fim da matéria: um toque para votar, resultado na hora, +XP para quem está no Tigre FC.
import { useEffect, useState } from 'react';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';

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
  return (
    <section className="not-prose my-10 overflow-hidden rounded-2xl border border-[#F5C400]/40 bg-gradient-to-br from-[#F5C400]/10 to-transparent p-5">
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
    </section>
  );
}
