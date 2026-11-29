'use client';
// ⚑ Denunciar foto/apelido ofensivo (moderação automática com 3 denúncias).
import { useState } from 'react';

export default function BotaoDenunciar({ id, nome, meuId }: { id: string; nome: string; meuId?: string | null }) {
  const [feito, setFeito] = useState(false);
  if (!meuId || meuId === id) return null;
  return (
    <button type="button" aria-label={`Denunciar foto ou apelido de ${nome}`} title="Denunciar foto ou apelido ofensivo" disabled={feito}
      className="shrink-0 px-1 text-xs text-zinc-700 hover:text-red-400 disabled:text-zinc-800"
      onClick={async (e) => {
        e.preventDefault(); e.stopPropagation();
        if (!window.confirm(`Denunciar a foto ou o apelido de "${nome}" como ofensivo? Com 3 denúncias eles saem do ar.`)) return;
        const r = await fetch('/api/tigre-fc/denunciar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
        const d = await r.json().catch(() => ({}));
        setFeito(true);
        window.alert(d.motivo ?? (d.moderado ? 'Obrigado! O perfil foi moderado.' : 'Obrigado! Denúncia registrada.'));
      }}>⚑</button>
  );
}
