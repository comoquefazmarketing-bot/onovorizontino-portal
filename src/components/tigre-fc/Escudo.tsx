'use client';
// Escudo de clube (busca automática via /api/tigre-fc/escudo). Se não houver, mostra as iniciais num brasão neutro.
import { useState } from 'react';

export default function Escudo({ nome, tamanho = 32, className = '' }: { nome: string; tamanho?: number; className?: string }) {
  const [falhou, setFalhou] = useState(false);
  const iniciais = nome.replace(/[^\p{L}\s-]/gu, '').split(/[\s-]+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  if (falhou) {
    return (
      <span aria-label={nome} className={`inline-flex shrink-0 items-center justify-center rounded-full border border-white/20 bg-zinc-800 font-black text-zinc-300 ${className}`}
        style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.34 }}>{iniciais}</span>
    );
  }
  return (
    <img src={`/api/tigre-fc/escudo?c=${encodeURIComponent(nome)}`} alt={`Escudo ${nome}`} width={tamanho} height={tamanho} loading="lazy"
      onError={() => setFalhou(true)} className={`inline-block shrink-0 object-contain ${className}`} style={{ width: tamanho, height: tamanho }} />
  );
}
