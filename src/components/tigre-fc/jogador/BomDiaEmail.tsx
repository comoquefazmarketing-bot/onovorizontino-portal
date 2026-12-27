'use client';
// Cartão "Bom dia, Tigre no seu e-mail": um toque para receber (ou parar de receber) com o e-mail da conta do Tigre FC.
import { useEffect, useState } from 'react';
import { mostrarXp } from '@/lib/tigre-fc/xp-cliente';

export default function BomDiaEmail({ destaque = false }: { destaque?: boolean }) {
  const [estado, setEstado] = useState<{ logado: boolean; inscrito: boolean } | null>(null);
  const [enviando, setEnviando] = useState(false);
  useEffect(() => { fetch('/api/newsletter/minha', { cache: 'no-store' }).then((r) => r.json()).then(setEstado).catch(() => undefined); }, []);
  if (!estado?.logado) return null;
  if (estado.inscrito && destaque) return null; // no topo só aparece para quem ainda não recebe
  const trocar = async (ativo: boolean) => {
    setEnviando(true);
    const r = await fetch('/api/newsletter/minha', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ativo }) })
      .then((x) => x.json()).catch(() => null) as { ok?: boolean; ganho?: number } | null;
    if (r?.ok) { setEstado({ logado: true, inscrito: ativo }); if (r.ganho) mostrarXp(r.ganho); }
    setEnviando(false);
  };
  return (
    <div className={`rounded-2xl border p-4 ${estado.inscrito ? 'border-white/10 bg-white/[.03]' : 'border-[#F5C400]/50 bg-[#F5C400]/10'}`}>
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#F5C400]">☀️ Bom dia, Tigre no e-mail</p>
      {estado.inscrito ? (
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-zinc-300">✓ Você recebe o resumo da manhã, as matérias novas e o resumo da noite.</p>
          <button type="button" disabled={enviando} onClick={() => trocar(false)} className="text-[11px] font-bold text-zinc-500 underline">Parar de receber</button>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-zinc-300">Notícias do Tigre, mercado e o desafio do dia no Tigre FC, direto no seu e-mail. Até 3 por dia, cancele quando quiser.</p>
          <button type="button" disabled={enviando} onClick={() => trocar(true)}
            className="mt-3 w-full bg-[#F5C400] py-3 text-[12px] font-black uppercase tracking-widest text-black hover:bg-white disabled:opacity-50">
            {enviando ? 'Ativando…' : 'Quero receber · missão +100 XP'}
          </button>
        </>
      )}
    </div>
  );
}
