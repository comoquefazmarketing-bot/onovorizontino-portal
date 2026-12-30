'use client';
// Última rede de proteção do escritório: em vez da tela preta do Next, um aviso com saída.
import { useEffect } from 'react';

export default function ErroEscritorio({ error }: { error: Error }) {
  useEffect(() => { console.error('[escritorio]', error); }, [error]);
  return (
    <main className="grid min-h-[100dvh] place-items-center bg-[#f2f4f6] p-6 text-center text-zinc-900">
      <div>
        <h1 className="text-2xl font-black uppercase italic">O escritório não abriu</h1>
        <p className="mt-2 text-sm text-zinc-600">Nada foi perdido. Recarregue para pegar a versão mais nova.</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-4 rounded-xl bg-yellow-400 px-5 py-3 font-black text-black">Recarregar</button>
      </div>
    </main>
  );
}
