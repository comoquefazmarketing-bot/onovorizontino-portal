'use client';
// Apoio avulso por Pix: mostra a chave aleatória do Portal e copia com um toque.
import { useState } from 'react';

export default function PixApoio({ chave }: { chave: string }) {
  const [copiado, setCopiado] = useState(false);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(chave);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch { /* sem permissão de área de transferência: a chave continua visível para copiar à mão */ }
  }
  return (
    <section className="relative mt-12 overflow-hidden rounded-2xl border border-[#F5C400]/30 bg-[#0b0b0b] p-6 md:p-8">
      <div aria-hidden className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#F5C400]/10 blur-3xl" />
      <p className="text-[10px] font-black uppercase tracking-[0.35em] text-[#F5C400]">Prefere Pix?</p>
      <h2 className="mt-1 text-3xl font-black uppercase italic tracking-tighter">Apoio avulso, do valor que quiser</h2>
      <p className="mt-2 max-w-2xl text-sm text-zinc-400">Copie a chave aleatória abaixo e faça um Pix de qualquer valor pelo app do seu banco. O apoio avulso ajuda a manter o portal, mas não inclui os benefícios dos planos mensais.</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <code className="block break-all rounded-lg border border-white/10 bg-black px-4 py-3 font-mono text-sm text-white select-all">{chave}</code>
        <button type="button" onClick={copiar}
          className="shrink-0 rounded-lg bg-[#F5C400] px-5 py-3 text-xs font-black uppercase tracking-widest text-black transition hover:bg-white">
          {copiado ? 'Chave copiada!' : 'Copiar chave Pix'}
        </button>
      </div>
      <p className="mt-3 text-[11px] text-zinc-500">Chave aleatória do Portal O Novorizontino no Mercado Pago. Confira o nome do recebedor no seu banco antes de confirmar.</p>
    </section>
  );
}
