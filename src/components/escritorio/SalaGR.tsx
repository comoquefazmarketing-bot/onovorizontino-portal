'use client';
// Painel exclusivo da GR Imports (/admin/gr-imports): números completos e a equipe de Marketing lendo os mesmos dados.
import { useState } from 'react';
import Link from 'next/link';
import { GR } from '@/data/gr-imports';
import ChatMarketing from './ChatMarketing';
import PainelGR from './PainelGR';

export default function SalaGR({ demo }: { demo: boolean }) {
  const [quem, setQuem] = useState('setor');
  return (
    <main className="min-h-screen bg-[#0b0914] px-3 py-6 text-black md:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-4 border-violet-500 pb-4 text-white">
          <div className="flex items-center gap-4"><img src={GR.logo} alt="GR Imports" width={800} height={288} className="h-12 w-auto" />
            <h1 className="text-xl font-black">Painel de métricas</h1></div>
          <Link href="/admin/escritorio" className="inline-flex min-h-11 items-center text-sm font-bold text-violet-300 underline">Voltar ao Escritório</Link>
        </header>
        <div className="mt-5 rounded-2xl bg-white p-4 md:p-6"><PainelGR demo={demo} completo /></div>
        <section className="mt-5 rounded-2xl bg-white p-4 md:p-6">
          <h2 className="mb-3 text-lg font-black">Equipe da conta: Maya, Léo e Breno</h2>
          <ChatMarketing demo={demo} quem={quem} trocar={setQuem} gr />
        </section>
      </div>
    </main>
  );
}
