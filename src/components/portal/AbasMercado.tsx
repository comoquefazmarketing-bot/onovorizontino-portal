'use client';
// Abas do Placar do Mercado: "Mercado" (o que tem fonte) e "Especulações" (nomes citados, sem confirmação).
import { useState, type ReactNode } from 'react';
import { registrarEvento } from '@/lib/analytics';

export default function AbasMercado({ mercado, especulacoes, totalEspeculacoes }: { mercado: ReactNode; especulacoes: ReactNode; totalEspeculacoes: number }) {
  const [aba, setAba] = useState<'mercado' | 'especulacoes'>('mercado');
  const botao = (id: typeof aba, rotulo: ReactNode) => (
    <button type="button" role="tab" aria-selected={aba === id}
      onClick={() => { setAba(id); if (id === 'especulacoes') registrarEvento('mercado_aba_especulacoes'); }}
      className={`flex-1 rounded-full px-4 py-2.5 text-[11px] font-black uppercase tracking-widest transition-colors ${aba === id ? 'bg-yellow-500 text-black' : 'text-zinc-400 hover:text-white'}`}>
      {rotulo}
    </button>
  );
  return (
    <div className="mt-10">
      <div role="tablist" className="mx-auto flex max-w-md gap-1 rounded-full border border-white/10 bg-panel p-1">
        {botao('mercado', 'Mercado')}
        {botao('especulacoes', <>Especulações <span className="ml-1 rounded-full bg-black/30 px-1.5">{totalEspeculacoes}</span></>)}
      </div>
      <div className="mt-6" role="tabpanel">{aba === 'mercado' ? mercado : especulacoes}</div>
    </div>
  );
}
