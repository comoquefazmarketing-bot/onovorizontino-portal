'use client';
import { useState } from 'react';
import Link from 'next/link';
import { FormConectado, VitoriaConectado } from '@/components/tigre-fc/conectado/MissaoConectado';

export default function CelularPeloEmail({ e, t }: { e: string; t: string }) {
  const [feito, setFeito] = useState(false);
  if (!e || !t) return <p className="text-sm text-zinc-400">Link incompleto. Abra de novo pelo botão do seu e-mail do Bom dia, Tigre.</p>;
  if (feito) {
    return (
      <div>
        <VitoriaConectado ganho={0} comCard={false} onFechar={() => { window.location.href = '/tigre-fc'; }} />
        <Link href="/tigre-fc" className="mt-3 block text-center text-sm font-bold text-yellow-400 underline">Entrar no Tigre FC e pegar os 100 XP</Link>
      </div>
    );
  }
  return <FormConectado link={{ e, t }} origem="bom-dia-email" onFeito={() => setFeito(true)} onPular={() => { window.location.href = '/bom-dia'; }} />;
}
