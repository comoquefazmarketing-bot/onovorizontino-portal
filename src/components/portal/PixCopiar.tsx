'use client';
// Botão compacto que copia a chave Pix do Portal (usado no fim das matérias).
import { useState } from 'react';

export default function PixCopiar({ chave }: { chave: string }) {
  const [ok, setOk] = useState(false);
  async function copiar() {
    try { await navigator.clipboard.writeText(chave); setOk(true); setTimeout(() => setOk(false), 2500); } catch { /* a chave fica visível no título do botão */ }
  }
  return (
    <button type="button" onClick={copiar} title={chave}
      className="flex min-w-0 items-center gap-2 rounded-lg bg-[#F5C400] px-4 py-2 text-left text-[11px] font-black uppercase tracking-widest text-black transition hover:bg-white sm:ml-auto">
      <span>{ok ? 'Chave copiada!' : 'Copiar chave Pix'}</span>
      <span className="truncate font-mono text-[10px] normal-case tracking-normal text-black/60">{chave.slice(0, 8)}…</span>
    </button>
  );
}
